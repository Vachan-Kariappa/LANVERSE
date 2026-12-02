import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { rcedit } from './release-tooling/node_modules/rcedit/lib/index.js';

const rootPackage = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const version = rootPackage.version;
const releaseDirectory = path.join('release', `LANVERSE-${version}-Windows-x64`);
const installerName = `LANVERSE-${version}-x64.exe`;
const installerPath = path.join(releaseDirectory, installerName);
const releaseAssets = [
  installerName,
  `LANVERSE-${version}-Windows-x64.zip`,
  'RELEASE_NOTES.md'
];

async function hashFile(filePath) {
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(filePath)) {
    hash.update(chunk);
  }
  return hash.digest('hex');
}

execFileSync('powershell.exe', [
  '-NoProfile',
  '-ExecutionPolicy',
  'Bypass',
  '-File',
  path.join('scripts', 'build-electron-installer.ps1'),
  '-ZipPath',
  path.join(releaseDirectory, `LANVERSE-${version}-Windows-x64.zip`),
  '-OutputPath',
  installerPath,
  '-Version',
  version
], { stdio: 'inherit' });
await rcedit(installerPath, {
  icon: path.resolve('assets/lanverse-icon.ico'),
  'file-version': version,
  'product-version': version,
  'version-string': {
    CompanyName: 'LANVERSE',
    FileDescription: `LANVERSE v${version} per-user installer`,
    FileVersion: version,
    OriginalFilename: installerName,
    ProductName: 'LANVERSE',
    ProductVersion: version
  }
});

for (const asset of releaseAssets) {
  if (!fs.existsSync(path.join(releaseDirectory, asset))) {
    throw new Error(`Release asset is missing: ${path.join(releaseDirectory, asset)}`);
  }
}

const manifest = (await Promise.all(releaseAssets.map(async asset => {
  const digest = await hashFile(path.join(releaseDirectory, asset));
  return `${digest}  ${asset}`;
}))).join('\n') + '\n';

fs.writeFileSync(path.join(releaseDirectory, 'SHA256SUMS.txt'), manifest, 'ascii');
console.log(`Finalized ${releaseAssets.length} verified v${version} release assets in ${releaseDirectory}`);
