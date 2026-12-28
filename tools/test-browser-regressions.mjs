/* Run against the generated site served with its security headers, no live lead or external navigation. */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base = (process.argv[2] || 'http://127.0.0.1:8766').replace(/\/$/, '');
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_EXECUTABLE ? { executablePath: process.env.CHROMIUM_EXECUTABLE } : {})
});
const withPage = async (options, run) => {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  // No requests to WhatsApp, Google Maps or any other external origin in CI.
  await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin
    ? route.continue() : route.abort());
  try {
    await run(page);
    assert.deepEqual(errors, [], 'pageerror');
  } finally { await context.close(); }
};
const goto = (page, path = '/') => page.goto(base + path, {waitUntil:'load'});
const visibleWithoutReveal = async page => {
  assert.equal(await page.locator('html').evaluate(el => el.classList.contains('motion-ready')), false);
  assert.ok(await page.locator('.rv').count());
  assert.equal(await page.locator('.rv').first().evaluate(el => getComputedStyle(el).opacity), '1');
  assert.equal(await page.locator('#nav').evaluate(el => getComputedStyle(el).visibility), 'visible');
};
try {
  for (const width of [320, 390, 1025, 1181, 1440]) {
    await withPage({ viewport: {width, height: 844} }, async page => {
      await goto(page);
      await page.waitForFunction(() => document.documentElement.classList.contains('nav-ready'));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'overflow: ' + width);
      assert.equal(await page.locator('.strip__dup').count(), 1);
      assert.equal(await page.locator('.strip__rail').evaluate(el => getComputedStyle(el).animationName), 'strip');
      assert.equal(await page.locator('.hero__media .frame img').evaluate(el => getComputedStyle(el).animationName), 'drift');
      assert.equal(await page.locator('html').evaluate(el => el.classList.contains('motion-ready')), true);
      if (width <= 1024) {
        const burger = page.locator('#burger');
        await burger.click();
        assert.equal(await burger.getAttribute('aria-expanded'), 'true');
        await page.locator('.nav__more').click();
        assert.equal(await page.locator('.nav__more').getAttribute('aria-expanded'), 'true');
        await page.keyboard.press('Escape');
        assert.equal(await page.locator('.nav__more').getAttribute('aria-expanded'), 'false');
        await page.keyboard.press('Escape');
        assert.equal(await burger.getAttribute('aria-expanded'), 'false');
        assert.equal(await burger.evaluate(el => el === document.activeElement), true);
      }
      // Page's own opt-out affects the effects but not content.
      const motion = page.locator('[data-motion-toggle]');
      await motion.click();
      assert.equal(await motion.getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.hero__media .frame img').evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.equal(await page.locator('.rv').first().evaluate(el => getComputedStyle(el).opacity), '1');
      await page.reload({waitUntil:'load'});
      assert.equal(await motion.getAttribute('aria-pressed'), 'true');
      await motion.click();
      assert.equal(await motion.getAttribute('aria-pressed'), 'false');
      assert.equal(await page.locator('.wa').isVisible(), true);
      console.log('ok: layout, movimento e interação em ' + width + 'px');
    });
  }
  await withPage({viewport:{width:390,height:844}}, async page => {
    await page.route('**/assets/js/main.js*', route => route.abort());
    await goto(page);
    await visibleWithoutReveal(page);
    assert.equal(await page.locator('.strip__view').evaluate(el => getComputedStyle(el).overflowX), 'auto');
    assert.equal(await page.locator('[data-count="40"]').textContent(), '40');
    console.log('ok: bundle bloqueado, conteúdo e navegação disponíveis');
  });
  await withPage({viewport:{width:390,height:844}, javaScriptEnabled:false}, async page => {
    await goto(page);
    await visibleWithoutReveal(page);
    console.log('ok: JavaScript desativado');
  });
  await withPage({viewport:{width:390,height:844}, reducedMotion:'reduce'}, async page => {
    await goto(page);
    const img = page.locator('.hero__media .frame img');
    assert.equal(await img.evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await page.locator('.strip__dup').isVisible(), false);
    await page.emulateMedia({reducedMotion:'no-preference'});
    assert.equal(await page.locator('.strip__dup').isVisible(), true);
    assert.equal(await page.locator('.rv').first().evaluate(el => getComputedStyle(el).opacity), '1');
    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await img.evaluate(el => getComputedStyle(el).animationName), 'none');
    console.log('ok: redução de movimento, inclusive alteração em tempo real');
  });
  await withPage({viewport:{width:390,height:844}}, async page => {
    await goto(page);
    const strip = page.locator('.strip');
    await strip.scrollIntoViewIfNeeded();
    await page.locator('[data-strip-toggle]').click();
    assert.equal(await page.locator('[data-strip-toggle]').getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.strip__rail').evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
    await page.locator('[data-strip-toggle]').click();
    assert.equal(await page.locator('[data-strip-toggle]').getAttribute('aria-pressed'), 'false');
    await goto(page, '/contato/#orcamento');
    assert.equal(await page.locator('#orcamento').count(), 1);
    await page.evaluate(() => {
      window.testEvents = [];
      document.addEventListener('lda:analytics', e => window.testEvents.push(e.detail));
      document.addEventListener('click', e => {
        if (e.target.closest('a[data-track]')) e.preventDefault();
      }, {capture:true});
    });
    await page.locator('#orcamento [data-track="whatsapp_orcamento"]').click();
    const events = await page.evaluate(() => window.testEvents);
    assert.equal(events.length,1);
    assert.equal(events[0].event,'quote_whatsapp_click');
    assert.equal(events[0].page_path,'/contato/');
    await page.locator('#loadMap').click();
    assert.equal(await page.locator('#map iframe').count(),1);
    assert.match(await page.locator('#map iframe').getAttribute('sandbox'), /allow-scripts/);
    console.log('ok: faixa, orçamento, evento local e mapa sob demanda');
  });
} finally { await browser.close(); }
