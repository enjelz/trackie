'use strict';

/* =========================================================
   Budget Tracker v2 — offline-first PWA
   Everything is stored on this device (localStorage).
   ========================================================= */

const STORAGE_KEY = 'budget-tracker-v1';
const APP_VERSION = '2.0.0';

const PALETTE = ['#ec4899', '#a78bfa', '#fb923c', '#34d399', '#60a5fa', '#f43f5e', '#c084fc',
  '#fbbf24', '#2dd4bf', '#f472b6', '#818cf8', '#fda4af', '#a3e635', '#e879f9'];

const ACCOUNT_TYPES = {
  cash: { label: 'Cash', icon: '👛' },
  ewallet: { label: 'E-wallet', icon: '📱' },
  bank: { label: 'Bank', icon: '🏦' },
  credit: { label: 'Credit card', icon: '💳' },
  other: { label: 'Other', icon: '💼' },
};

const FREQS = { weekly: 'Weekly', biweekly: 'Every 2 weeks', monthly: 'Monthly', quarterly: 'Every 3 months', yearly: 'Yearly' };

const DEFAULT_EXPENSE = [
  ['Food', '🍽️', [['Groceries', '🛒'], ['Dining out', '🍜'], ['Coffee & snacks', '🧋']]],
  ['Transport', '🚗', [['Commute', '🚌'], ['Fuel', '⛽'], ['Ride-hailing', '🚕']]],
  ['Bills & Utilities', '💡', [['Electricity', '⚡'], ['Water', '💧'], ['Internet & phone', '📶']]],
  ['Home', '🏡', [['Rent', '🔑'], ['Household', '🧺']]],
  ['Shopping', '🛍️', [['Clothes', '👗'], ['Beauty & self-care', '💅']]],
  ['Health', '🩺', [['Medicine', '💊'], ['Check-ups', '🏥']]],
  ['Fun', '🎀', [['Subscriptions', '📺'], ['Hobbies', '🎨'], ['Going out', '🎉']]],
  ['Education', '📚', []],
  ['Gifts & giving', '🎁', []],
  ['Other', '📦', []],
];
const DEFAULT_INCOME = [['Salary', '💼'], ['Side hustle', '💻'], ['Gifts received', '💝'], ['Other income', '💰']];

const CURRENCIES = [
  ['PHP', 'Philippine Peso'], ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'],
  ['INR', 'Indian Rupee'], ['JPY', 'Japanese Yen'], ['CNY', 'Chinese Yuan'], ['AUD', 'Australian Dollar'],
  ['CAD', 'Canadian Dollar'], ['SGD', 'Singapore Dollar'], ['HKD', 'Hong Kong Dollar'], ['MYR', 'Malaysian Ringgit'],
  ['IDR', 'Indonesian Rupiah'], ['THB', 'Thai Baht'], ['VND', 'Vietnamese Dong'], ['KRW', 'South Korean Won'],
  ['AED', 'UAE Dirham'], ['SAR', 'Saudi Riyal'], ['CHF', 'Swiss Franc'], ['SEK', 'Swedish Krona'],
  ['NOK', 'Norwegian Krone'], ['DKK', 'Danish Krone'], ['PLN', 'Polish Zloty'], ['NZD', 'New Zealand Dollar'],
  ['ZAR', 'South African Rand'], ['NGN', 'Nigerian Naira'], ['BRL', 'Brazilian Real'], ['MXN', 'Mexican Peso'],
];

/* ---------- Helpers ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const num = (v) => round2(parseFloat(v));
const pad = (n) => String(n).padStart(2, '0');
const sum = (arr, f) => round2(arr.reduce((s, x) => s + f(x), 0));

const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayISO = () => toISO(new Date());
const monthOf = (iso) => iso.slice(0, 7);
const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
function parseISO(iso) { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d || 1); }
function addDays(iso, n) { const d = parseISO(iso); d.setDate(d.getDate() + n); return toISO(d); }
function addMonths(key, n) { const [y, m] = key.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; }
function addMonthsKeepDay(iso, n, day) {
  const [y, m] = iso.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  const dim = daysInMonth(d.getFullYear(), d.getMonth() + 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(Math.min(day, dim))}`;
}
const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
const shortDate = (iso) => parseISO(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
const monthLabel = (key, style = 'long') => parseISO(key + '-01').toLocaleDateString(undefined, { month: style, year: 'numeric' });
const monthShort = (key) => parseISO(key + '-01').toLocaleDateString(undefined, { month: 'short' });
function dayLabel(iso) {
  const t = todayISO();
  if (iso === t) return 'Today';
  if (iso === addDays(t, -1)) return 'Yesterday';
  if (iso === addDays(t, 1)) return 'Tomorrow';
  return parseISO(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
function dueLabel(iso) {
  const d = daysBetween(todayISO(), iso);
  if (d < 0) return `Overdue · ${shortDate(iso)}`;
  if (d === 0) return 'Due today';
  if (d === 1) return 'Due tomorrow';
  return `In ${d} days · ${shortDate(iso)}`;
}

let fmtCache = null;
function fmt(n, opts = {}) {
  const cur = state.settings.currency;
  if (!fmtCache || fmtCache.cur !== cur) {
    let f;
    try { f = new Intl.NumberFormat(undefined, { style: 'currency', currency: cur }); }
    catch { f = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
    fmtCache = { cur, f };
  }
  const v = round2(n);
  const s = fmtCache.f.format(Math.abs(v));
  if (opts.sign && v > 0) return '+' + s;
  if (v < 0) return '−' + s;
  return s;
}
function compact(n) {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency, notation: 'compact', maximumFractionDigits: 1 }).format(n); }
  catch { return String(Math.round(n)); }
}

/* ---------- State ---------- */
function defaultCategories() {
  const cats = [];
  DEFAULT_EXPENSE.forEach(([name, icon, subs], i) => {
    const id = 'g' + (i + 1), color = PALETTE[i % PALETTE.length];
    cats.push({ id, name, icon, color, type: 'expense', parentId: null });
    subs.forEach(([n, ic], j) => cats.push({ id: `${id}s${j + 1}`, name: n, icon: ic, color, type: 'expense', parentId: id }));
  });
  DEFAULT_INCOME.forEach(([name, icon], i) =>
    cats.push({ id: 'i' + (i + 1), name, icon, color: PALETTE[(i + 3) % PALETTE.length], type: 'income', parentId: null }));
  return cats;
}
const defaultAccounts = () => [
  { id: 'a1', name: 'Cash', type: 'cash', icon: '👛', opening: 0 },
  { id: 'a2', name: 'E-wallet', type: 'ewallet', icon: '📱', opening: 0 },
  { id: 'a3', name: 'Bank', type: 'bank', icon: '🏦', opening: 0 },
];
function defaultState() {
  return {
    version: 2,
    settings: { currency: 'USD', theme: 'system', onboarded: false, weekStart: 1, expectedIncome: 0, lastAccountId: 'a1', dismissed: [] },
    accounts: defaultAccounts(),
    categories: defaultCategories(),
    budgets: {}, moves: [], goals: [], debts: [], recurring: [], transactions: [],
  };
}

function migrateV1(s) {
  return {
    ...s,
    version: 2,
    accounts: defaultAccounts(),
    categories: (s.categories || []).map((c) => ({ ...c, parentId: null })),
    transactions: (s.transactions || []).map((t) => ({ ...t, accountId: 'a1' })),
    budgets: Object.fromEntries(Object.entries(s.budgets || {}).filter(([, v]) => Number(v) > 0)
      .map(([k, v]) => [k, { period: 'monthly', mode: 'fixed', value: Number(v), rollover: false, subs: {}, since: '2000-01-01' }])),
  };
}

function normalize(s) {
  const d = defaultState();
  if (!s || typeof s !== 'object') return d;
  if (!s.version || s.version < 2) s = migrateV1(s);
  const arr = (x) => (Array.isArray(x) ? x.filter((o) => o && typeof o === 'object' && o.id) : []);
  const out = {
    version: 2,
    settings: { ...d.settings, ...(s.settings || {}) },
    accounts: arr(s.accounts).filter((a) => a.name),
    categories: arr(s.categories).filter((c) => c.name && (c.type === 'income' || c.type === 'expense')),
    budgets: s.budgets && typeof s.budgets === 'object' ? s.budgets : {},
    moves: arr(s.moves), goals: arr(s.goals), debts: arr(s.debts), recurring: arr(s.recurring),
    transactions: arr(s.transactions)
      .filter((t) => Number.isFinite(Number(t.amount)) && /^\d{4}-\d{2}-\d{2}$/.test(t.date))
      .map((t) => ({ ...t, amount: round2(t.amount) })),
  };
  if (!Array.isArray(out.settings.dismissed)) out.settings.dismissed = [];
  if (!out.accounts.length) out.accounts = defaultAccounts();
  for (const type of ['expense', 'income']) {
    if (!out.categories.some((c) => c.type === type)) out.categories.push(...d.categories.filter((c) => c.type === type));
  }
  const catIds = new Set(out.categories.map((c) => c.id));
  for (const k of Object.keys(out.budgets)) {
    const b = out.budgets[k];
    if (!catIds.has(k) || !b || typeof b !== 'object') { delete out.budgets[k]; continue; }
    b.subs = b.subs && typeof b.subs === 'object' ? b.subs : {};
  }
  return out;
}

function load() {
  try { const raw = localStorage.getItem(STORAGE_KEY); return raw ? normalize(JSON.parse(raw)) : defaultState(); }
  catch { return defaultState(); }
}
function save() {
  invalidate();
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { toast('Could not save — device storage may be full'); }
}

let state = load();
const ui = {
  tab: 'home',
  walletSeg: 'accounts',
  filter: { q: '', type: 'all', cat: 'all', account: 'all', month: 'all' },
};

/* ---------- Lookups ---------- */
const catById = (id) => state.categories.find((c) => c.id === id);
const accById = (id) => state.accounts.find((a) => a.id === id);
const goalById = (id) => state.goals.find((g) => g.id === id);
const debtById = (id) => state.debts.find((d) => d.id === id);
const recById = (id) => state.recurring.find((r) => r.id === id);
const groupsOf = (type) => state.categories.filter((c) => c.type === type && !c.parentId);
const childrenOf = (gid) => state.categories.filter((c) => c.parentId === gid);
const groupId = (catId) => { const c = catById(catId); return c ? (c.parentId || c.id) : null; };
const activeAccounts = () => state.accounts.filter((a) => !a.archived);
function lastAccount() {
  const id = state.settings.lastAccountId;
  return accById(id) && !accById(id).archived ? id : activeAccounts()[0]?.id;
}
const UNKNOWN_CAT = { name: 'Uncategorized', icon: '❔', color: '#999' };

/* ---------- Derived data (memoized per change) ---------- */
let memo = new Map();
function invalidate() { memo = new Map(); }

function effects(t) {
  switch (t.type) {
    case 'income': return [[t.accountId, t.amount]];
    case 'expense': return [[t.accountId, -t.amount]];
    case 'transfer': return [[t.accountId, -t.amount], [t.toAccountId, t.amount]];
    case 'save': return t.accountId ? [[t.accountId, t.flow === 'out' ? t.amount : -t.amount]] : [];
    case 'debt': return t.accountId ? [[t.accountId, t.flow === 'in' ? t.amount : -t.amount]] : [];
  }
  return [];
}
function balances() {
  if (memo.has('bal')) return memo.get('bal');
  const bal = {};
  for (const a of state.accounts) bal[a.id] = Number(a.opening) || 0;
  for (const t of state.transactions) for (const [id, v] of effects(t)) if (id in bal) bal[id] += v;
  for (const k in bal) bal[k] = round2(bal[k]);
  memo.set('bal', bal);
  return bal;
}
const totalBalance = () => sum(state.accounts, (a) => balances()[a.id]);
function goalSaved(g) {
  let s = Number(g.initial) || 0;
  for (const t of state.transactions) if (t.type === 'save' && t.goalId === g.id) s += t.flow === 'out' ? -t.amount : t.amount;
  return round2(s);
}
const debtPaid = (d) => sum(state.transactions.filter((t) => t.type === 'debt' && t.debtId === d.id && t.role === 'payment'), (t) => t.amount);
const debtLeft = (d) => round2(Math.max(0, d.total - debtPaid(d)));

function monthTotals(m) {
  let income = 0, expense = 0;
  for (const t of state.transactions) {
    if (!t.date.startsWith(m)) continue;
    if (t.type === 'income') income += t.amount;
    if (t.type === 'expense') expense += t.amount;
  }
  return { income: round2(income), expense: round2(expense) };
}
function spentByGroup(m) {
  const map = {};
  for (const t of state.transactions) if (t.type === 'expense' && t.date.startsWith(m)) {
    const g = groupId(t.catId) || '?';
    map[g] = round2((map[g] || 0) + t.amount);
  }
  return map;
}

/* ---------- Periods ---------- */
function weekStartOf(iso) {
  const d = parseISO(iso);
  const diff = (d.getDay() - (Number(state.settings.weekStart) || 0) + 7) % 7;
  d.setDate(d.getDate() - diff);
  return toISO(d);
}
function periodOf(period, iso) {
  if (period === 'weekly') { const s = weekStartOf(iso); return { key: s, start: s, end: addDays(s, 6) }; }
  const m = iso.slice(0, 7);
  const [y, mm] = m.split('-').map(Number);
  return { key: m, start: m + '-01', end: `${m}-${pad(daysInMonth(y, mm))}` };
}
const prevPeriod = (period, p) => periodOf(period, addDays(p.start, -1));
function periodLabel(period, p) {
  if (period === 'weekly') return `${shortDate(p.start)} – ${shortDate(p.end)}`;
  return monthLabel(p.key);
}

/* ---------- Recurring ---------- */
function nextDate(r, iso) {
  switch (r.freq) {
    case 'weekly': return addDays(iso, 7);
    case 'biweekly': return addDays(iso, 14);
    case 'quarterly': return addMonthsKeepDay(iso, 3, r.day);
    case 'yearly': return addMonthsKeepDay(iso, 12, r.day);
    default: return addMonthsKeepDay(iso, 1, r.day);
  }
}
function occurrences(r, from, to) {
  const out = [];
  let d = r.nextDue, guard = 0;
  while (d <= to && guard++ < 400) { if (d >= from) out.push(d); d = nextDate(r, d); }
  return out;
}
function recTx(r, date) {
  const base = { id: uid(), amount: r.amount, date, note: r.name, accountId: accById(r.accountId) ? r.accountId : lastAccount(), recurringId: r.id, createdAt: Date.now() };
  if (r.type === 'income' || r.type === 'expense') return { ...base, type: r.type, catId: r.catId };
  if (r.type === 'savings') return { ...base, type: 'save', flow: 'in', goalId: r.goalId };
  const d = debtById(r.debtId);
  return { ...base, type: 'debt', debtId: r.debtId, role: 'payment', flow: d && d.kind === 'owed' ? 'in' : 'out' };
}
function recValid(r) {
  if (r.type === 'savings') return !!goalById(r.goalId);
  if (r.type === 'debt') return !!debtById(r.debtId);
  return !!catById(r.catId);
}
function processRecurring() {
  const today = todayISO();
  let n = 0;
  for (const r of state.recurring) {
    if (!r.active || !r.auto || !recValid(r)) continue;
    let guard = 0;
    while (r.nextDue <= today && guard++ < 120) {
      state.transactions.push(recTx(r, r.nextDue));
      r.nextDue = nextDate(r, r.nextDue);
      n++;
    }
  }
  if (n) save();
  return n;
}
function recIcon(r) {
  if (r.type === 'savings') return goalById(r.goalId)?.icon || '🐷';
  if (r.type === 'debt') return '🤝';
  return catById(r.catId)?.icon || '🔁';
}

/* ---------- Budgets ---------- */
function incomeInMonth(m) { return sum(state.transactions.filter((t) => t.type === 'income' && t.date.startsWith(m)), (t) => t.amount); }
function incomeBasis(m) {
  const e = Number(state.settings.expectedIncome) || 0;
  return e > 0 ? { amount: e, source: 'expected' } : { amount: incomeInMonth(m), source: 'actual' };
}
function budgetBase(gid, p) {
  const b = state.budgets[gid];
  if (!b) return 0;
  if (b.mode === 'percent') {
    const monthly = incomeBasis(p.start.slice(0, 7)).amount * (Number(b.value) || 0) / 100;
    return round2(b.period === 'weekly' ? monthly * 12 / 52 : monthly);
  }
  return round2(b.value);
}
function subLimit(gid, subId, p) {
  const s = state.budgets[gid]?.subs?.[subId];
  if (!s || !(Number(s.value) > 0)) return 0;
  return s.mode === 'percent' ? round2(budgetBase(gid, p) * s.value / 100) : round2(s.value);
}
function spentBetween(start, end, pred) {
  return sum(state.transactions.filter((t) => t.type === 'expense' && t.date >= start && t.date <= end && pred(t)), (t) => t.amount);
}
function plannedFor(pred, p) {
  let s = 0;
  for (const r of state.recurring) {
    if (!r.active || r.type !== 'expense' || !pred(r.catId)) continue;
    s += occurrences(r, p.start, p.end).length * r.amount;
  }
  return round2(s);
}
function budgetStats(gid, p) {
  const key = `b|${gid}|${p.key}`;
  if (memo.has(key)) return memo.get(key);
  const b = state.budgets[gid];
  const base = budgetBase(gid, p);
  let carry = 0;
  if (b.rollover) {
    const pp = prevPeriod(b.period, p);
    if (pp.start >= (b.since || p.start)) carry = Math.max(0, budgetStats(gid, pp).left);
  }
  let mIn = 0, mOut = 0;
  for (const m of state.moves) {
    if (m.toKind === 'budget' && m.toId === gid && m.toPeriod === p.key) mIn += m.amount;
    if (m.budgetId === gid && m.period === p.key) mOut += m.amount;
  }
  const available = round2(base + carry + mIn - mOut);
  const spent = spentBetween(p.start, p.end, (t) => groupId(t.catId) === gid);
  const left = round2(available - spent);
  const planned = plannedFor((c) => groupId(c) === gid, p);
  const today = todayISO();
  const daysLeft = today > p.end ? 0 : daysBetween(today < p.start ? p.start : today, p.end) + 1;
  const spendable = round2(left - planned);
  const res = {
    gid, b, p, base, carry: round2(carry), mIn: round2(mIn), mOut: round2(mOut), available, spent, left, planned, spendable, daysLeft,
    perDay: daysLeft ? round2(Math.max(0, spendable) / daysLeft) : 0,
    pct: available > 0 ? (spent / available) * 100 : (spent > 0 ? 100 : 0),
  };
  memo.set(key, res);
  return res;
}
const currentStats = (gid) => budgetStats(gid, periodOf(state.budgets[gid].period, todayISO()));
const budgetIds = () => Object.keys(state.budgets).filter((id) => catById(id));
function pctClass(pct) { return pct > 100 ? 'over' : pct >= 80 ? 'warn' : ''; }

function leftoverPrompts() {
  const out = [];
  for (const gid of budgetIds()) {
    const b = state.budgets[gid];
    if (b.rollover) continue;
    const pp = prevPeriod(b.period, periodOf(b.period, todayISO()));
    if (pp.start < (b.since || '9999')) continue;
    const st = budgetStats(gid, pp);
    if (st.left > 0.009 && !state.settings.dismissed.includes(`${gid}|${pp.key}`)) out.push(st);
  }
  return out;
}

/* ---------- Theme ---------- */
function applyTheme() {
  const t = state.settings.theme;
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  $('meta[name="theme-color"]').setAttribute('content', dark ? '#1b1219' : '#fff7f9');
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, undo) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button type="button" id="toast-undo">Undo</button>' : ''}`;
  el.classList.add('show');
  el.classList.toggle('interactive', !!undo);
  if (undo) $('#toast-undo').onclick = () => { undo(); el.classList.remove('show'); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), undo ? 5000 : 2400);
}

/* ---------- Bottom sheet ---------- */
let sheetOpen = false;
function openSheet(title, html, onMount) {
  const root = $('#sheet-root');
  root.innerHTML = `
    <div class="backdrop">
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grab"></div>
        <div class="sheet-head"><h3>${esc(title)}</h3><button type="button" class="x-btn" data-sheet-close aria-label="Close">×</button></div>
        ${html}
      </div>
    </div>`;
  const backdrop = $('.backdrop', root);
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop || e.target.closest('[data-sheet-close]')) closeSheet(); });
  if (!sheetOpen) { sheetOpen = true; history.pushState({ sheet: true }, ''); }
  const sheet = $('.sheet', root);
  onMount && onMount(sheet);
}
function closeSheet(fromPop = false) {
  if (!sheetOpen) return;
  sheetOpen = false;
  $('#sheet-root').innerHTML = '';
  if (!fromPop && history.state && history.state.sheet) history.back();
}
window.addEventListener('popstate', () => { if (sheetOpen) closeSheet(true); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

function bindSeg(el, cb) {
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    $$('button[data-v]', el).forEach((x) => x.classList.toggle('on', x === b));
    cb(b.dataset.v);
  });
}
const seg = (opts, current, id, cls = '') => `<div class="segmented ${cls}" id="${id}" style="grid-template-columns:repeat(${opts.length},1fr)">
  ${opts.map(([v, label]) => `<button type="button" data-v="${v}" class="${v === current ? 'on' : ''}">${label}</button>`).join('')}</div>`;
const sw = (id, label, desc, checked) => `<label class="switch-row"><span>${label}${desc ? `<small>${desc}</small>` : ''}</span>
  <input type="checkbox" class="switch" id="${id}" ${checked ? 'checked' : ''}></label>`;

function accountOptions(selected, { none } = {}) {
  return (none ? `<option value="">${esc(none)}</option>` : '') +
    state.accounts.filter((a) => !a.archived || a.id === selected)
      .map((a) => `<option value="${a.id}" ${a.id === selected ? 'selected' : ''}>${esc(a.icon)} ${esc(a.name)}</option>`).join('');
}
function catOptions(type, selected) {
  return groupsOf(type).map((g) => `<option value="${g.id}" ${g.id === selected ? 'selected' : ''}>${esc(g.icon)} ${esc(g.name)}</option>` +
    childrenOf(g.id).map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>    ${esc(s.icon)} ${esc(s.name)}</option>`).join('')).join('');
}

/* ---------- Render ---------- */
function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning ☀️' : h < 18 ? 'Good afternoon 🌷' : 'Good evening 🌙';
}
const TITLES = { activity: 'Activity', budgets: 'Budgets', wallet: 'Wallet', more: 'More' };

function render() {
  invalidate();
  $('#title').textContent = ui.tab === 'home' ? greeting() : TITLES[ui.tab];
  $('#subtitle').textContent = ui.tab === 'home'
    ? new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : '';
  $$('.tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === ui.tab));
  document.body.classList.toggle('no-fab', ui.tab === 'more');
  $('#view').innerHTML = { home: viewHome, activity: viewActivity, budgets: viewBudgets, wallet: viewWallet, more: viewMore }[ui.tab]();
  if (ui.tab === 'activity') bindActivityFilters();
}

function txView(t) {
  const acc = accById(t.accountId);
  switch (t.type) {
    case 'income': case 'expense': {
      const c = catById(t.catId) || UNKNOWN_CAT;
      const p = c.parentId ? catById(c.parentId) : null;
      return { icon: c.icon, color: c.color, title: c.name, sub: [p?.name, acc?.name, t.note], amount: t.type === 'income' ? t.amount : -t.amount, cls: t.type };
    }
    case 'transfer':
      return { icon: '🔁', color: '#a78bfa', title: 'Transfer', sub: [`${acc?.name || '?'} → ${accById(t.toAccountId)?.name || '?'}`, t.note], amount: t.amount, cls: 'neutral', plain: true };
    case 'save': {
      const g = goalById(t.goalId);
      return { icon: g?.icon || '🐷', color: g?.color || '#f472b6', title: g ? g.name : 'Savings',
        sub: [t.flow === 'out' ? `Withdrawn${acc ? ' to ' + acc.name : ''}` : `Saved${acc ? ' from ' + acc.name : ''}`, t.note],
        amount: t.flow === 'out' ? -t.amount : t.amount, cls: 'save' };
    }
    case 'debt': {
      const d = debtById(t.debtId);
      const verb = !d ? 'Debt' : d.kind === 'owed' ? (t.role === 'start' ? 'You lent' : 'Paid you back') : (t.role === 'start' ? 'You borrowed' : 'You paid');
      return { icon: '🤝', color: '#fb923c', title: d ? d.person : 'Debt', sub: [verb, acc?.name, t.note],
        amount: t.flow === 'in' ? t.amount : -t.amount, cls: t.flow === 'in' ? 'income' : 'expense' };
    }
  }
  return { icon: '❔', color: '#999', title: 'Unknown', sub: [], amount: t.amount, cls: '' };
}
function txItem(t, showDate = false) {
  const v = txView(t);
  const sub = [showDate ? dayLabel(t.date) : '', ...v.sub].filter(Boolean).join(' · ');
  return `<li><button class="tx" data-action="edit-tx" data-id="${esc(t.id)}">
    <span class="ic" style="--c:${esc(v.color)}">${esc(v.icon)}</span>
    <span class="meta"><span class="t">${esc(v.title)}${t.recurringId ? ' <span class="tag">🔁</span>' : ''}</span><span class="s">${esc(sub)}</span></span>
    <span class="amt ${v.cls}">${v.plain ? fmt(v.amount) : fmt(v.amount, { sign: true })}</span>
  </button></li>`;
}
const sortTx = (list) => list.slice().sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || 0) - (a.createdAt || 0));

function bar(pct, cls = '') {
  return `<div class="bar"><i class="${cls}" style="width:${Math.max(0, Math.min(pct, 100)).toFixed(1)}%"></i></div>`;
}

/* ===================== HOME ===================== */
function viewHome() {
  const m = monthOf(todayISO());
  const mt = monthTotals(m);
  const saved = sum(state.goals, goalSaved);
  const owed = sum(state.debts.filter((d) => d.kind === 'owed'), debtLeft);
  const owe = sum(state.debts.filter((d) => d.kind === 'debt'), debtLeft);
  const recent = sortTx(state.transactions).slice(0, 5);

  return `
    <section class="hero">
      <div class="label">Total balance</div>
      <div class="big">${fmt(totalBalance())}</div>
      <div class="split">
        <div class="pill"><div class="label">↓ In this month</div><div class="v">${fmt(mt.income)}</div></div>
        <div class="pill"><div class="label">↑ Out this month</div><div class="v">${fmt(mt.expense)}</div></div>
      </div>
    </section>

    <section class="tiles">
      <button class="tile" data-action="go-wallet" data-seg="savings"><span class="ti">🐷</span><span class="tl">Savings</span><b>${fmt(saved)}</b></button>
      <button class="tile" data-action="go-wallet" data-seg="debts"><span class="ti">💌</span><span class="tl">Owed to you</span><b class="income">${fmt(owed)}</b></button>
      <button class="tile" data-action="go-wallet" data-seg="debts"><span class="ti">🧾</span><span class="tl">You owe</span><b class="expense">${fmt(owe)}</b></button>
    </section>

    ${leftoverBanners()}
    ${upcomingCard()}
    ${budgetSnapshot()}

    <section class="card">
      <h2>Spending in ${esc(monthLabel(m, 'long').split(' ')[0])}</h2>
      ${donut(spentByGroup(m), mt.expense)}
    </section>

    <section class="card">
      <h2>Last 6 months</h2>
      ${barChart(m)}
    </section>

    <section class="card">
      <div class="card-head"><h2>Recent activity</h2>
        ${state.transactions.length > 5 ? `<button class="link" data-action="go-tab" data-tab="activity">See all</button>` : ''}</div>
      ${recent.length ? `<ul class="tx-list">${recent.map((t) => txItem(t, true)).join('')}</ul>`
        : `<div class="empty">Nothing logged yet.<br>Tap <b>+</b> to add your first expense or income ✨</div>`}
    </section>`;
}

function leftoverBanners() {
  return leftoverPrompts().map((st) => {
    const c = catById(st.gid);
    const when = st.b.period === 'weekly' ? 'last week' : 'last month';
    return `<div class="banner">
      <span class="bi">✨</span>
      <span class="bt"><b>${fmt(st.left)}</b> left over from ${when}'s ${esc(c.icon)} ${esc(c.name)} budget. Move it to savings or another budget?</span>
      <span class="bb">
        <button class="chip on" data-action="move-left" data-id="${st.gid}" data-period="${st.p.key}">Move</button>
        <button class="chip" data-action="keep-left" data-id="${st.gid}" data-period="${st.p.key}">Keep</button>
      </span>
    </div>`;
  }).join('');
}

function upcomingCard() {
  const horizon = addDays(todayISO(), 14);
  const items = state.recurring.filter((r) => r.active && recValid(r) && r.nextDue <= horizon)
    .sort((a, b) => a.nextDue.localeCompare(b.nextDue));
  const body = items.length ? `<ul class="tx-list">${items.map((r) => {
    const overdue = r.nextDue < todayISO();
    const isIn = r.type === 'income' || (r.type === 'debt' && debtById(r.debtId)?.kind === 'owed');
    return `<li><div class="tx">
      <button class="ic" style="--c:${esc(catById(r.catId)?.color || '#c084fc')}" data-action="edit-rec" data-id="${r.id}">${esc(recIcon(r))}</button>
      <button class="meta plain" data-action="edit-rec" data-id="${r.id}"><span class="t">${esc(r.name)}</span>
        <span class="s ${overdue ? 'expense' : ''}">${esc(dueLabel(r.nextDue))}${r.auto ? ' · auto' : ''}</span></button>
      <span class="amt ${isIn ? 'income' : ''}">${fmt(r.amount)}</span>
      ${r.auto && !overdue ? '' : `<button class="chip on small-chip" data-action="rec-pay" data-id="${r.id}">${isIn ? 'Got it' : 'Paid'}</button>`}
    </div></li>`;
  }).join('')}</ul>` : `<div class="empty">No bills due in the next 2 weeks.<br>
      <button class="link" data-action="add-rec">+ Add a recurring payment</button></div>`;
  return `<section class="card">
    <div class="card-head"><h2>Upcoming payments</h2><button class="link" data-action="go-tab" data-tab="more">Manage</button></div>
    ${body}</section>`;
}

function budgetSnapshot() {
  const ids = budgetIds();
  if (!ids.length) {
    return `<section class="card"><div class="card-head"><h2>Budgets</h2></div>
      <div class="empty">Give your money a plan 💗<br><button class="link" data-action="go-tab" data-tab="budgets">Set up a budget</button></div></section>`;
  }
  const rows = ids.map(currentStats).sort((a, b) => b.pct - a.pct).slice(0, 4);
  return `<section class="card">
    <div class="card-head"><h2>Budgets</h2><button class="link" data-action="go-tab" data-tab="budgets">See all</button></div>
    ${rows.map((st) => {
      const c = catById(st.gid);
      return `<button class="mini-budget" data-action="budget-detail" data-id="${st.gid}">
        <div class="row between"><span>${esc(c.icon)} ${esc(c.name)}</span>
          <span class="small ${st.left < 0 ? 'expense' : 'muted'}">${st.left >= 0 ? `${fmt(st.left)} left` : `${fmt(-st.left)} over`} · ${Math.round(st.pct)}%</span></div>
        ${bar(st.pct, pctClass(st.pct))}
      </button>`;
    }).join('')}
  </section>`;
}

function donut(spent, total) {
  const entries = Object.entries(spent).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return `<div class="empty">No expenses yet this month.</div>`;
  let offset = 0;
  const segs = entries.map(([id, v]) => {
    const c = catById(id) || UNKNOWN_CAT;
    const pct = (v / total) * 100;
    const s = `<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${esc(c.color)}" stroke-width="5.4" stroke-linecap="butt"
      stroke-dasharray="${pct.toFixed(3)} ${(100 - pct).toFixed(3)}" stroke-dashoffset="${(25 - offset).toFixed(3)}"></circle>`;
    offset += pct;
    return s;
  }).join('');
  const legend = entries.slice(0, 6).map(([id, v]) => {
    const c = catById(id) || UNKNOWN_CAT;
    return `<li><span class="dot" style="background:${esc(c.color)}"></span><span class="name">${esc(c.icon)} ${esc(c.name)}</span>
      <span class="pct">${Math.round((v / total) * 100)}%</span></li>`;
  }).join('');
  return `<div class="donut-wrap">
    <svg class="donut" viewBox="0 0 42 42" role="img" aria-label="Spending by category">
      <circle r="15.9155" cx="21" cy="21" fill="none" stroke="var(--surface-2)" stroke-width="5.4"></circle>${segs}
      <text x="21" y="19.6" text-anchor="middle" class="c1">Spent</text>
      <text x="21" y="25.4" text-anchor="middle" class="c2">${esc(compact(total))}</text>
    </svg>
    <ul class="legend">${legend}${entries.length > 6 ? `<li class="muted small">+ ${entries.length - 6} more</li>` : ''}</ul>
  </div>`;
}

function barChart(endMonth) {
  const months = [];
  for (let i = 5; i >= 0; i--) months.push(addMonths(endMonth, -i));
  const data = months.map((m) => ({ m, ...monthTotals(m) }));
  const max = Math.max(1, ...data.map((d) => Math.max(d.income, d.expense)));
  const W = 320, H = 150, top = 8, bottom = 22, ch = H - top - bottom, gw = W / 6, bw = 13;
  const grid = [0, 0.5, 1].map((f) => `<line class="grid" x1="0" x2="${W}" y1="${top + ch * (1 - f)}" y2="${top + ch * (1 - f)}"></line>`).join('');
  const bars = data.map((d, i) => {
    const cx = gw * i + gw / 2, hi = (d.income / max) * ch, he = (d.expense / max) * ch;
    return `<rect class="b-in" x="${cx - bw - 1.5}" y="${top + ch - hi}" width="${bw}" height="${hi}" rx="4"><title>Income ${esc(fmt(d.income))}</title></rect>
      <rect class="b-ex" x="${cx + 1.5}" y="${top + ch - he}" width="${bw}" height="${he}" rx="4"><title>Expenses ${esc(fmt(d.expense))}</title></rect>
      <text x="${cx}" y="${H - 6}" text-anchor="middle">${esc(monthShort(d.m))}</text>`;
  }).join('');
  return `<svg class="bars" viewBox="0 0 ${W} ${H}" role="img" aria-label="Income and expenses, last 6 months">${grid}${bars}</svg>
    <div class="chart-key"><span style="--c:var(--income)">Income</span><span style="--c:var(--expense)">Expenses</span>
    <span style="margin-left:auto">Max ${esc(compact(max))}</span></div>`;
}

/* ===================== ACTIVITY ===================== */
const TYPE_FILTERS = [['all', 'All types'], ['expense', 'Expenses'], ['income', 'Income'], ['transfer', 'Transfers'], ['save', 'Savings'], ['debt', 'Owed & debts']];
function viewActivity() {
  const f = ui.filter;
  const months = [...new Set(state.transactions.map((t) => monthOf(t.date)))].sort().reverse();
  return `
    <div class="filters">
      <input class="search" id="f-q" type="search" placeholder="🔍  Search notes, categories, people…" value="${esc(f.q)}" autocomplete="off">
      <div class="two">
        <select class="input" id="f-type">${TYPE_FILTERS.map(([v, l]) => `<option value="${v}" ${f.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select class="input" id="f-month"><option value="all">All time</option>
          ${months.map((m) => `<option value="${m}" ${f.month === m ? 'selected' : ''}>${esc(monthLabel(m, 'short'))}</option>`).join('')}</select>
        <select class="input" id="f-cat"><option value="all">All categories</option>
          <optgroup label="Expenses">${catOptions('expense', f.cat)}</optgroup><optgroup label="Income">${catOptions('income', f.cat)}</optgroup></select>
        <select class="input" id="f-account"><option value="all">All accounts</option>${accountOptions(f.account === 'all' ? '' : f.account)}</select>
      </div>
    </div>
    <div id="tx-results">${activityResults()}</div>`;
}
function activityResults() {
  const f = ui.filter;
  const q = f.q.trim().toLowerCase();
  const list = sortTx(state.transactions.filter((t) => {
    if (f.type !== 'all' && t.type !== f.type) return false;
    if (f.month !== 'all' && monthOf(t.date) !== f.month) return false;
    if (f.account !== 'all' && t.accountId !== f.account && t.toAccountId !== f.account) return false;
    if (f.cat !== 'all' && t.catId !== f.cat && groupId(t.catId) !== f.cat) return false;
    if (q) {
      const v = txView(t);
      const hay = `${v.title} ${v.sub.join(' ')} ${t.amount}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }));
  if (!list.length) {
    return `<div class="card empty">${state.transactions.length ? 'Nothing matches your filters.' : 'No activity yet.<br>Tap <b>+</b> to log your first one ✨'}</div>`;
  }
  const inc = sum(list.filter((t) => t.type === 'income'), (t) => t.amount);
  const exp = sum(list.filter((t) => t.type === 'expense'), (t) => t.amount);
  const groups = [];
  for (const t of list) {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) last.items.push(t); else groups.push({ date: t.date, items: [t] });
  }
  return `<div class="card row between small">
      <span class="muted">${list.length} item${list.length === 1 ? '' : 's'}</span>
      <span><span class="income">${fmt(inc)}</span> in · <span class="expense">${fmt(exp)}</span> out</span>
    </div>
    ${groups.map((g) => `<div class="day-head">${esc(dayLabel(g.date))}</div>
      <div class="card list-card"><ul class="tx-list">${g.items.map((t) => txItem(t)).join('')}</ul></div>`).join('')}`;
}
function bindActivityFilters() {
  const refresh = () => { $('#tx-results').innerHTML = activityResults(); };
  $('#f-q').addEventListener('input', (e) => { ui.filter.q = e.target.value; refresh(); });
  for (const [id, key] of [['f-type', 'type'], ['f-month', 'month'], ['f-cat', 'cat'], ['f-account', 'account']]) {
    $('#' + id).addEventListener('change', (e) => { ui.filter[key] = e.target.value || 'all'; refresh(); });
  }
}

/* ===================== BUDGETS ===================== */
function viewBudgets() {
  const ids = budgetIds();
  const stats = ids.map(currentStats);
  const totalAvail = sum(stats, (s) => s.available);
  const totalSpent = sum(stats, (s) => s.spent);
  const totalLeft = round2(totalAvail - totalSpent);
  const totalPlanned = sum(stats, (s) => s.planned);
  const totalPct = totalAvail > 0 ? (totalSpent / totalAvail) * 100 : 0;
  const unbudgeted = groupsOf('expense').filter((g) => !state.budgets[g.id]);
  const usesPct = ids.some((id) => state.budgets[id].mode === 'percent');
  const basis = incomeBasis(monthOf(todayISO()));

  const card = (st) => {
    const c = catById(st.gid);
    const subs = childrenOf(st.gid);
    const subRows = subs.map((s) => {
      const lim = subLimit(st.gid, s.id, st.p);
      const sp = spentBetween(st.p.start, st.p.end, (t) => t.catId === s.id);
      if (!lim && !sp) return '';
      const pct = lim ? (sp / lim) * 100 : 0;
      return `<div class="sub-row"><span class="sn">${esc(s.icon)} ${esc(s.name)}</span>
        <span class="sv">${fmt(sp)}${lim ? ` <span class="muted">/ ${fmt(lim)}</span>` : ''}</span>
        ${lim ? bar(pct, pctClass(pct)) : ''}</div>`;
    }).join('');
    return `<button class="budget-card" data-action="budget-detail" data-id="${st.gid}">
      <div class="bc-top">
        <span class="ic" style="--c:${esc(c.color)}">${esc(c.icon)}</span>
        <span class="bc-name"><b>${esc(c.name)}</b><span class="muted small">${st.b.period === 'weekly' ? 'Weekly' : 'Monthly'} · ${esc(periodLabel(st.b.period, st.p))}${st.b.mode === 'percent' ? ` · ${st.b.value}% of income` : ''}</span></span>
        <span class="bc-pct ${pctClass(st.pct)}">${Math.round(st.pct)}%</span>
      </div>
      ${bar(st.pct, pctClass(st.pct))}
      <div class="bc-nums">
        <span><span class="muted">Spent</span><b>${fmt(st.spent)}</b></span>
        <span><span class="muted">Budget</span><b>${fmt(st.available)}</b></span>
        <span><span class="muted">${st.left >= 0 ? 'Left' : 'Over'}</span><b class="${st.left < 0 ? 'expense' : 'income'}">${fmt(Math.abs(st.left))}</b></span>
      </div>
      ${st.planned > 0 || st.daysLeft ? `<div class="bc-foot">${st.planned > 0 ? `🔁 ${fmt(st.planned)} in upcoming bills · ` : ''}${st.daysLeft ? `<b>${fmt(Math.max(0, st.spendable))}</b> spendable${st.daysLeft > 1 ? ` · ${fmt(st.perDay)}/day` : ''}` : ''}</div>` : ''}
      ${st.carry > 0 || st.mIn > 0 || st.mOut > 0 ? `<div class="bc-foot muted">${st.carry > 0 ? `↪ ${fmt(st.carry)} rolled over · ` : ''}${st.mIn > 0 ? `+${fmt(st.mIn)} moved in · ` : ''}${st.mOut > 0 ? `−${fmt(st.mOut)} moved out` : ''}</div>` : ''}
      ${subRows ? `<div class="subs">${subRows}</div>` : ''}
    </button>`;
  };

  return `
    ${ids.length ? `<section class="hero soft">
      <div class="label">Left to spend this period</div>
      <div class="big">${fmt(totalLeft)}</div>
      ${bar(totalPct, pctClass(totalPct))}
      <div class="row between small" style="margin-top:8px"><span>${fmt(totalSpent)} spent of ${fmt(totalAvail)}</span><span>${Math.round(totalPct)}% used</span></div>
      ${totalPlanned > 0 ? `<div class="small" style="margin-top:4px">🔁 ${fmt(totalPlanned)} of bills still coming</div>` : ''}
    </section>` : ''}
    ${leftoverBanners()}
    ${usesPct ? `<button class="note-card" data-action="income-basis">💡 Percentage budgets use ${basis.source === 'expected'
      ? `your expected monthly income of <b>${fmt(basis.amount)}</b>` : `income logged this month: <b>${fmt(basis.amount)}</b>`}. <span class="link">Change</span></button>` : ''}
    ${ids.length ? stats.map(card).join('') : `<div class="card empty">No budgets yet 💗<br>Pick a category below to give it a weekly or monthly limit.</div>`}
    ${unbudgeted.length ? `<section class="card">
      <h2>Not budgeted yet</h2>
      ${unbudgeted.map((g) => {
        const sp = spentBetween(monthOf(todayISO()) + '-01', todayISO(), (t) => groupId(t.catId) === g.id);
        return `<div class="cat-row"><span class="ic" style="--c:${esc(g.color)}">${esc(g.icon)}</span>
        <span class="n">${esc(g.name)}${sp ? ` <span class="muted small">· ${fmt(sp)} this month</span>` : ''}</span>
        <button class="chip" data-action="edit-budget" data-id="${g.id}">+ Budget</button></div>`;
      }).join('')}
    </section>` : ''}`;
}

/* ===================== WALLET ===================== */
function viewWallet() {
  const s = ui.walletSeg;
  return `${seg([['accounts', 'Accounts'], ['savings', 'Savings'], ['debts', 'Owed & Debts']], s, 'wallet-seg', 'tabs-seg')}
    ${s === 'accounts' ? viewAccounts() : s === 'savings' ? viewSavings() : viewDebts()}`;
}
function viewAccounts() {
  const bal = balances();
  const list = state.accounts.filter((a) => !a.archived);
  const archived = state.accounts.filter((a) => a.archived);
  const row = (a) => {
    const b = bal[a.id];
    const credit = a.type === 'credit';
    return `<button class="acct" data-action="account-detail" data-id="${a.id}">
      <span class="ic" style="--c:var(--primary)">${esc(a.icon)}</span>
      <span class="meta"><span class="t">${esc(a.name)}</span><span class="s">${esc(ACCOUNT_TYPES[a.type]?.label || 'Account')}</span></span>
      <span class="amt ${b < 0 ? 'expense' : ''}">${credit && b <= 0 ? `${fmt(-b)}<small> owed</small>` : fmt(b)}</span></button>`;
  };
  return `<section class="hero soft"><div class="label">Total across accounts</div><div class="big">${fmt(totalBalance())}</div>
      <div class="btn-row" style="margin-top:6px">
        <button class="btn ghost" data-action="transfer">🔁 Transfer</button>
        <button class="btn ghost" data-action="add-account">+ Account</button></div></section>
    <section class="card list-card">${list.map(row).join('') || '<div class="empty">No accounts</div>'}</section>
    ${archived.length ? `<section class="card list-card"><h2 style="margin-top:12px">Archived</h2>${archived.map(row).join('')}</section>` : ''}
    <p class="muted small center">Tip: add your GCash/Maya wallet, bank, cash and credit cards so every peso has a home.</p>`;
}
function viewSavings() {
  const total = sum(state.goals, goalSaved);
  const card = (g) => {
    const saved = goalSaved(g);
    const pct = g.target > 0 ? (saved / g.target) * 100 : 0;
    let plan = '';
    if (g.target > saved && g.targetDate && g.targetDate > todayISO()) {
      const months = Math.max(1, Math.ceil(daysBetween(todayISO(), g.targetDate) / 30.44));
      plan = `${fmt((g.target - saved) / months)}/month to reach it by ${shortDate(g.targetDate)}`;
    } else if (g.target > 0 && saved >= g.target) plan = 'Goal reached! 🎉';
    return `<button class="goal" data-action="goal-detail" data-id="${g.id}">
      <div class="bc-top"><span class="ic" style="--c:${esc(g.color)}">${esc(g.icon)}</span>
        <span class="bc-name"><b>${esc(g.name)}</b>${g.purpose ? `<span class="muted small">For: ${esc(g.purpose)}</span>` : ''}</span>
        ${g.target > 0 ? `<span class="bc-pct">${Math.round(pct)}%</span>` : ''}</div>
      ${g.target > 0 ? bar(pct, 'goal-bar') : ''}
      <div class="row between small" style="margin-top:8px"><span><b>${fmt(saved)}</b>${g.target > 0 ? ` <span class="muted">of ${fmt(g.target)}</span>` : ''}</span>
        ${g.target > saved ? `<span class="muted">${fmt(g.target - saved)} to go</span>` : ''}</div>
      ${plan ? `<div class="bc-foot">${esc(plan)}</div>` : ''}
    </button>`;
  };
  return `<section class="hero soft"><div class="label">Total saved</div><div class="big">${fmt(total)}</div>
      <button class="btn ghost" data-action="add-goal" style="margin-top:6px">+ New savings goal</button></section>
    ${state.goals.length ? state.goals.map(card).join('') : `<div class="card empty">No savings goals yet 🐷<br>
      Create one — emergency fund, travel, a new phone — and move leftover budget money into it.</div>`}`;
}
function viewDebts() {
  const section = (kind) => {
    const list = state.debts.filter((d) => d.kind === kind)
      .sort((a, b) => (debtLeft(a) === 0) - (debtLeft(b) === 0) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
    const total = sum(list, debtLeft);
    const title = kind === 'owed' ? '💌 Owed to me' : '🧾 I owe';
    return `<section class="card">
      <div class="card-head"><h2>${title}</h2><b class="${kind === 'owed' ? 'income' : 'expense'}">${fmt(total)}</b></div>
      ${list.length ? list.map((d) => {
        const left = debtLeft(d), paid = debtPaid(d);
        const pct = d.total > 0 ? (paid / d.total) * 100 : 0;
        const overdue = left > 0 && d.dueDate && d.dueDate < todayISO();
        return `<button class="debt" data-action="debt-detail" data-id="${d.id}">
          <div class="row between"><span class="t">${esc(d.person)}${left === 0 ? ' <span class="tag ok">Settled ✓</span>' : ''}</span>
            <b>${fmt(left)}</b></div>
          <div class="row between small muted"><span>${esc(d.note || '')}</span>
            <span class="${overdue ? 'expense' : ''}">${d.dueDate ? (overdue ? 'Overdue · ' : 'Due ') + esc(shortDate(d.dueDate)) : ''}</span></div>
          ${bar(pct, 'goal-bar')}
          <div class="small muted" style="margin-top:4px">${fmt(paid)} of ${fmt(d.total)} paid</div>
        </button>`;
      }).join('') : `<div class="empty">${kind === 'owed' ? 'Nobody owes you money right now.' : 'You have no debts recorded. 🎉'}</div>`}
      <button class="btn secondary" data-action="add-debt" data-kind="${kind}">+ ${kind === 'owed' ? 'Someone owes me' : 'I owe someone'}</button>
    </section>`;
  };
  return section('owed') + section('debt');
}

/* ===================== MORE ===================== */
function viewMore() {
  const s = state.settings;
  const recs = state.recurring.slice().sort((a, b) => (b.active - a.active) || a.nextDue.localeCompare(b.nextDue));
  const recMonthly = sum(state.recurring.filter((r) => r.active && r.type === 'expense'), (r) =>
    r.amount * ({ weekly: 52 / 12, biweekly: 26 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 }[r.freq] || 1));

  const catBlock = (type) => groupsOf(type).map((g) => `
    <div class="cat-row"><span class="ic" style="--c:${esc(g.color)}">${esc(g.icon)}</span>
      <button class="n plain" data-action="edit-cat" data-id="${g.id}">${esc(g.name)}</button>
      ${type === 'expense' ? `<button class="chip small-chip" data-action="add-sub" data-id="${g.id}">+ Sub</button>` : ''}</div>
    ${childrenOf(g.id).map((c) => `<div class="cat-row sub"><span class="ic sm" style="--c:${esc(c.color)}">${esc(c.icon)}</span>
      <button class="n plain" data-action="edit-cat" data-id="${c.id}">${esc(c.name)}</button></div>`).join('')}`).join('');

  return `
    <section class="card" id="recurring">
      <div class="card-head"><h2>🔁 Recurring & planned payments</h2></div>
      ${recs.length ? `<ul class="tx-list">${recs.map((r) => `<li><button class="tx" data-action="edit-rec" data-id="${r.id}">
        <span class="ic" style="--c:${esc(catById(r.catId)?.color || '#c084fc')}">${esc(recIcon(r))}</span>
        <span class="meta"><span class="t">${esc(r.name)} ${!r.active ? '<span class="tag">Paused</span>' : r.auto ? '<span class="tag">Auto</span>' : ''}</span>
          <span class="s">${esc(FREQS[r.freq])} · next ${esc(shortDate(r.nextDue))}</span></span>
        <span class="amt ${r.type === 'income' ? 'income' : ''}">${fmt(r.amount)}</span></button></li>`).join('')}</ul>
        <p class="small muted">≈ ${fmt(recMonthly)} in recurring expenses per month</p>`
        : `<div class="empty">Add rent, bills, subscriptions, salary or loan payments. They show up on Home when due and count against your budgets.</div>`}
      <button class="btn secondary" data-action="add-rec">+ Add recurring payment</button>
    </section>

    <section class="card">
      <h2>Expense categories</h2>${catBlock('expense')}
      <h2 style="margin-top:18px">Income categories</h2>${catBlock('income')}
      <button class="btn secondary" style="margin-top:14px" data-action="add-cat">+ Add category</button>
    </section>

    <section class="card">
      <h2>Preferences</h2>
      <div class="setting"><span>Currency</span><select class="input" id="s-currency">${currencyOptions(s.currency)}</select></div>
      <div class="setting"><span>Theme</span><select class="input" id="s-theme">
        ${[['system', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<option value="${v}" ${s.theme === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="setting"><span>Week starts on</span><select class="input" id="s-week">
        ${[[1, 'Monday'], [0, 'Sunday'], [6, 'Saturday']].map(([v, l]) => `<option value="${v}" ${Number(s.weekStart) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="setting"><span>Expected monthly income<small>Used for % budgets</small></span>
        <button class="chip" data-action="income-basis">${s.expectedIncome > 0 ? fmt(s.expectedIncome) : 'Not set'}</button></div>
    </section>

    <section class="card">
      <h2>Backup</h2>
      <p class="muted small" style="margin-top:0">Your data lives only on this phone. Export a backup now and then (e.g. to Google Drive).</p>
      <button class="btn" data-action="export-json">Export backup (.json)</button>
      <button class="btn secondary" data-action="export-csv">Export spreadsheet (.csv)</button>
      <button class="btn secondary" data-action="import">Restore from backup</button>
    </section>

    <section class="card">
      <h2>Danger zone</h2>
      <button class="btn danger" data-action="reset">Delete all data</button>
    </section>
    <p class="muted small center">Budget Tracker v${APP_VERSION} · ${state.transactions.length} entries</p>`;
}
function currencyOptions(selected) {
  const list = CURRENCIES.some(([c]) => c === selected) ? CURRENCIES : [[selected, selected], ...CURRENCIES];
  return list.map(([code, name]) => `<option value="${code}" ${code === selected ? 'selected' : ''}>${code} — ${esc(name)}</option>`).join('');
}

/* ===================== FORMS ===================== */

/* ----- Quick log: expense / income / transfer ----- */
function recentCats(type) {
  const seen = [];
  for (const t of sortTx(state.transactions)) {
    if (t.type === type && catById(t.catId) && !seen.includes(t.catId)) seen.push(t.catId);
    if (seen.length >= 6) break;
  }
  return seen;
}
function openTxForm(tx, opts = {}) {
  if (tx && (tx.type === 'save' || tx.type === 'debt')) return openSimpleTxEdit(tx);
  const editing = !!tx;
  const st = {
    type: tx?.type || opts.type || 'expense',
    catId: tx?.catId || null,
    accountId: tx?.accountId || lastAccount(),
    toAccountId: tx?.toAccountId || null,
  };
  const html = `<form id="q-form" autocomplete="off">
    ${editing && tx.type === 'transfer' ? '' : seg([['expense', 'Expense'], ['income', 'Income'], ['transfer', 'Transfer']], st.type, 'q-type', 'type-seg')}
    <input class="input amount-input" id="q-amount" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0.00"
      value="${tx ? tx.amount : ''}" aria-label="Amount" required>
    <div id="q-cats"></div>
    <div class="field"><span id="q-acc-label">Account</span><div class="chips" id="q-acc"></div></div>
    <div class="field" id="q-to-wrap" hidden><span>To account</span><div class="chips" id="q-to"></div></div>
    <div class="field"><span>Date</span>
      <div class="chips"><button type="button" class="chip" data-d="0">Today</button><button type="button" class="chip" data-d="-1">Yesterday</button>
      <input class="input date-inline" id="q-date" type="date" value="${tx ? tx.date : todayISO()}" required></div></div>
    <label class="field"><span>Note (optional)</span>
      <input class="input" id="q-note" type="text" maxlength="120" placeholder="What was it for?" value="${esc(tx?.note || '')}"></label>
    ${editing ? `<button class="btn" type="submit">Save changes</button>
      <div class="btn-row" style="margin-top:10px"><button class="btn secondary" type="button" id="q-dup">Duplicate</button>
      <button class="btn danger" type="button" id="q-del">Delete</button></div>`
    : `<div class="btn-row"><button class="btn secondary" type="button" id="q-again">Save & add another</button><button class="btn" type="submit">Save</button></div>`}
  </form>`;

  openSheet(editing ? 'Edit entry' : 'Quick add', html, (sh) => {
    const drawCats = () => {
      const wrap = $('#q-cats', sh);
      if (st.type === 'transfer') { wrap.innerHTML = ''; return; }
      const groups = groupsOf(st.type);
      if (!catById(st.catId) || catById(st.catId).type !== st.type) st.catId = null;
      const g = st.catId ? groupId(st.catId) : null;
      const recent = recentCats(st.type).filter((id) => id !== st.catId).slice(0, 5);
      const subs = g ? childrenOf(g) : [];
      wrap.innerHTML = `
        ${recent.length && !editing ? `<div class="field"><span>Recent</span><div class="chips">${recent.map((id) => {
          const c = catById(id); return `<button type="button" class="chip" data-cat="${id}">${esc(c.icon)} ${esc(c.name)}</button>`; }).join('')}</div></div>` : ''}
        <div class="field"><span>Category</span><div class="chips">${groups.map((c) =>
          `<button type="button" class="chip ${c.id === g ? 'on' : ''}" data-cat="${c.id}">${esc(c.icon)} ${esc(c.name)}</button>`).join('')}</div></div>
        ${subs.length ? `<div class="field sub-field"><span>${esc(catById(g).name)} · subcategory</span><div class="chips">
          <button type="button" class="chip ${st.catId === g ? 'on' : ''}" data-cat="${g}">General</button>
          ${subs.map((c) => `<button type="button" class="chip ${c.id === st.catId ? 'on' : ''}" data-cat="${c.id}">${esc(c.icon)} ${esc(c.name)}</button>`).join('')}</div></div>` : ''}`;
    };
    const drawAccounts = () => {
      const accs = state.accounts.filter((a) => !a.archived || a.id === st.accountId || a.id === st.toAccountId);
      const bal = balances();
      const chip = (a, sel, attr) => `<button type="button" class="chip ${a.id === sel ? 'on' : ''}" ${attr}="${a.id}">${esc(a.icon)} ${esc(a.name)} <small>${fmt(bal[a.id])}</small></button>`;
      $('#q-acc', sh).innerHTML = accs.map((a) => chip(a, st.accountId, 'data-acc')).join('');
      $('#q-acc-label', sh).textContent = st.type === 'transfer' ? 'From account' : st.type === 'income' ? 'Received in' : 'Paid with';
      $('#q-to-wrap', sh).hidden = st.type !== 'transfer';
      if (st.type === 'transfer') {
        if (!st.toAccountId || st.toAccountId === st.accountId) st.toAccountId = accs.find((a) => a.id !== st.accountId)?.id || null;
        $('#q-to', sh).innerHTML = accs.filter((a) => a.id !== st.accountId).map((a) => chip(a, st.toAccountId, 'data-to')).join('');
      }
    };
    const draw = () => { sh.querySelector('.amount-input').dataset.type = st.type; drawCats(); drawAccounts(); };
    draw();

    const typeSeg = $('#q-type', sh);
    if (typeSeg) bindSeg(typeSeg, (v) => { st.type = v; draw(); });
    sh.addEventListener('click', (e) => {
      const c = e.target.closest('[data-cat]'); if (c) { st.catId = c.dataset.cat; drawCats(); return; }
      const a = e.target.closest('[data-acc]'); if (a) { st.accountId = a.dataset.acc; drawAccounts(); return; }
      const to = e.target.closest('[data-to]'); if (to) { st.toAccountId = to.dataset.to; drawAccounts(); return; }
      const d = e.target.closest('[data-d]'); if (d) { $('#q-date', sh).value = addDays(todayISO(), Number(d.dataset.d)); }
    });
    if (!editing) setTimeout(() => $('#q-amount', sh).focus(), 250);

    const submit = (again) => {
      const amount = num($('#q-amount', sh).value);
      const date = $('#q-date', sh).value;
      const note = $('#q-note', sh).value.trim();
      if (!(amount > 0)) return toast('Enter an amount greater than zero');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('Pick a date');
      if (!accById(st.accountId)) return toast('Pick an account');
      let data;
      if (st.type === 'transfer') {
        if (!accById(st.toAccountId) || st.toAccountId === st.accountId) return toast('Pick a different account to transfer to');
        data = { type: 'transfer', amount, date, note, accountId: st.accountId, toAccountId: st.toAccountId, catId: undefined };
      } else {
        if (!st.catId) return toast('Pick a category');
        data = { type: st.type, amount, date, note, accountId: st.accountId, catId: st.catId, toAccountId: undefined };
      }
      state.settings.lastAccountId = st.accountId;
      let saved;
      if (editing) { Object.assign(tx, data); saved = tx; }
      else { saved = { id: uid(), ...data, createdAt: Date.now() }; state.transactions.push(saved); }
      save();
      if (opts.onSaved) opts.onSaved(saved);
      render();
      if (again) {
        $('#q-amount', sh).value = ''; $('#q-note', sh).value = '';
        drawCats(); drawAccounts(); $('#q-amount', sh).focus();
        toast(`Saved ${fmt(amount)} ✓`);
      } else {
        closeSheet();
        toast(editing ? 'Saved' : `${st.type === 'income' ? 'Income' : st.type === 'transfer' ? 'Transfer' : 'Expense'} added ✓`);
      }
    };
    $('#q-form', sh).addEventListener('submit', (e) => { e.preventDefault(); submit(false); });
    $('#q-again', sh)?.addEventListener('click', () => { if ($('#q-form', sh).reportValidity()) submit(true); });

    if (editing) {
      $('#q-del', sh).addEventListener('click', () => deleteTx(tx));
      $('#q-dup', sh).addEventListener('click', () => {
        const copy = { ...tx, id: uid(), date: todayISO(), createdAt: Date.now() };
        delete copy.recurringId;
        state.transactions.push(copy);
        save(); closeSheet(); render(); toast("Duplicated with today's date");
      });
    }
  });
}

function deleteTx(tx) {
  if (!confirm('Delete this entry?')) return;
  state.transactions = state.transactions.filter((t) => t.id !== tx.id);
  state.moves = state.moves.filter((m) => m.txId !== tx.id);
  save(); closeSheet(); render(); toast('Deleted');
}

function openSimpleTxEdit(tx) {
  const v = txView(tx);
  openSheet(`Edit · ${v.title}`, `<form id="e-form">
    <input class="input amount-input" id="e-amount" type="number" inputmode="decimal" step="0.01" min="0.01" value="${tx.amount}" required>
    <label class="field"><span>Account</span><select class="input" id="e-acc">${accountOptions(tx.accountId || '', { none: 'No account (just record it)' })}</select></label>
    <label class="field"><span>Date</span><input class="input" id="e-date" type="date" value="${tx.date}" required></label>
    <label class="field"><span>Note</span><input class="input" id="e-note" maxlength="120" value="${esc(tx.note || '')}"></label>
    <button class="btn" type="submit">Save changes</button>
    <button class="btn danger" type="button" id="e-del">Delete</button>
  </form>`, (sh) => {
    $('#e-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = num($('#e-amount', sh).value);
      if (!(amount > 0)) return toast('Enter an amount greater than zero');
      Object.assign(tx, { amount, accountId: $('#e-acc', sh).value || null, date: $('#e-date', sh).value, note: $('#e-note', sh).value.trim() });
      save(); closeSheet(); render(); toast('Saved');
    });
    $('#e-del', sh).addEventListener('click', () => deleteTx(tx));
  });
}

/* ----- Budget form ----- */
function openBudgetForm(gid) {
  const g = catById(gid); if (!g) return;
  const existing = state.budgets[gid];
  const b = existing ? JSON.parse(JSON.stringify(existing)) : { period: 'monthly', mode: 'fixed', value: '', rollover: false, subs: {} };
  const subsHtml = () => childrenOf(gid).map((s) => {
    const sv = b.subs[s.id] || { mode: 'fixed', value: '' };
    return `<div class="sub-alloc" data-sub="${s.id}">
      <span class="sn">${esc(s.icon)} ${esc(s.name)}</span>
      <input class="input" type="number" inputmode="decimal" step="0.01" min="0" placeholder="—" value="${sv.value || ''}" data-sv>
      <select class="input" data-sm><option value="fixed" ${sv.mode !== 'percent' ? 'selected' : ''}>${esc(state.settings.currency)}</option>
        <option value="percent" ${sv.mode === 'percent' ? 'selected' : ''}>%</option></select></div>`;
  }).join('');

  openSheet(`${g.icon} ${g.name} budget`, `<form id="b-form" autocomplete="off">
    <div class="field"><span>How often?</span>${seg([['weekly', 'Weekly'], ['monthly', 'Monthly']], b.period, 'b-period')}</div>
    <div class="field"><span>Budget type</span>${seg([['fixed', 'Fixed amount'], ['percent', '% of income']], b.mode, 'b-mode')}</div>
    <label class="field"><span id="b-val-label"></span>
      <input class="input amount-input" id="b-value" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0" value="${b.value || ''}"></label>
    <div class="hint" id="b-preview"></div>
    ${sw('b-roll', 'Roll over leftover automatically', 'Unused money is added to next period\'s budget', b.rollover)}
    <div class="field" style="margin-top:14px"><span>Subcategory brackets (optional)</span>
      <div class="hint" style="margin:0 0 6px">Split this budget into smaller limits. Use an amount or a % of this budget.</div>
      <div id="b-subs">${subsHtml() || '<div class="muted small">No subcategories yet.</div>'}</div>
      <div class="add-inline"><input class="input" id="b-newsub-icon" maxlength="4" value="🏷️" aria-label="Icon">
        <input class="input" id="b-newsub" maxlength="30" placeholder="New subcategory, e.g. Dining out">
        <button type="button" class="chip" id="b-addsub">Add</button></div>
      <div class="hint" id="b-subtotal"></div>
    </div>
    <button class="btn" type="submit">Save budget</button>
    ${existing ? '<button class="btn danger" type="button" id="b-remove">Remove budget</button>' : ''}
  </form>`, (sh) => {
    const p = () => periodOf(b.period, todayISO());
    const readSubs = () => {
      b.subs = {};
      for (const row of $$('.sub-alloc', sh)) {
        const v = num($('[data-sv]', row).value);
        if (v > 0) b.subs[row.dataset.sub] = { mode: $('[data-sm]', row).value, value: v };
      }
    };
    const preview = () => {
      b.value = $('#b-value', sh).value;
      $('#b-val-label', sh).textContent = b.mode === 'percent' ? 'Percent of monthly income' : `Amount per ${b.period === 'weekly' ? 'week' : 'month'}`;
      $('#b-value', sh).placeholder = b.mode === 'percent' ? 'e.g. 20' : '0.00';
      let total = Number(b.value) || 0;
      if (b.mode === 'percent') {
        const basis = incomeBasis(monthOf(todayISO()));
        const monthly = basis.amount * total / 100;
        total = b.period === 'weekly' ? monthly * 12 / 52 : monthly;
        $('#b-preview', sh).innerHTML = `= <b>${fmt(total)}</b> per ${b.period === 'weekly' ? 'week' : 'month'}, based on ${basis.source === 'expected' ? 'expected' : "this month's logged"} income of ${fmt(basis.amount)}.
          <button type="button" class="link" data-action="income-basis-inline">Set expected income</button>`;
      } else {
        $('#b-preview', sh).textContent = total ? `Tracking ${periodLabel(b.period, p())}` : '';
      }
      readSubs();
      const allocated = Object.values(b.subs).reduce((s, x) => s + (x.mode === 'percent' ? total * x.value / 100 : x.value), 0);
      $('#b-subtotal', sh).innerHTML = allocated ? `Brackets: ${fmt(allocated)} of ${fmt(total)}${allocated > total + 0.009 ? ' <span class="expense">— more than the budget</span>' : ` · ${fmt(total - allocated)} unallocated`}` : '';
    };
    preview();
    bindSeg($('#b-period', sh), (v) => { b.period = v; preview(); });
    bindSeg($('#b-mode', sh), (v) => { b.mode = v; preview(); });
    sh.addEventListener('input', preview);
    sh.addEventListener('change', preview);
    sh.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="income-basis-inline"]')) {
        const v = prompt('Expected monthly income (leave empty to use income you log each month):', state.settings.expectedIncome || '');
        if (v !== null) { state.settings.expectedIncome = num(v) > 0 ? num(v) : 0; save(); preview(); }
      }
    });
    $('#b-addsub', sh).addEventListener('click', () => {
      const name = $('#b-newsub', sh).value.trim();
      if (!name) return toast('Type a subcategory name');
      if (childrenOf(gid).some((c) => c.name.toLowerCase() === name.toLowerCase())) return toast('That subcategory already exists');
      readSubs();
      state.categories.push({ id: uid(), name, icon: $('#b-newsub-icon', sh).value.trim() || '🏷️', color: g.color, type: 'expense', parentId: gid });
      save();
      $('#b-subs', sh).innerHTML = subsHtml();
      $('#b-newsub', sh).value = '';
      preview();
    });
    $('#b-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      preview();
      const value = num(b.value);
      if (!(value > 0)) return toast(b.mode === 'percent' ? 'Enter a percentage' : 'Enter an amount');
      if (b.mode === 'percent' && value > 100) return toast('Percent must be 100 or less');
      const since = existing && existing.period === b.period ? existing.since : periodOf(b.period, todayISO()).start;
      state.budgets[gid] = { period: b.period, mode: b.mode, value, rollover: $('#b-roll', sh).checked, subs: b.subs, since };
      save(); closeSheet(); render(); toast('Budget saved 💗');
    });
    $('#b-remove', sh)?.addEventListener('click', () => {
      if (!confirm(`Remove the ${g.name} budget?`)) return;
      delete state.budgets[gid];
      save(); closeSheet(); render(); toast('Budget removed');
    });
  });
}

/* ----- Budget detail ----- */
function openBudgetDetail(gid) {
  const g = catById(gid), b = state.budgets[gid];
  if (!b) return openBudgetForm(gid);
  const p = periodOf(b.period, todayISO());
  const st = budgetStats(gid, p);
  const subs = childrenOf(gid);
  const history = [];
  let pp = prevPeriod(b.period, p);
  for (let i = 0; i < 6 && pp.start >= (b.since || '9999'); i++) { history.push(budgetStats(gid, pp)); pp = prevPeriod(b.period, pp); }
  const tx = sortTx(state.transactions.filter((t) => t.type === 'expense' && groupId(t.catId) === gid && t.date >= p.start && t.date <= p.end));

  openSheet(`${g.icon} ${g.name}`, `
    <div class="muted small" style="margin:-8px 0 12px">${b.period === 'weekly' ? 'Weekly' : 'Monthly'} budget · ${esc(periodLabel(b.period, p))}</div>
    <div class="ring-row">
      ${ring(st.pct)}
      <div class="ring-stats">
        <div><span class="muted small">${st.left >= 0 ? 'Left' : 'Over budget'}</span><b class="${st.left < 0 ? 'expense' : 'income'}" style="font-size:24px">${fmt(Math.abs(st.left))}</b></div>
        <div class="small">${fmt(st.spent)} spent of ${fmt(st.available)}</div>
        ${st.daysLeft ? `<div class="small"><b>${fmt(Math.max(0, st.spendable))}</b> spendable${st.daysLeft > 1 ? ` · ${fmt(st.perDay)}/day for ${st.daysLeft} days` : ' today'}</div>` : ''}
      </div>
    </div>
    <div class="breakdown small">
      <div><span>Base budget${b.mode === 'percent' ? ` (${b.value}% of income)` : ''}</span><span>${fmt(st.base)}</span></div>
      ${st.carry ? `<div><span>↪ Rolled over from last period</span><span>+${fmt(st.carry)}</span></div>` : ''}
      ${st.mIn ? `<div><span>Moved in from other budgets</span><span>+${fmt(st.mIn)}</span></div>` : ''}
      ${st.mOut ? `<div><span>Moved out</span><span>−${fmt(st.mOut)}</span></div>` : ''}
      ${st.planned ? `<div><span>🔁 Upcoming bills this period</span><span>${fmt(st.planned)}</span></div>` : ''}
    </div>
    ${subs.length ? `<h4>Brackets</h4>${subs.map((s) => {
      const lim = subLimit(gid, s.id, p), sp = spentBetween(p.start, p.end, (t) => t.catId === s.id);
      const pct = lim ? (sp / lim) * 100 : 0;
      return `<div class="sub-row"><span class="sn">${esc(s.icon)} ${esc(s.name)}</span>
        <span class="sv">${fmt(sp)}${lim ? ` <span class="muted">/ ${fmt(lim)} · ${lim - sp >= 0 ? fmt(lim - sp) + ' left' : fmt(sp - lim) + ' over'}</span>` : ' <span class="muted">· no limit</span>'}</span>
        ${lim ? bar(pct, pctClass(pct)) : ''}</div>`;
    }).join('')}` : ''}
    <div class="btn-row" style="margin:16px 0 4px">
      <button class="btn secondary" data-x="edit">Edit budget</button>
      <button class="btn" data-x="move" ${st.left > 0 ? '' : 'disabled'}>Move leftover</button>
    </div>
    ${history.length ? `<h4>Past periods</h4>${history.map((h) => `<div class="hist-row">
      <span><b>${esc(periodLabel(b.period, h.p))}</b><span class="muted small">${fmt(h.spent)} of ${fmt(h.available)}</span></span>
      <span class="${h.left < 0 ? 'expense' : 'income'} small">${h.left >= 0 ? fmt(h.left) + ' left' : fmt(-h.left) + ' over'}</span>
      ${h.left > 0.009 ? `<button class="chip small-chip" data-x="move-past" data-period="${h.p.key}">Move</button>` : '<span></span>'}
    </div>`).join('')}` : ''}
    ${tx.length ? `<h4>This period</h4><ul class="tx-list">${tx.slice(0, 15).map((t) => txItem(t, true)).join('')}</ul>` : ''}
  `, (sh) => {
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'edit') openBudgetForm(gid);
      if (x.dataset.x === 'move') openMoveForm(gid, p.key);
      if (x.dataset.x === 'move-past') openMoveForm(gid, x.dataset.period);
    });
  });
}
function ring(pct) {
  const p = Math.max(0, Math.min(pct, 100));
  return `<svg class="ring" viewBox="0 0 42 42"><circle r="16" cx="21" cy="21" fill="none" stroke="var(--surface-2)" stroke-width="5"></circle>
    <circle r="16" cx="21" cy="21" fill="none" class="ring-fg ${pctClass(pct)}" stroke-width="5" stroke-linecap="round"
      stroke-dasharray="${(p * 1.00531).toFixed(2)} 100.53" transform="rotate(-90 21 21)"></circle>
    <text x="21" y="23.2" text-anchor="middle" class="ring-t">${Math.round(pct)}%</text></svg>`;
}

/* ----- Move leftover (rollover to another budget or savings) ----- */
function periodFromKey(period, key) { return periodOf(period, key.length === 7 ? key + '-01' : key); }
function openMoveForm(gid, periodKey) {
  const g = catById(gid), b = state.budgets[gid];
  const p = periodFromKey(b.period, periodKey);
  const st = budgetStats(gid, p);
  if (!(st.left > 0)) return toast('Nothing left over to move');
  const otherBudgets = budgetIds().filter((id) => id !== gid);
  if (!otherBudgets.length && !state.goals.length) {
    return toast('Create a savings goal or another budget first');
  }
  openSheet('Move leftover', `<form id="m-form">
    <p class="muted small" style="margin-top:-6px">From ${esc(g.icon)} ${esc(g.name)} · ${esc(periodLabel(b.period, p))} — ${fmt(st.left)} available</p>
    <input class="input amount-input" id="m-amount" type="number" inputmode="decimal" step="0.01" min="0.01" max="${st.left}" value="${st.left}" required>
    <label class="field"><span>Move it to</span><select class="input" id="m-dest">
      ${state.goals.length ? `<optgroup label="Savings goals">${state.goals.map((x) => `<option value="savings:${x.id}">${esc(x.icon)} ${esc(x.name)}</option>`).join('')}</optgroup>` : ''}
      ${otherBudgets.length ? `<optgroup label="Other budgets (current period)">${otherBudgets.map((id) => { const c = catById(id); return `<option value="budget:${id}">${esc(c.icon)} ${esc(c.name)}</option>`; }).join('')}</optgroup>` : ''}
    </select></label>
    <label class="field" id="m-acc-wrap"><span>Take the money from</span><select class="input" id="m-acc">${accountOptions(lastAccount(), { none: "Don't change account balances" })}</select></label>
    <div class="hint">Moving to savings sets the money aside in your goal. Moving to a budget adds to that budget's current limit.</div>
    <button class="btn" type="submit">Move money</button>
  </form>`, (sh) => {
    const sync = () => { $('#m-acc-wrap', sh).hidden = !$('#m-dest', sh).value.startsWith('savings'); };
    sync(); $('#m-dest', sh).addEventListener('change', sync);
    $('#m-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = num($('#m-amount', sh).value);
      if (!(amount > 0) || amount > st.left + 0.001) return toast(`Enter up to ${fmt(st.left)}`);
      const [kind, id] = $('#m-dest', sh).value.split(':');
      const m = { id: uid(), budgetId: gid, period: p.key, amount, toKind: kind, toId: id, date: todayISO() };
      if (kind === 'budget') m.toPeriod = periodOf(state.budgets[id].period, todayISO()).key;
      else {
        const tx = { id: uid(), type: 'save', flow: 'in', amount, goalId: id, accountId: $('#m-acc', sh).value || null, date: todayISO(),
          note: `Leftover from ${g.name} budget`, createdAt: Date.now() };
        state.transactions.push(tx); m.txId = tx.id;
      }
      state.moves.push(m);
      save(); closeSheet(); render();
      toast(`Moved ${fmt(amount)} to ${kind === 'budget' ? catById(id).name : goalById(id).name} ✨`);
    });
  });
}

/* ----- Income basis ----- */
function openIncomeBasis() {
  openSheet('Expected monthly income', `<form id="i-form">
    <p class="muted small" style="margin-top:-6px">Percentage budgets are calculated from this. Leave it empty to use the income you actually log each month.</p>
    <input class="input amount-input" id="i-val" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00" value="${state.settings.expectedIncome || ''}">
    <button class="btn" type="submit">Save</button></form>`, (sh) => {
    setTimeout(() => $('#i-val', sh).focus(), 250);
    $('#i-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const v = num($('#i-val', sh).value);
      state.settings.expectedIncome = v > 0 ? v : 0;
      save(); closeSheet(); render(); toast('Saved');
    });
  });
}

/* ----- Accounts ----- */
function openAccountForm(acc) {
  const editing = !!acc;
  let type = acc?.type || 'ewallet';
  openSheet(editing ? 'Edit account' : 'New account', `<form id="a-form" autocomplete="off">
    <div class="field"><span>Type</span><div class="chips" id="a-type">${Object.entries(ACCOUNT_TYPES).map(([k, v]) =>
      `<button type="button" class="chip ${k === type ? 'on' : ''}" data-t="${k}">${v.icon} ${v.label}</button>`).join('')}</div></div>
    <div class="add-cat">
      <label class="field"><span>Icon</span><input class="input center" id="a-icon" maxlength="4" value="${esc(acc?.icon || ACCOUNT_TYPES[type].icon)}"></label>
      <label class="field"><span>Name</span><input class="input" id="a-name" maxlength="30" placeholder="e.g. GCash, BPI Savings" value="${esc(acc?.name || '')}" required></label>
    </div>
    <label class="field"><span id="a-open-label"></span>
      <input class="input" id="a-open" type="number" inputmode="decimal" step="0.01" value="${acc ? (acc.type === 'credit' ? -acc.opening : acc.opening) || '' : ''}" placeholder="0.00"></label>
    <div class="hint" id="a-hint"></div>
    ${editing ? sw('a-arch', 'Archive this account', 'Hide it from pickers but keep its history', acc.archived) : ''}
    <button class="btn" type="submit">${editing ? 'Save' : 'Add account'}</button>
    ${editing ? '<button class="btn danger" type="button" id="a-del">Delete account</button>' : ''}
  </form>`, (sh) => {
    const sync = () => {
      $('#a-open-label', sh).textContent = type === 'credit' ? 'Amount owed when you started tracking' : editing ? 'Starting balance' : 'Current balance';
      $('#a-hint', sh).textContent = type === 'credit' ? 'Spending with this card increases what you owe. Pay it off with a Transfer from your bank.' : '';
    };
    sync();
    $('#a-type', sh).addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      const oldDefault = ACCOUNT_TYPES[type].icon;
      type = b.dataset.t;
      $$('#a-type .chip', sh).forEach((x) => x.classList.toggle('on', x === b));
      if ($('#a-icon', sh).value === oldDefault) $('#a-icon', sh).value = ACCOUNT_TYPES[type].icon;
      sync();
    });
    $('#a-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#a-name', sh).value.trim();
      if (!name) return toast('Enter a name');
      let opening = num($('#a-open', sh).value) || 0;
      if (type === 'credit') opening = -Math.abs(opening);
      const data = { name, type, icon: $('#a-icon', sh).value.trim() || ACCOUNT_TYPES[type].icon, opening };
      if (editing) { Object.assign(acc, data, { archived: $('#a-arch', sh).checked }); }
      else state.accounts.push({ id: uid(), ...data });
      save(); closeSheet(); render(); toast(editing ? 'Saved' : 'Account added');
    });
    $('#a-del', sh)?.addEventListener('click', () => {
      const used = state.transactions.some((t) => t.accountId === acc.id || t.toAccountId === acc.id);
      if (used) return toast('This account has history — archive it instead');
      if (state.accounts.length <= 1) return toast('You need at least one account');
      if (!confirm(`Delete ${acc.name}?`)) return;
      state.accounts = state.accounts.filter((a) => a.id !== acc.id);
      save(); closeSheet(); render(); toast('Account deleted');
    });
  });
}
function openAccountDetail(id) {
  const a = accById(id); if (!a) return;
  const b = balances()[id];
  const tx = sortTx(state.transactions.filter((t) => t.accountId === id || t.toAccountId === id)).slice(0, 10);
  openSheet(`${a.icon} ${a.name}`, `
    <div class="center" style="margin:-4px 0 14px"><div class="muted small">${a.type === 'credit' ? 'Amount owed' : 'Balance'}</div>
      <div class="${b < 0 && a.type !== 'credit' ? 'expense' : ''}" style="font-size:30px;font-weight:800">${fmt(a.type === 'credit' ? -b : b)}</div></div>
    <div class="btn-row"><button class="btn secondary" data-x="transfer">🔁 Transfer</button><button class="btn secondary" data-x="edit">Edit</button></div>
    ${tx.length ? `<h4>Recent</h4><ul class="tx-list">${tx.map((t) => txItem(t, true)).join('')}</ul>
      <button class="btn secondary" data-x="all" style="margin-top:8px">See all activity</button>` : '<div class="empty">No activity yet</div>'}
  `, (sh) => {
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'edit') openAccountForm(a);
      if (x.dataset.x === 'transfer') openTxForm(null, { type: 'transfer' });
      if (x.dataset.x === 'all') { closeSheet(); ui.filter = { q: '', type: 'all', cat: 'all', account: id, month: 'all' }; ui.tab = 'activity'; render(); scrollTo(0, 0); }
    });
  });
}

/* ----- Savings goals ----- */
const GOAL_ICONS = ['🐷', '🛟', '✈️', '🏝️', '🏠', '🚗', '💍', '🎓', '📱', '💻', '👶', '🎁', '🩺', '🌸'];
function openGoalForm(goal) {
  const editing = !!goal;
  let icon = goal?.icon || '🐷';
  openSheet(editing ? 'Edit savings goal' : 'New savings goal', `<form id="g-form" autocomplete="off">
    <div class="field"><span>Icon</span><div class="chips" id="g-icons">${GOAL_ICONS.map((i) => `<button type="button" class="chip emoji ${i === icon ? 'on' : ''}" data-i="${i}">${i}</button>`).join('')}</div></div>
    <label class="field"><span>Name</span><input class="input" id="g-name" maxlength="40" placeholder="e.g. Emergency fund" value="${esc(goal?.name || '')}" required></label>
    <label class="field"><span>What is it for?</span><input class="input" id="g-purpose" maxlength="80" placeholder="e.g. 6 months of expenses, Japan trip 2027" value="${esc(goal?.purpose || '')}"></label>
    <div class="two">
      <label class="field"><span>Target amount</span><input class="input" id="g-target" type="number" inputmode="decimal" step="0.01" min="0" placeholder="Optional" value="${goal?.target || ''}"></label>
      <label class="field"><span>Target date</span><input class="input" id="g-date" type="date" value="${goal?.targetDate || ''}"></label>
    </div>
    <label class="field"><span>${editing ? 'Starting amount (before tracking)' : 'Already saved (optional)'}</span>
      <input class="input" id="g-initial" type="number" inputmode="decimal" step="0.01" min="0" placeholder="0.00" value="${goal?.initial || ''}"></label>
    <button class="btn" type="submit">${editing ? 'Save' : 'Create goal'}</button>
    ${editing ? '<button class="btn danger" type="button" id="g-del">Delete goal</button>' : ''}
  </form>`, (sh) => {
    $('#g-icons', sh).addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      icon = b.dataset.i; $$('#g-icons .chip', sh).forEach((x) => x.classList.toggle('on', x === b));
    });
    $('#g-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#g-name', sh).value.trim();
      if (!name) return toast('Enter a name');
      const data = { name, icon, purpose: $('#g-purpose', sh).value.trim(), target: num($('#g-target', sh).value) || 0,
        targetDate: $('#g-date', sh).value || '', initial: num($('#g-initial', sh).value) || 0 };
      if (editing) Object.assign(goal, data);
      else state.goals.push({ id: uid(), color: PALETTE[state.goals.length % PALETTE.length], ...data });
      save(); closeSheet(); ui.tab = 'wallet'; ui.walletSeg = 'savings'; render(); toast(editing ? 'Saved' : 'Goal created 🐷');
    });
    $('#g-del', sh)?.addEventListener('click', () => {
      if (!confirm(`Delete "${goal.name}"?\n\nIts deposits and withdrawals are removed too, so that money goes back to your account balances.`)) return;
      const txIds = new Set(state.transactions.filter((t) => t.type === 'save' && t.goalId === goal.id).map((t) => t.id));
      state.transactions = state.transactions.filter((t) => !txIds.has(t.id));
      state.moves = state.moves.filter((m) => !(m.toKind === 'savings' && m.toId === goal.id));
      state.recurring.forEach((r) => { if (r.type === 'savings' && r.goalId === goal.id) r.active = false; });
      state.goals = state.goals.filter((g) => g.id !== goal.id);
      save(); closeSheet(); render(); toast('Goal deleted');
    });
  });
}
function openGoalDetail(id) {
  const g = goalById(id); if (!g) return;
  const saved = goalSaved(g);
  const pct = g.target > 0 ? (saved / g.target) * 100 : 0;
  const tx = sortTx(state.transactions.filter((t) => t.type === 'save' && t.goalId === id));
  openSheet(`${g.icon} ${g.name}`, `
    ${g.purpose ? `<p class="muted" style="margin-top:-6px">For: ${esc(g.purpose)}</p>` : ''}
    <div class="ring-row">${g.target > 0 ? ring(pct) : ''}
      <div class="ring-stats"><div><span class="muted small">Saved</span><b style="font-size:26px">${fmt(saved)}</b></div>
        ${g.target > 0 ? `<div class="small">${saved >= g.target ? 'Goal reached! 🎉' : `${fmt(g.target - saved)} to go of ${fmt(g.target)}`}</div>` : ''}
        ${g.targetDate ? `<div class="small muted">Target date: ${esc(shortDate(g.targetDate))}</div>` : ''}</div></div>
    <div class="btn-row" style="margin:14px 0 6px"><button class="btn" data-x="in">+ Add money</button><button class="btn secondary" data-x="out">− Withdraw</button></div>
    <button class="btn secondary" data-x="edit">Edit goal</button>
    ${tx.length ? `<h4>History</h4><ul class="tx-list">${tx.map((t) => txItem(t, true)).join('')}</ul>` : ''}
  `, (sh) => {
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'edit') openGoalForm(g);
      else openSaveForm(g, x.dataset.x);
    });
  });
}
function openSaveForm(g, flow) {
  const saved = goalSaved(g);
  openSheet(flow === 'in' ? `Add to ${g.name}` : `Withdraw from ${g.name}`, `<form id="s-form">
    <input class="input amount-input" id="s-amount" type="number" inputmode="decimal" step="0.01" min="0.01" placeholder="0.00" required>
    <label class="field"><span>${flow === 'in' ? 'Take it from' : 'Put it into'}</span>
      <select class="input" id="s-acc">${accountOptions(lastAccount(), { none: "Don't change account balances" })}</select></label>
    <label class="field"><span>Date</span><input class="input" id="s-date" type="date" value="${todayISO()}"></label>
    <label class="field"><span>Note</span><input class="input" id="s-note" maxlength="120" placeholder="Optional"></label>
    <button class="btn" type="submit">${flow === 'in' ? 'Save money 🐷' : 'Withdraw'}</button></form>`, (sh) => {
    setTimeout(() => $('#s-amount', sh).focus(), 250);
    $('#s-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = num($('#s-amount', sh).value);
      if (!(amount > 0)) return toast('Enter an amount');
      if (flow === 'out' && amount > saved + 0.001) return toast(`You only have ${fmt(saved)} in this goal`);
      const acc = $('#s-acc', sh).value || null;
      if (acc) state.settings.lastAccountId = acc;
      state.transactions.push({ id: uid(), type: 'save', flow, amount, goalId: g.id, accountId: acc, date: $('#s-date', sh).value || todayISO(),
        note: $('#s-note', sh).value.trim(), createdAt: Date.now() });
      save(); render(); openGoalDetail(g.id);
      toast(flow === 'in' ? `Saved ${fmt(amount)} 🐷` : `Withdrew ${fmt(amount)}`);
    });
  });
}

/* ----- Owed to me & debts ----- */
function openDebtForm(debt, kind) {
  const editing = !!debt;
  let k = debt?.kind || kind || 'owed';
  openSheet(editing ? 'Edit' : 'New record', `<form id="d-form" autocomplete="off">
    ${editing ? '' : seg([['owed', 'Someone owes me'], ['debt', 'I owe someone']], k, 'd-kind')}
    <label class="field"><span id="d-person-label"></span><input class="input" id="d-person" maxlength="40" value="${esc(debt?.person || '')}" required></label>
    <label class="field"><span>What for?</span><input class="input" id="d-note" maxlength="80" placeholder="e.g. Concert ticket, Personal loan" value="${esc(debt?.note || '')}"></label>
    <div class="two">
      <label class="field"><span>Total amount</span><input class="input" id="d-total" type="number" inputmode="decimal" step="0.01" min="0.01" value="${debt?.total || ''}" required></label>
      <label class="field"><span>Due date</span><input class="input" id="d-due" type="date" value="${debt?.dueDate || ''}"></label>
    </div>
    ${editing ? '' : `<label class="field"><span id="d-acc-label"></span><select class="input" id="d-acc">${accountOptions('', { none: "Don't change account balances" })}</select></label>`}
    <button class="btn" type="submit">${editing ? 'Save' : 'Add'}</button>
    ${editing ? '<button class="btn danger" type="button" id="d-del">Delete</button>' : ''}
  </form>`, (sh) => {
    const sync = () => {
      $('#d-person-label', sh).textContent = k === 'owed' ? 'Who owes you?' : 'Who do you owe?';
      $('#d-person', sh).placeholder = k === 'owed' ? 'e.g. Bea' : 'e.g. Mom, Bank loan';
      if (!editing) $('#d-acc-label', sh).textContent = k === 'owed' ? 'Did you lend it from an account?' : 'Did the money go into an account?';
    };
    sync();
    if (!editing) bindSeg($('#d-kind', sh), (v) => { k = v; sync(); });
    $('#d-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const person = $('#d-person', sh).value.trim();
      const total = num($('#d-total', sh).value);
      if (!person) return toast('Enter a name');
      if (!(total > 0)) return toast('Enter the amount');
      const data = { person, note: $('#d-note', sh).value.trim(), total, dueDate: $('#d-due', sh).value || '' };
      if (editing) Object.assign(debt, data);
      else {
        const d = { id: uid(), kind: k, createdAt: Date.now(), ...data };
        state.debts.push(d);
        const acc = $('#d-acc', sh).value;
        if (acc) state.transactions.push({ id: uid(), type: 'debt', debtId: d.id, role: 'start', flow: k === 'owed' ? 'out' : 'in',
          amount: total, accountId: acc, date: todayISO(), note: d.note, createdAt: Date.now() });
      }
      save(); closeSheet(); ui.tab = 'wallet'; ui.walletSeg = 'debts'; render(); toast('Saved');
    });
    $('#d-del', sh)?.addEventListener('click', () => {
      if (!confirm(`Delete this record for ${debt.person}?\n\nIts payments are removed from your history too.`)) return;
      state.transactions = state.transactions.filter((t) => !(t.type === 'debt' && t.debtId === debt.id));
      state.recurring.forEach((r) => { if (r.type === 'debt' && r.debtId === debt.id) r.active = false; });
      state.debts = state.debts.filter((d) => d.id !== debt.id);
      save(); closeSheet(); render(); toast('Deleted');
    });
  });
}
function openDebtDetail(id) {
  const d = debtById(id); if (!d) return;
  const left = debtLeft(d), paid = debtPaid(d);
  const tx = sortTx(state.transactions.filter((t) => t.type === 'debt' && t.debtId === id));
  openSheet(`${d.kind === 'owed' ? '💌' : '🧾'} ${d.person}`, `
    ${d.note ? `<p class="muted" style="margin-top:-6px">${esc(d.note)}</p>` : ''}
    <div class="ring-row">${ring(d.total ? (paid / d.total) * 100 : 0)}
      <div class="ring-stats"><div><span class="muted small">${d.kind === 'owed' ? 'Still owes you' : 'You still owe'}</span>
        <b style="font-size:26px" class="${d.kind === 'owed' ? 'income' : 'expense'}">${fmt(left)}</b></div>
        <div class="small">${fmt(paid)} of ${fmt(d.total)} paid</div>
        ${d.dueDate ? `<div class="small ${left > 0 && d.dueDate < todayISO() ? 'expense' : 'muted'}">Due ${esc(shortDate(d.dueDate))}</div>` : ''}</div></div>
    ${left > 0 ? `<button class="btn" data-x="pay" style="margin-top:14px">${d.kind === 'owed' ? 'Record money received' : 'Record a payment'}</button>` : '<div class="banner ok">Settled ✓</div>'}
    <button class="btn secondary" data-x="edit" style="margin-top:10px">Edit</button>
    ${tx.length ? `<h4>History</h4><ul class="tx-list">${tx.map((t) => txItem(t, true)).join('')}</ul>` : ''}
  `, (sh) => {
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'edit') openDebtForm(d);
      if (x.dataset.x === 'pay') openPaymentForm(d);
    });
  });
}
function openPaymentForm(d) {
  const left = debtLeft(d);
  openSheet(d.kind === 'owed' ? `${d.person} paid you` : `Pay ${d.person}`, `<form id="p-form">
    <input class="input amount-input" id="p-amount" type="number" inputmode="decimal" step="0.01" min="0.01" value="${left}" required>
    <label class="field"><span>${d.kind === 'owed' ? 'Received in' : 'Paid from'}</span>
      <select class="input" id="p-acc">${accountOptions(lastAccount(), { none: "Don't change account balances" })}</select></label>
    <label class="field"><span>Date</span><input class="input" id="p-date" type="date" value="${todayISO()}"></label>
    <label class="field"><span>Note</span><input class="input" id="p-note" maxlength="120" placeholder="Optional"></label>
    <button class="btn" type="submit">Save payment</button></form>`, (sh) => {
    $('#p-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = num($('#p-amount', sh).value);
      if (!(amount > 0)) return toast('Enter an amount');
      const acc = $('#p-acc', sh).value || null;
      state.transactions.push({ id: uid(), type: 'debt', debtId: d.id, role: 'payment', flow: d.kind === 'owed' ? 'in' : 'out', amount,
        accountId: acc, date: $('#p-date', sh).value || todayISO(), note: $('#p-note', sh).value.trim(), createdAt: Date.now() });
      save(); render(); openDebtDetail(d.id);
      toast(debtLeft(d) === 0 ? 'All settled! 🎉' : 'Payment saved');
    });
  });
}

/* ----- Recurring payments ----- */
function openRecForm(rec) {
  const editing = !!rec;
  const r = rec ? { ...rec } : { name: '', type: 'expense', amount: '', catId: null, accountId: lastAccount(), goalId: state.goals[0]?.id, debtId: state.debts[0]?.id,
    freq: 'monthly', nextDue: todayISO(), auto: false, active: true };
  const debtOpts = () => state.debts.filter((d) => debtLeft(d) > 0 || d.id === r.debtId)
    .map((d) => `<option value="${d.id}" ${d.id === r.debtId ? 'selected' : ''}>${d.kind === 'owed' ? '💌' : '🧾'} ${esc(d.person)}${d.note ? ' — ' + esc(d.note) : ''}</option>`).join('');
  openSheet(editing ? 'Edit recurring payment' : 'New recurring payment', `<form id="r-form" autocomplete="off">
    ${seg([['expense', 'Bill'], ['income', 'Income'], ['savings', 'Savings'], ['debt', 'Debt']], r.type, 'r-type')}
    <label class="field"><span>Name</span><input class="input" id="r-name" maxlength="40" placeholder="e.g. Rent, Netflix, Salary" value="${esc(r.name)}" required></label>
    <label class="field"><span>Amount</span><input class="input" id="r-amount" type="number" inputmode="decimal" step="0.01" min="0.01" value="${r.amount}" required></label>
    <label class="field" id="r-cat-wrap"><span>Category</span><select class="input" id="r-cat"></select></label>
    <label class="field" id="r-goal-wrap"><span>Savings goal</span><select class="input" id="r-goal">${state.goals.map((g) => `<option value="${g.id}" ${g.id === r.goalId ? 'selected' : ''}>${esc(g.icon)} ${esc(g.name)}</option>`).join('')}</select></label>
    <label class="field" id="r-debt-wrap"><span>Which debt / loan?</span><select class="input" id="r-debt">${debtOpts()}</select></label>
    <label class="field"><span id="r-acc-label">Account</span><select class="input" id="r-acc">${accountOptions(r.accountId)}</select></label>
    <div class="two">
      <label class="field"><span>Repeats</span><select class="input" id="r-freq">${Object.entries(FREQS).map(([k, v]) => `<option value="${k}" ${k === r.freq ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="field"><span>Next due</span><input class="input" id="r-next" type="date" value="${r.nextDue}" required></label>
    </div>
    ${sw('r-auto', 'Log automatically', 'Adds the entry on its due date. Otherwise tap “Paid” on Home.', r.auto)}
    ${editing ? sw('r-active', 'Active', 'Turn off to pause it', r.active) : ''}
    <button class="btn" type="submit" style="margin-top:14px">${editing ? 'Save' : 'Add recurring payment'}</button>
    ${editing ? `<div class="btn-row" style="margin-top:10px"><button class="btn secondary" type="button" id="r-skip">Skip next</button>
      <button class="btn danger" type="button" id="r-del">Delete</button></div>` : ''}
  </form>`, (sh) => {
    const sync = () => {
      const t = r.type;
      $('#r-cat-wrap', sh).hidden = !(t === 'expense' || t === 'income');
      $('#r-goal-wrap', sh).hidden = t !== 'savings';
      $('#r-debt-wrap', sh).hidden = t !== 'debt';
      if (t === 'expense' || t === 'income') {
        if (!catById(r.catId) || catById(r.catId).type !== t) r.catId = groupsOf(t)[0]?.id;
        $('#r-cat', sh).innerHTML = catOptions(t, r.catId);
      }
      const owed = t === 'debt' && debtById($('#r-debt', sh).value)?.kind === 'owed';
      $('#r-acc-label', sh).textContent = t === 'income' || owed ? 'Received in' : 'Paid from';
    };
    sync();
    bindSeg($('#r-type', sh), (v) => {
      if (v === 'savings' && !state.goals.length) toast('Create a savings goal first (Wallet → Savings)');
      if (v === 'debt' && !state.debts.length) toast('Add a debt first (Wallet → Owed & Debts)');
      r.type = v; sync();
    });
    $('#r-cat', sh).addEventListener('change', (e) => { r.catId = e.target.value; });
    $('#r-debt', sh).addEventListener('change', sync);
    $('#r-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#r-name', sh).value.trim(), amount = num($('#r-amount', sh).value), nextDue = $('#r-next', sh).value;
      if (!name) return toast('Enter a name');
      if (!(amount > 0)) return toast('Enter an amount');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDue)) return toast('Pick the next due date');
      const data = { name, amount, type: r.type, freq: $('#r-freq', sh).value, nextDue, day: Number(nextDue.slice(8, 10)),
        accountId: $('#r-acc', sh).value, auto: $('#r-auto', sh).checked, active: editing ? $('#r-active', sh).checked : true,
        catId: r.type === 'expense' || r.type === 'income' ? $('#r-cat', sh).value : null,
        goalId: r.type === 'savings' ? $('#r-goal', sh).value : null,
        debtId: r.type === 'debt' ? $('#r-debt', sh).value : null };
      if (r.type === 'savings' && !goalById(data.goalId)) return toast('Create a savings goal first');
      if (r.type === 'debt' && !debtById(data.debtId)) return toast('Add a debt first');
      if (editing) Object.assign(rec, data); else state.recurring.push({ id: uid(), ...data });
      const n = processRecurring();
      save(); closeSheet(); render();
      toast(n ? `Saved · ${n} past due entr${n === 1 ? 'y' : 'ies'} logged` : 'Saved 🔁');
    });
    $('#r-skip', sh)?.addEventListener('click', () => {
      rec.nextDue = nextDate(rec, rec.nextDue);
      save(); closeSheet(); render(); toast(`Skipped · next is ${shortDate(rec.nextDue)}`);
    });
    $('#r-del', sh)?.addEventListener('click', () => {
      if (!confirm(`Delete "${rec.name}"? Past entries stay in your history.`)) return;
      state.recurring = state.recurring.filter((x) => x.id !== rec.id);
      save(); closeSheet(); render(); toast('Deleted');
    });
  });
}
function payRecurring(id) {
  const r = recById(id); if (!r || !recValid(r)) return;
  const prevDue = r.nextDue;
  const tx = recTx(r, r.nextDue <= todayISO() ? r.nextDue : todayISO());
  state.transactions.push(tx);
  r.nextDue = nextDate(r, r.nextDue);
  save(); render();
  toast(`${r.name}: ${fmt(r.amount)} logged`, () => {
    state.transactions = state.transactions.filter((t) => t.id !== tx.id);
    r.nextDue = prevDue;
    save(); render();
  });
}

/* ----- Categories ----- */
function openCatForm(cat, opts = {}) {
  const editing = !!cat;
  const parent = editing ? (cat.parentId ? catById(cat.parentId) : null) : (opts.parentId ? catById(opts.parentId) : null);
  let type = cat?.type || 'expense';
  openSheet(editing ? 'Edit category' : parent ? `New ${parent.name} subcategory` : 'New category', `<form id="c-form" autocomplete="off">
    ${editing || parent ? '' : seg([['expense', 'Expense'], ['income', 'Income']], type, 'c-type')}
    <div class="add-cat">
      <label class="field"><span>Icon</span><input class="input center" id="c-icon" maxlength="4" value="${esc(cat?.icon || '🏷️')}"></label>
      <label class="field"><span>Name</span><input class="input" id="c-name" maxlength="30" placeholder="e.g. Pets" value="${esc(cat?.name || '')}" required></label>
    </div>
    <button class="btn" type="submit">${editing ? 'Save' : 'Add'}</button>
    ${editing ? '<button class="btn danger" type="button" id="c-del">Delete</button>' : ''}
  </form>`, (sh) => {
    if (!editing && !parent) bindSeg($('#c-type', sh), (v) => { type = v; });
    setTimeout(() => $('#c-name', sh).focus(), 250);
    $('#c-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#c-name', sh).value.trim(), icon = $('#c-icon', sh).value.trim() || '🏷️';
      if (!name) return toast('Enter a name');
      if (editing) Object.assign(cat, { name, icon });
      else if (parent) state.categories.push({ id: uid(), name, icon, color: parent.color, type: parent.type, parentId: parent.id });
      else state.categories.push({ id: uid(), name, icon, type, parentId: null, color: PALETTE[state.categories.filter((c) => !c.parentId).length % PALETTE.length] });
      save(); closeSheet(); render(); toast('Saved');
    });
    $('#c-del', sh)?.addEventListener('click', () => deleteCategory(cat));
  });
}
function deleteCategory(c) {
  let target;
  if (c.parentId) target = catById(c.parentId);
  else {
    const others = groupsOf(c.type).filter((g) => g.id !== c.id);
    if (!others.length) return toast(`You need at least one ${c.type} category`);
    target = others.find((g) => /^other/i.test(g.name)) || others[0];
  }
  const ids = new Set([c.id, ...childrenOf(c.id).map((s) => s.id)]);
  const used = state.transactions.filter((t) => ids.has(t.catId)).length;
  if (!confirm(`Delete "${c.name}"${c.parentId ? '' : ' and its subcategories'}?${used ? `\n\n${used} entr${used === 1 ? 'y' : 'ies'} will move to "${target.name}".` : ''}`)) return;
  state.transactions.forEach((t) => { if (ids.has(t.catId)) t.catId = target.id; });
  state.recurring.forEach((r) => { if (ids.has(r.catId)) r.catId = target.id; });
  for (const id of ids) delete state.budgets[id];
  for (const b of Object.values(state.budgets)) for (const id of ids) delete b.subs[id];
  state.categories = state.categories.filter((x) => !ids.has(x.id));
  if (ids.has(ui.filter.cat)) ui.filter.cat = 'all';
  save(); closeSheet(); render(); toast('Category deleted');
}

/* ----- Backup / restore ----- */
function download(filename, content, mime) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
async function shareOrDownload(filename, content, mime) {
  try {
    const file = new File([content], filename, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: filename }); return; }
  } catch (err) { if (err && err.name === 'AbortError') return; }
  download(filename, content, mime);
}
function exportJSON() {
  shareOrDownload(`budget-backup-${todayISO()}.json`, JSON.stringify({ app: 'budget-tracker', exportedAt: new Date().toISOString(), ...state }, null, 2), 'application/json');
}
function exportCSV() {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Date', 'Type', 'Category', 'Subcategory', 'Account', 'Amount', 'Currency', 'Details', 'Note']];
  for (const t of sortTx(state.transactions)) {
    const v = txView(t), c = catById(t.catId), parent = c?.parentId ? catById(c.parentId) : null;
    rows.push([t.date, t.type, parent ? parent.name : c?.name || '', parent ? c.name : '', accById(t.accountId)?.name || '',
      v.amount, state.settings.currency, t.type === 'save' || t.type === 'debt' || t.type === 'transfer' ? `${v.title} — ${v.sub[0] || ''}` : '', t.note || '']);
  }
  shareOrDownload(`budget-${todayISO()}.csv`, '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n'), 'text/csv');
}
function importJSON(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.categories)) throw new Error('bad');
      const next = normalize(data);
      if (!confirm(`Restore this backup?\n\nIt has ${next.transactions.length} entries. This REPLACES the data on this phone.`)) return;
      next.settings.onboarded = true;
      state = next; fmtCache = null;
      save(); applyTheme(); render(); toast('Backup restored');
    } catch { toast('That file is not a valid Budget Tracker backup'); }
  };
  reader.readAsText(file);
}

/* ----- Onboarding ----- */
function onboarding() {
  openSheet('Welcome 🌸', `
    <p class="muted" style="margin-top:-4px">Your cozy little money planner. Log spending in seconds, plan budgets, grow savings and keep track of who owes who.
      Everything stays on this phone and works offline.</p>
    <label class="field"><span>Which currency do you use?</span><select class="input" id="o-currency">${currencyOptions(state.settings.currency)}</select></label>
    <div class="hint">Next: add your real accounts (GCash, bank, cash…) in <b>Wallet</b>, then set budgets in <b>Budgets</b>.</div>
    <button class="btn" id="o-go">Let's go ✨</button>`, (sh) => {
    $('#o-go', sh).addEventListener('click', () => {
      state.settings.currency = $('#o-currency', sh).value;
      state.settings.onboarded = true;
      fmtCache = null; save(); closeSheet(); render();
    });
  });
}

/* ===================== EVENTS ===================== */
document.addEventListener('click', (e) => {
  const tabBtn = e.target.closest('.tabbar button');
  if (tabBtn) { ui.tab = tabBtn.dataset.tab; render(); scrollTo(0, 0); return; }
  if (e.target.closest('#sheet-root')) {
    // Allow tx rows inside sheets to open the editor
    const row = e.target.closest('[data-action="edit-tx"]');
    if (row) { const t = state.transactions.find((x) => x.id === row.dataset.id); if (t) openTxForm(t); }
    return;
  }
  const segBtn = e.target.closest('#wallet-seg button[data-v]');
  if (segBtn) { ui.walletSeg = segBtn.dataset.v; render(); return; }

  const el = e.target.closest('[data-action]');
  if (!el) return;
  const { action, id } = el.dataset;
  switch (action) {
    case 'add-tx': openTxForm(null); break;
    case 'edit-tx': { const t = state.transactions.find((x) => x.id === id); if (t) openTxForm(t); break; }
    case 'go-tab': ui.tab = el.dataset.tab; render(); scrollTo(0, 0); break;
    case 'go-wallet': ui.tab = 'wallet'; ui.walletSeg = el.dataset.seg; render(); scrollTo(0, 0); break;
    case 'budget-detail': openBudgetDetail(id); break;
    case 'edit-budget': openBudgetForm(id); break;
    case 'move-left': openMoveForm(id, el.dataset.period); break;
    case 'keep-left': state.settings.dismissed.push(`${id}|${el.dataset.period}`); state.settings.dismissed = state.settings.dismissed.slice(-200); save(); render(); break;
    case 'income-basis': openIncomeBasis(); break;
    case 'add-account': openAccountForm(null); break;
    case 'account-detail': openAccountDetail(id); break;
    case 'transfer': openTxForm(null, { type: 'transfer' }); break;
    case 'add-goal': openGoalForm(null); break;
    case 'goal-detail': openGoalDetail(id); break;
    case 'add-debt': openDebtForm(null, el.dataset.kind); break;
    case 'debt-detail': openDebtDetail(id); break;
    case 'add-rec': openRecForm(null); break;
    case 'edit-rec': { const r = recById(id); if (r) openRecForm(r); break; }
    case 'rec-pay': payRecurring(id); break;
    case 'add-cat': openCatForm(null); break;
    case 'add-sub': openCatForm(null, { parentId: id }); break;
    case 'edit-cat': { const c = catById(id); if (c) openCatForm(c); break; }
    case 'export-json': exportJSON(); break;
    case 'export-csv': exportCSV(); break;
    case 'import': $('#import-file').click(); break;
    case 'reset':
      if (confirm('Delete ALL entries, accounts, budgets, goals, debts and recurring payments on this phone?\n\nThis cannot be undone. Export a backup first if you might need it.')) {
        const { currency, theme, weekStart } = state.settings;
        state = defaultState();
        Object.assign(state.settings, { currency, theme, weekStart, onboarded: true });
        save(); render(); toast('All data deleted');
      }
      break;
  }
});

document.addEventListener('change', (e) => {
  const id = e.target.id;
  if (id === 's-currency') { state.settings.currency = e.target.value; fmtCache = null; save(); render(); toast('Currency updated'); }
  if (id === 's-theme') { state.settings.theme = e.target.value; save(); applyTheme(); }
  if (id === 's-week') { state.settings.weekStart = Number(e.target.value); save(); render(); toast('Saved'); }
});

$('#import-file').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) importJSON(f);
  e.target.value = '';
});

window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) { state = load(); fmtCache = null; applyTheme(); if (!sheetOpen) render(); }
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  const n = processRecurring();
  if (!sheetOpen) render();
  if (n) toast(`${n} recurring entr${n === 1 ? 'y' : 'ies'} logged`);
});

/* ===================== START ===================== */
applyTheme();
const autoLogged = processRecurring();
render();
if (!state.settings.onboarded) onboarding();
else if (autoLogged) toast(`${autoLogged} recurring entr${autoLogged === 1 ? 'y' : 'ies'} logged`);

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('Service worker failed:', err)));
}
