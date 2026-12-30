# BLUZLTRONIC für Android

Die App für Android ab 8.0 öffnet dein Home-Assistant-Dashboard ohne separate Browser-App. Auf dem Startbildschirm erkennst du sie am B.

**[BLUZLTRONIC.apk herunterladen · 0.3.0](https://github.com/Centurytom/bluzltronic/releases/download/android-v0.3.0/BLUZLTRONIC.apk)** · [Prüfsumme](https://github.com/Centurytom/bluzltronic/releases/download/android-v0.3.0/BLUZLTRONIC.apk.sha256) · [Release](https://github.com/Centurytom/bluzltronic/releases/tag/android-v0.3.0)

![BLUZLTRONIC für Android mit Einrichtung, Home-Assistant-Anmeldung und Energieansicht im Vollbild mit Beispieldaten](vorschau.jpg)

## Always on Display ab Version 0.3.0

Öffne über die Android-Zurück-Geste das App-Menü, schalte **Always on Display** ein und kehre zum Dashboard zurück. Du findest denselben Schalter auch in der Einrichtung unter **Beim Start direkt öffnen**. Die Auswahl wird sofort auf dem Gerät gespeichert und bleibt nach einem Neustart erhalten. Beim ersten Start ist sie ausgeschaltet.

- Bei sichtbarem Dashboard bleibt der Bildschirm auch ohne Berührung an. Du kannst dein Gerät weiterhin mit der Ein/Aus-Taste sperren.
- Im Hintergrund, in den App-Menüs, bei der Anmeldung, auf dem Ladebildschirm und in der Fehleransicht gilt wieder die normale Abschaltzeit. Die App verändert weder die Android-Einstellungen noch den Sperrbildschirm.
- Ein dauerhaft leuchtendes Display verbraucht mehr Strom. Für ein Wandtablet empfiehlt sich eine reduzierte Helligkeit. Schalte die Funktion im App-Menü wieder aus, wenn du sie nicht mehr brauchst.

Unten in den Einstellungen steht der Hinweis „Powered by Erna Nikolig Enterprises“.

## Vollbild und Anmeldung

- Das B bleibt beim Laden sichtbar. Bei einem Verbindungsfehler kannst du die Adresse korrigieren oder den Ladevorgang wiederholen.
- Android blendet die Status- und Navigationsleiste aus. Mit einer Wischgeste vom Rand kannst du die Systemleisten kurz einblenden.
- Die automatische Ansicht passt sich an Hoch- und Querformat an. Die untere Navigation rückt auf dem Smartphone näher an den Displayrand. Wenn du das Tablet-Layout fest eingestellt hast, bleibt diese Wahl erhalten. Für eine flexible Darstellung unter **Allgemein** die Ansicht auf automatisch stellen.
- Die Anmeldung bei Home Assistant ist direkt unter der Dashboard-Adresse erreichbar.

## APK und Installation

Die Android-Pakete sind unabhängig von der Dashboard-Version. Im [Bereich für Veröffentlichungen](https://github.com/Centurytom/bluzltronic/releases) heißen sie **BLUZLTRONIC für Android**. Der [Build-Verlauf](https://github.com/Centurytom/bluzltronic/actions/workflows/android.yml) zeigt den Stand der Erstellung.

1. Lade die Datei **BLUZLTRONIC.apk** aus einem Android-Release dieses Repositorys auf dein Smartphone. Die zugehörige Datei **BLUZLTRONIC.apk.sha256** enthält die Prüfsumme.
2. Öffne die APK und bestätige die Installation. Falls Android dafür eine Berechtigung verlangt, erlaube die Installation nur der verwendeten App und entziehe ihr die Berechtigung anschließend wieder.
3. Starte **BLUZLTRONIC**. Das Dashboard muss bereits auf deinem Server eingerichtet sein.

**Wechsel von einer früheren Vorschau auf 0.3.0** – Sichere zuerst die Dashboard-Adresse. Wegen der unterschiedlichen Signaturschlüssel musst du die alte App deinstallieren, bevor du die neue APK installierst. Dabei gehen die lokalen Einstellungen und die Sitzung verloren. Gib anschließend die Adresse wieder ein und melde dich erneut an. Deine Home-Assistant-Konfiguration bleibt erhalten.

## Bedienung

1. Beim ersten Start die vollständige URL des Dashboards eingeben oder **URL einfügen** antippen. Prüfe die Adresse vor dem Öffnen. Auch ein Port und ein längerer Pfad sind möglich, etwa `https://haus.example:8123/dashboard-demo/wohnzimmer`. Diese Adresse ist ein Platzhalter.
2. **Beim Start direkt öffnen** aktivieren, wenn die App künftig sofort zum Dashboard wechseln soll.
3. Unter der Adresse auf **Bei Home Assistant anmelden** tippen. Prüfe den angezeigten Server. Gib Benutzername, Passwort und gegebenenfalls den zweiten Faktor im Formular dieses Servers ein. Das Dashboard öffnet sich anschließend im Vollbild. Bei einer gültigen Sitzung überspringt Home Assistant das Formular.
4. **Dashboard öffnen** verwendet ebenfalls die bestehende Sitzung. Falls sie abgelaufen ist, erscheint die Anmeldung automatisch.
5. Über die Android-Zurück-Geste oder die Zurück-Taste das App-Menü aufrufen. Mit **Adresse ändern** erreichst du die URL und die Anmeldung erneut. Für einen Kontowechsel zuerst in Home Assistant abmelden.

## Verbindung

Einrichtung, App-Menü und Fehleransicht sind Android-Ansichten. Das Dashboard stammt vom eingetragenen Server und wird in Android WebView dargestellt. Es wird keine externe Browser-App gestartet. Der Server muss erreichbar sein. Das Dashboard muss dort bereits eingerichtet sein. Die Anpassungen für das Vollbild gelten nur innerhalb der App. Die Dashboard-Konfiguration auf dem Server und die Ansicht im Browser bleiben unverändert.

Die App speichert die Dashboard-URL und die Einstellungen für Direktstart und Always on Display lokal. Das Anmeldeformular des eingetragenen Servers erscheint in derselben WebView wie das Dashboard. Die App liest die Passwortfelder nicht aus und speichert kein Passwort in ihren Einstellungen. Cookies und Webspeicher können die Sitzung erhalten. App-Daten löschen entfernt auch die lokalen Einstellungen. Zugangsdaten und Authentifizierungstoken gehören nicht in die URL.

HTTPS wird empfohlen. Für private IPv4-Adressen und Namen unter `.local` ist HTTP nach Bestätigung vorgesehen. HTTP ist unverschlüsselt. Ungültige TLS-Zertifikate werden nicht akzeptiert. Weiterleitungen im Hauptfenster sind auf das konfigurierte Protokoll, den Host und den Port begrenzt. Eine Anmeldung über eine andere Domain, etwa einen externen Identitätsanbieter, ist in diesem Entwurf nicht vorgesehen.

## Automatischer Build

Bei Änderungen an App-Code, Ressourcen oder Build-Konfiguration auf `main` sowie bei manuellem Start prüft GitHub Actions die App, signiert das APK und prüft Signatur und Ausrichtung. Bei einer neuen Versionsnummer entsteht ein eigenes Android-Prerelease unter `android-v<VERSION>`. Ein vorhandenes Release wird nicht überschrieben. Die JavaScript-Dateien des Dashboards bleiben getrennt.

Für einen festen Signaturschlüssel verwendet der Workflow die GitHub-Secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_ALIAS` und `ANDROID_KEY_PASSWORD`. Fehlen alle vier, erzeugt der Runner einen einmaligen Schlüssel für die Vorschau. Bei unvollständiger Konfiguration wird die Signierung abgebrochen. Für Updates Versionscode und Versionsname in `app/build.gradle` erhöhen.

## Lokaler Build und Test

Der [Installationstest](https://github.com/Centurytom/bluzltronic/actions/workflows/android-test.yml) prüft das veröffentlichte Paket mit einem lokalen Testserver im Android-Emulator. Er prüft auch den Hinweis in den Einstellungen, beide Schalter für Always on Display und die Bildschirmfreigabe beim Wechsel in den Hintergrund. Ein Test auf einem echten Gerät mit deiner Home-Assistant-Installation steht noch aus. Private Signaturschlüssel gehören nicht ins Repository. Der Projektordner ist ein Gradle-Projekt ohne mitgelieferten Gradle Wrapper.

Für den ersten Build sind JDK 17, Gradle 8.11.1, Android SDK Platform 36 und die Build-Tools für das Android Gradle Plugin 8.10.1 vorgesehen. Den Android-SDK-Pfad über `ANDROID_HOME` oder die lokale Android-Studio-Konfiguration setzen. Im Projektverzeichnis ausführen.

```sh
gradle --no-daemon :app:testDebugUnitTest :app:lintDebug :app:assembleDebug
```

Die erwartete Testdatei ist `app/build/outputs/apk/debug/app-debug.apk`. Die Debug-App hat den Paketnamen `at.blutzltronic.dashboard.preview`. Für eine dauerhaft aktualisierbare APK mit `at.blutzltronic.dashboard` ist bei allen Veröffentlichungen derselbe private Signaturschlüssel nötig. Kein Schlüssel gehört ins Repository.

Den Layouttest im Stammverzeichnis des Repositorys mit `node android/check-layout.mjs` ausführen. Er verwendet Playwright, das Dashboard aus `dist/oriel.js` und simulierte Messwerte.

Auf einem Gerät prüfen.

- HTTPS-Anmeldung, erneuter Start mit und ohne Direktstart, URL-Wechsel und Zurück-Geste
- Lokale HTTP-Bestätigung, ungültiges Zertifikat, Verbindungsfehler und Wiederholung
- Darstellung auf Hoch- und Querformat, Tastatur, Displayausschnitt und Android-Navigationsleiste
- Anmeldung, Sensoraktualisierungen und Kamerawiedergabe mit dem eigenen Dashboard

Die mitgelieferte Outfit-Schrift ist unter der SIL Open Font License lizenziert. Die Lizenz steht unter `app/src/main/assets/OFL.txt`. Das B stammt aus dem vorhandenen Bluzltronic-Avatarset.
