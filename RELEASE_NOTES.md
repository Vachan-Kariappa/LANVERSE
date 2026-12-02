# LANVERSE v1.1.1

LANVERSE v1.1.1 removes the unrequested Home page Practice vs AI shortcut and the in-app Windows download controls. LAN room hosting/joining, multiplayer games, and Lobby AI bot slot-filling remain available.

## Changes

- Removed the Home page's Practice vs AI instant-match card.
- Removed Windows package download controls from the Home page and About dialog.
- Removed the unused static `/downloads` copies from packaging; GitHub Release assets and release packaging remain.
- Added release workflow validation that the built source commit matches the pushed version tag.

## Verification

The v1.1.1 tag workflow runs type-checking, the production build, all 18 engine/WebSocket/privacy/reconnect/bot/stress regression scripts, dependency audits, Electron packaging, and release asset checksum generation. Physical multi-device LAN play, full live-match acceptance, accessibility, Windows SmartScreen, and clean-machine installer acceptance remain manual checks and are not claimed as passed.

## Windows assets

- `LANVERSE-1.1.1-x64.exe` (per-user installer)
- `LANVERSE-1.1.1-Windows-x64.zip` (portable application bundle)
- `SHA256SUMS.txt`
