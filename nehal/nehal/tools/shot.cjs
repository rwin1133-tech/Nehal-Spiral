// Usage: node tools/shot.cjs <url-query> <out.png> [w] [h] [waitMs]
const { chromium } = require('playwright');
(async () => {
  const [, , query = '', out = '/tmp/shot.png', w = 390, h = 844, wait = 3500] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2, hasTouch: true, isMobile: +w < 700 });
  const errs = []; p.on('pageerror', (e) => errs.push('PAGEERR ' + e.message)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ' ' + m.text()); });
  p.on('requestfailed', (r) => errs.push('REQFAIL ' + r.url()));
  await p.goto('http://localhost:4173/?' + query); await p.waitForTimeout(+wait);
  if (process.env.EVAL) { const r = await p.evaluate(process.env.EVAL); console.log('EVAL', JSON.stringify(r)); await p.waitForTimeout(+(process.env.EVALWAIT || 1500)); }
  await p.screenshot({ path: out }); console.log('errors:', JSON.stringify(errs.slice(0, 12)));
  await b.close();
})();
