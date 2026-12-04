import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const dir = path.resolve(process.env.HQ_SITE_DIR || 'dist/site');
const source = 'https://tgpu.my';
const types = {html:'text/html',js:'application/javascript',css:'text/css',svg:'image/svg+xml',webp:'image/webp',png:'image/png',jpg:'image/jpeg',txt:'text/plain',xml:'text/xml',json:'application/json'};
const browser = await chromium.launch({headless:true, ...(process.env.HQ_CHROMIUM ? {executablePath:process.env.HQ_CHROMIUM} : {})});
async function newPage(width, colorScheme) {
  const page = await browser.newPage({viewport:{width,height:900},colorScheme,reducedMotion:'reduce',serviceWorkers:'block'});
  const errors = [], failures = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== source) return route.abort();
    const file = path.resolve(dir, '.' + (url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(dir + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      failures.push(url.pathname);
      return route.fulfill({status:404,body:'File absent from Worker output'});
    }
    return route.fulfill({path:file,contentType:types[path.extname(file).slice(1)]});
  });
  return {page, errors, failures};
}
async function assertWidth(page, width) {
  const actual=await page.evaluate(()=>document.documentElement.scrollWidth);
  if (actual > width + 1) {
    const overflow = await page.evaluate(() => Array.from(document.querySelectorAll('header, main, footer, div, section, form, select, h1, a, button'))
      .map(el => ({className: el.className, width: el.clientWidth, scroll: el.scrollWidth, x: Math.round(el.getBoundingClientRect().right)}))
      .filter(x => x.width && x.scroll > x.width + 1)
      .slice(0, 25));
    assert.fail([page.url(), width, actual, JSON.stringify(overflow)].join(' width: '));
  }
}
try {
  const contrast = (fg,bg) => {
    const lumi = v => (v.trim().match(/^[#]([0-9a-f]{6})$/i)[1].match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)).reduce((r,x,i)=>r+x*[.2126,.7152,.0722][i],0);
    const f=lumi(fg), b=lumi(bg);return (Math.max(f,b)+.05)/(Math.min(f,b)+.05);
  };
  for (const lang of ['en','ms','ar']) for (const width of [320,360,390,768,1024,1440]) {
    const mode = width % 2 === 0 && width !== 390 && width !== 1024 ? 'dark' : 'light';
    const {page,errors,failures}=await newPage(width, mode);
    const target=source+(lang==='en'?'/':'/'+lang+'.html');
    // A listener runs as the corporate stylesheet is requested, before deferred scripts.
    let early;
    page.on('request', (r)=>{if(r.url().endsWith('/assets/corporate/corporate.css')) early = true;});
    const result=await page.goto(target,{waitUntil:'load',timeout:15000});
    assert.equal(result.status(),200);
    assert.ok(early);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('html').getAttribute('dir'),lang==='ar'?'rtl':'ltr');
    assert.equal(await page.locator('html').getAttribute('data-theme'),mode);
    await assertWidth(page,width);
    await page.locator('#theme-toggle-btn').click();
    assert.equal(await page.locator('#theme-menu').isVisible(), true);
    await page.locator('[data-theme-val=dark]').click();
    await page.reload({waitUntil:'load'});
    assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
    const colors = await page.locator('html').evaluate(el => ['--ink-primary','--emerald-ink','--bg-canvas'].map(name => getComputedStyle(el).getPropertyValue(name)));
    assert.ok(contrast(colors[0],colors[2])>=4.5 && contrast(colors[1],colors[2])>=4.5);

    await page.locator('#theme-toggle-btn').click();
    await page.locator('[data-theme-val=light]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
    await assertWidth(page,width);
    assert.equal(await page.locator('.product-card').count(),13);
    assert.match(await page.locator('.product-card').first().innerText(),/SHOPS/);
    if (width <= 390) {
      await page.locator('#mobile-menu-btn').click();
      assert.equal(await page.locator('#mobile-drawer').getAttribute('data-open'),'true');
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#mobile-drawer').getAttribute('data-open'),'false');
    }
    if (width===390) {
      await page.locator('#theme-toggle-btn').click();
      await page.locator('[data-theme-val=system]').click();
      await page.emulateMedia({colorScheme:'dark'});
      await page.waitForFunction(()=>document.documentElement.dataset.theme==='dark');
      await page.locator('#portfolio-search').fill('kitchen.tgpu.tech');
      assert.equal(await page.locator('.product-card:visible').count(),1);
      await page.locator('[data-filter=gcc]').click();
      assert.equal(await page.locator('.product-card:visible').count(),0);
      assert.ok(await page.locator('#portfolio-empty').isVisible());
      await page.locator('[data-filter=all]').click();
      await page.locator('#portfolio-search').fill('');
      await page.locator('#global-search-trigger').click();
      await page.locator('#global-search-input').fill('shop.tgpugulf.com');
      assert.equal(await page.locator('#global-search-results a').count(),1);
      assert.equal(await page.locator('#global-search-results a').getAttribute('href'),'https://shop.tgpugulf.com/');
      await page.locator('#global-search-input').fill('unmatched resource & test');
      assert.equal(await page.locator('#global-search-results a').count(),0);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#global-search-modal').isVisible(),false);
      const openContact = page.locator('.open-contact-modal:visible').first();
      if (await openContact.count()) {
        await openContact.click();
        assert.equal(await page.locator('#global-contact-modal').isVisible(),true);
        await assertWidth(page,width);
        await page.keyboard.press('Escape');
      }
    }
    assert.deepEqual(errors,[],lang+' '+width);
    assert.deepEqual(failures,[],lang+' '+width);
    console.log('PASS',lang,width);
    await page.close();
  }
  // A browser that bars persistent storage must still render and switch theme.
  const {page}=await newPage(390,'light');
  await page.addInitScript(() => { Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage unavailable');}}); });
  await page.goto(source+'/',{waitUntil:'load'});
  await page.locator('#theme-toggle-btn').click();
  await page.locator('[data-theme-val=dark]').click();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
  console.log('PASS theme when browser storage is unavailable');
  await page.close();
} finally {
  await browser.close();
}
