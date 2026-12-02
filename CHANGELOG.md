# LANVERSE Changelog

## 1.1.0 - 2026-12-02

- Expanded the library to 15 games, including BLOCKADE, FLIP SEVEN, WEREWOLF, LOSER'S GAMBLE, and FUTURE KINGDOM.
- Added four Chain Reaction board geometries and graph-based, server-authoritative chain resolution.
- Added hidden-state projections, reconnect-token rotation, and WebSocket payload limits.
- Added the verified Windows Electron package with an embedded LAN server; excluded Tauri installers because their packaged runtime does not start the server.
- Stabilized the Flip Seven WebSocket regression coverage with deterministic dealing, turn checks, reconnect, and restart assertions.
- Automated engine, WebSocket, bot, resume, private-state, and bounded stress checks pass; physical LAN, installed-app acceptance, accessibility, and SmartScreen checks remain manual.

## 1.0.0 - 2026-12-02

- Added FUTURE KINGDOM with server-authoritative drafts, combat, combos, Eagle progression and private state.
- Added Windows Electron packaging with an embedded LAN server.
- Migrated and verified the Tauri v2 desktop configuration.
- Added private-state projections for hidden card and identity games.
- Added secure rotating reconnect credentials and 256 KiB WebSocket payload limits.
- Fixed bot automation readiness, desktop server module packaging and Windows ZIP encoding.
- Updated all 15 registered games, desktop scripts, audit documentation and GitHub workflow artifacts.
