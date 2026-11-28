# Repository Guidelines

## Stack

ShopLedger is a Node.js application using Express 4 and `body-parser`. It uses CommonJS modules and ES5-style JavaScript. Express serves a static HTML/CSS/JavaScript frontend and JSON API. Application state is stored in `data/db.json`; there is no database server, build step, frontend framework, linter, formatter, or working test framework.

## Module Map

- `server.js`: creates the Express app, mounts routers, serves `public/`, and exposes printable invoices.
- `config.js`: contains the port, shop details, GST slabs, coupon definitions, inventory settings, and admin key.
- `routes/`: HTTP endpoints for products, orders, customers, pricing previews, and reports.
- `lib/store.js`: reads and rewrites `data/db.json` and appends audit entries.
- `lib/orders.js` and `lib/inventory.js`: order records, cancellation, stock checks, and stock changes.
- `lib/pricing.js`, `lib/coupons.js`, and `lib/tax.js`: subtotals, discounts, GST, and final totals.
- `lib/ledger.js`: customer khata balances and settlements.
- `lib/invoice.js` and `lib/reports.js`: printable invoices, dashboard figures, and reconciliation.
- `lib/dates.js`: date formatting and fiscal-year helpers.
- `public/`: the browser UI and its styles.
- `data/db.json`: the application’s persistent data file.

## Commands

- `npm install`: installs the dependencies declared in `package.json`.
- `npm start`: runs `node server.js` on `PORT` or port `3000`.
- `npm test`: currently exits with an error because no test suite is configured.

## Change Rules

1. Write characterization tests that capture current behavior before changing that behavior.
2. Change only the module the ticket is about. Do not make opportunistic fixes or refactors in other modules.
3. Tests must never read, write, replace, or otherwise touch `data/db.json`. Use isolated fixtures or temporary files.
4. Add no dependencies. Use Node.js built-ins and the packages already declared in `package.json`.
