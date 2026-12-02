# GitHub Publication Report

Report date: 2026-12-02

## Final status

**SOURCE PUSHED — RELEASE PENDING**

The immutable v1.1.1 tag remains preserved but has no GitHub Release because its workflow failed in the all-games regression script. That failure exposed a nondeterministic Flip Seven test assumption; a deterministic test-only fix is now on `main`. With user authorization, v1.1.2 is being prepared from the updated source. Its preflight and tag-triggered release are not complete yet.

## Repository, source, and tags

- Repository: https://github.com/Vachan-Kariappa/LANVERSE
- Branch updated: `main`
- v1.1.1 tagged source commit: `7a970fb386cf91e916308b4f8cd344a4fe20bec4` (`Release LANVERSE 1.1.1`)
- Annotated `v1.1.1` tag object: `12cf35380669b04836ebf1a717b5ae3bd700d664`
- Tag commit: `7a970fb386cf91e916308b4f8cd344a4fe20bec4`
- Preflight workflow: https://github.com/Vachan-Kariappa/LANVERSE/actions/runs/46859684066 (run 6, success; no release publication)
- Tag workflow: https://github.com/Vachan-Kariappa/LANVERSE/actions/runs/46860504333 (run 7, failure)
- v1.1.1 GitHub Release: none (GitHub API returned 404); no assets are publicly attached.
- New release requested: v1.1.2 (authorized); source commit, tag, workflow, and assets are pending.

The existing v1.0.0 tag/release and v1.1.0 tag/release remain present and unchanged. v1.0.0 still points to `67f0d49a447e4f3c5e53f4ea979e8b41ef9a76e1`. The annotated v1.1.0 tag object remains `9493f88ff0378903ee7a56831e343b9d4d6204f9`, pointing to `fdbbadfaf5c57fdb22362d2e34d423474a850186`. Its four published assets remain unchanged.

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
- Follow-up reliability fix: `scripts/test-all-games.ts` uses an injected deterministic Flip Seven shuffle for its initial-deal assertion. This test-only fix was made after the immutable v1.1.1 tag and does not alter game logic.

## Build and test results

| Check | Result | Details |
|---|---|---|
| Dependency installation | PASS | Root and release-tooling `npm ci` completed; install audits reported zero vulnerabilities. |
| `npm run lint` | PASS | Local and tag-workflow lint/type-check passed. |
| `npm run build` | PASS | Local and tag-workflow production builds passed. Vite emitted the existing non-fatal >500 kB chunk warning. |
| All-games regression | FAIL on tag run; PASS after fix locally | Tag run failed at `test-all-games.ts` because its unseeded opening draw sometimes dealt an action card, invalidating the assumption that exactly two cards were consumed. The regression test now injects a deterministic shuffle. `npm run test:games` passed five consecutive times after the fix. |
| Full 18-script regression suite | PASS locally after test fix; FAIL on tagged workflow attempt | All 18 scripts passed locally after the deterministic test fix. The tag workflow run stopped at the first all-games script; later suites, audits, packaging, and publication were skipped. |
| Windows CI preflight | PASS for v1.1.1 source | Run 6 passed lint, production build, all 18 scripts, dependency audits, Electron packaging, packaged dependency audit, and asset/checksum assembly. It uploaded a non-public CI artifact `LANVERSE-1.1.1-Windows-x64` (230,550,770 bytes); release publication was correctly skipped on the preflight branch. |
| Tag-triggered release workflow | FAIL | Run 7 validated the tag/source commit and passed lint/build, then failed the nondeterministic all-games initial-deal assertion. It did not build release files or publish a release. |
| v1.1.2 local validation | PASS | Root and release-tooling installs, version metadata checks, `npm run lint`, `npm run build`, all 18 regression scripts, and dependency audits passed. The all-games suite also passed five consecutive runs after the deterministic test fix. |
| Local Windows package | PARTIAL | v1.1.2 `npm run build:windows` created the Electron app and ZIP. Local `npm run finalize:release` failed in IExpress; hosted Windows CI preflight successfully finalized the v1.1.1 installer and checksums. The v1.1.2 CI preflight remains pending. |
| Packaged Electron smoke test | PASS | The v1.1.2 local packaged Electron launched the embedded server; `/api/health` returned version 1.1.2, `/api/network-info` reported port 3133 and LAN IP 192.168.1.40, and the health endpoint stopped responding after the app exited. |
| UI verification | PASS | Home/About browser checks confirmed the unwanted controls and shortcut are gone and remaining About information is present. Built `dist` search found no unwanted UI strings/links. |
| Public assets/checksums | PENDING | No v1.1.2 GitHub Release assets exist yet; no public download or release checksum verification is claimed. |
| Tauri | EXCLUDED | Tauri still does not start/connect to the LANVERSE server. No Tauri installers are included. |

## Outstanding manual checks

NOT TESTED: physical multi-device LAN host/join, a full live multiplayer match between devices, clean-machine installer acceptance, Windows SmartScreen, accessibility/keyboard checks, and visual acceptance of every game screen. Local host network information and single-machine Electron health were tested; they do not prove physical LAN connectivity.

## Remaining action

Do not move or overwrite `v1.1.1`. The authorized v1.1.2 release still requires a successful Windows preflight, an annotated tag at the exact preflighted commit, and a successful tag workflow that uploads and verifies the four public assets. Until then, neither v1.1.1 nor v1.1.2 has a GitHub Release.
