// Этап 4: карточки, календарь олимпиад, админка, меню «Ещё». node test/stage4.test.js → ALL OK, скриншоты в test/out/s4-*.png
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };

const L = (ru, en, kk) => ({ ru, en, kk });
const content = {
  'topics.json': [{ id: 'div', title: L('Делимость', 'Divisibility', 'Бөлінгіштік') }, { id: 'fermat', title: L('Ферма', 'Fermat', 'Ферма') }],
  'theorems.json': [
    { id: 'th-c', topic: 'div', grade: 7, title: L('Теорема C', 'Theorem C', 'C теоремасы'), statement: L('Формулировка C', 'Statement C', 'C тұжырымы'), explain: L('Объяснение C', 'Explain C', 'C'), example: L('', '', '') },
    { id: 'th-a', topic: 'div', grade: 8, title: L('Теорема A', 'Theorem A', 'A теоремасы'), statement: L('Формулировка A', 'Statement A', 'A тұжырымы'), explain: L('Объяснение A', 'Explain A', 'A') },
    { id: 'th-b', topic: 'fermat', grade: 9, title: L('Теорема B', 'Theorem B', 'B теоремасы'), statement: L('Формулировка B', 'Statement B', 'B тұжырымы'), explain: L('Объяснение B', 'Explain B', 'B') },
    { id: 'th-z', topic: 'fermat', grade: 11, title: L('Теорема Z', 'Theorem Z', 'Z'), statement: L('Z', 'Z', 'Z'), explain: L('Z', 'Z', 'Z') }],
  'problems.json': [{ id: 'p1', topic: 'div', grade: 7, level: 1, source: 'Эйлер', url: 'https://matol.ru/files/x.pdf', theorems: [], text: L('Задача один', 'Problem one', 'Бірінші есеп'), answer: '1', solution: { ru: 'Один.' } }]
};
const day = n => new Date(Date.now() + n * 864e5).toLocaleDateString('sv', { timeZone: 'Asia/Almaty' });
const olymps = [
  { id: 1, title: 'Олимпиада Эйлера — региональный этап', starts_on: day(3), ends_on: null, reg_deadline: day(1), url: 'https://matol.ru/', note: 'Два дня' },
  { id: 2, title: 'Жаутыков', starts_on: day(-1), ends_on: day(1), reg_deadline: null, url: null, note: null },
  { id: 3, title: 'Прошлая олимпиада', starts_on: day(-40), ends_on: null, reg_deadline: null, url: null, note: null }];
const seed = (admin, extra = []) => `window.__DB = { profiles: [{ id: 'u1', username: 'kuanysh', display_name: 'Куаныш', lang: localStorage.getItem('km_lang') || 'ru', grade: 9, is_admin: ${admin} }],
  solves: [], olympiads: ${JSON.stringify(olymps)}, content_extra: ${JSON.stringify(extra)},
  card_reviews: [{ user_id: 'u1', theorem_id: 'th-c', box: 2, due: '${day(0)}', reviews: 3 }] };
sessionStorage.setItem('__mock_session', JSON.stringify({ user: { id: 'u1' } }));
window.__RPC = { my_stats: null, leaderboard: [] };`;

async function open(b, dev, { hash = '', lang = 'ru', admin = true, extra } = {}) {
  const ctx = await b.newContext(dev);
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('__init')) { sessionStorage.setItem('__init', '1'); localStorage.clear(); localStorage.setItem('km_lang', l); } }, lang);
  const sd = seed(admin, extra);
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
const db = (p, t) => p.evaluate(t => window.__DB[t], t);
const main = p => p.textContent('main');
const go = async (p, h) => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(500); }; // без перезагрузки: mock-БД живёт в странице

(async () => {
  const b = await chromium.launch();
  const phone = devices['iPhone 13'], ipad = devices['iPad (gen 7) landscape'];

  // 1. Навигация
  let p = await open(b, ipad, { hash: '#home' });
  for (const k of ['cards', 'olymp', 'admin']) ok(await p.locator(`nav a[href="#${k}"]`).isVisible(), `nav ipad: ${k}`);
  ok(await p.locator('nav a[href="#more"]').isHidden(), 'nav ipad: «Ещё» скрыто');
  p = await open(b, phone, { hash: '#home' });
  ok(await p.locator('nav a[href="#more"]').isVisible() && await p.locator('nav a[href="#cards"]').isHidden(), 'nav phone: «Ещё» вместо лишних вкладок');
  const visible = await p.locator('nav a:visible').count();
  ok(visible <= 6, `nav phone: не больше 6 пунктов (${visible})`);
  await p.click('nav a[href="#more"]'); await p.waitForTimeout(300);
  for (const k of ['cards', 'olymp', 'profile', 'admin']) ok(await p.locator(`main a[href="#${k}"]`).count() === 1, `more: ссылка ${k}`);
  await p.screenshot({ path: path.join(out, 's4-more-phone.png') });
  p = await open(b, ipad, { hash: '#admin', admin: false });
  ok(await p.locator('nav a[href="#admin"]').count() === 0, 'не-админ: нет пункта «Админ»');
  ok(await p.getAttribute('main', 'data-view') === 'home', 'не-админ: #admin → главная');

  // 2. Карточки
  p = await open(b, ipad, { hash: '#cards' });
  let txt;
  ok(await p.textContent('#cdue') === '1' && await p.textContent('#cnew') === '2', 'cards: 1 к повторению и 2 новых (теорема 11 класса скрыта)');
  await p.click('#cstart'); await p.waitForTimeout(200);
  ok((await main(p)).includes('Теорема C') && await p.locator('#cback').isHidden(), 'cards: сначала повторение, ответ скрыт');
  await p.click('#cflip'); await p.waitForTimeout(150);
  ok(await p.locator('#cback').isVisible() && (await p.textContent('#cback')).includes('Формулировка C'), 'cards: «Показать» открывает формулировку');
  await p.click('#cyes'); await p.waitForTimeout(250);
  let rv = await db(p, 'card_reviews'), c = rv.find(r => r.theorem_id === 'th-c');
  ok(c.box === 3 && c.due === day(7) && c.reviews === 4, 'cards: «Вспомнил» — коробка 3, через 7 дней');
  ok((await main(p)).includes('Теорема A'), 'cards: дальше новая карточка A');
  await p.click('#cflip'); await p.click('#cno'); await p.waitForTimeout(250);
  rv = await db(p, 'card_reviews');
  ok(rv.find(r => r.theorem_id === 'th-a')?.box === 1 && rv.find(r => r.theorem_id === 'th-a')?.due === day(0), 'cards: «Не вспомнил» — коробка 1, сегодня');
  ok((await main(p)).includes('Теорема B'), 'cards: следующая — B');
  await p.click('#cflip'); await p.click('#cyes'); await p.waitForTimeout(250);
  ok((await main(p)).includes('Теорема A'), 'cards: забытая A вернулась в конец');
  await p.click('#cflip'); await p.click('#cyes'); await p.waitForTimeout(250);
  rv = await db(p, 'card_reviews');
  ok(rv.find(r => r.theorem_id === 'th-a')?.box === 1 && rv.find(r => r.theorem_id === 'th-a')?.due === day(1), 'cards: A после повтора — коробка 1, завтра');
  ok(rv.find(r => r.theorem_id === 'th-b')?.box === 1 && rv.find(r => r.theorem_id === 'th-b')?.due === day(1), 'cards: новая B — коробка 1, завтра');
  ok(await p.locator('#cdone').isVisible(), 'cards: экран «на сегодня всё»');
  await p.screenshot({ path: path.join(out, 's4-cards-ipad.png') });
  await go(p, '#olymp'); await go(p, '#cards');
  ok(await p.locator('#cstart').count() === 0, 'cards: после сессии карточек на сегодня нет');

  // 3. Календарь олимпиад
  p = await open(b, phone, { hash: '#olymp', admin: false });
  txt = await main(p);
  ok(txt.includes('Олимпиада Эйлера') && txt.includes('Жаутыков'), 'olymp: ближайшие');
  ok(/3/.test(await p.textContent('[data-o="1"]')) && (await p.textContent('[data-o="2"]')).includes('идёт сейчас'), 'olymp: отсчёт и «идёт сейчас»');
  ok((await p.textContent('[data-o="1"]')).includes('регистрация'), 'olymp: срок регистрации');
  ok(await p.locator('details [data-o="3"]').count() === 1, 'olymp: прошедшие — под спойлером');
  ok(await p.locator('#oadd').count() === 0, 'olymp: не-админ не видит «Добавить»');
  await p.screenshot({ path: path.join(out, 's4-olymp-phone.png') });
  p = await open(b, ipad, { hash: '#olymp' });
  await p.click('#oadd'); await p.waitForTimeout(150);
  await p.fill('#of-title', 'Республиканская олимпиада — область'); await p.fill('#of-start', day(20)); await p.fill('#of-end', day(19));
  await p.click('#of-save'); await p.waitForTimeout(200);
  ok((await db(p, 'olympiads')).length === 3 && (await p.textContent('#of-err')).length > 3, 'olymp: окончание раньше начала — ошибка');
  await p.fill('#of-end', day(21)); await p.fill('#of-url', 'http://bad.kz');
  await p.click('#of-save'); await p.waitForTimeout(200);
  ok((await db(p, 'olympiads')).length === 3, 'olymp: ссылка не https — ошибка');
  await p.fill('#of-url', 'https://daryn.kz/'); await p.click('#of-save'); await p.waitForTimeout(400);
  ok((await db(p, 'olympiads')).length === 4 && (await main(p)).includes('Республиканская олимпиада — область'), 'olymp: админ добавил событие');
  await p.click('[data-oe="1"]'); await p.waitForTimeout(150);
  p.once('dialog', d => d.accept());
  await p.click('#of-del'); await p.waitForTimeout(300);
  ok(!(await db(p, 'olympiads')).some(o => o.id === 1), 'olymp: админ удалил событие');

  // 4. Админка: задача и теорема
  p = await open(b, ipad, { hash: '#admin', extra: [{ id: 'broken', kind: 'problem', data: {} }] });
  await p.click('#anp'); await p.waitForTimeout(150);
  await p.selectOption('#af-topic', 'div'); await p.selectOption('#af-grade', '9'); await p.selectOption('#af-level', '2');
  await p.fill('#af-source', 'Республиканская олимпиада 2024'); await p.fill('#af-url', 'https://daryn.kz/a.pdf');
  await p.fill('#af-text-ru', 'Новая задача про $n^2$'); await p.fill('#af-answer', '42'); await p.fill('#af-solution-ru', 'Решение новой');
  await p.click('#af-save'); await p.waitForTimeout(400);
  let ex = (await db(p, 'content_extra')).filter(x => x.id !== 'broken');
  ok(ex.length === 1 && ex[0].kind === 'problem' && ex[0].data.level === 2 && ex[0].data.text.ru.includes('n^2') && ex[0].data.answer === '42', 'admin: задача сохранена в content_extra');
  await p.click('#ant'); await p.waitForTimeout(150);
  await p.fill('#af-id', 'my-th'); await p.selectOption('#af-topic', 'fermat'); await p.selectOption('#af-grade', '9');
  await p.fill('#af-title-ru', 'Новая теорема'); await p.fill('#af-statement-ru', 'Новая формулировка'); await p.fill('#af-explain-ru', 'Новое объяснение');
  await p.click('#af-save'); await p.waitForTimeout(400);
  ok((await db(p, 'content_extra')).some(x => x.id === 'my-th' && x.kind === 'theorem'), 'admin: теорема сохранена');
  await p.screenshot({ path: path.join(out, 's4-admin-ipad.png') });
  await go(p, '#tasks');
  ok((await main(p)).includes('Новая задача'), 'admin: новая задача появилась в «Задачах» (битая запись не мешает)');
  await go(p, '#theory?id=my-th');
  ok((await main(p)).includes('Новое объяснение'), 'admin: новая теорема открывается');
  await go(p, '#admin');
  p.once('dialog', d => d.accept());
  await p.click('[data-adel="my-th"]'); await p.waitForTimeout(300);
  ok(!(await db(p, 'content_extra')).some(x => x.id === 'my-th'), 'admin: удаление');
  await p.click('#anp'); await p.waitForTimeout(150);
  await p.click('#af-save'); await p.waitForTimeout(200);
  ok((await p.textContent('#af-err')).length > 3, 'admin: пустая форма — ошибка');

  // 5. Языки и ошибки
  for (const l of ['kk', 'en']) for (const h of ['#cards', '#olymp', '#admin', '#more']) {
    p = await open(b, h === '#more' ? phone : ipad, { hash: h, lang: l });
    if (h === '#admin') await p.click('#anp');
    const tt = await p.innerText('body');
    ok(!/\b(cd|ol|ad|nav)_[a-z_]+\b/.test(tt), `${l} ${h}: строки переведены`);
    ok(p.errs.length === 0, `${l} ${h}: нет ошибок JS ${p.errs.join('; ')}`);
  }
  p = await open(b, phone, { hash: '#cards', lang: 'kk' });
  await p.screenshot({ path: path.join(out, 's4-cards-kk-phone.png') });

  await b.close();
  console.log(fails ? `${fails} FAILED` : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
