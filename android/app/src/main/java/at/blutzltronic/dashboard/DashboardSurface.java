package at.blutzltronic.dashboard;

import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.view.View;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/** Keeps the native B above WebView until the first usable frame of each navigation. */
final class DashboardSurface extends FrameLayout {
    private final WebView web;
    private final View header, cover;
    private final DashboardUrl server;
    private final String layout;
    private boolean requestLogin, checking, detached, keepScreenAllowed;
    private long navigation;
    private final Runnable timeout = () -> reveal(navigation);

    DashboardSurface(Context context, DashboardUi ui, WebView web, DashboardUrl server,
                     boolean signIn, Runnable edit) {
        super(context);
        this.web = web;
        this.server = server;
        requestLogin = signIn;
        layout = readLayout(context);
        LinearLayout stack = new LinearLayout(context);
        stack.setOrientation(LinearLayout.VERTICAL);
        header = ui.loginHeader(server.url, edit);
        header.setVisibility(signIn ? VISIBLE : GONE);
        stack.addView(header, new LinearLayout.LayoutParams(-1,-2));
        if (Build.VERSION.SDK_INT >= 28) {
            final int x = header.getPaddingLeft(), y = header.getPaddingTop();
            stack.setOnApplyWindowInsetsListener((v, insets) -> {
                android.view.DisplayCutout d = insets.getDisplayCutout();
                header.setPadding(x + (d == null ? 0 : d.getSafeInsetLeft()),
                    y + (d == null ? 0 : d.getSafeInsetTop()),
                    x + (d == null ? 0 : d.getSafeInsetRight()),y);
                return insets;
            });
        }
        FrameLayout content = new FrameLayout(context);
        stack.addView(content, new LinearLayout.LayoutParams(-1,0,1));
        content.addView(web);
        cover = ui.loading();
        content.addView(cover);
        addView(stack);
    }

    private static String readLayout(Context context) {
        try (BufferedReader input = new BufferedReader(new InputStreamReader(
                context.getAssets().open("dashboard.js"), StandardCharsets.UTF_8))) {
            StringBuilder result = new StringBuilder();
            String line;
            while ((line = input.readLine()) != null) result.append(line).append('\n');
            return result.toString();
        } catch (IOException e) {
            return "true";
        }
    }

    private static boolean loginPage(String address) {
        String path = Uri.parse(address).getPath();
        return path != null && (path.equals("/auth") || path.startsWith("/auth/"));
    }

    boolean signingIn() { return header.getVisibility() == VISIBLE; }

    // Only the visible dashboard may prevent an idle timeout. No wake lock,
    // device-wide setting or override of the Android lock screen is needed.
    void allowKeepScreenOn(boolean allowed) {
        keepScreenAllowed = allowed;
        updateDisplay();
    }

    private void updateDisplay() {
        setKeepScreenOn(keepScreenAllowed && !detached && !signingIn() && cover.getVisibility() == GONE);
    }

    void start(String address) {
        navigation++;
        checking = false;
        if (loginPage(address)) requestLogin = false;
        header.setVisibility(requestLogin || loginPage(address) ? VISIBLE : GONE);
        cover.setVisibility(VISIBLE);
        updateDisplay();
        removeCallbacks(timeout);
        postDelayed(timeout,20000);
    }

    void check() {
        if (detached || checking) return;
        // The frontend may remove the authorization callback query before page finish.
        String address = web.getUrl();
        if (address == null || !server.matches(address)) return;
        checking = true;
        if (loginPage(address)) {
            // The server owns the entire login flow, including password and MFA.
            // Never run the dashboard layout script on an authorization page.
            requestLogin = false;
            header.setVisibility(VISIBLE);
            updateDisplay();
            ready(navigation);
        } else {
            inspect(navigation);
        }
    }

    private void inspect(long id) {
        if (detached || id != navigation) return;
        String address = web.getUrl();
        if (address == null || !server.matches(address) || loginPage(address)) return;
        web.evaluateJavascript(layout, result -> {
            if (detached || id != navigation) return;
            if ("false".equals(result) && cover.getVisibility() == VISIBLE) {
                postDelayed(() -> inspect(id),120);
                return;
            }
            requestLogin = false;
            header.setVisibility(GONE);
            ready(id);
        });
    }

    private void ready(long id) {
        web.postVisualStateCallback(id,new WebView.VisualStateCallback() {
            @Override public void onComplete(long requestId) { reveal(requestId); }
        });
    }

    private void reveal(long id) {
        if (detached || id != navigation) return;
        removeCallbacks(timeout);
        cover.setVisibility(GONE);
        updateDisplay();
    }

    void detach() {
        detached = true;
        updateDisplay();
        removeCallbacks(timeout);
        ((FrameLayout)web.getParent()).removeView(web);
    }
}
