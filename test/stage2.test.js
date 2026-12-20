// Этап 2: теория и задачи на тестовом контенте. node test/stage2.test.js → ALL OK, скриншоты в test/out/s2-*.png
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mock = fs.readFileSync(path.join(__dirname, 'mock-supabase.js'), 'utf8');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };

const L = (ru, en, kk) => ({ ru, en, kk });
const content = {
  'topics.json': [{ id: 'div', title: L('Делимость', 'Divisibility', 'Бөлінгіштік') }, { id: 'fermat', title: L('Ферма и Эйлер', 'Fermat and Euler', 'Ферма және Эйлер') }],
  'theorems.json': [
    { id: 'div-9', topic: 'div', grade: 7, title: L('Признак делимости на 9', 'Divisibility by 9', '9-ға бөлінгіштік белгісі'),
      statement: L('$n$ делится на 9 ⇔ сумма цифр делится на 9.', '$n$ is divisible by 9 iff its digit sum is.', '$n$ саны 9-ға бөлінеді ⇔ цифрларының қосындысы 9-ға бөлінеді.'),
      explain: L('Потому что $10 \\equiv 1 \\pmod 9$.', 'Because $10 \\equiv 1 \\pmod 9$.', 'Себебі $10 \\equiv 1 \\pmod 9$.'), example: L('$918$: $9+1+8=18$.', '$918$: $9+1+8=18$.', '$918$: $9+1+8=18$.') },
    { id: 'flt', topic: 'fermat', grade: 9, title: L('Малая теорема Ферма', "Fermat's little theorem", 'Ферманың кіші теоремасы'),
      statement: L('$a^{p-1} \\equiv 1 \\pmod p$', '$a^{p-1} \\equiv 1 \\pmod p$', '$a^{p-1} \\equiv 1 \\pmod p$'), explain: L('Объяснение', 'Explanation', 'Түсіндірме'), example: L('Пример', 'Example', 'Мысал') }
  ],
  'problems.json': [
    { id: 'p1', topic: 'div', grade: 7, level: 1, source: 'Олимпиада Эйлера 2020, I этап, №1', url: 'https://matol.ru/files/x.pdf', theorems: ['div-9'],
      text: L('Найдите наименьшее $n$, у которого сумма цифр 1 024.', 'Find …', 'Табыңыз …'), answer: '1024', solution: { ru: 'Решение один.' } },
    { id: 'p2', topic: 'div', grade: 8, level: 2, source: 'РО 2023, область, 9 кл, №5', url: 'https://daryn.kz/x.pdf', theorems: [],
      text: L('Чему равно 5/2?', 'What is 5/2?', '5/2 неге тең?'), answer: '2.5', solution: L('Два с половиной.', 'Two and a half.', 'Екі жарым.') },
    { id: 'p3', topic: 'fermat', grade: 10, level: 3, source: 'РО 2022, 10 кл, №2', url: 'https://daryn.kz/y.pdf', theorems: ['flt'],
      text: L('Докажите, что $n^5 - n$ делится на 5.', 'Prove that $n^5-n$ is divisible by 5.', '$n^5-n$ 5-ке бөлінетінін дәлелдеңіз.'), solution: L('По теореме Ферма.', "By Fermat's theorem.", 'Ферма теоремасы бойынша.') }
  ]
};
const seed = `window.__DB = { profiles: [{ id: 'u1', username: 'kuanysh', display_name: 'Куаныш', lang: 'ru', grade: 9, is_admin: true }], solves: [] };
sessionStorage.setItem('__mock_session', JSON.stringify({ user: { id: 'u1' } }));`;

async function open(b, dev, { hash = '', lang, noContent } = {}) {
  const ctx = await b.newContext(dev);
  await ctx.addInitScript(l => { if (!sessionStorage.getItem('__init')) { sessionStorage.setItem('__init', '1'); localStorage.setItem('km_lang', l); localStorage.removeItem('km_filter'); } }, lang || 'ru');
  await ctx.route('**/*', r => { const u = r.request().url();
    if (u === 'http://km.test/' || u.startsWith('http://km.test/#')) return r.fulfill({ body: html, contentType: 'text/html' });
    const m = u.match(/\/content\/([\w-]+\.json)/);
    if (m) return noContent ? r.fulfill({ status: 404, body: 'nope' }) : r.fulfill({ body: JSON.stringify(content[m[1]]), contentType: 'application/json' });
    if (u.includes('supabase-js')) return r.fulfill({ body: seed + mock, contentType: 'text/javascript' });
    if (u.includes('katex')) return r.fulfill({ body: u.endsWith('.css') ? '' : 'window.renderMathInElement=function(){};', contentType: u.endsWith('.css') ? 'text/css' : 'text/javascript' });
    return r.abort(); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto('http://km.test/' + hash); await p.waitForTimeout(500);
  return p;
}
const solves = p => p.evaluate(() => window.__DB.solves);

(async () => {
  const b = await chromium.launch();
  const phone = devices['iPhone 13'], ipad = devices['iPad (gen 7) landscape'];

  // theory list + detail
  let p = await open(b, ipad, { hash: '#theory' });
  ok((await p.textContent('main')).includes('Признак делимости на 9'), 'theory: список теорем');
  ok((await p.textContent('main')).includes('Делимость'), 'theory: темы');
  await p.click('text=Малая теорема Ферма'); await p.waitForTimeout(200);
  ok(p.url().includes('#theory?id=flt') && (await p.textContent('main')).includes('Объяснение'), 'theory: открыта теорема');
  ok((await p.textContent('main')).includes('Докажите, что'), 'theory: задачи по теореме');
  await p.screenshot({ path: path.join(out, 's2-theorem-ipad.png') });

  // grade filter: класс 8 → p3 (10 кл) скрыта
  await p.goto('http://km.test/#tasks'); await p.waitForTimeout(300);
  await p.selectOption('#fgrade', '8'); await p.waitForTimeout(150);
  let txt = await p.textContent('main');
  ok(txt.includes('1 024') && txt.includes('5/2') && !txt.includes('n^5'), 'filter: класс 8 скрывает задачу 10 класса');
  await p.selectOption('#ftopic', 'fermat'); await p.waitForTimeout(150);
  ok(!(await p.textContent('main')).includes('5/2'), 'filter: тема');
  await p.selectOption('#fgrade', '11'); await p.waitForTimeout(150);
  ok((await p.textContent('main')).includes('Докажите'), 'filter: класс 11 + тема Ферма');
  await p.reload(); await p.waitForTimeout(400);
  ok(await p.$eval('#ftopic', s => s.value) === 'fermat', 'filter: сохраняется после перезагрузки');
  await p.screenshot({ path: path.join(out, 's2-tasks-ipad.png') });
  await p.context().close();

  // answer-normalize + resolve-twice
  p = await open(b, phone, { hash: '#tasks?id=p1' });
  ok((await p.textContent('main')).includes('Олимпиада Эйлера 2020') && await p.$('a[href="https://matol.ru/files/x.pdf"]'), 'task: источник со ссылкой');
  await p.fill('#ans', '1000'); await p.click('#check'); await p.waitForTimeout(200);
  ok((await p.textContent('#verdict')).includes('Неверно'), 'answer: неверный ответ');
  ok((await solves(p)).length === 0, 'answer: неверный ответ не записывает очки');
  await p.fill('#ans', ' 1 024 '); await p.click('#check'); await p.waitForTimeout(200);
  ok((await p.textContent('#verdict')).includes('Верно'), 'answer-normalize: «1 024» = 1024');
  let s = await solves(p);
  ok(s.length === 1 && s[0].status === 'solved' && s[0].via === 'answer' && s[0].points === 10, 'answer: записано solved, 10 очков');
  await p.click('#check'); await p.waitForTimeout(200);
  ok((await solves(p)).length === 1, 'resolve-twice: одна запись');
  await p.screenshot({ path: path.join(out, 's2-task-phone.png') });
  await p.goto('http://km.test/#tasks?id=p2'); await p.waitForTimeout(300);
  await p.fill('#ans', '2,5'); await p.click('#check'); await p.waitForTimeout(200);
  ok((await p.textContent('#verdict')).includes('Верно'), 'answer-normalize: «2,5» = 2.5');
  await p.goto('http://km.test/#tasks'); await p.waitForTimeout(300);
  ok(await p.$('[data-pid=p1].solved'), 'tasks: решённая задача отмечена');
  await p.context().close();

  // proof-task
  p = await open(b, phone, { hash: '#tasks?id=p3' });
  ok(!(await p.$('#ans')), 'proof-task: нет поля ответа');
  ok(!(await p.isVisible('#sol')), 'proof-task: решение скрыто');
  await p.click('#show'); await p.waitForTimeout(150);
  ok(await p.isVisible('#sol'), 'proof-task: решение показано');
  await p.click('#self-ok'); await p.waitForTimeout(200);
  s = await solves(p);
  ok(s.length === 1 && s[0].via === 'self' && s[0].points === 30, 'proof-task: «решил сам» → 30 очков');
  await p.click('#self-no'); await p.waitForTimeout(200);
  s = await solves(p);
  ok(s.length === 1 && s[0].status === 'solved', 'proof-task: «не решил» после «решил» не отнимает');
  await p.context().close();

  // kk-fallback
  p = await open(b, phone, { hash: '#tasks?id=p1' });
  await p.selectOption('#lang', 'kk'); await p.waitForTimeout(300);
  ok((await p.textContent('main')).includes('Табыңыз'), 'kk: условие на казахском');
  await p.click('#show'); await p.waitForTimeout(150);
  ok((await p.textContent('#sol')).includes('Решение один'), 'kk-fallback: решение на русском');
  await p.context().close();

  // content-error
  p = await open(b, phone, { hash: '#tasks', noContent: true });
  ok((await p.textContent('main')).includes('Не удалось загрузить'), 'content-error: понятная ошибка');
  ok(p.errs.length === 0, 'нет ошибок JS ' + p.errs.join('; '));
  await p.context().close();

  await b.close();
  console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);
})();
