# GitHub Publication Report

Report date: 2026-12-02

## Final status

**PUBLISHED SUCCESSFULLY**

LANVERSE v1.1.0 is published with four downloadable Electron release assets. The release workflow, its automated checks, and GitHub SHA-256 asset digests were verified. Tauri installers were excluded because the Tauri runtime does not start the LANVERSE server.

## Repository and history

- Repository: https://github.com/Vachan-Kariappa/LANVERSE
- Updated branch: `main`
- Release source commit: `3439bea388101d64e225932d9fc05fde694d610f`
- Release branch: `release/1.1.0` at the same source commit
- GitHub Release: https://github.com/Vachan-Kariappa/LANVERSE/releases/tag/v1.1.0
- Workflow run: https://github.com/Vachan-Kariappa/LANVERSE/actions/runs/46853408958 (run 5, success)
- The release workflow used `contents: write` and published assets automatically.

The existing v1.0.0 tag still points to `67f0d49a447e4f3c5e53f4ea979e8b41ef9a76e1`. Its existing release (ID `416304517`) and two assets remain present and unchanged.

### Immutable v1.1.0 tag note

The existing annotated `v1.1.0` tag was not moved or overwritten. Its tag object is `9493f88ff0378903ee7a56831e343b9d4d6204f9`, pointing to commit `fdbbadfaf5c57fdb22362d2e34d423474a850186`. The successful workflow ran from the later `release/1.1.0` branch commit `3439bea388101d64e225932d9fc05fde694d610f` to work around dependency/type-check fixes required after the tag had already been created. Therefore the assets are built from the later source, while the tag's source snapshot does not contain those follow-up fixes and was not independently rebuilt. Do not move the existing tag; if source-at-tag reproducibility is required, publish a new patch version/tag.

## Published assets and verification

All assets returned HTTP 200 on download checks. GitHub's SHA-256 digests match the downloaded `SHA256SUMS.txt` entries for the executable, ZIP, and release notes.

| Asset | Size (bytes) | SHA-256 |
|---|---:|---|
| `LANVERSE-1.1.0-x64.exe` | 115,343,360 | `2e2d537327d480431bf507cca92989f5151c6ad277c8517e8bd2cf817d90beab` |
| `LANVERSE-1.1.0-Windows-x64.zip` | 115,540,251 | `41d5fcfcb55130196b0b644ac117d107030dd95a7c5e544ae9bc4ea48252b3fa` |
| `SHA256SUMS.txt` | 269 | `d34ec6b412234217846bf2e4e7f7742245f000d1bf5038d8b2540472790295cc` |
| `RELEASE_NOTES.md` | 1,491 | `c7693ab8a2b626e612a229e9c84c31e09dcef2ce0ab97c3d450ca131e33ecb1e` |

No Tauri installers, MSI, or separate setup EXE were published.

## Flip Seven regression fix

The earlier WebSocket test failure came from nondeterministic test assumptions, not a game-engine turn-validation defect. Test-only RNG injection preserves secure production randomness. The E2E test now initializes and validates clients and legal turn/phase before actions, verifies invalid-action non-mutation and private projections, and exercises reconnect, restart, duplicate-action rejection, and consistent public state.

## Verification results

| Check | Result | Details |
|---|---|---|
| `npm ci` | PASS | Lockfile install completed; zero vulnerabilities reported by install audit. |
| `npm run lint` | PASS | CI TypeScript check. |
| `npm run build` | PASS | Production frontend/server build; Vite reports a non-fatal >500 kB chunk warning. |
| Regression suite | PASS | All 18 workflow scripts passed: all-games, five game-specific engines, general WebSocket, five game WebSocket suites, private-state, resume, bot automation, chess bot, player capacity, and bounded stress. |
| Dependency audits | PASS | Production dependencies, Windows release tooling, and packaged Electron dependencies audited in CI. |
| Electron package | PASS | CI built and audited the Windows package. A local packaged Electron smoke test started the embedded server, returned v1.1.0 from `/api/health`, and shut the server down when the app closed. |
| Asset publication | PASS | Four expected assets are attached to the v1.1.0 release; download checks returned HTTP 200 and SHA-256 values match. |
| Tauri | EXCLUDED | Tauri currently starts a shell only and does not launch/connect to the LANVERSE server. No Tauri installers were published. |

## Outstanding manual checks

NOT TESTED: physical multi-device LAN host/join, full live multiplayer match, accessibility and keyboard checks, Windows SmartScreen, and visual acceptance of every game screen. The released Electron installer was not separately installed and manually accepted on a clean Windows machine. Do not treat these checks as passed.

The follow-up `main` commit also records the legacy game-appearance options needed for the expanded `GameId` type. The immutable `v1.1.0` tag/source mismatch described above remains the outstanding source-provenance issue; do not retag it.
