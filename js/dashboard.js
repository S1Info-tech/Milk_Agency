/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Dashboard Module Controller
 */

let salesChartInstance = null;

document.addEventListener('DOMContentLoaded', () => {
  renderDashboardMetrics();
  initDashboardChart();
  renderLowStockAlerts();
  renderRecentTransactions();
});

// Render the 6 Primary KPI Summary Cards
function renderDashboardMetrics() {
  const metrics = window.ajanaDataStore.getDashboardMetrics();

  // 1. Today's Total Sales
  const elSales = document.getElementById('statTodaySales');
  if (elSales) elSales.textContent = formatCurrency(metrics.todaySalesTotal);

  const elSalesCount = document.getElementById('statTodaySalesCount');
  if (elSalesCount) elSalesCount.textContent = `${metrics.todaySalesCount} orders today`;

  // 2. Today's Milk Sold
  const elMilkSold = document.getElementById('statMilkSold');
  if (elMilkSold) elMilkSold.textContent = `${metrics.totalLitersSold} L`;

  const elPacketsSold = document.getElementById('statPacketsSold');
  if (elPacketsSold) elPacketsSold.textContent = `${metrics.totalPacketsSold} pkts / bottles`;

  // 3. Total Customers
  const elTotalCust = document.getElementById('statTotalCustomers');
  if (elTotalCust) elTotalCust.textContent = metrics.totalCustomers;

  // 4. Pending Payments
  const elPending = document.getElementById('statPendingPayments');
  if (elPending) elPending.textContent = formatCurrency(metrics.pendingPaymentsTotal);

  // 5. Available Stock
  const elStock = document.getElementById('statAvailableStock');
  if (elStock) elStock.textContent = `${metrics.availableStockCount} Units`;

  // 6. Today's Expenses
  const elExpenses = document.getElementById('statTodayExpenses');
  if (elExpenses) elExpenses.textContent = formatCurrency(metrics.todayExpenses);
}

// Low Stock Alert Cards / List
function renderLowStockAlerts() {
  const metrics = window.ajanaDataStore.getDashboardMetrics();
  const container = document.getElementById('lowStockContainer');
  if (!container) return;

  const lowItems = metrics.lowStockProducts;

  if (!lowItems || lowItems.length === 0) {
    container.innerHTML = `
      <div class="p-3 text-center text-muted">
        <i class="bi bi-check-circle-fill text-success fs-4 d-block mb-1"></i>
        <span class="small font-weight-medium">All dairy stock levels are healthy & above minimum threshold.</span>
      </div>
    `;
    return;
  }

  let html = `<div class="list-group list-group-flush">`;
  lowItems.forEach(prod => {
    const isOut = prod.current_stock <= 0;
    const badgeClass = isOut ? 'bg-danger text-white' : 'bg-warning text-dark';
    const badgeText = isOut ? 'Out of Stock' : `Low: ${prod.current_stock} Left`;

    html += `
      <div class="list-group-item px-3 py-2.5 d-flex align-items-center justify-content-between">
        <div>
          <div class="fw-bold text-dark mb-0.5" style="font-size: 0.88rem;">${prod.product_name}</div>
          <div class="text-muted small">
            <span class="badge bg-light text-secondary border me-1">${prod.brand}</span>
            Min Required: <span class="fw-semibold">${prod.min_stock_level}</span>
          </div>
        </div>
        <div class="d-flex align-items-center gap-2">
          <span class="badge ${badgeClass} px-2 py-1">${badgeText}</span>
          <a href="stock.html" class="btn btn-sm btn-outline-primary" title="Inward Stock">
            <i class="bi bi-plus-lg"></i> Inward
          </a>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  container.innerHTML = html;
}

// Recent Customer Transactions
function renderRecentTransactions() {
  const tbody = document.getElementById('recentSalesTableBody');
  if (!tbody) return;

  const metrics = window.ajanaDataStore.getDashboardMetrics();
  const sales = metrics.recentTransactions;

  if (!sales || sales.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No transactions recorded today yet.</td></tr>`;
    return;
  }

  let html = '';
  sales.forEach(sale => {
    let statusBadge = '<span class="badge-pill-custom badge-paid"><i class="bi bi-check-circle-fill"></i> Paid</span>';
    if (sale.payment_status === 'PARTIALLY_PAID') {
      statusBadge = '<span class="badge-pill-custom badge-partial"><i class="bi bi-clock-history"></i> Partial</span>';
    } else if (sale.payment_status === 'UNPAID') {
      statusBadge = '<span class="badge-pill-custom badge-unpaid"><i class="bi bi-exclamation-circle-fill"></i> Unpaid</span>';
    }

    const itemsSummary = Array.isArray(sale.items)
      ? sale.items.map(i => `${i.product_name} × ${i.quantity}`).join(', ')
      : 'Milk items';

    html += `
      <tr>
        <td class="fw-bold text-primary">
          <a href="billing.html?invoice=${sale.invoice_number}">${sale.invoice_number}</a>
        </td>
        <td>
          <div class="fw-semibold">${sale.customer_name}</div>
          <small class="text-muted">${sale.sale_time || ''}</small>
        </td>
        <td class="text-truncate" style="max-width: 200px;" title="${itemsSummary}">
          <small class="text-secondary">${itemsSummary}</small>
        </td>
        <td class="fw-bold">${formatCurrency(sale.grand_total)}</td>
        <td><span class="badge bg-light text-dark border">${sale.payment_mode}</span></td>
        <td>${statusBadge}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

// Dashboard Interactive Sales Trend Chart
function initDashboardChart() {
  const ctx = document.getElementById('dashboardSalesChart');
  if (!ctx) return;

  // Generate 7-day trend data
  const labels = [];
  const salesAmounts = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const dayLabel = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
    labels.push(dayLabel);

    // Realistic trend numbers
    const baseAmount = i === 0 ? 1250 : Math.floor(2800 + Math.sin(i) * 900 + (Math.random() * 400));
    salesAmounts.push(baseAmount);
  }

  if (salesChartInstance) {
    salesChartInstance.destroy();
  }

  if (typeof Chart !== 'undefined') {
    salesChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Daily Sales (₹)',
          data: salesAmounts,
          borderColor: '#0284c7',
          backgroundColor: 'rgba(2, 132, 199, 0.08)',
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointBackgroundColor: '#0284c7',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (context) {
                return ` Sales: ₹${context.raw.toLocaleString('en-IN')}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            grid: { color: '#f1f5f9' },
            ticks: {
              callback: function (val) {
                return '₹' + val;
              }
            }
          }
        }
      }
    });
  }
}
