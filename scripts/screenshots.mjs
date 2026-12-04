// Takes the README screenshots with sample data. Run by .github/workflows/screenshots.yml
// (or locally: serve the folder on :8765, then `npm i --no-save playwright && node scripts/screenshots.mjs`).
import { chromium } from 'playwright';

const BASE = process.env.APP_URL || 'http://localhost:8765/';
const OUT = 'docs/screenshots/';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Sample data (all made up). Dates are relative to today so the shots always look current.
function seed({ skin, theme }) {
  const now = new Date();
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = (n) => iso(new Date(now.getFullYear(), now.getMonth(), Math.min(n, now.getDate()), 12));
  const ago = (n) => iso(new Date(now.getTime() - n * 864e5));
  const first = day(1);
  let id = 0;
  const T = (type, amount, catId, accountId, date, note) => ({ id: 'd' + (++id), type, amount, catId, accountId, date, note, createdAt: Date.now() - (1000 - id) * 1000 });
  const budget = (value, subs = {}) => ({ period: 'monthly', mode: 'fixed', value, subs, since: first });
  // Sample categories (new users start with only Free spend and add their own).
  const groups = [
    ['Food', '🍽️', [['Groceries', '🛒'], ['Dining out', '🍜'], ['Coffee & snacks', '🧋']]],
    ['Transport', '🚗', [['Commute', '🚌'], ['Fuel', '⛽'], ['Ride-hailing', '🚕']]],
    ['Bills & Utilities', '💡', [['Electricity', '⚡'], ['Water', '💧'], ['Internet & phone', '📶']]],
    ['Home', '🏡', [['Rent', '🔑'], ['Household', '🧺']]],
    ['Shopping', '🛍️', [['Clothes', '👗'], ['Beauty & self-care', '💅']]],
    ['Health', '🩺', [['Medicine', '💊'], ['Check-ups', '🏥']]],
    ['Fun', '🎀', [['Subscriptions', '📺'], ['Hobbies', '🎨'], ['Going out', '🎉']]],
  ];
  const colors = ['#ec4899', '#a78bfa', '#fb923c', '#34d399', '#60a5fa', '#f43f5e', '#c084fc'];
  const categories = [{ id: 'free', name: 'Free spend', icon: '🎈', color: '#f472b6', type: 'expense', parentId: null, builtIn: true }];
  groups.forEach(([name, icon, subs], i) => {
    const gid = 'g' + (i + 1);
    categories.push({ id: gid, name, icon, color: colors[i], type: 'expense', parentId: null });
    subs.forEach(([n, ic], j) => categories.push({ id: `${gid}s${j + 1}`, name: n, icon: ic, color: colors[i], type: 'expense', parentId: gid }));
  });
  [['Salary', '💼'], ['Side hustle', '💻']].forEach(([name, icon], i) => categories.push({ id: 'i' + (i + 1), name, icon, color: colors[i + 3], type: 'income', parentId: null }));
  const s = {
    version: 3,
    settings: { currency: 'PHP', theme, skin, onboarded: true, weekStart: 1, expectedIncome: 48000, lastAccountId: 'gcash', palettes: { angel: 'melon', orenz: 'navy' } },
    accounts: [
      { id: 'gcash', name: 'GCash', type: 'ewallet', icon: '📱', opening: 3200 },
      { id: 'bpi', name: 'BPI Savings', type: 'bank', icon: '🏦', opening: 18500 },
      { id: 'cash', name: 'Cash', type: 'cash', icon: '👛', opening: 1500 },
    ],
    categories,
    budgets: { g1: budget(8000, { g1s3: { mode: 'fixed', value: 1200 } }), g2: budget(2500), g5: budget(3000), g7: budget(2000) },
    moves: [],
    goals: [
      { id: 'goal1', name: 'Japan trip', icon: '✈️', purpose: 'Cherry blossoms', target: 60000, targetDate: iso(new Date(now.getFullYear() + 1, 3, 1)), initial: 18000, color: '#f79f9f' },
      { id: 'goal2', name: 'Emergency fund', icon: '🛟', purpose: '', target: 50000, targetDate: '', initial: 31000, color: '#8fb8de' },
    ],
    debts: [
      { id: 'debt1', kind: 'owed', person: 'Mika', createdAt: Date.now(), items: [{ id: 'it1', label: 'Concert ticket', icon: '🎫', amount: 3500, date: ago(5), dueDate: '' }] },
      { id: 'debt2', kind: 'debt', person: 'Jon', createdAt: Date.now(), items: [{ id: 'it2', label: 'Laptop repair', icon: '💻', amount: 2000, date: ago(10), dueDate: '' }] },
    ],
    recurring: [
      { id: 'r1', name: 'Spotify', type: 'expense', amount: 149, catId: 'g7s1', accountId: 'gcash', freq: 'monthly', nextDue: iso(new Date(now.getTime() + 9 * 864e5)), auto: true, active: true, icon: '🎧', isSub: true },
      { id: 'r2', name: 'Netflix', type: 'expense', amount: 549, catId: 'g7s1', accountId: 'bpi', freq: 'monthly', nextDue: iso(new Date(now.getTime() + 14 * 864e5)), auto: true, active: true, icon: '📺', isSub: true },
    ],
    transactions: [
      T('income', 42000, 'i1', 'bpi', day(1), 'Salary'),
      T('income', 6500, 'i2', 'gcash', day(3), 'Logo commission'),
      T('expense', 12000, 'g4s1', 'bpi', day(1), 'Rent'),
      T('expense', 1850, 'g1s1', 'gcash', day(2), 'Weekly groceries'),
      T('expense', 1299, 'g3s3', 'bpi', day(2), 'Fiber internet'),
      T('expense', 240, 'g1s3', 'cash', ago(0), 'Iced latte'),
      T('expense', 520, 'g1s2', 'gcash', ago(0), 'Ramen with Mika'),
      T('expense', 180, 'g2s3', 'gcash', ago(1), 'Ride to work'),
      T('expense', 1450, 'g5s2', 'gcash', ago(1), 'Skincare restock'),
      T('expense', 95, 'g2s1', 'cash', ago(2), 'Jeep + MRT'),
      T('expense', 2380, 'g3s1', 'bpi', ago(2), 'Electricity'),
      T('expense', 650, 'g7s3', 'gcash', ago(3), 'Movie night'),
      { id: 'sv1', type: 'save', flow: 'in', amount: 5000, goalId: 'goal1', accountId: 'bpi', date: day(1), note: '', createdAt: Date.now() - 900000 },
    ],
  };
  localStorage.clear();
  localStorage.setItem('budget-tracker-v1', JSON.stringify(s));
  localStorage.setItem('trackie-install-snooze', String(Date.now() + 864e5)); // no install pop-up in the shots
}

async function open(page, opts) {
  await page.goto(BASE);
  await page.evaluate(seed, opts);
  await page.reload();
  await page.locator('#splash').click({ timeout: 3000 }).catch(() => {});
  await page.waitForSelector('#splash', { state: 'detached' });
  await wait(1200); // let the slide-in animations finish
}
async function shot(page, name) {
  await page.evaluate(() => document.getAnimations().forEach((a) => { try { a.finish(); } catch {} }));
  await wait(150);
  await page.screenshot({ path: OUT + name + '.jpg', type: 'jpeg', quality: 85 });
  console.log('saved', name);
}
const tab = async (page, t) => { await page.click(`[data-tab="${t}"]`); await wait(800); };

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  colorScheme: 'light', locale: 'en-US', timezoneId: 'Asia/Manila', serviceWorkers: 'block',
  userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
});
const page = await context.newPage();

// Angel · Melon · light
await open(page, { skin: 'angel', theme: 'light' });
await shot(page, 'home');

await page.click('.fab');
await wait(500);
for (const k of ['2', '4', '0']) await page.click(`.sheet .ck[data-k="${k}"]`);
await shot(page, 'quick-add');
await page.click('[data-sheet-close]');
await wait(300);

await tab(page, 'budgets');
await shot(page, 'budgets');

await tab(page, 'wallet');
await page.getByRole('button', { name: 'Savings', exact: true }).click();
await wait(600);
await shot(page, 'savings');

// Splash: put the splash back on screen and jump its animation to the end.
await page.evaluate(async () => {
  const html = await (await fetch('index.html?fresh=' + Date.now())).text();
  const sp = new DOMParser().parseFromString(html, 'text/html').querySelector('#splash');
  document.body.classList.add('splashing');
  document.body.appendChild(document.importNode(sp, true));
});
await wait(2200);
await shot(page, 'splash');

// Orenz · Navy · dark
await open(page, { skin: 'orenz', theme: 'dark' });
await shot(page, 'orenz');

await browser.close();
