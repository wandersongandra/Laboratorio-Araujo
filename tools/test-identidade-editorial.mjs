import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('A página inicial oferece logística e contato com controle da galeria', async () => {
  const home = await read('src/site/pages/index/main.html');
  assert.match(home, /href="\/envio-para-todo-brasil\/"/);
  assert.match(home, /data-track="whatsapp_hero"/);
  assert.match(home, /data-count="40" aria-hidden="true">40<\/span><span class="sr-only">40<\/span>/);
  assert.match(home, /data-count="10" aria-hidden="true">10<\/span><span class="sr-only">10<\/span>/);
  const about = await read('src/site/pages/sobre/index/main.html');
  assert.match(about, /Mais de 40 profissionais/);
  assert.match(about, /10 salas/);
  assert.match(home, /data-strip-toggle/);
});

test('A navegação identifica o submenu e mantém o estado acessível', async () => {
  const layout = await read('src/site/layout/before-main.html');
  const menu = await read('src/assets/js/modules/03-cabecalho.js');
  assert.match(layout, /aria-controls="nav-servicos"/);
  assert.match(layout, /id="nav-servicos"/);
  assert.match(menu, /setAttribute\('aria-expanded', 'false'\)/);
  assert.match(menu, /e\.key !== 'Escape'/);
});

test('O movimento é progressivo e respeita a preferência de redução', async () => {
  const css = await read('src/assets/css/motion.css');
  const build = await read('scripts/build.mjs');
  const reveal = await read('src/assets/js/modules/04-revelacoes.js');
  const activate = await read('src/assets/js/modules/15-ativar-movimento.js');
  const strip = await read('src/assets/js/modules/08-faixa.js');
  assert.match(css, /prefers-reduced-motion:no-preference/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /\.motion-ready \.rv\{/);
  assert.match(css, /animation:strip/);
  assert.ok(reveal.indexOf('io.observe(target)') < reveal.indexOf("classList.add('motion-ready')"));
  assert.match(reveal, /motionPreference\.addEventListener/);
  assert.match(activate, /visibilitychange/);
  assert.match(activate, /sessionStorage/);
  assert.match(css, /\.motion-paused \.rv/);
  assert.match(strip, /aria-hidden/);
  assert.match(strip, /aria-pressed/);
  for (const name of ['04-revelacoes', '08-faixa', '09-timeline', '13-atmosfera', '14-leitura']) {
    assert.ok(build.includes(name));
  }
});
