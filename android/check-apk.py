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


class TestServer(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/loaded":
            ready.set()
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        if self.path == "/dashboard-demo/wohnung":
            self.wfile.write(b"<h1>Test dashboard</h1><script>fetch('/loaded')</script>")


def adb(*args):
    return subprocess.check_output(["adb", *args], timeout=30, encoding="utf-8").strip()


def shell(*args):
    return adb("shell", *args)


def find(label, wait=30):
    end = time.monotonic() + wait
    seen = []
    while time.monotonic() < end:
        time.sleep(0.7)
        try:
            xml = adb("exec-out", "uiautomator", "dump", "/dev/tty")
            root = ET.fromstring(xml[:xml.index("</hierarchy>") + 12])
        except (ValueError, ET.ParseError, subprocess.CalledProcessError):
            continue
        seen = []
        for node in root.iter("node"):
            if node.get("package") != PACKAGE:
                continue
            for key in ["text", "content-desc", "class"]:
                value = node.get(key, "")
                if value:
                    seen.append(value)
                if " ".join(value.casefold().split()) == " ".join(label.casefold().split()):
                    return node
    raise AssertionError(f"Missing control {label!r}. UI: {seen[:65]}")


def tap(label):
    node = find(label)
    x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.get("bounds")))
    shell("input", "tap", str((x1+x2)//2), str((y1+y2)//2))


def start():
    ready.clear()
    print(shell("am", "start", "-W", "-n", PACKAGE + "/.MainActivity"), flush=True)


def check_load():
    if not ready.wait(45):
        raise AssertionError("Local dashboard did not start in WebView")
    find("android.webkit.WebView")
    print("WebView loaded the test dashboard and executed JavaScript.", flush=True)


with http.server.ThreadingHTTPServer(("127.0.0.1", 8123), TestServer) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        start()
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
        check_load()
        shell("am", "force-stop", PACKAGE)
        start()
        check_load()
        shell("input", "keyevent", "KEYCODE_BACK")
        tap("Adresse ändern")
        assert find("android.widget.EditText").get("text") == URL
        print("Restart, Android Back, app menu and saved URL verified.", flush=True)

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
        raise
    finally:
        server.shutdown()
