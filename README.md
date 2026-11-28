# MONIFY — Smart Personal Finance & Budget Manager

MONIFY is a responsive personal finance and budget management web application built with React, TypeScript, Tailwind CSS, Recharts, Framer Motion (`motion/react`), and Firebase (Authentication & Cloud Firestore) with graceful `localStorage` offline fallback.

## Features

- **Responsive Multi-Device Layout**: Collapsible desktop sidebar, compact sticky top header, and mobile-first sticky bottom tab bar (`320px` to large desktop viewports).
- **Dashboard Summary & Insights**: Staggered KPI summary cards (`Total Balance`, `Total Income`, `Total Expenses`, `Total Savings`) with count-up numerals, trend deltas, sparklines, and computed monthly insights.
- **Validated Transaction Management**: Add, edit, inspect, and delete transactions (`income` / `expense`, amount, category, date, payment method, description) with live inline validation, shake error feedback, checkmark submission confirmation, and delete confirmation dialogs.
- **Overall & Category Budget Tracking**: Set an overall monthly spending cap plus per-category budgets (`Food`, `Transport`, `Rent`, `Shopping`, `Bills`, `Entertainment`, `Health`, `Education`, `Savings`, `Other`, plus custom categories) with animated progress bars (`green -> amber -> red`) and `80%` / `100%` alerts.
- **Filtering, Sorting & Search**: Search by description/title/method, filter by category, transaction type, and date presets or custom date ranges, and sort by date or amount.
- **Interactive Financial Charts**: Category-wise expense breakdown donut chart, monthly income vs expense visualization with **Area / Bar** mode toggle and `3M / 6M / 12M` ranges, category comparison bars, and savings trends.
- **Dual Persistence (Firebase + Offline `localStorage` Fallback)**: Authenticated accounts sync per-user data to Cloud Firestore (`users/{uid}/...`) with strict security rules, automatic `localStorage` caching/offline fallback, and an optional Offline / Local Workspace mode.
- **Exports & Customization**: One-click CSV transaction export, monthly plain-text financial report download, multi-currency formatting (`INR`, `USD`, `EUR`, `GBP`), and persisted Light / Dark themes.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling & Animation**: Tailwind CSS v4, `motion/react` (Framer Motion), Lucide React icons
- **Charts**: Recharts
- **Backend & Persistence**: Firebase Authentication, Cloud Firestore, Browser `localStorage` fallback

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Update `.env` with any required environment variables if running custom integrations, and ensure `firebase-applet-config.json` points to your provisioned Firebase project (enable **Google** and **Email/Password** providers in the Firebase Console Authentication settings).

3. **Run the development server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000` in your browser.

4. **Type-check, test, and build for production**

   ```bash
   npm run lint
   npx tsx --test src/utils/finance.test.ts src/utils/validation.test.ts
   npm run build
   ```

## Screenshots

> Add application screenshots here (Desktop Overview, Mobile Bottom Navigation, Budgets & Alerts, and Transaction Modal).

- `docs/screenshots/overview-dark.png` — *Placeholder*
- `docs/screenshots/budgets-progress.png` — *Placeholder*
- `docs/screenshots/mobile-ledger.png` — *Placeholder*

## Live Demo

- **Live Demo URL**: `<YOUR_DEPLOYED_APP_URL>`
