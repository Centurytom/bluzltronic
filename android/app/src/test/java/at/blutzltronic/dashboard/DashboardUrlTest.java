package at.blutzltronic.dashboard;

import static org.junit.Assert.*;
import org.junit.Test;

public final class DashboardUrlTest {
    @Test public void acceptsDashboardPathsAndLocalNetworks() {
        String address = "https://haus.example/lovelace/0?kiosk#start";
        assertEquals(address, DashboardUrl.parse(" " + address + " ").url);
        for (String host : new String[]{"homeassistant.local", "192.168.1.10", "10.0.0.5",
                "172.16.0.1", "172.31.0.1"}) {
            assertTrue(DashboardUrl.parse("http://" + host + ":8123/lovelace").localHttp);
        }
    }

    @Test public void acceptsCopiedDashboardAddresses() {
        String address = "https://panel.haus.example:8123/dashboard-demo/wohnung";
        for (String value : new String[]{address, "\u00a0"+address+"\u00a0",
                "\u200e"+address+"\u200f", "\ufeff<"+address+">", "["+address+"]("+address+")",
                address.replace("/wohnung", "/\nwohnung"), address.replace("-", "-\u200B")}) {
            String cleaned = DashboardUrl.cleanEntry(value);
            assertEquals(address, cleaned);
            DashboardUrl parsed = DashboardUrl.parse(cleaned);
            assertEquals(address, parsed.url);
            assertTrue(parsed.matches(address));
            assertTrue(parsed.matches("https://panel.haus.example:8123/auth/authorize"));
            assertFalse(parsed.matches("https://panel.haus.example/auth/authorize"));
        }
        assertNull("invalid URL", DashboardUrl.parse(DashboardUrl.cleanEntry(
            "https://panel.haus.example:8123/other dashboard")));
        assertNull("credentials", DashboardUrl.parse(DashboardUrl.cleanEntry(
            "https://user:pass@panel.haus.example:8123/lovelace")));
    }

    @Test public void rejectsUnsupportedAddresses() {
        for (String url : new String[]{"", "example.org", "javascript:void(0)", "http://haus.example",
                "http://172.32.0.1", "http://192.168.1.3.example", "file:///test", "content://test",
                "https://a:b@host.example", "https://host.example:0", "https://host.example:65536",
                "https://host.example:", "http://10.1.2.999", "http://home.local@other.example"}) {
            assertNull(url, DashboardUrl.parse(url));
        }
    }

    @Test public void matchesOnlyTheChosenOrigin() {
        DashboardUrl server = DashboardUrl.parse("https://Haus.example/lovelace/0");
        assertTrue(server.matches("https://haus.example:443/auth/authorize?client_id=abc"));
        assertFalse(server.matches("https://haus.example:8123/dashboard"));
        assertFalse(server.matches("https://haus.example.invalid/login"));
        assertFalse(server.matches("https://haus.example@evil.example/"));
        assertFalse(server.matches("intent://other"));
    }
}
