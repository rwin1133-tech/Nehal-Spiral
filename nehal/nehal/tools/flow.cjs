const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('requestfailed', r => errs.push('REQFAIL ' + r.url()));
  const out = (n) => process.env.S + '/f_' + n + '.png', R = {};
  await p.goto('http://localhost:4173/?debug'); await p.waitForTimeout(3500);
  R.enterVisible = await p.isVisible('#enter'); await p.tap('#enter'); await p.waitForTimeout(6000);
  R.hudAfterEnter = await p.isVisible('#hud'); R.introGone = !(await p.isVisible('#intro'));
  await p.screenshot({ path: out('1_hall') });
  const w = () => p.evaluate('window.__nehal');
  // order flow
  await p.evaluate(() => window.__nehal.travel('counter')); await p.waitForTimeout(3500);
  await p.evaluate(() => window.__nehal.interact('fifi')); await p.waitForTimeout(1500);
  await p.screenshot({ path: out('2_counter') });
  R.sheetVisible = await p.isVisible('#sheet');
  if (R.sheetVisible) { await p.tap('#menu-drinks > *:first-child'); await p.tap('#order-go'); await p.waitForTimeout(1500); R.orderState = await p.evaluate(() => JSON.stringify(window.__nehal.state.order)); }
  await p.screenshot({ path: out('3_ordered') });
  // reload keeps order
  await p.reload(); await p.waitForTimeout(3500); R.orderAfterReload = await p.evaluate(() => localStorage.length && Object.keys(localStorage).join(','));
  // notebook
  await p.goto('http://localhost:4173/?debug&wp=personal'); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__nehal.interact('notebook')); await p.waitForTimeout(2500); await p.screenshot({ path: out('4_notebook') });
  R.overlayOpen = await p.isVisible('#overlay'); R.notebookText = (await p.textContent('#ov-body')).slice(0, 120);
  // letter
  await p.goto('http://localhost:4173/?debug&wp=hidden&open'); await p.waitForTimeout(3000);
  await p.evaluate(() => window.__nehal.interact('envelope')); await p.waitForTimeout(4000); await p.screenshot({ path: out('5_letter') });
  R.letterText = (await p.textContent('#ov-body')).slice(0, 80);
  // overflow check
  for (const [W, H] of [[320,640],[360,800],[430,932],[768,1024],[1366,768]]) { await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(400); R['overflow_'+W] = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth); }
  console.log(JSON.stringify(R, null, 1)); console.log('errors', JSON.stringify(errs.slice(0, 8))); await b.close();
})();
