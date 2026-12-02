# LANVERSE v1.1.0

LANVERSE v1.1.0 expands the original LAN multiplayer desktop hub with additional authoritative games, new Chain Reaction board geometries, and Windows packaging and session-security improvements.

## Highlights

- Fifteen registered games, including BLOCKADE, FLIP SEVEN, WEREWOLF, LOSER'S GAMBLE, and FUTURE KINGDOM.
- Chain Reaction supports Classic Square, Cairo Pentagon, truncated-square Octagon, and regular Hexagon graph boards.
- Hidden-information games use player-specific state projections. Reconnect credentials rotate on successful resume.
- The Electron Windows package embeds the LAN server and is the verified self-contained Windows app. Tauri installers are intentionally excluded because their runtime does not start the LAN server.
- The `.exe` release asset is a self-extracting per-user installer; the ZIP is the portable application bundle.
- The GitHub workflow builds the release packages and publishes them for a matching version tag.

## Verification

Automated engine, WebSocket, private-state, reconnect, bot, and bounded stress tests are run for this release. Physical multi-device LAN play, full live-match acceptance, installed-app acceptance, Tauri server integration, responsive and accessibility checks, and Windows SmartScreen acceptance remain outstanding and are not claimed as passed here.

## Windows assets

- `LANVERSE-1.1.0-x64.exe` (per-user installer)
- `LANVERSE-1.1.0-Windows-x64.zip`
- `SHA256SUMS.txt`
