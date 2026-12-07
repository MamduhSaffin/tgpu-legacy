import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const origin = 'https://tgpu.my';
const publishedSitemaps = ['sitemap.xml', 'sitemap-community.xml'];
const attr = (tag, name) => tag.match(new RegExp('\\b' + name + '\\s*=\\s*(["\'])(.*?)\\1', 'i'))?.[2];
const setAttr = (tag, name, value) => tag.replace(new RegExp('(\\b' + name + '\\s*=\\s*)(["\'])(.*?)\\2', 'i'), (_, key, q) => key + q + value + q);
const escapePattern = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function alignWorkerSeo(output) {
  const maps = await Promise.all(publishedSitemaps.map(async name => {
    const file = new URL(name, output);
    return { name, file, text: await readFile(file, 'utf8') };
  }));
  const listed = new Map();
  for (const { text } of maps) {
    for (const [, prior] of text.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const url = new URL(prior);
      if (url.origin !== origin || url.search || url.hash) throw new Error('Unexpected sitemap URL: ' + prior);
      const path = url.pathname;
      const disk = path.endsWith('/') ? path + 'index.html' : path.endsWith('.html') ? path : path + '.html';
      if (!existsSync(new URL('.' + disk, output))) throw new Error('Missing sitemap page: ' + prior);
      const destination = origin + path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
      listed.set(prior, { disk, destination });
    }
  }
  const canonicalUrls = new Set([...listed.values()].map(page => page.destination));
  function normalizedAlternate(prior) {
    const candidate = prior?.replace(/\.html(-(ar|en|ms)\.html|\.html)$/, '$1');
    const normalized = listed.get(candidate)?.destination;
    return normalized && canonicalUrls.has(normalized) ? normalized : prior;
  }
  for (const { file, text } of maps) {
    const aligned = text.replace(/<loc>([^<]+)<\/loc>/g, (tag, prior) => listed.has(prior) ? '<loc>' + listed.get(prior).destination + '</loc>' : tag)
      .replace(/<xhtml:link\b[^>]*>/gi, tag => {
        const href = attr(tag, 'href');
        return href ? setAttr(tag, 'href', normalizedAlternate(href)) : tag;
      });
    await writeFile(file, aligned);
  }
  for (const { disk, destination } of new Map([...listed.values()].map(page => [page.disk, page])).values()) {
    const file = new URL('.' + disk, output);
    const source = await readFile(file, 'utf8');
    let hadCanonical = false;
    const aligned = source.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
      head = head.replace(/<(?:link|meta)\b[^>]*>/gi, tag => {
        if (attr(tag, 'rel')?.toLowerCase() === 'canonical') {
          if (hadCanonical) return '';
          hadCanonical = true;
          return '<link rel="canonical" href="' + destination + '">';
        }
        if (attr(tag, 'rel')?.toLowerCase() === 'alternate' && attr(tag, 'hreflang') && attr(tag, 'href')) {
          return setAttr(tag, 'href', normalizedAlternate(attr(tag, 'href')));
        }
        if (attr(tag, 'property')?.toLowerCase() === 'og:url' && attr(tag, 'content')) {
          return setAttr(tag, 'content', destination);
        }
        return tag;
      });
      return hadCanonical ? head : head.replace(/<\/head>/i, '<link rel="canonical" href="' + destination + '">\n</head>');
    });
    if (!new RegExp(escapePattern('rel="canonical" href="' + destination + '"')).test(aligned)) throw new Error('Missing output canonical: ' + destination);
    if (aligned !== source) await writeFile(file, aligned);
  }
}
