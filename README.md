# XboxStream-Wrapper

Ein minimaler, eigenständiger Vollbild-Wrapper für **Xbox Cloud Gaming** (`https://www.xbox.com/de-de/play`), optimiert für **Steam Big Picture** auf dem **Steam Deck** – verfügbar für **Windows 11** (`XboxStream.exe`, C# WinForms + WebView2) und **Linux / SteamOS / CachyOS** (`XboxStream.AppImage`, Electron).

## Features

- **Echter, rahmenloser Vollbildmodus** ohne Browser-Menü, Adressleiste, Kontextmenü oder Zoom-Steuerung
- **Integriertes Better xCloud**: Lädt beim Start automatisch das offizielle Userscript ([`redphx/better-xcloud`](https://github.com/redphx/better-xcloud)) direkt von GitHub (mit lokalem Offline-Cache unter `./data/better-xcloud.user.js`) und injiziert es ohne Tampermonkey
- **Dauerhafte Anmeldung**: Cookies und Session-Daten werden lokal im Unterordner `./data` direkt neben der `XboxStream.exe` bzw. `XboxStream.AppImage` gespeichert
- **Sofortiges, sauberes Beenden**: Beim Schließen (`Alt+F4` oder `STEAM`-Taste → *Spiel beenden*) wird der Prozess sofort vollständig beendet
- **Hardware-Videodecodierung fest aktiviert**:
  - **Windows 11 (WebView2)**: `--enable-gpu-rasterization --ignore-gpu-blocklist --enable-accelerated-video-decode`
  - **Linux / SteamOS / CachyOS (Electron / AMD VA-API)**: `--enable-features=VaapiVideoDecoder,VaapiVideoEncoder --ignore-gpu-blocklist --enable-gpu-rasterization --enable-accelerated-video-decode`
- **Einzelne portable Datei**: Keine Installation nötig – einfach herunterladen und in Steam einbinden

## Better xCloud (integriert)

**Better xCloud** ist standardmäßig aktiv und wird unter Windows (WebView2 `AddScriptToExecuteOnDocumentCreatedAsync`) sowie Linux (Electron `preload.js` + `dom-ready`-Fallback) automatisch beim Aufruf von `xbox.com/play` ausgeführt.

> **Hinweis zu `play.xbox.com` (Preview):** Falls Microsoft automatisch auf die neue Preview-Oberfläche (`play.xbox.com`) umleitet, wird Better xCloud dort noch nicht geladen. Klicke in diesem Fall oben rechts auf dein **Profilbild** und wähle **„Exit preview“** (bzw. *Vorschau verlassen*), um zur regulären `xbox.com/play`-Oberfläche zurückzukehren.

### Better xCloud bei Bedarf deaktivieren

- **Per Startparameter (z. B. in den Steam-Startoptionen):**
  ```bash
  --no-better-xcloud
  ```
- **Oder dauerhaft per Konfigurationsdatei `config.json`** direkt neben `XboxStream.exe` bzw. `XboxStream.AppImage` (oder in `./data/config.json`):
  ```json
  {
    "betterXcloud": false
  }
  ```

## Verwendung unter Windows 11 (Steam Big Picture / Steam Deck)

1. Lade `XboxStream.exe` aus den **GitHub Releases** herunter und lege sie in einen eigenen Ordner (z. B. `C:\Games\XboxStream\XboxStream.exe`).
2. Füge `XboxStream.exe` in Steam über **Spiele → Steam-fremdes Spiel meiner Bibliothek hinzufügen...** hinzu.
3. Starte die App einmalig und melde dich mit deinem Microsoft-Konto an. Alle Login-Daten werden automatisch im Ordner `./data` neben der `.exe` gespeichert.

## Verwendung unter Linux / SteamOS / CachyOS (AppImage)

1. Lade `XboxStream.AppImage` aus den **GitHub Releases** herunter und lege sie in einen eigenen Ordner (z. B. `~/Games/XboxStream/XboxStream.AppImage`).
2. Mache die Datei einmalig ausführbar:

   ```bash
   chmod +x XboxStream.AppImage
   ```

3. Füge `XboxStream.AppImage` in Steam über **Spiele → Steam-fremdes Spiel meiner Bibliothek hinzufügen...** hinzu (funktioniert direkt im Gaming Mode / Steam Big Picture).
4. Starte die App einmalig und melde dich an – Cookies und Login-Daten bleiben im Ordner `./data` direkt neben dem `.AppImage` erhalten.

Optional kann unter Windows und Linux eine alternative Ziel-URL als Startparameter übergeben werden:

```bash
./XboxStream.AppImage https://www.xbox.com/en-US/play
```

## Selbst bauen

### Windows (`XboxStream.exe`)

```powershell
dotnet publish XboxStream.csproj -c Release -r win-x64 --self-contained true -o publish
```

### Linux (`XboxStream.AppImage`)

```bash
cd linux
npm install
npm run build
```

Die fertige Datei liegt anschließend unter `linux/dist/XboxStream.AppImage`.
