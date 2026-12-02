# LANVERSE v1.1.3

This patch corrects application branding discovered during an audit of the actual Windows package.

## Changes

- Uses the approved cat-and-synthwave LANVERSE icon in the Electron window and taskbar.
- Embeds the multi-resolution LANVERSE ICO in the packaged Windows application and self-extracting installer.
- Replaces the Tauri placeholder icons and adds the LANVERSE icon as the website favicon.
- The installer continues to extract and launch the app; it does not create Desktop or Start Menu shortcuts.

No game or multiplayer behavior changed. Tauri installers remain excluded because the packaged Tauri runtime has not been verified to start the LANVERSE server.

## Verification

This release is built from the exact source commit referenced by the `v1.1.3` tag. The release workflow runs lint/type checks, the production build, all configured regression tests, dependency audits, Electron packaging, and SHA-256 generation. Physical LAN, clean-machine installer, SmartScreen, accessibility, and in-use Windows taskbar checks remain manual and are not represented as passed.

## Windows assets

- `LANVERSE-1.1.3-x64.exe` (per-user installer)
- `LANVERSE-1.1.3-Windows-x64.zip` (portable application bundle)
- `SHA256SUMS.txt`
