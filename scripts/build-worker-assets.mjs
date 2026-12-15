import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { alignWorkerSeo } from './align-worker-seo.mjs';
import { posthogConfigScript } from '../src/posthog-config.mjs';

const output = new URL('../dist/site/', import.meta.url);
const root = new URL('../', import.meta.url);
const publicDirectories = new Set([
  'academy', 'assets', 'b2b', 'company-profile', 'founder', 'gulf', 'search', 'support', 'wellness',
]);
const publicFiles = /^(?:_redirects|[a-z-]+\.html|robots\.txt|sitemap(?:-community)?\.xml)$/;

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.isDirectory() ? !publicDirectories.has(entry.name) : !publicFiles.test(entry.name)) continue;
  await cp(new URL(entry.name, root), new URL(entry.name, output), {
    recursive: true,
    filter: source => !/\/\.(env|git)(?:[./]|$)/.test(source),
  });
}

await alignWorkerSeo(output);

// Generate home-screen icons from the approved corporate favicon, not a generic logo.
const { default: sharp } = await import('sharp');
const sourceIcon = new URL('assets/tgpu-legacy-favicon.png', root);
for (const size of [32, 180, 192, 512]) {
  await sharp(await import('node:fs/promises').then(fs => fs.readFile(sourceIcon)))
    .resize(size, size, { fit: 'contain', background: '#064f33' })
    .png().toFile(new URL('assets/corporate/home-icon-' + size + '.png', output).pathname);
}
await writeFile(new URL('manifest.webmanifest', output), JSON.stringify({
  id: '/', name: 'TGPU Legacy', short_name: 'TGPU Legacy',
  start_url: '/', scope: '/', display: 'standalone',
  background_color: '#064f33', theme_color: '#064f33',
  icons: [192, 512].map(size => ({
    src: '/assets/corporate/home-icon-' + size + '.png',
    sizes: size + 'x' + size, type: 'image/png', purpose: 'any'
  }))
}, null, 2));
for (const page of ['index.html', 'ms.html', 'ar.html']) {
  const { readFile } = await import('node:fs/promises');
  const file = new URL(page, output);
  const html = await readFile(file, 'utf8');
  const branding = [
    '<link rel="icon" type="image/png" sizes="32x32" href="/assets/corporate/home-icon-32.png">',
    '<link rel="icon" type="image/png" sizes="192x192" href="/assets/corporate/home-icon-192.png">',
    '<link rel="apple-touch-icon" sizes="180x180" href="/assets/corporate/home-icon-180.png">',
    '<link rel="manifest" href="/manifest.webmanifest">',
    '<meta name="apple-mobile-web-app-title" content="TGPU Legacy">'
  ].join('\n');
  const updated = html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head =>
    head.replace(/<link\b[^>]*\brel=["'](?:icon|apple-touch-icon|manifest)["'][^>]*>/gi, '')
      .replace('</head>', branding + '\n</head>'));
  if (updated === html) throw new Error('Missing homepage branding: ' + page);
  await writeFile(file, updated);
}
// Assert the existing homepage social image is valid before publishing.
const preview = await sharp(await import('node:fs/promises').then(fs =>
  fs.readFile(new URL('assets/corporate/tgpu-legacy-homepage-v1.jpg', output)))).metadata();
if (preview.format !== 'jpeg' || preview.width !== 1200 || preview.height !== 630) {
  throw new Error('Unexpected homepage social preview dimensions or format');
}


const isPreview = process.env.WORKERS_CI === '1' && process.env.WORKERS_CI_BRANCH !== 'main';
await writeFile(new URL('posthog-config.js', output), posthogConfigScript(isPreview ? {} : process.env));
