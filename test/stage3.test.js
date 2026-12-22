// Этап 3: таймер, стрик, рейтинг. node test/stage3.test.js → ALL OK, скриншоты в test/out/s3-*.png
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };

const today = new Date().toLocaleDateString('sv', { timeZone: 'Asia/Almaty' });
const dayBack = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv', { timeZone: 'Asia/Almaty' });
const stats = { today, streak: 4, best: 7, today_solved: 1, today_seconds: 2100,
  days: [{ d: dayBack(2), solved: 2, seconds: 4000, ok: true }, { d: dayBack(1), solved: 1, seconds: 3700, ok: true }, { d: today, solved: 1, seconds: 2100, ok: false }] };
const board = [
  { user_id: 'u2', username: 'aldiyar', display_name: 'Алдияр', grade: 8, solved: 5, task_points: 90, seconds: 18000, hour_points: 50, total: 140, streak: 2 },
  { user_id: 'u1', username: 'kuanysh', display_name: 'Куаныш', grade: 9, solved: 4, task_points: 70, seconds: 7200, hour_points: 20, total: 90, streak: 4 }];
const seed = `window.__DB = { profiles: [{ id: 'u1', username: 'kuanysh', display_name: 'Куаныш', lang: localStorage.getItem('km_lang') || 'ru', grade: 9, is_admin: true }], solves: [] };
sessionStorage.setItem('__mock_session', JSON.stringify({ user: { id: 'u1' } }));
window.__RPC = {
  finish_study: a => { if (localStorage.getItem('__fail')) throw new Error('Failed to fetch'); return 1; },
  my_stats: ${JSON.stringify(stats)},
  leaderboard: a => ${JSON.stringify(board)}
};`;

async function open(b, dev, { hash = '', lang = 'ru', init } = {}) {
  const ctx = await b.newContext(dev);
  await ctx.addInitScript(([l, st]) => { if (!sessionStorage.getItem('__init')) { sessionStorage.setItem('__init', '1'); localStorage.clear(); localStorage.setItem('km_lang', l);
    if (st) for (const [k, v] of Object.entries(st)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } }, [lang, init || null]);
  await ctx.route('**/*', r => { const u = r.request().url();
    if (u.includes('supabase-js')) return r.fulfill({ body: seed + mock, contentType: 'text/javascript' });
    if (u.includes('katex')) return r.fulfill({ body: u.endsWith('.css') ? '' : 'window.renderMathInElement=function(){};', contentType: u.endsWith('.css') ? 'text/css' : 'text/javascript' });
    if (u === 'http://km.test/' || u.startsWith('http://km.test/#')) return r.fulfill({ body: html, contentType: 'text/html' });
    return r.abort(); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto('http://km.test/' + hash); await p.waitForTimeout(500);
  return p;
}
const rpcCalls = (p, n) => p.evaluate(n => window.__CALLS.filter(c => c.rpc === n).map(c => c.args), n);
const lsGet = (p, k) => p.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const TK = 'km_timer:u1', QK = 'km_tq:u1';

(async () => {
  const b = await chromium.launch();
  const phone = devices['iPhone 13'], ipad = devices['iPad (gen 7) landscape'];

  // 1. Таймер: старт, значок в шапке, переживает перезагрузку
  let p = await open(b, ipad, { hash: '#timer' });
  ok(await p.locator('nav a[href="#timer"]').count() === 1, 'timer: вкладка в меню');
  ok(await p.locator('#tmb').isHidden(), 'timer: значок скрыт, пока таймер не идёт');
  await p.click('#tstart'); await p.waitForTimeout(1300);
  ok(await p.locator('#tmb').isVisible(), 'timer: значок в шапке после старта');
  ok((await lsGet(p, TK))?.runFrom > 0, 'timer: состояние в localStorage');
  await p.goto('http://km.test/#home'); await p.waitForTimeout(300);
  ok(await p.locator('#tmb').isVisible(), 'timer: значок виден на других страницах');
  await p.reload(); await p.waitForTimeout(1200);
  ok(/0:0[1-9]/.test(await p.textContent('#tmb')), 'timer: после перезагрузки продолжает считать');
  // < 1 минуты — не сохраняется
  await p.goto('http://km.test/#timer'); await p.waitForTimeout(300);
  await p.click('#tstop'); await p.waitForTimeout(300);
  ok((await rpcCalls(p, 'finish_study')).length === 0 && !(await lsGet(p, TK)), 'timer: меньше минуты — не отправлено, сброшено');
  ok((await p.textContent('main')).includes('меньше минуты'), 'timer: сообщение про минуту');

  // 2. Пауза/продолжить/стоп после 61 минуты
  const start = Date.now() - 61 * 60e3;
  p = await open(b, ipad, { hash: '#timer', init: { [TK]: { start, acc: 0, runFrom: start, check: Date.now() } } });
  await p.click('#tpause'); await p.waitForTimeout(200);
  ok((await lsGet(p, TK)).runFrom === null && (await lsGet(p, TK)).acc >= 3659, 'timer: пауза копит время');
  await p.click('#tresume'); await p.waitForTimeout(200);
  await p.click('#tstop'); await p.waitForTimeout(400);
  let fc = await rpcCalls(p, 'finish_study');
  ok(fc.length === 1 && Math.abs(fc[0].p_seconds - 3660) <= 5 && new Date(fc[0].p_started).getTime() === start, 'timer: finish_study с ~3660 c и началом сессии');
  ok(!(await lsGet(p, TK)) && !(await lsGet(p, QK)), 'timer: состояние и очередь пусты после сохранения');
  await p.screenshot({ path: path.join(out, 's3-timer-ipad.png') });

  // 3. Нет сети — очередь, повтор при следующем запуске
  p = await open(b, phone, { hash: '#timer', init: { [TK]: { start, acc: 0, runFrom: start, check: Date.now() }, __fail: '1' } });
  await p.click('#tstop'); await p.waitForTimeout(400);
  ok((await lsGet(p, QK))?.length === 1, 'queue: сессия ждёт в очереди при ошибке сети');
  ok(!(await lsGet(p, TK)), 'queue: таймер сброшен');
  await p.evaluate(() => localStorage.removeItem('__fail')); await p.reload(); await p.waitForTimeout(600);
  ok(!(await lsGet(p, QK)) && (await rpcCalls(p, 'finish_study')).length === 1, 'queue: отправлена после перезапуска');
  await p.screenshot({ path: path.join(out, 's3-timer-phone.png') });

  // 4. «Ты ещё тут?» через 2 часа и пауза без ответа
  const s4 = Date.now() - 2 * 3600e3 - 5000;
  p = await open(b, ipad, { hash: '#home', init: { [TK]: { start: s4, acc: 0, runFrom: s4, check: s4 } } });
  await p.waitForTimeout(1200);
  ok(await p.locator('#ask').isVisible(), 'ask: вопрос «Ты ещё тут?» через 2 часа');
  await p.click('#ask-yes'); await p.waitForTimeout(300);
  ok(await p.locator('#ask').count() === 0 && (await lsGet(p, TK)).runFrom > 0, 'ask: «Я здесь» — таймер идёт дальше');
  const s5 = Date.now() - 3 * 3600e3;
  p = await open(b, ipad, { hash: '#timer', init: { [TK]: { start: s5, acc: 0, runFrom: s5, check: s5, ask: s5 + 2 * 3600e3 } } });
  await p.waitForTimeout(1200);
  const st5 = await lsGet(p, TK);
  ok(st5.runFrom === null && Math.abs(st5.acc - 7200) < 3, 'ask: без ответа 5 минут — пауза с момента вопроса');

  // 5. Больше 6 часов — автостоп с 6 ч
  const s6 = Date.now() - 7 * 3600e3;
  p = await open(b, ipad, { hash: '#timer', init: { [TK]: { start: s6, acc: 0, runFrom: s6, check: Date.now() } } });
  await p.waitForTimeout(1300);
  fc = await rpcCalls(p, 'finish_study');
  ok(fc.length === 1 && fc[0].p_seconds === 21600 && !(await lsGet(p, TK)), 'timer: автостоп на 6 часах');

  // 6. Главная: стрик и сегодняшний прогресс
  p = await open(b, phone, { hash: '#home' });
  ok((await p.textContent('.streak b')).trim() === '4', 'home: стрик из my_stats');
  let txt = await p.textContent('main');
  ok(txt.includes('35 из 60') && txt.includes('7'), 'home: минуты сегодня и лучший стрик');
  ok(await p.locator('.cal .ok').count() === 2, 'home: календарь — 2 засчитанных дня');
  await p.screenshot({ path: path.join(out, 's3-home-phone.png') });

  // 7. Рейтинг
  p = await open(b, ipad, { hash: '#rating' });
  txt = await p.textContent('main');
  ok(txt.includes('Алдияр') && txt.includes('140') && txt.includes('Куаныш'), 'rating: строки из leaderboard');
  ok(await p.locator('tr.me').count() === 1 && (await p.textContent('tr.me')).includes('Куаныш'), 'rating: своя строка выделена');
  ok((await rpcCalls(p, 'leaderboard'))[0]?.p_period === 'week', 'rating: по умолчанию неделя');
  await p.click('[data-per=month]'); await p.waitForTimeout(300);
  ok((await rpcCalls(p, 'leaderboard')).pop()?.p_period === 'month', 'rating: переключение на месяц');
  await p.screenshot({ path: path.join(out, 's3-rating-ipad.png') });

  // 8. Казахский и английский: нет «сырых» ключей
  for (const l of ['kk', 'en']) {
    for (const h of ['#timer', '#rating', '#home']) {
      p = await open(b, ipad, { hash: h, lang: l });
      const tt = await p.innerText('body');
      ok(!/\b(tm|rt|st)_[a-z_]+\b/.test(tt), `${l} ${h}: все строки переведены`);
      ok(p.errs.length === 0, `${l} ${h}: нет ошибок JS ${p.errs.join('; ')}`);
    }
  }
  p = await open(b, phone, { hash: '#rating', lang: 'kk' });
  const sw = await p.evaluate(() => { const w = document.querySelector('.tblw'); return [w.scrollWidth, w.clientWidth]; });
  ok(sw[0] <= sw[1], `rating kk phone: таблица без горизонтальной прокрутки ${sw}`);
  await p.screenshot({ path: path.join(out, 's3-rating-kk-phone.png') });

  await b.close();
  console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
