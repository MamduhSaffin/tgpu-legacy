import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { posthogConfigScript } from './src/posthog-config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use((req, res, next) => {
  const reqPath = req.path.toLowerCase();
  const blockedPrefixes = ['/.git', '/.github', '/node_modules', '/scripts', '/src', '/docs', '/tests', '/public', '/dist'];
  const blockedFiles = [
    '/server.js',
    '/package.json',
    '/package-lock.json',
    '/metadata.json',
    '/.env',
    '/.env.example',
    '/cname',
    '/readme.md',
    '/agents.md',
    '/bun.lock',
  ];

  if (
    blockedPrefixes.some((p) => reqPath === p || reqPath.startsWith(`${p}/`)) ||
    blockedFiles.includes(reqPath) ||
    reqPath.endsWith('.cjs') ||
    reqPath.endsWith('.mjs')
  ) {
    return res.status(404).send('Not found');
  }

  next();
});

app.get('/posthog-config.js', (req, res) => {
  res.set('Cache-Control', 'no-store')
    .set('X-Content-Type-Options', 'nosniff')
    .type('application/javascript')
    .send(posthogConfigScript(process.env));
});

app.use(
  express.static(__dirname, {
    dotfiles: 'ignore',
    index: ['index.html'],
    extensions: ['html'],
  })
);

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
