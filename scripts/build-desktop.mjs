import { spawnSync } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
function run(args) {
  const result = spawnSync(npm, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log('Building LANVERSE frontend and server...');
run(['run', 'build']);
console.log('Packaging Windows installer and portable ZIP with Electron Builder...');
run(['exec', '--', 'electron-builder', '--win', 'nsis', 'zip', '--x64']);
console.log('Build output: release/');
