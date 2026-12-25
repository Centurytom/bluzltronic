# Oriel auf Deutsch

Oriel ist eine Dashboard-Karte für Home Assistant. Sie zeigt auf einem Wandtablet eine Seitenleiste und auf dem Smartphone eine untere Navigation. Die Ausgabe für Deutsch umfasst alle Oriel-Seiten, den Karteneditor, Meldungen, Auswahlfelder und die Beschriftungen für Bildschirmleser.

## Installation und Sprachwahl

Lade für Version 0.24.0 **eine** JavaScript-Datei aus dem Ordner [dist](../dist) herunter. Die [Release-Seite](https://github.com/Centurytom/oriel/releases) listet die separat veröffentlichten Versionen. Alle drei Varianten enthalten dieselben Funktionen, Schriften und Illustrationen.

| Gewünschte Sprache | Datei | Ressource in Home Assistant |
| --- | --- | --- |
| Immer Deutsch | [oriel-de.js](https://raw.githubusercontent.com/Centurytom/oriel/main/dist/oriel-de.js) | `/local/oriel-rooms/oriel-de.js?v=0.24.0` |
| Immer Englisch | [oriel-en.js](https://raw.githubusercontent.com/Centurytom/oriel/main/dist/oriel-en.js) | `/local/oriel-rooms/oriel-en.js?v=0.24.0` |
| Automatisch | [oriel.js](https://raw.githubusercontent.com/Centurytom/oriel/main/dist/oriel.js) | `/local/oriel-rooms/oriel.js?v=0.24.0` |

1. Sichere bei einer bestehenden Installation die bisherige Datei und die Kartenkonfiguration. Kopiere die gewählte Datei nach `/config/www/oriel-rooms/`. Lege den Ordner bei Bedarf an.
2. Öffne in Home Assistant **Einstellungen → Dashboards → ⋮ → Ressourcen**. Falls der Menüpunkt fehlt, aktiviere im Profil den erweiterten Modus.
3. Bearbeite die vorhandene Oriel-Ressource und trage die passende Adresse aus der Tabelle ein. Bei der ersten Installation legst du eine Ressource vom Typ **JavaScript-Modul** an. Alle Ausgaben registrieren `custom:oriel-shell`. Lade deshalb jeweils nur eine.
4. Lade die Seite auf allen Geräten vollständig neu. Bei einem Sprachwechsel genügt es, die neue Datei zu kopieren, die Adresse auszutauschen und neu zu laden. Behalte deine Kartenkonfiguration bei.
5. Lege für ein neues Dashboard eine Ansicht vom Typ **Panel** an. Füge dort eine einzelne Karte **Oriel** hinzu. Du kannst mit dem Karteneditor arbeiten oder diesen Eintrag für die manuelle Karte verwenden.

```yaml
type: custom:oriel-shell
```

Die Automatik prüft beim Laden die verfügbare Home-Assistant-Sprache und danach die Sprache des HTML-Dokuments. Deutsch, darunter `de-AT` und `de-CH`, aktiviert die deutsche Oberfläche. Bei anderen oder fehlenden Angaben wird Englisch verwendet. Nach einer Änderung der Profilsprache lade die Seite neu. Die automatische Datei lässt sich auch über `/local/oriel-rooms/oriel.js?v=0.24.0&lang=de` oder `&lang=en` festlegen.

![Energieansicht auf dem Tablet mit Beispieldaten](screenshots/energie-de.jpg)

[Ansicht auf dem Smartphone](screenshots/energie-de-handy.jpg)

## Seiten einrichten

Öffne **Dashboard bearbeiten → Oriel-Karte bearbeiten**. Die meisten Seiten erscheinen, sobald passende Entitäten eingetragen sind. Auf dem Smartphone findest du weitere Seiten unter **Mehr**.

| Bereich im Editor | Was du dort einrichtest |
| --- | --- |
| Allgemein | Wähle Wetter, Personen, Darstellung, Farbschema und Seitenwechsel. |
| Startseite | Richte Energiekarte, Tageskacheln, Schnellzugriff und Raumsteuerung ein. Unter **Hausplan** kannst du mit einem zweistöckigen Beispiel beginnen. |
| [Räume](raeume.md) | Nutze Bereiche und Etagen aus Home Assistant. Wähle in der Raumwahl die Übersicht oder einen Raum. Ordne Klimaanlage und Heizung getrennt zu und wähle ein Raumbild oder ein eigenes Foto. |
| [Anwesenheit](raeume.md#anwesenheit-pro-raum) | Wähle unter **Räume** je Raum einen oder mehrere Sensoren und optional eine Ruhezeit von 1 bis 60 Minuten. Auch das Wohnzimmer wird hier eingerichtet. Bei bestehenden Medienseiten liegen TV, Apps, Licht und Beschattung nun in den Reitern unter **Räume**. |
| Energie | Hinterlege PV-Leistung, Netzbezug, Einspeisung, Speicher und Verbraucher. Prüfe, welche Flussrichtung bei deinem Sensor positiv ist. |
| [EV · Elektroauto](ev.md) | Verknüpfe den Ladepunkt mit EVCC oder frei wählbaren Home-Assistant-Entitäten. Die Steuerung ist standardmäßig aus. |
| Klima | Wähle Wetter, Thermostate und Raumsensoren für Vorhersagen, Sollwerte und Temperaturverlauf. |
| Haushalt | Füge Kalender, Müllabfuhr, Einkaufslisten und Aufgaben hinzu. |
| Sicherheit | Trage Alarmanlage, Kameras, Tür- und Fensterkontakte, Anwesenheit und Batterien ein. |
| Saugroboter | Hinterlege Roboter, Räume und verfügbare Einstellungen der Reinigungsstation. |
| Nova | Aktiviere bei vorhandener Integration Sprachsteuerung, Hinweise und Erinnerungen. |
| System | Überwache Verbindungen, Sicherungen, Aktualisierungen und eigene Messwerte. |

## Wenn einzelne Namen noch englisch sind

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
