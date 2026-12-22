import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('A página inicial oferece logística e contato sem contadores animados', async () => {
  const home = await read('src/site/pages/index/main.html');
  assert.match(home, /href="\/envio-para-todo-brasil\/"/);
  assert.match(home, /data-track="whatsapp_hero"/);
  assert.doesNotMatch(home, /data-count|data-strip-toggle|strip__dup/);
});

test('A navegação identifica o submenu e mantém o estado acessível', async () => {
  const layout = await read('src/site/layout/before-main.html');
  const menu = await read('src/assets/js/modules/03-cabecalho.js');
  assert.match(layout, /aria-controls="nav-servicos"/);
  assert.match(layout, /id="nav-servicos"/);
  assert.match(menu, /setAttribute\('aria-expanded', 'false'\)/);
  assert.match(menu, /e\.key !== 'Escape'/);
});

test('O conteúdo não depende de efeitos de entrada ou movimento contínuo', async () => {
  const css = await read('src/assets/css/motion.css');
  const build = await read('scripts/build.mjs');
  assert.doesNotMatch(css, /@keyframes|opacity:0|animation:.*infinite/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.doesNotMatch(build, /04-revelacoes|07-contadores|08-faixa|13-atmosfera/);
});
