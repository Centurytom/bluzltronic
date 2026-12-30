# BLUZLTRONIC Desktop für Windows 11

[English guide](README.en.md) · [Windows-Release](https://github.com/Centurytom/bluzltronic/releases/tag/windows-v0.1.0) · [Quellcode und Tests](BUILD.md)

Behalte beim Arbeiten die Raumtemperatur, die Leistung deiner Photovoltaikanlage oder den Status der Kaffeemaschine im Blick. Jedes Widget ist ein eigenes Windows-Fenster. Du wählst pro Fenster die Entitäten, die Darstellung, die Größe und den Platz auf dem Desktop. Die App verbindet sich direkt mit Home Assistant. Die Dashboard-Karte und die Android-App sind dafür optional.

![Die Widget-Verwaltung im Demomodus mit Wohnzimmer, Solarleistung, Batteriespeicher und Küche](screenshots/dashboard.png)

*Die vier mitgelieferten Beispiele verwenden simulierte Werte. Alle Screenshots zeigen die deutsche Oberfläche der Vorschau 0.1.0.*

## In zwei Minuten ausprobieren

1. Lade [BLUZLTRONIC-Windows-0.1.0.zip](https://github.com/Centurytom/bluzltronic/releases/download/windows-v0.1.0/BLUZLTRONIC-Windows-0.1.0.zip) und bei Bedarf die [SHA-256-Prüfsumme](https://github.com/Centurytom/bluzltronic/releases/download/windows-v0.1.0/BLUZLTRONIC-Windows-0.1.0.zip.sha256) herunter. Die portable EXE ist unsigniert. Wie du die Datei prüfst, steht [hier](BUILD.md#sha-256).
2. Entpacke die ZIP-Datei in einen eigenen Ordner und öffne `BLUZLTRONIC.exe`. Die App benötigt Windows 11 mit [.NET Framework 4.8 oder neuer](https://learn.microsoft.com/de-de/dotnet/framework/install/on-windows-11). Eine Installation mit Administratorrechten ist nicht erforderlich.
3. Beim ersten Start siehst du die vier Demo-Widgets. Wähle **Desktop anzeigen**, ziehe ein Widget an die gewünschte Stelle und ändere seine Größe am Dreieck rechts unten.
4. Öffne mit einem Doppelklick auf das **B** im Infobereich der Taskleiste wieder die Verwaltung. Über **••• → Beispiele wiederherstellen** kannst du deine Demo-Auswahl zurücksetzen. Deine eigenen Home-Assistant-Widgets bleiben erhalten.

![Ein frei platzierbares Wohnzimmer-Widget mit Temperatur und zwei Zusatzwerten](screenshots/widget.png)

*Die Fenster laufen, solange die App geöffnet ist. Sie erscheinen direkt auf dem Desktop, unabhängig von der Windows-Widgetleiste (Win + W).*

## Home Assistant verbinden

![Verbindungsfenster mit leerem Adress- und Tokenfeld sowie optionaler Speicherung](screenshots/connection.png)

1. Öffne in Home Assistant **Profil → Sicherheit** und erstelle ein **langlebiges Zugriffstoken**. Kopiere es sofort und behandle es wie ein Passwort. Verwende möglichst ein eigenes Konto mit wenigen Rechten. Die App zeigt Zustände an und sendet keine Schaltbefehle. Die Berechtigungen des Tokens richten sich nach dem Konto.
2. Klicke in der Verwaltung auf **Home Assistant verbinden**. Gib die Basisadresse deines Servers ein, etwa `https://haus.example:8123`. Ersetze den Beispielnamen und den Port durch deine Daten. Bei einer Dashboard-URL übernimmt die App nur Protokoll, Host und Port. Entferne Zugangsdaten, Abfrageparameter und Sprungmarken aus der Adresse.
3. Füge das Token unter **Langlebiges Zugriffstoken** ein. Aktiviere **Token für dieses Windows-Konto geschützt speichern** nur auf einem geeigneten PC. Ohne Häkchen gibst du das Token nach dem nächsten Start wieder ein.
4. Wähle **Verbinden**. Sobald die Entitäten geladen sind, wähle **Widget hinzufügen**. Der Demomodus und die echte Verbindung haben getrennte Widget-Listen. Über **Verbindung → Demo** kehrst du zu den Beispielen zurück.

Verwende bevorzugt HTTPS mit einem gültigen Zertifikat. HTTP ist nur für private IPv4-Adressen, lokale Loopback-Adressen und Namen mit `.local` nach einer Warnung möglich. Dabei wird das Token unverschlüsselt übertragen. Die App nutzt den [WebSocket-Endpunkt](https://developers.home-assistant.io/docs/api/websocket/) `/api/websocket` am Serverstamm. Ein Reverse Proxy muss diesen Pfad und WebSocket-Verbindungen weiterleiten.

## Das erste eigene Widget

![Widget-Editor mit Raumdarstellung, Vorschau, Größenwahl und Entitätensuche](screenshots/editor.png)

**Beispiel Küche** — Öffne **Widget hinzufügen**, gib als Titel „Küche“ ein und wähle unter **Darstellung** die Option **Raum**. Stelle das Motiv auf **Küche**. Suche zuerst den Gerätestatus deiner Kaffeemaschine, dann die Raumtemperatur und das Licht. Im Demomodus kannst du dafür `sensor.kaffee`, `sensor.temperatur_kueche` und `light.kueche` verwenden. Im Livebetrieb wählst du die entsprechenden Entitäten deiner Installation.

Die erste Entität liefert den Hauptwert, etwa „Bereit“. Mit **↑** änderst du die Reihenfolge, mit **×** entfernst du eine Auswahl. Die Suche findet Namen und Entitäts-IDs und zeigt bis zu 250 Treffer gleichzeitig. Grenze bei vielen Treffern die Suche ein.

| Darstellung | Auswahl | Beispiel und Verhalten |
| --- | --- | --- |
| Wert | 1 Entität | Zeigt einen Textzustand oder einen Messwert mit Einheit an. |
| Verlauf | 1 Zahlensensor | Zeichnet ab zwei Messpunkten bis zu 60 Werte der laufenden Sitzung in gleichem Abstand. Die App lädt keine Historie aus Home Assistant. |
| Rundanzeige | 1 Zahlensensor | Stelle etwa für den Speicher 0 als Minimum und 100 als Maximum ein. |
| Raum | 1 bis 3 Entitäten | Kombiniert einen Hauptwert mit bis zu zwei Zusatzwerten. Zur Wahl stehen 13 Raummotive und ein Auto. |
| Liste | 1 bis 6 Entitäten | Bündelt zum Beispiel Fensterkontakte. Bei längeren Listen wächst die Mindesthöhe. |

Wähle eine von sechs Akzentfarben und **S** (248 × 146), **M** (350 × 194) oder **L** (490 × 280). Alternativ gibst du Breite (210–1800) und Höhe (120–1200) in Windows-Anzeigeeinheiten ein. Wähle **Speichern → Desktop anzeigen**.

## Fenster verwalten

- **Verschieben und anpassen** — Ziehe die Fläche oder die Ecke rechts unten. Ein Doppelklick auf das Widget öffnet den Editor.
- **Fixieren** — Öffne per Rechtsklick das Menü. **Position und Größe sperren** schützt vor versehentlichem Verschieben. **Immer im Vordergrund** hält ein Widget über anderen Fenstern.
- **Kopieren oder ausblenden** — Mit **Duplizieren** erstellst du eine Variante. **Ausblenden** behält die Konfiguration. **Entfernen** löscht das Widget nach Bestätigung.
- **Wiederfinden** — Klicke mit der rechten Maustaste auf das **B** im Infobereich und wähle **Widgets verwalten**. Mit **••• → Alle einblenden** holst du versteckte Widgets zurück. **Anordnen** verteilt sie auf dem Hauptbildschirm neu.
- **Beenden und aktualisieren** — Wähle **Beenden** im Menü des **B**, bevor du eine neue ZIP entpackst. Die Einstellungen liegen außerhalb des Programmordners.

## Wenn etwas fehlt

| Anzeige | Was du prüfen kannst |
| --- | --- |
| OFFLINE | Die letzten Werte können veraltet sein. Prüfe Netzwerk, Zertifikat und Proxy. Nach einem Verbindungsabbruch versucht die App nach etwa 12 Sekunden erneut zu verbinden. |
| Zugriff abgelehnt | Öffne **Verbindung**, gib ein gültiges Token für diesen Server ein und verbinde erneut. |
| Entität fehlt | Prüfe die ID, die Rechte des Kontos und ob der Demomodus aktiv ist. Suche nach der vollständigen ID. |
| Keine Kurve | Wähle eine numerische Entität und warte auf einen zweiten Messpunkt. Für „Bereit“ oder „Aus“ eignet sich **Wert** oder **Raum**. |

## Daten und Zugriff

Die Datei `%LOCALAPPDATA%\BLUZLTRONIC\Desktop\widgets.json` enthält die Serveradresse, die Widget-Auswahl, Entitäts-IDs, Titel und Fensterpositionen. Bei aktivierter Speicherung schützt Windows das Token mit [DPAPI für das aktuelle Benutzerkonto](https://learn.microsoft.com/de-de/dotnet/api/system.security.cryptography.dataprotectionscope). Messreihen bleiben im Arbeitsspeicher. Veröffentliche die Konfigurationsdatei niemals in einem Issue.

**Verbindung → Zugang entfernen** entfernt Server und gespeichertes Token auf diesem PC. Die Widget-Auswahl bleibt bestehen. Für einen vollständigen Widerruf lösche das [Zugriffstoken](https://developers.home-assistant.io/docs/auth_api/) zusätzlich im Home-Assistant-Profil. Möchtest du auch das Layout löschen, beende die App und entferne nur die oben genannte Datei.
