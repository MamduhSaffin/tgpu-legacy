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

const isPreview = process.env.WORKERS_CI === '1' && process.env.WORKERS_CI_BRANCH !== 'main';
await writeFile(new URL('posthog-config.js', output), posthogConfigScript(isPreview ? {} : process.env));
