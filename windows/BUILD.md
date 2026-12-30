# BLUZLTRONIC Desktop · Build & Test

[Deutsch](README.md) · [English](README.en.md) · [Workflow](https://github.com/Centurytom/bluzltronic/blob/main/.github/workflows/windows.yml)

## SHA-256

Speichere die ZIP und die zugehörige Datei `.zip.sha256` im selben Ordner. Öffne dort PowerShell und führe den folgenden Vergleich aus. Bei einer Abweichung verwende den Download nicht. Die Prüfsumme dient dem Vergleich mit dem GitHub-Release. Die EXE trägt keine digitale Signatur.

Save the ZIP and its matching `.zip.sha256` file in the same folder and run the following PowerShell commands there. Stop if the hashes differ. This checks the download against the published GitHub checksum. The executable is unsigned.

```powershell
$zip = 'BLUZLTRONIC-Windows-0.1.0.zip'
$expected = ((Get-Content "$zip.sha256" -Raw) -split '\s+')[0]
if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $expected) { throw 'SHA-256 mismatch' }
'ZIP OK'
```

Die Prüfsumme der entpackten EXE steht in `SHA256.txt`.  
The extracted executable has a separate checksum in `SHA256.txt`.

## Deutsch

Führe die Befehle im Verzeichnis `windows` des Repositorys oder im entpackten Windows-Paket aus. Du benötigst ein 64-Bit-Windows 11 mit .NET Framework 4.8 oder neuer einschließlich WPF. Das Buildskript verwendet den C#-Compiler unter `%WINDIR%\Microsoft.NET\Framework64\v4.0.30319`. Die App benötigt zur Laufzeit weder Node.js noch Visual Studio.

| Befehl | Ergebnis |
| --- | --- |
| `.\src\build.cmd` | Erstellt `out\BLUZLTRONIC.exe` mit eingebetteten Motiven und dem Anwendungsicon. |
| `.\src\build.cmd test` | Erstellt das Testprogramm für die folgenden Prüfungen. |
| `.\out\Verify.exe` | Rendert WPF-Ansichten in `out` und prüft Widget-Grenzen, Ressourcen, Layout, Token-Schutz und Adressen. |
| `.\out\Verify.exe --lifecycle` | Prüft Fenster und Menü in einer interaktiven Windows-Sitzung. |
| `node test/mock.cjs --windows` | Verwendet einen lokalen WebSocket-Testserver und öffnet Testfenster. Dazu müssen Node.js und das Modul `ws` verfügbar sein. |
| `pwsh -NoProfile -File .\package.ps1` | Erstellt mit PowerShell 7 beide Programme, führt den Standardtest aus und prüft jede Datei im ZIP unter `out`. |

Für den optionalen Verbindungstest kannst du im Ordner `windows` mit `npm install --prefix . --no-save --package-lock=false --ignore-scripts ws@8` das Testmodul installieren. Ohne `--windows` prüft der Test die Anmeldung mit Testdaten, die Entitätsliste und ein `state_changed`-Ereignis ohne zusätzliche Widget-Fenster. Er verwendet keine echten Zugangsdaten.

Bei Änderungen unter `windows/` auf `main` führt der Windows-Workflow den Paketbau aus. Für eine neue Version aktualisiere die Assembly-Version in `src/Models.cs`, die Versionslinks und `RELEASE.md`. Der Workflow veröffentlicht nur fehlende Versionen als Vorschau mit dem Tag `windows-vX.Y.Z`. Das Dashboard und die Android-App haben eigene Releases.

## English

Run these commands from the repository’s `windows` directory or the extracted Windows package. Use 64-bit Windows 11 with .NET Framework 4.8 or later and WPF. The build uses the C# compiler under `%WINDIR%\Microsoft.NET\Framework64\v4.0.30319`. The app runs without Node.js or Visual Studio.

| Command | Result |
| --- | --- |
| `.\src\build.cmd` | Builds `out\BLUZLTRONIC.exe` with embedded images and the app icon. |
| `.\src\build.cmd test` | Builds the verification executable used in the next steps. |
| `.\out\Verify.exe` | Renders WPF views into `out` and checks widget limits, assets, layout, token protection and URL handling. |
| `.\out\Verify.exe --lifecycle` | Exercises windows and menu behavior in an interactive Windows session. |
| `node test/mock.cjs --windows` | Uses a local WebSocket server and opens test windows. Requires Node.js and the `ws` module. |
| `pwsh -NoProfile -File .\package.ps1` | Uses PowerShell 7 to build both executables, run the standard checks and verify every ZIP entry under `out`. |

For the optional connection test, install the test module from `windows` with `npm install --prefix . --no-save --package-lock=false --ignore-scripts ws@8`. Omit `--windows` to test fixture authentication, the entity list and a `state_changed` event without opening additional widget windows. The test uses no real credentials.

Changes under `windows/` on `main` run the Windows packaging workflow. For a new version, update the assembly version in `src/Models.cs`, versioned links and `RELEASE.md`. The workflow publishes missing versions only, as prereleases tagged `windows-vX.Y.Z`. The dashboard and Android app have separate releases.

## Lizenz / License

[Oriel · MIT](src/LICENSE-Oriel.txt) · [BLUZLTRONIC](https://github.com/Centurytom/bluzltronic)
