// Sample data for the browser tests (made-up numbers, dates relative to today).
(function () {
  const d = n => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA');
  const ts = (n, h = 21) => d(n) + 'T' + String(h).padStart(2, '0') + ':05:00+05:30';
  const OWNER = { id: 'u-owner', email: 'owner@test', };
  const WORKER = { id: 'u-worker', email: 'worker@test' };
  const entries = [];
  let bal = 18000;
  for (let n = 12; n >= 1; n--) {
    const day = new Date(Date.now() - n * 864e5);
    if (day.getDay() === 0) continue; // Sunday off
    bal += 400 + (n % 3) * 150;
    const sbi = Math.round(bal * 0.45), mp = Math.round(bal * 0.2), fino = Math.round(bal * 0.15), cash = bal - sbi - mp - fino;
    entries.push({ id: 'e' + n, business_date: d(n), created_by: WORKER.id, created_at: ts(n), updated_at: ts(n), sbi, mp_online: mp, fino, cash, total_balance: bal,
      sbi_tx: n % 4 ? 'status icon 1,000.00 ₹ 9,000.00' : '', mp_tx: n % 4 ? 'Commission 12' : '', fino_tx: n % 4 ? '2000+300 -1500' : '', remarks: n === 2 ? 'Printer ink bought' : '',
      status: n > 3 ? 'approved' : n === 3 ? 'correction_required' : 'submitted', correction_note: n === 3 ? 'Cash looks short, please recount.' : null,
      approved_by: n > 3 ? OWNER.id : null, approved_at: n > 3 ? ts(n - 1, 10) : null, profit_taken: n === 6 ? 2000 : 0, owner_adjustment: 0, ai_result: n === 5 ? { sbi_cust: 6, expected: 900, verdict: 'ok' } : null });
    if (n === 6) bal -= 2000;
  }
  window.__FIXTURES__ = {
    users: { owner: OWNER, worker: WORKER },
    tables: {
      profiles: [{ id: OWNER.id, display_name: 'Archit', role: 'owner' }, { id: WORKER.id, display_name: 'Ramesh', role: 'worker' }],
      daily_entries: entries,
      entry_history: [],
      given_records: [
        { id: 'g1', created_by: WORKER.id, created_at: ts(9, 12), person_name: 'Sunil', amount: 1500, note: 'Fees', status: 'given', direction: 'given', party: 'other', returned_at: null, return_note: null, settled_at: null },
        { id: 'g2', created_by: WORKER.id, created_at: ts(4, 12), person_name: 'Meena', amount: 800, note: null, status: 'returned', direction: 'given', party: 'other', returned_at: ts(1, 12), return_note: 'day:' + d(1), settled_at: null },
        { id: 'g3', created_by: OWNER.id, created_at: ts(8, 12), person_name: 'Owner', amount: 5000, note: 'Top-up', status: 'given', direction: 'taken', party: 'owner', returned_at: null, return_note: null, settled_at: null }
      ],
      expenses: [
        { id: 'x1', expense_date: d(5), amount: 250, category: 'Tea / Food', paid_from: 'shop', note: 'Tea', created_by: OWNER.id, created_at: ts(5) },
        { id: 'x2', expense_date: d(20), amount: 6000, category: 'Rent', paid_from: 'owner', note: null, created_by: OWNER.id, created_at: ts(20) }
      ],
      monthly_plan: [], monthly_summary: [],
      app_data: [{ key: 'offdays', value: { days: {} }, updated_at: ts(30) }]
    }
  };
})();
