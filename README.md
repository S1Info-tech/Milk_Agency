# 🥛 AJANA MILK AGENCY - Business Management System

> **"Manage your milk business easily every day."**  
> Simple, attractive, and professional SaaS-style management system designed for real milk agency and shop owners.

---

## 🌟 Overview & Purpose

**Ajana Milk Agency** replaces traditional paper notebooks and registers with a fast, modern, mobile-first web app. It provides instant daily sales entry, dynamic stock tracking, customer credit ledgers, previous record history, and 7-day sales analytics.

---

## 🚀 Key Modules & Features

### 1. 📊 Main Dashboard (`dashboard.html` / `index.html`)
- **Header**: Automatically shows today's live date (e.g. *Saturday, 15 August 2026*).
- **Client Demonstration Banner**:  
  *"Stop writing daily milk sales in a notebook. Record sales, manage stock, track customers and check previous records — all in one place."*
- **4 Large Dynamic KPI Cards** (calculated from `localStorage`):
  1. **TODAY'S SALES**: `₹ 4,850` (Today's total INR revenue)
  2. **MILK SOLD**: `125 L` (Calculated in Litres for 500ml & 1L pouches)
  3. **CUSTOMERS**: `48` (Registered customer accounts)
  4. **PENDING**: `₹ 2,350` (Total uncollected credit dues)
- **Quick Action Buttons**: Large, touch-friendly buttons for `+ Add Sale`, `+ Add Stock`, `+ Add Customer`, and `View Today's Record`.

### 2. ⚡ Daily Sales Entry (`sales.html`)
- Fast counter sales entry.
- Customer autocomplete with instant **Old Due Balance** preview.
- **Multi-Product Line Builder**: Supports purchasing multiple items in one sale (e.g., Amul Milk 500ml × 5, Amul Milk 1L × 2, Curd × 1, Buttermilk × 3).
- **Formula**: $\text{Item Total} = \text{Quantity} \times \text{Rate}$ and $\text{Grand Total} = \sum \text{Item Totals}$.
- **Payment Options**: `Paid` vs `Pending` (Credit ledger) with Cash / UPI / Credit options.
- **Automatic Actions upon saving**:
  1. Saves record in `localStorage`.
  2. Automatically updates today's sales.
  3. Automatically updates customer purchase history & pending amount.
  4. Automatically decreases product stock.
  5. Displays confirmation: *"Sale saved successfully! ✓"*.

### 3. 📅 Daily Records & History (`records.html`)
- Complete historical sales archive.
- **Date Filter Pills**:
  - `Today`
  - `Yesterday`
  - `Last 7 Days`
  - `This Month`
  - `Custom Date` (with calendar picker)
- Search customer name or mobile number.
- **Actions**:
  - **View**: Thermal receipt view with 1-click print.
  - **Edit**: Modify customer, date, amount, and payment status.
  - **Delete**: Reverts customer pending balance with confirmation.

### 4. 👥 Customer Accounts & History (`customers.html`)
- Customer list showing Name, Mobile, Address, Total Purchases, and Pending Due.
- Filter by search or *"Only With Pending Due"*.
- **Customer History Modal**:
  - Shows complete chronological purchases.
  - Date Filters: `All Purchases`, `View Last 7 Days`, `View This Month`.
  - Summary Counters: `Total Purchase`, `Total Paid`, `Total Pending`.
  - **+ Collect Payment**: Record cash/UPI collection and immediately reduce pending balance.

### 5. 📦 Stock Management (`stock.html`)
- Tracks:
  - `Product`
  - `Today's Opening Stock`
  - `Added` (Inward deliveries today)
  - `Sold` (Deducted from sales today)
  - `Remaining`
- **Formula**:
  $$\text{Remaining} = \text{Opening} + \text{Added} - \text{Sold}$$
- **+ Add Stock**: Add incoming crates with supplier/depot notes.
- Confirmation: *"Stock updated successfully! ✓"*.

### 6. 📈 Reports & Analytics (`reports.html`)
- Date Filters: `Today`, `Yesterday`, `Last 7 Days`, `This Month`.
- Summary KPIs: `Total Sales`, `Total Items Sold`, `Total Paid`, `Total Pending`.
- **Chart.js Visual**: Interactive bar chart displaying daily sales over the last 7 days.
- Top selling dairy products table & **Export to CSV**.

---

## 📱 Mobile & Laptop Design

- **Mobile Phones & Tablets**:
  - Fixed bottom navigation bar (`Home`, `Sales`, `Records`, `Customers`, `Stock`, `Reports`).
  - Large touch-friendly buttons (min 48px height).
  - Responsive cards instead of wide horizontal scrolling tables.
- **Laptops / Desktops**:
  - Dark-slate sidebar navigation.
  - High-resolution data tables and summary cards.

---

## 🛠️ Technology Stack

- **Frontend Structure**: Semantic HTML5
- **Styling**: Vanilla CSS3 (`css/style.css`) + Bootstrap 5.3.3
- **Icons**: Bootstrap Icons 1.11.3
- **Charts**: Chart.js 4.4.1
- **Data Persistence**: `localStorage` (Vanilla JavaScript ES6)
- **Database Schema Ready**: MySQL 8.0+ / Spring Boot backend ready

---

## 📁 Project Structure

```
ajana-milk-agency/
│
├── index.html          # Main Entry / Dashboard
├── dashboard.html      # Main Dashboard
├── sales.html          # Daily Sales Entry
├── records.html        # Daily Records / History
├── customers.html      # Customer Accounts & History
├── stock.html          # Stock Management
├── reports.html        # Reports & Analytics
│
├── css/
│   └── style.css       # SaaS design & responsive stylesheet
│
├── js/
│   ├── app.js          # Core DataStore & persistence layer
│   ├── dashboard.js    # Dashboard metrics & alerts
│   ├── sales.js        # Fast POS sales entry
│   ├── records.js      # Daily records & history
│   ├── customers.js    # Customers & ledger history
│   ├── stock.js        # Stock calculations & inward modal
│   └── reports.js      # Reports & Chart.js graph
│
└── README.md           # Documentation
```
