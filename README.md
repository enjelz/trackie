<p align="center"><img src="docs/logo.png" width="112" alt="Trackie logo: a melon progress ring around a lowercase t on navy"></p>

<h1 align="center">Trackie</h1>

<p align="center"><b>Your money, you Trackie.</b><br><i>Track your money with Trackie.</i></p>

Trackie is a soft, simple budget planner that you install on your phone. You can log spending in seconds, plan weekly or monthly budgets, grow your savings, track who owes who, manage subscriptions, and never miss a bill.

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

### 🎨 Two themes
- **Angel**: soft and feminine, in four palettes: Blossom, Melon, Rose and Mocha.
- **Orenz**: minimal and clean, in four palettes: Mono, Graphite, Midnight and Navy.
- Every palette has light and dark modes.
- The greeting changes through the day ("Afternoon slay, Angel ✨", "Stay sharp, Renz.").

### ⚡ Quick logging
- One-tap **Expense, Income, Withdraw and Transfer** buttons on Home, plus the **+** button.
- The amount pad is a **calculator** (`1,500 + 500 × 2`). Amounts always show commas and decimals.
- **Withdraw** moves money from a bank or e-wallet into cash, with an optional ATM fee. If you don't have a Cash account yet, one is created for you.
- Recently used categories come first. Use **Save & add another** to log several in a row.

### 👛 Accounts
- Only the accounts you add: **cash, e-wallets (GCash, Maya…), banks and credit cards**, each with its own balance.

### 💗 Budgets
- **Weekly or monthly** budgets for each category, as a **fixed amount** or a **% of your income**.
- **Subcategory brackets** split a budget into smaller limits, such as Groceries 60% and Dining out ₱700 inside Food.
- Every budget and bracket shows **% used, spent, left, and spendable per day**.
- **Leftovers**: send unused money **back to your wallet** in one tap, or move it into a savings goal or another budget. A new period always starts at its normal amount.

### 🐷 Savings goals
- Name each goal and say **what it's for**, with an optional target amount and date.
- The app shows your progress and **how much to save each month** to reach the goal on time.

### 🤝 Owed & Debts
- One card **per person**, with a list of items (🍔 Food, 🎟️ Tickets, 💸 Cash loan…).
- Record **any partial amount**, either toward the **total** (the oldest items are cleared first) or toward one specific item.

### 📺 Subscriptions & recurring payments
- In the **Budgets** tab: add and remove subscriptions (Netflix, Spotify, iCloud…) and see your monthly and yearly total.
- Rent, bills, salary, savings deposits or loan payments, repeating weekly, every 2 weeks, monthly, quarterly or yearly.
- Upcoming payments appear on Home with a one-tap **Paid** button, or they can **log themselves automatically**.

### 🎀 Everything else
- Charts of spending by category and of the last 6 months.
- Search and filter your activity by type, category, account and month.
- Your own categories and subcategories (managed in **Budgets**) with an icon picker, 28 currencies, and clear confirmation dialogs with undo.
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

**Publish an update:** set `VERSION` in `sw.js` and `APP_VERSION` in `app.js` to the same new number (for example `3.4.0` → `3.4.1`), then push. Open apps notice the new version when they come back to the foreground and reload themselves. **More → Update app** forces a refresh. Users' data is always kept.
