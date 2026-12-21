// Поддельный supabase-js для локальных тестов (без сети). Таблицы — в памяти, window.__DB.
// window.__AUTH: { session: null | {user:{id}}, signUp(args), signIn(args) } — переопределяется тестом.
(function () {
  const db = window.__DB = window.__DB || { profiles: [] };
  const calls = window.__CALLS = [];
  let seq = 100;
  const rpcs = Object.assign({ username_available: (a, d) => !d.profiles.some(p => p.username === a.p_username) }, window.__RPC || {});
  function q(table) {
    let filters = [], ord = null, op = 'select', payload = null, single = false, rng = null, cols = null, conflict = ['id'];
    const b = {
      select(c) { if (op === 'select') cols = c; return b; },
      order(k, o) { if (!ord) ord = [k, o?.ascending !== false]; return b; },
      limit(n) { rng = [0, n - 1]; return b; }, range(a, z) { rng = [a, z]; return b; },
      eq(k, v) { filters.push(r => r[k] === v); return b; }, in(k, v) { filters.push(r => v.includes(r[k])); return b; },
      gte(k, v) { filters.push(r => r[k] >= v); return b; }, lt(k, v) { filters.push(r => r[k] < v); return b; },
      maybeSingle() { single = true; return b; }, single() { single = true; return b; },
      insert(v) { op = 'insert'; payload = v; return b; }, update(v) { op = 'update'; payload = v; return b; },
      upsert(v, o) { op = 'upsert'; payload = v; conflict = (o?.onConflict || 'id').split(',').map(x => x.trim()); return b; }, delete() { op = 'delete'; return b; },
      then(ok, no) { return Promise.resolve(run()).then(ok, no); }
    };
    function run() {
      calls.push({ table, op, payload });
      if (!(table in db)) return { data: null, error: { code: 'PGRST205', message: `Could not find the table 'public.${table}'` } };
      const m = r => filters.every(f => f(r));
      if (op === 'insert' || op === 'upsert') {
        const made = [].concat(payload).map(v => { const old = op === 'upsert' && conflict.every(k => v[k] != null) && db[table].find(r => conflict.every(k => r[k] === v[k]));
          if (old) return Object.assign(old, v); const r = { id: ++seq, created_at: new Date().toISOString(), ...v }; db[table].push(r); return r; });
        return { data: single ? made[0] : made, error: null };
      }
      if (op === 'update') { db[table].filter(m).forEach(r => Object.assign(r, payload)); return { data: null, error: null }; }
      if (op === 'delete') { db[table] = db[table].filter(r => !m(r)); return { data: null, error: null }; }
      let out = db[table].filter(m).map(r => ({ ...r }));
      if (ord) out.sort((a, c) => (a[ord[0]] > c[ord[0]] ? 1 : -1) * (ord[1] ? 1 : -1));
      if (rng) out = out.slice(rng[0], rng[1] + 1);
      return { data: single ? out[0] || null : out, error: null };
    }
    return b;
  }
  const A = window.__AUTH = Object.assign({ session: null }, window.__AUTH || {});
  try { const s = sessionStorage.getItem('__mock_session'); if (s) A.session = JSON.parse(s); } catch {}
  const save = () => { try { A.session ? sessionStorage.setItem('__mock_session', JSON.stringify(A.session)) : sessionStorage.removeItem('__mock_session'); } catch {} };
  const auth = {
    getSession: async () => ({ data: { session: A.session } }),
    onAuthStateChange() { return { data: { subscription: { unsubscribe() {} } } }; },
    signUp: async args => {
      calls.push({ auth: 'signUp', args });
      if (A.signUp) { const r = await A.signUp(args); if (r.error) return r; }
      const id = 'u' + (++seq), md = args.options?.data || {};
      db.profiles.push({ id, username: md.username, display_name: md.display_name || md.username, lang: md.lang || 'ru', grade: md.grade ?? null, is_admin: ['kuanysh', 'aldiyar'].includes(md.username) });
      A.session = { user: { id } }; save();
      return { data: { session: A.session, user: A.session.user }, error: null };
    },
    signInWithPassword: async args => {
      calls.push({ auth: 'signIn', args });
      if (A.signIn) { const r = await A.signIn(args); if (r.error) return r; }
      const u = args.email.split('@')[0], p = db.profiles.find(x => x.username === u);
      if (!p) return { data: {}, error: { message: 'Invalid login credentials' } };
      A.session = { user: { id: p.id } }; save();
      return { data: { session: A.session }, error: null };
    },
    signOut: async () => { A.session = null; save(); return {}; }
  };
  window.supabase = { createClient: () => ({
    from: q, auth,
    rpc: async (n, a) => { calls.push({ rpc: n, args: a });
      if (!(n in rpcs)) return { data: null, error: { message: 'no rpc ' + n } };
      try { return { data: typeof rpcs[n] === 'function' ? await rpcs[n](a, db) : rpcs[n], error: null }; }
      catch (e) { return { data: null, error: { message: e.message } }; } },
    // window.__FN(body) → { data } | { error: 'текст' }; ошибка приходит как FunctionsHttpError с context.json()
    functions: { invoke: async (n, o) => { calls.push({ fn: n, body: o?.body });
      if (!window.__FN) return { data: null, error: { message: 'no functions in mock' } };
      const r = await window.__FN(o?.body || {});
      return r.error ? { data: null, error: { message: 'Edge Function returned a non-2xx status code', context: { json: async () => ({ error: r.error }) } } } : { data: r.data, error: null }; } }
  }) };
})();
