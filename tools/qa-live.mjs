import { HSTS_MAX_AGE, isProtectedStatus } from './security-policy.mjs';
/** Smoke test do site publicado; não altera o ambiente remoto. */
const base = (process.argv[2] || process.env.SITE_BASE || '').replace(/\/$/, '');
if (!base) throw new Error('Informe SITE_BASE ou passe a URL como argumento.');

const failures = [];
const fail = (message) => { failures.push(message); console.error(`  x ${message}`); };
const get = (path, options = {}) => fetch(`${base}${path}`, { redirect: 'manual', ...options });

const sitemapResponse = await get('/sitemap.xml');
if (sitemapResponse.status !== 200) fail(`/sitemap.xml → ${sitemapResponse.status}`);
const sitemap = await sitemapResponse.text();
const locations = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

for (const location of locations) {
  const path = new URL(location).pathname;
  const response = await get(path);
  if (response.status !== 200) { fail(`${path} → ${response.status}`); continue; }
  const html = await response.text();
  if (/\bnoindex\b/i.test(response.headers.get('x-robots-tag') || '')) fail(`${path}: domínio oficial com noindex`);
  if (!html.includes(`<link rel="canonical" href="${location}"`)) fail(`${path}: canonical divergente`);
}

const notFound = await get('/qa-pagina-inexistente/');
if (notFound.status !== 404) fail(`404 → ${notFound.status}`);
const expectedHeaders = {
  'content-security-policy': /frame-ancestors 'none'/,
  'strict-transport-security': new RegExp('^max-age=' + HSTS_MAX_AGE + '$'),
  'x-content-type-options': /^nosniff$/,
  'x-frame-options': /^DENY$/,
  'referrer-policy': /^strict-origin-when-cross-origin$/,
  'permissions-policy': /camera=\(\)/,
  'cross-origin-opener-policy': /^same-origin$/,
  'cross-origin-resource-policy': /^same-origin$/,
  'x-permitted-cross-domain-policies': /^none$/,
};
for (const path of ['/', '/contato/', '/assets/fonts/plex-sans.woff2', '/qa-pagina-inexistente/']) {
  const response = await get(path);
  for (const [header, pattern] of Object.entries(expectedHeaders)) {
    const value = response.headers.get(header);
    // Header repetido chega unido por ", ". Isso indica regra duplicada.
    if (!value) fail(`${path}: header ausente: ${header}`);
    else if (!pattern.test(value)) fail(`${path}: ${header} inesperado: ${value}`);
  }
  if (/unsafe-eval|unsafe-inline/.test(response.headers.get('content-security-policy') || '')) fail(`${path}: CSP fraca`);
}

for (const path of ['/_headers', '/_redirects', '/.assetsignore', '/.env', '/.dev.vars', '/package.json', '/wrangler.jsonc', '/.git/config', '/README.md', '/assets/js/main.js.map']) {
  const response = await get(path);
  if (!isProtectedStatus(path, response.status)) fail(`${path} deveria estar protegido e respondeu ${response.status}`);
}

const legacy = await get('/tabela-de-precos/');
if (legacy.status !== 301 || !legacy.headers.get('location')?.endsWith('/contato/')) {
  fail(`/tabela-de-precos/ → ${legacy.status} ${legacy.headers.get('location') || ''}`);
}
const oldPdf = await get('/assets/docs/tabela-precos-2026.pdf');
if (oldPdf.status === 200) fail('PDF antigo ainda responde 200');

// Opcional: depois de publicar, confira que o endereço alternativo não compete na busca.
if (process.env.CHECK_WORKERS_ALIAS === '1') {
  const techOrigin = 'https://laboratorio-araujo.gandratecnologia.workers.dev';
  for (const path of ['/', '/servicos/?check=canonical']) {
    const response = await fetch(`${techOrigin}${path}`, { redirect: 'manual' });
    const noindex = /\bnoindex\b/i.test(response.headers.get('x-robots-tag') || '');
    const location = response.headers.get('location');
    if ([301, 308].includes(response.status) && location === `${base}${path}`) continue;
    if (response.status === 200 && noindex) {
      const html = await response.text();
      const canonical = new URL(path, base);
      canonical.search = '';
      if (html.includes(`<link rel="canonical" href="${canonical.href}"`)) continue;
    }
    fail(`alias ${path}: esperado redirecionamento para o domínio oficial ou noindex com canonical oficial`);
  }
}

console.log(`\n${failures.length} falha(s); ${locations.length} URLs verificadas`);
process.exit(failures.length ? 1 : 0);
