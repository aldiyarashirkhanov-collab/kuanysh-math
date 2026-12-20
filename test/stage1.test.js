// Этап 1: вход, языки, разделы. node test/stage1.test.js → ALL OK, скриншоты в test/out/s1-*.png
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };

async function open(b, dev, { seed = '', lang } = {}) {
  const ctx = await b.newContext(dev);
  if (lang) await ctx.addInitScript(l => localStorage.setItem('km_lang', l), lang);
  await ctx.route('**/*', r => { const u = r.request().url();
    if (u.startsWith('http://km.test/')) return r.fulfill({ body: html, contentType: 'text/html' });
    if (u.includes('supabase-js')) return r.fulfill({ body: seed + mock, contentType: 'text/javascript' });
    if (u.includes('katex')) return r.fulfill({ body: u.endsWith('.css') ? '' : 'window.katex={render(){}};window.renderMathInElement=function(){};', contentType: u.endsWith('.css') ? 'text/css' : 'text/javascript' });
    return r.abort(); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto('http://km.test/'); await p.waitForTimeout(500);
  return p;
}
const regSeed = `window.__DB = { profiles: [{ id: 'u1', username: 'taken', display_name: 'T', lang: 'ru', grade: 9, is_admin: false }] };`;

async function register(p, u, name = 'Куаныш', pass = 'secret1') {
  await p.click('[data-m=reg]');
  await p.fill('#u', u); await p.fill('#dn', name); await p.selectOption('#gr', '9'); await p.fill('#p', pass);
  await p.click('#go'); await p.waitForTimeout(300);
}

(async () => {
  const b = await chromium.launch();
  const phone = devices['iPhone 13'], ipad = devices['iPad (gen 7) landscape'];

  // bad-username
  let p = await open(b, phone, { seed: regSeed });
  await register(p, 'Қуаныш 1');
  ok((await p.textContent('#er')).includes('3–20'), 'bad-username: ошибка про 3–20 символов');
  ok(!(await p.evaluate(() => window.__CALLS.some(c => c.auth === 'signUp'))), 'bad-username: signUp не вызван');
  await p.screenshot({ path: path.join(out, 's1-login-phone.png') });

  // taken
  await p.fill('#u', 'taken'); await p.click('#go'); await p.waitForTimeout(300);
  ok((await p.textContent('#er')).includes('Этот логин уже занят'), 'taken: логин занят');
  await p.context().close();

  // wrong-pass
  p = await open(b, phone, { seed: regSeed + `window.__AUTH = { signIn: async () => ({ data: {}, error: { message: 'Invalid login credentials' } }) };` });
  await p.fill('#u', 'taken'); await p.fill('#p', 'badpass'); await p.click('#go'); await p.waitForTimeout(300);
  ok((await p.textContent('#er')).includes('Неверный логин или пароль'), 'wrong-pass: понятная ошибка');
  await p.context().close();

  // signup-ok + nav
  p = await open(b, ipad, { seed: regSeed });
  await register(p, 'kuanysh', 'Куаныш');
  ok(await p.isVisible('[data-view=home]'), 'signup-ok: открыта главная');
  ok((await p.textContent('header')).includes('Куаныш'), 'signup-ok: имя в шапке');
  const su = await p.evaluate(() => window.__CALLS.find(c => c.auth === 'signUp').args);
  ok(su.email === 'kuanysh@kuanysh-math.app' && su.options.data.grade === 9, 'signup-ok: почта-заглушка и класс в метаданных');
  for (const tab of ['theory', 'tasks', 'rating', 'profile']) {
    await p.click(`nav [href="#${tab}"]`); await p.waitForTimeout(150);
    ok(await p.isVisible(`[data-view=${tab}]`), `nav: открыт #${tab}`);
  }
  await p.click('nav [href="#home"]'); await p.waitForTimeout(150);
  await p.screenshot({ path: path.join(out, 's1-home-ipad.png') });
  ok(p.errs.length === 0, 'nav: нет ошибок JS ' + p.errs.join('; '));
  await p.context().close();

  // lang-persist
  p = await open(b, phone);
  await p.selectOption('#lang', 'en'); await p.waitForTimeout(150);
  await p.reload(); await p.waitForTimeout(500);
  ok((await p.textContent('#go')).trim() === 'Sign in', 'lang-persist: en после перезагрузки');
  await p.selectOption('#lang', 'kk'); await p.waitForTimeout(150);
  ok((await p.textContent('#go')).trim() === 'Кіру', 'lang-persist: kk');
  await p.screenshot({ path: path.join(out, 's1-login-kk.png') });

  // i18n-fallback
  const fb = await p.evaluate(() => { const k = 'nav_theory', saved = I18N.kk[k]; delete I18N.kk[k]; const r = t(k); I18N.kk[k] = saved; return r; });
  ok(fb === 'Теория', 'i18n-fallback: нет kk → русский: ' + fb);
  await p.context().close();

  // logged-in language from profile; switching saves to profile
  p = await open(b, phone, { seed: `window.__DB = { profiles: [{ id: 'u1', username: 'aldiyar', display_name: 'Алдияр', lang: 'en', grade: 10, is_admin: true }] }; sessionStorage.setItem('__mock_session', JSON.stringify({ user: { id: 'u1' } }));` });
  ok((await p.textContent('nav [href="#theory"]')).includes('Theory'), 'profile-lang: язык из профиля (en)');
  await p.selectOption('#lang', 'kk'); await p.waitForTimeout(200);
  ok(await p.evaluate(() => window.__DB.profiles[0].lang === 'kk'), 'profile-lang: выбор сохранён в профиль');
  await p.screenshot({ path: path.join(out, 's1-home-phone.png') });
  await p.context().close();

  await b.close();
  console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
