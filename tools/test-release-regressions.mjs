import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const root = new URL('../', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');
const site = 'https://laboratoriodentalaraujo.com.br';
const sitemap = await read('dist/sitemap.xml');
const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
const html = await Promise.all(routes.map(async ([, url, date]) => {
  const path = new URL(url).pathname;
  return { url, date, page: await read('dist' + path + 'index.html') };
}));
test('27 páginas indexáveis têm canonical exato, JSON-LD coerente e datas sincronizadas', () => {
  assert.equal(routes.length, 27);
  assert.equal(new Set(routes.map(r => r[1])).size, 27);
  for (const { url, date, page } of html) {
    assert.match(url, /^https:\/\/laboratoriodentalaraujo\.com\.br\//);
    assert.ok(page.includes('<link rel="canonical" href="' + url + '">'), url);
    assert.doesNotMatch(page, /name="robots" content="[^"]*noindex/i);
    assert.doesNotMatch(page, /50 anos/i);
    const schema = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const org = schema['@graph'].find(x => x['@id'] === site + '/#laboratorio');
    assert.equal(org.slogan, 'Desde 1975, em Belo Horizonte.', url);
    const dates = schema['@graph'].filter(x => x.dateModified);
    assert.ok(dates.length, url);
    dates.forEach(x => assert.equal(x.dateModified, date, url));
    assert.doesNotMatch(page, /<script>[^<]/, url);
  }
});
test('404 não está no sitemap; CSP limita a tag de medição e mantém Trusted Types', async () => {
  assert.ok(!sitemap.includes('/404'));
  assert.match(await read('dist/404.html'), /name="robots" content="noindex/);
  const headers = await read('dist/_headers');
  assert.match(headers, /script-src 'self' https:\/\/www\.googletagmanager\.com\/gtag\/js;/);
  assert.match(headers, /connect-src 'self' https:\/\/www\.google-analytics\.com https:\/\/region1\.google-analytics\.com;/);
  assert.match(headers, /require-trusted-types-for 'script'; trusted-types lda-analytics/);
});
test('Título, description e dados estruturados da home incluem prótese dentária e BH por extenso', () => {
  const page = html.find(x => x.url === site + '/').page;
  const title = page.match(/<title>(.*?)<\/title>/)[1];
  assert.ok(title.length <= 60);
  assert.match(title, /prótese dentária em Belo Horizonte/i);
  assert.ok(page.includes('property="og:title" content="' + title + '"'));
  assert.ok(page.includes('name="twitter:title" content="' + title + '"'));
  assert.ok(page.includes('"name":"' + title + '"'));
});
test('Eventos: todos os data-track reais classificados, sem a fila de analytics órfã', async () => {
  const code = await read('src/assets/js/modules/01-rastreamento.js');
  const events = [], document = {
    addEventListener(_, fn) { this.eventHandler = fn; },
    dispatchEvent(ev) { events.push(ev.detail); }
  };
  class Event { constructor(type, options) { this.type = type; this.detail = options.detail; } }
  runInNewContext(code, { document, CustomEvent: Event, URL, $: () => ({ href: site + '/contato/' }) });
  const fire = track => document.eventHandler({ target: { closest: () => ({ dataset: { track } }) } });
  const tracks = [...new Set(html.flatMap(({page}) => [...page.matchAll(/data-track="([^"]+)"/g)].map(x => x[1])))];
  for (const track of tracks) {
    const before = events.length;
    fire(track);
    assert.equal(events.length, before + 1, track);
    const actual = JSON.parse(JSON.stringify(events.at(-1)));
    assert.deepEqual(Object.keys(actual).sort(), ['action_source','event','page_path']);
    assert.equal(actual.action_source, track);
    assert.equal(actual.page_path, '/contato/');
    assert.ok(!/conversion|lead|purchase/.test(actual.event));
  }
  const before = events.length;
  fire('whatsapp_private_token=123'); fire('__proto__');
  assert.equal(events.length, before);
  assert.equal(events.find(x => x.action_source === 'whatsapp_hero').event, 'quote_whatsapp_click');
  assert.equal(events.find(x => x.action_source === 'whatsapp_fin').event, 'finance_click');
  assert.equal(events.find(x => x.action_source === 'email').event, 'email_click');
  assert.doesNotMatch(code, /dataLayer|fetch\(|sendBeacon|localStorage|gtag\(/);
});
test('Todas as páginas carregam bundle externo defer, sem ativação inline de movimento', async () => {
  for (const {page, url} of [...html, { page: await read('dist/404.html'), url: '404' }]) {
    assert.match(page, /<script src="\/assets\/js\/main\.js\?v=[a-f0-9]+" defer><\/script>/, url);
    assert.doesNotMatch(page, /classList\.add\('js'\)/, url);
    assert.match(page, /data-motion-toggle[^>]+hidden/);
    assert.match(page, /class="wa"[^>]+data-track="whatsapp_float"/);
  }
});
test('Revelações falham abertas quando o observador não existe ou lança erro', async () => {
  const code = await read('src/assets/js/modules/04-revelacoes.js');
  for (const [window, observer, reduced] of [
    [{}, undefined, false],
    [{IntersectionObserver: true}, class { observe() { throw Error('failure'); } }, false],
    [{IntersectionObserver: true}, undefined, true]
  ]) {
    const added = [];
    const element = { classList: {contains: () => false, add: x => added.push(x)} };
    const classes = [];
    runInNewContext(code, {
      window, IntersectionObserver: observer, motionPreference: {matches: reduced}, $$: () => [element],
      document: {documentElement: {classList: {add: x => classes.push(x)}}}
    });
    assert.deepEqual(added, ['in']);
    assert.deepEqual(classes, []);
  }
});

test('Serviços não duplicam preload de imagem AVIF/WebP no mesmo media e priorizam o LCP', () => {
  const services = html.filter(({ url }) => /\/servicos\/[^/]+\/$/.test(new URL(url).pathname));
  assert.equal(services.length, 8);
  for (const { url, page } of services) {
    const preloads = [...page.matchAll(/<link rel="preload" as="image"[^>]+>/g)].map(m => m[0]);
    const byMedia = new Map();
    for (const tag of preloads) {
      const media = tag.match(/media="([^"]+)"/)?.[1] || 'all';
      const type = tag.match(/type="([^"]+)"/)?.[1] || 'unknown';
      assert.match(tag, /fetchpriority="high"/, `${url}: preload sem fetchpriority="high"`);
      const types = byMedia.get(media) || [];
      assert.ok(!types.length, `${url}: preload duplicado para media=${media} (${types.join(', ')}, ${type})`);
      types.push(type);
      byMedia.set(media, types);
    }
  }
});

test('Rodapé global rastreia telefones e Google Maps; cache de PDF está configurado', async () => {
  const home = html.find(x => x.url === site + '/').page;
  const footer = home.match(/<footer class="footer">[\s\S]*?<\/footer>/)?.[0] || '';
  assert.equal([...footer.matchAll(/data-track="phone_footer"/g)].length, 2);
  assert.match(footer, /href="https:\/\/maps\.app\.goo\.gl\/D3UgE8PvNiXERDP37"[^>]*data-track="maps_footer"/);
  const headers = await read('dist/_headers');
  assert.match(headers, /\/assets\/docs\/\*\r?\n[ \t]+Cache-Control: public, max-age=604800/);
});
