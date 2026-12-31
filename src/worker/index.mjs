/**
 * Worker de entrada do Laboratório Dental Araújo (correção técnica de indexação).
 *
 * O site é estático (Workers Assets). Este módulo só decide pelo HOST, antes dos assets
 * (assets.run_worker_first = true), e não altera HTML, CSS, JS nem URLs públicas:
 *
 * - Host estável de staging/hospedagem "laboratorio-araujo.gandratecnologia.workers.dev":
 *   301 permanente para https://laboratoriodentalaraujo.com.br + mesmo caminho + mesma query,
 *   com "X-Robots-Tag: noindex, nofollow".
 * - Domínio oficial (apex, e www caso chegue aqui): resposta do asset sem alteração, exceto
 *   o redirect de barra final, que o Workers Assets emite como 307 (temporário) e passa a 301.
 * - Qualquer outro host *.workers.dev (prévias de branch e URLs de versão): conteúdo servido,
 *   mas com "X-Robots-Tag: noindex, nofollow"; /robots.txt responde "Disallow: /".
 * - Hosts locais (wrangler dev, 127.0.0.1): resposta do asset sem alteração.
 *
 * Não declare "routes" nem "workers_dev": false no wrangler.jsonc: o workers.dev estável
 * precisa continuar respondendo para poder devolver o 301.
 */

const OFFICIAL_ORIGIN = 'https://laboratoriodentalaraujo.com.br';
const OFFICIAL_HOSTS = new Set(['laboratoriodentalaraujo.com.br', 'www.laboratoriodentalaraujo.com.br']);
const STAGING_HOST = 'laboratorio-araujo.gandratecnologia.workers.dev';
const STAGING_ROBOTS = 'User-agent: *\nDisallow: /\n';
const NOINDEX = 'noindex, nofollow';

function normalizeHost(hostname) {
  return String(hostname || '').trim().toLowerCase().replace(/\.+$/, '');
}

/** Monta o destino no domínio oficial preservando caminho e query exatamente como recebidos. */
function officialUrl(url) {
  const path = url.pathname && url.pathname.startsWith('/') ? url.pathname : '/';
  return OFFICIAL_ORIGIN + path + (url.search || '');
}

function stagingRedirect(url) {
  return new Response(null, {
    status: 301,
    headers: {
      Location: officialUrl(url),
      'X-Robots-Tag': NOINDEX,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

function withNoindex(response) {
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', NOINDEX);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

/** Converte em 301 o 307 de barra final emitido pelos assets, mantendo Location e demais headers. */
function permanentTrailingSlash(response) {
  if (response.status !== 307) return response;
  return new Response(response.body, { status: 301, statusText: 'Moved Permanently', headers: response.headers });
}

export async function handleRequest(request, env) {
  const url = new URL(request.url);
  const host = normalizeHost(url.hostname);

  if (host === STAGING_HOST) return stagingRedirect(url);

  if (OFFICIAL_HOSTS.has(host)) return permanentTrailingSlash(await env.ASSETS.fetch(request));

  const asset = await env.ASSETS.fetch(request);

  // Prévias e URLs de versão em workers.dev não são o staging estável: continuam acessíveis
  // para revisão, mas nunca indexáveis.
  if (host.endsWith('.workers.dev')) {
    if (url.pathname === '/robots.txt') {
      return new Response(STAGING_ROBOTS, {
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Robots-Tag': NOINDEX, 'Cache-Control': 'no-store' },
      });
    }
    return withNoindex(asset);
  }

  return asset;
}

export default {
  fetch(request, env) {
    return handleRequest(request, env);
  },
};
