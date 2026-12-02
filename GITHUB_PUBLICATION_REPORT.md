# GitHub Publication Report

Report date: 2026-12-02

## Current release: v1.1.3

**PUBLISHED SUCCESSFULLY**

LANVERSE v1.1.3 corrects icon branding across the Electron package, website, and Tauri configuration. The release was built and published from the exact source commit referenced by its annotated tag.

- Repository: https://github.com/Vachan-Kariappa/LANVERSE
- Branch: `main`
- Source commit: `78f24dbf1dd396dc04bdb81843932b3f43257f87` (`Release LANVERSE 1.1.3`)
- Annotated tag: `v1.1.3` (tag object `e6a3bb1f33fa68d24c823d88f94b228cf093f69d`, target `78f24dbf1dd396dc04bdb81843932b3f43257f87`)
- GitHub Release: https://github.com/Vachan-Kariappa/LANVERSE/releases/tag/v1.1.3
- Successful Windows workflow: https://github.com/Vachan-Kariappa/LANVERSE/actions/runs/46874598903 (run 10)
- Existing v1.0.0, v1.1.0, v1.1.1, and v1.1.2 tags were not moved or overwritten.

### Icon audit

- The approved `assets/lanverse-icon.ico` has 32-bit frames at 16, 24, 32, 48, 64, 128, and 256 pixels.
- Before correction, Tauri's ICO and PNG were the gold star placeholder. Electron copied the placeholder PNG for its BrowserWindow and did not pass an ICO to Electron Packager, so the existing EXE showed Electron's atom icon. `index.html` had no favicon declaration, and the IExpress installer had no icon resource set.
- Electron now copies the approved PNG for the BrowserWindow/taskbar and passes the approved ICO to Electron Packager. The release finalizer embeds the same ICO in the installer with `rcedit`.
- The actual published installer and the EXE extracted from the published ZIP were inspected; both show the approved LANVERSE artwork. The packaged window PNG has the same SHA-256 as `assets/lanverse-icon.png`.
- The Tauri icon files now match the approved ICO/PNG, and the production page serves `/lanverse-icon.png`.
- The installer does not create Desktop or Start Menu shortcuts; no installer-created shortcuts exist to verify.
- Tauri installers remain excluded because the packaged Tauri runtime is not verified to start the LANVERSE server.

### v1.1.3 assets and checksum verification

All four release assets were downloaded. The executable, ZIP, and release notes match `SHA256SUMS.txt`; downloaded sizes match GitHub Release metadata.

| Asset | Size (bytes) | SHA-256 |
|---|---:|---|
| [LANVERSE-1.1.3-x64.exe](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.3/LANVERSE-1.1.3-x64.exe) | 115,699,712 | `4311c3d7cf7365aeb2b93312f9222aeca3d10692f6da3f1767957a7f9878a023` |
| [LANVERSE-1.1.3-Windows-x64.zip](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.3/LANVERSE-1.1.3-Windows-x64.zip) | 117,322,302 | `30ea23b788850ae7ca8d53015de0f7c266de7bfa4ff079753322428234becdb4` |
| [SHA256SUMS.txt](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.3/SHA256SUMS.txt) | 269 | `3c90c2e53640e0eb0c255e88999efbd5b053e951fe11b89e5dc3e1a9e480865e` |
| [RELEASE_NOTES.md](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.3/RELEASE_NOTES.md) | 1,277 | `9b7a116f757bbb45ef4a88888018ba433445c862e08b1f1026ea772a2b85eb1d` |

### v1.1.3 checks

| Check | Result | Details |
|---|---|---|
| `npm run lint` | PASS | Local and Windows release workflow. |
| `npm run build` | PASS | Local and Windows release workflow; existing non-fatal Vite chunk-size warning remains. |
| Regression suite | PASS | All 18 engine, multiplayer, reconnect/privacy, bot, and stress scripts passed locally and in the Windows workflow. |
| Dependency audits | PASS | Production, Windows release tooling, and packaged Electron dependency audits passed in the workflow. |
| Electron package build | PASS | Local and Windows workflow builds completed from the tagged source. |
| EXE/ZIP icon inspection | PASS | Extracted published EXE icons match the approved art; packaged BrowserWindow PNG hash matches the official PNG. |
| Favicon | PASS | Production preview referenced `/lanverse-icon.png`; it returned HTTP 200 as a 1,614,541-byte PNG. |
| Release assets/checksums | PASS | All four files downloaded; manifest hashes and GitHub asset sizes match. SHA-256 of the manifest itself: `3c90c2e53640e0eb0c255e88999efbd5b053e951fe11b89e5dc3e1a9e480865e`. |
| Local installer finalization | PARTIAL | Local IExpress returned exit code 1. GitHub's Windows workflow successfully finalized and published the installer; a disposable `rcedit` check confirmed icon embedding. |
| Packaged app window/health | NOT VERIFIED | A Computer Use launch attempt produced no accessible LANVERSE window and the local health endpoint did not respond. No claim is made that the v1.1.3 window/taskbar appearance or runtime startup was manually verified. |

### Outstanding manual checks

NOT TESTED: in-use Windows title bar/taskbar visual check, clean-machine application launch and installer acceptance, physical LAN/multiplayer, Windows SmartScreen, and accessibility/keyboard checks. Tauri runtime/installers remain excluded. Desktop and Start Menu shortcuts are not created by this installer.

## Historical v1.1.2 publication record

### Historical final status

**PUBLISHED SUCCESSFULLY**

LANVERSE v1.1.2 is published as a GitHub Release with four downloadable Electron assets. The release was built from the exact source commit referenced by its annotated tag. The v1.0.0, v1.1.0, and v1.1.1 tags were not moved or overwritten; v1.1.1 remains an unpublished tag because its first tag workflow encountered a nondeterministic test failure.

## Repository, source, and tags

- Repository: https://github.com/Vachan-Kariappa/LANVERSE
- Updated branch: `main`
- Previously published release: v1.1.0
- New release: v1.1.2
- v1.1.2 source commit: `9f913ac7992ca4aa7de19bd948688951a7c196ed` (`Release LANVERSE 1.1.2`)
- Annotated `v1.1.2` tag object: `e9013f970af4707ed4b72c2b651884a8a505cb74`
- Tag target: `9f913ac7992ca4aa7de19bd948688951a7c196ed`
- GitHub Release: https://github.com/Vachan-Kariappa/LANVERSE/releases/tag/v1.1.2
- Successful Windows tag workflow: https://github.com/Vachan-Kariappa/LANVERSE/actions/runs/46867657723 (run 9)
- Successful non-publishing Windows preflight: https://github.com/Vachan-Kariappa/LANVERSE/actions/runs/46866726441 (run 8)
- This final publication report is a post-release documentation update on `main`; the immutable v1.1.2 tag remains on the exact source commit used for the build.

The existing v1.0.0 tag/release and v1.1.0 tag/release remain unchanged. v1.0.0 still points to `67f0d49a447e4f3c5e53f4ea979e8b41ef9a76e1` (release ID `416304517`, two assets). The annotated v1.1.0 tag object remains `9493f88ff0378903ee7a56831e343b9d4d6204f9`, pointing to `fdbbadfaf5c57fdb22362d2e34d423474a850186` (release ID `466089553`, four assets). The immutable v1.1.1 tag object `12cf35380669b04836ebf1a717b5ae3bd700d664` still points to `7a970fb386cf91e916308b4f8cd344a4fe20bec4`; it has no GitHub Release. Its failed tag workflow was corrected by a deterministic test fix included in v1.1.2.

The earlier v1.1.0 publication report records that its successful assets were built from follow-up branch commit `3439bea388101d64e225932d9fc05fde694d610f`, while its immutable v1.1.0 tag targets `fdbbadfaf5c57fdb22362d2e34d423474a850186`. This historical provenance difference remains unchanged. The v1.1.2 workflow explicitly validated that its source commit matched its tag and event commit.

## Requested UI cleanup and feature origin

- Removed the Home page Practice vs AI instant-match entry and its associated handler/imports.
- Removed the Home page Windows ZIP download option and the About dialog's Windows ZIP/EXE download controls; retained About overview, LAN instructions, credits, and close navigation.
- Removed unused static `/downloads` packaging copies. Versioned release ZIP/installer packaging and GitHub release assets/workflow remain configured.
- Retained the Lobby AI bot slot-filling control and multiplayer functionality.
- Source and built frontend searches found no Practice vs AI UI entry, `/downloads/` links, or Windows download controls.
- Git history (`git log -S` and blame) shows the Practice vs AI Home shortcut was introduced in commit `fdbbadfaf5c57fdb22362d2e34d423474a850186`, “Release LANVERSE 1.1.0”, dated 2026-12-02 14:52:41 +05:30. It directly hosted a Connect 4 match and added a bot; no dedicated route or component existed. The Lobby bot functionality is separate and remains.

## Modified files

- UI: `src/App.tsx`, `src/components/AboutModal.tsx`, `src/components/LobbyView.tsx`
- Packaging/workflow: `scripts/package-zip.py`, `scripts/build-desktop.mjs`, `.github/workflows/release-windows.yml`
- Version metadata: `package.json`, `package-lock.json`, `scripts/release-tooling/package.json`, `scripts/release-tooling/package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`, `src-tauri/tauri.conf.json`
- Documentation: `README.md`, `BUILD-WINDOWS.md`, `CHANGELOG.md`, `RELEASE_NOTES.md`, `GITHUB_PUBLICATION_REPORT.md`
- Regression reliability: `scripts/test-all-games.ts` injects deterministic RNG for the Flip Seven initial-deal assertion. This changes test setup only; production randomness and game logic are unchanged.

## Published assets and SHA-256 verification

Each asset's download URL returned HTTP 200 with the expected byte count. GitHub's SHA-256 asset digests match the downloaded `SHA256SUMS.txt` entries for the executable, ZIP, and release notes. The manifest and release notes were also downloaded and their hashes matched GitHub's asset digests.

| Asset | Size (bytes) | SHA-256 |
|---|---:|---|
| [LANVERSE-1.1.2-x64.exe](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.2/LANVERSE-1.1.2-x64.exe) | 115,343,360 | `e89ea3edbf784a7371f4bac4fdbabd6fa3f207225008514959976f6df88de9b1` |
| [LANVERSE-1.1.2-Windows-x64.zip](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.2/LANVERSE-1.1.2-Windows-x64.zip) | 115,539,566 | `4939cd42d49095a59905c34f2619196cb361aa0eadc41d3b350d637df711b287` |
| [SHA256SUMS.txt](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.2/SHA256SUMS.txt) | 269 | `83e2e29d980a7a2ed734f23be91ecb3d430899282405639d6d6b99824e16b96e` |
| [RELEASE_NOTES.md](https://github.com/Vachan-Kariappa/LANVERSE/releases/download/v1.1.2/RELEASE_NOTES.md) | 1,405 | `adce0ebdc8c809d5dc68f7681811c63dde1c1d04f7c1e2d7fc7ba8b0bb108f7d` |

No Tauri installers, MSI, or separate setup EXE were published.

## Build and test results

| Check | Result | Details |
|---|---|---|
| Dependency installation | PASS | Root and release-tooling `npm ci` completed; install and dependency audits reported zero vulnerabilities. |
| `npm run lint` | PASS | Local validation and v1.1.2 preflight/tag workflows passed. |
| `npm run build` | PASS | Local validation and v1.1.2 preflight/tag workflows passed. Vite emitted the existing non-fatal >500 kB chunk warning. |
| Regression suites | PASS | All 18 engine, WebSocket, private-state, reconnect, bot, player-capacity, and stress scripts passed locally and in both v1.1.2 Windows workflows. After the test fix, `npm run test:games` also passed five consecutive runs. |
| Flip Seven regression fix | PASS | The failed v1.1.1 tag run exposed a random opening action card invalidating a test assumption. The all-games test now injects a deterministic shuffle; the engine's secure production randomness and multiplayer behavior were not changed. |
| Dependency audits | PASS | Production dependencies, Windows release tooling, and packaged Electron dependencies passed in the v1.1.2 Windows workflow. |
| Windows CI preflight | PASS | Run 8 built the Electron package, finalized the installer and checksums, and uploaded a non-public workflow artifact. Release publication was correctly skipped on the preflight branch. |
| Tag-triggered release workflow | PASS | Run 9 verified tag/source identity, ran lint/build/all regression tests/audits, built and audited the Electron package, assembled checksums, and published the four release assets. |
| Local Windows package | PARTIAL | `npm run build:windows` created the v1.1.2 Electron application and ZIP. Local `npm run finalize:release` failed in IExpress; GitHub's Windows runner successfully finalized the release installer and checksum manifest. |
| Packaged Electron smoke test | PASS | The local v1.1.2 package started the embedded server; `/api/health` returned version 1.1.2, `/api/network-info` reported port 3133 and LAN IP 192.168.1.40, and the health endpoint stopped responding after the app exited. |
| UI verification | PASS | Home/About browser checks confirmed the unwanted controls and shortcut are gone and remaining About information is present. Built `dist` search found no unwanted UI strings/links. |
| Release downloads/checksums | PASS | All four assets were fully fetched through their release URLs with HTTP 200 and matching sizes; GitHub asset digests matched the checksum manifest. |
| Tauri | EXCLUDED | Tauri still does not start/connect to the LANVERSE server. No Tauri installers are included. |

## Outstanding manual checks

NOT TESTED: physical multi-device LAN host/join, a full live multiplayer match between devices, clean-machine installer acceptance, Windows SmartScreen, accessibility/keyboard checks, and visual acceptance of every game screen. Local host network information and single-machine Electron health were tested; they do not prove physical LAN connectivity.
