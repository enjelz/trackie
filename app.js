'use strict';

/* =========================================================
   Trackie — offline-first budget tracker PWA
   Everything is stored on this device (localStorage).
   ========================================================= */

const STORAGE_KEY = 'budget-tracker-v1';
const APP_VERSION = '3.20.0';

const PALETTE = ['#ec4899', '#a78bfa', '#fb923c', '#34d399', '#60a5fa', '#f43f5e', '#c084fc',
  '#fbbf24', '#2dd4bf', '#f472b6', '#818cf8', '#fda4af', '#a3e635', '#e879f9'];
const GRAYS_LIGHT = ['#111111', '#3d3d3d', '#646464', '#8a8a8a', '#adadad', '#cfcfcf', '#e3e3e3'];
const GRAYS_DARK = ['#f2f2f2', '#c8c8c8', '#9e9e9e', '#777777', '#555555', '#3c3c3c', '#2a2a2a'];

const ACCOUNT_TYPES = {
  cash: { label: 'Cash', icon: '👛' },
  ewallet: { label: 'E-wallet', icon: '📱' },
  bank: { label: 'Bank', icon: '🏦' },
  credit: { label: 'Credit card', icon: '💳' },
  other: { label: 'Other', icon: '💼' },
};

const FREQS = { weekly: 'Weekly', biweekly: 'Every 2 weeks', monthly: 'Monthly', quarterly: 'Every 3 months', yearly: 'Yearly' };
const PER_MONTH = { weekly: 52 / 12, biweekly: 26 / 12, monthly: 1, quarterly: 1 / 3, yearly: 1 / 12 };

/* Category suggestions. New users start with only 🎈 Free spend; these are offered when they add
   categories (and, per category, subcategories). Nothing here is created unless the user picks it. */
const EXPENSE_SUGGESTIONS = [
  ['Food', '🍽️', [['Groceries', '🛒'], ['Dining out', '🍜'], ['Coffee & snacks', '🧋'], ['Food delivery', '🛵']]],
  ['Transport', '🚗', [['Commute', '🚌'], ['Fuel', '⛽'], ['Ride-hailing', '🚕'], ['Parking & tolls', '🅿️']]],
  ['Bills & Utilities', '💡', [['Electricity', '⚡'], ['Water', '💧'], ['Internet & phone', '📶'], ['Load', '📱']]],
  ['Home', '🏡', [['Rent', '🔑'], ['Household', '🧺'], ['Repairs', '🔧']]],
  ['Shopping', '🛍️', [['Clothes', '👗'], ['Gadgets', '🎧'], ['Online shopping', '📦']]],
  ['Personal care', '💅', [['Skincare', '🧴'], ['Haircut', '💇'], ['Makeup', '💄']]],
  ['Health', '🩺', [['Medicine', '💊'], ['Check-ups', '🏥'], ['Gym', '🏋️']]],
  ['Fun', '🎀', [['Hobbies', '🎨'], ['Going out', '🎉'], ['Movies & concerts', '🎬'], ['Games', '🎮']]],
  ['Subscriptions', '📺', [['Streaming', '🎬'], ['Music', '🎧'], ['Apps & cloud', '☁️']]],
  ['Education', '📚', [['Tuition', '🎓'], ['Books & supplies', '📖'], ['Courses', '💻']]],
  ['Family', '👨‍👩‍👧', [['Allowance', '💵'], ['Kids', '🧸'], ['Parents', '🏠']]],
  ['Pets', '🐾', [['Pet food', '🦴'], ['Vet', '🩺'], ['Grooming', '🛁']]],
  ['Travel', '✈️', [['Flights', '🛫'], ['Hotels', '🏨'], ['Tours', '🗺️']]],
  ['Gifts & giving', '🎁', [['Birthdays', '🎂'], ['Donations', '💗']]],
  ['Debt payments', '💳', [['Credit card', '💳'], ['Loans', '🏦']]],
  ['Insurance', '🛡️', []],
  ['Other', '📦', []],
];
const GOAL_SUGGESTIONS = [['Phone', '📱'], ['Laptop', '💻'], ['Emergency fund', '🛟'], ['Travel', '✈️'], ['Gadgets', '🎧'], ['Car', '🚗'],
  ['House', '🏠'], ['Education', '🎓'], ['Wedding', '💍'], ['Gifts', '🎁'], ['Health', '🩺'], ['Concert', '🎤'], ['Business', '🏪'], ['Pet', '🐾']];
const INCOME_SUGGESTIONS = [['Salary', '💼', []], ['Side hustle', '💻', []], ['Freelance', '🧑‍💻', []], ['Business', '🏪', []],
  ['Allowance', '🎒', []], ['Gifts received', '💝', []], ['Interest', '📈', []], ['Refunds', '↩️', []], ['Other income', '💰', []]];

const ICON_SETS = [
  ['Money', ['💰', '💵', '💳', '🏦', '👛', '💸', '🪙', '🧾', '📈', '🐷', '💎', '🏧']],
  ['Food & drinks', ['🍽️', '🍔', '🍜', '🍕', '🍣', '🍱', '🥗', '🍳', '🍰', '🧋', '☕', '🥤', '🍺', '🛒']],
  ['Getting around', ['🚗', '🚕', '🚌', '🚇', '🛵', '🚲', '⛽', '✈️', '🅿️', '🚢']],
  ['Home & bills', ['🏠', '🏡', '🔑', '💡', '⚡', '💧', '📶', '📱', '🧺', '🛋️', '🧹', '🔧']],
  ['Shopping & beauty', ['🛍️', '👗', '👟', '👠', '💄', '💅', '💍', '👜', '🧴', '🎀', '⌚', '🕶️']],
  ['Health & fitness', ['🩺', '💊', '🏥', '🦷', '🧘', '🏋️', '🏃', '❤️']],
  ['Fun & hobbies', ['🎬', '📺', '🎮', '🎵', '🎨', '🎉', '🎟️', '📷', '⚽', '🏀', '🎤', '🎲']],
  ['Learning & work', ['📚', '🎓', '✏️', '💼', '💻', '🖥️', '📝', '📊']],
  ['People & pets', ['🎁', '💝', '👶', '👨‍👩‍👧', '🤝', '💌', '🐶', '🐱', '🐾', '🙏']],
  ['Other', ['📦', '🏷️', '⭐', '🌸', '🌙', '✨', '☁️', '🔥', '🛟', '🏝️', '🌍', '🎯']],
];
const DEBT_CATS = [['🍔', 'Food'], ['🎟️', 'Tickets'], ['🚕', 'Transport'], ['📱', 'Load'], ['🛍️', 'Shopping'],
  ['💸', 'Cash loan'], ['🧾', 'Bills'], ['🎁', 'Gift'], ['🏠', 'Rent'], ['📦', 'Other']];
const SUB_PRESETS = [['Netflix', '📺'], ['Spotify', '🎵'], ['YouTube Premium', '▶️'], ['Disney+', '🏰'], ['Prime Video', '🎬'],
  ['HBO Max', '🎞️'], ['iCloud', '☁️'], ['Google One', '🗂️'], ['ChatGPT', '🤖'], ['Canva', '🎨'], ['Gym', '🏋️'], ['Mobile plan', '📶']];

const CURRENCIES = [
  ['PHP', 'Philippine Peso'], ['USD', 'US Dollar'], ['EUR', 'Euro'], ['GBP', 'British Pound'],
  ['INR', 'Indian Rupee'], ['JPY', 'Japanese Yen'], ['CNY', 'Chinese Yuan'], ['AUD', 'Australian Dollar'],
  ['CAD', 'Canadian Dollar'], ['SGD', 'Singapore Dollar'], ['HKD', 'Hong Kong Dollar'], ['MYR', 'Malaysian Ringgit'],
  ['IDR', 'Indonesian Rupiah'], ['THB', 'Thai Baht'], ['VND', 'Vietnamese Dong'], ['KRW', 'South Korean Won'],
  ['AED', 'UAE Dirham'], ['SAR', 'Saudi Riyal'], ['CHF', 'Swiss Franc'], ['SEK', 'Swedish Krona'],
  ['NOK', 'Norwegian Krone'], ['DKK', 'Danish Krone'], ['PLN', 'Polish Zloty'], ['NZD', 'New Zealand Dollar'],
  ['ZAR', 'South African Rand'], ['NGN', 'Nigerian Naira'], ['BRL', 'Brazilian Real'], ['MXN', 'Mexican Peso'],
];

const GREETINGS = {
  angel: {
    morning: ['Good morning, {n}', 'Rise and shine, {n}', 'Morning, sunshine {n}', 'Coffee first, {n}?', 'Hello, pretty {n}', 'New day, new glow, {n}'],
    afternoon: ['Good afternoon, {n}', 'Hey there, {n}', 'Afternoon slay, {n}', 'Snack break, {n}?', 'Looking cute, {n}', 'Keep glowing, {n}'],
    evening: ['Good evening, {n}', 'Cozy night, {n}', 'Unwind time, {n}', 'Evening, lovely {n}', 'Wind down, {n}'],
    night: ['Still up, {n}?', 'Sweet dreams soon, {n}', 'Night owl {n}', 'Midnight check-in, {n}'],
  },
  orenz: {
    morning: ['Good morning, {n}.', 'Rise and grind, {n}.', "Morning, {n}. Let's go.", 'Up early, {n}?', 'New day, {n}.', 'Coffee and focus, {n}.'],
    afternoon: ['Good afternoon, {n}.', 'Locked in, {n}?', 'Keep moving, {n}.', "What's up, {n}.", 'Stay sharp, {n}.', 'Halfway there, {n}.'],
    evening: ['Good evening, {n}.', 'Evening, {n}.', 'Clock out, {n}.', 'Easy night, {n}.', 'Wind down, {n}.'],
    night: ['Late one, {n}?', 'Still up, {n}?', 'Night shift, {n}.', 'Get some rest, {n}.'],
  },
};
const SESSION_SEED = Math.floor(Math.random() * 1000);

/* ---------- Helpers ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const num = (v) => round2(parseFloat(String(v ?? '').replace(/[^0-9.\-]/g, '')));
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

/** "1234567.5" -> "1,234,567.5" (keeps what the user typed after the dot) */
function groupNum(s) {
  s = String(s);
  const neg = s.startsWith('-') || s.startsWith('−');
  if (neg) s = s.slice(1);
  const [i, d] = s.split('.');
  const g = (i || '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (neg ? '-' : '') + g + (d !== undefined ? '.' + d : '');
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
// Amounts in tight boxes (marked data-fit="<number>"): show full decimals when they fit,
// drop the decimals when they don't, and only as a last resort use the short form (₱1.2M).
function fmtWhole(n) {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n); }
  catch { return fmt(Math.round(n)).replace(/\.\d+$/, ''); }
}
function fitMoney(root = document) {
  root.querySelectorAll('[data-fit]').forEach((el) => {
    const n = Number(el.dataset.fit) || 0;
    const tries = [fmt(n), fmtWhole(n), compact(n)];
    for (const t of tries) {
      el.textContent = t;
      if (el.scrollWidth <= el.clientWidth + 1) break;
    }
  });
}
let fitTimer = 0;
addEventListener('resize', () => { clearTimeout(fitTimer); fitTimer = setTimeout(() => fitMoney(), 120); });
document.fonts?.ready.then(() => fitMoney());
function currencySymbol() {
  try {
    const p = new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency }).formatToParts(0);
    return p.find((x) => x.type === 'currency')?.value || state.settings.currency;
  } catch { return state.settings.currency; }
}
function compact(n) {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: state.settings.currency, notation: 'compact', maximumFractionDigits: 1 }).format(n); }
  catch { return String(Math.round(n)); }
}

/* ---------- State ---------- */
// Everyone has their own categories, so a new Trackie starts with only the built-in Free spend.
function defaultCategories() { return [freeCategory(), ...REC_CATS.map((c) => ({ ...c }))]; }
// Built-in "Free spend": the money left after every budget is covered, to spend on anything.
const FREE = 'free';
const freeCategory = () => ({ id: FREE, name: 'Free spend', icon: '🎈', color: '#f472b6', type: 'expense', parentId: null, builtIn: true });
// Built-in categories for Bills & subscriptions: set automatically by the bill form, never picked in Quick add.
const SUBS = 'subs', BILLS = 'bills';
const REC_CATS = [
  { id: SUBS, name: 'Subscriptions', icon: '📺', color: '#a78bfa', type: 'expense', parentId: null, builtIn: true },
  { id: BILLS, name: 'Bills', icon: '🧾', color: '#60a5fa', type: 'expense', parentId: null, builtIn: true },
];
const isRecCat = (id) => id === SUBS || id === BILLS;
function defaultState() {
  return {
    version: 3,
    settings: { currency: 'USD', theme: 'system', skin: 'angel', onboarded: false, weekStart: 1, expectedIncome: 0, lastAccountId: '', freeSince: todayISO().slice(0, 7) + '-01' },
    accounts: [],
    categories: defaultCategories(),
    budgets: {}, moves: [], goals: [], debts: [], recurring: [], transactions: [],
  };
}

function migrateV1(s) {
  return {
    ...s,
    version: 2,
    accounts: [
      { id: 'a1', name: 'Cash', type: 'cash', icon: '👛', opening: 0 },
      { id: 'a2', name: 'E-wallet', type: 'ewallet', icon: '📱', opening: 0 },
      { id: 'a3', name: 'Bank', type: 'bank', icon: '🏦', opening: 0 },
    ],
    categories: (s.categories || []).map((c) => ({ ...c, parentId: null })),
    transactions: (s.transactions || []).map((t) => ({ ...t, accountId: 'a1' })),
    budgets: Object.fromEntries(Object.entries(s.budgets || {}).filter(([, v]) => Number(v) > 0)
      .map(([k, v]) => [k, { period: 'monthly', mode: 'fixed', value: Number(v), subs: {}, since: '2000-01-01' }])),
  };
}
function migrateV2(s) {
  // Debts become one record per person with line items.
  s.debts = (Array.isArray(s.debts) ? s.debts : []).filter((d) => d && d.id).map((d) => d.items ? d : ({
    id: d.id, kind: d.kind === 'debt' ? 'debt' : 'owed', person: d.person || 'Someone', createdAt: d.createdAt || Date.now(),
    items: [{ id: 'it-' + d.id, label: d.note || (d.kind === 'debt' ? 'Loan' : 'Owed'), icon: '📦', amount: round2(d.total),
      date: d.createdAt ? toISO(new Date(d.createdAt)) : todayISO(), dueDate: d.dueDate || '' }],
  }));
  // Budgets no longer carry leftovers into the next period.
  for (const b of Object.values(s.budgets || {})) if (b && typeof b === 'object') delete b.rollover;
  // Remove the starter placeholder accounts if they were never used or changed.
  const used = new Set();
  for (const t of s.transactions || []) { used.add(t.accountId); used.add(t.toAccountId); }
  for (const r of s.recurring || []) used.add(r.accountId);
  const starters = { a1: 'Cash', a2: 'E-wallet', a3: 'Bank' };
  s.accounts = (s.accounts || []).filter((a) => !(starters[a.id] && a.name === starters[a.id] && !Number(a.opening) && !a.archived && !used.has(a.id)));
  s.settings = { skin: 'angel', ...(s.settings || {}) };
  s.version = 3;
  return s;
}

function normalize(s) {
  const d = defaultState();
  if (!s || typeof s !== 'object') return d;
  if (!s.version || s.version < 2) s = migrateV1(s);
  if (s.version < 3) s = migrateV2(s);
  const arr = (x) => (Array.isArray(x) ? x.filter((o) => o && typeof o === 'object' && o.id) : []);
  const out = {
    version: 3,
    settings: { ...d.settings, ...(s.settings || {}) },
    accounts: arr(s.accounts).filter((a) => a.name),
    categories: arr(s.categories).filter((c) => c.name && (c.type === 'income' || c.type === 'expense')),
    budgets: s.budgets && typeof s.budgets === 'object' ? s.budgets : {},
    moves: arr(s.moves), goals: arr(s.goals), recurring: arr(s.recurring),
    debts: arr(s.debts).map((x) => ({ ...x, items: arr(x.items).map((i) => ({ ...i, amount: round2(i.amount) })) })),
    transactions: arr(s.transactions)
      .filter((t) => Number.isFinite(Number(t.amount)) && /^\d{4}-\d{2}-\d{2}$/.test(t.date))
      .map((t) => ({ ...t, amount: round2(t.amount) })),
  };
  if (!['angel', 'orenz'].includes(out.settings.skin)) out.settings.skin = 'angel';
  if (!out.settings.palettes || typeof out.settings.palettes !== 'object') out.settings.palettes = {};
  if (!out.categories.some((c) => c.id === FREE)) out.categories.push(freeCategory());
  else { const f = out.categories.find((c) => c.id === FREE); Object.assign(f, { type: 'expense', parentId: null, builtIn: true }); }
  delete out.budgets[FREE]; // Free spend is worked out, never a set limit
  if (!out.settings.freeSince) out.settings.freeSince = todayISO().slice(0, 7) + '-01'; // no month-end card for months before it existed
  const catIds = new Set(out.categories.map((c) => c.id));
  for (const k of Object.keys(out.budgets)) {
    const b = out.budgets[k];
    if (!catIds.has(k) || !b || typeof b !== 'object') { delete out.budgets[k]; continue; }
    b.subs = b.subs && typeof b.subs === 'object' ? b.subs : {};
  }
  useRecCats(out);
  pruneUnbudgeted(out);
  return out;
}
// A spending category exists only while it has a budget. Any without one is removed: its entries and
// repeating payments go to Free spend (the old name is kept in the note), and the name comes back as a suggestion.
// Subscriptions always go to the built-in Subscriptions category, other bills to Bills (with the entries they logged).
// Your own "Subscriptions" or "Bills" category is folded into the built-in one (a subcategory's name is kept in the note).
function useRecCats(s) {
  for (const b of REC_CATS) {
    const c = s.categories.find((x) => x.id === b.id);
    if (c) Object.assign(c, { type: 'expense', parentId: null, builtIn: true }); else s.categories.push({ ...b });
    delete s.budgets[b.id];
  }
  const into = new Map(); // old category id → [built-in id, name to keep in the note]
  for (const g of s.categories) {
    if (g.type !== 'expense' || g.parentId || g.builtIn) continue;
    const to = /^subscriptions?$/i.test(g.name.trim()) ? SUBS : /^bills?(\s*(&|and)\s*utilities)?$/i.test(g.name.trim()) ? BILLS : null;
    if (!to) continue;
    into.set(g.id, [to, '']);
    for (const c of s.categories) if (c.parentId === g.id) into.set(c.id, [to, c.name]);
  }
  for (const c of s.categories) if (isRecCat(c.parentId)) into.set(c.id, [c.parentId, c.name]);
  const recTo = new Map();
  for (const r of s.recurring) {
    if (r.type !== 'expense') continue;
    r.catId = r.isSub ? SUBS : BILLS;
    recTo.set(r.id, r.catId);
  }
  for (const t of s.transactions) {
    if (t.type !== 'expense') continue;
    if (recTo.has(t.recurringId)) { t.catId = recTo.get(t.recurringId); continue; }
    const hit = into.get(t.catId); if (!hit) continue;
    const [to, name] = hit, note = String(t.note || '');
    if (name && !note.toLowerCase().includes(name.toLowerCase())) t.note = note ? `${name} · ${note}` : name;
    t.catId = to;
  }
  for (const id of into.keys()) { delete s.budgets[id]; for (const b of Object.values(s.budgets)) if (b?.subs) delete b.subs[id]; }
  s.categories = s.categories.filter((c) => !into.has(c.id));
}
function pruneUnbudgeted(s) {
  const gone = s.categories.filter((c) => c.type === 'expense' && !c.parentId && !c.builtIn && !s.budgets[c.id]);
  if (!gone.length) return;
  const known = new Set(EXPENSE_SUGGESTIONS.map(([n]) => n.toLowerCase()));
  const extra = Array.isArray(s.settings.extraSuggestions) ? s.settings.extraSuggestions.filter((x) => Array.isArray(x) && x[0]) : [];
  const nameOf = new Map();
  for (const g of gone) {
    nameOf.set(g.id, g.name);
    for (const c of s.categories) if (c.parentId === g.id) nameOf.set(c.id, c.name);
    if (!known.has(g.name.toLowerCase()) && !extra.some(([n]) => n.toLowerCase() === g.name.toLowerCase())) extra.push([g.name, g.icon || '🏷️']);
  }
  for (const t of s.transactions) {
    if (!nameOf.has(t.catId)) continue;
    const name = nameOf.get(t.catId), note = String(t.note || '');
    if (!note.toLowerCase().includes(name.toLowerCase())) t.note = note ? `${name} · ${note}` : name;
    t.catId = FREE;
  }
  for (const r of s.recurring) if (nameOf.has(r.catId)) r.catId = FREE;
  s.categories = s.categories.filter((c) => !nameOf.has(c.id));
  s.settings.extraSuggestions = extra;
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

/* ---------- Theme ---------- */
const skin = () => state.settings.skin;
// The name in greetings: the one the user typed, else the theme's default (Angel or Renz).
const defaultName = (sk = skin()) => (sk === 'orenz' ? 'Renz' : 'Angel');
const userName = () => String(state.settings.name || '').trim() || defaultName();
const fx = (angel, orenz = '') => (skin() === 'orenz' ? orenz : angel);
function isDark() {
  const t = state.settings.theme;
  return t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
}
/* Color palettes inside each theme. The first one is the theme's original look.
   sw = preview swatches, bar = phone status-bar color [light, dark], chart = category colors. */
const PALETTES = {
  angel: [
    { id: 'blossom', name: 'Blossom', note: 'Pink & lavender', sw: ['#f37aa8', '#d387e0', '#a98cf0'], bar: ['#fff7f9', '#1b1219'] },
    { id: 'melon', name: 'Melon', note: 'Peachy coral', sw: ['#f8c2b7', '#f79f9f', '#e46f6f'], bar: ['#fff6f3', '#1d1414'],
      chart: ['#e46f6f', '#f79f9f', '#b8665a', '#f8c2b7', '#ee8787', '#a8463f', '#f8b1ab', '#d98c7a'] },
    { id: 'rose', name: 'Rose', note: 'Bold rose red', sw: ['#ffb3c1', '#ff4d6d', '#c9184a'], bar: ['#fff5f7', '#1c0f13'],
      chart: ['#c9184a', '#ff758f', '#ff4d6d', '#ffb3c1', '#a4133c', '#ff8fa3', '#800f2f', '#e8607e'] },
    { id: 'mocha', name: 'Mocha', note: 'Dusty rose & cocoa', sw: ['#f3d7d9', '#b27b6f', '#6b4638'], bar: ['#fbf4f3', '#1a1311'],
      chart: ['#6b4638', '#d9a2a0', '#b27b6f', '#f3d7d9', '#8c5e51', '#c78f8a', '#4a3027', '#e8c0bc'] },
  ],
  orenz: [
    { id: 'mono', name: 'Mono', note: 'Black & white', sw: ['#111111', '#6e6e6e', '#e6e6e6'], bar: ['#f4f4f4', '#0c0c0c'] },
    { id: 'graphite', name: 'Graphite', note: 'Charcoal grays', sw: ['#111111', '#343434', '#575757'], bar: ['#efefef', '#111111'] },
    { id: 'midnight', name: 'Midnight', note: 'Cool slate', sw: ['#000816', '#2e3540', '#444c57'], bar: ['#eceef2', '#000816'],
      chart: ['#000816', '#2e3540', '#444c57', '#6b7583', '#18202a', '#8d96a3', '#b5bcc6'],
      chartDark: ['#c9d0da', '#8d96a3', '#6b7583', '#444c57', '#a9b2be', '#2e3540', '#e8ebf0'] },
    { id: 'navy', name: 'Navy', note: 'Deep blue & stone', sw: ['#0d1b2a', '#415a77', '#e0e1dd'], bar: ['#e3e4e0', '#0d1b2a'],
      chart: ['#0d1b2a', '#415a77', '#778da9', '#1b263b', '#a9b8cb', '#2c3e57', '#c9d1dc'],
      chartDark: ['#e0e1dd', '#778da9', '#415a77', '#a9b8cb', '#5a7393', '#c9d1dc', '#2c3e57'] },
  ],
};
function palette(sk = skin()) {
  const list = PALETTES[sk] || [];
  return list.find((p) => p.id === state.settings.palettes?.[sk]) || list[0];
}

/* ---------- Logo colors (follow the theme + palette) ----------
   Orenz: dark tile, light ring, both in the palette's own colors.
   Angel: the colors swap: a soft palette-colored tile with a dark ring and "t".
   Keys: tile gradient (bg1, bg2), ring gradient (ring1, ring2), track, t, spark, dot,
   plus splash text colors (tag, sub) and the splash glow. */
const LOGO_COLORS = {
  orenz: {
    navy: { bg1: '#2c3e57', bg2: '#0d1b2a', ring1: '#e0e1dd', ring2: '#778da9', track: 'rgba(119,141,169,.26)', t: '#f2f3ef', spark: '#c9d1dc', dot: '#a9b8cb', tag: '#e0e1dd', sub: '#98a6b8', glow: 'rgba(169,184,203,.14)' },
    mono: { bg1: '#2c2c2c', bg2: '#0c0c0c', ring1: '#ffffff', ring2: '#a6a6a6', track: 'rgba(255,255,255,.16)', t: '#ffffff', spark: '#e6e6e6', dot: '#c4c4c4', tag: '#e6e6e6', sub: '#8a8a8a', glow: 'rgba(255,255,255,.10)' },
    graphite: { bg1: '#575757', bg2: '#1c1c1c', ring1: '#efefef', ring2: '#9c9c9c', track: 'rgba(255,255,255,.18)', t: '#f4f4f4', spark: '#d6d6d6', dot: '#bcbcbc', tag: '#e0e0e0', sub: '#a0a0a0', glow: 'rgba(255,255,255,.10)' },
    midnight: { bg1: '#2e3540', bg2: '#000816', ring1: '#e8ebf0', ring2: '#8d96a3', track: 'rgba(181,188,198,.22)', t: '#eceef2', spark: '#c9d0da', dot: '#b5bcc6', tag: '#c9d0da', sub: '#8d96a3', glow: 'rgba(201,208,218,.12)' },
  },
  angel: {
    melon: { bg1: '#f8c2b7', bg2: '#e46f6f', ring1: '#b8665a', ring2: '#7a2f29', track: 'rgba(122,47,41,.16)', t: '#7a2f29', spark: '#ffffff', dot: '#fff4f0', tag: '#7a2f29', sub: 'rgba(122,47,41,.68)', glow: 'rgba(255,255,255,.30)' },
    blossom: { bg1: '#f9b4cf', bg2: '#a98cf0', ring1: '#4a2560', ring2: '#2a1640', track: 'rgba(42,22,64,.16)', t: '#2a1640', spark: '#ffffff', dot: '#fff4fa', tag: '#2a1640', sub: 'rgba(42,22,64,.68)', glow: 'rgba(255,255,255,.30)' },
    rose: { bg1: '#ffb3c1', bg2: '#ff4d6d', ring1: '#800f2f', ring2: '#4d0819', track: 'rgba(77,8,25,.16)', t: '#4d0819', spark: '#ffffff', dot: '#fff2f4', tag: '#4d0819', sub: 'rgba(77,8,25,.68)', glow: 'rgba(255,255,255,.30)' },
    mocha: { bg1: '#f3d7d9', bg2: '#b27b6f', ring1: '#6b4638', ring2: '#3e2a22', track: 'rgba(62,42,34,.16)', t: '#3e2a22', spark: '#ffffff', dot: '#fff7f5', tag: '#3e2a22', sub: 'rgba(62,42,34,.68)', glow: 'rgba(255,255,255,.30)' },
  },
};
function logoColors() {
  const set = LOGO_COLORS[skin()] || LOGO_COLORS.orenz;
  return set[palette()?.id] || Object.values(set)[0];
}
let logoSeq = 0;
// The Trackie mark as inline SVG. With no colors given it uses the --lg-* CSS variables, so it recolors live.
function logoSVG(c = null) {
  const v = (k) => (c ? c[k] : `var(--lg-${k})`);
  const id = 'lg' + (++logoSeq);
  return `<svg class="logo-svg" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
    <linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:${v('bg1')}"/><stop offset="1" style="stop-color:${v('bg2')}"/></linearGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:${v('ring1')}"/><stop offset="1" style="stop-color:${v('ring2')}"/></linearGradient></defs>
    <rect width="100" height="100" rx="23" fill="url(#${id}b)"/>
    <g transform="translate(50 50.7) scale(.87) translate(-50 -50)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="50" cy="50" r="34" stroke-width="9" style="stroke:${v('track')}"/>
      <circle cx="50" cy="50" r="34" stroke-width="9" stroke="url(#${id}r)" stroke-dasharray="167.3 213.6" transform="rotate(-18 50 50)"/>
      <path d="M68.5 13.5 Q68.5 21.5 76.5 21.5 Q68.5 21.5 68.5 29.5 Q68.5 21.5 60.5 21.5 Q68.5 21.5 68.5 13.5 Z" stroke="none" style="fill:${v('spark')}"/>
      <path d="M47.6 34 V56.8 C47.6 64.6 54.1 64.6 60.5 60.9 M38.4 44.2 H58.8" stroke-width="7.1" style="stroke:${v('t')}"/>
      <circle cx="60.8" cy="54" r="2.6" stroke="none" style="fill:${v('dot')}"/>
    </g></svg>`;
}
let lastLogoKey = '';
function applyLogoColors() {
  const c = logoColors();
  const key = skin() + '/' + palette()?.id;
  if (key === lastLogoKey) return;
  lastLogoKey = key;
  const root = document.documentElement;
  for (const [k, val] of Object.entries(c)) root.style.setProperty('--lg-' + k, val);
  // Browser tab icon follows too (the installed home-screen icon is fixed by the system).
  const link = $('link[rel="icon"]');
  if (link) { link.type = 'image/svg+xml'; link.href = 'data:image/svg+xml,' + encodeURIComponent(logoSVG(c)); }
}
/* ---------- Home-screen app icon ----------
   One icon per palette (icons/app/<key>/, manifests/<key>.webmanifest; Orenz · Navy uses the root
   manifest.webmanifest). Before installing, the icon follows the theme; once installed it is frozen in
   settings.appIcon and only changes from More → App icon. index.html picks the same file at load. */
const iconKeyOf = (sk, palId) => sk + '-' + palId;
const ICON_KEYS = ['angel', 'orenz'].flatMap((sk) => PALETTES[sk].map((p) => iconKeyOf(sk, p.id)));
const themeIconKey = () => iconKeyOf(skin(), palette().id);
const appIconKey = () => (ICON_KEYS.includes(state.settings.appIcon) ? state.settings.appIcon : themeIconKey());
function iconInfo(key) {
  const [sk, id] = key.split('-');
  const p = PALETTES[sk]?.find((x) => x.id === id);
  return { sk, id, colors: LOGO_COLORS[sk]?.[id], name: `${sk === 'orenz' ? 'Orenz' : 'Angel'} · ${p?.name || id}` };
}
function applyAppIcon() {
  const k = appIconKey();
  const orig = k === 'orenz-navy';
  const set = (sel, href) => { const l = $(sel); if (l && l.getAttribute('href') !== href) l.setAttribute('href', href); };
  set('link[rel="manifest"]', orig ? 'manifest.webmanifest' : `manifests/${k}.webmanifest`);
  set('link[rel="apple-touch-icon"]', orig ? 'icons/apple-touch-icon.png' : `icons/app/${k}/apple-touch-icon.png`);
}
function appIconPicker(current, action = "") {
  return ['angel', 'orenz'].map((sk) => `<div class="ic-group"><span>${sk === 'orenz' ? 'Orenz' : 'Angel'}</span><div class="ic-pick">
    ${PALETTES[sk].map((p) => { const k = iconKeyOf(sk, p.id);
      return `<button type="button" class="ic-opt ${k === current ? 'on' : ''}" data-icon="${k}"${action ? ` data-action="${action}"` : ""} aria-label="${esc(iconInfo(k).name)}" aria-pressed="${k === current}">
        <span class="ic-img">${logoSVG(LOGO_COLORS[sk][p.id])}</span><small>${esc(p.name)}</small></button>`; }).join('')}
  </div></div>`).join('');
}

function applyTheme() {
  const root = document.documentElement;
  root.dataset.skin = skin();
  const pal = palette();
  if (pal && pal !== PALETTES[skin()][0]) root.dataset.palette = pal.id; else delete root.dataset.palette;
  const t = state.settings.theme;
  if (t === 'light' || t === 'dark') root.dataset.theme = t; else delete root.dataset.theme;
  applyLogoColors();
  applyAppIcon();
  // Status bar matches the splash while it is up, the theme's color after.
  $('meta[name="theme-color"]').setAttribute('content', $('#splash') ? logoColors().bg2 : isDark() ? pal.bar[1] : pal.bar[0]);
}
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { applyTheme(); if (!sheetOpen) render(); });
function chartColor(id, index) {
  const pal = palette();
  const set = (isDark() && pal?.chartDark) || pal?.chart;
  if (set) return set[index % set.length];
  if (skin() === 'orenz') { const g = isDark() ? GRAYS_DARK : GRAYS_LIGHT; return g[index % g.length]; }
  return (catById(id) || UNKNOWN_CAT).color;
}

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
  const a = accById(state.settings.lastAccountId);
  return a && !a.archived ? a.id : activeAccounts()[0]?.id || '';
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

/* Debts: one record per person, with items. Payments can target one item or the total (oldest first). */
const debtPayments = (d) => state.transactions.filter((t) => t.type === 'debt' && t.debtId === d.id && t.role === 'payment');
function debtItems(d) {
  const key = 'di|' + d.id;
  if (memo.has(key)) return memo.get(key);
  const items = d.items.map((it) => ({ ...it, paid: 0 }));
  let pool = 0;
  for (const p of debtPayments(d)) {
    const it = p.itemId && items.find((i) => i.id === p.itemId);
    if (it) it.paid += p.amount; else pool += p.amount;
  }
  for (const it of items) if (it.paid > it.amount) { pool += it.paid - it.amount; it.paid = it.amount; }
  const order = items.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  for (const it of order) {
    if (pool <= 0) break;
    const take = Math.min(it.amount - it.paid, pool);
    it.paid += take; pool -= take;
  }
  for (const it of items) { it.paid = round2(it.paid); it.left = round2(it.amount - it.paid); }
  memo.set(key, items);
  return items;
}
const debtTotal = (d) => sum(d.items, (i) => i.amount);
const debtPaid = (d) => sum(debtPayments(d), (t) => t.amount);
const debtLeft = (d) => round2(Math.max(0, debtTotal(d) - debtPaid(d)));
function debtNextDue(d) {
  return debtItems(d).filter((i) => i.left > 0 && i.dueDate).map((i) => i.dueDate).sort()[0] || '';
}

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
  const base = { id: uid(), amount: r.amount, date, note: r.name, accountId: accById(r.accountId) ? r.accountId : (lastAccount() || null), recurringId: r.id, createdAt: Date.now() };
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
  if (r.icon) return r.icon;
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
/* Leftover moves (state.moves): { budgetId, period, amount, toKind, toId, toPeriod, date }.
   toKind: 'budget' (toId = a budget, or the same one = roll over), 'free' (Free spend; old 'wallet' moves mean the same),
   'savings' (toId = goal). Where a move ends up: toPeriod, or for old free moves the month it was made. */
const outKind = (m) => (m.toKind === 'wallet' ? 'free' : (m.toKind === 'budget' && m.toId === m.budgetId) || (m.toKind === 'free' && m.budgetId === FREE) ? 'rollover' : m.toKind);
const freeTarget = (m) => (m.toKind === 'free' || m.toKind === 'wallet') && (m.toPeriod || String(m.date || '').slice(0, 7));
const LEFTOVER_MODES = [['ask', 'Ask me'], ['rollover', 'Roll over'], ['free', 'To Free spend']];
const budgetOf = (gid) => (gid === FREE ? { period: 'monthly', mode: 'free', since: state.settings.freeSince, leftover: state.settings.freeLeftover || 'ask' } : state.budgets[gid]);
function budgetStats(gid, p) {
  if (gid === FREE) return freeStats(p);
  const key = `b|${gid}|${p.key}`;
  if (memo.has(key)) return memo.get(key);
  const b = state.budgets[gid];
  const base = budgetBase(gid, p);
  let mIn = 0, rolledIn = 0;
  const out = { free: 0, savings: 0, budget: 0, rollover: 0 };
  for (const m of state.moves) {
    if (m.toKind === 'budget' && m.toId === gid && m.toPeriod === p.key) { if (m.budgetId === gid) rolledIn += m.amount; else mIn += m.amount; }
    if (m.budgetId === gid && m.period === p.key) { const k = outKind(m); out[k] = (out[k] || 0) + m.amount; }
  }
  const mOut = out.free + out.savings + out.budget + out.rollover;
  const available = round2(base + mIn + rolledIn - mOut);
  const spent = spentBetween(p.start, p.end, (t) => groupId(t.catId) === gid);
  const left = round2(available - spent);
  const planned = plannedFor((c) => groupId(c) === gid, p);
  const today = todayISO();
  const daysLeft = today > p.end ? 0 : daysBetween(today < p.start ? p.start : today, p.end) + 1;
  const spendable = round2(left - planned);
  const res = {
    gid, b, p, base, mIn: round2(mIn), rolledIn: round2(rolledIn), out, mOut: round2(mOut), available, spent, left, planned, spendable, daysLeft,
    perDay: daysLeft ? round2(Math.max(0, spendable) / daysLeft) : 0,
    pct: available > 0 ? (spent / available) * 100 : (spent > 0 ? 100 : 0),
  };
  memo.set(key, res);
  return res;
}
// Weeks that start in a month: a weekly budget's share of that month.
function weeksStartingIn(m) {
  const out = [];
  for (let d = m + '-01'; d.startsWith(m); d = addDays(d, 1)) { const w = periodOf('weekly', d); if (w.start.startsWith(m) && !out.some((x) => x.key === w.key)) out.push(w); }
  return out;
}
// Spending that comes out of Free spend: the Free spend category and any category without a budget.
const isFreeCat = (catId) => { const g = groupId(catId); return g === FREE || (g && !state.budgets[g]); };
/* Free spend works from your wallet: the total across all accounts (savings deposits already left it),
   minus what your budgets still hold for this period. Whatever isn't set aside is free to spend.
   So income doesn't have to be logged: money added straight to an account counts too.
   Spending without a budget, and anything a budget goes over, lowers the wallet and so lowers Free spend. */
function balancesAsOf(date) {
  const bal = {};
  for (const a of state.accounts) bal[a.id] = Number(a.opening) || 0;
  for (const t of state.transactions) if (t.date <= date) for (const [id, v] of effects(t)) if (id in bal) bal[id] += v;
  return bal;
}
function freeStats(p) {
  const key = `f|${p.key}`;
  if (memo.has(key)) return memo.get(key);
  const today = todayISO();
  const at = today < p.end ? today : p.end; // the month so far, or its last day
  const wallet = round2(at === today ? totalBalance() : sum(Object.values(balancesAsOf(at)), (v) => v));
  const held = [];
  for (const gid of budgetIds()) {
    const b = state.budgets[gid];
    const bp = periodOf(b.period, at);
    if (bp.start < (b.since || '9999')) continue;
    const st = budgetStats(gid, bp);
    if (st.left > 0.009) held.push({ gid, left: st.left });
  }
  const committed = round2(sum(held, (h) => h.left));
  let over = 0;
  for (const gid of budgetIds()) {
    const b = state.budgets[gid];
    for (const bp of b.period === 'weekly' ? weeksStartingIn(p.key) : [p]) {
      if (bp.start < (b.since || '9999') || bp.start > at) continue;
      const st = budgetStats(gid, bp);
      if (st.left < 0) over += -st.left;
    }
  }
  const spentFree = spentBetween(p.start, at, (t) => isFreeCat(t.catId));
  const spent = round2(spentFree + over);
  const left = round2(wallet - committed);
  const available = round2(Math.max(0, left) + spent); // what Free spend had this month, before this month's free spending
  const planned = plannedFor((c) => isFreeCat(c), { start: at, end: p.end });
  const daysLeft = today > p.end ? 0 : daysBetween(today < p.start ? p.start : today, p.end) + 1;
  const spendable = round2(left - planned);
  const res = {
    gid: FREE, b: budgetOf(FREE), p, wallet, held, committed, savings: round2(sum(state.goals, goalSaved)),
    spentFree, over: round2(over), spent, left, available, planned, spendable, daysLeft,
    out: { free: 0, savings: 0, budget: 0, rollover: 0 }, mIn: 0, rolledIn: 0, mOut: 0, base: left,
    perDay: daysLeft ? round2(Math.max(0, spendable) / daysLeft) : 0,
    pct: available > 0 ? (spent / available) * 100 : (spent > 0 ? 100 : 0),
  };
  memo.set(key, res);
  return res;
}
const currentStats = (gid) => budgetStats(gid, periodOf(budgetOf(gid).period, todayISO()));
const budgetIds = () => Object.keys(state.budgets).filter((id) => catById(id));
const pctClass = (pct) => (pct > 100 ? 'over' : pct >= 80 ? 'warn' : '');

// Last period's unused money, per budget (and Free spend), still waiting for a choice.
function lastLeftovers() {
  const out = [];
  for (const gid of budgetIds()) {
    const b = budgetOf(gid);
    const pp = prevPeriod(b.period, periodOf(b.period, todayISO()));
    if (pp.start < (b.since || '9999')) continue;
    const st = budgetStats(gid, pp);
    if (st.left > 0.009) out.push(st);
  }
  return out;
}
const leftoverPrompts = () => lastLeftovers().filter((st) => (st.b.leftover || 'ask') === 'ask');
// Moves a leftover: kind 'rollover' (into the same budget's current period), 'free' (this month's Free spend),
// 'budget' (another budget, toId) or 'savings' (goal toId, with a deposit entry from account acc).
function leftoverMove(gid, periodKey, kind, amount, { toId = null, acc = null, auto = false } = {}) {
  const b = budgetOf(gid);
  const today = todayISO();
  const m = { id: uid(), budgetId: gid, period: periodKey, amount: round2(amount), date: today };
  if (auto) m.auto = true;
  if (kind === 'rollover') {
    Object.assign(m, gid === FREE ? { toKind: 'free', toPeriod: monthOf(today) } : { toKind: 'budget', toId: gid, toPeriod: periodOf(b.period, today).key });
  } else if (kind === 'free') Object.assign(m, { toKind: 'free', toPeriod: monthOf(today) });
  else if (kind === 'budget') Object.assign(m, { toKind: 'budget', toId, toPeriod: periodOf(budgetOf(toId).period, today).key });
  else if (kind === 'savings') {
    const tx = { id: uid(), type: 'save', flow: 'in', amount: m.amount, goalId: toId, accountId: acc, date: today,
      note: gid === FREE ? 'From Free spend' : `Unused ${catById(gid)?.name || ''} money`, createdAt: Date.now() };
    state.transactions.push(tx);
    Object.assign(m, { toKind: 'savings', toId, txId: tx.id });
  }
  state.moves.push(m);
  return m;
}
function undoMove(m) {
  state.moves = state.moves.filter((x) => x.id !== m.id);
  if (m.txId) state.transactions = state.transactions.filter((t) => t.id !== m.txId);
  save(); render();
}
// Budgets set to "Roll over" or "To Free spend" handle last period's leftover on their own.
function autoLeftovers() {
  const done = [];
  for (const st of lastLeftovers()) {
    const mode = st.b.leftover || 'ask';
    if (mode === 'ask' || (mode === 'free' && st.gid === FREE)) continue;
    leftoverMove(st.gid, st.p.key, mode, st.left, { auto: true });
    done.push(`${catById(st.gid)?.name}: ${fmt(st.left)} ${mode === 'rollover' ? 'rolled over' : 'to Free spend'}`);
  }
  if (done.length) save();
  return done;
}

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, undo, label = 'Undo') {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button" id="toast-undo">${esc(label)}</button>` : ''}`;
  el.classList.add('show');
  el.classList.toggle('interactive', !!undo);
  if (undo) $('#toast-undo').onclick = () => { undo(); el.classList.remove('show'); };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), undo ? (label === 'Undo' ? 5000 : 15000) : 2400);
}

/* ---------- Dialog (replaces the browser's confirm/prompt) ---------- */
let dialogCancel = null;
function dialog({ icon = '❔', title, message = '', ok = 'OK', cancel = 'Cancel', danger = false, input = null }) {
  return new Promise((resolve) => {
    const root = $('#dialog-root');
    root.innerHTML = `<div class="dlg-back">
      <div class="dlg ${danger ? 'danger' : ''}" role="alertdialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="dlg-ic">${icon}</div>
        <h3>${esc(title)}</h3>
        ${message ? `<p>${message}</p>` : ''}
        ${input ? (input.text
          ? `<input class="input dlg-input" id="dlg-in" type="text" autocomplete="off" autocapitalize="words" maxlength="${input.maxlength || 40}" placeholder="${esc(input.placeholder || '')}" value="${esc(input.value || '')}">`
          : `<input class="input money dlg-input" id="dlg-in" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(input.placeholder || '0.00')}" value="${esc(input.value || '')}">`) : ''}
        <div class="dlg-btns">
          ${cancel ? `<button type="button" class="btn secondary" data-r="0">${esc(cancel)}</button>` : ''}
          <button type="button" class="btn ${danger ? 'btn-danger' : ''}" data-r="1">${esc(ok)}</button>
        </div>
      </div></div>`;
    const done = (v) => { root.innerHTML = ''; dialogCancel = null; resolve(v); };
    dialogCancel = () => done(input ? null : false);
    const back = $('.dlg-back', root);
    back.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]');
      if (b) done(b.dataset.r === '1' ? (input ? $('#dlg-in', root).value : true) : (input ? null : false));
      else if (e.target === back) dialogCancel();
    });
    $('#dlg-in', root)?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); done($('#dlg-in', root).value); } });
    setTimeout(() => ($('#dlg-in', root) || $('[data-r="1"]', root)).focus(), 60);
  });
}
const confirmDelete = (title, message, ok = 'Delete') => dialog({ icon: '🗑️', title, message, ok, danger: true });

/* ---------- Bottom sheet ---------- */
let sheetOpen = false;
// Runs once when the current sheet closes or is replaced (e.g. to throw away a category whose budget was never saved).
let sheetCloseHook = null;
function runSheetCloseHook() { const f = sheetCloseHook; sheetCloseHook = null; if (f) f(); }
function openSheet(title, html, onMount) {
  runSheetCloseHook();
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
  $$('.calc', sheet).forEach(calcRender);
  sheet.classList.toggle('has-calc', !!$('.calc', sheet));
  onMount && onMount(sheet);
}
function closeSheet(fromPop = false) {
  runSheetCloseHook();
  if (!sheetOpen) return;
  closePicker();
  sheetOpen = false;
  $('#sheet-root').innerHTML = '';
  if (!fromPop && history.state && history.state.sheet) history.back();
}
/* ---------- Themed pickers ----------
   Android draws native <select> and date pop-ups itself, so they can't be styled. Every select.input and
   date field gets a themed button instead; the real element stays (hidden) so forms keep reading .value,
   and picking dispatches the usual input/change events. */
const VALUE = { select: Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value'), input: Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value') };
const CHECK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const CHEV_DOWN = '<svg class="pk-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
let pickerClose = null;
function closePicker() { if (pickerClose) pickerClose(); }
function fieldLabel(el) {
  return el.getAttribute('aria-label') || el.closest('.field, .setting, label')?.querySelector('span')?.textContent.trim() || 'Choose';
}
function openPickerLayer(title, html, onMount, cls = '') {
  closePicker();
  const back = document.createElement('div');
  back.className = 'pk-back';
  back.innerHTML = `<div class="pk ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="pk-head"><b>${esc(title)}</b><button type="button" class="x-btn" data-pk-close aria-label="Close">×</button></div>${html}</div>`;
  document.body.appendChild(back);
  const close = () => { back.classList.add('out'); setTimeout(() => back.remove(), 140); pickerClose = null; };
  pickerClose = close;
  back.addEventListener('click', (e) => { if (e.target === back || e.target.closest('[data-pk-close]')) close(); });
  onMount($('.pk', back), close);
}
function fire(el) { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }

function openSelectPicker(sel) {
  const row = (o) => `<button type="button" class="pk-opt ${o.selected ? 'on' : ''}" data-v="${esc(o.value)}" ${o.disabled ? 'disabled' : ''}>
    <span>${esc(o.textContent.trim())}</span>${o.selected ? CHECK_SVG : ''}</button>`;
  const html = [...sel.children].map((c) => c.tagName === 'OPTGROUP'
    ? `<div class="pk-group">${esc(c.label)}</div>${[...c.children].map(row).join('')}` : row(c)).join('');
  openPickerLayer(fieldLabel(sel), `<div class="pk-list">${html}</div>`, (pk, close) => {
    $('.pk-opt.on', pk)?.scrollIntoView({ block: 'center' });
    pk.addEventListener('click', (e) => {
      const b = e.target.closest('.pk-opt'); if (!b) return;
      const changed = sel.value !== b.dataset.v;
      sel.value = b.dataset.v;
      close();
      if (changed) fire(sel);
    });
  });
}

function openDatePicker(input) {
  const min = input.min || '', max = input.max || '';
  const required = input.required || !input.classList.contains('input'); // the Quick add date always has a value
  let view = parseISO(input.value || todayISO()); view.setDate(1);
  const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
  const wk = Number(state.settings.weekStart) || 0;
  const dayNames = [...Array(7)].map((_, i) => new Intl.DateTimeFormat(undefined, { weekday: 'narrow' }).format(new Date(2024, 0, 7 + ((i + wk) % 7))));
  const grid = () => {
    const y = view.getFullYear(), m = view.getMonth();
    const lead = (new Date(y, m, 1).getDay() - wk + 7) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span></span>';
    for (let d = 1; d <= days; d++) {
      const iso = toISO(new Date(y, m, d));
      const off = (min && iso < min) || (max && iso > max);
      cells += `<button type="button" class="pk-day ${iso === input.value ? 'on' : ''} ${iso === todayISO() ? 'today' : ''}" data-d="${iso}" ${off ? 'disabled' : ''}>${d}</button>`;
    }
    return cells;
  };
  const html = `<div class="pk-cal">
    <div class="pk-month"><button type="button" class="pk-nav" data-m="-1" aria-label="Previous month"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
      <b class="pk-mt"></b><button type="button" class="pk-nav" data-m="1" aria-label="Next month"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button></div>
    <div class="pk-wd">${dayNames.map((n) => `<span>${esc(n)}</span>`).join('')}</div>
    <div class="pk-days"></div>
    <div class="pk-foot">${required ? '' : '<button type="button" class="chip" data-clear>Clear</button>'}<button type="button" class="chip" data-today>Today</button></div></div>`;
  openPickerLayer(fieldLabel(input), html, (pk, close) => {
    const draw = () => { $('.pk-mt', pk).textContent = monthFmt.format(view); $('.pk-days', pk).innerHTML = grid(); };
    const pick = (iso) => { const changed = input.value !== iso; input.value = iso; close(); if (changed) fire(input); };
    draw();
    pk.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-m]');
      if (nav) { view = new Date(view.getFullYear(), view.getMonth() + Number(nav.dataset.m), 1); return draw(); }
      const day = e.target.closest('.pk-day'); if (day && !day.disabled) return pick(day.dataset.d);
      if (e.target.closest('[data-today]')) return pick(todayISO());
      if (e.target.closest('[data-clear]')) pick('');
    });
    // Swipe left/right to change month
    let sx = null;
    pk.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    pk.addEventListener('touchend', (e) => {
      if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) { view = new Date(view.getFullYear(), view.getMonth() + (dx < 0 ? 1 : -1), 1); draw(); }
    });
  }, 'pk-date');
}

const niceDate = (iso) => {
  const thisYear = parseISO(iso).getFullYear() === new Date().getFullYear();
  return new Intl.DateTimeFormat(undefined, thisYear ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric', year: 'numeric' }).format(parseISO(iso));
};
function enhanceFields(root = document) {
  for (const el of root.querySelectorAll('select.input:not([data-pk]), input[type="date"]:not([data-pk])')) {
    el.dataset.pk = '1';
    const isSel = el.tagName === 'SELECT';
    if (!isSel && !el.classList.contains('input')) {
      // The Quick add date icon: keep its look, swap the native calendar for ours.
      el.readOnly = true;
      el.addEventListener('click', (e) => { e.preventDefault(); e.stopImmediatePropagation(); openDatePicker(el); }, true);
      continue;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = el.className + ' pk-btn' + (isSel ? '' : ' pk-date-btn');
    if (el.id) btn.dataset.for = el.id;
    el.after(btn);
    el.hidden = true;
    el.classList.add('pk-native');
    const label = () => {
      if (isSel) {
        const o = el.selectedOptions[0];
        btn.innerHTML = `<span>${esc(o ? o.textContent.trim() : '—')}</span>${CHEV_DOWN}`;
      } else {
        btn.innerHTML = `${CAL_SVG}<span class="${el.value ? '' : 'muted'}">${el.value ? esc(niceDate(el.value)) : 'No date'}</span>`;
      }
      btn.disabled = el.disabled;
    };
    const proto = isSel ? VALUE.select : VALUE.input;
    Object.defineProperty(el, 'value', { configurable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); label(); } });
    el.addEventListener('change', label);
    if (isSel) new MutationObserver(label).observe(el, { childList: true, subtree: true, attributes: true });
    btn.addEventListener('click', () => (isSel ? openSelectPicker(el) : openDatePicker(el)));
    label();
  }
}
new MutationObserver((muts) => { if (muts.some((m) => m.addedNodes.length)) enhanceFields(); }).observe(document.body, { childList: true, subtree: true });

window.addEventListener('popstate', () => {
  if (pickerClose) { closePicker(); if (sheetOpen) history.pushState({ sheet: true }, ''); return; }
  if (dialogCancel) { dialogCancel(); if (sheetOpen) history.pushState({ sheet: true }, ''); return; }
  if (sheetOpen) closeSheet(true);
});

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

/* ---------- Money inputs: commas while typing ---------- */
function moneyInput(id, value, { placeholder = '0.00', neg = false } = {}) {
  const v = Number(value) ? groupNum(String(round2(value))) : '';
  return `<input class="input money" id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(placeholder)}" value="${v}" ${neg ? 'data-neg' : ''}>`;
}
function formatMoneyField(el) {
  const raw = el.value;
  const caret = el.selectionStart ?? raw.length;
  const digitsBefore = raw.slice(0, caret).replace(/[^0-9.]/g, '').length;
  let neg = el.hasAttribute('data-neg') && raw.trim().startsWith('-');
  let s = raw.replace(/[^0-9.]/g, '');
  const dot = s.indexOf('.');
  if (dot >= 0) s = s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, '').slice(0, 2);
  if (s.startsWith('0') && s.length > 1 && s[1] !== '.') s = s.replace(/^0+(?=\d)/, '');
  const out = (neg ? '-' : '') + groupNum(s);
  if (out === raw) return;
  el.value = out;
  let count = 0, pos = neg ? 1 : 0;
  while (pos < out.length && count < digitsBefore) { if (/[0-9.]/.test(out[pos])) count++; pos++; }
  try { el.setSelectionRange(pos, pos); } catch { /* not focusable */ }
}
document.addEventListener('input', (e) => { if (e.target.classList?.contains('money')) formatMoneyField(e.target); });

/* ---------- Calculator keypad ---------- */
const OPS = ['+', '−', '×', '÷'];
function calcHTML(id, value, { percent = false } = {}) {
  const keys = [['C', 'clear', 'fn'], ['÷', '÷', 'op'], ['×', '×', 'op'], ['⌫', 'back', 'fn'],
    ['7'], ['8'], ['9'], ['−', '−', 'op'], ['4'], ['5'], ['6'], ['+', '+', 'op'],
    ['1'], ['2'], ['3'], ['=', 'eq', 'eq'], ['00'], ['0'], ['.']];
  return `<div class="calc" id="${id}" data-expr="${Number(value) ? round2(value) : ''}" ${Number(value) ? 'data-fresh' : ''} ${percent ? 'data-percent' : ''}>
    <div class="calc-display"><div class="calc-expr"></div><div class="calc-val"></div></div>
    <div class="calc-keys">${keys.map(([l, k = l, c = 'num']) => `<button type="button" class="ck ${c}" data-k="${k}" aria-label="${l}">${l}</button>`).join('')}</div>
  </div>`;
}
function calcEval(expr) {
  const tokens = String(expr || '').match(/\d+\.?\d*|\.\d+|[+−×÷]/g);
  if (!tokens) return 0;
  while (tokens.length && OPS.includes(tokens[tokens.length - 1])) tokens.pop();
  if (!tokens.length) return 0;
  if (OPS.includes(tokens[0])) tokens.unshift('0');
  const vals = [parseFloat(tokens[0])], ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i], n = parseFloat(tokens[i + 1]);
    if (op === '×') vals[vals.length - 1] *= n;
    else if (op === '÷') { if (n === 0) return null; vals[vals.length - 1] /= n; }
    else { ops.push(op); vals.push(n); }
  }
  let r = vals[0];
  ops.forEach((op, i) => { r = op === '+' ? r + vals[i + 1] : r - vals[i + 1]; });
  return Number.isFinite(r) ? round2(r) : null;
}
function calcRender(el) {
  const expr = el.dataset.expr || '';
  const pct = el.hasAttribute('data-percent');
  const pretty = expr.replace(/\d+\.?\d*/g, (m) => groupNum(m)).replace(/([+−×÷])/g, ' $1 ');
  const hasOp = /[+−×÷]/.test(expr.replace(/^−/, ''));
  const v = calcEval(expr);
  const show = (n) => (pct ? `${groupNum(String(n))}%` : `${currencySymbol()} ${groupNum(Number(n).toFixed(2))}`);
  // The line is right-to-left only so a long sum is cut on the left; the sum itself reads left to right.
  $('.calc-expr', el).innerHTML = hasOp ? `<span dir="ltr">${esc(pretty)}</span>` : '';
  $('.calc-val', el).textContent = v === null ? 'Can’t divide by 0' : hasOp ? '= ' + show(v) : expr ? (pct ? pretty + '%' : `${currencySymbol()} ${pretty}`) : show(0);
  $('.calc-val', el).classList.toggle('is-empty', !expr);
  const len = $('.calc-val', el).textContent.length;
  el.style.setProperty('--calc-fs', len > 19 ? '20px' : len > 15 ? '24px' : '30px');
}
function calcPress(el, k) {
  let e = el.dataset.expr || '';
  const last = e.slice(-1);
  const fresh = el.hasAttribute('data-fresh');
  el.removeAttribute('data-fresh');
  // A prefilled value acts like a result: typing a number starts over, an operator continues from it.
  if (fresh && (k === '.' || /^\d+$/.test(k))) e = '';
  const cur = e.split(/[+−×÷]/).pop();
  if (k === 'clear') e = '';
  else if (k === 'back') e = e.slice(0, -1);
  else if (k === 'eq') { const v = calcEval(e); if (v !== null) { e = v ? String(v) : ''; if (v) el.setAttribute('data-fresh', ''); } }
  else if (OPS.includes(k)) {
    if (!e) return;
    if (OPS.includes(last) || last === '.') e = e.slice(0, -1) + k; else e += k;
  } else if (k === '.') {
    if (cur.includes('.')) return;
    e += cur === '' ? '0.' : '.';
  } else {
    if (cur.includes('.') && cur.split('.')[1].length >= 2) return;
    if (!cur.includes('.') && cur.length >= 10) return;
    if (cur === '0') e = e.slice(0, -1) + (k === '00' ? '0' : k);
    else if (cur === '' && k === '00') e += '0';
    else e += k;
  }
  el.dataset.expr = e;
  calcRender(el);
  el.dispatchEvent(new Event('calc', { bubbles: true }));
}
const calcValue = (el) => calcEval(el?.dataset.expr) || 0;
function calcSet(el, v) { el.dataset.expr = Number(v) ? String(round2(v)) : ''; el.toggleAttribute('data-fresh', !!Number(v)); calcRender(el); }

/* ---------- Date + note as small icons in the sheet header ----------
   The form keeps real inputs (#p-date, #p-note) so submit code reads them as usual.
   sticky: a past date picked here is remembered for new entries until set back to today. */
const CAL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
const NOTE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.5h10l4 4v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1z"/><path d="M8 11h8M8 15h5"/></svg>';
const stickyDate = () => { const d = state.settings.logDate; return d && d < todayISO() ? d : todayISO(); };
const shortDay = (iso) => (iso === todayISO() ? 'Today' : iso === addDays(todayISO(), -1) ? 'Yesterday'
  : parseISO(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
function dateNoteHTML(p, { date = todayISO(), note = '', placeholder = 'Add a note' } = {}) {
  return `<div class="dn-tools">
      <label class="tool tool-date" title="Change the date">${CAL_SVG}<span id="${p}-date-t"></span>
        <input type="date" id="${p}-date" value="${date}" max="${addDays(todayISO(), 366)}" aria-label="Date"></label>
      <button type="button" class="tool ${note ? 'on' : ''}" id="${p}-note-btn" aria-label="Add a note" title="Note">${NOTE_SVG}</button>
    </div>
    <div class="dn-sticky" id="${p}-sticky" hidden></div>
    <div class="dn-note" id="${p}-note-wrap" ${note ? '' : 'hidden'}><input class="input" id="${p}-note" maxlength="120" placeholder="${esc(placeholder)}" value="${esc(note)}"></div>`;
}
function bindDateNote(sh, p, { sticky = false } = {}) {
  const head = $('.sheet-head', sh);
  head.insertBefore($('.dn-tools', sh), $('[data-sheet-close]', head));
  const di = $(`#${p}-date`, sh), nb = $(`#${p}-note-btn`, sh), nw = $(`#${p}-note-wrap`, sh), ni = $(`#${p}-note`, sh);
  const sync = () => {
    if (!di.value) di.value = todayISO();
    const isToday = di.value === todayISO();
    $(`#${p}-date-t`, sh).textContent = shortDay(di.value);
    di.closest('.tool').classList.toggle('on', !isToday);
    const s = $(`#${p}-sticky`, sh);
    s.hidden = !sticky || isToday;
    if (!s.hidden) s.innerHTML = `${CAL_SVG}<span>Logging for <b>${esc(dayLabel(di.value))}</b></span><button type="button" class="link" data-dn-today>Back to today</button>`;
  };
  di.addEventListener('click', () => { try { di.showPicker(); } catch { /* older browsers open it on tap */ } });
  di.addEventListener('change', () => {
    if (sticky) { state.settings.logDate = di.value && di.value !== todayISO() ? di.value : ''; save(); }
    sync();
  });
  sh.addEventListener('click', (e) => { if (e.target.closest('[data-dn-today]')) { di.value = todayISO(); di.dispatchEvent(new Event('change')); } });
  nb.addEventListener('click', () => { nw.hidden = false; ni.focus(); });
  ni.addEventListener('input', () => nb.classList.toggle('on', !!ni.value.trim()));
  ni.addEventListener('blur', () => { if (!ni.value.trim()) nw.hidden = true; });
  sync();
  return { clearNote() { ni.value = ''; nw.hidden = true; nb.classList.remove('on'); } };
}

/* ---------- Icon picker ---------- */
function iconPicker(id, current) {
  return `<div class="icon-pick" id="${id}" data-value="${esc(current)}">
    <button type="button" class="ip-current" aria-label="Choose icon">${esc(current)}<small>Change</small></button>
  </div>`;
}
// The icon choices open in a layer above the form, so they're always on screen (even next to a calculator).
function openIconLayer(picker) {
  const cur = picker.dataset.value;
  openPickerLayer('Choose an icon', `<div class="pk-list ip-layer">
      ${ICON_SETS.map(([name, list]) => `<div class="ip-group"><span>${name}</span><div class="ip-grid">${list.map((i) =>
        `<button type="button" class="ip-opt ${i === cur ? 'on' : ''}" data-i="${i}">${i}</button>`).join('')}</div></div>`).join('')}
      <label class="ip-custom"><span>Or type/paste any emoji</span>
        <span class="ip-own"><input class="input" maxlength="8" id="ip-own" placeholder="🙂"><button type="button" class="btn small-btn" id="ip-use">Use</button></span></label>
    </div>`, (pk, close) => {
    const pick = (v) => { setIconValue(picker, v); picker.dispatchEvent(new Event('change', { bubbles: true })); close(); };
    $('.ip-opt.on', pk)?.scrollIntoView({ block: 'center' });
    pk.addEventListener('click', (e) => {
      const o = e.target.closest('.ip-opt'); if (o) return pick(o.dataset.i);
      if (e.target.closest('#ip-use')) { const v = $('#ip-own', pk).value.trim(); if (v) pick(v); else toast('Type or paste an emoji'); }
    });
    $('#ip-own', pk).addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); const v = e.target.value.trim(); if (v) pick(v); } });
  });
}
const iconValue = (root, id) => $('#' + id, root)?.dataset.value || '🏷️';
function setIconValue(picker, v) {
  picker.dataset.value = v;
  $('.ip-current', picker).innerHTML = `${esc(v)}<small>Change</small>`;
  $$('.ip-opt', picker).forEach((b) => b.classList.toggle('on', b.dataset.i === v));
}

function accountOptions(selected, { none } = {}) {
  return (none ? `<option value="">${esc(none)}</option>` : '') +
    state.accounts.filter((a) => !a.archived || a.id === selected)
      .map((a) => `<option value="${a.id}" ${a.id === selected ? 'selected' : ''}>${esc(a.icon)} ${esc(a.name)}</option>`).join('');
}
function catOptions(type, selected, addNew = false) {
  return groupsOf(type).filter((g) => !isRecCat(g.id) || g.id === groupId(selected)).map((g) => `<option value="${g.id}" ${g.id === selected ? 'selected' : ''}>${esc(g.icon)} ${esc(g.name)}</option>` +
    childrenOf(g.id).map((s) => `<option value="${s.id}" ${s.id === selected ? 'selected' : ''}>    ${esc(s.icon)} ${esc(s.name)}</option>`).join('')).join('')
    + (addNew ? `<option value="__new:${type}">＋ New category…</option>` : '');
}
// Picking "＋ New category…" in a category dropdown opens the add panel, then selects the new category.
document.addEventListener('change', (e) => {
  const sel = e.target;
  if (!(sel instanceof HTMLSelectElement)) return;
  if (!String(sel.value).startsWith('__new:')) { sel.dataset.last = sel.value; return; }
  e.stopImmediatePropagation();
  const type = sel.value.slice(6);
  sel.value = sel.dataset.last || sel.options[0]?.value || '';
  openCatSuggest({ type, multi: false, onDone: ([id]) => {
    if (!id) return;
    sel.innerHTML = catOptions(type, id, true);
    sel.value = id; sel.dataset.last = id;
    fire(sel);
  } });
}, true);

/* ---------- Render ---------- */
function greeting() {
  const h = new Date().getHours();
  const slot = h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 18 ? 'afternoon' : h >= 18 && h < 23 ? 'evening' : 'night';
  const list = GREETINGS[skin()][slot];
  return list[(SESSION_SEED + h + new Date().getDate()) % list.length].replace('{n}', userName());
}
const TITLES = { activity: 'Activity', budgets: 'Budgets', wallet: 'Wallet', more: 'More' };

let lastTab = '';
function render() {
  invalidate();
  $('#title').textContent = ui.tab === 'home' ? greeting() : TITLES[ui.tab];
  $('#subtitle').textContent = ui.tab === 'home'
    ? new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) : '';
  $$('.tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === ui.tab));
  document.body.classList.toggle('no-fab', ui.tab === 'more');
  const view = $('#view');
  view.innerHTML = { home: viewHome, activity: viewActivity, budgets: viewBudgets, wallet: viewWallet, more: viewMore }[ui.tab]();
  // Slide the page in when switching tabs (not on every re-render)
  if (lastTab && lastTab !== ui.tab) { view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter'); }
  lastTab = ui.tab;
  if (ui.tab === 'activity') bindActivityFilters();
  fitMoney(view);
}

function txView(t) {
  const acc = accById(t.accountId);
  switch (t.type) {
    case 'income': case 'expense': {
      const c = catById(t.catId) || UNKNOWN_CAT;
      const p = c.parentId ? catById(c.parentId) : null;
      return { icon: c.icon, color: c.color, title: c.name, sub: [p?.name, acc?.name || (state.accounts.length ? "⚠️ No account, tap to pick one" : ""), t.note], amount: t.type === 'income' ? t.amount : -t.amount, cls: t.type };
    }
    case 'transfer': {
      const to = accById(t.toAccountId);
      const w = t.kind === 'withdraw';
      return { icon: w ? '🏧' : '🔁', color: '#a78bfa', title: w ? 'Withdrawal' : 'Transfer', sub: [`${acc?.name || '?'} → ${to?.name || '?'}`, t.note], amount: t.amount, cls: 'neutral', plain: true };
    }
    case 'save': {
      const g = goalById(t.goalId);
      return { icon: g?.icon || '🐷', color: g?.color || '#f472b6', title: g ? g.name : 'Savings',
        sub: [t.flow === 'out' ? `Withdrawn${acc ? ' to ' + acc.name : ''}` : `Saved${acc ? ' from ' + acc.name : ''}`, t.note],
        amount: t.flow === 'out' ? -t.amount : t.amount, cls: 'save' };
    }
    case 'debt': {
      const d = debtById(t.debtId);
      const item = d && t.itemId ? d.items.find((i) => i.id === t.itemId) : null;
      const verb = !d ? 'Debt' : d.kind === 'owed' ? (t.role === 'start' ? 'You lent' : 'Paid you back') : (t.role === 'start' ? 'You borrowed' : 'You paid');
      return { icon: item?.icon || '🤝', color: '#fb923c', title: d ? d.person : 'Debt', sub: [verb + (item ? ` · ${item.label}` : ''), acc?.name, t.note],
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
const bar = (pct, cls = '') => `<div class="bar"><i class="${cls}" style="width:${Math.max(0, Math.min(pct, 100)).toFixed(1)}%"></i></div>`;

const QA_ICONS = {
  expense: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',
  income: '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>',
  withdraw: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="10" rx="2"/><path d="M12 11v9M8.5 16.5 12 20l3.5-3.5"/></svg>',
  transfer: '<svg viewBox="0 0 24 24"><path d="M4 8h14l-3-3M20 16H6l3 3"/></svg>',
};
// Line icons for savings and debts (replace the old 🐷 💌 🧾 emoji)
const ICON_SVG = {
  savings: '<svg viewBox="0 0 24 24"><path d="M19 9.5c0-.9-.4-1.7-1-2.3V4.5l-2.4 1.6A8.7 8.7 0 0 0 12 5.5c-4.4 0-8 2.8-8 6.3 0 1.9 1 3.6 2.6 4.7V19h3v-1.3c.8.2 1.6.3 2.4.3s1.6-.1 2.4-.3V19h3v-2.5c.9-.6 1.6-1.4 2-2.3H21v-3.7h-1.6c-.1-.4-.3-.7-.4-1z"/><path d="M10 9h3"/><circle cx="16" cy="11" r=".6"/></svg>',
  owed: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M21.5 9.5h-5.5M18.5 6.8 15.8 9.5l2.7 2.7"/></svg>',
  owe: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3 19.5c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M15.5 9.5H21M18.3 6.8 21 9.5l-2.7 2.7"/></svg>',
};
const hIcon = (k, color) => `<span class="h-ic" style="--c:${color}">${ICON_SVG[k]}</span>`;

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
      ${saved > 0 ? `<div class="sub">🐷 ${fmt(saved)} in savings · ${fmt(totalBalance() + saved)} in all</div>` : ''}
      <div class="split">
        <div class="pill"><div class="label">↓ In this month</div><div class="v">${fmt(mt.income)}</div></div>
        <div class="pill"><div class="label">↑ Out this month</div><div class="v">${fmt(mt.expense)}</div></div>
      </div>
    </section>

    <section class="quick">
      ${[['expense', 'Expense'], ['income', 'Income'], ['withdraw', 'Withdraw'], ['transfer', 'Transfer']].map(([t, l]) =>
        `<button data-action="quick" data-type="${t}"><span class="qi">${QA_ICONS[t]}</span>${l}</button>`).join('')}
    </section>

    ${!state.accounts.length ? `<button class="banner" data-action="add-account">
      <span class="bi">${fx('👛', '＋')}</span><span class="bt"><b>Add your first account</b><br>Cash, GCash, bank or credit card — wherever your money lives.</span></button>` : ''}

    <section class="tiles">
      <button class="tile" data-action="go-wallet" data-seg="savings"><span class="tile-ic" style="--c:var(--save)">${ICON_SVG.savings}</span><span class="tl">Savings</span><b data-fit="${saved}">${fmt(saved)}</b></button>
      <button class="tile" data-action="go-wallet" data-seg="debts"><span class="tile-ic" style="--c:var(--income)">${ICON_SVG.owed}</span><span class="tl">Owed to you</span><b class="income" data-fit="${owed}">${fmt(owed)}</b></button>
      <button class="tile" data-action="go-wallet" data-seg="debts"><span class="tile-ic" style="--c:var(--expense)">${ICON_SVG.owe}</span><span class="tl">You owe</span><b class="expense" data-fit="${owe}">${fmt(owe)}</b></button>
    </section>

    ${leftoverBanners()}
    ${budgetSnapshot()}
    ${upcomingCard()}

    <section class="card">
      <div class="card-head"><h2>Spending in ${esc(monthLabel(m, 'long').split(' ')[0])}</h2>
        ${state.transactions.some((t) => t.type === 'expense') ? `<button class="link" data-action="review">📊 Monthly review</button>` : ''}</div>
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
        : `<div class="empty">Nothing logged yet.<br>Tap <b>+</b> to add your first expense or income ${fx('✨')}</div>`}
    </section>`;
}

function leftoverBanners() {
  return leftoverPrompts().map((st) => {
    const c = catById(st.gid);
    const when = st.b.period === 'weekly' ? 'last week' : esc(monthLabel(st.p.key, 'long').split(' ')[0]);
    const btn = (kind, label, on = false) => `<button class="chip ${on ? 'on' : ''}" data-action="left-${kind}" data-id="${st.gid}" data-period="${st.p.key}">${label}</button>`;
    return `<div class="banner">
      <span class="bi">${esc(c.icon)}</span>
      <span class="bt"><b>${esc(c.name)}: ${fmt(st.left)}</b> left from ${when}. What should happen to it?</span>
      <span class="bb">
        ${btn('rollover', st.gid === FREE ? 'Roll over' : `Roll over to ${st.b.period === 'weekly' ? 'this week' : 'this month'}`, true)}
        ${st.gid === FREE ? '' : btn('free', 'To Free spend')}
        <button class="chip" data-action="move-left" data-id="${st.gid}" data-period="${st.p.key}">Save or move…</button>
      </span>
    </div>`;
  }).join('');
}

function upcomingCard() {
  // Every bill and subscription (next date), plus income, savings and debt repeats due in the next 2 weeks.
  const horizon = addDays(todayISO(), 14);
  const all = state.recurring.filter((r) => r.active && recValid(r) && (r.nextDue <= horizon || isBill(r)))
    .sort((a, b) => a.nextDue.localeCompare(b.nextDue));
  const items = all.slice(0, 6);
  const body = items.length ? `<ul class="tx-list">${items.map((r) => {
    const overdue = r.nextDue < todayISO();
    const isIn = r.type === 'income' || (r.type === 'debt' && debtById(r.debtId)?.kind === 'owed');
    return `<li><div class="tx">
      <button class="ic" style="--c:${esc(catById(r.catId)?.color || '#c084fc')}" data-action="edit-rec" data-id="${r.id}">${esc(recIcon(r))}</button>
      <button class="meta plain" data-action="edit-rec" data-id="${r.id}"><span class="t">${esc(r.name)} <span class="tag">${recKindLabel(r)}</span></span>
        <span class="s ${overdue ? 'expense' : ''}">${esc(dueLabel(r.nextDue))}${r.auto ? ' · auto' : ''}</span></button>
      <span class="amt ${isIn ? 'income' : ''}">${fmt(r.amount)}</span>
      ${r.auto && !overdue ? '' : `<button class="chip on small-chip" data-action="rec-pay" data-id="${r.id}">${isIn ? 'Got it' : 'Paid'}</button>`}
    </div></li>`;
  }).join('')}</ul>${all.length > items.length ? `<button class="link" style="margin-top:8px" data-action="manage-rec">+ ${all.length - items.length} more</button>` : ''}` : `<div class="empty">No bills due in the next 2 weeks.<br>
      <button class="link" data-action="add-rec">+ Add a bill or subscription</button></div>`;
  return `<section class="card">
    <div class="card-head"><h2>Upcoming payments</h2><button class="link" data-action="manage-rec">Manage</button></div>
    ${body}</section>`;
}

function budgetSnapshot() {
  const ids = budgetIds();
  if (!ids.length) {
    return `<section class="card"><div class="card-head"><h2>Budgets</h2></div>
      <div class="empty">Give your money a plan ${fx('💗')}<br><button class="link" data-action="go-tab" data-tab="budgets">Set up a budget</button></div></section>`;
  }
  const rows = [currentStats(FREE), ...ids.map(currentStats).sort((a, b) => b.pct - a.pct).slice(0, 4)];
  return `<section class="card">
    <div class="card-head"><h2>Budgets</h2><button class="link" data-action="go-tab" data-tab="budgets">See all</button></div>
    ${rows.map((st) => {
      const c = catById(st.gid);
      return `<button class="mini-budget" data-action="budget-detail" data-id="${st.gid}">
        <div class="row between"><span>${esc(c.icon)} ${esc(c.name)}</span>
          <span class="small ${st.left < 0 ? 'expense' : 'muted'}">${st.left >= 0 ? `${fmt(st.left)} left` : `${fmt(-st.left)} ${st.gid === FREE ? "short" : "over"}`} · ${Math.round(st.pct)}%</span></div>
        ${bar(st.pct, pctClass(st.pct))}
      </button>`;
    }).join('')}
  </section>`;
}

function donut(spent, total) {
  const entries = Object.entries(spent).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!entries.length) return `<div class="empty">No expenses yet this month.</div>`;
  let offset = 0;
  const segs = entries.map(([id, v], i) => {
    const pct = (v / total) * 100;
    const s = `<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${esc(chartColor(id, i))}" stroke-width="5.4"
      stroke-dasharray="${pct.toFixed(3)} ${(100 - pct).toFixed(3)}" stroke-dashoffset="${(25 - offset).toFixed(3)}"></circle>`;
    offset += pct;
    return s;
  }).join('');
  const legend = entries.slice(0, 6).map(([id, v], i) => {
    const c = catById(id) || UNKNOWN_CAT;
    return `<li><span class="dot" style="background:${esc(chartColor(id, i))}"></span><span class="name">${esc(c.icon)} ${esc(c.name)}</span>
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
    <div class="chart-key"><span class="k-in">Income</span><span class="k-ex">Expenses</span>
    <span style="margin-left:auto">Max ${esc(compact(max))}</span></div>`;
}

/* ===================== ACTIVITY ===================== */
const TYPE_FILTERS = [['all', 'All types'], ['expense', 'Expenses'], ['income', 'Income'], ['transfer', 'Transfers & withdrawals'], ['save', 'Savings'], ['debt', 'Owed & debts']];
function viewActivity() {
  const f = ui.filter;
  const months = [...new Set(state.transactions.map((t) => monthOf(t.date)))].sort().reverse();
  return `
    <div class="filters">
      <input class="search" id="f-q" type="search" placeholder="🔍  Search notes, categories, people…" value="${esc(f.q)}" autocomplete="off">
      <div class="two">
        <select class="input" id="f-type" aria-label="Type">${TYPE_FILTERS.map(([v, l]) => `<option value="${v}" ${f.type === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <select class="input" id="f-month" aria-label="Month"><option value="all">All time</option>
          ${months.map((m) => `<option value="${m}" ${f.month === m ? 'selected' : ''}>${esc(monthLabel(m, 'short'))}</option>`).join('')}</select>
        <select class="input" id="f-cat" aria-label="Category"><option value="all">All categories</option>
          <optgroup label="Expenses">${catOptions('expense', f.cat)}</optgroup><optgroup label="Income">${catOptions('income', f.cat)}</optgroup></select>
        <select class="input" id="f-account" aria-label="Account"><option value="all">All accounts</option>${accountOptions(f.account === 'all' ? '' : f.account)}</select>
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
      if (!`${v.title} ${v.sub.join(' ')} ${t.amount}`.toLowerCase().includes(q)) return false;
    }
    return true;
  }));
  if (!list.length) {
    return `<div class="card empty">${state.transactions.length ? 'Nothing matches your filters.' : `No activity yet.<br>Tap <b>+</b> to log your first one ${fx('✨')}`}</div>`;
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
function movedSummary(st) {
  const parts = [];
  if (st.rolledIn > 0) parts.push(`+${fmt(st.rolledIn)} rolled over`);
  if (st.mIn > 0) parts.push(`+${fmt(st.mIn)} moved in`);
  if (st.out.free > 0) parts.push(`${fmt(st.out.free)} to Free spend`);
  if (st.out.rollover > 0) parts.push(`${fmt(st.out.rollover)} rolled over`);
  if (st.out.savings > 0) parts.push(`${fmt(st.out.savings)} to savings`);
  if (st.out.budget > 0) parts.push(`${fmt(st.out.budget)} to other budgets`);
  return parts.join(' · ');
}
function viewBudgets() {
  const ids = budgetIds();
  const stats = ids.map(currentStats);
  const unbudgeted = groupsOf('expense').filter((g) => !state.budgets[g.id] && g.id !== FREE);
  const usesPct = ids.some((id) => state.budgets[id].mode === 'percent');
  const basis = incomeBasis(monthOf(todayISO()));
  const tip = freeSuggestions(...last30())[0];

  // One row per budget: name and what's left, a bar, then a short line (per day, bills, moves).
  const row = (st) => {
    const c = catById(st.gid);
    const cls = pctClass(st.pct);
    const info = [];
    if (st.left < 0) info.push(`<span class="expense">${fmt(-st.left)} over</span>`);
    else if (st.daysLeft > 1 && st.spendable > 0) info.push(`${fmt(st.perDay)}/day`);
    if (st.b.period === 'weekly') info.push('weekly');
    if (st.planned > 0) info.push(`🔁 ${fmt(st.planned)} bills`);
    const moved = movedSummary(st);
    const subs = childrenOf(st.gid).map((s) => {
      const lim = subLimit(st.gid, s.id, st.p);
      if (!lim) return '';
      const sp = spentBetween(st.p.start, st.p.end, (t) => t.catId === s.id);
      const pct = (sp / lim) * 100;
      return `<div class="bl-sub"><span>${esc(s.icon)} ${esc(s.name)}</span><span>${fmt(Math.max(0, lim - sp))} <span class="muted">left</span></span>${bar(pct, pctClass(pct))}</div>`;
    }).join('');
    return `<button class="bl-row" data-action="budget-detail" data-id="${st.gid}">
      <span class="ic sm" style="--c:${esc(c.color)}">${esc(c.icon)}</span>
      <span class="bl-main">
        <span class="bl-line"><b class="bl-name">${esc(c.name)}</b><b class="bl-amt ${st.left < 0 ? 'expense' : ''}" data-fit="${st.left}">${fmt(st.left)}</b></span>
        ${bar(st.pct, cls)}
        <span class="bl-line muted small"><span>${info.join(' · ')}</span><span>of ${fmt(st.available)}</span></span>
        ${moved ? `<span class="muted small">${moved}</span>` : ''}
        ${subs ? `<span class="bl-subs">${subs}</span>` : ''}
      </span></button>`;
  };


  // The top of the page is Free spend: what's in your wallet that no budget is holding.
  const fs = currentStats(FREE);
  const noAcc = !state.accounts.length;
  const wallet = Math.max(0, fs.wallet);
  const freePart = wallet > 0 ? Math.max(0, Math.min(fs.left, wallet)) / wallet * 100 : 0;

  return `
    <section class="hero soft fh" data-action="free-detail">
      <div class="fh-top">
        <span class="fh-t"><span class="label">${fs.left < 0 ? 'Free spend is short' : 'Free to spend'}</span>
          <span class="big ${fs.left < 0 ? 'expense' : ''}" data-fit="${fs.left}">${fmt(fs.left)}</span></span>
        <span class="bh-chev">›</span>
      </div>
      ${noAcc ? `<div class="small bh-sub">Add an account in Wallet so Trackie knows how much you have.</div>`
        : fs.left < 0 ? `<div class="small bh-sub">Your budgets need ${fmt(-fs.left)} more than your wallet has.</div>`
        : `<div class="fh-split"><i style="width:${freePart.toFixed(1)}%"></i></div>
          <div class="fh-key small"><span><i class="k-free"></i>Free ${fmt(Math.max(0, fs.left))}</span><span><i class="k-held"></i>In budgets ${fmt(fs.committed)}</span></div>`}
    </section>
    ${leftoverBanners()}
    ${tip ? tipsHTML([tip], 'recent') : ''}

    ${ids.length ? `<div class="sec-head"><h2>Your budgets</h2><button class="link" data-action="add-budget-cat">+ Add category</button></div>
      <section class="card bl">${stats.map(row).join("")}</section>
      <p class="muted small center bl-hint">Tap a category to see it · press and hold to edit or delete it</p>
      ${usesPct ? `<button class="link small pct-note" data-action="income-basis">% budgets use ${basis.source === 'expected' ? 'your expected income' : 'income logged this month'} (${fmt(basis.amount)}) · Change</button>` : ''}`
    : `<section class="card empty">
        <b>Make your own categories ${fx('💗')}</b><br>Add the things you spend on, like Food or Rent, and give each one a budget. Whatever you don't budget stays in 🎈 Free spend.
        <button class="btn" style="margin-top:12px" data-action="add-budget-cat">+ Add a category</button></section>`}

    <div class="sec-head"><h2>Bills & subscriptions</h2><button class="link" data-action="add-rec">+ Add</button></div>
    <section class="card list-card rec-list">${recEntryCards()}</section>`;
}
// Add categories, then set a budget for each new one in turn.
/* Budgets → + Add category: pick ONE (one of yours without a budget, a suggestion, or type a name), then Next sets up its budget. */
function addBudgetCategories() {
  const have = new Set(groupsOf('expense').map((c) => c.name.toLowerCase()));
  const sugg = catSuggestions('expense', null).filter(([n]) => !have.has(n.toLowerCase()));
  let pick = null; // 's<i>' = a suggestion
  openPickerLayer('Add a spending category', `
    <p class="muted small cs-lead">Pick one, or type your own. Next sets up its budget. It's saved once the budget is.</p>
    <div class="cs-chips">
      ${sugg.length ? `<div class="chips">${sugg.map(([n, ic], i) => `<button type="button" class="chip" data-k="s${i}">${ic} ${esc(n)}</button>`).join('')}</div>` : ''}
    </div>
    <div class="cs-own"><input class="input" id="cs-name" maxlength="30" autocomplete="off" autocapitalize="words" placeholder="Or type your own, e.g. Hobbies"></div>
    <div class="pk-foot"><button type="button" class="btn" id="cs-next" disabled>Next</button></div>`, (pk, close) => {
    const next = $('#cs-next', pk), input = $('#cs-name', pk);
    const sync = () => { next.disabled = !pick && !input.value.trim(); };
    pk.addEventListener('click', (e) => {
      const chip = e.target.closest('.cs-chips [data-k]');
      if (chip) {
        pick = pick === chip.dataset.k ? null : chip.dataset.k;
        $$('.cs-chips [data-k]', pk).forEach((c) => c.classList.toggle('on', c.dataset.k === pick));
        if (pick) input.value = '';
        return sync();
      }
      if (e.target.closest('#cs-next')) go();
    });
    input.addEventListener('input', () => { if (input.value.trim() && pick) { pick = null; $$('.cs-chips .chip.on', pk).forEach((c) => c.classList.remove('on')); } sync(); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); if (!next.disabled) go(); } });
    const go = () => {
      const typed = input.value.trim();
      const [name, icon] = typed ? [typed, null] : sugg[pick.slice(1)];
      const dup = groupsOf('expense').find((c) => c.name.toLowerCase() === name.toLowerCase());
      if (dup) { toast(dup.id === FREE ? 'Free spend is built in' : isRecCat(dup.id) ? `${dup.name} is built in: add them under Bills & subscriptions` : `You already have ${dup.name}`); return; }
      const id = addCategory(name, icon, 'expense');
      if (!id) return;
      close();
      openBudgetForm(id, { fresh: true, draft: true });
    };
  }, 'cs-pk');
}
/* Press and hold a category on Budgets: edit, subcategories, budget, delete. */
function openCatActions(gid) {
  const c = catById(gid); if (!c || gid === FREE) return;
  openPickerLayer(`${c.icon} ${c.name}`, `<div class="ca-list">
      <button type="button" class="ca-opt" data-ca="edit">✏️ <span>Edit name, icon & budget</span></button>
      <button type="button" class="ca-opt" data-ca="subs">🏷️ <span>Subcategories${childrenOf(gid).length ? ` (${childrenOf(gid).length})` : ''}</span></button>
      <button type="button" class="ca-opt danger" data-ca="delete">🗑️ <span>Delete category</span></button></div>`, (pk, close) => {
    pk.addEventListener('click', async (e) => {
      const b = e.target.closest('[data-ca]'); if (!b) return;
      close();
      const a = b.dataset.ca;
      if (a === 'edit') openBudgetForm(gid);
      if (a === 'subs') childrenOf(gid).length ? openSubManager(gid) : openCatSuggest({ parentId: gid, onDone: () => openSubManager(gid) });
      if (a === 'delete') deleteCategory(c);
    });
  });
}
// Long press (or right-click) on a category row.
(() => {
  let timer = null, sx = 0, sy = 0, fired = false;
  const unpress = () => $$('.bl-row.pressing').forEach((r) => r.classList.remove('pressing'));
  const cancel = () => { clearTimeout(timer); timer = null; unpress(); };
  document.addEventListener('pointerdown', (e) => {
    const row = e.target.closest('.bl-row[data-id]'); if (!row) return;
    cancel(); fired = false; sx = e.clientX; sy = e.clientY;
    row.classList.add('pressing');
    timer = setTimeout(() => { timer = null; fired = true; unpress(); navigator.vibrate?.(15); openCatActions(row.dataset.id); }, 480);
  });
  document.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) cancel(); });
  document.addEventListener('pointerup', cancel);
  document.addEventListener('pointercancel', cancel);
  document.addEventListener('scroll', cancel, true);
  // The click that ends a long press shouldn't also open the category.
  document.addEventListener('click', (e) => { if (fired && e.target.closest('.bl-row')) { e.stopPropagation(); e.preventDefault(); fired = false; } }, true);
  document.addEventListener('contextmenu', (e) => { const row = e.target.closest('.bl-row[data-id]'); if (!row) return; e.preventDefault(); if (!fired) { cancel(); openCatActions(row.dataset.id); } });
})();
function openFreeDetail() {
  const c = catById(FREE);
  const p = periodOf('monthly', todayISO());
  const st = freeStats(p);
  const overs = budgetIds().map((gid) => ({ gid, over: (state.budgets[gid].period === 'weekly' ? weeksStartingIn(p.key) : [p])
    .filter((bp) => bp.start >= (state.budgets[gid].since || '9999') && bp.start <= todayISO()).reduce((s, bp) => s + Math.max(0, -budgetStats(gid, bp).left), 0) }))
    .filter((x) => x.over > 0.009);
  const unb = groupsOf('expense').filter((g) => g.id !== FREE && !state.budgets[g.id])
    .map((g) => ({ g, sp: spentBetween(p.start, p.end, (t) => groupId(t.catId) === g.id) })).filter((x) => x.sp > 0);
  const freeOnly = spentBetween(p.start, p.end, (t) => groupId(t.catId) === FREE);
  const bal = balances();
  const tx = sortTx(state.transactions.filter((t) => t.type === 'expense' && t.date >= p.start && t.date <= p.end && isFreeCat(t.catId)));
  const row = (label, v, sign = '') => `<div><span>${label}</span><span>${sign}${fmt(v)}</span></div>`;
  openSheet(`${c.icon} ${c.name}`, `
    <div class="muted small" style="margin:-8px 0 12px">The money in your wallet that no budget is holding. Spend it on anything.</div>
    <div class="ring-row">
      ${ring(st.pct)}
      <div class="ring-stats">
        <div><span class="muted small">${st.left >= 0 ? 'Free to spend' : 'Short'}</span><b class="${st.left < 0 ? 'expense' : 'income'}" style="font-size:24px">${fmt(Math.abs(st.left))}</b></div>
        <div class="small">${fmt(st.spent)} spent freely in ${esc(monthLabel(p.key, 'long').split(' ')[0])}</div>
        ${st.daysLeft && st.left > 0 ? `<div class="small"><b>${fmt(Math.max(0, st.spendable))}</b> spendable${st.daysLeft > 1 ? ` · ${fmt(st.perDay)}/day for ${st.daysLeft} days` : ' today'}</div>` : ''}
      </div>
    </div>
    <h4>How it's worked out</h4>
    <div class="breakdown small">
      ${state.accounts.filter((a) => !a.archived || bal[a.id]).map((a) => row(`${esc(a.icon)} ${esc(a.name)}`, bal[a.id])).join('') || '<div><span class="muted">No accounts yet</span><span></span></div>'}
      <div><span><b>Your wallet</b></span><span><b>${fmt(st.wallet)}</b></span></div>
      ${st.held.map((h) => row(`${esc(catById(h.gid).icon)} ${esc(catById(h.gid).name)} <span class="muted">still in its budget</span>`, h.left, '−')).join('')}
      <div><span><b>Free to spend</b></span><span><b class="${st.left < 0 ? 'expense' : ''}">${st.left < 0 ? '−' : ''}${fmt(Math.abs(st.left))}</b></span></div>
    </div>
    ${st.savings > 0 ? `<p class="muted small">🐷 Your ${fmt(st.savings)} in savings already left your wallet when you saved it, so it isn't counted here.</p>` : ''}
    <h4>Spent freely this month</h4>
    <div class="breakdown small">
      ${row(`${c.icon} ${c.name}`, freeOnly)}
      ${unb.map((x) => row(`${esc(x.g.icon)} ${esc(x.g.name)} <span class="muted">${isRecCat(x.g.id) ? "(bills &amp; subscriptions)" : "(no budget)"}</span>`, x.sp)).join('')}
      ${overs.map((x) => row(`${esc(catById(x.gid).icon)} ${esc(catById(x.gid).name)} <span class="expense">went over</span>`, x.over)).join('')}
      ${st.planned ? row('🔁 Upcoming bills still to come', st.planned) : ''}
    </div>
    ${(() => { const t = freeSuggestions(...last30()); return t.length ? `<h4>💡 Ideas</h4>${tipsHTML(t, 'recent')}` : ''; })()}
    <div class="btn-row" style="margin:14px 0 4px">
      <button class="btn secondary" data-x="review">📊 Monthly review</button>
      <button class="btn" data-x="move" ${st.left > 0 ? '' : 'disabled'}>Move some</button>
    </div>
    ${tx.length ? `<h4>This month</h4><ul class="tx-list">${tx.slice(0, 15).map((t) => txItem(t, true)).join('')}</ul>` : ''}
  `, (sh) => {
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'review') openReview();
      if (x.dataset.x === 'move') openMoveForm(FREE, p.key, 'savings');
    });
  });
}
/* ===================== ANALYSIS ===================== */
const tagKey = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
const niceUp = (v) => (v <= 100 ? Math.ceil(v / 10) * 10 : Math.ceil(v / 100) * 100);
/* Free spend that keeps coming back: categories without a budget used 3+ times,
   and the same note or subcategory inside Free spend 3+ times. Each could be its own budget. */
function freeSuggestions(start, end) {
  const off = state.settings.tipsOff || [];
  const txs = state.transactions.filter((t) => t.type === 'expense' && t.date >= start && t.date <= end && isFreeCat(t.catId));
  const out = [];
  const by = {};
  for (const t of txs) {
    const g = groupId(t.catId); if (g === FREE || isRecCat(g)) continue;
    (by[g] ||= { n: 0, sp: 0 }); by[g].n++; by[g].sp += t.amount;
  }
  for (const [gid, x] of Object.entries(by)) if (x.n >= 3 && !off.includes('b:' + gid)) out.push({ kind: 'budget', key: 'b:' + gid, gid, n: x.n, sp: round2(x.sp) });
  const tags = {};
  for (const t of txs) {
    if (groupId(t.catId) !== FREE) continue;
    const sub = t.catId !== FREE ? catById(t.catId) : null;
    const label = sub ? sub.name : String(t.note || '').trim();
    const k = tagKey(label); if (!k) continue;
    (tags[k] ||= { label: label.charAt(0).toUpperCase() + label.slice(1), n: 0, sp: 0, subId: sub?.id || null }); tags[k].n++; tags[k].sp += t.amount;
  }
  for (const [k, x] of Object.entries(tags)) if (x.n >= 3 && !off.includes('c:' + k)) out.push({ kind: 'cat', key: 'c:' + k, tag: k, ...x, sp: round2(x.sp) });
  return out.sort((a, b) => b.sp - a.sp).slice(0, 3);
}
function tipsHTML(tips, where) {
  return tips.map((s) => {
    const c = s.kind === 'budget' ? catById(s.gid) : null;
    const icon = c ? c.icon : (s.subId ? catById(s.subId)?.icon : guessIcon(s.label));
    const name = c ? c.name : s.label;
    const body = c ? `You've spent on <b>${esc(name)}</b> ${s.n} times (${fmt(s.sp)}) and it has no budget, so it all came out of Free spend.`
      : `<b>${esc(name)}</b> came up ${s.n} times in Free spend (${fmt(s.sp)}). Make it a category with its own budget?`;
    return `<div class="banner tip" data-tip="${esc(s.key)}" data-where="${where}"><span class="bi">${esc(icon)}</span><span class="bt">${body}
      <span class="chips" style="margin-top:8px"><button class="chip on" type="button" data-tip-go>${c ? 'Give it a budget' : 'Make it a category'}</button>
      <button class="chip" type="button" data-tip-off>Not now</button></span></span></div>`;
  }).join('');
}
// Turns a repeated Free spend note or subcategory into its own category, moves those entries, then opens its budget.
function promoteFreeTag(s) {
  const dup = groupsOf('expense').find((c) => c.name.toLowerCase() === s.label.toLowerCase());
  const id = dup ? dup.id : addCategory(s.label, s.subId ? catById(s.subId)?.icon : guessIcon(s.label), 'expense');
  if (!id || id === FREE) return;
  // The entries move only once the new category's budget is saved.
  const onSaved = (gid) => {
    let moved = 0;
    for (const t of state.transactions) {
      if (t.type !== 'expense' || groupId(t.catId) !== FREE) continue;
      if (s.subId ? t.catId === s.subId : (t.catId === FREE && tagKey(t.note) === s.tag)) { t.catId = gid; moved++; }
    }
    if (s.subId) {
      for (const r of state.recurring) if (r.catId === s.subId) r.catId = gid;
      state.categories = state.categories.filter((c) => c.id !== s.subId);
    }
    return `${moved} ${moved === 1 ? 'entry' : 'entries'} moved`;
  };
  openBudgetForm(id, { value: niceUp(s.sp), draft: !dup, onSaved });
}
function runTip(key, go, start, end) {
  const s = freeSuggestions(start, end).find((x) => x.key === key);
  if (!go) { (state.settings.tipsOff ||= []).push(key); save(); render(); return toast('Okay, I won\'t suggest that again'); }
  if (!s) return;
  if (s.kind === 'budget') openBudgetForm(s.gid, { value: niceUp(s.sp) });
  else promoteFreeTag(s);
}
const last30 = () => [addDays(todayISO(), -29), todayISO()];

function reviewData(m) {
  const start = m + '-01', end = periodOf('monthly', start).end, today = todayISO();
  const to = end < today ? end : today;
  const exp = state.transactions.filter((t) => t.type === 'expense' && t.date >= start && t.date <= end);
  const total = sum(exp, (t) => t.amount);
  const pm = addMonths(m, -1);
  // A month still in progress is compared with the same days of last month, not all of it.
  const partial = end > today;
  const pEnd = partial ? (() => { const pe = periodOf("monthly", pm + "-01").end; const d = `${pm}-${today.slice(8)}`; return d < pe ? d : pe; })() : periodOf("monthly", pm + "-01").end;
  const prevExp = state.transactions.filter((t) => t.type === "expense" && t.date >= pm + "-01" && t.date <= pEnd);
  const prevTotal = sum(prevExp, (t) => t.amount);
  const income = monthTotals(m).income;
  const saved = sum(state.transactions.filter((t) => t.type === 'save' && t.date.startsWith(m)), (t) => (t.flow === 'out' ? -t.amount : t.amount));
  const days = start > today ? 0 : daysBetween(start, to) + 1;
  const cur = spentByGroup(m), prev = {};
  for (const t of prevExp) { const g = groupId(t.catId) || "?"; prev[g] = round2((prev[g] || 0) + t.amount); }
  const counts = {};
  for (const t of exp) { const g = groupId(t.catId) || '?'; counts[g] = (counts[g] || 0) + 1; }
  const groups = Object.entries(cur).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
    .map(([gid, sp]) => ({ gid, sp, n: counts[gid] || 0, prev: prev[gid] || 0, share: total ? sp / total : 0 }));
  const biggest = exp.slice().sort((a, b) => b.amount - a.amount)[0];
  const wd = Array(7).fill(0);
  for (const t of exp) wd[parseISO(t.date).getDay()] += t.amount;
  const free = spentBetween(start, end, (t) => isFreeCat(t.catId));
  let onTrack = 0, over = 0;
  const overList = [];
  for (const gid of budgetIds()) {
    const b = state.budgets[gid];
    const ps = b.period === 'weekly' ? weeksStartingIn(m).filter((w) => w.start <= today) : [periodOf('monthly', start)];
    let o = 0, n = 0;
    for (const p of ps) { if (b.since && p.end < b.since) continue; n++; const st = budgetStats(gid, p); if (st.spent > st.available + 0.005) o += st.spent - st.available; }
    if (!n) continue;
    if (o > 0) { over++; overList.push({ gid, o: round2(o) }); } else onTrack++;
  }
  return { m, pm, partial, start, end, total, prevTotal, income, saved, days, avg: days ? total / days : 0, groups, biggest, wd, free, onTrack, over, overList, count: exp.length };
}
function reviewInsights(d) {
  const out = [];
  const mon = (k) => esc(monthLabel(k, 'long').split(' ')[0]);
  if (d.prevTotal > 0 && d.total > 0) {
    const ch = (d.total - d.prevTotal) / d.prevTotal;
    const partial = d.partial;
    if (Math.abs(ch) >= 0.05) out.push(ch < 0 ? `${partial ? 'So far you\'ve' : 'You'} spent <b>${Math.round(-ch * 100)}% less</b> than ${partial ? 'by this point in' : 'in'} ${mon(d.pm)} 🎉`
      : `${partial ? 'You\'ve already spent' : 'You spent'} <b>${Math.round(ch * 100)}% more</b> than ${partial ? 'by this point in' : 'in'} ${mon(d.pm)}.`);
  }
  const top = d.groups[0];
  if (top && d.groups.length > 1) out.push(`${esc(catById(top.gid)?.name || 'Other')} took the biggest share: <b>${Math.round(top.share * 100)}%</b> of your spending.`);
  const grew = d.groups.filter((g) => g.prev > 0 && g.sp - g.prev >= Math.max(d.total * 0.05, 1) && g.sp / g.prev >= 1.25).sort((a, b) => (b.sp - b.prev) - (a.sp - a.prev))[0];
  if (grew) out.push(`${esc(catById(grew.gid)?.name || 'Other')} went up by <b>${fmt(grew.sp - grew.prev)}</b> from ${d.partial ? 'this point last month' : 'last month'}.`);
  if (d.count >= 6) {
    const max = Math.max(...d.wd), i = d.wd.indexOf(max);
    const name = new Date(2024, 0, 7 + i).toLocaleDateString(undefined, { weekday: 'long' });
    if (max / d.total >= 0.25) out.push(`You spend the most on <b>${esc(name)}s</b> (${Math.round(max / d.total * 100)}% of the month).`);
  }
  if (d.total > 0 && d.free / d.total >= 0.4 && d.groups.length > 1) out.push(`<b>${Math.round(d.free / d.total * 100)}%</b> of your spending wasn't in any budget. Budgets for the things you buy often can help.`);
  if (d.income > 0 && d.total > d.income) out.push(`You spent <b>${fmt(d.total - d.income)}</b> more than the income you logged.`);
  if (d.saved > 0) out.push(`You put <b>${fmt(d.saved)}</b> into savings 🐷`);
  if (d.onTrack && !d.over) out.push(`Every budget stayed on track 💗`);
  return out;
}
function reviewHTML(d) {
  const mon = esc(monthLabel(d.m, 'long'));
  const ch = d.prevTotal > 0 ? (d.total - d.prevTotal) / d.prevTotal : null;
  const thisMonth = monthOf(todayISO());
  const insights = reviewInsights(d);
  const tips = freeSuggestions(d.start, d.end);
  const maxWd = Math.max(1, ...d.wd);
  const order = [...Array(7).keys()].map((i) => (i + (Number(state.settings.weekStart) || 0)) % 7);
  return `<div class="rv-nav"><button class="icon-btn" data-rv="-1" aria-label="Previous month">‹</button><b>${mon}</b>
      <button class="icon-btn" data-rv="1" aria-label="Next month" ${d.m >= thisMonth ? 'disabled' : ''}>›</button></div>
    ${!d.count ? `<div class="empty">No spending logged in ${mon}.</div>` : `
    <div class="rv-stats">
      <div><span class="muted small">Spent</span><b>${fmt(d.total)}</b>${ch !== null ? `<span class="small ${ch > 0 ? 'expense' : 'income'}">${ch > 0 ? '▲' : '▼'} ${Math.abs(Math.round(ch * 100))}% vs ${esc(monthShort(d.pm))}</span>` : ''}</div>
      <div><span class="muted small">Money in</span><b>${fmt(d.income)}</b></div>
      <div><span class="muted small">Per day</span><b>${fmt(d.avg)}</b></div>
      <div><span class="muted small">Saved</span><b>${fmt(d.saved)}</b></div>
    </div>
    ${insights.length ? `<h4>What stood out</h4><ul class="rv-ins small">${insights.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}
    <h4>Where it went</h4>
    <div class="rv-cats">${d.groups.map((g) => {
      const c = catById(g.gid) || UNKNOWN_CAT;
      const diff = g.sp - g.prev;
      return `<div class="rv-cat"><div class="rv-row"><span>${esc(c.icon)} ${esc(c.name)} <span class="muted small">· ${g.n}×</span></span><b>${fmt(g.sp)}</b></div>
        <div class="bar"><i style="width:${Math.max(2, g.share * 100).toFixed(1)}%"></i></div>
        <div class="rv-row muted small"><span>${Math.round(g.share * 100)}% of spending</span><span>${g.prev ? `${diff >= 0 ? '+' : '−'}${fmt(Math.abs(diff))} vs ${esc(monthShort(d.pm))}` : 'new this month'}</span></div></div>`;
    }).join('')}</div>
    ${d.biggest ? `<h4>Biggest expense</h4><ul class="tx-list">${txItem(d.biggest, true)}</ul>` : ''}
    <h4>By day of the week</h4>
    <div class="rv-wd">${order.map((i) => `<div><i style="height:${Math.round(d.wd[i] / maxWd * 100)}%" title="${esc(fmt(d.wd[i]))}"></i>
      <span>${esc(new Date(2024, 0, 7 + i).toLocaleDateString(undefined, { weekday: 'narrow' }))}</span></div>`).join('')}</div>
    ${d.onTrack + d.over ? `<h4>Budgets</h4><div class="breakdown small">
      <div><span>💗 On track</span><span><b>${d.onTrack}</b></span></div>
      ${d.overList.map((x) => `<div><span>${esc(catById(x.gid).icon)} ${esc(catById(x.gid).name)} <span class="expense">went over</span></span><span>${fmt(x.o)}</span></div>`).join('')}
      <div><span>🎈 Free spend used</span><span>${fmt(d.free)}</span></div></div>` : ''}
    `}
    ${tips.length ? `<h4>💡 Ideas for your budgets</h4>${tipsHTML(tips, 'review')}` : ''}`;
}
function openReview(m = monthOf(todayISO())) {
  let cur = m;
  openSheet('📊 Monthly review', `<div id="rv">${reviewHTML(reviewData(cur))}</div>`, (sh) => {
    const box = $('#rv', sh);
    sh.addEventListener('click', (e) => {
      const nav = e.target.closest('[data-rv]');
      if (nav) { cur = addMonths(cur, Number(nav.dataset.rv)); box.innerHTML = reviewHTML(reviewData(cur)); return; }
      const tip = e.target.closest('[data-tip]');
      if (tip && e.target.closest('[data-tip-go],[data-tip-off]')) {
        const d = reviewData(cur);
        runTip(tip.dataset.tip, !!e.target.closest('[data-tip-go]'), d.start, d.end);
        if (e.target.closest('[data-tip-off]')) box.innerHTML = reviewHTML(reviewData(cur));
      }
    });
  });
}
document.addEventListener('click', (e) => {
  const tip = e.target.closest('[data-tip][data-where="recent"]');
  if (!tip || !e.target.closest('[data-tip-go],[data-tip-off]')) return;
  runTip(tip.dataset.tip, !!e.target.closest('[data-tip-go]'), ...last30());
});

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
      <span class="amt ${b < 0 && !credit ? 'expense' : ''}">${credit && b <= 0 ? `${fmt(-b)}<small> owed</small>` : fmt(b)}</span></button>`;
  };
  if (!state.accounts.length) {
    return `<div class="card empty-big">
      <div class="eb-ic">${fx('👛', '◻︎')}</div>
      <b>No accounts yet</b>
      <p class="muted">Add the places your money lives — cash, GCash or Maya, your bank, credit cards. Only what you add will show here.</p>
      <button class="btn" data-action="add-account">+ Add an account</button></div>`;
  }
  return `<section class="hero soft"><div class="label">Total across accounts</div><div class="big">${fmt(totalBalance())}</div>
      <button class="btn ghost" data-action="add-account" style="margin-top:6px">+ Add account</button></section>
    <section class="card list-card">${list.map(row).join('') || '<div class="empty">All accounts are archived</div>'}</section>
    ${archived.length ? `<section class="card list-card"><h2 style="margin-top:12px">Archived</h2>${archived.map(row).join('')}</section>` : ''}`;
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
    } else if (g.target > 0 && saved >= g.target) plan = `Goal reached! ${fx('🎉')}`;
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
    ${state.goals.length ? state.goals.map(card).join('') : `<div class="card empty">No savings goals yet ${fx('🐷')}<br>
      Create one — emergency fund, travel, a new phone — and send unused budget money into it.</div>`}`;
}
function viewDebts() {
  const section = (kind) => {
    const list = state.debts.filter((d) => d.kind === kind)
      .sort((a, b) => (debtLeft(a) === 0) - (debtLeft(b) === 0) || (debtNextDue(a) || '9999').localeCompare(debtNextDue(b) || '9999'));
    const total = sum(list, debtLeft);
    return `<section class="card">
      <div class="card-head"><h2>${kind === 'owed' ? `${hIcon('owed', 'var(--income)')}Owed to me` : `${hIcon('owe', 'var(--expense)')}I owe`}</h2><b class="${kind === 'owed' ? 'income' : 'expense'}">${fmt(total)}</b></div>
      ${list.length ? list.map((d) => {
        const left = debtLeft(d), paid = debtPaid(d), tot = debtTotal(d);
        const items = debtItems(d);
        const due = debtNextDue(d);
        const overdue = left > 0 && due && due < todayISO();
        const open = items.filter((i) => i.left > 0);
        return `<button class="debt" data-action="debt-detail" data-id="${d.id}">
          <div class="row between"><span class="t">${esc(d.person)}${left === 0 ? ' <span class="tag ok">Settled ✓</span>' : ''}</span><b>${fmt(left)}</b></div>
          <div class="debt-items">${(open.length ? open : items).slice(0, 4).map((i) => `<span class="mini-tag">${esc(i.icon)} ${esc(i.label)} · ${fmt(open.length ? i.left : i.amount)}</span>`).join('')}
            ${items.length > 4 ? `<span class="mini-tag">+${items.length - 4}</span>` : ''}</div>
          ${bar(tot ? (paid / tot) * 100 : 0, 'goal-bar')}
          <div class="row between small muted" style="margin-top:4px"><span>${fmt(paid)} of ${fmt(tot)} paid</span>
            <span class="${overdue ? 'expense' : ''}">${due && left > 0 ? (overdue ? 'Overdue · ' : 'Due ') + esc(shortDate(due)) : ''}</span></div>
        </button>`;
      }).join('') : `<div class="empty">${kind === 'owed' ? 'Nobody owes you money right now.' : `No debts recorded. ${fx('🎉')}`}</div>`}
      <button class="btn secondary" data-action="add-debt" data-kind="${kind}">+ ${kind === 'owed' ? 'Someone owes me' : 'I owe someone'}</button>
    </section>`;
  };
  return section('owed') + section('debt');
}

// Budgets → Bills & subscriptions: every one listed, tap to edit.
function recEntryCards() {
  const { bills, out } = recurringLists();
  return bills.length ? `<div class="rec-sum muted small">${fmt(out)} a month · ${fmt(out * 12)} a year</div>
      <ul class="tx-list">${bills.map((r) => recRow(r)).join('')}</ul>`
    : `<div class="empty small">Netflix, Spotify, rent, internet…<br><button class="link" data-action="add-rec">+ Add a bill or subscription</button></div>`;
}
/* ===================== MORE ===================== */
// More: app/version card on top (Update app always one tap away), then folded sections.
const moreOpen = {};
document.addEventListener('toggle', (e) => { if (e.target.matches?.('details.fold')) moreOpen[e.target.dataset.k] = e.target.open; }, true);
const CHEVRON = '<svg class="fold-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
function fold(k, title, summary, body) {
  return `<details class="fold" data-k="${k}" ${moreOpen[k] ? 'open' : ''}>
    <summary><span class="fold-t"><b>${title}</b><small>${summary}</small></span>${CHEVRON}</summary>
    <div class="fold-body">${body}</div></details>`;
}
function viewMore() {
  const s = state.settings;
  const themeName = { system: 'Match phone', light: 'Light', dark: 'Dark' }[s.theme] || 'Match phone';
  const weekName = { 1: 'Monday', 0: 'Sunday', 6: 'Saturday' }[Number(s.weekStart)] || 'Monday';
  return `
    <section class="card app-card">
      <span class="app-logo">${logoSVG()}</span>
      <span class="meta"><span class="t">Trackie</span><span class="s">Version ${APP_VERSION}</span></span>
      <span class="app-btns">
      <button class="btn small-btn" data-action="force-update">Update app</button></span>
    </section>

    <section class="card fold-card">
      ${fold('theme', 'Theme', `${s.skin === 'orenz' ? 'Orenz' : 'Angel'} · ${esc(palette().name)} · ${themeName}`, `
        ${skinPicker(s.skin, 'set-skin')}
        ${palettePicker()}
        <div class="setting" style="margin-top:6px"><span>Appearance</span><select class="input" id="s-theme">
          ${[['system', 'Match phone'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<option value="${v}" ${s.theme === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`)}
      ${fold('appicon', 'App icon', `${esc(iconInfo(appIconKey()).name)}${!isInstalled() && !s.appIcon ? ' · matches theme' : ''}`, `
        <p class="muted small" style="margin-top:0">${isInstalled()
          ? 'The icon on your home screen. Pick a new one and Trackie will tell you how to swap it.'
          : 'The icon Trackie gets when you install it. Until you pick one, it matches your theme.'}</p>
        <div>${appIconPicker(appIconKey(), "set-app-icon")}</div>
        ${!isInstalled() && s.appIcon ? '<button class="btn secondary" data-action="icon-follow">Match my theme</button>' : ''}`)}
      ${fold('prefs', 'Preferences', `${esc(userName())} · ${esc(s.currency)} · week starts ${weekName}`, `
        <div class="setting"><span>Your name<small>Used in greetings</small></span>
          <button class="chip" data-action="set-name">${s.name ? esc(s.name) : `${defaultName()} (default)`}</button></div>
        <div class="setting"><span>Currency</span><select class="input" id="s-currency">${currencyOptions(s.currency)}</select></div>
        <div class="setting"><span>Week starts on</span><select class="input" id="s-week">
          ${[[1, 'Monday'], [0, 'Sunday'], [6, 'Saturday']].map(([v, l]) => `<option value="${v}" ${Number(s.weekStart) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
        <div class="setting"><span>Expected monthly income<small>Used for % budgets</small></span>
          <button class="chip" data-action="income-basis">${s.expectedIncome > 0 ? fmt(s.expectedIncome) : 'Not set'}</button></div>
        <div class="setting"><span>Income categories<small>Spending categories live in Budgets (press and hold one to edit it)</small></span>
          <button class="chip" data-action="income-cats">${groupsOf('income').length || 'Add'}</button></div>
        <div class="setting"><span>Repeating income<small>Salary or allowance that comes in on a schedule</small></span>
          <button class="chip" data-action="income-rec">${state.recurring.filter((r) => r.type === 'income').length || 'Add'}</button></div>`)}
      ${fold('backup', 'Backup & restore', 'Save a copy of your data', `
        <p class="muted small" style="margin-top:0">Your data lives only on this phone. Export a backup now and then (e.g. to Google Drive).</p>
        <button class="btn" data-action="export-json">Export backup (.json)</button>
        <button class="btn secondary" data-action="export-csv">Export spreadsheet (.csv)</button>
        <button class="btn secondary" data-action="import">Restore from backup</button>`)}
      ${fold('danger', 'Reset', 'Delete everything on this phone', `
        <button class="btn danger" data-action="reset">Delete all data</button>`)}
    </section>
    <p class="muted small center">Your money, you Trackie. · ${state.transactions.length} entries</p>`;
}
function skinPicker(current, action) {
  // Each card previews the palette currently chosen for that theme.
  const prev = (sk) => { const [a, b, c] = palette(sk).sw; const r = sk === 'orenz' ? 4 : 10;
    return `<span class="sk-prev"><i style="background:linear-gradient(135deg,${a},${b});border-radius:${r}px"></i><i style="background:${sk === 'orenz' ? c : a}"></i><i style="background:${sk === 'orenz' ? b : c}"></i></span>`; };
  return `<div class="skin-pick">
    <button type="button" class="skin-card sk-angel ${current === 'angel' ? 'on' : ''}" data-action="${action}" data-skin="angel">
      ${prev('angel')}<b>Angel</b><small>Soft & feminine · ${esc(palette('angel').name)}</small></button>
    <button type="button" class="skin-card sk-orenz ${current === 'orenz' ? 'on' : ''}" data-action="${action}" data-skin="orenz">
      ${prev('orenz')}<b>Orenz</b><small>Minimal & clean · ${esc(palette('orenz').name)}</small></button>
  </div>`;
}
function palettePicker() {
  const sk = skin(), cur = palette().id;
  return `<div class="field" style="margin:14px 0 4px"><span>${sk === 'orenz' ? 'Orenz' : 'Angel'} colors</span><div class="pal-pick">
    ${PALETTES[sk].map((p) => `<button type="button" class="pal-card ${p.id === cur ? 'on' : ''}" data-action="set-palette" data-id="${p.id}">
      <span class="pal-sw">${p.sw.map((c) => `<i style="background:${c}"></i>`).join('')}</span><b>${esc(p.name)}</b><small>${esc(p.note)}</small></button>`).join('')}
  </div></div>`;
}
function currencyOptions(selected) {
  const list = CURRENCIES.some(([c]) => c === selected) ? CURRENCIES : [[selected, selected], ...CURRENCIES];
  return list.map(([code, name]) => `<option value="${code}" ${code === selected ? 'selected' : ''}>${code} — ${esc(name)}</option>`).join('');
}

/* ===================== FORMS ===================== */

/* ----- Quick add: expense / income / withdraw / transfer ----- */
function recentCats(type) {
  const seen = [];
  for (const t of sortTx(state.transactions)) {
    if (t.type === type && catById(t.catId) && !isRecCat(groupId(t.catId)) && !seen.includes(t.catId)) seen.push(t.catId);
    if (seen.length >= 6) break;
  }
  return seen;
}
function feeCategory() {
  const exp = state.categories.filter((c) => c.type === 'expense');
  return (exp.find((c) => /\b(fees?|bank|charges?)\b/i.test(c.name)) || groupsOf('expense').find((g) => /^other/i.test(g.name)) || groupsOf('expense')[0])?.id;
}
function openTxForm(tx, opts = {}) {
  if (tx && (tx.type === 'save' || tx.type === 'debt')) return openSimpleTxEdit(tx);
  const editing = !!tx;
  const st = {
    type: tx ? (tx.type === 'transfer' && tx.kind === 'withdraw' ? 'withdraw' : tx.type) : (opts.type || 'expense'),
    catId: tx?.catId || null,
    accountId: tx?.accountId || lastAccount(),
    toAccountId: tx?.toAccountId || null,
  };
  const html = `<form id="q-form" autocomplete="off">
    ${dateNoteHTML('q', { date: tx ? tx.date : stickyDate(), note: tx?.note || '', placeholder: 'What was it for?' })}
    ${seg([['expense', 'Expense'], ['income', 'Income'], ['withdraw', 'Withdraw'], ['transfer', 'Transfer']], st.type, 'q-type', 'type-seg')}
    ${calcHTML('q-amount', tx?.amount)}
    <div id="q-cats"></div>
    <div class="field"><span id="q-acc-label">Account</span><div class="chips" id="q-acc"></div></div>
    <div class="field" id="q-to-wrap" hidden><span id="q-to-label">To account</span><div class="chips" id="q-to"></div></div>
    <label class="field" id="q-fee-wrap" hidden><span>ATM / bank fee (optional)</span>${moneyInput('q-fee', 0)}</label>
    ${editing ? `<button class="btn" type="submit">Save changes</button>
      <div class="btn-row" style="margin-top:10px"><button class="btn secondary" type="button" id="q-dup">Duplicate</button>
      <button class="btn danger" type="button" id="q-del">Delete</button></div>`
    : `<div class="btn-row"><button class="btn secondary" type="button" id="q-again">Save & add another</button><button class="btn" type="submit">Save</button></div>`}
  </form>`;

  openSheet(editing ? 'Edit entry' : 'Quick add', html, (sh) => {
    const calc = $('#q-amount', sh);
    const dn = bindDateNote(sh, 'q', { sticky: !editing });
    const drawCats = () => {
      const wrap = $('#q-cats', sh);
      if (st.type === 'transfer' || st.type === 'withdraw') { wrap.innerHTML = ''; return; }
      const groups = groupsOf(st.type).filter((c) => !isRecCat(c.id) || c.id === groupId(st.catId)); // bills & subscriptions log themselves
      if (!catById(st.catId) || catById(st.catId).type !== st.type) st.catId = null;
      const g = st.catId ? groupId(st.catId) : null;
      const recent = recentCats(st.type).filter((id) => id !== st.catId).slice(0, 5);
      const subs = g ? childrenOf(g) : [];
      wrap.innerHTML = `
        ${recent.length && !editing ? `<div class="field"><span>Recent</span><div class="chips">${recent.map((id) => {
          const c = catById(id); return `<button type="button" class="chip" data-cat="${id}">${esc(c.icon)} ${esc(c.name)}</button>`; }).join('')}</div></div>` : ''}
        <div class="field"><span>Category</span><div class="chips">${groups.map((c) =>
          `<button type="button" class="chip ${c.id === g ? 'on' : ''}" data-cat="${c.id}">${esc(c.icon)} ${esc(c.name)}</button>`).join('')}
          <button type="button" class="chip dashed" data-newcat>+ New category</button></div></div>
        ${g && st.type === 'expense' ? `<div class="field sub-field"><span>${esc(catById(g).name)} · subcategory</span><div class="chips">
          ${subs.length ? `<button type="button" class="chip ${st.catId === g ? 'on' : ''}" data-cat="${g}">General</button>` : ''}
          ${subs.map((c) => `<button type="button" class="chip ${c.id === st.catId ? 'on' : ''}" data-cat="${c.id}">${esc(c.icon)} ${esc(c.name)}</button>`).join('')}
          <button type="button" class="chip dashed" data-newsub>+ Sub</button></div></div>` : ''}`;
    };
    const drawAccounts = () => {
      const all = state.accounts.filter((a) => !a.archived || a.id === st.accountId || a.id === st.toAccountId);
      const bal = balances();
      const chip = (a, sel, attr) => `<button type="button" class="chip ${a.id === sel ? 'on' : ''}" ${attr}="${a.id}">${esc(a.icon)} ${esc(a.name)} <small>${fmt(bal[a.id])}</small></button>`;
      const addBtn = (label) => `<button type="button" class="chip dashed" data-addacc>${label}</button>`;
      const w = st.type === 'withdraw';
      const from = w ? all.filter((a) => a.type !== 'cash') : all;
      if (!from.some((a) => a.id === st.accountId)) st.accountId = from[0]?.id || '';
      $('#q-acc', sh).innerHTML = from.length ? from.map((a) => chip(a, st.accountId, 'data-acc')).join('') + addBtn('+ New')
        : addBtn(w ? '+ Add a bank or e-wallet account' : '+ Add an account');
      $('#q-acc-label', sh).textContent = w ? 'Withdraw from' : st.type === 'transfer' ? 'From account' : st.type === 'income' ? 'Received in' : 'Paid with';
      $('#q-to-wrap', sh).hidden = !(st.type === 'transfer' || w);
      $('#q-fee-wrap', sh).hidden = !w;
      if (st.type === 'transfer') {
        const to = all.filter((a) => a.id !== st.accountId);
        if (!to.some((a) => a.id === st.toAccountId)) st.toAccountId = to[0]?.id || null;
        $('#q-to-label', sh).textContent = 'To account';
        $('#q-to', sh).innerHTML = to.length ? to.map((a) => chip(a, st.toAccountId, 'data-to')).join('') : addBtn('+ Add another account');
      } else if (w) {
        const cash = all.filter((a) => a.type === 'cash');
        if (!cash.some((a) => a.id === st.toAccountId)) st.toAccountId = cash[0]?.id || null;
        $('#q-to-label', sh).textContent = 'Goes to cash';
        $('#q-to', sh).innerHTML = cash.length ? cash.map((a) => chip(a, st.toAccountId, 'data-to')).join('')
          : '<span class="muted small">A 👛 Cash account will be created for you.</span>';
      }
    };
    const draw = () => { calc.dataset.type = st.type; drawCats(); drawAccounts(); };
    draw();

    bindSeg($('#q-type', sh), (v) => { st.type = v; draw(); });
    sh.addEventListener('click', (e) => {
      const c = e.target.closest('[data-cat]'); if (c) { st.catId = c.dataset.cat; drawCats(); return; }
      if (e.target.closest('[data-newcat]')) return openCatSuggest({ type: st.type, multi: false, onDone: ([id]) => { if (id) st.catId = id; drawCats(); } });
      if (e.target.closest('[data-newsub]')) return openCatSuggest({ parentId: groupId(st.catId), multi: false, onDone: ([id]) => { if (id) st.catId = id; drawCats(); } });
      const a = e.target.closest('[data-acc]'); if (a) { st.accountId = a.dataset.acc; drawAccounts(); return; }
      const to = e.target.closest('[data-to]'); if (to) { st.toAccountId = to.dataset.to; drawAccounts(); return; }
      if (e.target.closest('[data-addacc]')) { openAccountForm(null, { after: () => openTxForm(null, { type: st.type }) }); }
    });

    const submit = (again) => {
      const amount = calcValue(calc);
      const date = $('#q-date', sh).value;
      const note = $('#q-note', sh).value.trim();
      if (!(amount > 0)) return toast('Enter an amount greater than zero');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('Pick a date');
      if (!accById(st.accountId)) return toast(st.type === 'withdraw' ? 'Add a bank or e-wallet account first' : 'Add an account first');
      let data, fee = 0;
      if (st.type === 'withdraw') {
        if (!accById(st.toAccountId)) {
          const cash = { id: uid(), name: 'Cash', type: 'cash', icon: '👛', opening: 0 };
          state.accounts.push(cash); st.toAccountId = cash.id;
        }
        fee = num($('#q-fee', sh).value) || 0;
        data = { type: 'transfer', kind: 'withdraw', amount, date, note, accountId: st.accountId, toAccountId: st.toAccountId, catId: undefined };
      } else if (st.type === 'transfer') {
        if (!accById(st.toAccountId) || st.toAccountId === st.accountId) return toast('Pick a different account to transfer to');
        data = { type: 'transfer', kind: undefined, amount, date, note, accountId: st.accountId, toAccountId: st.toAccountId, catId: undefined };
      } else {
        if (!st.catId) return toast('Pick a category');
        data = { type: st.type, kind: undefined, amount, date, note, accountId: st.accountId, catId: st.catId, toAccountId: undefined };
      }
      state.settings.lastAccountId = st.accountId;
      if (editing) Object.assign(tx, data);
      else state.transactions.push({ id: uid(), ...data, createdAt: Date.now() });
      if (fee > 0) state.transactions.push({ id: uid(), type: 'expense', amount: fee, catId: feeCategory(), accountId: st.accountId, date, note: 'ATM / bank fee', createdAt: Date.now() + 1 });
      save();
      if (opts.onSaved) opts.onSaved();
      render();
      const label = { income: 'Income', expense: 'Expense', withdraw: 'Withdrawal', transfer: 'Transfer' }[st.type];
      if (again) {
        calcSet(calc, 0); dn.clearNote(); $('#q-fee', sh).value = '';
        drawCats(); drawAccounts();
        toast(`Saved ${fmt(amount)}${date !== todayISO() ? ` · ${shortDay(date)}` : ''} ✓`);
      } else {
        closeSheet();
        toast(editing ? 'Saved' : `${label} added ✓`);
      }
    };
    $('#q-form', sh).addEventListener('submit', (e) => { e.preventDefault(); submit(false); });
    $('#q-again', sh)?.addEventListener('click', () => submit(true));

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

async function deleteTx(tx) {
  const v = txView(tx);
  if (!await confirmDelete('Delete this entry?', `<b>${esc(v.title)}</b> · ${fmt(Math.abs(v.amount))} on ${esc(dayLabel(tx.date))} will be removed from your history and balances.`)) return;
  state.transactions = state.transactions.filter((t) => t.id !== tx.id);
  state.moves = state.moves.filter((m) => m.txId !== tx.id);
  save(); closeSheet(); render(); toast('Deleted');
}

function openSimpleTxEdit(tx) {
  const v = txView(tx);
  openSheet(`Edit · ${v.title}`, `<form id="e-form">
    ${dateNoteHTML('e', { date: tx.date, note: tx.note || '' })}
    ${calcHTML('e-amount', tx.amount)}
    <label class="field"><span>Account</span><select class="input" id="e-acc">${accountOptions(tx.accountId || '', { none: 'No account (just record it)' })}</select></label>
    <button class="btn" type="submit">Save changes</button>
    <button class="btn danger" type="button" id="e-del">Delete</button>
  </form>`, (sh) => {
    bindDateNote(sh, 'e');
    $('#e-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = calcValue($('#e-amount', sh));
      if (!(amount > 0)) return toast('Enter an amount greater than zero');
      Object.assign(tx, { amount, accountId: $('#e-acc', sh).value || null, date: $('#e-date', sh).value, note: $('#e-note', sh).value.trim() });
      save(); closeSheet(); render(); toast('Saved');
    });
    $('#e-del', sh).addEventListener('click', () => deleteTx(tx));
  });
}

/* ----- Budget form ----- */
async function askExpectedIncome() {
  const v = await dialog({ icon: '💡', title: 'Expected monthly income', message: 'Percentage budgets and Free spend are worked out from this. Leave it empty to use the income you actually log each month.',
    ok: 'Save', input: { value: state.settings.expectedIncome ? groupNum(String(state.settings.expectedIncome)) : '' } });
  if (v === null) return false;
  state.settings.expectedIncome = num(v) > 0 ? num(v) : 0;
  save();
  return true;
}
function openBudgetForm(gid, opts = {}) {
  if (gid === FREE) return openFreeDetail();
  if (isRecCat(gid)) return openRecManager();
  const g = catById(gid); if (!g) return;
  const existing = state.budgets[gid];
  const b = existing ? JSON.parse(JSON.stringify(existing)) : { period: 'monthly', mode: 'fixed', value: opts.value || 0, subs: {} };
  const subsHtml = () => childrenOf(gid).map((s) => {
    const sv = b.subs[s.id] || { mode: 'fixed', value: '' };
    return `<div class="sub-alloc" data-sub="${s.id}">
      <button type="button" class="sn plain" data-subedit="${s.id}" aria-label="Rename ${esc(s.name)}">${esc(s.icon)} ${esc(s.name)} <span class="sn-ed">✎</span></button>
      <input class="input money" type="text" inputmode="decimal" placeholder="—" value="${Number(sv.value) ? groupNum(String(sv.value)) : ''}" data-sv>
      <select class="input" data-sm aria-label="Amount or percent"><option value="fixed" ${sv.mode !== 'percent' ? 'selected' : ''}>${esc(currencySymbol())}</option>
        <option value="percent" ${sv.mode === 'percent' ? 'selected' : ''}>%</option></select>
      <button type="button" class="sub-x" data-subdel="${s.id}" aria-label="Remove ${esc(s.name)}">✕</button></div>`;
  }).join('');

  // After adding categories, each new one gets its budget in turn (opts.queue holds the rest).
  const next = () => { const q = opts.queue || []; if (q.length) openBudgetForm(q[0], { queue: q.slice(1), fresh: true }); else closeSheet(); };
  const rename = (sh) => {
    const name = $('#b-name', sh).value.replace(/\s+/g, ' ').trim().slice(0, 30);
    if (!name) { toast('Enter a name'); return false; }
    if (groupsOf('expense').some((x) => x.id !== gid && x.name.toLowerCase() === name.toLowerCase())) { toast('You already have a category with that name'); return false; }
    g.name = name; g.icon = iconValue(sh, 'b-icon');
    return true;
  };
  openSheet(existing ? 'Edit budget' : 'Set a budget', `<form id="b-form" autocomplete="off">
    <div class="b-cat">${iconPicker('b-icon', g.icon)}<input class="input" id="b-name" maxlength="30" value="${esc(g.name)}" aria-label="Category name" required></div>
    <div class="b-segs">${seg([['weekly', 'Weekly'], ['monthly', 'Monthly']], b.period, 'b-period')}${seg([['fixed', 'Amount'], ['percent', '% of income']], b.mode, 'b-mode')}</div>
    <div class="field b-amount"><span id="b-val-label"></span>${calcHTML('b-value', b.value, { percent: b.mode === 'percent' })}</div>
    <div class="hint" id="b-preview"></div>
    <div class="field" style="margin-top:14px"><span id="b-left-label"></span>${seg(LEFTOVER_MODES, b.leftover || 'ask', 'b-left')}</div>
    <div class="hint" id="b-left-hint"></div>
    <div class="field" style="margin-top:14px"><span>Subcategory brackets (optional)</span>
      <div class="hint" style="margin:0 0 6px">Split this budget into smaller limits — an amount or a % of this budget.</div>
      <div id="b-subs">${subsHtml() || '<div class="muted small">No subcategories yet.</div>'}</div>
      <div class="chips" id="b-subsugg" style="margin:8px 0 4px"></div>
      <div class="add-inline">${iconPicker('b-newsub-icon', '🏷️')}
        <input class="input" id="b-newsub" maxlength="30" placeholder="Your own subcategory">
        <button type="button" class="chip" id="b-addsub">Add</button></div>
      <div class="hint" id="b-subtotal"></div>
    </div>
    <button class="btn" type="submit">Save budget</button>
    ${existing ? '<button class="btn danger" type="button" id="b-remove">Delete category</button>' : ''}
  </form>`, (sh) => {
    // A new category is only kept once its budget is saved; closing the form any other way throws it away.
    if (opts.draft) sheetCloseHook = () => {
      if (state.budgets[gid]) return;
      const ids = new Set([gid, ...childrenOf(gid).map((s) => s.id)]);
      state.categories = state.categories.filter((c) => !ids.has(c.id));
      save(); render();
    };
    const calc = $('#b-value', sh);
    const p = () => periodOf(b.period, todayISO());
    const readSubs = () => {
      b.subs = {};
      for (const row of $$('.sub-alloc', sh)) {
        const v = num($('[data-sv]', row).value);
        if (v > 0) b.subs[row.dataset.sub] = { mode: $('[data-sm]', row).value, value: v };
      }
    };
    const preview = () => {
      b.value = calcValue(calc);
      $('#b-val-label', sh).textContent = b.mode === 'percent' ? 'Percent of monthly income' : `Amount per ${b.period === 'weekly' ? 'week' : 'month'}`;
      let total = b.value;
      if (b.mode === 'percent') {
        const basis = incomeBasis(monthOf(todayISO()));
        const monthly = basis.amount * total / 100;
        total = b.period === 'weekly' ? monthly * 12 / 52 : monthly;
        $('#b-preview', sh).innerHTML = `= <b>${fmt(total)}</b> per ${b.period === 'weekly' ? 'week' : 'month'}, based on ${basis.source === 'expected' ? 'expected' : "this month's logged"} income of ${fmt(basis.amount)}.
          <button type="button" class="link" id="b-income">Set expected income</button>`;
      } else {
        $('#b-preview', sh).textContent = total ? `Tracking ${periodLabel(b.period, p())}` : '';
      }
      readSubs();
      const allocated = Object.values(b.subs).reduce((s, x) => s + (x.mode === 'percent' ? total * x.value / 100 : x.value), 0);
      $('#b-subtotal', sh).innerHTML = allocated ? `Brackets: ${fmt(allocated)} of ${fmt(total)}${allocated > total + 0.009 ? ' <span class="expense">— more than the budget</span>' : ` · ${fmt(total - allocated)} unallocated`}` : '';
    };
    preview();
    const leftHint = () => {
      const per = b.period === 'weekly' ? 'week' : 'month';
      $('#b-left-hint', sh).textContent = { ask: `Trackie asks you at the start of each ${per}: roll it over, send it to Free spend, or save it.`,
        rollover: `Unused money is added on top of next ${per}'s budget automatically.`,
        free: `Unused money goes to Free spend automatically, to use on anything.` }[b.leftover || 'ask'];
      $('#b-left-label', sh).textContent = `Money left when the ${per} ends`;
    };
    leftHint();
    bindSeg($('#b-left', sh), (v) => { b.leftover = v; leftHint(); });
    bindSeg($('#b-period', sh), (v) => { b.period = v; preview(); leftHint(); });
    bindSeg($('#b-mode', sh), (v) => {
      b.mode = v;
      if (v === 'percent') calc.setAttribute('data-percent', ''); else calc.removeAttribute('data-percent');
      calcRender(calc); preview();
    });
    sh.addEventListener('input', preview);
    sh.addEventListener('change', preview);
    sh.addEventListener('calc', preview);
    sh.addEventListener('click', async (e) => {
      if (e.target.closest('#b-income')) { if (await askExpectedIncome()) preview(); }
    });
    // Suggested subcategories for this category: one tap adds it.
    const drawSugg = () => {
      const have = new Set(childrenOf(gid).map((c) => c.name.toLowerCase()));
      const list = catSuggestions('expense', g).filter(([n]) => !have.has(n.toLowerCase()));
      $('#b-subsugg', sh).innerHTML = list.length ? `<span class="muted small" style="width:100%">Suggestions:</span>${list.map(([n, ic]) =>
        `<button type="button" class="chip" data-subsugg="${esc(n)}" data-ic="${ic}">+ ${ic} ${esc(n)}</button>`).join('')}` : '';
    };
    const addSub = (name, icon) => {
      if (childrenOf(gid).some((c) => c.name.toLowerCase() === name.toLowerCase())) return toast('That subcategory already exists');
      readSubs();
      addCategory(name, icon, 'expense', gid);
      save();
      $('#b-subs', sh).innerHTML = subsHtml();
      drawSugg(); preview();
    };
    drawSugg();
    sh.addEventListener('click', (e) => { const s = e.target.closest('[data-subsugg]'); if (s) addSub(s.dataset.subsugg, s.dataset.ic); });
    // Rename or remove a subcategory without leaving the form (typed amounts are kept).
    const redrawSubs = () => { $('#b-subs', sh).innerHTML = subsHtml() || '<div class="muted small">No subcategories yet.</div>'; drawSugg(); preview(); };
    sh.addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-subedit]'), del = e.target.closest('[data-subdel]');
      if (!ed && !del) return;
      readSubs();
      const sub = catById((ed || del).dataset.subedit || (ed || del).dataset.subdel); if (!sub) return;
      if (ed) { if (await renameCategory(sub)) { save(); render(); redrawSubs(); } }
      else deleteCategory(sub, (msg) => { delete b.subs[sub.id]; save(); render(); redrawSubs(); toast(msg); });
    });
    $('#b-addsub', sh).addEventListener('click', () => {
      const name = $('#b-newsub', sh).value.trim();
      if (!name) return toast('Type a subcategory name');
      const ic = iconValue(sh, 'b-newsub-icon');
      addSub(name, ic === '🏷️' ? guessIcon(name) : ic);
      $('#b-newsub', sh).value = '';
    });
    $('#b-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      preview();
      if (!rename(sh)) return;
      const value = round2(b.value);
      if (!(value > 0)) return toast(b.mode === 'percent' ? 'Enter a percentage' : 'Enter an amount');
      if (b.mode === 'percent' && value > 100) return toast('Percent must be 100 or less');
      const since = existing && existing.period === b.period ? existing.since : periodOf(b.period, todayISO()).start;
      state.budgets[gid] = { period: b.period, mode: b.mode, value, subs: b.subs, since, leftover: b.leftover || 'ask' };
      if (opts.draft) sheetCloseHook = null;
      const extra = opts.onSaved ? opts.onSaved(gid) : '';
      save(); render(); toast(`${g.name} budget saved${extra ? ` · ${extra}` : ''} ${fx('💗')}`); next();
    });
    // Without its budget a category isn't kept, so removing the budget deletes the category.
    $('#b-remove', sh)?.addEventListener('click', () => deleteCategory(g));
  });
}

/* ----- Budget detail ----- */
function openBudgetDetail(gid) {
  if (gid === FREE) return openFreeDetail();
  if (isRecCat(gid)) return openRecManager();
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
      ${st.rolledIn ? `<div><span>Rolled over from last ${b.period === 'weekly' ? 'week' : 'month'}</span><span>+${fmt(st.rolledIn)}</span></div>` : ''}
      ${st.mIn ? `<div><span>Moved in from other budgets</span><span>+${fmt(st.mIn)}</span></div>` : ''}
      ${st.out.free ? `<div><span>Sent to Free spend</span><span>−${fmt(st.out.free)}</span></div>` : ''}
      ${st.out.savings ? `<div><span>Moved to savings</span><span>−${fmt(st.out.savings)}</span></div>` : ''}
      ${st.out.budget ? `<div><span>Moved to other budgets</span><span>−${fmt(st.out.budget)}</span></div>` : ''}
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
      <button class="btn" data-x="move" ${st.left > 0 ? '' : 'disabled'}>Move unused money</button>
    </div>
    ${history.length ? `<h4>Past periods</h4>${history.map((h) => `<div class="hist-row">
      <span><b>${esc(periodLabel(b.period, h.p))}</b><span class="muted small">${fmt(h.spent)} of ${fmt(h.available)}${h.out.rollover ? ` · ${fmt(h.out.rollover)} rolled over` : ''}${h.out.free ? ` · ${fmt(h.out.free)} to Free spend` : ''}${h.out.savings ? ` · ${fmt(h.out.savings)} saved` : ''}</span></span>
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

/* ----- Unused budget money: back to wallet, into savings, or to another budget ----- */
const periodFromKey = (period, key) => periodOf(period, key.length === 7 ? key + '-01' : key);
// One-tap choices on the month-end card: roll over, or send to Free spend.
function quickLeftover(gid, periodKey, kind) {
  const b = budgetOf(gid); if (!b) return;
  const st = budgetStats(gid, periodFromKey(b.period, periodKey));
  if (!(st.left > 0)) return;
  const m = leftoverMove(gid, st.p.key, kind, st.left);
  save(); render();
  const name = catById(gid)?.name || '';
  toast(kind === 'rollover' ? `${fmt(m.amount)} rolled over into this ${b.period === 'weekly' ? "week's" : "month's"} ${name}` : `${fmt(m.amount)} added to Free spend`, () => undoMove(m));
}
function openMoveForm(gid, periodKey, preset = 'free') {
  const g = catById(gid), b = budgetOf(gid);
  if (!g || !b) return;
  const p = periodFromKey(b.period, periodKey);
  const st = budgetStats(gid, p);
  if (!(st.left > 0)) return toast('Nothing unused to move');
  const past = p.end < todayISO();
  const otherBudgets = budgetIds().filter((id) => id !== gid);
  const opt = (v, label, on) => `<option value="${v}" ${on ? 'selected' : ''}>${label}</option>`;
  const isFree = gid === FREE;
  openSheet(isFree ? 'Move Free spend money' : 'Unused money', `<form id="m-form">
    <p class="muted small" style="margin-top:-6px">${isFree ? `${fmt(st.left)} free to spend right now` : `${esc(g.icon)} ${esc(g.name)} · ${esc(periodLabel(b.period, p))} — ${fmt(st.left)} unused`}</p>
    ${calcHTML('m-amount', st.left)}
    <label class="field"><span>Where should it go?</span><select class="input" id="m-dest">
      ${past ? opt('rollover:', `↪ Roll over into ${b.period === 'weekly' ? 'this week' : 'this month'}`, preset === 'rollover') : ''}
      ${gid === FREE ? '' : opt('free:', '🎈 To Free spend', preset === 'free')}
      <optgroup label="Into savings">${state.goals.map((x, i) => opt(`savings:${x.id}`, `${esc(x.icon)} ${esc(x.name)}`, preset === 'savings' && i === 0)).join('')}${opt('newgoal:', '＋ New savings goal…', preset === 'savings' && !state.goals.length)}</optgroup>
      ${otherBudgets.length ? `<optgroup label="Another budget (this period)">${otherBudgets.map((id) => { const c = catById(id); return opt(`budget:${id}`, `${esc(c.icon)} ${esc(c.name)}`); }).join('')}</optgroup>` : ''}
    </select></label>
    <label class="field" id="m-acc-wrap"><span>Take the money from</span><select class="input" id="m-acc">${accountOptions(lastAccount(), isFree ? {} : { none: state.accounts.length ? "Don't change account balances" : 'No accounts yet' })}</select></label>
    <div class="hint" id="m-hint"></div>
    <button class="btn" type="submit">Move money</button>
  </form>`, (sh) => {
    const sync = () => {
      const kind = $('#m-dest', sh).value.split(':')[0];
      $('#m-acc-wrap', sh).hidden = kind !== 'savings';
      $('#m-hint', sh).textContent = { rollover: `It's added on top of this period's ${g.name} budget, for this period only.`,
        free: "It's added to this month's Free spend, to use on anything.", savings: isFree ? 'It leaves the account you pick and goes into the goal, so Free to spend goes down by the same amount.' : 'The money is set aside in your savings goal.',
        budget: "It's added to that budget's current limit." }[kind] || '';
    };
    sync(); $('#m-dest', sh).addEventListener('change', () => { if ($('#m-dest', sh).value === 'newgoal:') return openGoalForm(null); sync(); });
    $('#m-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = calcValue($('#m-amount', sh));
      if (!(amount > 0) || amount > st.left + 0.001) return toast(`Enter up to ${fmt(st.left)}`);
      const [kind, id] = $('#m-dest', sh).value.split(':');
      if (kind === 'newgoal') return openGoalForm(null);
      const m = leftoverMove(gid, p.key, kind, amount, { toId: id || null, acc: $('#m-acc', sh).value || null });
      save(); closeSheet(); render();
      toast(kind === 'rollover' ? `${fmt(amount)} rolled over` : kind === 'free' ? `${fmt(amount)} added to Free spend`
        : `Moved ${fmt(amount)} to ${kind === 'budget' ? catById(id).name : goalById(id).name} ${fx('✨')}`, () => undoMove(m));
    });
  });
}

/* ----- Accounts ----- */
function openAccountForm(acc, opts = {}) {
  const editing = !!acc;
  let type = acc?.type || 'ewallet';
  openSheet(editing ? 'Edit account' : 'New account', `<form id="a-form" autocomplete="off">
    <div class="field"><span>Type</span><div class="chips" id="a-type">${Object.entries(ACCOUNT_TYPES).map(([k, v]) =>
      `<button type="button" class="chip ${k === type ? 'on' : ''}" data-t="${k}">${v.icon} ${v.label}</button>`).join('')}</div></div>
    <div class="add-cat">
      <div class="field"><span>Icon</span>${iconPicker('a-icon', acc?.icon || ACCOUNT_TYPES[type].icon)}</div>
      <label class="field"><span>Name</span><input class="input" id="a-name" maxlength="30" placeholder="e.g. GCash, BPI Savings" value="${esc(acc?.name || '')}" required></label>
    </div>
    <label class="field"><span id="a-open-label"></span>${moneyInput('a-open', acc ? (acc.type === 'credit' ? -acc.opening : acc.opening) : 0, { neg: true })}</label>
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
      const picker = $('#a-icon', sh);
      const oldDefault = ACCOUNT_TYPES[type].icon;
      type = b.dataset.t;
      $$('#a-type .chip', sh).forEach((x) => x.classList.toggle('on', x === b));
      if (picker.dataset.value === oldDefault) setIconValue(picker, ACCOUNT_TYPES[type].icon);
      sync();
    });
    $('#a-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#a-name', sh).value.trim();
      if (!name) return toast('Enter a name');
      let opening = num($('#a-open', sh).value) || 0;
      if (type === 'credit') opening = -Math.abs(opening);
      const data = { name, type, icon: iconValue(sh, 'a-icon'), opening };
      let id = acc?.id;
      if (editing) Object.assign(acc, data, { archived: $('#a-arch', sh).checked });
      else { id = uid(); state.accounts.push({ id, ...data }); state.settings.lastAccountId = id; }
      save(); render();
      if (opts.after) opts.after(); else closeSheet();
      toast(editing ? 'Saved' : 'Account added');
    });
    $('#a-del', sh)?.addEventListener('click', async () => {
      const used = state.transactions.some((t) => t.accountId === acc.id || t.toAccountId === acc.id);
      if (used) {
        if (await dialog({ icon: '🗂️', title: 'This account has history', message: `Deleting <b>${esc(acc.name)}</b> would break past entries. Archive it instead? It disappears from pickers but keeps its history.`, ok: 'Archive it' })) {
          acc.archived = true; save(); closeSheet(); render(); toast('Account archived');
        }
        return;
      }
      if (!await confirmDelete(`Delete ${acc.name}?`, 'This account has no entries, so nothing else changes.')) return;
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
    <div class="btn-row three">
      ${a.type !== 'cash' ? '<button class="btn secondary" data-x="withdraw">🏧 Withdraw</button>' : ''}
      <button class="btn secondary" data-x="transfer">🔁 Transfer</button><button class="btn secondary" data-x="edit">Edit</button></div>
    ${tx.length ? `<h4>Recent</h4><ul class="tx-list">${tx.map((t) => txItem(t, true)).join('')}</ul>
      <button class="btn secondary" data-x="all" style="margin-top:8px">See all activity</button>` : '<div class="empty">No activity yet</div>'}
  `, (sh) => {
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'edit') openAccountForm(a);
      if (x.dataset.x === 'transfer' || x.dataset.x === 'withdraw') { state.settings.lastAccountId = a.id; openTxForm(null, { type: x.dataset.x }); }
      if (x.dataset.x === 'all') { closeSheet(); ui.filter = { q: '', type: 'all', cat: 'all', account: id, month: 'all' }; ui.tab = 'activity'; render(); scrollTo(0, 0); }
    });
  });
}

/* ----- Savings goals ----- */
function openGoalForm(goal) {
  const editing = !!goal;
  const have = new Set(state.goals.map((x) => x.name.toLowerCase()));
  const sugg = GOAL_SUGGESTIONS.filter(([n]) => !have.has(n.toLowerCase()));
  openSheet(editing ? 'Edit savings goal' : 'New savings goal', `<form id="g-form" autocomplete="off">
    ${editing ? '' : `<div class="field"><span>Saving for…</span><div class="chips">${sugg.map(([n, ic]) =>
      `<button type="button" class="chip" data-gs="${esc(n)}" data-ic="${ic}">${ic} ${esc(n)}</button>`).join('')}</div></div>`}
    <div class="add-cat">
      <div class="field"><span>Icon</span>${iconPicker('g-icon', goal?.icon || '🐷')}</div>
      <label class="field"><span>Name</span><input class="input" id="g-name" maxlength="40" placeholder="e.g. Emergency fund" value="${esc(goal?.name || '')}" required></label>
    </div>
    <label class="field"><span>What is it for?</span><input class="input" id="g-purpose" maxlength="80" placeholder="e.g. 6 months of expenses, Japan trip 2027" value="${esc(goal?.purpose || '')}"></label>
    <div class="two">
      <label class="field"><span>Target amount</span>${moneyInput('g-target', goal?.target, { placeholder: 'Optional' })}</label>
      <label class="field"><span>Target date</span><input class="input" id="g-date" type="date" value="${goal?.targetDate || ''}"></label>
    </div>
    <label class="field"><span>${editing ? 'Starting amount (before tracking)' : 'Put money in now (optional)'}</span>${moneyInput('g-initial', editing ? goal?.initial : 0)}</label>
    ${editing ? '' : `<label class="field"><span>Take it from</span><select class="input" id="g-acc">${accountOptions(lastAccount(), { none: "It's already set aside (not in my accounts)" })}</select></label>
      <div class="hint">Money you put in now leaves that account, so your wallet and Free spend stay accurate.</div>`}
    <button class="btn" type="submit">${editing ? 'Save' : 'Create goal'}</button>
    ${editing ? '<button class="btn danger" type="button" id="g-del">Delete goal</button>' : ''}
  </form>`, (sh) => {
    sh.addEventListener('click', (e) => {
      const s = e.target.closest('[data-gs]'); if (!s) return;
      $('#g-name', sh).value = s.dataset.gs;
      setIconValue($('#g-icon', sh), s.dataset.ic);
      $$('[data-gs]', sh).forEach((x) => x.classList.toggle('on', x === s));
    });
    $('#g-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#g-name', sh).value.trim();
      if (!name) return toast('Enter a name');
      const first = num($('#g-initial', sh).value) || 0;
      const acc = editing ? null : ($('#g-acc', sh).value || null);
      const data = { name, icon: iconValue(sh, 'g-icon'), purpose: $('#g-purpose', sh).value.trim(), target: num($('#g-target', sh).value) || 0,
        targetDate: $('#g-date', sh).value || '', initial: editing ? first : (acc ? 0 : first) };
      if (editing) Object.assign(goal, data);
      else {
        const g = { id: uid(), color: PALETTE[state.goals.length % PALETTE.length], ...data };
        state.goals.push(g);
        // Money put in from an account is a deposit: it leaves that account.
        if (acc && first > 0) {
          state.settings.lastAccountId = acc;
          state.transactions.push({ id: uid(), type: 'save', flow: 'in', amount: round2(first), goalId: g.id, accountId: acc, date: todayISO(), note: '', createdAt: Date.now() });
        }
      }
      save(); closeSheet(); ui.tab = 'wallet'; ui.walletSeg = 'savings'; render(); toast(editing ? 'Saved' : `Goal created ${fx('🐷')}`);
    });
    $('#g-del', sh)?.addEventListener('click', async () => {
      if (!await confirmDelete(`Delete “${goal.name}”?`, 'Its deposits and withdrawals are removed too, so that money goes back to your account balances.')) return;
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
        ${g.target > 0 ? `<div class="small">${saved >= g.target ? `Goal reached! ${fx('🎉')}` : `${fmt(g.target - saved)} to go of ${fmt(g.target)}`}</div>` : ''}
        ${g.targetDate ? `<div class="small muted">Target date: ${esc(shortDate(g.targetDate))}</div>` : ''}</div></div>
    <div class="btn-row" style="margin:14px 0 6px"><button class="btn" data-x="in">+ Add money</button><button class="btn secondary" data-x="out">− Withdraw</button></div>
    <button class="btn secondary" data-x="edit">Edit goal</button>
    ${recSection(state.recurring.filter((r) => r.type === 'savings' && r.goalId === id), 'Save automatically')}
    ${tx.length ? `<h4>History</h4><ul class="tx-list">${tx.map((t) => txItem(t, true)).join('')}</ul>` : ''}
  `, (sh) => {
    bindRecSection(sh, () => openGoalDetail(id), { kind: 'savings', goalId: id });
    sh.addEventListener('click', (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'edit') openGoalForm(g); else openSaveForm(g, x.dataset.x);
    });
  });
}
function openSaveForm(g, flow) {
  const saved = goalSaved(g);
  openSheet(flow === 'in' ? `Add to ${g.name}` : `Withdraw from ${g.name}`, `<form id="s-form">
    ${dateNoteHTML('s')}
    ${calcHTML('s-amount', 0)}
    <label class="field"><span>${flow === 'in' ? 'Take it from' : 'Put it into'}</span>
      <select class="input" id="s-acc">${accountOptions(lastAccount(), { none: "Don't change account balances" })}</select></label>
    <button class="btn" type="submit">${flow === 'in' ? `Save money ${fx('🐷')}` : 'Withdraw'}</button></form>`, (sh) => {
    bindDateNote(sh, 's');
    $('#s-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = calcValue($('#s-amount', sh));
      if (!(amount > 0)) return toast('Enter an amount');
      if (flow === 'out' && amount > saved + 0.001) return toast(`You only have ${fmt(saved)} in this goal`);
      const acc = $('#s-acc', sh).value || null;
      if (acc) state.settings.lastAccountId = acc;
      state.transactions.push({ id: uid(), type: 'save', flow, amount, goalId: g.id, accountId: acc, date: $('#s-date', sh).value || todayISO(),
        note: $('#s-note', sh).value.trim(), createdAt: Date.now() });
      save(); render(); openGoalDetail(g.id);
      toast(flow === 'in' ? `Saved ${fmt(amount)} ${fx('🐷')}` : `Withdrew ${fmt(amount)}`);
    });
  });
}

/* ----- Owed to me & debts: one record per person, with items ----- */
function debtItemFields(item, { withAccount = false, kind = 'owed' } = {}) {
  return `
    <div class="field"><span>What for?</span><div class="chips" id="di-cats">${DEBT_CATS.map(([i, l]) =>
      `<button type="button" class="chip ${item?.label === l ? 'on' : ''}" data-dc="${l}" data-di="${i}">${i} ${l}</button>`).join('')}</div></div>
    <div class="add-cat">
      <div class="field"><span>Icon</span>${iconPicker('di-icon', item?.icon || '📦')}</div>
      <label class="field"><span>Label</span><input class="input" id="di-label" maxlength="40" placeholder="e.g. Concert ticket" value="${esc(item?.label || '')}" required></label>
    </div>
    <div class="two">
      <label class="field"><span>Amount</span>${moneyInput('di-amount', item?.amount)}</label>
      <label class="field"><span>Due date</span><input class="input" id="di-due" type="date" value="${item?.dueDate || ''}"></label>
    </div>
    <label class="field"><span>Date</span><input class="input" id="di-date" type="date" value="${item?.date || todayISO()}"></label>
    ${withAccount ? `<label class="field"><span id="di-acc-label">${kind === 'owed' ? 'Did you lend it from an account?' : 'Did the money go into an account?'}</span>
      <select class="input" id="di-acc">${accountOptions('', { none: "No — don't change account balances" })}</select></label>` : ''}`;
}
function bindDebtItemFields(sh) {
  $('#di-cats', sh).addEventListener('click', (e) => {
    const b = e.target.closest('[data-dc]'); if (!b) return;
    $$('#di-cats .chip', sh).forEach((x) => x.classList.toggle('on', x === b));
    const label = $('#di-label', sh);
    if (!label.value || DEBT_CATS.some(([, l]) => l === label.value)) label.value = b.dataset.dc;
    setIconValue($('#di-icon', sh), b.dataset.di);
  });
}
function readDebtItem(sh) {
  const label = $('#di-label', sh).value.trim();
  const amount = num($('#di-amount', sh).value);
  if (!label) { toast('Add a label, e.g. Concert ticket'); return null; }
  if (!(amount > 0)) { toast('Enter the amount'); return null; }
  return { label, amount, icon: iconValue(sh, 'di-icon'), dueDate: $('#di-due', sh).value || '', date: $('#di-date', sh).value || todayISO() };
}
function addDebtItem(d, item, accountId) {
  const it = { id: uid(), ...item };
  d.items.push(it);
  if (accountId) state.transactions.push({ id: uid(), type: 'debt', debtId: d.id, itemId: it.id, role: 'start', flow: d.kind === 'owed' ? 'out' : 'in',
    amount: it.amount, accountId, date: it.date, note: it.label, createdAt: Date.now() });
}
function openDebtForm(kind = 'owed') {
  let k = kind;
  const names = (kk) => [...new Set(state.debts.filter((d) => d.kind === kk).map((d) => d.person))];
  openSheet('New record', `<form id="d-form" autocomplete="off">
    ${seg([['owed', 'Someone owes me'], ['debt', 'I owe someone']], k, 'd-kind')}
    <label class="field"><span id="d-person-label"></span><input class="input" id="d-person" maxlength="40" list="d-people" required></label>
    <datalist id="d-people"></datalist>
    <div class="hint" id="d-existing"></div>
    ${debtItemFields(null, { withAccount: true, kind: k })}
    <button class="btn" type="submit">Add</button>
  </form>`, (sh) => {
    const sync = () => {
      $('#d-person-label', sh).textContent = k === 'owed' ? 'Who owes you?' : 'Who do you owe?';
      $('#d-person', sh).placeholder = k === 'owed' ? 'e.g. Mika' : 'e.g. Mom, Bank loan';
      $('#d-people', sh).innerHTML = names(k).map((n) => `<option value="${esc(n)}">`).join('');
      $('#di-acc-label', sh).textContent = k === 'owed' ? 'Did you lend it from an account?' : 'Did the money go into an account?';
      const p = $('#d-person', sh).value.trim().toLowerCase();
      const ex = state.debts.find((d) => d.kind === k && d.person.toLowerCase() === p);
      $('#d-existing', sh).textContent = ex ? `This will be added to ${ex.person}'s record (${fmt(debtLeft(ex))} still open).` : '';
    };
    sync();
    bindSeg($('#d-kind', sh), (v) => { k = v; sync(); });
    $('#d-person', sh).addEventListener('input', sync);
    bindDebtItemFields(sh);
    $('#d-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const person = $('#d-person', sh).value.trim();
      if (!person) return toast('Enter a name');
      const item = readDebtItem(sh); if (!item) return;
      let d = state.debts.find((x) => x.kind === k && x.person.toLowerCase() === person.toLowerCase());
      if (!d) { d = { id: uid(), kind: k, person, createdAt: Date.now(), items: [] }; state.debts.push(d); }
      addDebtItem(d, item, $('#di-acc', sh).value);
      save(); ui.tab = 'wallet'; ui.walletSeg = 'debts'; render(); openDebtDetail(d.id); toast('Saved');
    });
  });
}
function openDebtDetail(id) {
  const d = debtById(id); if (!d) return;
  const left = debtLeft(d), paid = debtPaid(d), tot = debtTotal(d);
  const items = debtItems(d);
  const tx = sortTx(state.transactions.filter((t) => t.type === 'debt' && t.debtId === id));
  const owed = d.kind === 'owed';
  openSheet(d.person, `
    <div class="ring-row">${ring(tot ? (paid / tot) * 100 : 0)}
      <div class="ring-stats"><div><span class="muted small">${owed ? 'Still owes you' : 'You still owe'}</span>
        <b style="font-size:26px" class="${owed ? 'income' : 'expense'}">${fmt(left)}</b></div>
        <div class="small">${fmt(paid)} of ${fmt(tot)} paid · ${items.length} item${items.length === 1 ? '' : 's'}</div></div></div>
    <div class="btn-row" style="margin-top:14px">
      ${left > 0 ? `<button class="btn" data-x="pay">${owed ? 'Record payment' : 'Make a payment'}</button>` : '<div class="banner ok" style="margin:0">Settled ✓</div>'}
      <button class="btn secondary" data-x="add">+ Add item</button></div>
    <h4>Items</h4>
    ${items.map((i) => `<div class="debt-item">
      <button class="plain di-main" data-x="edit-item" data-item="${i.id}">
        <span class="ic sm">${esc(i.icon)}</span>
        <span class="meta"><span class="t">${esc(i.label)}${i.left === 0 ? ' <span class="tag ok">Paid ✓</span>' : ''}</span>
          <span class="s">${fmt(i.paid)} of ${fmt(i.amount)} paid${i.dueDate && i.left > 0 ? ` · ${i.dueDate < todayISO() ? 'overdue ' : 'due '}${esc(shortDate(i.dueDate))}` : ''}</span></span>
        <b class="${i.left > 0 ? '' : 'muted'}">${fmt(i.left)}</b></button>
      ${bar(i.amount ? (i.paid / i.amount) * 100 : 0, 'goal-bar')}
      ${i.left > 0 ? `<button class="chip small-chip" data-x="pay-item" data-item="${i.id}">Pay this</button>` : ''}
    </div>`).join('')}
    ${left > 0 || state.recurring.some((r) => r.type === 'debt' && r.debtId === d.id) ? recSection(state.recurring.filter((r) => r.type === 'debt' && r.debtId === d.id), owed ? 'Expect a payment regularly' : 'Pay regularly') : ''}
    ${tx.length ? `<h4>History</h4><ul class="tx-list">${tx.map((t) => txItem(t, true)).join('')}</ul>` : ''}
    <div class="btn-row" style="margin-top:14px"><button class="btn secondary" data-x="rename">Edit name</button><button class="btn danger" data-x="del">Delete ${esc(d.person)}</button></div>
  `, (sh) => {
    bindRecSection(sh, () => openDebtDetail(d.id), { kind: 'debt', debtId: d.id });
    sh.addEventListener('click', async (e) => {
      const x = e.target.closest('[data-x]'); if (!x) return;
      const a = x.dataset.x;
      if (a === 'pay') openPaymentForm(d, null);
      if (a === 'pay-item') openPaymentForm(d, x.dataset.item);
      if (a === 'add') openDebtItemForm(d, null);
      if (a === 'edit-item') openDebtItemForm(d, d.items.find((i) => i.id === x.dataset.item));
      if (a === 'rename') {
        const v = await dialog({ icon: '✏️', title: 'Edit name', ok: 'Save', input: { text: true, value: d.person, placeholder: 'Name' } });
        if (v && v.trim()) { d.person = v.trim(); save(); render(); openDebtDetail(d.id); }
      }
      if (a === 'del') {
        if (!await confirmDelete(`Delete ${d.person}?`, `All ${items.length} item${items.length === 1 ? '' : 's'} and payments for ${esc(d.person)} are removed from your history.`)) return;
        state.transactions = state.transactions.filter((t) => !(t.type === 'debt' && t.debtId === d.id));
        state.recurring.forEach((r) => { if (r.type === 'debt' && r.debtId === d.id) r.active = false; });
        state.debts = state.debts.filter((x2) => x2.id !== d.id);
        save(); closeSheet(); render(); toast('Deleted');
      }
    });
  });
}
function openDebtItemForm(d, item) {
  const editing = !!item;
  openSheet(editing ? `Edit item · ${d.person}` : `Add item · ${d.person}`, `<form id="di-form" autocomplete="off">
    ${debtItemFields(item, { withAccount: !editing, kind: d.kind })}
    <button class="btn" type="submit">${editing ? 'Save' : 'Add item'}</button>
    ${editing ? '<button class="btn danger" type="button" id="di-del">Delete item</button>' : ''}
  </form>`, (sh) => {
    bindDebtItemFields(sh);
    $('#di-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const data = readDebtItem(sh); if (!data) return;
      if (editing) Object.assign(item, data); else addDebtItem(d, data, $('#di-acc', sh).value);
      save(); render(); openDebtDetail(d.id); toast('Saved');
    });
    $('#di-del', sh)?.addEventListener('click', async () => {
      if (!await confirmDelete(`Delete “${item.label}”?`, 'Payments made specifically for this item will count toward the total instead.')) return;
      d.items = d.items.filter((i) => i.id !== item.id);
      state.transactions = state.transactions.filter((t) => !(t.type === 'debt' && t.debtId === d.id && t.itemId === item.id && t.role === 'start'));
      state.transactions.forEach((t) => { if (t.debtId === d.id && t.itemId === item.id) delete t.itemId; });
      save(); render(); openDebtDetail(d.id); toast('Item deleted');
    });
  });
}
function openPaymentForm(d, itemId) {
  const owed = d.kind === 'owed';
  let target = itemId || '';
  const items = debtItems(d).filter((i) => i.left > 0);
  const leftFor = (t) => (t ? items.find((i) => i.id === t)?.left || 0 : debtLeft(d));
  openSheet(owed ? `${d.person} paid you` : `Pay ${d.person}`, `<form id="p-form">
    ${dateNoteHTML('p')}
    <div class="field"><span>Apply payment to</span><div class="chips" id="p-target">
      <button type="button" class="chip ${!target ? 'on' : ''}" data-t="">Total · ${fmt(debtLeft(d))}</button>
      ${items.map((i) => `<button type="button" class="chip ${target === i.id ? 'on' : ''}" data-t="${i.id}">${esc(i.icon)} ${esc(i.label)} · ${fmt(i.left)}</button>`).join('')}
    </div></div>
    <div class="hint" id="p-hint"></div>
    ${calcHTML('p-amount', leftFor(target))}
    <div class="chips" style="margin:-4px 0 14px" id="p-quick"></div>
    <label class="field"><span>${owed ? 'Received in' : 'Paid from'}</span>
      <select class="input" id="p-acc">${accountOptions(lastAccount(), { none: "Don't change account balances" })}</select></label>
    <button class="btn" type="submit">Save payment</button></form>`, (sh) => {
    bindDateNote(sh, 'p');
    const calc = $('#p-amount', sh);
    const sync = () => {
      const l = leftFor(target);
      $('#p-hint', sh).textContent = target ? 'Only this item is reduced.' : 'Paid toward the total — the oldest items are cleared first.';
      $('#p-quick', sh).innerHTML = [['Full', l], ['Half', l / 2], ['500', 500], ['1,000', 1000]].filter(([, v]) => v > 0 && v <= l + 0.001)
        .map(([lab, v]) => `<button type="button" class="chip small-chip" data-q="${round2(v)}">${lab === 'Full' || lab === 'Half' ? `${lab} · ${fmt(v)}` : fmt(v)}</button>`).join('');
    };
    sync();
    $('#p-target', sh).addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      target = b.dataset.t;
      $$('#p-target .chip', sh).forEach((x) => x.classList.toggle('on', x === b));
      calcSet(calc, leftFor(target)); sync();
    });
    $('#p-quick', sh).addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) calcSet(calc, Number(b.dataset.q)); });
    $('#p-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const amount = calcValue(calc);
      if (!(amount > 0)) return toast('Enter an amount');
      const max = leftFor(target);
      if (amount > max + 0.004) return toast(`That’s more than the ${fmt(max)} left`);
      const acc = $('#p-acc', sh).value || null;
      state.transactions.push({ id: uid(), type: 'debt', debtId: d.id, itemId: target || undefined, role: 'payment', flow: owed ? 'in' : 'out', amount,
        accountId: acc, date: $('#p-date', sh).value || todayISO(), note: $('#p-note', sh).value.trim(), createdAt: Date.now() });
      save(); render(); openDebtDetail(d.id);
      toast(debtLeft(d) === 0 ? `All settled! ${fx('🎉')}` : `Payment saved · ${fmt(debtLeft(d))} left`);
    });
  });
}

/* ----- Recurring payments & subscriptions ----- */
function openRecForm(rec, opts = {}) {
  const editing = !!rec;
  const r = rec ? { ...rec } : { name: '', type: 'expense', amount: 0, catId: null, accountId: lastAccount(), goalId: state.goals[0]?.id,
    debtId: state.debts[0]?.id, freq: 'monthly', nextDue: todayISO(), auto: true, active: true, icon: '' };
  // Bills & subscriptions choose between the two; income, savings and debt repeats come from their own pages (opts.kind).
  let kind = editing ? recKind(rec) : (opts.kind || 'sub');
  if (!editing && opts.kind && opts.kind !== 'sub') r.type = opts.kind;
  if (opts.goalId) r.goalId = opts.goalId;
  if (opts.debtId) r.debtId = opts.debtId;
  const billKind = kind === 'sub' || kind === 'expense';
  const TITLES = { sub: 'subscription', expense: 'bill', income: 'repeating income', savings: 'repeating deposit', debt: 'repeating payment' };
  const debtOpts = () => state.debts.filter((d) => debtLeft(d) > 0 || d.id === r.debtId)
    .map((d) => `<option value="${d.id}" ${d.id === r.debtId ? 'selected' : ''}>${d.kind === 'owed' ? '💌' : '🧾'} ${esc(d.person)}</option>`).join('');
  const hasAcc = activeAccounts().length > 0;
  openSheet(editing ? `Edit ${esc(r.name)}` : billKind ? 'New bill or subscription' : `New ${TITLES[kind]}`, `<form id="r-form" autocomplete="off">
    ${billKind ? seg(REC_KINDS.slice(0, 2), kind, 'r-type') : ''}
    ${editing ? '' : `<div class="field" id="r-presets-wrap"><span>Popular</span><div class="chips" id="r-presets">${SUB_PRESETS.map(([n, i]) =>
      `<button type="button" class="chip" data-pn="${esc(n)}" data-pi="${i}">${i} ${esc(n)}</button>`).join('')}</div></div>`}
    <div class="add-cat">
      <div class="field"><span>Icon</span>${iconPicker('r-icon', r.icon || recIcon(r))}</div>
      <label class="field"><span>Name</span><input class="input" id="r-name" maxlength="40" placeholder="e.g. Netflix, Rent, Salary" value="${esc(r.name)}" required></label>
    </div>
    <label class="field"><span id="r-amt-label">Amount</span>${moneyInput('r-amount', r.amount)}</label>
    <label class="field" id="r-cat-wrap"><span>Category</span><select class="input" id="r-cat"></select></label>
    <label class="field" id="r-goal-wrap"><span>Savings goal</span><select class="input" id="r-goal">${state.goals.map((g) => `<option value="${g.id}" ${g.id === r.goalId ? 'selected' : ''}>${esc(g.icon)} ${esc(g.name)}</option>`).join('')}</select></label>
    <label class="field" id="r-debt-wrap"><span>Which person?</span><select class="input" id="r-debt">${debtOpts()}</select></label>
    ${hasAcc ? `<label class="field"><span id="r-acc-label">Account</span><select class="input" id="r-acc">${accountOptions(accById(r.accountId) ? r.accountId : lastAccount())}</select></label>`
      : '<div class="hint">Add an account in Wallet so Trackie can take each payment out of it.</div>'}
    <div class="two">
      <label class="field"><span id="r-freq-label">Repeats</span><select class="input" id="r-freq">${Object.entries(FREQS).map(([k, v]) => `<option value="${k}" ${k === r.freq ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="field"><span id="r-next-label">Next due</span><input class="input" id="r-next" type="date" value="${r.nextDue}" required></label>
    </div>
    ${sw('r-auto', 'Log automatically', 'Adds the entry on its due date. Otherwise tap “Paid” on Home.', r.auto)}
    ${editing ? sw('r-active', 'Active', 'Turn off to pause it', r.active) : ''}
    <button class="btn" type="submit" style="margin-top:14px">${editing ? 'Save' : 'Add'}</button>
    ${editing ? `<div class="btn-row" style="margin-top:10px"><button class="btn secondary" type="button" id="r-skip">Skip next</button>
      <button class="btn danger" type="button" id="r-del">Delete</button></div>` : ''}
  </form>`, (sh) => {
    // Subscriptions and bills always go to the built-in Subscriptions or Bills category; only income picks one.
    const sync = () => {
      const t = r.type, isSub = kind === 'sub';
      $('#r-cat-wrap', sh).hidden = t !== 'income'; // subscriptions and bills go to their own built-in category
      $('#r-goal-wrap', sh).hidden = t !== 'savings';
      $('#r-debt-wrap', sh).hidden = t !== 'debt';
      if ($('#r-presets-wrap', sh)) $('#r-presets-wrap', sh).hidden = !isSub;
      if (t === 'income') {
        if (!catById(r.catId) || catById(r.catId).type !== t) r.catId = groupsOf(t)[0]?.id;
        $('#r-cat', sh).innerHTML = catOptions(t, r.catId, true);
      }
      const owedDebt = t === 'debt' && debtById($('#r-debt', sh).value)?.kind === 'owed';
      if ($('#r-acc-label', sh)) $('#r-acc-label', sh).textContent = t === 'income' || owedDebt ? 'Received in' : t === 'savings' ? 'Taken from' : 'Paid from';
      $('#r-amt-label', sh).textContent = isSub ? 'Price' : 'Amount';
      $('#r-freq-label', sh).textContent = isSub ? 'Billing cycle' : 'Repeats';
      $('#r-next-label', sh).textContent = isSub ? 'Next billing' : t === 'income' ? 'Next payday' : 'Next due';
    };
    sync();
    if ($('#r-type', sh)) bindSeg($('#r-type', sh), (v) => {
      if (v === 'savings' && !state.goals.length) toast('Create a savings goal first (Wallet → Savings)');
      if (v === 'debt' && !state.debts.length) toast('Add someone first (Wallet → Owed & Debts)');
      kind = v; r.type = v === 'sub' ? 'expense' : v; sync();
    });
    $('#r-presets', sh)?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pn]'); if (!b) return;
      $('#r-name', sh).value = b.dataset.pn;
      setIconValue($('#r-icon', sh), b.dataset.pi);
      $$('#r-presets .chip', sh).forEach((x) => x.classList.toggle('on', x === b));
      $('#r-amount', sh).focus();
    });
    $('#r-cat', sh).addEventListener('change', (e) => { r.catId = e.target.value; });
    $('#r-debt', sh).addEventListener('change', sync);
    $('#r-form', sh).addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = $('#r-name', sh).value.trim(), amount = num($('#r-amount', sh).value), nextDue = $('#r-next', sh).value;
      if (!name) return toast('Enter a name');
      if (!(amount > 0)) return toast('Enter an amount');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDue)) return toast('Pick the next due date');
      if (!hasAcc) return toast('Add an account in Wallet first');
      const data = { name, amount, type: r.type, isSub: kind === 'sub', icon: iconValue(sh, 'r-icon'), freq: $('#r-freq', sh).value, nextDue, day: Number(nextDue.slice(8, 10)),
        accountId: $('#r-acc', sh).value, auto: $('#r-auto', sh).checked, active: editing ? $('#r-active', sh).checked : true,
        catId: r.type === 'expense' ? (kind === 'sub' ? SUBS : BILLS) : r.type === 'income' ? $('#r-cat', sh).value : null,
        goalId: r.type === 'savings' ? $('#r-goal', sh).value : null,
        debtId: r.type === 'debt' ? $('#r-debt', sh).value : null };
      if (r.type === 'savings' && !goalById(data.goalId)) return toast('Create a savings goal first');
      if (r.type === 'debt' && !debtById(data.debtId)) return toast('Add someone first');
      // A date in the past: ask before logging anything, instead of quietly adding entries.
      let n = 0;
      const due = data.active ? occurrences(data, data.nextDue, todayISO()) : [];
      if (due.length) {
        const acc = accById(data.accountId);
        const when = due.length === 1 ? (due[0] === todayISO() ? 'today' : `on ${shortDate(due[0])}`) : `${due.length} times since ${shortDate(due[0])}`;
        const paid = await dialog({ icon: recIcon(data), title: `${name} was due ${when}`,
          message: `Did you already ${data.type === 'income' ? 'get' : 'pay'} it? If yes, Trackie logs ${due.length === 1 ? 'it' : 'them'} and ${data.type === 'income' ? 'adds' : 'takes'} <b>${fmt(amount * due.length)}</b> ${data.type === 'income' ? 'to' : 'from'} ${esc(acc?.name || 'the account')}.`,
          ok: due.length === 1 ? 'Yes, log it' : 'Yes, log them', cancel: 'No, start next time' });
        if (paid === null) return;
        if (paid) { const rid = rec?.id || (data.id = uid()); for (const d of due) state.transactions.push(recTx({ ...data, id: rid }, d)); n = due.length; }
        let next = data.nextDue, guard = 0;
        while (next <= todayISO() && guard++ < 400) next = nextDate(data, next);
        data.nextDue = next;
      }
      if (editing) Object.assign(rec, data); else state.recurring.push({ ...data, id: data.id || uid() });
      state.settings.lastAccountId = data.accountId;
      save(); render(); if (opts.back) opts.back(); else closeSheet();
      toast(n ? `Saved · ${n} payment${n === 1 ? '' : 's'} logged` : `Saved · next ${shortDate(data.nextDue)}`);
    });
    $('#r-skip', sh)?.addEventListener('click', () => {
      rec.nextDue = nextDate(rec, rec.nextDue);
      save(); render(); if (opts.back) opts.back(); else closeSheet(); toast(`Skipped · next is ${shortDate(rec.nextDue)}`);
    });
    $('#r-del', sh)?.addEventListener('click', () => deleteRecurring(rec, opts.back));
  });
}
async function deleteRecurring(rec, back = null) {
  if (!await confirmDelete(`Delete ${rec.name}?`, `${rec.isSub ? 'The subscription' : 'It'} stops showing up and won't be logged anymore. Past entries stay in your history.`)) return;
  state.recurring = state.recurring.filter((x) => x.id !== rec.id);
  save(); render(); if (back) back(); else closeSheet(); toast('Deleted');
}

/* Bills & subscriptions: one list for everything that repeats (opened from Budgets or Home). Edits return here. */
const REC_KINDS = [['sub', 'Subscription'], ['expense', 'Bill'], ['income', 'Income'], ['savings', 'Savings'], ['debt', 'Debt']];
const recKind = (r) => (r.isSub ? 'sub' : r.type);
const recKindLabel = (r) => (REC_KINDS.find(([k]) => k === recKind(r)) || [, 'Bill'])[1];
const isBill = (r) => r.isSub || r.type === 'expense';
function recurringLists() {
  const order = (a, b) => (b.active - a.active) || a.nextDue.localeCompare(b.nextDue);
  const all = state.recurring.slice().sort(order);
  const perMonth = (list) => sum(list.filter((r) => r.active), (r) => r.amount * (PER_MONTH[r.freq] || 1));
  const bills = all.filter(isBill);
  return { all, bills, out: perMonth(bills), in: perMonth(all.filter((r) => r.type === 'income')) };
}
// One repeating payment as a list row. attr: 'data-action="edit-rec"' on pages, or a sheet's own data-rm.
function recRow(r, sheet = false) {
  const a = sheet ? 'data-rm="edit"' : 'data-action="edit-rec"';
  return `<li><div class="tx">
      <button type="button" class="ic" style="--c:${esc(catById(r.catId)?.color || '#c084fc')}" ${a} data-id="${r.id}">${esc(recIcon(r))}</button>
      <button type="button" class="meta plain" ${a} data-id="${r.id}"><span class="t">${esc(r.name)} <span class="tag">${recKindLabel(r)}</span></span>
        <span class="s">${!r.active ? 'Paused' : `${esc(FREQS[r.freq])} · next ${esc(shortDate(r.nextDue))}${r.auto ? ' · auto' : ''}`}</span></button>
      <span class="amt ${r.type === 'income' ? 'income' : ''}">${fmt(r.amount)}</span>
      ${sheet ? `<button type="button" class="x-btn" data-rm="del" data-id="${r.id}" aria-label="Delete ${esc(r.name)}">×</button>` : ''}
    </div></li>`;
}
// Bills & subscriptions (from Home) or repeating income (from More). Edits return here.
function openRecManager(which = 'bills') {
  const { bills, all, out, in: inc } = recurringLists();
  const income = which === 'income';
  const list = income ? all.filter((r) => r.type === 'income') : bills;
  const back = () => openRecManager(which);
  openSheet(income ? 'Repeating income' : 'Bills & subscriptions', `
    ${list.length ? `<p class="hint" style="margin-top:-4px">${income ? `<b>${fmt(inc)}</b> a month coming in` : `<b>${fmt(out)}</b> a month (${fmt(out * 12)} a year)`}</p>
      <ul class="tx-list">${list.map((r) => recRow(r, true)).join('')}</ul>`
    : `<div class="empty">${income ? 'Salary or allowance that comes in regularly. It shows up on Home when it is due, so you can log it in one tap.' : 'Netflix, Spotify, rent, internet… They show up on Home before they’re due and count against your budgets.'}</div>`}
    <button type="button" class="btn secondary" style="margin-top:10px" data-rm="add">+ Add ${income ? 'repeating income' : 'a bill or subscription'}</button>`, (sh) => {
    sh.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rm]'); if (!b) return;
      const r = recById(b.dataset.id);
      if (b.dataset.rm === 'edit' && r) openRecForm(r, { back });
      if (b.dataset.rm === 'del' && r) deleteRecurring(r, back);
      if (b.dataset.rm === 'add') openRecForm(null, { back, kind: income ? 'income' : 'sub' });
    });
  });
}
// Repeating savings deposits or debt payments, shown inside a goal's or a person's page.
function recSection(list, addLabel) {
  return `<h4>Repeats</h4>${list.length ? `<ul class="tx-list">${list.map((r) => recRow(r, true)).join('')}</ul>` : ''}
    <button type="button" class="btn secondary" style="margin-top:8px" data-rm="add">🔁 ${addLabel}</button>`;
}
function bindRecSection(sh, back, preset) {
  sh.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    e.stopPropagation();
    const r = recById(b.dataset.id);
    if (b.dataset.rm === 'edit' && r) openRecForm(r, { back });
    if (b.dataset.rm === 'del' && r) deleteRecurring(r, back);
    if (b.dataset.rm === 'add') openRecForm(null, { back, ...preset });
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
/* Category manager (opened from Budgets). Edits return here instead of closing. */
// Income categories (More → Preferences). Spending categories live on Budgets, one per budget.
function openCategoryManager(type = 'income') {
  type = 'income';
  const list = () => groupsOf(type).map((g) => `
    <div class="cat-row"><span class="ic" style="--c:${esc(g.color)}">${esc(g.icon)}</span>
      <button type="button" class="n plain" data-cm="edit" data-id="${g.id}">${esc(g.name)}</button>
      ${type === 'expense' ? `<button type="button" class="chip small-chip" data-cm="sub" data-id="${g.id}">+ Sub</button>` : ''}</div>
    ${childrenOf(g.id).map((c) => `<div class="cat-row sub"><span class="ic sm" style="--c:${esc(c.color)}">${esc(c.icon)}</span>
      <button type="button" class="n plain" data-cm="edit" data-id="${c.id}">${esc(c.name)}</button></div>`).join('')}`).join('');
  const back = () => openCategoryManager(type);
  openSheet('Income categories', `
    <p class="hint" style="margin-top:-4px">Tap a name to rename it, change its icon or delete it.${type === 'expense' ? ' Subcategories become budget brackets.' : ''}</p>
    <div id="cm-list">${list()}</div>
    ${type === 'income' && !groupsOf('income').length ? '<div class="empty small">No income categories yet. Add the kinds of money you receive.</div>' : ''}
    <button type="button" class="btn secondary" style="margin-top:14px" data-cm="add">+ Add ${type} categories</button>`, (sh) => {
    sh.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cm]'); if (!b) return;
      const c = catById(b.dataset.id);
      if (b.dataset.cm === 'edit' && c) openCatForm(c, { back });
      if (b.dataset.cm === 'sub' && c) openCatSuggest({ parentId: c.id, onDone: back });
      if (b.dataset.cm === 'add') openCatSuggest({ type, onDone: back });
    });
  });
}

/* ----- Adding categories: pick from suggestions, or type your own ----- */
function catSuggestions(type, parent) {
  if (parent) {
    const hit = EXPENSE_SUGGESTIONS.find(([n]) => n.toLowerCase() === parent.name.toLowerCase());
    return (hit ? hit[2] : []).map(([n, ic]) => [n, ic]);
  }
  if (type === 'income') return INCOME_SUGGESTIONS.map(([n, ic]) => [n, ic]);
  // Your own categories that were removed (no budget) come first.
  const extra = (state.settings.extraSuggestions || []).filter(([n]) => !EXPENSE_SUGGESTIONS.some(([x]) => x.toLowerCase() === n.toLowerCase()));
  // Subscriptions and Bills are built in (Bills & subscriptions), so they aren't offered.
  return [...extra.map(([n, ic]) => [n, ic]), ...EXPENSE_SUGGESTIONS.map(([n, ic]) => [n, ic])].filter(([n]) => !/^(subscriptions?|bills?(\s*(&|and)\s*utilities)?)$/i.test(n));
}
function guessIcon(name) {
  const n = name.toLowerCase().trim();
  const all = [...EXPENSE_SUGGESTIONS, ...INCOME_SUGGESTIONS].flatMap(([gn, gi, subs]) => [[gn, gi], ...subs]).map(([x, i]) => [x.toLowerCase(), i]);
  const exact = all.find(([x]) => x === n);
  if (exact) return exact[1];
  // Close enough: "Coffee" → Coffee & snacks, "Netflix" stays a tag.
  const near = n.length >= 3 && all.find(([x]) => x.split(/[^a-z]+/).some((w) => w && (w.startsWith(n) || n.startsWith(w) && w.length >= 4)));
  return near ? near[1] : '🏷️';
}
// Creates a category (or a subcategory of parentId) unless one with that name exists; returns its id.
function addCategory(name, icon, type, parentId = null) {
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!name) return null;
  const parent = parentId ? catById(parentId) : null;
  const siblings = parent ? childrenOf(parent.id) : groupsOf(type);
  const dup = siblings.find((c) => c.name.toLowerCase() === name.toLowerCase());
  if (dup) return dup.id;
  const c = parent ? { id: uid(), name, icon: icon || guessIcon(name), color: parent.color, type: parent.type, parentId: parent.id }
    : { id: uid(), name, icon: icon || guessIcon(name), type, parentId: null, color: PALETTE[state.categories.filter((x) => !x.parentId).length % PALETTE.length] };
  state.categories.push(c);
  return c.id;
}
// A spending category is only created together with its budget: ask for a monthly amount first.
// Returns the new category's id, an existing one with that name, or null if cancelled.
async function createBudgetedCategory(name, icon) {
  name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!name) return null;
  const dup = groupsOf('expense').find((c) => c.name.toLowerCase() === name.toLowerCase());
  if (dup) { if (isRecCat(dup.id)) { toast(`${dup.name} is built in: add them under Bills & subscriptions`); return null; } return dup.id; }
  for (;;) {
    const v = await dialog({ icon: icon || guessIcon(name), title: `Monthly budget for ${name}`,
      message: 'A category is saved once it has a budget. You can change it or add brackets later in Budgets.', ok: 'Create', input: {} });
    if (v === null) return null;
    const value = round2(num(v));
    if (value > 0) {
      const id = addCategory(name, icon, 'expense');
      state.budgets[id] = { period: 'monthly', mode: 'fixed', value, subs: {}, since: periodOf('monthly', todayISO()).start, leftover: 'ask' };
      return id;
    }
    toast('Enter an amount');
  }
}
/* The add panel (it opens above any sheet). multi: tap several suggestions, then "Add".
   single: one tap adds and closes (used inside Quick add). onDone(ids) runs after adding.
   A new spending category (not a subcategory) is one at a time and asks for its budget first. */
function openCatSuggest({ type = 'expense', parentId = null, multi = true, onDone = null } = {}) {
  const parent = parentId ? catById(parentId) : null;
  const t = parent ? parent.type : type;
  const needsBudget = !parent && t === 'expense';
  if (needsBudget) multi = false;
  const have = new Set((parent ? childrenOf(parent.id) : groupsOf(t)).map((c) => c.name.toLowerCase()));
  const sugg = catSuggestions(t, parent).filter(([n]) => !have.has(n.toLowerCase()));
  const title = parent ? `Subcategories for ${parent.name}` : needsBudget ? 'New spending category' : `Add ${t === 'income' ? 'income' : 'spending'} categories`;
  const picked = new Set(); // 's<i>' = a suggestion
  const any = sugg.length;
  const ids = () => [...picked].map((k) => addCategory(sugg[k.slice(1)][0], sugg[k.slice(1)][1], t, parentId));
  openPickerLayer(title, `
    <p class="muted small cs-lead">${any ? (multi ? 'Tap the ones you use' : 'Tap one to add it') : 'No suggestions here'}${any ? ', or type your own.' : '. Type your own.'}${needsBudget ? ' You’ll set its monthly budget next.' : ''}</p>
    <div class="cs-chips">
      ${sugg.length ? `<div class="chips">${sugg.map(([n, ic], i) => `<button type="button" class="chip" data-k="s${i}">${ic} ${esc(n)}</button>`).join('')}</div>` : ''}
    </div>
    <div class="cs-own"><input class="input" id="cs-name" maxlength="30" autocomplete="off" autocapitalize="words" placeholder="${parent ? 'Your own, e.g. Snacks' : t === 'income' ? 'Your own, e.g. Tips' : 'Your own, e.g. Hobbies'}">
      <button type="button" class="btn small-btn" id="cs-own">${needsBudget ? 'Next' : 'Add'}</button></div>
    ${multi && any ? '<div class="pk-foot"><button type="button" class="btn" id="cs-done" disabled>Add selected</button></div>' : ''}`, (pk, close) => {
    const finish = (list) => { save(); close(); render(); if (onDone) onDone(list); };
    // Spending category: ask for its budget; nothing is created if that's cancelled.
    const withBudget = async (name, icon) => {
      const id = await createBudgetedCategory(name, icon);
      if (!id) return;
      toast(`${catById(id).name} added ${fx('✨')}`);
      finish([id]);
    };
    const doneBtn = $('#cs-done', pk);
    pk.addEventListener('click', (e) => {
      const chip = e.target.closest('.cs-chips [data-k]');
      if (chip) {
        const k = chip.dataset.k;
        if (needsBudget) return withBudget(...sugg[k.slice(1)]);
        if (!multi) { picked.add(k); const list = ids(); toast(`${catById(list[0])?.name} added`); return finish(list); }
        if (picked.has(k)) picked.delete(k); else picked.add(k);
        chip.classList.toggle('on', picked.has(k));
        doneBtn.disabled = !picked.size;
        doneBtn.textContent = picked.size ? `Add ${picked.size} ${parent ? 'subcategor' + (picked.size === 1 ? 'y' : 'ies') : 'categor' + (picked.size === 1 ? 'y' : 'ies')}` : 'Add selected';
        return;
      }
      if (e.target.closest('#cs-done')) {
        const list = ids();
        toast(`${list.length} ${list.length === 1 ? 'category' : 'categories'} ready ${fx('✨')}`);
        return finish(list);
      }
      if (e.target.closest('#cs-own')) addOwn();
    });
    const addOwn = () => {
      const name = $('#cs-name', pk).value.trim();
      if (!name) return toast('Type a name first');
      if (needsBudget) return withBudget(name, null);
      const id = addCategory(name, null, t, parentId);
      const list = [id, ...ids().filter((x) => x !== id)];
      toast(list.length > 1 ? `${list.length} added ${fx('✨')}` : `${catById(id).name} added`);
      finish(list);
    };
    $('#cs-name', pk).addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addOwn(); } });
  }, 'cs-pk');
}
function openCatForm(cat, opts = {}) {
  const editing = !!cat;
  const parent = editing ? (cat.parentId ? catById(cat.parentId) : null) : (opts.parentId ? catById(opts.parentId) : null);
  let type = cat?.type || opts.type || 'expense';
  const done = (msg) => { save(); render(); if (opts.back) opts.back(); else closeSheet(); toast(msg); };
  openSheet(editing ? 'Edit category' : parent ? `New ${parent.name} subcategory` : 'New category', `<form id="c-form" autocomplete="off">
    ${editing || parent ? '' : seg([['expense', 'Expense'], ['income', 'Income']], type, 'c-type')}
    <div class="add-cat">
      <div class="field"><span>Icon</span>${iconPicker('c-icon', cat?.icon || '🏷️')}</div>
      <label class="field"><span>Name</span><input class="input" id="c-name" maxlength="30" placeholder="e.g. Pets" value="${esc(cat?.name || '')}" required></label>
    </div>
    <button class="btn" type="submit">${editing ? 'Save' : 'Add'}</button>
    ${editing && !cat.builtIn ? '<button class="btn danger" type="button" id="c-del">Delete</button>' : ''}
    ${editing && cat.id === FREE ? '<div class="hint">Free spend is built in: it holds the money you haven\'t budgeted, for anything you like.</div>' : ''}
  </form>`, (sh) => {
    if (!editing && !parent) bindSeg($('#c-type', sh), (v) => { type = v; });
    $('#c-form', sh).addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#c-name', sh).value.trim(), icon = iconValue(sh, 'c-icon');
      if (!name) return toast('Enter a name');
      if (editing) Object.assign(cat, { name, icon });
      else if (parent) state.categories.push({ id: uid(), name, icon, color: parent.color, type: parent.type, parentId: parent.id });
      else state.categories.push({ id: uid(), name, icon, type, parentId: null, color: PALETTE[state.categories.filter((c) => !c.parentId).length % PALETTE.length] });
      done('Saved');
    });
    $('#c-del', sh)?.addEventListener('click', () => deleteCategory(cat, done));
  });
}
// Asks for a new name; returns true when it changed.
async function renameCategory(c) {
  const v = await dialog({ icon: c.icon, title: `Rename ${c.name}`, ok: 'Save', input: { text: true, value: c.name, maxlength: 30 } });
  if (v === null) return false;
  const name = String(v).replace(/\s+/g, ' ').trim().slice(0, 30);
  if (!name || name === c.name) return false;
  const siblings = c.parentId ? childrenOf(c.parentId) : groupsOf(c.type);
  if (siblings.some((x) => x.id !== c.id && x.name.toLowerCase() === name.toLowerCase())) { toast('That name is already used'); return false; }
  if (c.icon === '🏷️') c.icon = guessIcon(name);
  c.name = name;
  toast('Renamed');
  return true;
}
// Press-and-hold → Subcategories: rename, change icon, remove, or add more.
function openSubManager(gid) {
  const g = catById(gid); if (!g) return;
  const back = () => openSubManager(gid);
  const subs = childrenOf(gid);
  openSheet(`${g.icon} ${g.name} · subcategories`, `
    <p class="hint" style="margin-top:-4px">Tap one to rename it or change its icon. Removing one moves its entries to ${esc(g.name)}.</p>
    ${subs.length ? subs.map((s) => `<div class="cat-row"><span class="ic sm" style="--c:${esc(s.color)}">${esc(s.icon)}</span>
      <button type="button" class="n plain" data-sm-edit="${s.id}">${esc(s.name)}</button>
      <button type="button" class="sub-x" data-sm-del="${s.id}" aria-label="Remove ${esc(s.name)}">✕</button></div>`).join('')
    : '<div class="empty small">No subcategories yet.</div>'}
    <button type="button" class="btn secondary" style="margin-top:14px" data-sm-add>+ Add subcategories</button>`, (sh) => {
    sh.addEventListener('click', (e) => {
      const ed = e.target.closest('[data-sm-edit]'), del = e.target.closest('[data-sm-del]');
      if (e.target.closest('[data-sm-add]')) return openCatSuggest({ parentId: gid, onDone: back });
      const s = catById(ed?.dataset.smEdit || del?.dataset.smDel); if (!s) return;
      if (ed) openCatForm(s, { back });
      if (del) deleteCategory(s, (msg) => { save(); render(); back(); toast(msg); });
    });
  });
}
async function deleteCategory(c, done = null) {
  if (c.id === FREE) return toast('Free spend is built in, so it stays. You can rename it.');
  if (c.builtIn) return toast(`${c.name} is built in for Bills & subscriptions, so it stays.`);
  let target;
  if (c.parentId) target = catById(c.parentId);
  else if (c.type === 'expense') target = catById(FREE); // its spending becomes Free spend
  else {
    const others = groupsOf(c.type).filter((g) => g.id !== c.id);
    if (!others.length) return toast(`You need at least one ${c.type} category`);
    target = others.find((g) => /^other/i.test(g.name)) || others[0];
  }
  const ids = new Set([c.id, ...childrenOf(c.id).map((s) => s.id)]);
  const used = state.transactions.filter((t) => ids.has(t.catId)).length;
  const msg = `${c.parentId ? '' : 'Its subcategories are removed too. '}${used ? `${used} entr${used === 1 ? 'y' : 'ies'} will move to <b>${esc(target.icon)} ${esc(target.name)}</b>.` : 'No entries use it.'}`;
  if (!await confirmDelete(`Delete ${c.icon} ${c.name}?`, msg)) return;
  state.transactions.forEach((t) => { if (ids.has(t.catId)) t.catId = target.id; });
  state.recurring.forEach((r) => { if (ids.has(r.catId)) r.catId = target.id; });
  for (const id of ids) delete state.budgets[id];
  for (const b of Object.values(state.budgets)) for (const id of ids) delete b.subs[id];
  state.categories = state.categories.filter((x) => !ids.has(x.id));
  if (ids.has(ui.filter.cat)) ui.filter.cat = 'all';
  if (done) return done('Category deleted');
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
  shareOrDownload(`trackie-backup-${todayISO()}.json`, JSON.stringify({ app: 'budget-tracker', exportedAt: new Date().toISOString(), ...state }, null, 2), 'application/json');
}
function exportCSV() {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Date', 'Type', 'Category', 'Subcategory', 'Account', 'Amount', 'Currency', 'Details', 'Note']];
  for (const t of sortTx(state.transactions)) {
    const v = txView(t), c = catById(t.catId), parent = c?.parentId ? catById(c.parentId) : null;
    rows.push([t.date, t.kind === 'withdraw' ? 'withdrawal' : t.type, parent ? parent.name : c?.name || '', parent ? c.name : '', accById(t.accountId)?.name || '',
      v.amount, state.settings.currency, t.type === 'save' || t.type === 'debt' || t.type === 'transfer' ? `${v.title} — ${v.sub[0] || ''}` : '', t.note || '']);
  }
  shareOrDownload(`trackie-${todayISO()}.csv`, '﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n'), 'text/csv');
}
function importJSON(file) {
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.transactions) || !Array.isArray(data.categories)) throw new Error('bad');
      const next = normalize(data);
      if (!await dialog({ icon: '📥', title: 'Restore this backup?', message: `It has <b>${next.transactions.length}</b> entries. This <b>replaces</b> everything currently in the app.`, ok: 'Restore', danger: true })) return;
      next.settings.onboarded = true;
      state = next; fmtCache = null;
      save(); applyTheme(); render(); toast('Backup restored');
    } catch { toast('That file is not a valid Trackie backup'); }
  };
  reader.readAsText(file);
}

/* ----- Onboarding ----- */
function setName(v) {
  const n = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (n) state.settings.name = n; else delete state.settings.name;
}
async function askName() {
  const v = await dialog({ icon: '👋', title: 'What should Trackie call you?', ok: 'Save',
    message: "Leave it empty and Trackie calls you <b>Angel</b> in the Angel theme and <b>Renz</b> in Orenz.",
    input: { text: true, placeholder: defaultName(), value: state.settings.name || '', maxlength: 24 } });
  if (v === null) return;
  setName(v); save(); render();
  toast(state.settings.name ? `Hi, ${state.settings.name}!` : `Trackie will call you ${defaultName()}`);
}
function onboarding() {
  openSheet('Welcome to Trackie', `
    <p style="margin:-6px 0 4px;font-weight:800;color:var(--primary)">Your money, you Trackie.</p>
    <p class="muted" style="margin-top:0">Log spending in seconds, plan budgets, grow savings and keep track of who owes who.
      Everything stays on this phone and works offline.</p>
    <div class="field"><span>Pick your theme</span>${skinPicker(state.settings.skin, 'onb-skin')}</div>
    <label class="field"><span>What should Trackie call you?</span>
      <input class="input" id="o-name" type="text" autocomplete="given-name" autocapitalize="words" maxlength="24" placeholder="${defaultName()}" value="${esc(state.settings.name || '')}">
      <small class="muted" id="o-name-hint">Optional. Leave it empty and Trackie calls you ${defaultName()}.</small></label>
    <label class="field"><span>Which currency do you use?</span><select class="input" id="o-currency">${currencyOptions(state.settings.currency)}</select></label>
    <div class="hint">Next: add your accounts (GCash, bank, cash…) in <b>Wallet</b>, then make your own categories and budgets in <b>Budgets</b>. Trackie starts with just 🎈 Free spend.</div>
    <button class="btn" id="o-go">Let's go</button>`, (sh) => {
    sh.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action="onb-skin"]'); if (!b) return;
      state.settings.skin = b.dataset.skin; applyTheme();
      $$('.skin-card', sh).forEach((x) => x.classList.toggle('on', x === b));
      $('#o-name', sh).placeholder = defaultName();
      $('#o-name-hint', sh).textContent = `Optional. Leave it empty and Trackie calls you ${defaultName()}.`;
    });
    $('#o-go', sh).addEventListener('click', () => {
      state.settings.currency = $('#o-currency', sh).value;
      setName($('#o-name', sh).value);
      state.settings.onboarded = true;
      fmtCache = null; save(); closeSheet(); render();
    });
  });
}

/* ===================== EVENTS ===================== */
document.addEventListener('click', (e) => {
  const tabBtn = e.target.closest('.tabbar button');
  if (tabBtn) { ui.tab = tabBtn.dataset.tab; render(); scrollTo(0, 0); return; }
  if (e.target.closest('#dialog-root')) return;
  if (e.target.closest('#sheet-root')) {
    const ck = e.target.closest('.ck');
    if (ck) { calcPress(ck.closest('.calc'), ck.dataset.k); return; }
    const ipc = e.target.closest('.ip-current');
    if (ipc) { openIconLayer(ipc.closest('.icon-pick')); return; }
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
    case 'quick': openTxForm(null, { type: el.dataset.type }); break;
    case 'edit-tx': { const t = state.transactions.find((x) => x.id === id); if (t) openTxForm(t); break; }
    case 'go-tab': ui.tab = el.dataset.tab; render(); scrollTo(0, 0); break;
    case 'go-wallet': ui.tab = 'wallet'; ui.walletSeg = el.dataset.seg; render(); scrollTo(0, 0); break;
    case 'budget-detail': openBudgetDetail(id); break;
    case 'edit-budget': openBudgetForm(id); break;
    case 'move-left': openMoveForm(id, el.dataset.period, state.goals.length ? 'savings' : 'free'); break;
    case 'left-rollover': quickLeftover(id, el.dataset.period, 'rollover'); break;
    case 'left-free': quickLeftover(id, el.dataset.period, 'free'); break;
    case 'free-detail': openFreeDetail(); break;
    case 'review': openReview(); break;
    case 'income-basis': askExpectedIncome().then((ok) => { if (ok) { render(); toast('Saved'); } }); break;
    case 'add-account': openAccountForm(null); break;
    case 'account-detail': openAccountDetail(id); break;
    case 'add-goal': openGoalForm(null); break;
    case 'goal-detail': openGoalDetail(id); break;
    case 'add-debt': openDebtForm(el.dataset.kind); break;
    case 'debt-detail': openDebtDetail(id); break;
    case 'add-rec': openRecForm(null); break;
    case 'add-sub-rec': openRecForm(null, { sub: true }); break;
    case 'edit-rec': { const r = recById(id); if (r) openRecForm(r); break; }
    case 'del-rec': { const r = recById(id); if (r) deleteRecurring(r); break; }
    case 'rec-pay': payRecurring(id); break;
    case 'add-cat': if ((el.dataset.type || 'expense') === 'expense') addBudgetCategories(); else openCatSuggest({ type: 'income' }); break;
    case 'manage-cats': openCategoryManager('income'); break;
    case 'income-cats': openCategoryManager('income'); break;
    case 'income-rec': openRecManager('income'); break;
    case 'add-budget-cat': addBudgetCategories(); break;
    case 'manage-rec': openRecManager(); break;
    case 'add-sub': openCatSuggest({ parentId: id }); break;
    case 'edit-cat': { const c = catById(id); if (c) openCatForm(c); break; }
    case 'set-palette': {
      state.settings.palettes = { ...(state.settings.palettes || {}), [skin()]: el.dataset.id };
      save(); applyTheme(); render(); toast(`${palette().name} colors on`); break;
    }
    case 'set-app-icon': setAppIcon(el.dataset.icon); break;
    case 'icon-follow': delete state.settings.appIcon; save(); applyAppIcon(); render(); toast('The app icon matches your theme again'); break;
    case 'set-skin': state.settings.skin = el.dataset.skin; save(); applyTheme(); render(); toast(el.dataset.skin === 'orenz' ? `Orenz theme on. Welcome, ${userName()}.` : 'Angel theme on 🌸'); break;
    case 'set-name': askName(); break;
    case 'force-update': forceUpdate(); break;
    case 'export-json': exportJSON(); break;
    case 'export-csv': exportCSV(); break;
    case 'import': $('#import-file').click(); break;
    case 'reset':
      confirmDelete('Delete all data?', 'Every entry, account, budget, goal, person and subscription in this app is erased. This <b>cannot be undone</b> — export a backup first if you might need it.', 'Delete everything')
        .then((ok) => {
          if (!ok) return;
          const { currency, theme, weekStart, skin: sk, name } = state.settings;
          state = defaultState();
          Object.assign(state.settings, { currency, theme, weekStart, skin: sk, name, onboarded: true });
          save(); render(); toast('All data deleted');
        });
      break;
  }
});
document.addEventListener('change', (e) => {
  const id = e.target.id;
  if (id === 's-currency') { state.settings.currency = e.target.value; fmtCache = null; save(); render(); toast('Currency updated'); }
  if (id === 's-theme') { state.settings.theme = e.target.value; save(); applyTheme(); render(); }
  if (id === 's-week') { state.settings.weekStart = Number(e.target.value); save(); render(); toast('Saved'); }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (dialogCancel) dialogCancel(); else closeSheet(); return; }
  if (!sheetOpen || dialogCancel) return;
  const a = document.activeElement;
  if (a && ['INPUT', 'TEXTAREA', 'SELECT'].includes(a.tagName)) return;
  const calc = $('#sheet-root .calc');
  if (!calc) return;
  const map = { '+': '+', '-': '−', '*': '×', x: '×', '/': '÷', Backspace: 'back', Delete: 'clear', '=': 'eq', '.': '.', ',': '.' };
  if (e.key === 'Enter') {
    const f = calc.closest('form');
    if (/[+−×÷]/.test(calc.dataset.expr || '')) { e.preventDefault(); calcPress(calc, 'eq'); }
    else if (f) { e.preventDefault(); f.requestSubmit(); }
    return;
  }
  const k = /^[0-9]$/.test(e.key) ? e.key : map[e.key];
  if (!k) return;
  e.preventDefault();
  calcPress(calc, k);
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

/* ----- Splash: intro animation on every launch, then the app slides in. Tap to skip. ----- */
function runSplash() {
  const splash = $('#splash');
  if (!splash) return afterSplash();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let gone = false;
  const hide = () => {
    if (gone) return;
    gone = true;
    splash.classList.add('out');
    document.body.classList.add('app-in');
    setTimeout(() => {
      splash.remove();
      document.body.classList.remove('splashing');
      applyTheme();
      afterSplash();
      setTimeout(() => document.body.classList.remove('app-in'), 700);
    }, reduce ? 0 : 480);
  };
  splash.addEventListener('click', hide);
  setTimeout(hide, reduce ? 500 : 1700);
}

/* ===================== OPEN IN BROWSER + INSTALL =====================
   Links opened inside Messenger, Facebook, Instagram, TikTok… load in that app's built-in browser,
   which can't install Trackie and keeps its own separate storage. There we ask which real browser
   to open in. In a real browser that isn't the installed app, we offer to install. */
const UA = navigator.userAgent || '';
const IS_IOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_ANDROID = /Android/i.test(UA);
const IN_APP_BROWSER = /FBAN|FBAV|FB_IAB|FBIOS|FB4A|Instagram|Messenger|Line\/|KAKAOTALK|MicroMessenger|Twitter|TikTok|musical_ly|Bytedance|Snapchat|LinkedInApp|Pinterest|GSA\/|; wv\)/i.test(UA);
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const INSTALL_SNOOZE_KEY = 'trackie-install-snooze';
let installEvt = null;
let installShown = false;
let splashDone = false;

addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installEvt = e;
  if ($('#install-dlg')) upgradeInstall();
  else if (installShown || Number(localStorage.getItem(INSTALL_SNOOZE_KEY)) > Date.now()) { if (splashDone) nudgeInstall(); }
  else offerInstall();
});
addEventListener('appinstalled', () => {
  installEvt = null;
  if (!state.settings.appIcon) { state.settings.appIcon = appIconKey(); save(); } // the icon is fixed from now on
  if ($('#install-dlg')) { $('#dialog-root').innerHTML = ''; dialogCancel = null; }
  toast('Trackie is installed. Open it from your home screen');
  if (ui.tab === 'more') render();
});

function androidIntent(pkg) {
  const target = location.host + location.pathname + location.search;
  const extra = pkg ? `package=${pkg};S.browser_fallback_url=${encodeURIComponent('https://play.google.com/store/apps/details?id=' + pkg)};` : '';
  return `intent://${target}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;${extra}end`;
}
function browserChoices() {
  const rest = location.host + location.pathname + location.search;
  if (IS_IOS) return [
    ['Safari', 'Recommended on iPhone', 'x-safari-https://' + rest],
    ['Chrome', '', 'googlechromes://' + rest],
  ];
  return [
    ['Chrome', 'Recommended', androidIntent('com.android.chrome')],
    ['Samsung Internet', '', androidIntent('com.sec.android.app.sbrowser')],
    ['Microsoft Edge', '', androidIntent('com.microsoft.emmx')],
    ['Firefox', '', androidIntent('org.mozilla.firefox')],
    ['My default browser', 'Your phone picks or asks', androidIntent('')],
  ];
}
function showBrowserGate() {
  const gate = document.createElement('div');
  gate.id = 'browser-gate';
  gate.innerHTML = `<div class="bg-inner">
    <div class="bg-logo">${logoSVG()}</div>
    <h2>Open Trackie in your browser</h2>
    <p>This link opened inside another app. Its built-in browser can't install Trackie, and anything you log here stays stuck in it. Pick a browser to continue:</p>
    <div class="bg-list">${browserChoices().map(([name, note, href]) =>
      `<a class="bg-opt" href="${esc(href)}"><b>${esc(name)}</b>${note ? `<small>${esc(note)}</small>` : ''}<span aria-hidden="true">›</span></a>`).join('')}</div>
    ${IS_IOS ? '<p class="small">If nothing happens, tap the <b>⋯</b> or compass button in this screen and choose <b>Open in Safari</b>.</p>'
      : '<p class="small">If nothing happens, tap <b>⋮</b> at the top and choose <b>Open in browser</b>.</p>'}
    <button class="btn secondary" id="bg-copy">Copy link</button>
    <button class="bg-stay" id="bg-stay">Continue here anyway</button>
  </div>`;
  document.body.appendChild(gate);
  $('#bg-copy', gate).addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); toast('Link copied. Paste it in your browser'); }
    catch { toast(location.href); }
  });
  $('#bg-stay', gate).addEventListener('click', () => { sessionStorage.setItem('trackie-stay', '1'); gate.remove(); offerInstall(); });
}

function installSteps() {
  if (IS_IOS) return ['Tap the <b>Share</b> button <span class="ib">⬆︎</span> (at the bottom in Safari, top right in Chrome).', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'];
  return ['Tap the browser menu <b>⋮</b> (or <b>≡</b>).', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Tap <b>Install</b>.'];
}
// More → App icon. Not installed yet: just remember it for the install.
// Installed: Android updates the icon by itself; iPhone needs Trackie removed and added again.
async function setAppIcon(key) {
  if (!ICON_KEYS.includes(key)) return;
  const was = appIconKey();
  state.settings.appIcon = key;
  save(); applyAppIcon(); render();
  const info = iconInfo(key);
  if (!isInstalled()) return toast(`${info.name} icon set for when you install Trackie`);
  if (key === was) return;
  const icon = `<span class="dlg-app-ic">${logoSVG(info.colors)}</span>`;
  if (!IS_IOS) {
    return dialog({ icon, title: 'New icon on its way', cancel: '', ok: 'Got it',
      message: 'Your phone swaps the home-screen icon by itself the next time it checks for app changes, usually within a day of opening Trackie. Chrome may ask you to confirm the new icon. If it still hasn\'t changed after a few days, remove Trackie from your home screen and install it again from Chrome. Your data stays.' });
  }
  const link = `${location.origin}${location.pathname}?icon=${key}`;
  const go = dialog({ icon, title: 'Re-add Trackie for the new icon', cancel: 'Not now', ok: 'Export backup',
    message: `iPhone keeps an app's icon until it is added again, and removing Trackie also removes its data. So:
      <ol class="is-steps">
        <li><b>Export a backup</b> first (button below) and save it to Files.</li>
        <li>Press and hold Trackie on your home screen, then <b>Remove App</b>.</li>
        <li>Paste this link in <b>Safari</b>: <button type="button" class="chip" id="ic-copy">Copy link</button></li>
        <li>Tap <b>Share → Add to Home Screen</b>, open the new Trackie and choose <b>Restore from backup</b>.</li>
      </ol>` });
  $('#ic-copy')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(link); toast('Link copied. Paste it in Safari'); } catch { toast(link); }
  });
  if (await go) exportJSON();
}

// The look picker in the install pop-up: sets the theme, its palette and the app icon in one tap.
function pickLook(key) {
  const { sk, id } = iconInfo(key);
  state.settings.skin = sk;
  state.settings.palettes = { ...(state.settings.palettes || {}), [sk]: id };
  state.settings.appIcon = key;
  save(); applyTheme(); render();
  $$('#install-dlg .ic-opt').forEach((b) => { const on = b.dataset.icon === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
}

// The pop-up's bottom part: Chrome's one-tap Install when the browser allows it, else the menu steps.
function installFoot(canPrompt) {
  return `${canPrompt ? '' : `<ol class="is-steps">${installSteps().map((s) => `<li>${s}</li>`).join('')}</ol>`}
    <div class="dlg-btns"><button type="button" class="btn secondary" data-r="0">Not now</button>
      ${canPrompt ? '<button type="button" class="btn" data-r="1">Install</button>' : ''}</div>`;
}
async function runInstallPrompt() {
  const evt = installEvt;
  installEvt = null;
  if (!evt) return;
  evt.prompt();
  const choice = await evt.userChoice.catch(() => ({}));
  if (choice.outcome !== 'accepted') localStorage.setItem(INSTALL_SNOOZE_KEY, String(Date.now() + 864e5));
}
// Chrome said yes after the pop-up was already up (it usually waits ~30 s of use): swap the steps for Install.
function upgradeInstall() {
  const foot = $('#install-dlg .is-foot');
  if (foot && !$('[data-r="1"]', foot)) foot.innerHTML = installFoot(true);
}
// Chrome said yes after the person tapped "Not now": a short nudge with an Install button, at most once a day.
const INSTALL_NUDGE_KEY = 'trackie-install-nudge';
function nudgeInstall() {
  if (isInstalled() || !installEvt || $('#browser-gate')) return;
  if (Number(localStorage.getItem(INSTALL_NUDGE_KEY)) > Date.now()) return;
  if (sheetOpen || dialogCancel) return setTimeout(nudgeInstall, 4000);
  localStorage.setItem(INSTALL_NUDGE_KEY, String(Date.now() + 864e5));
  toast('Trackie can be installed now', runInstallPrompt, 'Install');
}
// A centered pop-up (not a sheet) that appears on its own when Trackie is opened in a browser.
function openInstall() {
  if (isInstalled() || sheetOpen || dialogCancel) return;
  installShown = true;
  const canPrompt = !!installEvt;
  const root = $('#dialog-root');
  root.innerHTML = `<div class="dlg-back"><div class="dlg install-dlg" id="install-dlg" role="alertdialog" aria-modal="true" aria-label="Install Trackie">
    <div class="is-logo">${logoSVG()}</div>
    <h3>Get the Trackie app</h3>
    <p>Trackie works best installed: it opens full screen, works offline, and keeps your data on your phone. First, pick your look. It sets your theme and your home-screen icon.</p>
    <div class="is-looks">${appIconPicker(appIconKey())}</div>
    <div class="is-foot">${installFoot(canPrompt)}</div>
  </div></div>`;
  const done = () => { root.innerHTML = ''; dialogCancel = null; };
  const later = () => { localStorage.setItem(INSTALL_SNOOZE_KEY, String(Date.now() + 864e5)); done(); }; // ask again tomorrow
  dialogCancel = later;
  $('.dlg-back', root).addEventListener('click', async (e) => {
    const look = e.target.closest('[data-icon]');
    if (look) return pickLook(look.dataset.icon);
    const b = e.target.closest('[data-r]');
    if (!b) { if (e.target.classList.contains('dlg-back')) later(); return; }
    if (b.dataset.r === '0') return later();
    done();
    runInstallPrompt();
  });
}
// Called when the splash is gone and whenever the browser says installing is possible.
function offerInstall() {
  if (!splashDone || installShown || isInstalled() || $('#browser-gate')) return;
  if (Number(localStorage.getItem(INSTALL_SNOOZE_KEY)) > Date.now()) return;
  const mobile = IS_IOS || IS_ANDROID;
  if (!installEvt && !mobile) return; // desktop: only when the browser supports installing
  const tryOpen = () => {
    if (installShown || isInstalled()) return;
    if (sheetOpen || dialogCancel || !state.settings.onboarded) return setTimeout(tryOpen, 1500); // wait for onboarding/forms
    openInstall();
  };
  // Give Chrome a moment to report installability (and to tell us it's already installed).
  setTimeout(async () => {
    if (!installEvt && navigator.getInstalledRelatedApps) {
      try { if ((await navigator.getInstalledRelatedApps()).length) return; } catch {}
    }
    tryOpen();
  }, installEvt ? 300 : 3500);
}
function afterSplash() {
  splashDone = true;
  if (IN_APP_BROWSER && !isInstalled() && !sessionStorage.getItem('trackie-stay')) showBrowserGate();
  else offerInstall();
}

/* ===================== START ===================== */
// App icon: a link from the iPhone re-add steps carries the chosen icon (?icon=…).
const qIcon = new URLSearchParams(location.search).get('icon');
if (ICON_KEYS.includes(qIcon) && !isInstalled()) { state.settings.appIcon = qIcon; history.replaceState(null, '', location.pathname); }
// Once installed, the icon stays put. Installs from before icon choices have the original Orenz · Navy icon.
if (isInstalled() && !state.settings.appIcon) state.settings.appIcon = IS_IOS ? themeIconKey() : 'orenz-navy';
applyTheme(); // sets the logo colors before the splash animates
$('#brand-logo').innerHTML = logoSVG();
runSplash();
save(); // persist any data migration right away
const autoLogged = processRecurring();
const autoMoved = autoLeftovers(); // budgets set to roll over / send leftovers to Free spend
render();
if (!state.settings.onboarded) onboarding();
else if (autoMoved.length) toast(autoMoved.length === 1 ? autoMoved[0] : `${autoMoved.length} budget leftovers handled for the new period`);
else if (autoLogged) toast(`${autoLogged} recurring entr${autoLogged === 1 ? 'y' : 'ies'} logged`);

if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
/* ----- Updates -----
   A new version ships a new sw.js. We check for it every time the app is opened or brought back,
   and reload as soon as the new version takes over (unless a form is open). */
let swReg = null;
let lastUpdateCheck = 0;
let reloadPending = false;
function checkForUpdate() {
  if (!swReg || !navigator.onLine || Date.now() - lastUpdateCheck < 30000) return;
  lastUpdateCheck = Date.now();
  swReg.update().catch(() => {});
}
// Remember the version we came from so the restarted app can say "Updated to vX".
const markAutoUpdate = () => localStorage.setItem('budget-tracker-update', JSON.stringify({ from: APP_VERSION, manual: false, at: Date.now() }));
let updating = false; // a manual update is running: it restarts the app itself
function reloadForUpdate() {
  if (updating) return;
  if (sheetOpen || dialogCancel) {
    if (reloadPending) return;
    reloadPending = true;
    return toast('A new version is ready', () => { markAutoUpdate(); location.reload(); }, 'Reload');
  }
  markAutoUpdate();
  location.reload();
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // The very first install also fires controllerchange; only a swap from an older worker means an update.
  let controller = navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    const wasUpdate = !!controller;
    controller = navigator.serviceWorker.controller;
    if (wasUpdate) reloadForUpdate();
  });
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
    .then((reg) => { swReg = reg; checkForUpdate(); })
    .catch((err) => console.warn('Service worker failed:', err)));
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkForUpdate(); });
  addEventListener('online', checkForUpdate);
}

/* ----- Manual "Update app" with visible progress -----
   1. Ask the server which version is live (sw.js, which the offline copy never serves).
   2. Drop the offline copy, download every file fresh and check app.js really is the new version.
   3. Count down, restart, and after the restart say whether it worked.
   Your data (localStorage) is never touched. */
const APP_FILES = ['./', './index.html', './styles.css', './app.js', './sw.js', './manifest.webmanifest'];
const UPDATE_KEY = 'budget-tracker-update';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// One update pop-up that changes its text and progress bar in place, so nothing flickers
// between steps (the pop-in animation only plays when it first opens).
let updClose = 0;
function updateUI({ icon, title, text = '', pct = null, buttons = [] }) {
  const root = $('#dialog-root');
  clearTimeout(updClose);
  let box = $('.dlg.upd', root);
  if (!box) {
    root.innerHTML = `<div class="dlg-back"><div class="dlg upd" role="alertdialog" aria-live="polite">
      <div class="dlg-ic"></div><h3></h3><p></p><div class="bar upd-bar"><i></i></div><div class="dlg-btns"></div></div></div>`;
    box = $('.dlg.upd', root);
  }
  $('.dlg-ic', box).textContent = icon;
  $('h3', box).textContent = title;
  const p = $('p', box); p.innerHTML = text; p.hidden = !text;
  const bar = $('.upd-bar', box); bar.hidden = pct === null;
  if (pct !== null) $('i', bar).style.width = `${pct}%`;
  const btns = $('.dlg-btns', box);
  btns.innerHTML = buttons.map((b, i) => `<button type="button" class="btn ${b.secondary ? 'secondary' : ''}" data-u="${i}">${esc(b.label)}</button>`).join('');
  btns.hidden = !buttons.length;
  return new Promise((resolve) => {
    if (!buttons.length) return resolve(-1);
    $$('[data-u]', btns).forEach((el) => {
      el.onclick = () => {
        // Close unless the next step opens straight away (then it just updates in place).
        updClose = setTimeout(() => { root.innerHTML = ''; }, 0);
        resolve(Number(el.dataset.u));
      };
    });
  });
}
async function latestVersion() {
  const res = await fetch(`./sw.js?fresh=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return ((await res.text()).match(/VERSION = '([^']+)'/) || [])[1] || '';
}
async function forceUpdate() {
  if (!navigator.onLine) return updateUI({ icon: '📶', title: 'You’re offline', text: 'Connect to the internet, then tap <b>Update app</b> again.', buttons: [{ label: 'OK' }] });
  updateUI({ icon: '🔎', title: 'Checking for updates…', text: `You have v${APP_VERSION}.`, pct: 10 });
  let latest = '';
  try { [latest] = await Promise.all([latestVersion(), wait(600)]); } catch {
    return updateUI({ icon: '📶', title: 'Couldn’t reach the server', text: 'Check your connection and try again.', buttons: [{ label: 'OK' }] });
  }
  if (latest && latest !== APP_VERSION) {
    const pick = await updateUI({ icon: '✨', title: `Version ${latest} is available`, text: `You have v${APP_VERSION}. Your data stays safe.`,
      buttons: [{ label: 'Later', secondary: true }, { label: 'Update now' }] });
    if (pick === 1) installUpdate(latest);
  } else {
    const pick = await updateUI({ icon: '✅', title: 'You’re up to date', text: `<b>v${APP_VERSION}</b> is the newest version (checked just now).`,
      buttons: [{ label: 'Reinstall', secondary: true }, { label: 'OK' }] });
    if (pick === 0) installUpdate(APP_VERSION);
  }
}
async function installUpdate(target) {
  const step = (pct, text) => updateUI({ icon: '⬇️', title: `Updating to v${target}…`, text, pct });
  updating = true;
  try {
    step(20, 'Clearing the old offline copy…');
    if ('serviceWorker' in navigator) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k);
    let n = 0, appText = '';
    for (const u of APP_FILES) {
      const res = await fetch(u, { cache: 'reload' });
      if (!res.ok) throw new Error(`${u}: HTTP ${res.status}`);
      if (u === './app.js') appText = await res.text();
      n += 1;
      step(20 + Math.round((n / APP_FILES.length) * 60), `Downloading files… ${n} of ${APP_FILES.length}`);
    }
    const got = (appText.match(/APP_VERSION = '([^']+)'/) || [])[1];
    if (got !== target) throw new Error(`server still has v${got}`);
  } catch (err) {
    console.warn('Update failed:', err);
    // The offline copy comes back by itself the next time the app starts.
    updating = false;
    const pick = await updateUI({ icon: '⚠️', title: 'Update didn’t finish', text: `You’re still on v${APP_VERSION} and your data is safe. If a new version was just released, GitHub may need a minute to publish it.`,
      buttons: [{ label: 'Close', secondary: true }, { label: 'Try again' }] });
    if (pick === 1) installUpdate(target);
    return;
  }
  localStorage.setItem(UPDATE_KEY, JSON.stringify({ from: APP_VERSION, to: target, manual: true, at: Date.now() }));
  step(92, 'Installing…');
  await wait(450);
  updateUI({ icon: '✅', title: 'Ready!', text: 'Restarting Trackie…', pct: 100 });
  await wait(900); // long enough to read, then restart on its own
  location.reload();
}
// Runs at startup: after an update restart, say clearly whether it worked.
function reportUpdate() {
  let u = null;
  try { u = JSON.parse(localStorage.getItem(UPDATE_KEY) || 'null'); } catch { /* ignore */ }
  if (!u) return;
  localStorage.removeItem(UPDATE_KEY);
  if (Date.now() - (u.at || 0) > 15 * 60 * 1000) return;
  if (!u.manual) { if (APP_VERSION !== u.from) toast(`Updated to v${APP_VERSION} ✨`); return; }
  if (APP_VERSION === u.to) {
    updateUI({ icon: '🎉', title: `You’re on v${APP_VERSION}`,
      text: u.from !== APP_VERSION ? `Updated from v${esc(u.from)}. All your data is right where you left it.` : 'The app was reinstalled. All your data is right where you left it.',
      buttons: [{ label: 'Nice!' }] });
  } else {
    updateUI({ icon: '⚠️', title: 'Still on the old version', text: `You’re on v${APP_VERSION}, but v${esc(u.to)} was downloaded. Tap <b>Try again</b>.`,
      buttons: [{ label: 'Close', secondary: true }, { label: 'Try again' }] }).then((p) => { if (p === 1) installUpdate(u.to); });
  }
}
reportUpdate();
