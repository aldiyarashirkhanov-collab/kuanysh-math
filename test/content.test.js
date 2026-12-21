// Проверка content/*.json: поля, языки, ссылки, формулы KaTeX. node test/content.test.js → ALL OK
const fs = require('fs'), path = require('path'), katex = require('katex');
const dir = path.join(__dirname, '..', 'content');
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const topics = read('topics.json'), theorems = read('theorems.json'), problems = read('problems.json');
let fails = 0; const bad = m => { console.log('FAIL - ' + m); fails++; };
const LANGS = ['ru', 'en', 'kk'], TIDS = new Set(topics.map(t => t.id)), THIDS = new Set(theorems.map(t => t.id));
function math(s, where) {
  const parts = s.split(/\$\$|\$/);
  if (parts.length % 2 === 0) return bad(`${where}: непарные $`);
  for (let i = 1; i < parts.length; i += 2) {
    try { katex.renderToString(parts[i], { throwOnError: true }); } catch (e) { bad(`${where}: KaTeX «${parts[i]}»: ${e.message.slice(0, 80)}`); }
  }
}
function text(o, where, langs = LANGS) {
  if (!o || typeof o !== 'object') return bad(`${where}: нет текста`);
  for (const l of langs) { if (!o[l] || !o[l].trim()) bad(`${where}.${l}: пусто`); }
  for (const l of Object.keys(o)) math(o[l], `${where}.${l}`);
}
const ids = new Set();
for (const t of topics) text(t.title, `topic ${t.id}`);
for (const t of theorems) {
  if (ids.has(t.id)) bad(`дубль id ${t.id}`); ids.add(t.id);
  if (!TIDS.has(t.topic)) bad(`${t.id}: нет темы ${t.topic}`);
  if (!(t.grade >= 7 && t.grade <= 11)) bad(`${t.id}: класс ${t.grade}`);
  for (const k of ['title', 'statement', 'explain', 'example']) text(t[k], `${t.id}.${k}`);
  for (const k of ['proof', 'mistake', 'uses']) text(t[k], `${t.id}.${k}`, ['ru']);
  if (t.proof && t.proof.ru && t.proof.ru.split('\n').length < 2) bad(`${t.id}.proof: меньше двух шагов`);
}
if (theorems.length < 80) bad(`теорем ${theorems.length} < 80`);
for (const p of problems) {
  if (ids.has(p.id)) bad(`дубль id ${p.id}`); ids.add(p.id);
  if (!TIDS.has(p.topic)) bad(`${p.id}: нет темы ${p.topic}`);
  if (!(p.grade >= 7 && p.grade <= 11)) bad(`${p.id}: класс ${p.grade}`);
  if (![1, 2, 3].includes(p.level)) bad(`${p.id}: сложность ${p.level}`);
  if (!p.source || !/^https:\/\/(www\.)?(matol\.ru|daryn\.kz)\//.test(p.url || '')) bad(`${p.id}: источник/ссылка`);
  for (const th of p.theorems || []) if (!THIDS.has(th)) bad(`${p.id}: нет теоремы ${th}`);
  text(p.text, `${p.id}.text`); text(p.solution, `${p.id}.solution`, ['ru']);
  if (p.answer != null && typeof p.answer !== 'string') bad(`${p.id}: answer должен быть строкой`);
}
console.log(`${topics.length} тем, ${theorems.length} теорем, ${problems.length} задач`);
console.log(fails ? `${fails} FAIL` : 'ALL OK'); process.exit(fails ? 1 : 0);
