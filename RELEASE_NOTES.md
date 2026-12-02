# LANVERSE v1.1.2

LANVERSE v1.1.2 delivers the Home/About cleanup and stabilizes the Flip Seven all-games regression test. The earlier immutable v1.1.1 tag was not published as a GitHub Release; this release preserves that tag and uses a new version.

## Changes

- Removed the unrequested Home page Practice vs AI instant-match entry.
- Removed Windows package download controls from Home and About, while retaining other About content.
- Removed unused static `/downloads` copies; versioned GitHub release packaging remains.
- Retained the Lobby AI bot control for multiplayer player-slot filling.
- Made the all-games Flip Seven opening deal deterministic in tests; production randomness and game logic are unchanged.
- Validated that release builds use the exact source commit referenced by the version tag.

## Verification

The Windows release workflow runs type-checking, the production build, all 18 engine/WebSocket/privacy/reconnect/bot/stress regression scripts, dependency audits, Electron packaging, and SHA-256 asset generation. Physical multi-device LAN play, full live-match acceptance, accessibility, Windows SmartScreen, and clean-machine installer acceptance remain manual checks and are not claimed as passed.

## Windows assets

- `LANVERSE-1.1.2-x64.exe` (per-user installer)
- `LANVERSE-1.1.2-Windows-x64.zip` (portable application bundle)
- `SHA256SUMS.txt`
