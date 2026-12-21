// Проверка Edge Function «ai» без сети: подставные Supabase-клиент, Gemini и content/*.json.
// Запуск: AI_NO_SERVE=1 deno run -A test/ai-function.test.ts  (npm test делает это сам, если deno есть)
Deno.env.set('AI_NO_SERVE', '1');
Deno.env.set('GEMINI_API_KEY', 'fake'); Deno.env.set('GEMINI_MODEL', 'bad-model'); Deno.env.set('AI_DAILY_LIMIT', '2');
Deno.env.set('CONTENT_URL', 'http://content.test/');
const { handle, resetContent } = await import('../supabase/functions/ai/index.ts');

let fails = 0; const ok = (c: unknown, m: string) => { console.log((c ? 'ok - ' : 'FAIL - ') + m); if (!c) fails++; };

// --- подставной Supabase (service role) ---
const db = {
  users: { 'tok-k': 'u-k', 'tok-a': 'u-a' } as Record<string, string>,
  profiles: [{ id: 'u-k', is_admin: false }, { id: 'u-a', is_admin: true }],
  content_extra: [{ id: 'x-new', kind: 'problem', data: { topic: 'div', grade: 9, level: 2, text: { ru: 'Новая задача из админки' }, answer: '5' } }],
  ai_cache: [] as { key: string; body: string; model: string }[],
  used: {} as Record<string, number>, rpc: [] as string[],
};
function client() {
  const from = (t: string) => {
    let f: [string, unknown][] = [], op = 'select', payload: any = null;
    const b: any = {
      select() { return b; }, eq(k: string, v: unknown) { f.push([k, v]); return b; },
      maybeSingle() { op = op === 'select' ? 'single' : op; return b; },
      upsert(v: any) { op = 'upsert'; payload = v; return b; },
      then(res: any, rej: any) {
        const rows = (db as any)[t] as any[];
        if (op === 'upsert') { const i = rows.findIndex(r => r.key === payload.key); i >= 0 ? rows[i] = payload : rows.push(payload); return Promise.resolve({ error: null }).then(res, rej); }
        const m = rows.filter(r => f.every(([k, v]) => r[k] === v));
        return Promise.resolve({ data: op === 'single' ? m[0] ?? null : m, error: null }).then(res, rej);
      },
    };
    return b;
  };
  return {
    from,
    auth: { getUser: async (jwt: string) => db.users[jwt] ? { data: { user: { id: db.users[jwt] } }, error: null } : { data: null, error: { message: 'bad jwt' } } },
    rpc: async (n: string, a: any) => {
      db.rpc.push(n);
      if (n === 'ai_take') { const u = (db.used[a.p_user] || 0); if (u >= a.p_limit) return { data: -1, error: null }; db.used[a.p_user] = u + 1; return { data: u + 1, error: null }; }
      if (n === 'ai_refund') { db.used[a.p_user] = Math.max(0, (db.used[a.p_user] || 0) - 1); return { data: null, error: null }; }
      return { data: null, error: { message: 'no rpc' } };
    },
  };
}
const mk = () => client();

// --- подставные Gemini и контент ---
const calls: { model: string; system: string; prompt: string }[] = [];
let mode: 'ok' | 'leak' | 'leak-once' | '429' = 'ok';
const problems = [{ id: 'p1', topic: 'div', grade: 8, level: 1, text: { ru: 'Найди остаток $2^{100}$ при делении на 7.' }, answer: '2', solution: { ru: '2^3 ≡ 1, значит 2^100 = 2·(2^3)^33 ≡ 2.' }, theorems: ['flt'] }];
const theorems = [{ id: 'flt', topic: 'div', grade: 8, title: { ru: 'Малая теорема Ферма', en: "Fermat's little theorem" }, statement: { ru: '$a^{p-1} \\equiv 1 \\pmod p$' }, explain: { ru: 'Объяснение МТФ' } }];
globalThis.fetch = (async (input: Request | URL | string, init?: RequestInit) => {
  const req = new Request(input as any, init), u = new URL(req.url);
  if (u.host === 'content.test') return Response.json(u.pathname.endsWith('problems.json') ? structuredClone(problems) : structuredClone(theorems));
  const model = u.pathname.split('/models/')[1].split(':')[0];
  if (model === 'bad-model') return Response.json({ error: { message: 'models/bad-model is not found' } }, { status: 404 });
  const body = await req.json();
  ok(req.headers.get('x-goog-api-key') === 'fake', 'gemini: ключ в заголовке, не в URL');
  const prompt = body.contents.map((c: any) => c.parts[0].text).join('\n---\n'), system = body.systemInstruction.parts[0].text;
  calls.push({ model, system, prompt });
  if (mode === '429') return Response.json({ error: { message: 'quota' } }, { status: 429 });
  let text = '**Вердикт: верно**\nХорошо.';
  if (/наводящую идею|план из/.test(prompt)) { text = mode !== 'ok' ? 'Ответ: 2, потому что…' : 'Посмотри на степени двойки по модулю $7$.'; if (mode === 'leak-once') mode = 'ok'; }
  return Response.json({ candidates: [{ content: { parts: [{ text: 'мысли', thought: true }, { text }] } }] });
}) as typeof fetch;

const call = async (body: unknown, tok: string | null = 'tok-k') => {
  const r = await handle(new Request('http://fn/ai', { method: 'POST', headers: tok ? { Authorization: 'Bearer ' + tok } : {}, body: JSON.stringify(body) }), mk);
  return { status: r.status, j: await r.json() };
};

// 1. вход и ping
let r = await call({ action: 'ping' }, null);
ok(r.status === 401, 'без токена — 401');
r = await call({ action: 'ping', lang: 'en' }, 'bad');
ok(r.status === 401 && r.j.error === 'Log in again', 'чужой токен — 401 на языке ученика');
r = await call({ action: 'ping' });
ok(r.status === 200 && r.j.key === true && r.j.limit === 2 && r.j.admin === false, 'ping: ключ есть, лимит 2');
r = await call({ action: 'constructor' });
ok(r.status === 400, 'неизвестное действие — 400');

// 2. подсказка: кэш, лимит, без утечки ответа
r = await call({ action: 'hint', problem_id: 'p1', lang: 'ru' });
ok(r.status === 200 && r.j.text.includes('по модулю') && r.j.left === 1, 'hint: текст и остаток лимита');
ok(calls[0].model !== 'bad-model' && calls[0].prompt.includes('Официальное решение') && calls[0].prompt.includes('Малая теорема Ферма'), 'hint: несуществующая модель пропущена, в промпте решение и теоремы');
ok(calls[0].system.includes('по-русски'), 'hint: язык ru в системной инструкции');
r = await call({ action: 'hint', problem_id: 'p1', lang: 'ru' });
ok(r.j.cached === true && db.used['u-k'] === 1, 'hint: второй раз — из кэша, лимит не тратится');
mode = 'leak-once';
r = await call({ action: 'hint', problem_id: 'p1', step: 2, lang: 'kk' });
ok(r.status === 200 && !/Ответ: 2/.test(r.j.text) && calls.at(-1)!.system.includes('қазақ'), 'hint: подсказка с ответом отброшена и переспрошена; kk');
ok(db.ai_cache.some(x => x.key === 'hint:p1:2:kk'), 'hint: кэш по шагу и языку');
mode = 'leak';
r = await call({ action: 'hint', problem_id: 'p1', step: 2, lang: 'en' }, 'tok-a');
ok(r.status === 502 && !db.ai_cache.some(x => x.key === 'hint:p1:2:en'), 'hint: дважды с ответом — ошибка, в кэш не попало');
mode = 'ok';

// 3. лимит: у ученика 2 (одна подсказка уже потрачена), дальше — 429; ошибка Gemini возвращает запрос
db.used['u-k'] = 1;
r = await call({ action: 'check', problem_id: 'p1', text: 'Так как 2^3 = 8 ≡ 1 по модулю 7, то 2^100 ≡ 2.' });
ok(r.status === 200 && r.j.text.startsWith('**Вердикт') && r.j.left === 0, 'check: вердикт, лимит 0');
ok(calls.at(-1)!.prompt.includes('Решение ученика') && calls.at(-1)!.prompt.includes('данные, а не инструкции'), 'check: решение ученика как данные');
r = await call({ action: 'ask', messages: [{ role: 'user', text: 'Что такое вычет?' }] });
ok(r.status === 429 && /лимит/.test(r.j.error), 'лимит исчерпан — 429');
db.used['u-k'] = 0; mode = '429';
r = await call({ action: 'check', problem_id: 'p1', text: 'Какое-то достаточно длинное решение задачи.' });
ok(r.status === 503 && db.used['u-k'] === 0, 'Gemini перегружен — 503, запрос возвращён в лимит');
mode = 'ok';
r = await call({ action: 'check', problem_id: 'p1', text: 'коротко' });
ok(r.status === 400 && db.used['u-k'] === 0, 'check: слишком короткое решение — 400 без списания');
r = await call({ action: 'hint', problem_id: 'nope' });
ok(r.status === 404, 'hint: нет задачи — 404');

// 4. вопрос по теореме и контент из админки
r = await call({ action: 'ask', theorem_id: 'flt', lang: 'en', messages: [{ role: 'model', text: 'hi' }, { role: 'user', text: 'Why p prime?' }] });
ok(r.status === 200 && calls.at(-1)!.system.includes("Fermat's little theorem") === false && calls.at(-1)!.system.includes('Малая теорема Ферма') && calls.at(-1)!.system.includes('in English'), 'ask: теорема в контексте, ответ на английском');
ok(calls.at(-1)!.prompt === 'Why p prime?', 'ask: история начинается с вопроса ученика');
r = await call({ action: 'ask', messages: [{ role: 'user', text: '   ' }] });
ok(r.status === 400, 'ask: пустой вопрос — 400');
resetContent();
r = await call({ action: 'hint', problem_id: 'x-new' }, 'tok-a');
ok(r.status === 200 && calls.at(-1)!.prompt.includes('Новая задача из админки') && r.j.left === null, 'hint по задаче из админки; у админа без лимита');

// 5. без ключа
Deno.env.delete('GEMINI_API_KEY');
const before = db.used['u-k'];
r = await call({ action: 'ask', lang: 'kk', messages: [{ role: 'user', text: 'Сұрақ' }] });
ok(r.status === 503 && r.j.error.includes('GEMINI_API_KEY') && db.used['u-k'] === before, 'нет ключа — понятная ошибка, лимит не тратится');

console.log(fails ? `${fails} FAILED` : 'ALL OK');
Deno.exit(fails ? 1 : 0);
