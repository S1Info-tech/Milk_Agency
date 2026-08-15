/**
 * AJANA MILK AGENCY - REPORTS & ANALYTICS CONTROLLER
 * Dynamic financial summary & Chart.js 7-day sales visualization
 */

let salesTrendChartInstance = null;
let currentReportFilter = 'LAST_7_DAYS';

document.addEventListener('DOMContentLoaded', () => {
  initReportsPage();
});

function initReportsPage() {
  initReportFilterButtons();
  loadReportsData();
}

function initReportFilterButtons() {
  document.querySelectorAll('.report-filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.report-filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      currentReportFilter = btn.getAttribute('data-filter');
      loadReportsData();
    });
  });
}

function loadReportsData() {
  const summary = window.ajanaStore.getReportsSummary(currentReportFilter);

  // 4 Primary KPI Cards
  const elSales = document.getElementById('repTotalSales');
  const elItems = document.getElementById('repTotalItems');
  const elPaid = document.getElementById('repTotalPaid');
  const elPending = document.getElementById('repTotalPending');

  if (elSales) elSales.textContent = formatRupee(summary.totalSales);
  if (elItems) elItems.textContent = `${summary.totalItemsCount} pkts`;
  if (elPaid) elPaid.textContent = formatRupee(summary.totalPaid);
  if (elPending) elPending.textContent = formatRupee(summary.totalPending);

  renderSalesChart(summary.chartLabels, summary.chartSales);
  renderTopProductsSummary();
}

function renderSalesChart(labels, data) {
  const ctx = document.getElementById('reportsSalesChart');
  if (!ctx || typeof Chart === 'undefined') return;

  if (salesTrendChartInstance) {
    salesTrendChartInstance.destroy();
  }

  salesTrendChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Daily Sales (₹)',
        data: data,
        backgroundColor: '#0284c7',
        hoverBackgroundColor: '#0369a1',
        borderRadius: 8,
        borderSkipped: false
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
          grid: { display: false },
          ticks: { font: { weight: '600', size: 12 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: '#f1f5f9' },
          ticks: {
            callback: function (val) {
              return '₹ ' + val.toLocaleString('en-IN');
            }
          }
        }
      }
    }
  });
}

function renderTopProductsSummary() {
  const tbody = document.getElementById('repTopProductsTableBody');
  if (!tbody) return;

  const sales = window.ajanaStore.getSales();
  const prodMap = {};

  sales.forEach(sale => {
    if (Array.isArray(sale.items)) {
      sale.items.forEach(item => {
        if (!prodMap[item.product_name]) {
          prodMap[item.product_name] = { qty: 0, revenue: 0 };
        }
        prodMap[item.product_name].qty += Number(item.quantity);
        prodMap[item.product_name].revenue += Number(item.amount);
      });
    }
  });

  const sortedList = Object.keys(prodMap)
    .map(name => ({ name, qty: prodMap[name].qty, revenue: prodMap[name].revenue }))
    .sort((a, b) => b.qty - a.qty);

  let html = '';
  sortedList.forEach((item, index) => {
    html += `
      <tr>
        <td class="fw-bold text-dark">${index + 1}. ${item.name}</td>
        <td class="text-center fw-bold text-primary">${item.qty} pkts</td>
        <td class="text-end fw-bold text-dark">${formatRupee(item.revenue)}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html || '<tr><td colspan="3" class="text-center py-3 text-muted">No sales data.</td></tr>';
}

function exportReportsCSV() {
  const sales = window.ajanaStore.getSales();
  let csv = `Date,Invoice No,Customer Name,Mobile,Items,Total Amount (INR),Payment Status,Payment Mode\n`;

  sales.forEach(s => {
    const itemsStr = Array.isArray(s.items)
      ? s.items.map(i => `${i.product_name} x ${i.quantity}`).join(' | ')
      : '';
    csv += `"${s.date}","${s.invoice_no}","${s.customer_name}","${s.customer_mobile || ''}","${itemsStr}",${s.total_amount},"${s.payment_status}","${s.payment_mode}"\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Ajana_Milk_Sales_Report.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Sales Report CSV downloaded successfully! ✓', 'success');
}
