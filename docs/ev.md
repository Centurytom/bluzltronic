# EV in Bluzltronic

Die Seite **EV** zeigt einen Ladepunkt mit dem zugehörigen Fahrzeug. Sie verwendet Home-Assistant-Entitäten. Das funktioniert mit einer [EVCC-Integration für Home Assistant](https://github.com/marq24/ha-evcc), direkt eingebundenen Wallboxen, Fahrzeugintegrationen und eigenen Helfern. Oriel benötigt weder die EVCC-Adresse noch einen API-Schlüssel.

![EV auf dem Tablet mit Wallbox, Solaranteil, Fahrzeug, Akku, Ladeverlauf und Bedienelementen](screenshots/ev.jpg)

Die Abbildung zeigt simulierte Werte. Das Auto lädt mit 7,35 kW. Der Akku steht bei 68 %, das Ladeziel bei 80 %. Von den bisher geladenen 18,64 kWh stammen laut dem zugeordneten Sensor 78 % aus Solarstrom.

## Einrichtung

1. [Installiere oder aktualisiere BLUZLTRONIC](raeume.md#installation). Bei manueller Installation der deutschen Ausgabe lautet die Ressource `/local/oriel-rooms/oriel-de.js?v=0.29.1`. Das Auto und die weiteren Grafiken sind in der Datei enthalten.
2. Öffne **Dashboard bearbeiten → BLUZLTRONIC (Oriel) bearbeiten → EV · Elektroauto**.
3. Wähle im Reiter **Fahrzeug** den Sensor für **Ladeleistung** und den **Akkustand**. Den Fahrzeugnamen kannst du frei vergeben. Trage unter **Ladevorgang** die verfügbaren Werte deiner Wallbox ein.
4. Speichere die Karte. Der Menüpunkt **EV** erscheint ab der ersten zugewiesenen Entität. Er folgt standardmäßig auf **Energie**. Auf dem Smartphone findest du ihn je nach Seitenzahl direkt unten oder unter **Mehr**. Mit `general.pages_order` kannst du `ev` nach vorne setzen.

### Mit EVCC

Nutze **Erkennen** beim Abschnitt **EV**. Oriel sucht in Home Assistant nach passenden Entitäts-IDs und schlägt Zuordnungen vor. Prüfe die Vorschläge und übernimm sie mit **Auswahl übernehmen**. Hast du mehrere Ladepunkte, wähle zuerst den Sensor für die Ladeleistung des gewünschten Anschlusses und starte die Erkennung erneut. Oriel grenzt die Vorschläge auf denselben Namensanfang ein. Abweichend benannte Entitäten kannst du jederzeit selbst auswählen.

Das Beispiel verwendet den Namensanfang `evcc_garage_`. Ersetze die IDs durch die tatsächlichen IDs deiner Installation. Den Abschnitt `ev` fügst du direkt auf der obersten Ebene der bestehenden Karte ein.

```yaml
type: custom:oriel-shell
ev:
  enabled: true
  vehicle: E-Auto · Garage
  power: sensor.evcc_garage_charge_power
  connected: binary_sensor.evcc_garage_connected
  charging: binary_sensor.evcc_garage_charging
  current: sensor.evcc_garage_chargecurrent
  phases: sensor.evcc_garage_phases_active
  soc: sensor.evcc_garage_vehicle_soc
  range: sensor.evcc_garage_vehiclerange
  energy: sensor.evcc_garage_chargedenergy
  duration: sensor.evcc_garage_charge_duration
  remaining: sensor.evcc_garage_chargeremainingduration
  remaining_energy: sensor.evcc_garage_charge_remaining_energy
  solar_share: sensor.evcc_garage_session_solar_percentage
  cost: sensor.evcc_garage_sessionprice
  price: sensor.evcc_garage_sessionpriceperkwh
  mode: select.evcc_garage_mode
  limit_soc: number.evcc_garage_limitsoc
  max_current: select.evcc_garage_maxcurrent
  controls: false
```

### Ohne EVCC

Du kannst Entitäten aus mehreren Integrationen kombinieren. Hier kommen die Leistung und der Verbindungsstatus von der Wallbox, der Akkustand und die Reichweite vom Auto. Der Schalter gibt die Ladung frei. Die Beispiel-IDs sind Platzhalter.

```yaml
ev:
  vehicle: Familienauto
  power: sensor.wallbox_leistung
  connected: binary_sensor.wallbox_kabel
  charging: binary_sensor.wallbox_ladt
  status: sensor.wallbox_status
  soc: sensor.auto_akku
  range: sensor.auto_reichweite
  energy: sensor.wallbox_letzter_ladevorgang
  charge_switch: switch.wallbox_ladefreigabe
  mode: select.wallbox_programm
  limit_soc: number.auto_ladeziel
  max_current: number.wallbox_maximalstrom
  controls: false
```

## Laden steuern

Die Karte startet im Modus **Nur Anzeige**. Prüfe die Zuordnung zum richtigen Fahrzeug und Ladepunkt. Schalte dann unter **EV → Steuerung** die Option **Direkte Steuerung erlauben** ein oder setze `controls: true`. Erst dann zeigt Oriel für passende Entitäten Bedienelemente an. Änderungen werden sofort an Home Assistant gesendet.

| Feld | Bedeutung | Steuerbare Entitäten |
|---|---|---|
| `mode` | Lademodus wählen | `select` oder `input_select` |
| `charge_switch` | Ladefreigabe ein- oder ausschalten | `switch` oder `input_boolean` |
| `limit_soc` | Ladeziel in Prozent | `number`, `input_number`, `select` oder `input_select` |
| `max_current` | Stromlimit in Ampere | `number`, `input_number`, `select` oder `input_select` |

Die Optionen eines Auswahlfelds und die Grenzen und Schrittweiten eines Zahlenfelds kommen aus Home Assistant. Für EVCC kannst du beispielsweise den angebotenen Modus **Aus**, **PV-Überschuss**, **Min. + PV** oder **Sofortladen** wählen. Andere Modi bleiben verfügbar. Ein separater Schalter ist für die Moduswahl nicht erforderlich. Ein Helfer wie `input_boolean` steuert das Fahrzeug nur, wenn du ihn mit einer entsprechenden Automation verbunden hast.

Der Schalter **Ladefreigabe** gibt das Laden frei oder sperrt es. Ob das Fahrzeug gerade Strom aufnimmt, zeigt der Status über dem Auto. Ein aktives PV-Programm kann beispielsweise auf genügend Sonne warten.

## Werte richtig zuordnen

- **Ladeleistung** erwartet W oder kW. Der Verlauf zeigt die letzten vier Stunden aus der Home-Assistant-Historie. Ohne aufgezeichnete Werte bleibt die Kurve leer.
- **Akkustand** und **Ladeziel** sind Prozentwerte. Der Ring folgt dem aktuellen Akkustand. Die Markierung auf dem Balken steht für das Ziel. Wenn `remaining_energy` vorhanden ist, wird der Rest in kWh angezeigt, andernfalls die Differenz der Prozentwerte.
- **Geladene Energie** und **Kosten** beziehen sich auf denselben Ladevorgang. Verwende dafür Sitzungswerte. Ein fortlaufender Gesamtzähler würde die Werte verfälschen. Energie wird in Wh oder kWh, die Zeit in Sekunden, Minuten oder Stunden erwartet. Ohne Preissensor berechnet Oriel bei positiver Energiemenge den Durchschnitt aus Kosten und geladener Energie.
- **Solaranteil** erwartet den Anteil am Ladevorgang in Prozent. Die Solarmenge ergibt sich aus dem Anteil und der geladenen Energie. Ohne diesen Sensor zeigt die zweite Kachel die geladene Energie. Die gesamte PV-Leistung des Hauses ist für diesen Wert ungeeignet.
- **Frei wählbare Entitäten** liefern den Wert über ihren Zustand. Wenn dein Gerät ihn nur als Attribut bereitstellt, kannst du in Home Assistant einen Template-Sensor dafür anlegen. Fehlende oder ungültige Werte erscheinen als Strich.

[Ansicht auf dem Smartphone](screenshots/ev-phone.jpg) · [Konfigurationsreferenz](configuration.md#ev) · [Zurück zur Übersicht](../README.md)
