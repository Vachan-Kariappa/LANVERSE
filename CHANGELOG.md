# LANVERSE Changelog

## 1.1.3 - 2026-12-02

- Corrected the Windows Electron window, packaged executable, and installer icons to use the approved LANVERSE cat logo.
- Replaced the Tauri placeholder icons and added the approved logo as the website favicon.
- Confirmed the per-user installer does not create Desktop or Start Menu shortcuts.

## 1.1.2 - 2026-12-02

- Carries forward the Home Practice vs AI and Home/About Windows download cleanup; the earlier v1.1.1 tag was not published as a GitHub Release.
- Made the all-games Flip Seven initial-deal regression deterministic without changing game randomness or game logic.
- Retains exact tag-to-source validation for Windows release builds.

## 1.1.1 - 2026-12-02

- Removed the Home page's Practice vs AI shortcut and both Home/About in-app Windows package download areas; GitHub Releases remain the desktop download source.
- Kept the Lobby's AI bot control for filling multiplayer player slots.
- Removed unused static `/downloads` copies from the Electron packaging process while retaining the versioned release ZIP, installer, checksum manifest, and release workflow.
- Added tag/checkout commit validation so release assets are built from the exact version-tagged source.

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
