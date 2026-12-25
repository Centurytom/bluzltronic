# Räume in Oriel

Der Fork [Centurytom/oriel](https://github.com/Centurytom/oriel) erweitert Oriel 0.19.1. Der Kartentyp bleibt `custom:oriel-shell`. Die vorhandenen Seiten und Einstellungen bleiben nutzbar. Die neue Raumansicht und ihre Editorfelder verwenden Deutsch, wenn Home Assistant auf Deutsch eingestellt ist. Andernfalls verwenden sie Englisch.

## Installation

1. Sichere bei einer vorhandenen Oriel-Installation die bisherige JavaScript-Datei und die Kartenkonfiguration.
2. Lade [oriel.js](https://raw.githubusercontent.com/Centurytom/oriel/main/dist/oriel.js) herunter und speichere sie als `/config/www/oriel-rooms/oriel.js` auf dem Home-Assistant-System. Der Ordner `www` ist für statische Dateien gedacht. Lege dort keine Zugangsdaten ab.
3. Öffne in Home Assistant **Einstellungen → Dashboards → ⋮ → Ressourcen**. Falls nötig, aktiviere im Profil den erweiterten Modus. Verwende als JavaScript-Modul `/local/oriel-rooms/oriel.js?v=0.20.0`. Bei einem Wechsel von Oriel ändere den vorhandenen Eintrag. Lade nur eine Oriel-Version, da beide denselben Kartentyp registrieren.
4. Lade den Browser und das Wandtablet vollständig neu. Verwende für ein neues Dashboard eine Ansicht vom Typ **Panel** mit einer einzigen Oriel-Karte. Bei einer vorhandenen Karte kannst du die Konfiguration beibehalten.

Für den Rückweg stellst du die ursprüngliche Ressource wieder ein und lädst den Browser neu. Die Installation über den HACS-Eintrag des Originalprojekts enthält diese Erweiterung nicht.

## Raumwahl

Tippe auf **Räume** in der Seitenleiste oder in der unteren Leiste auf dem Handy. Der erste Eintrag **Übersicht** zeigt alle Räume nach Etage. Ein Raumname öffnet direkt die Detailseite. Über **Raumwahl** wechselst du den Raum. Das Symbol mit den vier Quadraten führt zurück zur Übersicht. Lange Listen lassen sich scrollen. Mit der Tastatur funktionieren Pfeiltasten, Eingabe und Escape.

![Raumwahl mit zwei Etagen](screenshots/room-menu.jpg)

## Automatisch erkannte Räume

Oriel verwendet die Bereiche und Etagen von Home Assistant. Eine eigene Bereichszuordnung der Entität hat Vorrang vor der des Geräts. Ausgeblendete Entitäten sowie Diagnose- und Konfigurationsentitäten werden bei der automatischen Zuordnung übersprungen.

Die Kacheln zeigen Temperatur, Luftfeuchte und je nach Ausstattung Anwesenheit, Licht, Fenster und Türen, Beschattung, Medien, Heizung und Klimaanlage. **1/2** am Lampensymbol bedeutet, dass eine von zwei Lampen eingeschaltet ist. Gelb markiert offene Fenster oder Türen. Bei einem Bereich mit mehreren Sensoren verwendet Oriel bevorzugt den im Bereich festgelegten Sensor. Ansonsten wird der erste verfügbare Messwert in der Reihenfolge der Entitäts-IDs verwendet.

![Übersicht mit Beispieldaten](screenshots/rooms.jpg)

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
- Unter **Home → House → Floors → Rooms** kannst du einem gezeichneten Raum einen Bereich und eine Klimaanlage zuordnen. Tippe auf die sichtbare Beschriftung eines verknüpften Raums, um die Raumseite zu öffnen. Die Beschriftungen im Haus erscheinen wie bisher bei erkannter Anwesenheit. Die Übersicht bleibt auch bei Abwesenheit verfügbar.
- **Alle Räume aus dem Hausplan übernehmen** ergänzt auch nicht verknüpfte Räume. Bei einer eindeutigen Namensübereinstimmung verbindet Oriel den Raum mit dem gleichnamigen Bereich. Bei abweichenden Namen wähle den Bereich direkt aus.
- **Home → Room panel → Klimaanlage** und **Living room → Room → Klimaanlage** ergänzen die bestehenden Seiten um eine Schneeflocke mit Solltemperatur bzw. Status. Ein Tipp darauf öffnet den Dialog der Klimaanlage.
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
      climate: climate.wohnzimmer_split
      heating:
        - climate.wohnzimmer_heizung
    - area: schlafzimmer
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

Die Abbildungen zeigen das gebaute Dashboard mit fiktiven Daten. `node dev/rooms.mjs` prüft die Navigation, den Editor und die aufgerufenen Dienste mit dem Home-Assistant-Testmodell. Mit `ROOM_SHOTS=1` schreibt der Test zusätzlich Bilder nach `dev/out`.

[Mobile Detailansicht](screenshots/room-phone.jpg) · [Konfiguration aller Oriel-Seiten](configuration.md)
