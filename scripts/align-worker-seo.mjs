import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const origin = 'https://tgpu.my';
const publishedSitemaps = ['sitemap.xml', 'sitemap-community.xml'];
const hub = '/academy/learning-hub/';
const localizedPaths = [
  ['/privacy-ms', '/privacy', '/privacy-ar', '/privacy'],
  ['/learn', '/learn-en', '/learn-ar', '/learn'],
  ...['school-scholarship-planner', 'malaysia-cafes-popular-places',
    'interactive-islamic-education-europe', 'interactive-nasyid', 'live-haramain-gulf-info']
    .map(name => [hub + name, hub + name + '-en', hub + name + '-ar',
      hub + name + (name === 'interactive-islamic-education-europe' ? '-en' : '')]),
];
const languageGroups = new Map(localizedPaths.flatMap(paths => {
  const entries = ['ms-MY', 'en', 'ar', 'x-default'].map((lang, i) => [lang, origin + paths[i]]);
  return paths.slice(0, 3).map(path => [origin + path, entries]);
}));
const renderAlternates = (entries, tag, close) => entries
  .map(([lang, href]) => '<' + tag + ' rel="alternate" hreflang="' + lang + '" href="' + href + '"' + close)
  .join('');

const attr = (tag, name) => tag.match(new RegExp('\\b' + name + '\\s*=\\s*(["\'])(.*?)\\1', 'i'))?.[2];
const setAttr = (tag, name, value) => tag.replace(new RegExp('(\\b' + name + '\\s*=\\s*)(["\'])(.*?)\\2', 'i'), (_, key, q) => key + q + value + q);
const escapePattern = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function alignWorkerSeo(output) {
  const maps = await Promise.all(publishedSitemaps.map(async name => {
    const file = new URL(name, output);
    return { name, file, text: await readFile(file, 'utf8') };
  }));
  const listed = new Map();
  const allDestinations = new Set();
  for (const { text } of maps) {
    for (const [, prior] of text.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const url = new URL(prior);
      if (url.origin !== origin || url.search || url.hash) throw new Error('Unexpected sitemap URL: ' + prior);
      const path = url.pathname;
      const disk = path.endsWith('/') ? path + 'index.html' : path.endsWith('.html') ? path : path + '.html';
      if (!existsSync(new URL('.' + disk, output))) throw new Error('Missing sitemap page: ' + prior);
      const destination = origin + path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
      if (allDestinations.has(destination)) throw new Error('Duplicate sitemap canonical: ' + destination);
      allDestinations.add(destination);
      const content = await readFile(new URL('.' + disk, output), 'utf8');
      const head = content.match(/<head\b[^>]*>[\s\S]*?<\/head>/i)?.[0] ?? '';
      const metas = head.match(/<meta\b[^>]*>/gi) ?? [];
      if (!head || metas.some(tag => (
        ['robots', 'googlebot'].includes(attr(tag, 'name')?.toLowerCase())
          && /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(attr(tag, 'content') ?? '')
        ) || attr(tag, 'http-equiv')?.toLowerCase() === 'refresh')) {
        throw new Error('Non-indexable sitemap page: ' + prior);
      }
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
      }).replace(/<url>([\s\S]*?)<\/url>/g, (block, content) => {
        const destination = content.match(/<loc>([^<]+)<\/loc>/)?.[1];
        const group = languageGroups.get(destination);
        if (!group) return block;
        if (group.some(([, href]) => !canonicalUrls.has(href))) throw new Error('Missing locale from sitemap: ' + destination);
        return '<url>' + content.replace(/<xhtml:link\b[^>]*\/>/gi, '') +
          renderAlternates(group, 'xhtml:link', '/>') + '</url>';
      });
    await writeFile(file, aligned);
  }
  for (const { disk, destination } of new Map([...listed.values()].map(page => [page.disk, page])).values()) {
    const file = new URL('.' + disk, output);
    const source = await readFile(file, 'utf8');
    let hadCanonical = false;
    const localeGroup = languageGroups.get(destination);
    const aligned = source.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i, head => {
      head = head.replace(/<(?:link|meta)\b[^>]*>/gi, tag => {
        if (attr(tag, 'rel')?.toLowerCase() === 'canonical') {
          if (hadCanonical) return '';
          hadCanonical = true;
          return '<link rel="canonical" href="' + destination + '">';
        }
        if (attr(tag, 'rel')?.toLowerCase() === 'alternate' && attr(tag, 'hreflang') && attr(tag, 'href')) {
          return localeGroup ? '' : setAttr(tag, 'href', normalizedAlternate(attr(tag, 'href')));
        }
        if (attr(tag, 'property')?.toLowerCase() === 'og:url' && attr(tag, 'content')) {
          return setAttr(tag, 'content', destination);
        }
        return tag;
      });
      const added = (hadCanonical ? '' : '<link rel="canonical" href="' + destination + '">') +
        (localeGroup ? renderAlternates(localeGroup, 'link', '>') : '');
      return added ? head.replace(/<\/head>/i, added + '\n</head>') : head;
    });
    if (!new RegExp(escapePattern('rel="canonical" href="' + destination + '"')).test(aligned)) throw new Error('Missing output canonical: ' + destination);
    if (aligned !== source) await writeFile(file, aligned);
  }
}
