import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const source = path => readFile(new URL('src/site/pages/' + path + '/index/main.html', root), 'utf8');

test('Orientações de envio apontam para o artigo de requisição', async () => {
  const html = await source('envio-para-todo-brasil');
  assert.match(html, /href="\/blog\/requisicao-para-laboratorio-de-protese\/"/);
  assert.doesNotMatch(html, /href="\/blog\/requisicao-para-laboratorio-de-protese\/">modelo de requisição em PDF</);
});

test('FAQ oferece caminhos para envio e requisição', async () => {
  const html = await source('perguntas-frequentes');
  assert.match(html, /href="\/envio-para-todo-brasil\/"/);
  assert.match(html, /href="\/blog\/requisicao-para-laboratorio-de-protese\/"/);
});

test('Guia de zircônia liga a galeria e à logística', async () => {
  const html = await source('blog/zirconia-ou-e-max-qual-indicar');
  assert.match(html, /href="\/trabalhos\/#coroas"/);
  assert.match(html, /href="\/envio-para-todo-brasil\/"/);
  const gallery = await source('trabalhos');
  assert.match(gallery, /id="coroas"/);
});

test('Páginas referenciadas existem no código-fonte', async () => {
  for (const page of ['envio-para-todo-brasil', 'blog/requisicao-para-laboratorio-de-protese', 'trabalhos']) {
    await access(new URL('src/site/pages/' + page + '/index/main.html', root));
  }
});

test('Busca local identifica a cidade e mantém links de atendimento', async () => {
  const head = await readFile(new URL('src/site/pages/index/head.html', root), 'utf8');
  const home = await readFile(new URL('src/site/pages/index/main.html', root), 'utf8');
  const contact = await source('contato');
  assert.match(head, /<title>Laboratório de prótese dentária em Belo Horizonte \| LDA<\/title>/);
  assert.match(home, /<h1[^>]*>Laboratório de prótese dentária em Belo Horizonte/);
  assert.match(home, /<p class="ledger-note">Para combinar coleta[^<]*<a href="\/envio-para-todo-brasil\/"/);
  assert.match(home, /<a href="\/contato\/#orcamento">dados para solicitar orçamento<\/a>/);
  assert.match(contact, /<p class="ledger-note">O laboratório fica no Edifício Mesbla[^<]*<a href="\/envio-para-todo-brasil\/"/);
  assert.match(contact, /id="orcamento"/);
  for (const page of [home, contact]) {
    assert.match(page, /href="\/envio-para-todo-brasil\/"/);
    assert.match(page, /Belo Horizonte/);
  }
});

test('Todas as páginas de serviço ligam à galeria de trabalhos e às orientações de envio', async () => {
  const gallery = await source('trabalhos');
  const services = [
    ['servicos/metaloceramica', '#metalo'],
    ['servicos/placas-de-bruxismo-e-ortodontia', '#placas'],
    ['servicos/protese-flexivel-flexite', '#flexite'],
    ['servicos/protese-parcial-removivel-ppr', '#ppr'],
    ['servicos/protese-sobre-implante', '#implante'],
    ['servicos/protese-total', '#total'],
    ['servicos/resinas-e-provisorios', ''],
    ['servicos/zirconia-e-max', '#coroas'],
  ];
  for (const [page, anchor] of services) {
    const html = await source(page);
    assert.match(html, new RegExp(`href="/trabalhos/${anchor}"`), page);
    assert.match(html, /href="\/envio-para-todo-brasil\/"/, page);
    if (anchor) assert.match(gallery, new RegExp(`id="${anchor.slice(1)}"`), anchor);
  }
});

test('Página de contato organiza atalhos de serviço em cards com rastreamento de orçamento', async () => {
  const contact = await source('contato');
  assert.match(contact, /class="ccards rv"[\s\S]*data-track="whatsapp_orcamento"[\s\S]*href="\/servicos\/"/);
});
