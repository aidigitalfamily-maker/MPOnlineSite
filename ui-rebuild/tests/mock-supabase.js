// In-browser fake of the parts of supabase-js v2 that ../app.js uses.
// Used ONLY by the tests (served in place of the CDN script). It keeps data in memory,
// so the real engine runs end-to-end without touching the live database.
(function () {
  const FX = window.__FIXTURES__;
  const db = JSON.parse(JSON.stringify(FX.tables));
  const log = (window.__SB_LOG__ = []);
  let session = null;
  const who = localStorage.getItem('mockUser');
  if (who && FX.users[who]) session = { user: FX.users[who] };
  const listeners = [];
  const uuid = () => 'id-' + Math.random().toString(36).slice(2, 10);
  const pick = (row, cols) => { if (!cols || cols === '*') return { ...row }; const o = {}; cols.split(',').map(s => s.trim()).forEach(c => (o[c] = row[c])); return o; };
  const UNIQUE = { daily_entries: [['created_by', 'business_date']] };
  const KEYS = { app_data: 'key', monthly_plan: 'month', monthly_summary: 'month' };

  class Q {
    constructor(t) { this.t = t; this.f = []; this.ord = []; this.lim = null; this.op = 'select'; this.cols = '*'; this.one = false; this.ret = false; }
    select(c) { if (this.op === 'select') this.cols = c || '*'; else { this.ret = true; this.retCols = c; } return this; }
    insert(r) { this.op = 'insert'; this.payload = Array.isArray(r) ? r : [r]; return this; }
    update(p) { this.op = 'update'; this.payload = p; return this; }
    upsert(r, o) { this.op = 'upsert'; this.payload = Array.isArray(r) ? r : [r]; this.conflict = (o && o.onConflict) || KEYS[this.t] || 'id'; return this; }
    delete() { this.op = 'delete'; return this; }
    eq(k, v) { this.f.push(r => r[k] === v); return this; }
    neq(k, v) { this.f.push(r => r[k] !== v); return this; }
    lt(k, v) { this.f.push(r => r[k] != null && r[k] < v); return this; }
    lte(k, v) { this.f.push(r => r[k] != null && r[k] <= v); return this; }
    gt(k, v) { this.f.push(r => r[k] != null && r[k] > v); return this; }
    gte(k, v) { this.f.push(r => r[k] != null && r[k] >= v); return this; }
    in(k, a) { this.f.push(r => a.includes(r[k])); return this; }
    order(k, o) { this.ord.push([k, !(o && o.ascending === false)]); return this; }
    limit(n) { this.lim = n; return this; }
    single() { this.one = true; return this; }
    then(res, rej) { return Promise.resolve().then(() => this.run()).then(res, rej); }
    run() {
      const T = (db[this.t] = db[this.t] || []);
      log.push({ table: this.t, op: this.op, payload: this.payload });
      const rows = () => T.filter(r => this.f.every(fn => fn(r)));
      if (this.op === 'insert') {
        const out = [];
        for (const p of this.payload) {
          const row = { id: uuid(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...p };
          for (const u of UNIQUE[this.t] || []) if (T.some(r => u.every(k => r[k] === row[k]))) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint' } };
          T.push(row); out.push(row);
        }
        return { data: this.ret ? out.map(r => pick(r, this.retCols)) : null, error: null };
      }
      if (this.op === 'upsert') {
        for (const p of this.payload) { const i = T.findIndex(r => r[this.conflict] === p[this.conflict]); if (i >= 0) T[i] = { ...T[i], ...p }; else T.push({ id: uuid(), ...p }); }
        return { data: null, error: null };
      }
      if (this.op === 'update') { const rs = rows(); rs.forEach(r => Object.assign(r, this.payload)); return { data: this.ret ? rs.map(r => pick(r, this.retCols)) : null, error: null }; }
      if (this.op === 'delete') { const rs = rows(); rs.forEach(r => T.splice(T.indexOf(r), 1)); return { data: rs.map(r => pick(r, this.retCols)), error: null }; }
      let rs = rows();
      for (const [k, asc] of this.ord.slice().reverse()) rs = rs.slice().sort((a, b) => (a[k] < b[k] ? -1 : a[k] > b[k] ? 1 : 0) * (asc ? 1 : -1));
      if (this.lim != null) rs = rs.slice(0, this.lim);
      rs = rs.map(r => pick(r, this.cols));
      if (this.one) return rs.length ? { data: rs[0], error: null } : { data: null, error: { message: 'No rows' } };
      return { data: rs, error: null };
    }
  }

  window.supabase = {
    createClient() {
      return {
        from: t => new Q(t),
        rpc: name => Promise.resolve(name === 'shop_expense_days'
          ? { data: Object.values((db.expenses || []).filter(x => x.paid_from === 'shop').reduce((m, x) => { (m[x.expense_date] = m[x.expense_date] || { expense_date: x.expense_date, amount: 0 }).amount += Number(x.amount); return m; }, {})), error: null }
          : { data: null, error: { message: 'unknown rpc' } }),
        storage: { from: () => ({ upload: async () => ({ data: {}, error: null }), createSignedUrl: async () => ({ data: { signedUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }, error: null }) }) },
        auth: {
          getSession: async () => ({ data: { session } }),
          onAuthStateChange: cb => { listeners.push(cb); return { data: { subscription: { unsubscribe() {} } } }; },
          signInWithPassword: async ({ email, password }) => {
            const u = Object.values(FX.users).find(x => x.email === email);
            if (!u || password !== 'test') return { data: { user: null }, error: { message: 'Invalid login credentials' } };
            session = { user: u }; localStorage.setItem('mockUser', Object.keys(FX.users).find(k => FX.users[k] === u));
            setTimeout(() => listeners.forEach(l => l('SIGNED_IN', session)), 0);
            return { data: { user: u, session }, error: null };
          },
          signOut: async () => { session = null; localStorage.removeItem('mockUser'); listeners.forEach(l => l('SIGNED_OUT', null)); return { error: null }; }
        }
      };
    }
  };
  window.__DB__ = db;
})();
