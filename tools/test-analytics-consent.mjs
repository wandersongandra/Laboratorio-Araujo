import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

const code = await readFile(new URL('../src/assets/js/modules/02-consentimento.js', import.meta.url), 'utf8');
function setup(choice = null, origin = 'https://laboratoriodentalaraujo.com.br') {
  const handlers = {}, scripts = [], values = new Map();
  if (choice) values.set('lda-analytics-consent-v1', choice);
  const elements = Object.fromEntries(['consent','settings','accept','reject','close'].map(id => [id, {
    hidden:true, addEventListener:(type, fn)=>{handlers[id + ':' + type]=fn;}, focus:()=>{}
  }]));
  let reloads = 0;
  const window = {addEventListener:(type,fn)=>{handlers[type]=fn;},
    trustedTypes:{createPolicy:(_, rules)=>rules}};
  const document = {referrer:'https://www.google.com/search?q=private', cookie:'_ga=abc',
    head:{appendChild:script=>scripts.push(script)}, createElement:()=>({}),
    addEventListener:(type,fn)=>{handlers[type]=fn;}};
  runInNewContext('const trackingEvents = { whatsapp_hero: "quote_whatsapp_click", whatsapp_fin: "finance_click" };\n' + code, {
    location:{origin, pathname:'/servicos/protese-total/', reload:()=>{reloads++;}},
    window, document, URL, Date, fetch:()=>{}, localStorage:{
      getItem:k=>values.get(k) || null, setItem:(k,v)=>values.set(k,v)
    }, $:s=>elements[s.replace('#analytics-','')]
  });
  return {handlers, scripts, values, elements, window, document, reloads:()=>reloads};
}
test('Sem consentimento não carrega a tag nem envia eventos', () => {
  const x=setup();
  assert.equal(x.elements.consent.hidden,false);
  assert.equal(x.scripts.length,0);
  x.handlers['lda:analytics']({detail:{event:'quote_whatsapp_click',action_source:'whatsapp_hero'}});
  x.handlers['reject:click']();
  assert.equal(x.scripts.length,0);
  assert.equal(x.values.get('lda-analytics-consent-v1'),'denied');
});
test('Aceite carrega tag com anúncios negados e eventos limitados; revogar desativa', () => {
  const x=setup();
  x.handlers['accept:click']();
  assert.equal(x.scripts.length,1);
  const commands=()=>x.window.dataLayer.map(a=>Array.from(a));
  assert.equal(commands()[1][2].ad_personalization,'denied');
  assert.equal(commands()[3][2].allow_google_signals,false);
  assert.equal(commands()[4][2].page_location,'https://laboratoriodentalaraujo.com.br/servicos/');
  assert.equal(commands()[4][2].page_referrer,'https://www.google.com/');
  x.handlers['lda:analytics']({detail:{event:'finance_click',action_source:'whatsapp_fin'}});
  assert.equal(commands().length,5);
  x.handlers['lda:analytics']({detail:{event:'quote_whatsapp_click',action_source:'whatsapp_hero'}});
  assert.equal(commands().length,6);
  x.handlers['reject:click']();
  assert.equal(x.window['ga-disable-G-D6D6B2BP0V'],true);
  assert.equal(x.reloads(),1);
});
test('Preview não carrega tag e escolha anterior é respeitada', () => {
  assert.equal(setup('granted','https://preview.workers.dev').scripts.length,0);
  assert.equal(setup('denied').scripts.length,0);
  assert.equal(setup('granted').scripts.length,1);
});
