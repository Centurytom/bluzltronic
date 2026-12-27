package at.blutzltronic.dashboard;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;
import java.util.regex.Pattern;
import java.util.regex.Matcher;

/** Only URLs entered on the device can become a dashboard. No deep links. */
final class DashboardUrl {
    private static final Pattern PRIVATE = Pattern.compile(
        "(?:10[.][0-9]{1,3}|192[.]168|172[.](?:1[6-9]|2[0-9]|3[01]))[.][0-9]{1,3}[.][0-9]{1,3}");
    final String url;
    final String authority;
    final boolean localHttp;
    private final String origin;

    private DashboardUrl(URI value, String scheme, String host, int port) {
        url = value.toASCIIString();
        authority = value.getRawAuthority();
        localHttp = scheme.equals("http");
        origin = scheme + "://" + host + ":" + port;
    }

    // Only clean text entered by the user. Never rewrite a link from a web page.
    private static final Pattern MARKDOWN = Pattern.compile(
        "^\\[([^\\]]*)\\]\\((https?://[^\\s]+)\\)$", Pattern.CASE_INSENSITIVE);

    static String cleanEntry(String input) {
        if (input == null || input.length()>8192) return "";
        String s = input.replaceAll("[\\u200B\\u200E\\u200F\\uFEFF\\u00AD]", "")
                .replaceAll("^[\\s\\p{Z}]+|[\\s\\p{Z}]+$", "");
        if (s.startsWith("<") && s.endsWith(">")) s = s.substring(1,s.length()-1).trim();
        Matcher md = MARKDOWN.matcher(s);
        if (md.matches() && md.group(1).equals(md.group(2))) s = md.group(2);
        // Message apps may wrap a long URL after a slash or at a line break.
        return s.replaceAll("[ \\t]*[\\r\\n]+[ \\t]*", "");
    }

    static String entryError(String value) {
        if (value.isEmpty()) return "Gib deine Dashboard-Adresse ein oder tippe auf „URL einfügen“.";
        if (!value.matches("(?i)^https?://.*")) return "Die Adresse muss mit https:// oder http:// beginnen.";
        if (value.matches(".*[\\s\\p{Z}].*")) return "Die Adresse enthält Leerzeichen. Bitte korrigiere sie.";
        if (value.matches("(?i)^https?://[^/?#]*@.*")) return "Entferne Benutzername und Passwort aus der Adresse.";
        if (value.regionMatches(true,0,"http://",0,7))
            return "HTTP ist nur für private IPv4-Adressen und .local erlaubt. Verwende sonst HTTPS.";
        return "Prüfe Servername und Port. Zum Beispiel https://haus.example:8123/lovelace/0";
    }

    static DashboardUrl parse(String input) {
        if (input == null || input.length() > 4096) return null;
        final URI uri;
        try {
            uri = new URI(input.trim());
        } catch (URISyntaxException ex) {
            return null;
        }
        if (uri.getScheme() == null || uri.getHost() == null || uri.getHost().isEmpty()
                || uri.getRawAuthority() == null || uri.getRawAuthority().endsWith(":")
                || uri.getRawAuthority().contains("%") || uri.getRawAuthority().contains("@")) return null;
        String scheme = uri.getScheme().toLowerCase(Locale.ROOT);
        String host = uri.getHost().toLowerCase(Locale.ROOT);
        if (!scheme.equals("https") && !(scheme.equals("http")
                && (host.endsWith(".local") || PRIVATE.matcher(host).matches()))) return null;
        if (scheme.equals("http") && !host.endsWith(".local")) {
            for (String part : host.split("[.]")) {
                if (part.length() > 1 && part.charAt(0) == '0') return null;
                if (Integer.parseInt(part) > 255) return null;
            }
        }
        int port = uri.getPort();
        if (port == 0 || port > 65535) return null;
        String expected = host + (port == -1 ? "" : ":" + port);
        if (!expected.equalsIgnoreCase(uri.getRawAuthority())) return null;
        if (port == -1) port = scheme.equals("https") ? 443 : 80;
        return new DashboardUrl(uri, scheme, host, port);
    }

    boolean matches(String address) {
        DashboardUrl other = parse(address);
        return other != null && origin.equals(other.origin);
    }
}
