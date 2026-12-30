package at.blutzltronic.dashboard;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.RenderEffect;
import android.graphics.Shader;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.view.WindowManager;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;

public final class MainActivity extends Activity {
    private static final String URL = "dashboard", DIRECT = "direct";
    private static final String ALWAYS_ON = "always_on_display";
    private SharedPreferences prefs;
    private FrameLayout root;
    private DashboardUi ui;
    private WebView dashboard;
    private DashboardSurface surface;
    private boolean keyboard;
    private DashboardUrl target;
    private View overlay;
    private boolean editing, resumed;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("settings", MODE_PRIVATE);
        ui = new DashboardUi(this);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(29,17,41));
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            params.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(params);
        }
        if (Build.VERSION.SDK_INT >= 29) {
            getWindow().setNavigationBarContrastEnforced(false);
            getWindow().setStatusBarContrastEnforced(false);
        }
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                // Leave the entire display to WebView. Only a keyboard reduces its height.
                int ime = insets.getInsets(WindowInsets.Type.ime()).bottom;
                v.setPadding(0,0,0,ime);
                if (keyboard && ime == 0) v.post(this::immersive);
                keyboard = ime > 0;
                return new WindowInsets.Builder(insets)
                    .setInsets(WindowInsets.Type.ime(),android.graphics.Insets.NONE).build();
            });
        }
        setContentView(root);
        immersive();
        root.requestApplyInsets();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        target = DashboardUrl.parse(prefs.getString(URL, ""));
        if (target != null && prefs.getBoolean(DIRECT,true)) open();
        else setup();
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) immersive();
    }

    @Override public void onConfigurationChanged(Configuration config) {
        super.onConfigurationChanged(config);
        root.post(this::immersive);
        root.requestApplyInsets();
    }

    @SuppressWarnings("deprecation")
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    private void back() {
        if (overlay != null) {
            if (dashboard != null) dismissOverlay();
            else finish();
        } else if (surface != null && surface.signingIn()) {
            setup();
        } else if (dashboard != null) {
            showMenu();
        } else finish();
    }

    boolean alwaysOn() { return prefs.getBoolean(ALWAYS_ON, false); }

    void setAlwaysOn(boolean enabled) {
        prefs.edit().putBoolean(ALWAYS_ON, enabled).apply();
        syncDisplay();
    }

    private void syncDisplay() {
        if (surface != null) surface.allowKeepScreenOn(resumed && overlay == null && alwaysOn());
    }

    private void dismissOverlay() {
        if (overlay != null) {
            InputMethodManager imm = (InputMethodManager)getSystemService(Context.INPUT_METHOD_SERVICE);
            if (imm != null) imm.hideSoftInputFromWindow(overlay.getWindowToken(),0);
            root.removeView(overlay);
            overlay = null;
        }
        if (dashboard != null) {
            dashboard.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_AUTO);
            if (Build.VERSION.SDK_INT >= 31) dashboard.setRenderEffect(null);
        }
        editing = false;
        syncDisplay();
    }

    private void setup() {
        dismissOverlay();
        editing = true;
        if (dashboard != null) dashboard.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        overlay = ui.settings(target == null ? "" : target.url, prefs.getBoolean(DIRECT, true));
        root.addView(overlay);
        syncDisplay();
    }

    void save(DashboardUrl url, boolean direct, boolean signIn) {
        Runnable accepted = () -> {
            prefs.edit().putString(URL, url.url).putBoolean(DIRECT, direct).apply();
            target = url;
            open(signIn);
        };
        if (url.localHttp && (target == null || !target.matches(url.url))) {
            new AlertDialog.Builder(this).setTitle("Lokale HTTP-Verbindung")
                .setMessage("HTTP ist unverschlüsselt. Verwende diese Adresse nur in deinem vertrauenswürdigen Heimnetz. HTTPS schützt auch deine Anmeldedaten.")
                .setNegativeButton("Abbrechen", null)
                .setPositiveButton("Lokal öffnen", (d, w) -> accepted.run()).show();
        } else accepted.run();
    }

    private void showMenu() {
        dismissOverlay();
        dashboard.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        if (Build.VERSION.SDK_INT >= 31) dashboard.setRenderEffect(
            RenderEffect.createBlurEffect(ui.dp(5), ui.dp(5), Shader.TileMode.CLAMP));
        overlay = ui.menu(target.authority, this::dismissOverlay, this::setup, this::open, this::finish);
        root.addView(overlay);
        syncDisplay();
    }

    private void discard() {
        if (dashboard != null) {
            WebView web = dashboard;
            dashboard = null;
            web.stopLoading();
            surface.detach();
            root.removeView(surface);
            surface = null;
            web.destroy();
        }
    }

    private void open() { open(false); }

    private void open(boolean signIn) {
        dismissOverlay();
        immersive();
        discard();
        root.removeAllViews();
        final DashboardUrl server = target;
        final WebView web = new WebView(this);
        dashboard = web;
        web.setBackgroundColor(Color.rgb(29,17,41));
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, false);
        final DashboardSurface page = new DashboardSurface(this,ui,web,server,signIn,this::setup);
        surface = page;
        root.addView(page);
        syncDisplay();
        root.requestApplyInsets();
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;
                if (server.matches(request.getUrl().toString())) return false;
                Toast.makeText(MainActivity.this,"Diese Adresse liegt außerhalb deines Dashboards.",Toast.LENGTH_SHORT).show();
                return true;
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (req.isForMainFrame() && !server.matches(url)
                        || "http".equalsIgnoreCase(req.getUrl().getScheme()) && !server.matches(url)) {
                    return new WebResourceResponse("text/plain","utf-8",403,"Blocked",
                        null,new ByteArrayInputStream(new byte[0]));
                }
                return null;
            }

            @Override public void onPageStarted(WebView v, String address, Bitmap icon) {
                if (!server.matches(address) && !"about:blank".equals(address)) {
                    v.stopLoading();
                    fail(v, "Die Weiterleitung führt zu einer anderen Adresse.");
                } else if (dashboard == v && server.matches(address)) {
                    page.start(address);
                }
            }

            @Override public void onPageCommitVisible(WebView v, String address) {
                if (dashboard == v && server.matches(address)) page.check();
            }

            @Override public void onPageFinished(WebView v, String address) {
                if (dashboard == v && server.matches(address)) page.check();
            }

            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError error) {
                if (r.isForMainFrame()) fail(v, "Prüfe die Dashboard-Adresse und deine Netzwerkverbindung.");
            }

            @Override public void onReceivedHttpError(WebView v, WebResourceRequest r, WebResourceResponse response) {
                if (r.isForMainFrame() && response.getStatusCode() >= 400 && response.getStatusCode() != 401)
                    fail(v,"Der Server meldet HTTP " + response.getStatusCode() + ". Prüfe die Adresse.");
            }

            @Override public void onReceivedSslError(WebView v, SslErrorHandler handler, SslError error) {
                handler.cancel();
                if (server.matches(error.getUrl())) fail(v,"Das Serverzertifikat ist nicht vertrauenswürdig. Prüfe Zertifikat und Adresse.");
            }
        });
        web.loadUrl(server.url);
    }

    private void fail(WebView web, String message) {
        root.post(() -> {
            if (dashboard != web || isFinishing() || isDestroyed() || editing) return;
            dismissOverlay();
            discard();
            overlay = ui.failure(message, this::open, this::setup);
            root.addView(overlay);
        });
    }

    @Override protected void onPause() {
        resumed = false;
        syncDisplay();
        if (dashboard != null) {
            dashboard.onPause();
            CookieManager.getInstance().flush();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        resumed = true;
        syncDisplay();
        if (dashboard != null) dashboard.onResume();
    }

    @Override protected void onDestroy() {
        discard();
        super.onDestroy();
    }
}
