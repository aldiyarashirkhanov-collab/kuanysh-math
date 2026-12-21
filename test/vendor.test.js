// Сайт должен работать без внешних CDN: библиотеки лежат в vendor/. node test/vendor.test.js → ALL OK
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2' };
(async () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const ext = [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:[^"]+)"/g)].map(m => m[1]).filter(u => !/fonts\.(googleapis|gstatic)\.com/.test(u));
  ok(ext.length === 0, 'нет внешних <script>/<link>: ' + ext.join(', '));
  const b = await chromium.launch(), ctx = await b.newContext(), outside = [];
  await ctx.route('**/*', r => { const u = new URL(r.request().url());
    if (u.host === 'km.test') { const f = path.join(root, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname));
      return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404 }); }
    if (u.host.endsWith('.supabase.co')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    if (!/fonts\.(googleapis|gstatic)\.com$/.test(u.host)) outside.push(u.href); return r.abort(); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://km.test/'); await p.waitForTimeout(1500);
  ok(await p.locator('#u').count() === 1, 'форма входа видна на настоящих библиотеках');
  ok(errs.length === 0, 'нет ошибок JS: ' + errs.join('; '));
  ok(outside.length === 0, 'нет запросов наружу: ' + outside.join(', '));
  ok(await p.evaluate(() => typeof window.katex?.render === 'function'), 'KaTeX загружен');
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
