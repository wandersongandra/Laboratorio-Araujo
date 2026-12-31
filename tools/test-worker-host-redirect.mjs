import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { handleRequest } from '../src/worker/index.mjs';

const STAGING = 'https://laboratorio-araujo.gandratecnologia.workers.dev';
const OFFICIAL = 'https://laboratoriodentalaraujo.com.br';

/** Simula o Workers Assets: registra a chamada e devolve a resposta configurada. */
function assetsEnv(response = () => new Response('asset', { status: 200, headers: { 'X-From-Assets': '1' } })) {
  const calls = [];
  return {
    calls,
    ASSETS: {
      fetch: async (request) => {
        calls.push(request.url);
        return response(request);
      },
    },
  };
}

test('workers.dev estável: 301 para o domínio oficial com mesmo caminho e query', async () => {
  const cases = [
    ['/', OFFICIAL + '/'],
    ['/servicos/protese-sobre-implante/', OFFICIAL + '/servicos/protese-sobre-implante/'],
    ['/servicos/protese-sobre-implante/?x=1', OFFICIAL + '/servicos/protese-sobre-implante/?x=1'],
    ['/servicos/protese-sobre-implante', OFFICIAL + '/servicos/protese-sobre-implante'],
    ['/llms.txt', OFFICIAL + '/llms.txt'],
    ['/robots.txt', OFFICIAL + '/robots.txt'],
    ['/sitemap.xml?a=1&b=2', OFFICIAL + '/sitemap.xml?a=1&b=2'],
  ];
  for (const [path, expected] of cases) {
    const env = assetsEnv();
    const response = await handleRequest(new Request(STAGING + path), env);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get('location'), expected, path);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow', path);
    assert.equal(env.calls.length, 0, 'não deve ler assets no staging');
  }
});

test('workers.dev estável: http e HEAD também recebem 301 para https oficial', async () => {
  const response = await worker.fetch(new Request('http://laboratorio-araujo.gandratecnologia.workers.dev/sobre/', { method: 'HEAD' }), assetsEnv());
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), OFFICIAL + '/sobre/');
});

test('domínio oficial: páginas seguem 200 e sem X-Robots-Tag', async () => {
  for (const host of [OFFICIAL, 'https://www.laboratoriodentalaraujo.com.br']) {
    const env = assetsEnv(() => new Response('<html></html>', { status: 200, headers: { 'Content-Type': 'text/html' } }));
    const response = await handleRequest(new Request(host + '/servicos/protese-sobre-implante/'), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-robots-tag'), null);
    assert.equal(env.calls.length, 1);
  }
});

test('domínio oficial: redirect 307 de barra final vira 301 mantendo Location', async () => {
  const env = assetsEnv(() => new Response(null, { status: 307, headers: { Location: '/servicos/protese-sobre-implante/?x=1' } }));
  const response = await handleRequest(new Request(OFFICIAL + '/servicos/protese-sobre-implante?x=1'), env);
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), '/servicos/protese-sobre-implante/?x=1');
});

test('domínio oficial: 301 e 404 dos assets não mudam', async () => {
  for (const status of [301, 404]) {
    const env = assetsEnv(() => new Response(null, { status, headers: { Location: '/contato/' } }));
    const response = await handleRequest(new Request(OFFICIAL + '/tabela-de-precos/'), env);
    assert.equal(response.status, status);
  }
});

test('prévias em workers.dev: sem redirect, com noindex, nofollow e robots Disallow', async () => {
  const preview = 'https://fix-seo-laboratorio-araujo.gandratecnologia.workers.dev';
  const page = await handleRequest(new Request(preview + '/'), assetsEnv());
  assert.equal(page.status, 200);
  assert.equal(page.headers.get('x-robots-tag'), 'noindex, nofollow');
  const robots = await handleRequest(new Request(preview + '/robots.txt'), assetsEnv());
  assert.equal(robots.status, 200);
  assert.equal(await robots.text(), 'User-agent: *\nDisallow: /\n');
  assert.match(robots.headers.get('x-robots-tag'), /noindex/);
});

test('host local do wrangler dev: resposta do asset sem alteração', async () => {
  const env = assetsEnv(() => new Response(null, { status: 307, headers: { Location: '/contato/' } }));
  const response = await handleRequest(new Request('http://127.0.0.1:8788/contato'), env);
  assert.equal(response.status, 307);
  assert.equal(response.headers.get('x-robots-tag'), null);
});
