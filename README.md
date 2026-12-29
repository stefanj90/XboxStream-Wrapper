# XboxStream-Wrapper

Ein minimaler, eigenständiger Vollbild-Wrapper für **Xbox Cloud Gaming** (`https://www.xbox.com/play`), optimiert für **Steam Big Picture (Steam Deck)** sowie **Android- & Amazon-Fire-Tablets (z. B. Fire HD 8)** – verfügbar für:

- **Windows 11** (`XboxStream.exe`, C# WinForms + WebView2)
- **Linux / SteamOS / CachyOS** (`XboxStream.AppImage`, Electron)
- **Android / Amazon Fire OS** (`XboxStream.apk`, Mozilla GeckoView – komplett unabhängig von der veralteten Android-/Amazon-System-WebView)

## Features

- **Echter, rahmenloser Vollbildmodus** ohne Browser-Menü, Adressleiste, Kontextmenü oder Zoom-Steuerung
- **Integriertes Better xCloud**: Bindet das offizielle Userscript ([`redphx/better-xcloud`](https://github.com/redphx/better-xcloud)) auf allen Plattformen automatisch ohne Tampermonkey ein
- **Dauerhafte Anmeldung**: Cookies und Session-Daten werden lokal gespeichert (Windows/Linux im Unterordner `./data` neben der Datei, Android im App-Profil)
- **Sofortiges, sauberes Beenden (Desktop)**: Beim Schließen (`Alt+F4` oder `STEAM`-Taste → *Spiel beenden*) wird der Prozess sofort vollständig beendet
- **Hardware-Videodecodierung fest aktiviert**:
  - **Windows 11 (WebView2)**: `--enable-gpu-rasterization --ignore-gpu-blocklist --enable-accelerated-video-decode`
  - **Linux / SteamOS / CachyOS (Electron / AMD VA-API)**: `--enable-features=VaapiVideoDecoder,VaapiVideoEncoder --ignore-gpu-blocklist --enable-gpu-rasterization --enable-accelerated-video-decode`
  - **Android / Fire HD 8 (Mozilla GeckoView)**: Eigene eingebettete Firefox/GeckoView-Engine mit Hardware-Beschleunigung, Landscape-Vollbild, aktivem Bildschirm (`FLAG_KEEP_SCREEN_ON`) und nativer Gamepad-Unterstützung

## Better xCloud (integriert)

**Better xCloud** ist standardmäßig aktiv und wird unter Windows (WebView2 `AddScriptToExecuteOnDocumentCreatedAsync`), Linux (Electron `preload.js` + `dom-ready`-Fallback) sowie Android (integrierte GeckoView-WebExtension) automatisch beim Aufruf von `xbox.com/play` ausgeführt.

> **Hinweis zu `play.xbox.com` (Preview):** Falls Microsoft automatisch auf die neue Preview-Oberfläche (`play.xbox.com`) umleitet, wird Better xCloud dort noch nicht geladen. Klicke in diesem Fall oben rechts auf dein **Profilbild** und wähle **„Exit preview“** (bzw. *Vorschau verlassen*), um zur regulären `xbox.com/play`-Oberfläche zurückzukehren.

### Better xCloud bei Bedarf deaktivieren (Windows & Linux)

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

## Verwendung unter Android / Amazon Fire HD 8 (APK)

1. Lade `XboxStream.apk` aus den **GitHub Releases** herunter (unterstützt Android 7.0+ / Fire OS 6+, 32-Bit `armeabi-v7a` und 64-Bit `arm64-v8a`).
2. Erlaube auf dem Fire HD 8 bzw. Android-Gerät die Installation aus unbekannten Quellen (*Sideloading*) und installiere `XboxStream.apk`.
3. Die App bringt ihre eigene **Mozilla GeckoView**-Engine mit (umgeht die veraltete Amazon System WebView komplett), startet direkt im Landscape-Vollbild auf `https://www.xbox.com/play`, bindet **Better xCloud** über eine integrierte WebExtension ein und leitet Bluetooth-/USB-Gamepad-Eingaben direkt weiter.

## Selbst bauen

### Windows (`windows/` → `XboxStream.exe`, WebView2)

```powershell
cd windows
dotnet publish XboxStream.csproj -c Release -r win-x64 --self-contained true -o publish
```

### Linux (`linux/` → `XboxStream.AppImage`, Electron + VA-API)

```bash
cd linux
npm install
npm run build
```

Die fertige Datei liegt anschließend unter `linux/dist/XboxStream.AppImage`.

### Android (`android/` → `XboxStream.apk`, Mozilla GeckoView)

```bash
cd android
gradle assembleDebug
```

Die installierbare APK liegt anschließend unter `android/app/build/outputs/apk/debug/app-debug.apk`.
