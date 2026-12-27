package at.blutzltronic.dashboard;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.RenderEffect;
import android.graphics.Shader;
import android.net.http.SslError;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.SslErrorHandler;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.widget.Toast;
import java.io.ByteArrayInputStream;

public final class MainActivity extends Activity {
    private static final String URL = "dashboard", DIRECT = "direct";
    private SharedPreferences prefs;
    private FrameLayout root;
    private DashboardUi ui;
    private WebView dashboard;
    private ProgressBar progress;
    private DashboardUrl target;
    private View overlay;
    private boolean editing;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("settings", MODE_PRIVATE);
        ui = new DashboardUi(this);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(29,17,41));
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets a = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(a.left, a.top, a.right, a.bottom);
                return insets;
            });
            root.requestApplyInsets();
        }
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
        if (!focused) return;
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) c.hide(WindowInsets.Type.statusBars());
        } else {
            getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_FULLSCREEN);
        }
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { back(); }

    private void back() {
        if (overlay != null) {
            if (dashboard != null) dismissOverlay();
            else finish();
        } else if (dashboard != null) {
            showMenu();
        } else finish();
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
    }

    private void setup() {
        dismissOverlay();
        editing = true;
        if (dashboard != null) dashboard.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        overlay = ui.settings(target == null ? "" : target.url, prefs.getBoolean(DIRECT, true));
        root.addView(overlay);
    }

    void save(DashboardUrl url, boolean direct) {
        Runnable accepted = () -> {
            prefs.edit().putString(URL, url.url).putBoolean(DIRECT, direct).apply();
            target = url;
            open();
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
    }

    private void discard() {
        if (dashboard != null) {
            WebView web = dashboard;
            dashboard = null;
            web.stopLoading();
            root.removeView(web);
            web.destroy();
        }
        if (progress != null) root.removeView(progress);
        progress = null;
    }

    private void open() {
        dismissOverlay();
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
        root.addView(web);
        progress = new ProgressBar(this,null,android.R.attr.progressBarStyleHorizontal);
        progress.setMax(100);
        root.addView(progress,new FrameLayout.LayoutParams(-1, ui.dp(3), Gravity.TOP));
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onProgressChanged(WebView view, int value) {
                if (dashboard != view || progress == null) return;
                progress.setProgress(value);
                progress.setVisibility(value >= 100 ? View.GONE : View.VISIBLE);
            }
        });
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
                }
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
        if (dashboard != null) {
            dashboard.onPause();
            CookieManager.getInstance().flush();
        }
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (dashboard != null) dashboard.onResume();
    }

    @Override protected void onDestroy() {
        discard();
        super.onDestroy();
    }
}
