# XboxStream-Wrapper

Eine minimale, eigenständige Windows-11-App (C# WinForms + Microsoft Edge WebView2) für **Xbox Cloud Gaming** (`https://www.xbox.com/de-de/play`), optimiert für **Steam Big Picture** auf dem **Steam Deck**.

## Features

- **Echter, rahmenloser Vollbildmodus** ohne Browser-Menü, Adressleiste, Kontextmenü oder Zoom-Steuerung
- **Dauerhafte Anmeldung**: Cookies und Session-Daten werden lokal im Unterordner `./data` direkt neben der `XboxStream.exe` gespeichert
- **Sofortiges, sauberes Beenden**: Beim Schließen (`Alt+F4` oder `STEAM`-Taste → *Spiel beenden*) wird die WebView2-Instanz sauber abgebaut und der Prozess sofort komplett beendet
- **Hardware-Videodecodierung fest aktiviert**: WebView2 startet standardmäßig mit `--enable-gpu-rasterization --ignore-gpu-blocklist --enable-accelerated-video-decode`, sodass Hardware-Decoding auf dem Steam Deck unter Windows 11 dauerhaft aktiv ist
- **Einzelne portable `.exe`**: Keine Installation nötig (benötigt nur die unter Windows 11 vorinstallierte Edge WebView2 Runtime)

## Verwendung unter Steam (Big Picture / Steam Deck)

1. Lade die fertige `XboxStream.exe` aus den **GitHub Releases** (oder aus den **GitHub Actions Artifacts**) herunter und lege sie in einen eigenen Ordner (z. B. `C:\Games\XboxStream\XboxStream.exe`).
2. Füge `XboxStream.exe` in Steam über **Spiele → Steam-fremdes Spiel meiner Bibliothek hinzufügen...** hinzu.
3. Starte die App einmalig und melde dich mit deinem Microsoft-Konto an. Alle Login-Daten werden automatisch im Ordner `./data` neben der `.exe` gespeichert.

Optional kann eine alternative Ziel-URL als Startparameter übergeben werden:

```powershell
XboxStream.exe https://www.xbox.com/en-US/play
```

## Selbst bauen (Windows)

```powershell
dotnet publish XboxStream.csproj -c Release -r win-x64 --self-contained true -o publish
```

Die fertige einzelne Datei liegt anschließend unter `publish\XboxStream.exe`.
