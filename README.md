# 🥛 Ajana Milk Agency Management System

A responsive commercial business management web application designed for milk distributors, dairy parlors, and delivery agencies to manage daily milk stock, fast counter POS sales, customer ledger accounts, billing, payments, and financial analytics.

---

## 🌟 Key Features

1. **🔐 Login & Authentication Portal (`index.html`)**
   - Clean, professional login with demo auto-filler (`admin` / `admin123`).
   - Session authentication check and responsive layout.

2. **📊 Executive Dashboard (`dashboard.html`)**
   - **6 KPI Metric Cards**: Today's Total Sales, Milk Sold (Litres & Packets), Total Customers, Pending Payments, Available Stock, Today's Expenses.
   - Interactive 7-day sales trend chart (Chart.js).
   - Low stock alert notifications with 1-click inward shortcuts.
   - Recent customer transactions table.

3. **📦 Products Catalog (`products.html`)**
   - Manage brands (Amul, Gokul, Nandini, Mother Dairy) & categories (Toned Milk, Full Cream Milk, Curd, Buttermilk, Paneer, Ghee).
   - Add/Edit product modals with live profit margin percentage calculations.
   - Real-time stock status badges (`In Stock`, `Low Stock`, `Out of Stock`).

4. **📥 Stock Inward Entry (`stock.html`)**
   - Fast delivery entry with auto-filled buying rate.
   - Formula: $\text{Current Stock}_{\text{new}} = \text{Current Stock}_{\text{old}} + \text{Incoming Quantity}$.
   - Complete inward delivery history log with batch numbers and supplier details.

5. **⚡ Fast Sales Entry & POS (`sales.html`)**
   - Touch-friendly product grid with instant cart builder.
   - Real-time stock validation (prevents over-selling).
   - Integrated customer ledger due balance preview.
   - Split / Cash / UPI / Credit payment options.
   - Formula: $\text{Current Stock}_{\text{new}} = \text{Current Stock}_{\text{old}} - \text{Sold Quantity}$.
   - Instant "Complete Sale & Print Bill" trigger.

6. **👥 Customer Accounts & Ledgers (`customers.html`)**
   - Categorized by Daily Retail, Monthly Subscriptions, Hotel/Restaurant, and Wholesale.
   - Detailed ledger modal with combined invoice and payment history.
   - Quick payment collection shortcut.

7. **🧾 Customer Invoices & Billing (`billing.html`)**
   - Official Ajana Milk Agency receipt generation with FSSAI details.
   - Print formats: 80mm POS Thermal Receipt & A4 Tax Invoice (`@media print`).
   - Plain text receipt `.txt` download.

8. **💳 Payment Collections (`payments.html`)**
   - Record payments via Cash, UPI, Bank Transfer, or Cheque.
   - Automatic customer pending balance deduction.
   - Printable thermal payment voucher modal.

9. **📈 Reports & Analytics (`reports.html`)**
   - Daily and monthly metrics (Sales, Purchases, ~12% Gross Profit, Customers, Pending Due).
   - 4 Interactive Chart.js charts (Financial Flow, Brand Share, Payment Modes, Top Products).
   - Date range filters and Export to CSV (Excel compatible).

10. **🗄️ MySQL Relational Database (`database/schema.sql`)**
    - 8 Normalized tables with foreign keys and cascading rules.
    - Designed to easily connect with a future Java / Spring Boot backend.

---

## 🛠️ Technology Stack

- **Frontend Structure**: HTML5 Semantic Elements
- **Styling**: Vanilla CSS3 (`css/style.css`) + Bootstrap 5.3.3
- **Icons**: Bootstrap Icons 1.11.3
- **Charts**: Chart.js 4.4.1
- **Client State & Persistence**: Vanilla JavaScript ES6 (`js/data-store.js`) with `localStorage`
- **Database**: MySQL 8.0+ / MariaDB

---

## 📂 Project Structure

```
ajana-milk-agency/
│
├── index.html          # Login Portal
├── dashboard.html      # Executive Dashboard
├── products.html       # Products Catalog
├── stock.html          # Inward Stock Entry
├── sales.html          # Fast POS Billing Terminal
├── customers.html      # Customer Directory & Ledgers
├── billing.html        # Invoices & Thermal/A4 Printing
├── payments.html       # Payment Collection & Vouchers
├── reports.html        # Reports & Visual Analytics
│
├── css/
│   └── style.css       # Responsive styling & print rules
│
├── js/
│   ├── data-store.js   # Central persistent DataStore (localStorage)
│   ├── app.js          # Shared UI navigation, formatters & toasts
│   ├── dashboard.js    # Dashboard controller & charts
│   ├── products.js     # Products CRUD controller
│   ├── stock.js        # Stock inward controller
│   ├── sales.js        # POS sales controller
│   ├── customers.js    # Customers & ledger controller
│   ├── billing.js      # Invoicing controller
│   ├── payments.js     # Payments controller
│   └── reports.js      # Reports & Chart.js controller
│
└── database/
    └── schema.sql      # MySQL 8.0+ Relational Schema
```

---

## 🚀 Getting Started

1. Clone or download the repository:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   ```
2. Open `index.html` in any web browser.
3. Click **Auto Fill** (or use `admin` / `admin123`) and click **Sign In**.
