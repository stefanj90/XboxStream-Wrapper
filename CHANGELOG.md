# Changelog

## [1.3.0] - 2026-12-29

- **Android- / Amazon-Fire-HD-8-Build (`android/`, `XboxStream.apk`)** hinzugefügt:
  - Nutzt die eingebettete **Mozilla GeckoView**-Engine (`143.x`, `minSdk 24`, `armeabi-v7a` + `arm64-v8a`) und umgeht die veraltete Android-/Amazon-System-WebView komplett.
  - Lädt `https://www.xbox.com/play` im immersiven Landscape-Vollbildmodus mit Hardware-Beschleunigung, aktivem Bildschirm (`FLAG_KEEP_SCREEN_ON`), Autoplay-/DRM-Freigabe und nativer Gamepad-Weiterleitung.
  - Bindet das offizielle **Better xCloud**-Userscript (`redphx/better-xcloud`) über eine integrierte GeckoView-WebExtension (`assets/better-xcloud/`) automatisch beim Build und Start ein.
- GitHub-Actions-Workflow um den Job `build-android` (`ubuntu-latest`) erweitert, der automatisch eine installierbare `XboxStream.apk` baut und im GitHub Release bereitstellt.

## [1.2.0] - 2026-12-29

- Offizielles **Better xCloud**-Userscript (`redphx/better-xcloud`) fest in beide Varianten integriert – lädt beim Start automatisch von GitHub mit lokalem Offline-Cache unter `./data/better-xcloud.user.js`.
  - **Windows (WebView2):** Injektion vor dem Seitenaufbau über `AddScriptToExecuteOnDocumentCreatedAsync`.
  - **Linux (Electron / AppImage):** Injektion über `preload.js` (`webFrame.executeJavaScript`) mit `dom-ready`-Fallback (`webContents.executeJavaScript`).
- Better xCloud lässt sich bei Bedarf per Startparameter (`--no-better-xcloud`) oder über `config.json` (`{ "betterXcloud": false }`) deaktivieren.
- Hinweis in der `README.md` ergänzt, bei automatischer Umleitung auf `play.xbox.com` über das Profilbild auf „Exit preview“ zu wechseln.

## [1.1.0] - 2026-12-25

- Linux-Variante auf Electron-Basis (`linux/`) hinzugefügt, inklusive automatischem AppImage-Build (`XboxStream.AppImage`) auf `ubuntu-latest` im GitHub-Actions-Workflow und Release-Upload.
- Hardware-Decoding für AMD / Steam Deck unter Linux fest aktiviert (`--enable-features=VaapiVideoDecoder,VaapiVideoEncoder --ignore-gpu-blocklist --enable-gpu-rasterization --enable-accelerated-video-decode`).
- Dauerhafte Speicherung von Cookies/Login-Daten im Ordner `./data` direkt neben dem `.AppImage`.

## [1.0.1] - 2026-12-23

- Hardware-Decoding für WebView2/Steam Deck fest aktiviert (`--enable-gpu-rasterization --ignore-gpu-blocklist --enable-accelerated-video-decode`).

## [1.0.0] - 2026-12-23

- Erstveröffentlichung als eigenständiger Windows-11-WebView2-Wrapper im rahmenlosen Vollbildmodus für Steam Big Picture (Steam Deck).
- Dauerhafte Speicherung von Cookies/Login-Daten im lokalen Ordner `./data` neben der `XboxStream.exe`.
- GitHub-Actions-Workflow zum automatischen Bau und Release der portablen `XboxStream.exe`.
