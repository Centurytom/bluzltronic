# Räume in Bluzltronic

Der Fork [Centurytom/bluzltronic](https://github.com/Centurytom/bluzltronic) basiert auf [Oriel](https://github.com/abz2much/oriel). Der Kartentyp bleibt `custom:oriel-shell`. Die vorhandenen Seiten und Einstellungen bleiben nutzbar. Die [Sprachwahl](deutsch.md) gilt für die gesamte Karte und den Editor.

## Installation

### Über den Home Assistant Marketplace

1. Sichere bei einem Wechsel von Oriel die Kartenkonfiguration und die bisherige Ressourcenadresse. Entferne den alten JavaScript-Eintrag, bevor du den Fork lädst. Falls du die Originalkarte als Paket installiert hast, deinstalliere dieses Paket. Die bestehende Dashboard-Karte kannst du behalten.
2. Öffne [BLUZLTRONIC im Marketplace](https://my.home-assistant.io/redirect/marketplace_repository/?owner=Centurytom&repository=bluzltronic&category=plugin). Alternativ wähle unter **Einstellungen → Marketplace** die Funktion zum Hinzufügen per Link. Verwende `https://github.com/Centurytom/bluzltronic` und den Typ **Dashboard**. Als Administrator kannst du bei Bedarf GitHub mit dem Marketplace verbinden.
3. Prüfe den Herausgeber **Centurytom** und wähle **Installieren**. Der Marketplace registriert die Ressource automatisch. Wenn du Ressourcen in YAML verwaltest, ergänze stattdessen den Eintrag unten. Übernimm den Pfad aus dem Installationsdialog, falls er abweicht.
4. Lade den Browser auf allen Geräten neu. Falls Home Assistant einen Neustart anfordert, führe ihn zuerst aus. Wähle in einer **Panel**-Ansicht eine einzelne Karte **BLUZLTRONIC (Oriel)** oder verwende `type: custom:oriel-shell`. Die vorhandenen Karten und ihre Einstellungen bleiben nutzbar.

Nur bei manueller YAML-Verwaltung unter dem vorhandenen Eintrag `lovelace.resources` ergänzen und den bisherigen Oriel-Eintrag ersetzen.

```yaml
- url: /local/community/bluzltronic/oriel.js
  type: module
```

Der Marketplace hält die automatische Sprachversion aktuell. Deutsch und Englisch, alle Seiten, der Editor und die Raumbilder sind enthalten. Updates findest du unter **Einstellungen → Updates**. Für ein benutzerdefiniertes Repository muss GitHub verbunden bleiben.

### Mit HACS vor Home Assistant 2026.11

[BLUZLTRONIC in HACS öffnen](https://my.home-assistant.io/redirect/hacs_repository/?owner=Centurytom&repository=bluzltronic&category=plugin) oder über **HACS → ⋮ → Benutzerdefinierte Repositories** die oben genannte GitHub-Adresse als **Dashboard** hinzufügen. Lade BLUZLTRONIC herunter und aktualisiere die Seite. Bei YAML-Ressourcen verwendet HACS den Pfad `/hacsfiles/bluzltronic/oriel.js`. Lade immer nur ein Modul für `custom:oriel-shell`.

### Manuell ohne Marketplace oder HACS

1. Sichere bei einer vorhandenen Oriel-Installation die bisherige JavaScript-Datei und die Kartenkonfiguration.
2. Lade [oriel-de.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel-de.js) herunter und speichere sie als `/config/www/oriel-rooms/oriel-de.js` auf dem Home-Assistant-System. Der Ordner `www` ist für statische Dateien gedacht. Lege dort keine Zugangsdaten ab.
3. Öffne in Home Assistant **Einstellungen → Dashboards → ⋮ → Ressourcen**. Falls nötig, aktiviere im Profil den erweiterten Modus. Verwende als JavaScript-Modul `/local/oriel-rooms/oriel-de.js?v=0.29.1`. Bei einem Wechsel von Oriel ändere den vorhandenen Eintrag. Lade nur eine Oriel-Version, da alle Ausgaben denselben Kartentyp registrieren.
4. Lade den Browser und das Wandtablet vollständig neu. Verwende für ein neues Dashboard eine Ansicht vom Typ **Panel** mit einer einzigen Karte **BLUZLTRONIC (Oriel)**. Bei einer vorhandenen Karte kannst du die Konfiguration beibehalten.

Für den Rückweg stellst du die ursprüngliche Ressource wieder ein und lädst den Browser neu. Die Installation über den HACS-Eintrag des Originalprojekts enthält diese Erweiterung nicht.

## Raumwahl

Tippe auf **Räume** in der Seitenleiste oder in der unteren Leiste auf dem Handy. Der erste Eintrag **Übersicht** zeigt alle Räume nach Etage. Ein Raumname öffnet direkt die Detailseite. Über **Raumwahl** wechselst du den Raum. Das Symbol mit den vier Quadraten führt zurück zur Übersicht. Lange Listen lassen sich scrollen. Mit der Tastatur funktionieren Pfeiltasten, Eingabe und Escape.

![Raumwahl mit zwei Etagen](screenshots/room-menu.jpg)

### Symbol für die Raumwahl

Wähle unter **Räume** im jeweiligen Eintrag oder im **Hausplan** beim Raum ein **Symbol**. Du kannst eine Vorlage oder **Home Assistant (MDI)** verwenden. Beispielsweise zeigt `icon: mdi:coffee-maker` eine Kaffeemaschine in der Raumwahl. Der manuelle Raumeintrag hat Vorrang vor dem Hausplan und dem Bereichssymbol aus Home Assistant. Raumbilder und eigene Fotos bleiben erhalten.

## Automatisch erkannte Räume

Oriel verwendet die Bereiche und Etagen von Home Assistant. Eine eigene Bereichszuordnung der Entität hat Vorrang vor der des Geräts. Ausgeblendete Entitäten sowie Diagnose- und Konfigurationsentitäten werden bei der automatischen Zuordnung übersprungen.

Die Kacheln zeigen Temperatur, Luftfeuchte und je nach Ausstattung Anwesenheit, Licht, Fenster und Türen, Beschattung, Medien, Heizung und Klimaanlage. **1/2** am Lampensymbol bedeutet, dass eine von zwei Lampen eingeschaltet ist. Gelb markiert offene Fenster oder Türen. Bei einem Bereich mit mehreren Sensoren verwendet Oriel bevorzugt den im Bereich festgelegten Sensor. Ansonsten wird der erste verfügbare Messwert in der Reihenfolge der Entitäts-IDs verwendet.

![Übersicht mit Beispieldaten](screenshots/rooms.jpg)

## Anwesenheit pro Raum

1. Öffne im Karteneditor **Räume** und klappe den gewünschten Raum auf. Falls der Raum nur automatisch erkannt wurde, wähle **Raum hinzufügen** und denselben Home-Assistant-Bereich.
2. Wähle unter **Anwesenheitssensoren** einen oder mehrere Bewegungs- oder Präsenzmelder. Auch ein Helfer vom Typ `input_boolean` ist möglich. Ein aktiver Sensor genügt für **Belegt**.
3. Trage bei **Ruhezeit bis zum Ausblenden** 1 bis 60 Minuten ein. Bei 5 Minuten bleibt die Raumbeschriftung nach dem letzten Wechsel auf „Aus“ noch fünf Minuten sichtbar. Erneute Anwesenheit bricht den Ablauf ab. Ohne Eingabe reagiert die Anzeige sofort.
4. Öffne **Startseite → Hausplan → Etagen → Räume**. Wähle am gezeichneten Raum denselben Bereich und aktiviere **Raumnamen anzeigen**. Alternativ kannst du Sensor und Zeit dort direkt festlegen. Pro Einstellung hat der Eintrag unter **Räume** Vorrang.

### Wenn im Wohnzimmer keine Beschriftung erscheint

Prüfe, ob der Melder in Home Assistant wirklich auf `on` steht und der Raum im Hausplan eingezeichnet ist. Die Beschriftung („Pill“) und die farbige Markierung werden gemeinsam aktiviert. Bei `pill: false` bleibt die Beschriftung verborgen. Ohne Hausplan siehst du die Anwesenheit in Übersicht und Raumdetails. Ein fehlender oder nicht verfügbarer Sensor löst keine Anwesenheit aus. Nach einem Neuladen beginnt ein Nachlauf erst wieder nach erkannter Anwesenheit.

Verknüpfe den Raum bevorzugt über seine Bereichs-ID. Ohne ID kann Oriel einen eindeutigen Namen zuordnen. Das gilt auch für ein einzelnes „Living room“ im Beispielplan und ein „Wohnzimmer“ in Home Assistant. Bei mehreren gleichnamigen Räumen sind Bereichs-IDs nötig.

Der eigene Abschnitt **Wohnzimmer** entfällt. Vorhandene Medienseiten behalten ihre Einstellungen unter **Räume → Medienraum** und den benachbarten Reitern. Bei abweichenden Namen wählst du dort den verknüpften Bereich. Ein bisher unter `living.presence` eingetragener Sensor bleibt als Rückfall erhalten.

Die Ruhezeit der Raumanzeige ist unabhängig von der Ruheuhr unter **Allgemein**. Sie schaltet keine Geräte und verdunkelt das Tablet nicht.

## Raumbilder

Oriel zeigt dasselbe Bild auf der Raumkachel und in der Detailansicht. Die 13 isometrischen Motive sind in `oriel.js` enthalten. Beim Aktualisieren genügt es, die JavaScript-Datei auszutauschen und die Versionsnummer in der Ressource anzupassen.

1. Öffne **Dashboard bearbeiten → Oriel-Karte bearbeiten → Räume**.
2. Klappe den Raum unter **Räume und Zuordnungen** auf. Für einen automatisch erkannten Raum ohne eigenen Eintrag wähle **Raum hinzufügen** und dann den vorhandenen **Bereich in Home Assistant**. Dadurch ergänzt du den vorhandenen Raum. Seine Geräte werden weiter automatisch erkannt.
3. Öffne **Raumbild**, tippe auf ein Motiv und speichere die Karte. Du kannst jedem Raum unabhängig vom Namen jedes Motiv zuweisen.

![Die 13 Motive im Editor mit ausgewählter Küche](screenshots/room-gallery.jpg)

**Automatisch** wertet zuerst den deutschen oder englischen Raumnamen, dann den Typ aus dem Hausplan und schließlich die Bereichs-ID aus. Beispielsweise bekommen „Waschküche“ und „HWR“ das Bild für den Hauswirtschaftsraum. Bei unbekannten Namen wie „Flur“ bleibt das Raumsymbol sichtbar. **Kein Bild** blendet das Bild für diesen Raum aus. Die Kachel behält ihr Symbol.

### Eigenes Foto

Unter der Galerie findest du **Eigenes Bild**. Wähle eine Bilddatei über die Medienauswahl von Home Assistant aus oder lade dort ein Bild hoch. Oriel speichert den Verweis in der Kartenkonfiguration. Wähle am besten ein Querformat von etwa 7 zu 5 mit dem wichtigsten Motiv in der Mitte. Die Karte schneidet die Ränder bei Bedarf zu.

Ein Foto hat Vorrang vor dem Motiv. Ist es nicht erreichbar, bleibt die Illustration sichtbar. Über **Automatisch**, **Kein Bild** oder ein anderes Motiv entfernst du den Fotoverweis aus der Karte. Die Datei in Home Assistant bleibt erhalten.

Für eigene Dateien im Ordner `/config/www/raeume/` kannst du auch einen Pfad wie `/local/raeume/kueche.webp` als `picture` in YAML eintragen. Verwende für private Fotos vorzugsweise die Medienauswahl. Oriel übernimmt auch eine vollständige HTTPS-Bildadresse. Ein externes Bild wird vom jeweiligen Anzeigegerät beim Anbieter abgerufen.

```yaml
rooms:
  items:
    - area: kueche
      picture: /local/raeume/kueche.webp
    - area: kinderzimmer_og
      room_image: kids
    - name: Hausbar
      room_image: bar
    - area: flur
      room_image: none
```

Ergänze vorhandene Einträge unter `rooms.items`, damit deine Gerätezuordnungen erhalten bleiben. Für die automatische Auswahl lässt du `room_image` und `picture` weg. Die folgenden Werte für `room_image` wählen ein festes Motiv.

| Raum | YAML-Wert | Raum | YAML-Wert |
|---|---|---|---|
| Wohnzimmer | `living` | Küche | `kitchen` |
| Badezimmer | `bathroom` | Schlafzimmer | `bedroom` |
| Kinderzimmer | `kids` | Büro | `office` |
| Esszimmer | `dining` | WC | `wc` |
| Hauswirtschaftsraum | `utility` | Kellerraum | `basement` |
| Heizraum | `boiler` | Vorratsraum | `pantry` |
| Bar | `bar` | | |

**Hausplan** und **Wohnzimmerseite** haben ebenfalls eine Bildauswahl. Unter **Startseite → Hausplan → Etagen → Räume** legst du das Bild für die Raumansicht des verknüpften Raums fest. Eine eigene Bildwahl unter **Räume** hat Vorrang. Die Möbel im Hausplan richten sich weiter nach dem Raumtyp.

Bei einer bestehenden Medienseite unter **Räume → Medienraum** bleibt die ursprüngliche Wohnzimmerzeichnung mit ihren Lichteffekten bei **Automatisch** aktiv. Ein ausgewähltes Motiv oder Foto ersetzt sie durch ein statisches Bild. Die Anzeige setzt voraus, dass **Raumzeichnung anzeigen** eingeschaltet ist.

## Klimaanlage auswählen

1. Öffne **Dashboard bearbeiten → Oriel-Karte bearbeiten → Räume → Raum hinzufügen**.
2. Wähle unter **Bereich in Home Assistant** den vorhandenen Raum. Verwende einen Namen ohne Bereich für einen zusätzlichen, rein manuellen Raum.
3. Wähle unter **Klimaanlage** die passende `climate.*`-Entität. Die Heizkörperthermostate desselben Zimmers kannst du unter **Heizung** zuordnen. Speichere die Karte.

Die automatische Erkennung wertet die angebotenen Betriebsarten aus. Kühlen, Heizen/Kühlen, Entfeuchten oder reiner Lüfterbetrieb kennzeichnen eine Klimaanlage. Andere `climate`-Geräte erscheinen unter Heizung. Eine manuelle Auswahl ersetzt die automatisch gefundenen Geräte dieser Kategorie im jeweiligen Raum. Ein Gerät wird in einem Raum nur einmal angezeigt.

Die Detailseite bietet die unterstützten Betriebsarten und Lüfterstufen an. Plus und Minus beachten die Grenzen und die Schrittweite des Geräts. Für Geräte mit zwei Sollwerten und für weitere Funktionen öffnest du über den Gerätenamen oder das Reglersymbol den Home-Assistant-Dialog. Ein nicht erreichbares Gerät zeigt seinen Status ohne aktive Schaltflächen für Befehle.

![Raum mit Klimaanlage und Heizung](screenshots/room-detail.jpg)

Lampen lassen sich direkt umschalten. Bei passender Geräteunterstützung kannst du Rollläden bewegen und Medien starten oder pausieren. Die automatische Erkennung beschränkt die Beschattung auf Jalousien, Vorhänge, Rollos, Rollläden und Markisen. Fenster- und Türkontakte dienen zur Anzeige.

## Weitere Einstellungen

- Unter **Räume** blendest du das Menü aus oder deaktivierst die automatische Übernahme aller Bereiche. Mit **Diesen Raum ausblenden** entfernst du einzelne Bereiche aus der Anzeige.
- Unter **Startseite → Hausplan → Etagen → Räume** kannst du einem gezeichneten Raum einen Bereich und eine Klimaanlage zuordnen. Tippe auf die sichtbare Beschriftung eines verknüpften Raums, um die Raumseite zu öffnen. Die Beschriftungen im Haus erscheinen wie bisher bei erkannter Anwesenheit. Die Übersicht bleibt auch bei Abwesenheit verfügbar.
- **Alle Räume aus dem Hausplan übernehmen** ergänzt auch nicht verknüpfte Räume. Bei einer eindeutigen Namensübereinstimmung verbindet Oriel den Raum mit dem gleichnamigen Bereich. Bei abweichenden Namen wähle den Bereich direkt aus.
- **Startseite → Raumsteuerung → Klimaanlage** und bei bestehenden Medienseiten **Räume → Medienraum → Klimaanlage** ergänzen die bestehenden Seiten um eine Schneeflocke mit Solltemperatur bzw. Status. Ein Tipp darauf öffnet den Dialog der Klimaanlage.
- Wenn du die Reihenfolge der Seiten selbst festlegst, füge `rooms` unter `general.pages_order` an der gewünschten Stelle ein.

## YAML-Beispiel

Die Raumansicht funktioniert mit vorhandenen Home-Assistant-Bereichen ohne zusätzlichen YAML-Code. Zum Überschreiben einzelner Zuordnungen kannst du den folgenden Abschnitt in deine Karte übernehmen. Ersetze Bereichs- und Entitäts-IDs durch die Werte deines Systems.

```yaml
type: custom:oriel-shell
rooms:
  enabled: true
  auto: true
  include_plan: false
  items:
    - area: wohnzimmer
      presence: [binary_sensor.wohnzimmer_praesenz]
      presence_minutes: 5
      climate: climate.wohnzimmer_split
      heating:
        - climate.wohnzimmer_heizung
    - area: schlafzimmer
      presence: [binary_sensor.schlafzimmer_bewegung]
      presence_minutes: 2
      climate: climate.schlafzimmer_klima
    - area: technikraum
      hidden: true
```

Für einen Raum ohne Bereich kannst du beispielsweise diesen Eintrag an die Liste unter `items` anhängen.

```yaml
    - name: Wintergarten
      floor: Erdgeschoss
      temperature: sensor.wintergarten_temperatur
      humidity: sensor.wintergarten_feuchte
      climate: climate.wintergarten
      lights: [light.wintergarten]
      covers: [cover.wintergarten_markise]
      openings: [binary_sensor.wintergarten_fenster]
      presence: [binary_sensor.wintergarten_praesenz]
      media: [media_player.wintergarten]
```

## Testumgebung

Die Abbildungen zeigen das gebaute Dashboard mit fiktiven Daten. `node dev/room-presence.mjs` prüft die Anwesenheitsanzeige mit simulierter Zeit. `node dev/rooms.mjs` prüft die Navigation, den Editor und die aufgerufenen Dienste mit dem Home-Assistant-Testmodell. `node dev/room-images.mjs` prüft die Motive, die Medienauswahl und den Rückfall bei nicht erreichbaren Bildern. Mit `ROOM_SHOTS=1` schreiben die Tests zusätzlich Bilder nach `dev/out`.

[Mobile Detailansicht](screenshots/room-phone.jpg) · [Konfiguration aller Oriel-Seiten](configuration.md)
