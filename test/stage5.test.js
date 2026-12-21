// Этап 5: AI-помощник на страницах задачи и теоремы. node test/stage5.test.js → ALL OK
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };
const L = (ru, en, kk) => ({ ru, en, kk });
const content = {
  'topics.json': [{ id: 'div', title: L('Делимость', 'Divisibility', 'Бөлінгіштік') }],
  'theorems.json': [{ id: 'flt', topic: 'div', grade: 8, title: L('Малая теорема Ферма', 'FLT', 'Ферма'), statement: L('$a^{p-1}\\equiv 1$', 'x', 'x'), explain: L('Объяснение', 'Explain', 'Түсіндірме') }],
  'problems.json': [
    { id: 'p1', topic: 'div', grade: 8, level: 1, source: 'Эйлер', url: 'https://matol.ru/x.pdf', theorems: ['flt'], text: L('Остаток $2^{100}$ по модулю 7', 'Remainder', 'Қалдық'), answer: '2', solution: { ru: 'Решение' } },
    { id: 'p2', topic: 'div', grade: 8, level: 2, source: 'Эйлер', url: 'https://matol.ru/y.pdf', theorems: [], text: L('Докажи что-то', 'Prove', 'Дәлелде'), answer: null, solution: { ru: 'Док-во' } }]
};
const fn = `window.__FNCALLS = []; window.__FN = b => { __FNCALLS.push(b);
  if (b.action === 'hint') return { data: { text: 'Шаг ' + b.step + ': посмотри на **степени** двойки по модулю $7$.\\n- раз\\n- два', left: 5 - __FNCALLS.length } };
  if (b.action === 'check') return b.text.length < 15 ? { error: 'Напиши решение подробнее' } : { data: { text: '**Вердикт: верно**\\n<img src=x onerror="window.__xss=1">', left: 3 } };
  if (b.action === 'ask') return { data: { text: 'Ответ на: ' + b.messages.at(-1).text, left: null } };
  return { error: 'unknown' }; };`;
const seed = () => `window.__DB = { profiles: [{ id: 'u1', username: 'kuanysh', display_name: 'Куаныш', lang: localStorage.getItem('km_lang') || 'ru', grade: 9, is_admin: false }], solves: [], content_extra: [] };
sessionStorage.setItem('__mock_session', JSON.stringify({ user: { id: 'u1' } })); window.__RPC = { my_stats: null, leaderboard: [] };` + fn;
async function open(b, dev, { hash = '', lang = 'ru' } = {}) {
  const ctx = await b.newContext(dev);
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('__init')) { sessionStorage.setItem('__init', '1'); localStorage.clear(); localStorage.setItem('km_lang', l); } }, lang);
  const sd = seed();
  await ctx.route('**/*', r => { const u = r.request().url();
    if (u.includes('supabase-js')) return r.fulfill({ body: sd + mock, contentType: 'text/javascript' });
    if (u.includes('katex')) return r.fulfill({ body: u.endsWith('.css') ? '' : 'window.renderMathInElement=function(){};', contentType: u.endsWith('.css') ? 'text/css' : 'text/javascript' });
    const m = u.match(/\/content\/([\w-]+\.json)/);
    if (m) return r.fulfill({ body: JSON.stringify(content[m[1]]), contentType: 'application/json' });
    if (u === 'http://km.test/' || u.startsWith('http://km.test/#')) return r.fulfill({ body: html, contentType: 'text/html' });
    return r.abort(); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto('http://km.test/' + hash); await p.waitForTimeout(600);
  return p;
}
const calls = p => p.evaluate(() => window.__FNCALLS);

(async () => {
  const b = await chromium.launch();
  const ipad = devices['iPad (gen 7) landscape'], phone = devices['iPhone 13'];

  // 1. Подсказки
  let p = await open(b, ipad, { hash: '#tasks?id=p1' });
  ok(await p.locator('#aibox').isVisible(), 'задача: блок AI-помощника');
  await p.click('#ai-hint'); await p.waitForTimeout(300);
  let c = await calls(p);
  ok(c.length === 1 && c[0].action === 'hint' && c[0].problem_id === 'p1' && c[0].step === 1 && c[0].lang === 'ru', 'hint: шаг 1, id задачи и язык');
  ok((await p.innerHTML('#ai-out')).includes('<b>степени</b>') && await p.locator('#ai-out li').count() === 2, 'hint: **жирный** и список отрисованы');
  ok((await p.textContent('#ai-hint')).includes('Ещё'), 'hint: кнопка стала «Ещё подсказка»');
  ok((await p.textContent('#ai-left')).includes('4'), 'hint: показан остаток лимита');
  await p.click('#ai-hint'); await p.waitForTimeout(300);
  c = await calls(p);
  ok(c[1].step === 2 && (await p.textContent('#ai-out')).includes('Шаг 1') && (await p.textContent('#ai-out')).includes('Шаг 2'), 'hint: шаг 2, обе подсказки на экране');
  ok(await p.locator('#ai-hint').isHidden(), 'hint: после двух подсказок кнопка скрыта');

  // 2. Проверка решения
  await p.click('#ai-chk'); await p.waitForTimeout(100);
  ok(await p.locator('#ai-sol').isVisible(), 'check: поле для решения');
  await p.fill('#ai-sol', 'коротко'); await p.click('#ai-send'); await p.waitForTimeout(300);
  ok((await p.textContent('#ai-out')).includes('подробнее'), 'check: ошибка сервера показана');
  await p.fill('#ai-sol', 'Так как 2^3 ≡ 1 (mod 7), то 2^100 ≡ 2.'); await p.click('#ai-send'); await p.waitForTimeout(300);
  ok((await p.textContent('#ai-out')).includes('Вердикт: верно') && await p.locator('#ai-out img').count() === 0 && !(await p.evaluate(() => window.__xss)), 'check: вердикт, HTML из ответа экранирован');
  ok((await calls(p)).at(-1).text.includes('2^100'), 'check: решение ушло на сервер');
  await p.screenshot({ path: path.join(out, 's5-problem-ipad.png'), fullPage: true });
  p = await open(b, phone, { hash: '#tasks?id=p2' });
  ok(await p.locator('#ai-hint').isVisible() && await p.locator('#ai-chk').isVisible(), 'задача на доказательство: тоже есть подсказка и проверка');
  await p.screenshot({ path: path.join(out, 's5-problem-phone.png') });

  // 3. Вопрос по теореме
  p = await open(b, ipad, { hash: '#theory?id=flt' });
  await p.fill('#ai-q', 'Почему p простое?'); await p.click('#ai-ask'); await p.waitForTimeout(300);
  ok((await p.textContent('#ai-log')).includes('Почему p простое?') && (await p.textContent('#ai-log')).includes('Ответ на: Почему p простое?'), 'ask: вопрос и ответ в чате');
  ok(await p.inputValue('#ai-q') === '', 'ask: поле очищено');
  await p.fill('#ai-q', 'А пример?'); await p.press('#ai-q', 'Enter'); await p.waitForTimeout(300);
  c = (await calls(p)).at(-1);
  ok(c.theorem_id === 'flt' && c.messages.length === 3 && c.messages[1].role === 'model', 'ask: история диалога и id теоремы');
  await p.screenshot({ path: path.join(out, 's5-theorem-ipad.png'), fullPage: true });

  // 4. Языки
  for (const l of ['kk', 'en']) for (const h of ['#tasks?id=p1', '#theory?id=flt']) {
    p = await open(b, phone, { hash: h, lang: l });
    const tt = await p.innerText('body');
    ok(!/\bai_[a-z_]+\b/.test(tt), `${l} ${h}: строки переведены`);
    if (h.startsWith('#tasks')) { await p.click('#ai-hint'); await p.waitForTimeout(200); ok((await calls(p))[0].lang === l, `${l}: язык уходит в запрос`); }
    ok(p.errs.length === 0, `${l} ${h}: нет ошибок JS ${p.errs.join('; ')}`);
  }
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
