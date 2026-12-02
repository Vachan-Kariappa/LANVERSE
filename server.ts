import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { getServerNetworkInfo } from './server/network';
import { RoomManager } from './server/roomManager';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '3000', 10);
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 256 * 1024 });

  const roomManager = new RoomManager(PORT);
  wss.on('connection', (ws) => {
    roomManager.handleConnection(ws);
  });

  app.use(express.json());

  // API Route: Local network discovery information
  app.get('/api/network-info', (_req, res) => {
    const info = getServerNetworkInfo(PORT);
    res.json(info);
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'LANVERSE',
      version: process.env.LANVERSE_VERSION || process.env.npm_package_version || 'development'
    });
  });

  // Mount Vite in dev mode, or static dist in production
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const candidates = [
      path.resolve(__dirname, 'dist'),
      path.resolve(__dirname, '../dist'),
      path.resolve(process.cwd(), 'dist'),
      path.resolve(process.cwd(), 'resources/app/dist'),
      path.resolve(process.cwd(), 'resources/dist')
    ];
    const distPath = candidates.find(dir => fs.existsSync(dir) && fs.existsSync(path.join(dir, 'index.html'))) || candidates[0];
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    const netInfo = getServerNetworkInfo(PORT);
    console.log(`\n==============================================`);
    console.log(`🚀 LANVERSE Server Listening on port ${PORT}`);
    console.log(`📡 Localhost:     http://localhost:${PORT}`);
    console.log(`🌐 LAN Address:   http://${netInfo.primaryIp}:${PORT}`);
    console.log(`🔌 WebSocket:     ws://${netInfo.primaryIp}:${PORT}/ws`);
    console.log(`==============================================\n`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start LANVERSE server:', err);
  process.exit(1);
});
