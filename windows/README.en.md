# BLUZLTRONIC Desktop for Windows 11

[Deutsche Anleitung](README.md) · [Windows release](https://github.com/Centurytom/bluzltronic/releases/tag/windows-v0.1.0) · [Build and test](BUILD.md)

Keep an eye on room temperature, solar output or the coffee machine while you work. Each widget runs in its own Windows window. Pick the entities, layout, size and position for each one. The app connects directly to Home Assistant and works independently of the BLUZLTRONIC dashboard card and Android app.

![Widget manager in demo mode with a living room, solar output, battery storage and a kitchen](screenshots/dashboard.png)

*The four examples use simulated readings. The 0.1.0 preview has a German interface. This guide pairs the actual German labels with English instructions.*

## Try the demo

1. Download [BLUZLTRONIC-Windows-0.1.0.zip](https://github.com/Centurytom/bluzltronic/releases/download/windows-v0.1.0/BLUZLTRONIC-Windows-0.1.0.zip) and, optionally, the [SHA-256 checksum](https://github.com/Centurytom/bluzltronic/releases/download/windows-v0.1.0/BLUZLTRONIC-Windows-0.1.0.zip.sha256). The portable executable is unsigned. See [how to check the download](BUILD.md#sha-256).
2. Extract the ZIP to its own folder and open `BLUZLTRONIC.exe`. Use Windows 11 with [.NET Framework 4.8 or later](https://learn.microsoft.com/en-us/dotnet/framework/install/on-windows-11). You can run the app as a regular user.
3. On first launch, select **Desktop anzeigen** (show desktop) to open the four sample widgets. Drag a widget to move it. Drag the triangle in its lower right corner to resize it.
4. Double-click the **B** in the taskbar notification area to return to the manager. **••• → Beispiele wiederherstellen** (restore examples) resets the demo layout. Your own Home Assistant widgets are stored separately.

![A floating living room widget displaying the temperature and two secondary readings](screenshots/widget.png)

*Widgets run while the app is open. They appear on the desktop independently of the Windows Widgets board (Win + W).*

## Connect Home Assistant

![Connection window with empty server and token fields and an optional save checkbox](screenshots/connection.png)

1. In Home Assistant, go to **Profile → Security** and create a **long-lived access token**. Copy it immediately and treat it like a password. Prefer a dedicated account with limited permissions. The app reads states and sends no device commands. The token carries the permissions of its account.
2. Select **Home Assistant verbinden** (connect Home Assistant) in the manager. Enter your server's base URL, such as `https://house.example:8123`. Replace the host and port with your own. For a dashboard URL, the app keeps only the scheme, host and port. Remove credentials, query strings and fragments from the URL.
3. Paste your token under **Langlebiges Zugriffstoken** (long-lived access token). On a trusted PC, you can select **Token für dieses Windows-Konto geschützt speichern** to save it for your Windows account. Leave it unchecked to enter it again after restarting.
4. Click **Verbinden** (connect). Once the entities load, choose **Widget hinzufügen** (add widget). Use **Verbindung → Demo** (connection → demo) to return to the sample data.

Prefer HTTPS with a valid certificate. HTTP requires confirmation and is limited to private IPv4 addresses, loopback addresses and `.local` names. It sends the token in clear text. The app connects to Home Assistant's [WebSocket API](https://developers.home-assistant.io/docs/api/websocket/) at `/api/websocket` at the server root. A reverse proxy must forward this path and support WebSocket upgrades.

## Create a kitchen widget

![Room widget editor with a preview, size controls and an entity search field](screenshots/editor.png)

Select **Widget hinzufügen** (add widget), enter “Kitchen” under **Titel** (title) and choose **Raum** (room) under **Darstellung** (view). Set **Motiv** (image) to **Küche** (kitchen). Select the coffee machine status first, followed by room temperature and the light. Try `sensor.kaffee`, `sensor.temperatur_kueche` and `light.kueche` in the demo. When connected, choose equivalent entities from your own installation.

The first entity supplies the main reading, such as “Bereit” (ready). Use **↑** to move an item up and **×** to remove it. Search by friendly name or entity ID. The list shows up to 250 results at a time, so narrow your search if needed.

| View in the app | Selection | What it shows |
| --- | --- | --- |
| Wert (value) | 1 entity | A text state or a reading with its unit. |
| Verlauf (trend) | 1 numeric entity | A line after two readings, with up to 60 evenly spaced samples from the current session. The app does not fetch historical data. |
| Rundanzeige (gauge) | 1 numeric entity | A dial with a custom range. Try 0 to 100 for battery percentage. |
| Raum (room) | 1–3 entities | One main and up to two secondary readings. Choose from 13 room images and a car. |
| Liste (list) | 1–6 entities | A compact group of states, such as window contacts. The minimum height increases with longer lists. |

Pick one of six colors under **Akzentfarbe** (accent color). Choose **S** (248 × 146), **M** (350 × 194) or **L** (490 × 280). Alternatively, enter **Breite** (width, 210–1800) and **Höhe** (height, 120–1200) in Windows device-independent units. Click **Speichern → Desktop anzeigen** (save → show desktop).

## Manage your windows

- **Move and edit** — Drag the widget or its bottom right corner. Double-click the widget to open its editor.
- **Lock or pin** — Right-click and choose **Position und Größe sperren** to lock the layout or **Immer im Vordergrund** to keep the widget above other windows.
- **Copy or hide** — **Duplizieren** creates a copy. **Ausblenden** hides a widget and keeps its settings. **Entfernen** deletes it after confirmation.
- **Recover missing widgets** — Right-click the **B** in the notification area and select **Widgets verwalten** (manage widgets). Select **••• → Alle einblenden** (show all) to restore hidden widgets. **Anordnen** (arrange) places widgets on the primary display.
- **Quit and update** — Choose **Beenden** (quit) from the **B** menu before extracting a new ZIP. Settings are stored outside the app folder.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| OFFLINE | The last readings may be stale. Check your network, certificate and proxy. The app retries a dropped connection after about 12 seconds. |
| Zugriff abgelehnt (access denied) | Select **Verbindung**, provide a valid token for this server and reconnect. |
| Entity missing | Check the ID, account permissions and whether demo mode is active. Search for the full ID. |
| No trend line | Pick a numeric entity and wait for a second reading. Use **Wert** or **Raum** for text states such as “Bereit” (ready) or “Aus” (off). |

## Data and access

The file `%LOCALAPPDATA%\BLUZLTRONIC\Desktop\widgets.json` contains the server address, widget choices, entity IDs, titles and window positions. If you save a token, Windows protects it with [DPAPI for the current user](https://learn.microsoft.com/en-us/dotnet/api/system.security.cryptography.dataprotectionscope). Trend samples stay in memory. Keep the settings file out of public issues.

Select **Verbindung → Zugang entfernen** (connection → remove access) to clear the local server and stored token while retaining the widget selection. Revoke the [access token](https://developers.home-assistant.io/docs/auth_api/) separately in your Home Assistant profile. To remove the layout too, quit the app and delete only the settings file named above.
