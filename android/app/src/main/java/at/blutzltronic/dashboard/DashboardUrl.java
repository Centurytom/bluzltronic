package at.blutzltronic.dashboard;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.Locale;
import java.util.regex.Pattern;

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

    static DashboardUrl parse(String input) {
        if (input == null || input.length() > 4096) return null;
        final URI uri;
        try {
            uri = new URI(input.trim()).parseServerAuthority();
        } catch (URISyntaxException ex) {
            return null;
        }
        if (uri.getScheme() == null || uri.getHost() == null || uri.getRawUserInfo() != null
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
        if (port == -1) port = scheme.equals("https") ? 443 : 80;
        return new DashboardUrl(uri, scheme, host, port);
    }

    boolean matches(String address) {
        DashboardUrl other = parse(address);
        return other != null && origin.equals(other.origin);
    }
}
