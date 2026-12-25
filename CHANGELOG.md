# Changelog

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
