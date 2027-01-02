# Bluzltronic auf Deutsch

Bluzltronic ist eine Dashboard-Karte für Home Assistant auf Basis von [Oriel](https://github.com/abz2much/oriel). Sie zeigt auf einem Wandtablet eine Seitenleiste und auf dem Smartphone eine untere Navigation. Die Ausgabe für Deutsch umfasst alle Oriel-Seiten, den Karteneditor, Meldungen, Auswahlfelder und die Beschriftungen für Bildschirmleser.

## Installation und Sprachwahl

Wenn du diesen Fork bereits lokal installiert hast, kannst du die bisherigen Dateien und Ressourcenpfade beibehalten. Im Kartenwähler findest du **BLUZLTRONIC (Oriel)**. Der Typ `custom:oriel-shell` bleibt erhalten.

Der [Marketplace oder HACS](raeume.md#installation) installiert die automatische Sprachversion mit allen Funktionen. Verwende dafür nur die vom Marketplace oder HACS bereitgestellte Ressource. Die folgenden Schritte brauchst du bei einer manuellen Installation.

### Manuelle Installation

Lade für Version 0.30.0 **eine** JavaScript-Datei aus dem Ordner [dist](../dist) herunter. Die [Release-Seite](https://github.com/Centurytom/bluzltronic/releases) listet die separat veröffentlichten Versionen. Alle drei Varianten enthalten dieselben Funktionen, Schriften und Illustrationen.

| Gewünschte Sprache | Datei | Ressource in Home Assistant |
| --- | --- | --- |
| Immer Deutsch | [oriel-de.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel-de.js) | `/local/oriel-rooms/oriel-de.js?v=0.30.0` |
| Immer Englisch | [oriel-en.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel-en.js) | `/local/oriel-rooms/oriel-en.js?v=0.30.0` |
| Automatisch | [oriel.js](https://raw.githubusercontent.com/Centurytom/bluzltronic/main/dist/oriel.js) | `/local/oriel-rooms/oriel.js?v=0.30.0` |

1. Sichere bei einer bestehenden Installation die bisherige Datei und die Kartenkonfiguration. Kopiere die gewählte Datei nach `/config/www/oriel-rooms/`. Lege den Ordner bei Bedarf an.
2. Öffne in Home Assistant **Einstellungen → Dashboards → ⋮ → Ressourcen**. Falls der Menüpunkt fehlt, aktiviere im Profil den erweiterten Modus.
3. Bearbeite die vorhandene Oriel-Ressource und trage die passende Adresse aus der Tabelle ein. Bei der ersten Installation legst du eine Ressource vom Typ **JavaScript-Modul** an. Alle Ausgaben registrieren `custom:oriel-shell`. Lade deshalb jeweils nur eine.
4. Lade die Seite auf allen Geräten vollständig neu. Bei einem Sprachwechsel genügt es, die neue Datei zu kopieren, die Adresse auszutauschen und neu zu laden. Behalte deine Kartenkonfiguration bei.
5. Lege für ein neues Dashboard eine Ansicht vom Typ **Panel** an. Füge dort eine einzelne Karte **BLUZLTRONIC (Oriel)** hinzu. Du kannst mit dem Karteneditor arbeiten oder diesen Eintrag für die manuelle Karte verwenden.

```yaml
type: custom:oriel-shell
```

Die Automatik prüft beim Laden die verfügbare Home-Assistant-Sprache und danach die Sprache des HTML-Dokuments. Deutsch, darunter `de-AT` und `de-CH`, aktiviert die deutsche Oberfläche. Bei anderen oder fehlenden Angaben wird Englisch verwendet. Nach einer Änderung der Profilsprache lade die Seite neu. Die automatische Datei lässt sich auch über `/local/oriel-rooms/oriel.js?v=0.30.0&lang=de` oder `&lang=en` festlegen.

![Energieansicht auf dem Tablet mit Beispieldaten](screenshots/energie-de.jpg)

[Ansicht auf dem Smartphone](screenshots/energie-de-handy.jpg)

## Gerätestatus in der Raumsteuerung

Unter **Startseite → Raumsteuerung → Geräte** wählst du als **Statussensor** die Entität, die in Home Assistant den aktuellen Gerätestatus anzeigt. Bei einer DeLonghi-Kaffeemaschine ist das zum Beispiel „Gerätestatus“. Das Symbol kannst du frei wählen.

- Bei **Bereit** erscheint ein farbiger Punkt. Während des Aufheizens, der Zubereitung oder des Spülens leuchtet die Kachel. Meldungen wie „Wassertank leer“ erscheinen ebenfalls in der Kachel.
- Lass **Zustände für laufenden Betrieb** und **Zustände für Pause** für die automatische Erkennung leer. Eigene Listen wie `heating, brewing, rinsing` ersetzen die jeweilige Automatik. Verwende dafür die internen Werte aus **Entwicklerwerkzeuge → Zustände**.
- Ein Schalter oder ein Binärsensor liefert seinen Ein-/Aus-Zustand. Ein Messsensor zeigt seinen Messwert mit Einheit. Aus einem Wattwert allein lässt sich die Phase der Maschine nicht ablesen.

Die zugeordneten Geräte in der Energieansicht verwenden dieselbe Anzeige. Die Auswahl des Statussensors löst keinen Schaltvorgang aus.

## Symbole

1. Öffne im Karteneditor **Startseite → Raumsteuerung → Geräte**. Wähle einen Eintrag mit Statussensor oder füge ein Gerät hinzu.
2. Unter **Symbol** kannst du die integrierte **Kaffeemaschine** wählen. Für die Symbolsuche wähle **Home Assistant (MDI)** und tippe im neuen Feld **MDI-Symbol** beispielsweise `coffee` ein.
3. Wähle `mdi:coffee-maker` und speichere die Karte. Durch Auswahl einer Vorlage wechselst du wieder zurück. Das Symbol ändert weder die Entität noch die Aktion beim Antippen.

Ist die Kaffeemaschine ein Schalter, ordnest du ihn unter **Raumsteuerung → Licht** zu. Deaktiviere **Bei „Alle Lichter aus“ berücksichtigen**, wenn der Schalter davon ausgenommen sein soll.

Das folgende YAML-Beispiel zeigt die Vorlage an einem Schalter. Ersetze die Beispielentität durch deine eigene. Für das MDI-Symbol ändere nur die Zeile mit `icon` zu `icon: mdi:coffee-maker`.

```yaml
home:
  room_panel:
    lights:
      - name: Kaffeemaschine
        entity: switch.kaffeemaschine
        icon: coffee
        all_off: false
```

Die MDI-Auswahl steht auch bei Tageskacheln, Schnellzugriff, Räumen, Räumen im Hausplan und den Medienraum-Einträgen für Öffnungen, Streaminggeräte, Licht, Szenen und Apps zur Verfügung. Ein hinterlegtes App-Bild hat Vorrang. Die Energieansicht übernimmt das Symbol der manuell zugeordneten Geräte aus der Raumsteuerung.

Unter **Heizung → Anlage → Heizkreissymbol** kannst du statt einer der beiden Zeichnungen ein MDI-Symbol wählen. Die Leitungen und die Anzeige der Flussrichtung bleiben aktiv, wenn du die Heizkreisanimation einschaltest.

## Seiten einrichten

Öffne **Dashboard bearbeiten → Oriel-Karte bearbeiten**. Die meisten Seiten erscheinen, sobald passende Entitäten eingetragen sind. Auf dem Smartphone findest du weitere Seiten unter **Mehr**.

| Bereich im Editor | Was du dort einrichtest |
| --- | --- |
| Allgemein | Wähle Wetter, Personen, Darstellung, Farbschema und Seitenwechsel. |
| Startseite | Richte Energiekarte, Tageskacheln, Schnellzugriff und Raumsteuerung ein. Unter **Hausplan** kannst du mit einem zweistöckigen Beispiel beginnen. |
| [Räume](raeume.md) | Nutze Bereiche und Etagen aus Home Assistant. Wähle in der Raumwahl die Übersicht oder einen Raum. Ordne Klimaanlage und Heizung getrennt zu und wähle ein Raumbild oder ein eigenes Foto. |
| [Anwesenheit](raeume.md#anwesenheit-pro-raum) | Wähle unter **Räume** je Raum einen oder mehrere Sensoren und optional eine Ruhezeit von 1 bis 60 Minuten. Auch das Wohnzimmer wird hier eingerichtet. Bei bestehenden Medienseiten liegen TV, Apps, Licht und Beschattung nun in den Reitern unter **Räume**. |
| Energie | Alle fünf Werte sind optional. Ohne Zuordnungen entfällt die Energieleiste. Hinterlege PV-Leistung, Netzbezug, Einspeisung, Speicher und Verbraucher. Prüfe, welche Flussrichtung bei deinem Sensor positiv ist. |
| [EV · Elektroauto](ev.md) | Verknüpfe den Ladepunkt mit EVCC oder frei wählbaren Home-Assistant-Entitäten. Die Steuerung ist standardmäßig aus. |
| [Heizung](#heizung) | Wähle den Wärmeerzeuger, das Heizkreissymbol und die Ausstattung. Ordne Betriebszustände, Temperaturen und Energiewerte zu. |
| [Klima](#klima-und-hausplan) | Wähle Wetter, Thermostate und Raumsensoren für Vorhersagen, Sollwerte und Temperaturverlauf. |
| Haushalt | Füge Kalender, Müllabfuhr, Einkaufslisten und Aufgaben hinzu. |
| Sicherheit | Trage Alarmanlage, Kameras, Tür- und Fensterkontakte, Anwesenheit und Batterien ein. |
| Saugroboter | Hinterlege Roboter, Räume und verfügbare Einstellungen der Reinigungsstation. |
| Nova | Aktiviere bei vorhandener Integration Sprachsteuerung, Hinweise und Erinnerungen. |
| System | Überwache Verbindungen, Sicherungen, Aktualisierungen und eigene Messwerte. |

## Klima und Hausplan

**Thermostate** — Füge unter **Klima → Thermostate** die gewünschten Geräte hinzu. Die automatische Suche bietet auch die Geräte nach dem vierten Treffer an. Auf dem Tablet sind bis zu vier Regler gleichzeitig sichtbar, auf dem Smartphone jeweils einer. Wische auf der Kartenfläche nach links oder rechts, ziehe mit der Maus oder benutze die Pfeile. Der kleine Drehknopf und die Tasten − und + ändern den Sollwert.

**Raumliste** — Die Einträge unter **Klima → Räume** ergänzen die Räume des Hausplans und der aktiven Raumübersicht. Mit einem eindeutigen, übereinstimmenden Raumnamen kannst du einen Messwert gezielt ersetzen. Auf dem Tablet scrollst du direkt in der Liste, auf dem Handy auf der Seite. Ein Strich bedeutet, dass gerade kein Messwert vorliegt. Solche Räume zählen beim Durchschnitt nicht mit.

**Beispiel Wohnzimmer**

1. Öffne im Karteneditor **Startseite → Hausplan → Etagen**, dann die passende Etage und unter **Räume** das Wohnzimmer.
2. Wähle bei **Ist-Temperatur (Thermostat oder Sensor)** zum Beispiel `climate.wohnzimmer` oder einen eigenen Sensor wie `sensor.wohnzimmer_temperatur`.
3. Prüfe, ob dem Raum ein Anwesenheitssensor zugeordnet ist und die Anzeige im Hausplan aktiviert ist. Speichere die Karte. Bei Aktivität und während der eingestellten Ruhezeit steht die Temperatur neben dem Raumnamen.

Bei einem Thermostat verwendet die Karte `current_temperature`. Wenn 23 °C eingestellt sind und der Raum 20,8 °C warm ist, zeigt sie **20,8°**. Bei einer anderen Entität zählt der numerische Zustand in der gewünschten Temperatureinheit. Bei leerem Feld oder einem ausgefallenen Sensor sucht die Karte einen verfügbaren Messwert im selben Raum. Sind gleichnamige Räume auf mehreren Etagen vorhanden, wähle die Quelle je Raum ausdrücklich.

**Sicherheit** — Die deutsche Anzeige für eine deaktivierte Alarmanlage lautet **Inaktiv**. Die Zustände und Schaltbefehle in Home Assistant bleiben unverändert.

## Heizung

1. Öffne im vorhandenen Karteneditor **Heizung → Anlage**. Wähle unter **Heizungstyp** die Wärmepumpe, Ölheizung oder Gastherme. Erst diese Auswahl blendet die Seite ins Dashboard ein. Mit **Heizung im Menü anzeigen** kannst du sie wieder ausblenden, ohne Einstellungen zu verlieren.
2. Wähle bei **Heizkreissymbol** die **Fussbodenheizung** (Vorgabe), den **Heizkörper** oder **Home Assistant (MDI)**. Aktiviere bei Bedarf **Warmwasserboiler vorhanden** und **Thermische Solaranlage vorhanden**. Der Heizstab ist nur bei aktiviertem Boiler verfügbar.
3. Speichere die Karte. Öffne **Heizung** in der Seitenleiste oder auf dem Smartphone in der unteren Leiste bzw. unter **Mehr**. Die bisherigen Einstellungen für Raumthermostate und Klima bleiben erhalten.

![Heizungsseite mit Beispieldaten](screenshots/heizung-de.jpg)

[Smartphone-Ansicht](screenshots/heizung-de-handy.jpg)

### Pumpen und Boilerladung

Tippe neben **Heizkreis**, **Warmwasser** oder **Solarthermie** auf die Statusanzeige. Du kannst die drei Animationen unabhängig voneinander einstellen. Damit änderst du nur die Darstellung von Vorlauf, Rücklauf und den zugehörigen Elementen. Die Geräte und Messwerte bleiben unverändert.

- **Automatisch** folgt dem jeweiligen Betriebszustand. Für die Boilerladung ist das die Entität **Boilerladung aktiv**. Ohne Ladestatus bleibt der Durchfluss zum Boiler in der Automatik aus. Ist kein Pumpensensor zugeordnet, folgt der Heizkreis dem Wärmeerzeuger und die Solarpumpe der thermischen Solarleistung. Ohne verwertbares Signal bleibt die Animation stehen.
- **Animation ein** zeigt den Durchfluss auch ohne Sensor.
- **Animation aus** hält den Durchfluss an.

Die Auswahl auf der Heizungsseite gilt bis zum Neuladen der Karte. Für einen dauerhaften Startwert öffne im Karteneditor **Heizung → Heizkreis → Animation der Heizkreispumpe**, **Heizung → Warmwasser → Animation der Boilerladung** oder **Heizung → Solarthermie → Animation der Solarpumpe**. In YAML heißen die Optionen `circuit_animation`, `boiler_animation` und `solar_animation`. Alle drei erlauben `auto` (Vorgabe), `"on"` oder `"off"`.

### Sensoren und Festwerte

Alle Zuordnungen sind optional. Mit einem Tipp auf einen zugeordneten Messwert öffnest du die Details in Home Assistant. Die Heizungsseite sendet keine Steuerbefehle.

| Reiter | Einstellungen |
| --- | --- |
| Anlage | Wähle die Entität für Verdichter oder Brenner. Ohne Statusentität dient eine positive Heizleistung als Hinweis auf Betrieb. |
| Heizkreis | Wähle Heizkreispumpe, Vorlauf, Rücklauf und Außentemperatur. Die Spreizung wird aus Vorlauf minus Rücklauf berechnet. Im Automatikmodus folgt die Animation ohne eigene Pumpenmeldung dem Wärmeerzeuger. |
| Energie | Alle fünf Werte sind optional. Ohne Zuordnungen entfällt die Energieleiste. Hinterlege bei Bedarf Leistungsaufnahme, Heizleistung und die heutige Wärmemenge. Für Strom und Gas gilt der Tagesverbrauch. Für **Ölverbrauch seit letzter Tankfüllung** ordnest du einen Sensor zu, der den Verbrauch seit dem letzten Tanken summiert, etwa in Litern. Die Karte übernimmt den Sensorwert direkt. Bei einer Wärmepumpe kannst du zusätzlich den COP anzeigen. |
| Warmwasser | Aktiviere den Warmwasserboiler unter **Anlage**. Über **Animation der Boilerladung** kannst du Vorlauf und Rücklauf zum Boiler auch ohne Sensor anzeigen. Heizstab, Solarthermie und Temperaturen sind davon unabhängig. |
| Solarthermie | Wähle Solarpumpe, Vorlauf, Rücklauf, thermische Leistung und Tagesertrag. |
| Festwerte | Gib bei Bedarf Temperaturen in °C ein. Sie erscheinen als **Festwert** und gelten nur, wenn für diesen Wert keine Entität zugeordnet ist. |

Orange zeigt den Vorlauf, Blau den Rücklauf. In der Automatik wird bei fehlender Statuszuordnung für Heizstab oder Solarpumpe die zugehörige Leistung ausgewertet. Fehlende Messwerte erscheinen als Strich. Bei reduzierter Bewegung bleiben die Richtungspfeile sichtbar.

Ein minimales Beispiel für die bestehende Oriel-Karte mit festen Temperaturen zum Ausprobieren

```yaml
heating:
  source: heat_pump
  emitter: floor
  circuit_animation: "on"
  manual:
    supply: 33.5
    return: 28.6
```

Alternativ sind `source: oil`, `source: gas` und `emitter: radiator` möglich. Das [vollständige YAML-Beispiel](beispiel-de.yaml) zeigt die Zuordnung aller Sensoren. Ersetze die Beispiel-IDs durch deine eigenen Entitäten.

## Kameras und Livebild

1. Öffne im Karteneditor **Startseite → Raumsteuerung → Kamerakacheln**. Wähle eine oder mehrere Entitäten aus der Domain `camera`. Ohne Auswahl bleibt der Bereich ausgeblendet.
2. Die Kacheln erscheinen rechts unter den übrigen Bedienelementen. Auf dem Smartphone stehen sie im selben Abschnitt. Tippe auf eine Vorschau für das Livebild. Bei **Kein Bild** fehlt die Vorschau, die Liveansicht lässt sich trotzdem öffnen. **Nicht verfügbar** bedeutet, dass Home Assistant keine nutzbare Kamera meldet.
3. Unter **Sicherheit → Kameras und Batterien** wählst du unabhängig davon die Kameras für die Sicherheitsseite. **Livebild automatisch starten** ist standardmäßig aktiv. Beim Öffnen und bei jedem Kamerawechsel startet die große Ansicht. Das funktioniert auch bei einem Wechsel durch eine Personen- oder Bewegungsmeldung.
4. **Stopp** beendet die Wiedergabe bis zum nächsten Kamerawechsel, erneuten Öffnen der Seite oder manuellen Start. Beim Verlassen der Seite oder Ausblenden des Browser-Tabs stoppt der Stream. Die Standardkarte beendet das Livebild nach der eingestellten Zeit, voreingestellt sind 120 Sekunden. Eigene Livekarten steuern ihre Laufzeit selbst.

Für beide Ansichten kannst du dieselbe Kamera verwenden. Eine auf der Sicherheitsseite konfigurierte Bezeichnung und Livekarte gelten dann auch für ihre Kachel. Das Vorschauintervall richtet sich nach `security.snapshot_seconds`, standardmäßig 30 Sekunden. Die Kacheln sind unabhängig von Kamerafenstern, die beispielsweise durch die Türklingel ausgelöst werden.

### Nachlaufzeit für Kamerafenster

Öffne **Startseite → Kamerafenster** und klappe die gewünschte Einblendung auf. Trage bei **Nachlaufzeit bei „frei“ (Sekunden)** einen Wert von 0 bis 1800 ein. Mit `15` bleibt das Fenster nach der Freimeldung noch 15 Sekunden offen. Ohne Angabe oder mit `0` schließt es sofort.

Meldet der Sensor innerhalb dieser Zeit erneut Bewegung, bleibt das Livebild offen. Die vollen 15 Sekunden beginnen mit der nächsten Freimeldung. Du kannst das Fenster jederzeit schließen. Eine andere ausgelöste Kamera kann sofort übernehmen. Für manuell geöffnete Kacheln und das Livebild unter **Sicherheit** gelten weiterhin die bisherigen Einstellungen.

```yaml
home:
  room_panel:
    cameras:
      - camera.front
      - camera.garden
  camera_popups:
    - camera: camera.front
      flag: binary_sensor.eingang_bewegung
      title: Eingang
      close_delay_seconds: 15
security:
  autoplay: true
  cameras:
    - camera: camera.front
      name: Eingang
    - camera: camera.garden
      name: Garten
```

Ersetze die Beispiel-IDs durch deine Kameras und ergänze die vorhandenen Abschnitte `home` und `security`. Weitere Einstellungen zeigt das [vollständige Beispiel](beispiel-de.yaml).

## Wenn einzelne Namen noch englisch sind

Bei älteren Hausplänen zeigt Oriel den Standardnamen „Living room“ auf Deutsch als „Wohnzimmer“ an. Der gespeicherte Name und die Zuordnung zum Home-Assistant-Bereich bleiben erhalten.

Oriel übersetzt eigene Texte und bekannte Gerätezustände. Übernommene Namen, Kalendertermine, Einkaufslisten, Medien und frei vergebene Beschriftungen bleiben erhalten. Die Dialoge von Home Assistant und eingebettete Fremdkarten verwenden ihre eigenen Spracheinstellungen.

Bei einer älteren Beispielkonfiguration kann etwa **Living room** als fester Titel gespeichert sein. Ändere ihn unter **Räume → Medienraum** oder entferne `living.title`, damit die Übersetzung der gewählten Ausgabe greift. Kontrolliere ebenso `home.room_panel.title`, die Beschriftungen in `home.today` und `home.quick_actions` und die Namen der Home-Assistant-Bereiche.

```yaml
living:
  title: Wohnzimmer
home:
  room_panel:
    title: Küche
  today:
    - label: Prognose
      entity: sensor.forecast_remaining_today
      icon: cloud
```

Übernimm nur die gewünschten Felder in die bereits vorhandenen Abschnitte. Beispiel-IDs müssen zu deinen Entitäten passen. Die Schlüssel, Zustandswerte für Automationen und Entitäts-IDs bleiben in beiden Sprachversionen gleich. In der YAML-Datei schreibst du Dezimalzahlen weiterhin mit einem Punkt.

[Deutsche Beispielkonfiguration](beispiel-de.yaml) · [Alle YAML-Felder auf Englisch](configuration.md) · [Änderungsprotokoll](../CHANGELOG.md)
