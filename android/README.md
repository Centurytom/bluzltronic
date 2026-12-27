# Blutzltronic für Android

Die App für Android ab 8.0 öffnet dein Home-Assistant-Dashboard ohne separate Browser-App. Auf dem Startbildschirm erkennst du sie am B.

**[Blutzltronic.apk herunterladen · 0.1.1](https://github.com/Centurytom/bluzltronic/releases/download/android-v0.1.1/Blutzltronic.apk)** · [Prüfsumme](https://github.com/Centurytom/bluzltronic/releases/download/android-v0.1.1/Blutzltronic.apk.sha256) · [Release](https://github.com/Centurytom/bluzltronic/releases/tag/android-v0.1.1)

![Einrichtung, Dashboard und App-Menü](vorschau.jpg)

## APK und Installation

Die Android-Pakete sind unabhängig von der Dashboard-Version. Im [Bereich für Veröffentlichungen](https://github.com/Centurytom/bluzltronic/releases) heißen sie **Blutzltronic für Android**. Der [Build-Verlauf](https://github.com/Centurytom/bluzltronic/actions/workflows/android.yml) zeigt den Stand der Erstellung.

1. Lade die Datei **Blutzltronic.apk** aus einem Android-Release dieses Repositorys auf dein Smartphone. Die zugehörige Datei **Blutzltronic.apk.sha256** enthält die Prüfsumme.
2. Öffne die APK und bestätige die Installation. Falls Android dafür eine Berechtigung verlangt, erlaube die Installation nur der verwendeten App und entziehe ihr die Berechtigung anschließend wieder.
3. Starte **Blutzltronic**. Das Dashboard muss bereits auf deinem Server eingerichtet sein.

**Wechsel von 0.1.0 auf 0.1.1** – Die Vorschauversionen sind mit unterschiedlichen Schlüsseln signiert. Sichere die Dashboard-URL und deinstalliere 0.1.0 vor der Installation von 0.1.1. Die lokalen Einstellungen und die Sitzung gehen beim Deinstallieren verloren. Deine Home-Assistant-Konfiguration bleibt erhalten.

## Bedienung

1. Beim ersten Start die vollständige URL des Dashboards eingeben oder **URL einfügen** antippen. Prüfe die Adresse vor dem Öffnen. Auch ein Port und ein längerer Pfad sind möglich, etwa `https://haus.example:8123/dashboard-demo/wohnzimmer`. Diese Adresse ist ein Platzhalter.
2. **Beim Start direkt öffnen** aktivieren, wenn die App künftig sofort zum Dashboard wechseln soll.
3. **Dashboard öffnen** antippen und gegebenenfalls beim eigenen Home-Assistant-Server anmelden.
4. Über die Android-Zurück-Geste oder die Zurück-Taste das App-Menü aufrufen. Dort lässt sich die Adresse ändern, das Dashboard neu laden oder die App schließen.

## Verbindung

Einrichtung, App-Menü und Fehleransicht sind Android-Ansichten. Das Dashboard stammt vom eingetragenen Server und wird in Android WebView dargestellt. Es wird keine externe Browser-App gestartet. Der Server muss erreichbar sein. Das Dashboard muss dort bereits eingerichtet sein. Die App verändert weder die Dashboard-Konfiguration noch die Oberfläche, die der Server ausliefert.

Die App speichert die Dashboard-URL und den Direktstart lokal. Die Anmeldung findet auf dem Server in der WebView statt. Cookies und Webspeicher können die Sitzung erhalten. App-Daten löschen entfernt auch die lokalen Einstellungen. Zugangsdaten und Authentifizierungstoken gehören nicht in die URL.

HTTPS wird empfohlen. Für private IPv4-Adressen und Namen unter `.local` ist HTTP nach Bestätigung vorgesehen. HTTP ist unverschlüsselt. Ungültige TLS-Zertifikate werden nicht akzeptiert. Weiterleitungen im Hauptfenster sind auf das konfigurierte Protokoll, den Host und den Port begrenzt. Eine Anmeldung über eine andere Domain, etwa einen externen Identitätsanbieter, ist in diesem Entwurf nicht vorgesehen.

## Automatischer Build

Bei Änderungen an App-Code, Ressourcen oder Build-Konfiguration auf `main` sowie bei manuellem Start prüft GitHub Actions die App, signiert das APK und prüft Signatur und Ausrichtung. Bei einer neuen Versionsnummer entsteht ein eigenes Android-Prerelease unter `android-v<VERSION>`. Ein vorhandenes Release wird nicht überschrieben. Die JavaScript-Dateien des Dashboards bleiben getrennt.

Für einen festen Signaturschlüssel verwendet der Workflow die GitHub-Secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_STORE_PASSWORD`, `ANDROID_KEY_ALIAS` und `ANDROID_KEY_PASSWORD`. Fehlen alle vier, erzeugt der Runner einen einmaligen Schlüssel für die Vorschau. Bei unvollständiger Konfiguration wird die Signierung abgebrochen. Für Updates Versionscode und Versionsname in `app/build.gradle` erhöhen.

## Lokaler Build und Test

Der [Installationstest](https://github.com/Centurytom/bluzltronic/actions/workflows/android-test.yml) prüft das veröffentlichte Paket mit einem lokalen Testserver im Android-Emulator. Ein Test auf einem echten Gerät mit deiner Home-Assistant-Installation steht noch aus. Private Signaturschlüssel gehören nicht ins Repository. Der Projektordner ist ein Gradle-Projekt ohne mitgelieferten Gradle Wrapper.

Für den ersten Build sind JDK 17, Gradle 8.11.1, Android SDK Platform 36 und die Build-Tools für das Android Gradle Plugin 8.10.1 vorgesehen. Den Android-SDK-Pfad über `ANDROID_HOME` oder die lokale Android-Studio-Konfiguration setzen. Im Projektverzeichnis ausführen.

```sh
gradle --no-daemon :app:testDebugUnitTest :app:lintDebug :app:assembleDebug
```

Die erwartete Testdatei ist `app/build/outputs/apk/debug/app-debug.apk`. Die Debug-App hat den Paketnamen `at.blutzltronic.dashboard.preview`. Für eine dauerhaft aktualisierbare APK mit `at.blutzltronic.dashboard` ist bei allen Veröffentlichungen derselbe private Signaturschlüssel nötig. Kein Schlüssel gehört ins Repository.

Vor einer Veröffentlichung auf einem Gerät prüfen.

- HTTPS-Anmeldung, erneuter Start mit und ohne Direktstart, URL-Wechsel und Zurück-Geste
- Lokale HTTP-Bestätigung, ungültiges Zertifikat, Verbindungsfehler und Wiederholung
- Darstellung auf Hoch- und Querformat, Tastatur, Displayausschnitt und Android-Navigationsleiste
- Anmeldung, Sensoraktualisierungen und Kamerawiedergabe mit dem eigenen Dashboard

Die mitgelieferte Outfit-Schrift ist unter der SIL Open Font License lizenziert. Die Lizenz steht unter `app/src/main/assets/OFL.txt`. Das B stammt aus dem vorhandenen Bluzltronic-Avatarset.
