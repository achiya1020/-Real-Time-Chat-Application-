const { spawn } = require('child_process');
const path = require('path');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const serverProc = spawn('node', [path.join(__dirname, '..', 'server', 'index.js')], {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..'),
});

const clientProc = spawn(npmCmd, ['--prefix', 'client', 'run', 'dev'], {
  stdio: 'inherit',
  cwd: path.join(__dirname, '..'),
  shell: isWin,
});

function shutdown() {
  try { serverProc.kill(); } catch {}
  try { clientProc.kill(); } catch {}
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

serverProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`Backend server exited with code ${code}`);
  }
});

clientProc.on('exit', (code) => {
  if (code !== null && code !== 0) {
    console.error(`Frontend dev server exited with code ${code}`);
  }
});
