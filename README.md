# 🌸 Budget Tracker

A soft, simple budget planner that you install on your phone. You can log spending in seconds, plan weekly or monthly budgets, grow your savings, track who owes who, and never miss a bill.

**It works offline, and your data stays on your phone.** There are no accounts, no ads and no tracking.

**👉 Open the app: [enjelz.github.io/budget-tracker](https://enjelz.github.io/budget-tracker/)**

<p align="center">
  <img src="docs/screenshots/home.jpg" width="200" alt="Home screen with total balance, savings, debts and upcoming bills">
  <img src="docs/screenshots/quick-add.jpg" width="200" alt="Quick add form with category and subcategory chips">
  <img src="docs/screenshots/budgets.jpg" width="200" alt="Budgets with progress bars and subcategory brackets">
  <img src="docs/screenshots/savings.jpg" width="200" alt="Savings goals with progress">
</p>

---

## ✨ Features

### ⚡ Quick logging
- Tap **+** to log an expense, income or transfer in a few taps. Your recently used categories come first.
- You can pick a subcategory (for example Food › Dining out), an account and a date. Use **Save & add another** to log several in a row.

### 👛 Accounts
- Keep your money in separate places: **cash, e-wallets (GCash, Maya…), bank accounts and credit cards**.
- Each account has its own balance, and you can move money between them with transfers.

### 💗 Budgets
- **Weekly or monthly** budgets for each category.
- A budget is either a **fixed amount** or a **% of your income**.
- **Subcategory brackets** split a budget into smaller limits, such as Groceries 60% and Dining out ₱700 inside Food.
- Every budget and bracket shows **% used, spent, left, and spendable per day**.
- **Rollover**: carry unused money into the next period automatically, or **move leftovers** into a savings goal or another budget.

### 🐷 Savings goals
- Name each goal and say **what it's for**, with an optional target amount and date.
- The app shows your progress and **how much to save each month** to reach the goal on time.

### 🤝 Owed & Debts
- Track **money people owe you** and **money you owe**, with due dates.
- Record partial payments and see what's still left. A record is marked settled once it's fully paid.

### 🔁 Recurring & planned payments
- Rent, bills, subscriptions, salary, savings deposits or loan payments, repeating weekly, every 2 weeks, monthly, quarterly or yearly.
- Upcoming payments appear on Home with a one-tap **Paid** button, or they can **log themselves automatically**.
- Planned bills are already counted in each budget's "spendable" amount.

### 🎀 Everything else
- Charts of spending by category and of the last 6 months.
- Search and filter your activity by type, category, account and month.
- Your own categories and subcategories, 28 currencies, light and dark mode.
- **Backup and restore** (.json) and **export to a spreadsheet** (.csv).

---

## 📱 Install on your phone

**Android (Chrome)**
1. Open **[enjelz.github.io/budget-tracker](https://enjelz.github.io/budget-tracker/)** in Chrome.
2. Tap **Install**, or **⋮ → Add to Home screen → Install**.
3. Open it from your home screen. It works even in airplane mode.

**iPhone (Safari)**
1. Open the link in Safari.
2. Tap **Share → Add to Home Screen → Add**.

---

## 🔒 Privacy & your data

- All your entries are saved **only on your device** (in the browser's local storage). Nothing is sent to a server, and this repository only contains the app's code.
- **Back up regularly:** go to **More → Export backup** and save the file to Google Drive or email it to yourself.
- Uninstalling the app or clearing your browser's site data deletes your entries.
- To move to a new phone, install the app there and use **More → Restore from backup**.

---

## 🛠️ For developers

The app is plain HTML, CSS and JavaScript, with no frameworks and no build step.

| File | What it does |
| --- | --- |
| `index.html` | App shell and bottom navigation |
| `app.js` | All app logic: data, budgets, recurring payments and screens |
| `styles.css` | Theme (light and dark) and layout |
| `sw.js` | Service worker for offline use |
| `manifest.webmanifest` | Install details: name, icons and colors |

**Run it locally:** serve the folder with any static web server and open it in a browser. Opening `index.html` directly works too, but then offline mode and installing are turned off.

**Publish an update:** change `CACHE` in `sw.js` (for example `budget-tracker-v2` → `budget-tracker-v3`) and push. Installed apps update the next time they're opened online, and users' data is kept.
