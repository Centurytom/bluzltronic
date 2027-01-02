# ![BLUZLTRONIC – your smarter home](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/bluzltronic.png)

**BLUZLTRONIC** ist ein Dashboard für Home Assistant auf Wandtablets und Smartphones. Dieser Fork erweitert [Oriel](https://github.com/abz2much/oriel) um eine **Raumübersicht nach Etagen**, eine **Raumwahl per Dropdown**, **13 wählbare Raumbilder** und eine **separate Steuerung für Klimaanlage und Heizung**. Deine bisherigen Oriel-Seiten, Farbthemen und Karteneinstellungen bleiben erhalten.

**Windows 11** · [Desktop-Widgets auf Deutsch](windows/README.md) · [Desktop widgets in English](windows/README.en.md) · [Android](android/README.md)

## Home Assistant Marketplace

<!-- ha-marketplace:exclude-start -->

[![BLUZLTRONIC im Home Assistant Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Centurytom&repository=bluzltronic&category=plugin)

1. [BLUZLTRONIC im Marketplace öffnen](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Centurytom&repository=bluzltronic&category=plugin) und **Centurytom/bluzltronic** als **Dashboard** hinzufügen. Zum Hinzufügen per Link brauchst du Administratorrechte und eine GitHub-Verbindung im Marketplace. Vor Home Assistant 2026.11 verwende [HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=Centurytom&repository=bluzltronic&category=plugin).
2. **Installieren** wählen und den Browser auf jedem Gerät neu laden. [Anleitung für den Wechsel von Oriel und für YAML-Ressourcen](docs/raeume.md#installation)

<!-- ha-marketplace:exclude-end -->

Öffne eine Ansicht vom Typ **Panel** und füge die Karte **BLUZLTRONIC (Oriel)** hinzu. In YAML genügt `type: custom:oriel-shell`. Verwende nur eine Ressource für diesen Kartentyp, da auch das ursprüngliche Oriel ihn registriert.

Das Dashboard enthält die Raumwahl, alle 13 Raumbilder, Kameras, Energie, EV, Heizung und den visuellen Editor. Es wählt Deutsch oder Englisch anhand deiner Sprache in Home Assistant. Die Android-App ist optional und wird separat auf dem Smartphone installiert.

<!-- ha-marketplace:exclude-start -->

**Bisherige manuelle Installation** – Bleibst du bei der manuellen Installation, kannst du deine Ressourcen unter `/local/oriel-rooms/` weiterverwenden. Entferne beim Wechsel zum Marketplace den alten Ressourceneintrag. Deine Kartenkonfiguration bleibt erhalten.

**[Installation und Einrichtung](docs/raeume.md#installation)** · [Heizung einrichten](docs/deutsch.md#heizung) · [EV einrichten](docs/ev.md) · [YAML-Beispiel](docs/raeume.md#yaml-beispiel) · [oriel.js herunterladen](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel.js) · [English documentation](#original-oriel-features)

<!-- ha-marketplace:exclude-end -->

## BLUZLTRONIC im Video

Wie schaltest du vom Sofa aus das Licht im Flur aus? Das Video zeigt die Raumsteuerung, den Weg des Solarstroms, das Laden eines E-Autos und die Heizung. Ab 1:40 siehst du, wie du die Android-App einrichtest.

[![Erklärvideo öffnen – BLUZLTRONIC zeigt, wohin der Solarstrom fließt](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/video/vorschau.jpg)](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/video/BLUZLTRONIC.mp4)

**[▶ Erklärvideo öffnen · 2:05 Minuten](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/video/BLUZLTRONIC.mp4)** · Deutsch mit Untertiteln · Full HD · [MP4-Datei auf GitHub](docs/video/BLUZLTRONIC.mp4)

## Android-APK · BLUZLTRONIC

Ab Android 8.0 öffnet das B auf dem Startbildschirm dein Dashboard im Vollbild. Gib bei der Einrichtung die vollständige URL ein und tippe direkt darunter auf **Bei Home Assistant anmelden**. Mit **Beim Start direkt öffnen** gelangst du künftig sofort zum Dashboard. Über die Android-Zurück-Geste erreichst du das App-Menü. Dort und in den Einstellungen kannst du **Always on Display** einschalten. Das Display bleibt dann bei sichtbarem Dashboard an. Du brauchst weder eine separate Browser-App noch die Home-Assistant-App.

**[BLUZLTRONIC.apk herunterladen · 0.3.0](https://github.com/Centurytom/bluzltronic/releases/download/android-v0.3.0/BLUZLTRONIC.apk)** · [Installation](android/README.md) · [Android-Release](https://github.com/Centurytom/bluzltronic/releases/tag/android-v0.3.0) · [SHA-256](https://github.com/Centurytom/bluzltronic/releases/download/android-v0.3.0/BLUZLTRONIC.apk.sha256)

![BLUZLTRONIC für Android mit Einrichtung, Home-Assistant-Anmeldung und Energieansicht im Vollbild mit Beispieldaten](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/android/vorschau.jpg)

**Wechsel auf 0.3.0** – Sichere zuerst die Dashboard-Adresse. Die neue Signatur erfordert eine Neuinstallation. Dabei gehen die lokalen App-Einstellungen und die Sitzung verloren. Melde dich anschließend erneut an. Deine Home-Assistant-Konfiguration bleibt erhalten.

## BLUZLTRONIC Desktop · Windows 11

**Deutsch** · Wie viel Strom liefert das Dach, wie warm ist es im Wohnzimmer und ist der Kaffee schon bereit? Wähle die passenden Home-Assistant-Entitäten aus und ziehe jedes Widget dorthin, wo du es brauchst. Größe, Farbe und Darstellung lassen sich pro Fenster einstellen. Die vier Beispiele funktionieren sofort ohne Zugangsdaten.

**English** · Keep an eye on solar power, room temperature or your coffee machine while you work. Choose your Home Assistant entities, pick one of five views and move or resize each desktop window independently. Try four sample widgets before connecting your own home.

**[Windows ZIP · 0.1.0](https://github.com/Centurytom/bluzltronic/releases/download/windows-v0.1.0/BLUZLTRONIC-Windows-0.1.0.zip)** · [Anleitung auf Deutsch](windows/README.md) · [English guide](windows/README.en.md) · [Release](https://github.com/Centurytom/bluzltronic/releases/tag/windows-v0.1.0) · [SHA-256](https://github.com/Centurytom/bluzltronic/releases/download/windows-v0.1.0/BLUZLTRONIC-Windows-0.1.0.zip.sha256)

[![BLUZLTRONIC Desktop – vier Widgets mit Beispieldaten / four demo widgets on Windows 11](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/windows/screenshots/dashboard.png)](windows/README.md)

Portable Vorschau mit deutscher Oberfläche und Lesezugriff. ZIP entpacken und `BLUZLTRONIC.exe` starten. Die EXE ist unsigniert.  
Portable read-only preview with a German interface. Extract the ZIP and run `BLUZLTRONIC.exe`. The executable is unsigned.

## Deutsch oder Englisch wählen

Dashboard und Editor wechseln gemeinsam die Sprache. Lade nach einer Änderung der Profilsprache die Seite neu.

<!-- ha-marketplace:exclude-start -->

**Manuelle Installation ohne Marketplace** – Wähle eine Datei und ersetze bei einer vorhandenen Installation den bisherigen Ressourceneintrag.

| Sprache · Language | Datei · File | JavaScript-Modul in Home Assistant |
| --- | --- | --- |
| Deutsch | [oriel-de.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel-de.js) | `/local/oriel-rooms/oriel-de.js?v=0.30.0` |
| English | [oriel-en.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel-en.js) | `/local/oriel-rooms/oriel-en.js?v=0.30.0` |
| Automatisch · Automatic | [oriel.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel.js) | `/local/oriel-rooms/oriel.js?v=0.30.0` |

<!-- ha-marketplace:exclude-end -->

[Deutsche Anleitung für alle Seiten](docs/deutsch.md) · [Deutsches YAML-Beispiel](docs/beispiel-de.yaml) · [Energie auf dem Smartphone](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/energie-de-handy.jpg)

![Energie auf Deutsch mit PV-Anlage, Netz, Speicher und Tagesverbrauch. Simulierte Messwerte.](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/energie-de.jpg)

## Klima und Hausplan ab 0.30.0

Blättere unter **Klima** mit den Pfeilen oder einem Wisch durch alle eingerichteten Thermostate. Die Raumliste verbindet eigene Einträge mit dem Hausplan und der Raumübersicht. Längere Listen lassen sich bis zum letzten Raum scrollen.

Unter **Startseite → Hausplan → Etagen → Räume → Ist-Temperatur** kannst du für die Anwesenheitsanzeige jedes Raums einen Thermostat oder eine eigene Messwert-Entität wählen. [Beispiel für das Wohnzimmer](docs/deutsch.md#klima-und-hausplan) · [English guide](docs/configuration.md#climate)

## Symbole aus Home Assistant ab 0.29.0

Öffne **Startseite → Raumsteuerung → Geräte**, wähle dein Gerät und dann **Symbol → Kaffeemaschine**. Für ein anderes Symbol wähle **Home Assistant (MDI)** im selben Menü und suche zum Beispiel nach `mdi:coffee-maker`. Auch bei **Licht** kannst du damit einen zugeordneten Schalter kennzeichnen.

[Symbole auswählen und YAML-Beispiele](docs/deutsch.md#symbole) · [Icons in English](docs/configuration.md#icons)

## Heizung ab 0.27.0

Öffne im Karteneditor **Heizung → Anlage**. Wähle **Wärmepumpe**, **Ölheizung** oder **Gastherme** und als **Heizkreissymbol** entweder **Fussbodenheizung** oder **Heizkörper**. Nach der Auswahl des Heizungstyps erscheint **Heizung** im bestehenden Menü. Auf kleinen Bildschirmen findest du den Eintrag gegebenenfalls unter **Mehr**.

Warmwasserboiler, Heizstab und Solarthermie sind optional. Die animierten Leitungen zeigen Vorlauf und Rücklauf. Ordne im Editor die Status-, Temperatur- und Energiesensoren deiner Anlage zu. Die Seite dient zur Anzeige.

Direkt neben **Heizkreis**, **Warmwasser** und **Solarthermie** kannst du die Animation für jeden Kreislauf einzeln einstellen. Wähle **Automatisch**, **Animation ein** oder **Animation aus**. Das funktioniert auch ohne Statusentität und schaltet keine Geräte. Unter **Heizung → Energie** sind alle Werte optional. Ohne Zuordnung bleibt die Energieleiste ausgeblendet.

![Heizung im bestehenden Menü mit Wärmepumpe, Fussbodenheizung und Warmwasserboiler. Simulierte Messwerte.](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/heizung-de.jpg)

[Einrichtung und YAML](docs/deutsch.md#heizung) · [Smartphone-Ansicht](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/heizung-de-handy.jpg)

## Kameras auf der Startseite und Livebild ab 0.25.0

Wähle unter **Startseite → Raumsteuerung → Kamerakacheln** die gewünschten Kameras. Die kleinen Vorschaubilder erscheinen unter den Bedienelementen. Tippe auf eine Kachel, um das Livebild zu öffnen.

Ab Version 0.26.0 kannst du unter **Startseite → Kamerafenster** für jede Einblendung die **Nachlaufzeit bei „frei“ (Sekunden)** einstellen. Mit `15` bleibt das Livebild nach der letzten Freimeldung noch 15 Sekunden geöffnet. Ohne Angabe oder mit `0` schließt es sofort.

Unter **Sicherheit** startet die große Kamera automatisch, auch beim Wechsel der Kamera. Unter **Sicherheit → Kameras und Batterien → Livebild automatisch starten** kannst du die automatische Wiedergabe ausschalten. [Anleitung zu Kameras und Livebild](docs/deutsch.md#kameras-und-livebild)

Die deutsche Oberfläche zeigt die Wohnzimmer-Pill auch bei älteren Hausplänen mit dem Namen „Living room“ als „Wohnzimmer“ an.

## Anwesenheit pro Raum ab 0.24.0

Öffne **Räume → Raum hinzufügen** oder bearbeite den vorhandenen Eintrag. Wähle den Bereich, die **Anwesenheitssensoren** und die **Ruhezeit bis zum Ausblenden** von 1 bis 60 Minuten. Nach der letzten Bewegung bleiben die Beschriftung und das Licht im Hausplan für diese Zeit sichtbar. Ohne Zeitangabe verschwinden sie sofort. Die Ruheuhr unter **Allgemein** bleibt unabhängig.

Das Wohnzimmer wird wie alle anderen Räume eingerichtet. Bereits vorhandene Medienfunktionen findest du unter **Räume**. [Anleitung und Fehlersuche für die Anwesenheitsanzeige](docs/raeume.md#anwesenheit-pro-raum)

## Was ist neu in diesem Fork?

### EV · Elektroauto laden

Die neue Seite **EV** zeigt dein Fahrzeug im Stil der Energiekarte. Der Ring um das Auto zeigt den Akkustand. Daneben siehst du die Wallbox, den Solaranteil des Ladevorgangs, die Reichweite und das Ladeziel. Darunter findest du die geladene Energie, die Kosten und den Ladeverlauf der letzten vier Stunden.

![EV im Oriel-Dashboard mit Auto, Ladeleistung, Wallbox, Solaranteil, Ladeziel und Verlauf](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/ev.jpg)

Wähle im Karteneditor unter **EV · Elektroauto** die Entitäten deiner Wallbox und deines Fahrzeugs. Für EVCC kannst du **Erkennen** verwenden. Nach der ersten Zuordnung erscheint der Menüpunkt **EV**. Ladefreigabe, Modus, Ladeziel und Stromlimit lassen sich bei Bedarf unter **Steuerung** aktivieren.

[Einrichtung mit und ohne EVCC](docs/ev.md) · [EV auf dem Smartphone](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/ev-phone.jpg)

### Raumbilder auswählen oder eigene Fotos verwenden

Im Karteneditor öffnest du **Räume → Raum hinzufügen** und wählst einen vorhandenen Home-Assistant-Bereich. Wenn du bereits einen Eintrag für den Raum hast, klappe ihn direkt auf. Unter **Raumbild** kannst du ein Motiv anklicken, ein **eigenes Bild** hochladen oder **Kein Bild** wählen. Speichere die Karte, um die Auswahl in Übersicht und Detailansicht zu übernehmen.

![Bildauswahl im Oriel-Editor mit dem Wohnzimmer und zwölf neuen isometrischen Motiven. Küche ist ausgewählt.](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/room-gallery.jpg)

**Automatisch** schlägt ein Bild anhand des Raumnamens, des Raumtyps oder der Bereichs-ID vor. Alle Motive sind in `oriel.js` enthalten. [Raumbilder einrichten und eigene Fotos einbinden](docs/raeume.md#raumbilder)

### Alle Räume auf einen Blick

Öffne **Räume → Übersicht**. Oriel übernimmt die Bereiche und Etagen aus Home Assistant und zeigt für jeden Raum eine Kachel. So siehst du auch bei Abwesenheit, wo Licht brennt, ein Fenster offen steht oder die Klimaanlage läuft.

Im Beispiel ist in der Küche ein Fenster offen. Im Wohnzimmer ist eine von zwei Lampen eingeschaltet und die Klimaanlage steht auf **Kühlen**.

![Raumübersicht mit acht Räumen auf zwei Etagen, Temperatur, Luftfeuchtigkeit und Gerätestatus](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/rooms.jpg)

### Ein Menü für alle Räume

Tippe auf **Räume** in der Seitenleiste oder unten auf dem Smartphone. Das Dropdown zeigt zuerst die **Übersicht** und darunter die Räume nach Etage. Wähle einen Raum, um direkt zu seinen Geräten zu gelangen. Über **Raumwahl** wechselst du von dort zum nächsten Zimmer.

<table>
  <tr>
    <td width="77%"><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/room-menu.jpg" alt="Aufgeklappte Raumwahl neben der Oriel-Seitenleiste mit Erdgeschoss und Obergeschoss"></td>
    <td width="23%"><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/room-phone.jpg" alt="Wohnzimmer auf dem Smartphone mit Raumwahl, Klimaanlage und Heizung im dunklen Design"></td>
  </tr>
  <tr>
    <td><sub>Tablet · Raumwahl auf der Startseite</sub></td>
    <td><sub>Smartphone · Raumdetails</sub></td>
  </tr>
</table>

### Klimaanlage und Heizung getrennt steuern

In der Raumansicht kannst du die Solltemperatur, die Betriebsart und die Lüfterstufe der Klimaanlage einstellen, soweit das Gerät diese Funktionen unterstützt. Im Beispiel ist die Klimaanlage auf **22 °C** eingestellt und die Fußbodenheizung ausgeschaltet. Auf derselben Seite findest du Licht, Beschattung, Fenster- und Türkontakte, Anwesenheit und Mediengeräte.

![Wohnzimmer mit getrennten Reglern für Klimaanlage und Fußbodenheizung sowie Licht, Jalousie, Fenster, Anwesenheit und Medien](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/room-detail.jpg)

### Eigene Geräte zuordnen

- **Automatische Erkennung** übernimmt die Bereichszuordnung der Entität. Fehlt diese, verwendet Oriel den Bereich des Geräts.
- **Räume → Raum hinzufügen** im Karteneditor öffnet die manuelle Zuordnung. Wähle einen bestehenden Bereich und unter **Klimaanlage** die passende `climate.*`-Entität. Heizkörper oder Fußbodenheizung ordnest du unter **Heizung** zu.
- **Hausplan** und Raumansicht lassen sich verknüpfen. Weise dem gezeichneten Raum einen Bereich zu. Ein Tipp auf die sichtbare Raumbeschriftung öffnet dann die Detailseite.
- **Startseite → Raumsteuerung** und bei bestehenden Medienseiten **Räume → Medienraum** haben ein zusätzliches Feld für die Klimaanlage. Über die Schneeflocke öffnest du den zugehörigen Home-Assistant-Dialog.

Die Bilder zeigen Beispieldaten. Die neuen Ansichten und Editorfelder erscheinen je nach Spracheinstellung auf Deutsch oder Englisch. [Zur vollständigen Anleitung](docs/raeume.md)

---

## Original Oriel features

**Bluzltronic** is a fork of [abz2much/oriel](https://github.com/abz2much/oriel). It adds a single **Rooms** menu with a floor overview, direct room selection and separate air conditioning and heating controls. The [EV page](docs/configuration.md#ev) shows charging data from EVCC or other Home Assistant entities and offers optional controls. Choose one of 13 bundled room illustrations or upload a photo through **Rooms → Room image** in the card editor. All pages and the card editor use one language. Download **oriel-en.js** for English, **oriel-de.js** for German or **oriel.js** for automatic selection from [dist](https://github.com/Centurytom/bluzltronic/tree/main/dist). Set a room’s optional `presence_minutes` to keep its label visible for 1 to 60 minutes after the last sensor turns off. Only register one module. The original pages remain available.

Oriel is a wall-tablet dashboard for Home Assistant, packed into one custom card. It has a frosted-glass look, thirteen colour themes, and a cut-away drawing of your own house on the home screen that shows who is in which room, the solar panels at work and the battery's charge.

Every page and every section is optional. You set it up with a visual editor, and YAML still works if you prefer it.

<a href="https://buymeacoffee.com/bluzltronic"><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/bmc-button.png" alt="Buy me a coffee" height="44"></a>

![Oriel home screen with example data](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-home.jpg)

## Pages

Rooms uses your Home Assistant areas automatically. Other optional pages appear when configured.

| Page | What it shows |
|---|---|
| Every page | The time and date first in the header. |
| Home | Greeting, weather and people; an energy card comparing today with yesterday; Today tiles and quick actions; a room panel for lights, heating, appliances, the fridge and optional camera tiles; a shopping list; the next three calendar events; camera pop-ups; and a drawing of your house (rooms with furniture, garden and driveway, solar panels and batteries) with room temperatures and presence. |
| Rooms | Choose Overview or an individual area in one dropdown. Each room shows its sensors and controls for lights, shading, media, heating and air conditioning. |
| Living room | A room band (drawing, status, doors and windows, blinds, scenes and a row of lights), then Watch (now playing, apps, TV inputs, movie mode) and Control (remote and speaker). Now playing opens a player pop-up, and opens it by itself when playback starts. |
| Energy | A drawn house with a ring showing where its power comes from, source cards for solar, grid and battery with moving lines between them; the battery and its packs; today's totals; a house-use chart; the solar forecast; the biggest consumers from Home Assistant's Energy settings, with a list of every device; inverter health. Read-only. |
| [Heating](docs/configuration.md#heating) | Animated supply and return lines for a heat pump, oil boiler or gas boiler with underfloor heating or radiators. Optional hot water tank, immersion heater, solar thermal system and energy readings. |
| Climate | Weather with a 5-day row and a next-12-hours chart; thermostats with − and + and a heating boost; a 12-hour temperature graph; room temperatures with the coldest and warmest named. |
| Household | Today first: the date, a countdown to the next event and today as a timeline with a "now" line, in each calendar's colour; your bins drawn as wheelie bins, the next one out lifted; the next seven days; a shopping list you can tick, add to and clear; an optional second to-do list and Nova's reminders, as tabs when you have both. |
| Security | Cameras first (the featured camera plays automatically on entry and when switching cameras), alarm status with a pulsing shield, doors and windows as room tiles with presence, batteries, and a 24-hour event strip. Read-only: it never arms, disarms or unlocks anything. |
| Vacuum | The robot on its base station, drawn. Pick rooms, choose Sweep or Sweep + mop and start, with a confirm step. Shows where a run is, what needs care soonest, the base station's parts and the next scheduled run. Other robot vacuums get a small card. |
| Nova | Talk to the separate Nova assistant by voice or text, answer its suggestions, see the next reminder and the latest briefing, and nap, shush or lock down. Off unless you turn it on. |
| System | A headline that says whether anything needs you, and a drawing of your server with its connections, backups and Nova, each green or amber. Around it: Home Assistant and host status, unavailable entities, tablet controls, low batteries, sensors you choose to watch, auto rotation, an optional Proxmox card (host updates and restart) and an optional debug panel. Always shown. |

<table>
<tr><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-living.jpg" alt="Living room page in the Midnight Signal theme"><br><sub>Living room · Midnight Signal</sub></td><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-energy.jpg" alt="Energy page in the Ember theme"><br><sub>Energy · Ember</sub></td></tr>
<tr><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-climate.jpg" alt="Climate page in the Deep Teal theme"><br><sub>Climate · Deep Teal</sub></td><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-family.jpg" alt="Household page in the Berry Sky theme"><br><sub>Household · Berry Sky</sub></td></tr>
<tr><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-security.jpg" alt="Security page in the Slate Harbour theme"><br><sub>Security · Slate Harbour</sub></td><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-vacuum.jpg" alt="Vacuum page in the Pine Mist theme"><br><sub>Vacuum · Pine Mist</sub></td></tr>
<tr><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/full-system.jpg" alt="System page with the debug panel in the Plum Dusk theme"><br><sub>System · Plum Dusk</sub></td><td><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/screenshots/empty-home.jpg" alt="Home with nothing configured in the Quantum Ice theme"><br><sub>Home with nothing set · Quantum Ice</sub></td></tr>
</table>

All screenshots use made-up example data. The original page gallery shows different colour themes. The Home screenshot uses the default Classic theme.

## Install

You need Home Assistant 2024.1 or newer, and a tablet or phone to show it on.

<!-- ha-marketplace:exclude-start -->

### Home Assistant Marketplace

[Open BLUZLTRONIC in the Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Centurytom&repository=bluzltronic&category=plugin) or [use HACS on older versions](https://my.home-assistant.io/redirect/hacs_repository/?owner=Centurytom&repository=bluzltronic&category=plugin). Add `Centurytom/bluzltronic` as a dashboard, install it and reload the browser. Adding a custom repository requires an administrator and a GitHub connection. The Marketplace manages updates and registers the JavaScript module automatically unless you manage dashboard resources in YAML.

Keep just one resource for `custom:oriel-shell`. If migrating from upstream Oriel or a manual copy, back up your card configuration and remove the previous resource before loading the fork. The card configuration stays the same.

### Manual installation

1. Download [oriel.js from this fork](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel.js).
2. Copy it to `/config/www/oriel-rooms/oriel.js`.
3. Under Settings › Dashboards › ⋮ › Resources, set the Oriel JavaScript module to `/local/oriel-rooms/oriel.js?v=0.30.0`. Edit the existing resource if you already use Oriel. Reload the browser.

<!-- ha-marketplace:exclude-end -->

## Quick start

1. Create a dashboard (Settings › Dashboards › Add dashboard), open it, choose Edit dashboard, and set the view type to Panel (single card).
2. Add a card and choose **BLUZLTRONIC (Oriel)**, or use `type: custom:oriel-shell` in a manual card.
3. Open a section in the editor and press Auto-detect. Tick the suggestions you want, fill in the rest, and save.

With nothing set you get the greeting, the clock, a plain house outline, a short "Set up Oriel" card that links back here, and the System page. The card goes away as soon as anything is set. Add things one section at a time.

The editor groups settings into sections including General, Home and Rooms. Existing media controls are under Rooms. Auto-detect looks at your entities and suggests matches, but nothing changes until you press Apply, and it never touches a field you have already filled. If an entity does not exist or is the wrong type, the editor warns you as you type; you can still save, and the tablet shows a dash for it. Show code editor switches to YAML at any time.

## Looks

Pick one of thirteen themes under General › Theme, or set your own accent colour. Every theme is checked for readable contrast. See [Themes](docs/features.md#themes) for the full list.

## Also included

- On a narrow screen the same card turns into a scrolling single column with a tab bar ([phone layout](docs/features.md#phone-layout)).
- A dark clock screen can cover the tablet when nobody is in the room and go away when someone comes back ([idle clock](docs/features.md#idle-clock)).
- The tablet can step through the pages by itself, pausing after a touch ([auto rotation](docs/features.md#auto-rotation)).
- A button in the header hides Home Assistant's header and sidebar, with no add-on needed ([wall tablet setup](docs/features.md#wall-tablet-setup)).

## Privacy and safety

Oriel loads nothing from the internet: the font is bundled and the icons are built in. Security and Energy are read-only, so Oriel never arms, disarms, unlocks or opens anything. Starting the vacuum, cleaning rooms and resets always ask first, with an extra warning at night. On Climate and Household, Oriel only changes what you ask for, such as a thermostat target or an item on your list. It does not show who changed the alarm, only whether the change was automatic.

## Documentation

- [Configuration](docs/configuration.md): every option, the house plan and Nova.
- [Features in detail](docs/features.md): themes, idle clock, auto rotation, the phone layout, wall tablet setup, troubleshooting and accessibility.
- [Development](docs/development.md): building, testing and releasing.
- [Changelog](CHANGELOG.md)

## Support

Oriel is free and stays free. If you would like to say thanks:

<a href="https://buymeacoffee.com/bluzltronic"><img src="https://raw.githubusercontent.com/Centurytom/bluzltronic/main/docs/bmc-button.png" alt="Buy me a coffee" height="44"></a>

## Licence

MIT, see [LICENSE](LICENSE). The bundled Outfit font is © The Outfit Project Authors under the SIL Open Font License 1.1 ([src/fonts/OFL.txt](src/fonts/OFL.txt)).
