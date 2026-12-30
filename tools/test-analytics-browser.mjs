import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Simula a tag sem transmitir dados ao Google durante os testes.
const origin = 'https://laboratoriodentalaraujo.com.br';
const local = 'http://127.0.0.1:8766';
const browser = await chromium.launch();
const context = await browser.newContext();
let tagRequests = 0;
let closing = false;
await context.route('**/*', async route => {
  if (closing) return route.abort().catch(() => {});
  const url = new URL(route.request().url());
  if (url.origin === origin) {
    try {
      const response = await route.fetch({url: local + url.pathname + url.search, maxRedirects:0});
      if (closing) return;
      return await route.fulfill({response});
    } catch (error) {
      if (closing) return;
      throw error;
    }
  }
  if (url.origin === 'https://www.googletagmanager.com' && url.pathname === '/gtag/js') {
    tagRequests++;
    return route.fulfill({status:200, contentType:'application/javascript', body:'window.__gtagLoaded = true;'});
  }
  return route.abort();
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
try {
  await page.goto(origin + '/servicos/protese-total/?private=test');
  await page.getByRole('button', {name:'Recusar medição'}).waitFor();
  assert.equal(tagRequests, 0);
  await page.getByRole('button', {name:'Recusar medição'}).click();
  assert.equal(tagRequests, 0);
  await page.getByRole('button', {name:'Preferências de privacidade'}).click();
  await page.getByRole('button', {name:'Aceitar medição'}).click();
  await page.waitForFunction(() => window.__gtagLoaded === true);
  assert.equal(tagRequests, 1);
  const commands = await page.evaluate(() => window.dataLayer.map(x => Array.from(x)));
  assert.equal(commands[1][2].ad_personalization, 'denied');
  assert.equal(commands[4][2].page_location, origin + '/servicos/');
  assert.ok(!JSON.stringify(commands).includes('private=test'));
  await page.getByRole('button', {name:'Preferências de privacidade'}).click();
  await Promise.all([page.waitForNavigation({waitUntil:'load'}), page.getByRole('button', {name:'Recusar medição'}).click()]);
  assert.equal(tagRequests, 1);
  assert.equal(await page.evaluate(() => localStorage.getItem('lda-analytics-consent-v1')), 'denied');
  assert.deepEqual(errors, []);
  console.log('Consentimento no navegador validado com tag simulada.');
} finally {
  closing = true;
  await context.unrouteAll({ behavior: 'ignoreErrors' });
  await context.close();
  await browser.close();
}
