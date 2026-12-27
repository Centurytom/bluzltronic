"""Install-test helper. Runs against a fresh Android emulator in CI only."""
import http.server
import re
import subprocess
import threading
import time
import xml.etree.ElementTree as ET

PACKAGE = "at.blutzltronic.dashboard"
URL = "http://10.0.2.2:8123/dashboard-demo/wohnung"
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


def start():
    ready.clear()
    print(shell("am", "start", "-W", "-n", PACKAGE + "/.MainActivity"), flush=True)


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


with http.server.ThreadingHTTPServer(("127.0.0.1", 8123), TestServer) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        start()
        assert find("BLUZLTRONIC").get("text") == "BLUZLTRONIC"
        tap("android.widget.EditText")
        time.sleep(1)
        shell("input", "text", URL)
        time.sleep(0.8)
        entry = find("android.widget.EditText")
        print("Entered local test URL:",entry.get("text"),flush=True)
        assert entry.get("text") == URL
        if "mInputShown=true" in shell("dumpsys", "input_method"):
            shell("input", "keyevent", "KEYCODE_BACK")
        tap("Dashboard öffnen   →")
        tap("Lokal öffnen")
        assert launch.wait(35)
        find("Dashboard wird geladen")
        release.set()
        check_load()
        shell("am", "force-stop", PACKAGE)
        start()
        check_load()
        shell("input", "keyevent", "KEYCODE_BACK")
        tap("Adresse ändern")
        assert find("android.widget.EditText").get("text") == URL
        print("Restart, Android Back, app menu and saved URL verified.", flush=True)

        # The same WebView stays under the saved URL through a simulated auth redirect.
        login.set()
        ready.clear()
        tap("Bei Home Assistant anmelden")
        find("Home Assistant · Anmeldung")
        find(URL)
        find("Ändern")
        assert int(re.findall(r"\d+", find("android.webkit.WebView").get("bounds"))[1]) > 0
        login.clear()
        resume.set()
        check_load()
        shell("input", "keyevent", "KEYCODE_BACK")
        tap("Adresse ändern")
        print("Inline sign-in, return to fullscreen and Back menu verified.", flush=True)

        # A reserved, non-resolving host separates URL validation from network errors.
        # Only a successfully parsed address can reach the WebView error screen.
        secure = "https://panel.haus.invalid:8123/dashboard-demo/wohnzimmer"
        tap("Löschen")
        tap("android.widget.EditText")
        time.sleep(1)
        shell("input", "text", secure)
        time.sleep(0.8)
        entry = find("android.widget.EditText")
        assert entry.get("text") == secure, entry.get("text")
        if "mInputShown=true" in shell("dumpsys", "input_method"):
            shell("input", "keyevent", "KEYCODE_BACK")
        tap("Dashboard öffnen   →")
        find("Erneut versuchen", wait=55)
        tap("Adresse ändern")
        assert find("android.widget.EditText").get("text") == secure
        print("HTTPS address with port 8123 and nested path accepted and saved intact.")
    except Exception:
        print(adb("logcat", "-d", "-b", "crash", "-t", "40"))
        for line in shell("dumpsys", "window", "windows").splitlines():
            if "mCurrentFocus" in line or "mFocusedApp" in line:
                print(line)
        print(adb("exec-out", "uiautomator", "dump", "/dev/tty")[:2200])
        raise
    finally:
        server.shutdown()
