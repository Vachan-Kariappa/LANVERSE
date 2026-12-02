import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building LANVERSE Desktop Bundle for Windows (x64)...');

const projectPackage = JSON.parse(fs.readFileSync('package.json', 'utf8'));

// 1. Build frontend & backend
console.log('📦 1/4 Compiling Web & Server assets...');
execSync('npm run build', { stdio: 'inherit' });
fs.rmSync(path.join('dist', 'downloads'), { recursive: true, force: true });

// 2. Prepare desktop-build folder
console.log('⚡ 2/4 Preparing Desktop payload...');
if (!fs.existsSync('desktop-build')) {
  fs.mkdirSync('desktop-build', { recursive: true });
}

fs.writeFileSync('desktop-build/package.json', JSON.stringify({
  name: projectPackage.name,
  productName: 'LANVERSE',
  version: projectPackage.version,
  description: 'LANVERSE - Local Multiplayer Gaming Hub',
  main: 'main.cjs',
  type: 'module',
  author: 'LANVERSE Team',
  license: 'MIT',
  dependencies: {
    express: projectPackage.dependencies.express,
    ws: projectPackage.dependencies.ws
  }
}, null, 2));
if (!fs.existsSync(path.join('desktop', 'main.cjs'))) {
  throw new Error('Tracked Electron entrypoint is missing at desktop/main.cjs.');
}
fs.copyFileSync(path.join('desktop', 'main.cjs'), 'desktop-build/main.cjs');
fs.copyFileSync('src-tauri/icons/icon.png', 'desktop-build/icon.png');

// Copy dist and dist-server into desktop-build
fs.rmSync('desktop-build/dist', { recursive: true, force: true });
fs.rmSync('desktop-build/dist-server', { recursive: true, force: true });
fs.cpSync('dist', 'desktop-build/dist', { recursive: true });
fs.cpSync('dist-server', 'desktop-build/dist-server', { recursive: true });

console.log('📦 Installing Desktop runtime dependencies...');
execSync('npm.cmd install --omit=dev --ignore-scripts', { cwd: path.resolve('desktop-build'), stdio: 'inherit' });

// 3. Run Electron Packager
console.log('🔨 3/4 Running Electron Packager for win32-x64...');
fs.rmSync(path.join('dist-desktop', 'LANVERSE-win32-x64'), { recursive: true, force: true });
execSync(
  'npx.cmd --yes @electron/packager@18.3.6 desktop-build LANVERSE --platform=win32 --arch=x64 --electron-version=31.6.0 --out=dist-desktop --overwrite',
  { stdio: 'inherit' }
);

// 4. Archive into deployable zip
console.log('📦 4/4 Creating deployable ZIP archive & downloadables...');
execSync('python scripts/package-zip.py', { stdio: 'inherit' });

console.log('\n🎉 LANVERSE Windows Executable Build Complete!');
console.log('📁 Executable: dist-desktop/LANVERSE-win32-x64/LANVERSE.exe');
console.log('📦 ZIP Bundle:  dist-desktop/LANVERSE-Windows-x64.zip');
console.log('🌐 Web Route:   public/downloads/LANVERSE-Windows-x64.zip & LANVERSE.exe');
