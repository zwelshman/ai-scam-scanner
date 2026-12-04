import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ScamService } from './scamService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp(service = new ScamService()) {
  const app = express();

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  app.get('/api/scams', async (_req, res) => {
    try {
      const payload = await service.getScams();
      res.setHeader('Cache-Control', 'public, max-age=60');
      res.json(payload);
    } catch (err) {
      console.error('[GET /api/scams] Unexpected error:', err);
      res.status(500).json({ error: 'Unable to load scam alerts right now.' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, '..', 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const port = Number(process.env.API_PORT || process.env.PORT || 5000);
  const host = '0.0.0.0';
  const app = createApp();

  app.listen(port, host, () => {
    console.log(`Scam Watch AI server listening on http://${host}:${port}`);
  });
}
