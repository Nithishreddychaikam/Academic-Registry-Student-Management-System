import 'dotenv/config';
import express from 'express';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { registerBackend } from './backend/app.ts';

const PORT = Number.parseInt(process.env.PORT ?? '3000', 10) || 3000;
const HOST = '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function openBrowser(url: string): void {
  const platform = process.platform;
  let command: string;
  let args: string[];

  if (platform === 'darwin') {
    command = 'open';
    args = [url];
  } else if (platform === 'win32') {
    command = 'cmd';
    args = ['/c', 'start', '', url];
  } else {
    command = 'xdg-open';
    args = [url];
  }

  try {
    const child = spawn(command, args, { detached: true, stdio: 'ignore' });
    child.on('error', () => {
      // Ignore if running in a headless environment without a browser launcher
    });
    child.unref();
  } catch {
    // Ignore browser launch errors in headless environments
  }
}

async function startServer(): Promise<void> {
  const app = express();

  // Register backend REST API routes and initialize SQLite database
  registerBackend(app);

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Production build not found. Run "npm run build" first.');
      }
    });
  }

  app.listen(PORT, HOST, () => {
    const localUrl = `http://localhost:${PORT}`;
    console.log(`Student Management System running at ${localUrl}`);

    if (process.argv.includes('--open')) {
      openBrowser(localUrl);
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
