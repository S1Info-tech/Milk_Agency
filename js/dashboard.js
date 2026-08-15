/**
 * AJANA MILK AGENCY - MAIN DASHBOARD CONTROLLER
 * Pure dynamic data calculation from localStorage
 */

document.addEventListener('DOMContentLoaded', () => {
  renderDashboardKPIs();
  renderTodaySalesList();
  renderLowStockAlerts();
});

// Render the 4 Large Primary KPI Cards
function renderDashboardKPIs() {
  const metrics = window.ajanaStore.calculateDashboard();

  // 1. TODAY'S SALES
  const elSales = document.getElementById('dashTodaySales');
  if (elSales) elSales.textContent = formatRupee(metrics.todaySalesTotal);

  const elOrdersCount = document.getElementById('dashTodayOrdersCount');
  if (elOrdersCount) elOrdersCount.textContent = `${metrics.todayOrdersCount} sales today`;

  // 2. MILK SOLD
  const elMilk = document.getElementById('dashMilkSold');
  if (elMilk) elMilk.textContent = `${metrics.todayMilkSoldLiters} L`;

  // 3. CUSTOMERS
  const elCust = document.getElementById('dashTotalCustomers');
  if (elCust) elCust.textContent = metrics.totalCustomers;

  // 4. PENDING
  const elPending = document.getElementById('dashPendingAmount');
  if (elPending) elPending.textContent = formatRupee(metrics.totalPending);
}

// Render Today's Recent Sales Records Table / List
function renderTodaySalesList() {
  const tbody = document.getElementById('dashTodaySalesTableBody');
  const mobileContainer = document.getElementById('dashTodaySalesMobile');
  if (!tbody) return;

  const today = new Date().toISOString().split('T')[0];
  const todaySales = window.ajanaStore.getSales().filter(s => s.date === today);

  if (todaySales.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-4 text-muted">
          <i class="bi bi-inbox fs-3 d-block mb-1 text-light"></i>
          No sales recorded today yet. Click <strong>+ Add Sale</strong> to start!
        </td>
      </tr>
    `;
    if (mobileContainer) {
      mobileContainer.innerHTML = `<div class="text-center py-4 text-muted">No sales recorded today yet.</div>`;
    }
    return;
  }

  let tableHtml = '';
  let mobileHtml = '';

  todaySales.forEach(sale => {
    const isPaid = sale.payment_status === 'Paid';
    const statusBadge = isPaid
      ? `<span class="badge-status-paid"><i class="bi bi-check-circle-fill"></i> Paid</span>`
      : `<span class="badge-status-pending"><i class="bi bi-clock-fill"></i> Pending</span>`;

    const itemsSummary = Array.isArray(sale.items)
      ? sale.items.map(i => `${i.product_name} × ${i.quantity}`).join(', ')
      : 'Milk items';

    tableHtml += `
      <tr>
        <td class="fw-bold text-primary">${sale.invoice_no}</td>
        <td>
          <div class="fw-bold text-dark">${sale.customer_name}</div>
          <small class="text-muted">${sale.time || ''}</small>
        </td>
        <td class="text-truncate" style="max-width: 200px;" title="${itemsSummary}">
          <span class="text-secondary">${itemsSummary}</span>
        </td>
        <td class="fw-bold text-dark fs-6">${formatRupee(sale.total_amount)}</td>
        <td><span class="badge bg-light text-dark border">${sale.payment_mode || 'Cash'}</span></td>
        <td>${statusBadge}</td>
      </tr>
    `;

    mobileHtml += `
      <div class="card agency-card mb-2">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <div>
              <div class="fw-bold text-dark fs-6">${sale.customer_name}</div>
              <small class="text-muted">${sale.invoice_no} • ${sale.time || ''}</small>
            </div>
            <div>${statusBadge}</div>
          </div>
          <div class="text-secondary small my-1">${itemsSummary}</div>
          <div class="d-flex justify-content-between align-items-center pt-2 mt-2 border-top">
            <span class="badge bg-light text-dark border">${sale.payment_mode || 'Cash'}</span>
            <span class="fw-bold fs-6 text-dark">${formatRupee(sale.total_amount)}</span>
          </div>
        </div>
      </div>
    `;
  });

  tbody.innerHTML = tableHtml;
  if (mobileContainer) mobileContainer.innerHTML = mobileHtml;
}

// Low Stock Alerts
function renderLowStockAlerts() {
  const container = document.getElementById('dashLowStockList');
  if (!container) return;

  const stockList = window.ajanaStore.getStockSummary();
  const lowItems = stockList.filter(s => s.remaining <= 25);

  if (lowItems.length === 0) {
    container.innerHTML = `
      <div class="p-3 text-center text-muted">
        <i class="bi bi-check-circle-fill text-success fs-4 d-block mb-1"></i>
        <small class="fw-semibold">All milk and dairy stock levels are healthy.</small>
      </div>
    `;
    return;
  }

  let html = `<div class="list-group list-group-flush">`;
  lowItems.forEach(item => {
    const isOut = item.remaining <= 0;
    const badgeClass = isOut ? 'bg-danger text-white' : 'bg-warning text-dark';
    const badgeText = isOut ? 'Out of Stock' : `Low: ${item.remaining} Left`;

    html += `
      <div class="list-group-item px-3 py-2.5 d-flex align-items-center justify-content-between">
        <div>
          <div class="fw-bold text-dark mb-0.5" style="font-size: 0.88rem;">${item.name}</div>
          <small class="text-muted">Opening: ${item.opening_stock} | Sold: ${item.sold}</small>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="badge ${badgeClass} px-2 py-1">${badgeText}</span>
          <a href="stock.html" class="btn btn-sm btn-outline-primary py-0.5 px-2" title="Add Stock">
            <i class="bi bi-plus-lg"></i> Add
          </a>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  container.innerHTML = html;
}
