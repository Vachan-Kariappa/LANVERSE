import { rmSync } from 'node:fs';
for (const path of ['dist', 'dist-server', 'release', 'dist-desktop', 'desktop-build']) {
  rmSync(path, { recursive: true, force: true });
}
console.log('Removed generated build output.');
