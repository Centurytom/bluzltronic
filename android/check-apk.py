"""Install-test helper. Runs against a fresh Android emulator in CI only."""
import http.server
import re
import subprocess
import threading
import time
import xml.etree.ElementTree as ET

PACKAGE = "at.blutzltronic.dashboard"
URL = "http://10.0.2.2:8123/dashboard-demo/wohnung"
DISPLAY = "Always on Display"
CREDIT = "Powered by Erna Nikolig Enterprises"
ready = threading.Event()
login = threading.Event()
resume = threading.Event()
launch = threading.Event()
release = threading.Event()


class TestServer(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/dashboard-demo/wohnung" and login.is_set():
            self.send_response(302)
            self.send_header("Location", "/auth/authorize")
            self.end_headers()
            return
        if self.path == "/loaded":
            ready.set()
        if self.path == "/continue":
            resume.wait(40)
        if self.path == "/launch":
            launch.set()
            release.wait(40)
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.path == "/dashboard-demo/wohnung":
            self.wfile.write(b"""<meta name="viewport" content="width=device-width">
                <div id="ha-launch-screen"><span class="ha-logo">Startup</span></div>
                <script>fetch('/launch').then(() => {
                    document.body.innerHTML='<h1>Test dashboard</h1>';
                    fetch('/loaded');
                })</script>""")
        if self.path == "/auth/authorize":
            self.wfile.write(b"""<meta name="viewport" content="width=device-width">
                <h1>Test login</h1><input placeholder="User"><input type="password">
                <script>fetch('/continue').then(() => location.replace('/dashboard-demo/wohnung'))</script>""")


def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=30, encoding="utf-8").strip()


def shell(*args):
    return adb("shell", *args)


def find(label, wait=30):
    end = time.monotonic() + wait
    seen = []
    windows = []
    while time.monotonic() < end:
        time.sleep(0.7)
        try:
            xml = adb("exec-out", "uiautomator", "dump", "/dev/tty")
            root = ET.fromstring(xml[:xml.index("</hierarchy>") + 12])
        except (ValueError, ET.ParseError, subprocess.CalledProcessError):
            continue
        seen = []
        windows = sorted({n.get("package", "") for n in root.iter("node")})
        for node in root.iter("node"):
            # Some images show the system's immersive tutorial even on an already
            # configured emulator. Only tap the tutorial's own confirmation.
            if (node.get("package") in ("android", "com.android.systemui")
                    and node.get("text", "").casefold() == "got it"):
                print("Android full-screen tutorial acknowledged.", flush=True)
                tap_node(node)
                break
            if node.get("package") != PACKAGE:
                continue
            for key in ["text", "content-desc", "class"]:
                value = node.get(key, "")
                if value:
                    seen.append(value)
                if " ".join(value.casefold().split()) == " ".join(label.casefold().split()):
                    return node
    raise AssertionError(f"Missing control {label!r}. Windows: {windows}. UI: {seen[:65]}")


def tap(label):
    tap_node(find(label))


def tap_node(node):
    x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.get("bounds")))
    shell("input", "tap", str((x1+x2)//2), str((y1+y2)//2))


def check_display(expected):
    # Ask WindowManager which app currently holds the screen, independent
    # of whether this emulator is charging or has a long idle timeout.
    end = time.monotonic() + 10
    holders = []
    while time.monotonic() < end:
        dump = shell("dumpsys", "window", "displays")
        if "mHoldScreenWindow=" not in dump:
            dump = shell("dumpsys", "window")
        holders = re.findall(r"mHoldScreenWindow=([^\n]*)", dump)
        if holders and any(PACKAGE in window for window in holders) == expected:
            return
        time.sleep(0.35)
    raise AssertionError(f"Expected dashboard to hold screen: {expected}. Windows: {holders}")


def display_toggle(enabled):
    switch = find(DISPLAY)
    assert switch.get("checked") == str(enabled).lower(), switch.attrib
    return switch


def start():
    ready.clear()
    print(shell("am", "start", "-W", "-a", "android.intent.action.MAIN",
                "-c", "android.intent.category.LAUNCHER", "-n", PACKAGE + "/.MainActivity"), flush=True)


def enter_address(url):
    tap("android.widget.EditText")
    time.sleep(1)
    shell("input", "text", url)
    time.sleep(0.8)
    entry = find("android.widget.EditText")
    assert entry.get("text") == url, entry.get("text")
    if "mInputShown=true" in shell("dumpsys", "input_method"):
        shell("input", "keyevent", "KEYCODE_BACK")
    tap("Dashboard öffnen   →")


def check_load():
    if not ready.wait(45):
        raise AssertionError("Local dashboard did not start in WebView")
    width, height = map(int, re.findall(r"(\d+)x(\d+)", shell("wm", "size"))[-1])
    expected = f"[0,0][{width},{height}]"
    for _ in range(5):
        bounds = find("android.webkit.WebView").get("bounds")
        if bounds == expected:
            break
    assert bounds == expected, (bounds, expected)
    print("WebView covers the whole display and executed JavaScript.", bounds, flush=True)


def activity_log():
    events = adb("logcat", "-d", "-b", "events", "wm_resume_activity:I", "wm_pause_activity:I",
                 "wm_finish_activity:I", "wm_task_moved:I", "am_kill:I", "am_proc_died:I", "am_crash:I", "*:S")
    for line in events.splitlines():
        if PACKAGE in line or "wm_resume_activity" in line:
            print(line[:280], flush=True)


with http.server.ThreadingHTTPServer(("127.0.0.1", 8123), TestServer) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        # A fresh Pixel emulator still has first-boot tasks after sys.boot_completed.
        # Let the launcher settle before testing the app's own lifecycle.
        uptime = float(shell("cat", "/proc/uptime").split()[0])
        if uptime < 110:
            print("Waiting for first boot to settle. Uptime:", uptime, flush=True)
            time.sleep(110 - uptime)
            shell("input", "keyevent", "KEYCODE_WAKEUP")
            shell("wm", "dismiss-keyguard")
        activity_log()
        start()
        assert find("BLUZLTRONIC").get("text") == "BLUZLTRONIC"
        display_toggle(False)
        try:
            find(CREDIT, wait=6)
        except AssertionError:
            # The footer is below the fold on smaller displays.
            shell("input", "swipe", "180", "1650", "180", "700", "450")
            find(CREDIT)
        print("Settings credit and default-off switch verified.", flush=True)
        enter_address(URL)
        tap("Lokal öffnen")
        assert launch.wait(35)
        find("Dashboard wird geladen")
        release.set()
        check_load()
        check_display(False)

        # Change the option immediately from the menu, without reloading.
        ready.clear()
        shell("input", "keyevent", "KEYCODE_BACK")
        tap_node(display_toggle(False))
        display_toggle(True)
        check_display(False)
        tap("Menü schließen")
        check_display(True)
        assert not ready.is_set(), "Toggling the display reloaded the page"
        print("Always on Display enabled without reloading.", flush=True)

        # Test cold restart independently of switching to the home screen.
        shell("am", "force-stop", PACKAGE)
        start()
        check_load()
        check_display(True)
        shell("input", "keyevent", "KEYCODE_BACK")
        display_toggle(True)
        check_display(False)
        tap("Adresse ändern")
        display_toggle(True)
        check_display(False)
        assert find("android.widget.EditText").get("text") == URL
        print("Restart, Android Back, app menu and saved URL verified.", flush=True)

        # The same WebView stays under the saved URL through a simulated auth redirect.
        login.set()
        ready.clear()
        tap("Bei Home Assistant anmelden")
        find("Home Assistant · Anmeldung")
        check_display(False)
        find(URL)
        find("Ändern")
        assert int(re.findall(r"\d+", find("android.webkit.WebView").get("bounds"))[1]) > 0
        login.clear()
        resume.set()
        check_load()
        check_display(True)
        shell("input", "keyevent", "KEYCODE_BACK")
        tap_node(display_toggle(True))
        display_toggle(False)
        tap("Menü schließen")
        find("android.webkit.WebView")
        check_display(False)
        shell("input", "keyevent", "KEYCODE_BACK")
        tap("Adresse ändern")
        tap_node(display_toggle(False))
        display_toggle(True)
        check_display(False)
        print("Persistence, login, disabling and settings switch verified.", flush=True)
        print("Inline sign-in, return to fullscreen and Back menu verified.", flush=True)

        # A reserved, non-resolving host separates URL validation from network errors.
        # Only a successfully parsed address can reach the WebView error screen.
        secure = "https://panel.haus.invalid:8123/dashboard-demo/wohnzimmer"
        tap("Löschen")
        enter_address(secure)
        find("Erneut versuchen", wait=55)
        check_display(False)
        tap("Adresse ändern")
        assert find("android.widget.EditText").get("text") == secure
        print("HTTPS address with port 8123 and nested path accepted and saved intact.")

        # Verify background behavior separately, after returning to a live dashboard.
        ready.clear()
        tap("Löschen")
        enter_address(URL)
        tap("Lokal öffnen")
        check_load()
        check_display(True)
        shell("input", "keyevent", "KEYCODE_HOME")
        check_display(False)
        print("System released the display on Home.", flush=True)
        activity_log()
    except Exception:
        print(adb("logcat", "-d", "-b", "crash", "-t", "40"))
        activity_log()
        print(shell("dumpsys", "activity", "exit-info", PACKAGE)[:2200])
        for line in shell("dumpsys", "window", "displays").splitlines():
            if "mCurrentFocus" in line or "mFocusedApp" in line:
                print(line)
        print(adb("exec-out", "uiautomator", "dump", "/dev/tty")[:2200])
        raise
    finally:
        server.shutdown()
