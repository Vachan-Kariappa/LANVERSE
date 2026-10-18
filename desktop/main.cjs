const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const http = require('http');
const { pathToFileURL } = require('url');

let mainWindow = null;
let serverModulePromise = null;
const DEFAULT_PORT = Number.parseInt(process.env.PORT || '3000', 10);
let activePort = DEFAULT_PORT;

function checkPortAvailable(port) {
  return new Promise((resolve) => {
    const server = http.createServer();
    server.once('error', () => resolve(false));
    server.once('listening', () => server.close(() => resolve(true)));
    server.listen(port, '0.0.0.0');
  });
}

async function findAvailablePort(startPort) {
  for (let port = startPort; port < startPort + 50; port += 1) {
    if (await checkPortAvailable(port)) return port;
  }
  throw new Error(`No available LANVERSE port found between ${startPort} and ${startPort + 49}.`);
}

function waitForHealth(port, timeoutMs = 15000) {
  const startedAt = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(`http://127.0.0.1:${port}/api/health`, (response) => {
        response.resume();
        if (response.statusCode === 200) return resolve();
        retry();
      });
      request.setTimeout(1000, () => request.destroy());
      request.on('error', retry);
    };
    const retry = () => {
      if (Date.now() - startedAt >= timeoutMs) {
        reject(new Error(`LANVERSE server did not become ready on port ${port}.`));
      } else {
        setTimeout(check, 250);
      }
    };
    check();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 900,
    minWidth: 980,
    minHeight: 640,
    title: 'LANVERSE — Your Network. Your Universe.',
    backgroundColor: '#110c22',
    icon: path.join(__dirname, '..', 'assets', 'lanverse-icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') shell.openExternal(url);
    } catch (_) {}
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(`http://127.0.0.1:${activePort}/`) && !url.startsWith(`http://localhost:${activePort}/`)) {
      event.preventDefault();
    }
  });

  mainWindow.loadURL(`http://127.0.0.1:${activePort}`);
  mainWindow.on('closed', () => { mainWindow = null; });
}

app.whenReady().then(async () => {
  try {
    activePort = await findAvailablePort(DEFAULT_PORT);
    process.env.PORT = String(activePort);
    process.env.NODE_ENV = 'production';

    // server.js is bundled as ESM. The app package is type=module, while this Electron entry is .cjs.
    const serverPath = path.join(app.getAppPath(), 'dist-server', 'server.js');
    serverModulePromise = import(pathToFileURL(serverPath).href);
    await serverModulePromise;
    await waitForHealth(activePort);
    createWindow();
  } catch (error) {
    console.error('LANVERSE startup failed:', error);
    await dialog.showMessageBox({
      type: 'error',
      title: 'LANVERSE could not start',
      message: 'LANVERSE could not start its local multiplayer server.',
      detail: `${error && error.message ? error.message : String(error)}\n\nTry restarting the app. If the problem persists, check whether Windows Firewall or another program is blocking the selected port.`,
      buttons: ['Close']
    });
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
