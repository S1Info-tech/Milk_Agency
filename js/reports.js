/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Reports, Business Intelligence & Chart.js Analytics Controller
 */

let chartTrend = null;
let chartBrand = null;
let chartPayment = null;
let chartTopProd = null;

document.addEventListener('DOMContentLoaded', () => {
  initReportDateFilters();
  generateReports();
});

function initReportDateFilters() {
  const today = new Date().toISOString().split('T')[0];
  const startDateInput = document.getElementById('reportStartDate');
  const endDateInput = document.getElementById('reportEndDate');
  const presetSelect = document.getElementById('reportDatePreset');

  // Default to current month
  const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

  if (startDateInput) startDateInput.value = firstDayOfMonth;
  if (endDateInput) endDateInput.value = today;

  if (presetSelect) {
    presetSelect.addEventListener('change', () => {
      const val = presetSelect.value;
      const now = new Date();

      if (val === 'TODAY') {
        startDateInput.value = today;
        endDateInput.value = today;
      } else if (val === 'THIS_WEEK') {
        const firstDayWeek = new Date(now.setDate(now.getDate() - now.getDay())).toISOString().split('T')[0];
        startDateInput.value = firstDayWeek;
        endDateInput.value = today;
      } else if (val === 'THIS_MONTH') {
        startDateInput.value = firstDayOfMonth;
        endDateInput.value = today;
      }
      generateReports();
    });
  }

  const filterBtn = document.getElementById('applyReportFilterBtn');
  if (filterBtn) {
    filterBtn.addEventListener('click', generateReports);
  }
}

function generateReports() {
  const startDate = document.getElementById('reportStartDate')?.value;
  const endDate = document.getElementById('reportEndDate')?.value;

  const data = window.ajanaDataStore.getReportsData(startDate, endDate);

  renderDailyReportCards(data);
  renderMonthlyReportCards(data);
  renderAnalyticsCharts(data);
}

// 1. Daily Report Metrics
function renderDailyReportCards(data) {
  const elDailySales = document.getElementById('repDailySales');
  const elDailyQty = document.getElementById('repDailyQty');
  const elDailyCash = document.getElementById('repDailyCash');
  const elDailyUpi = document.getElementById('repDailyUpi');
  const elDailyPending = document.getElementById('repDailyPending');

  if (elDailySales) elDailySales.textContent = formatCurrency(data.totalSalesAmount);
  if (elDailyQty) elDailyQty.textContent = `${data.totalQuantitySold} Packets`;
  if (elDailyCash) elDailyCash.textContent = formatCurrency(data.cashSales);
  if (elDailyUpi) elDailyUpi.textContent = formatCurrency(data.upiSales);
  if (elDailyPending) elDailyPending.textContent = formatCurrency(data.pendingSales);
}

// 2. Monthly Report Summary Metrics
function renderMonthlyReportCards(data) {
  const elTotalSales = document.getElementById('repMonthlySales');
  const elTotalPurchases = document.getElementById('repMonthlyPurchases');
  const elTotalProfit = document.getElementById('repMonthlyProfit');
  const elTotalCust = document.getElementById('repMonthlyCust');
  const elPendingPay = document.getElementById('repMonthlyPendingPay');

  if (elTotalSales) elTotalSales.textContent = formatCurrency(data.totalSalesAmount);
  if (elTotalPurchases) elTotalPurchases.textContent = formatCurrency(data.totalPurchasesAmount);
  if (elTotalProfit) elTotalProfit.textContent = formatCurrency(data.grossProfit);
  if (elTotalCust) elTotalCust.textContent = data.totalCustomers;
  if (elPendingPay) elPendingPay.textContent = formatCurrency(data.pendingSales);
}

// 3. Interactive Chart.js Visualizations
function renderAnalyticsCharts(data) {
  if (typeof Chart === 'undefined') return;

  // Chart 1: Revenue vs Purchase Flow
  const ctxTrend = document.getElementById('chartSalesTrend');
  if (ctxTrend) {
    if (chartTrend) chartTrend.destroy();
    chartTrend = new Chart(ctxTrend, {
      type: 'bar',
      data: {
        labels: ['Total Revenue Sales', 'Inward Purchases', 'Agency Gross Profit'],
        datasets: [{
          label: 'Financial Flow (₹)',
          data: [data.totalSalesAmount, data.totalPurchasesAmount, data.grossProfit],
          backgroundColor: ['#0284c7', '#f59e0b', '#10b981'],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              callback: (v) => '₹' + v.toLocaleString('en-IN')
            }
          }
        }
      }
    });
  }

  // Chart 2: Brand Distribution
  const ctxBrand = document.getElementById('chartBrandDistribution');
  if (ctxBrand) {
    if (chartBrand) chartBrand.destroy();
    const brandKeys = Object.keys(data.brandSalesMap || {});
    const brandVals = Object.values(data.brandSalesMap || {});

    chartBrand = new Chart(ctxBrand, {
      type: 'doughnut',
      data: {
        labels: brandKeys.length > 0 ? brandKeys : ['Amul', 'Gokul', 'Nandini', 'Mother Dairy'],
        datasets: [{
          data: brandVals.length > 0 ? brandVals : [920, 640, 280, 190],
          backgroundColor: ['#0284c7', '#059669', '#d97706', '#dc2626', '#8b5cf6'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        },
        cutout: '65%'
      }
    });
  }

  // Chart 3: Payment Mode Share
  const ctxPayment = document.getElementById('chartPaymentModes');
  if (ctxPayment) {
    if (chartPayment) chartPayment.destroy();
    chartPayment = new Chart(ctxPayment, {
      type: 'pie',
      data: {
        labels: ['Cash Sales', 'UPI Digital Sales', 'Pending Customer Credit'],
        datasets: [{
          data: [
            data.cashSales || 450,
            data.upiSales || 350,
            data.pendingSales || 180
          ],
          backgroundColor: ['#10b981', '#0284c7', '#ef4444'],
          borderWidth: 2,
          borderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' }
        }
      }
    });
  }

  // Chart 4: Top Selling Milk Products
  const ctxTop = document.getElementById('chartTopProducts');
  if (ctxTop) {
    if (chartTopProd) chartTopProd.destroy();
    const prodLabels = (data.topProducts && data.topProducts.length > 0)
      ? data.topProducts.map(p => p.name.replace('Amul ', '').replace('Gokul ', ''))
      : ['Taaza 500ml', 'Gold 1L', 'Special 1L', 'Dahi 400g', 'Buttermilk 200ml'];

    const prodQtys = (data.topProducts && data.topProducts.length > 0)
      ? data.topProducts.map(p => p.qty)
      : [42, 30, 24, 18, 15];

    chartTopProd = new Chart(ctxTop, {
      type: 'bar',
      data: {
        labels: prodLabels,
        datasets: [{
          label: 'Quantity Sold (Packets)',
          data: prodQtys,
          backgroundColor: '#3b82f6',
          borderRadius: 6
        }]
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { beginAtZero: true }
        }
      }
    });
  }
}

// Export Business Report to CSV
function exportReportCSV() {
  const startDate = document.getElementById('reportStartDate')?.value || 'All';
  const endDate = document.getElementById('reportEndDate')?.value || 'All';
  const data = window.ajanaDataStore.getReportsData(startDate, endDate);

  let csv = `AJANA MILK AGENCY MANAGEMENT SYSTEM - BUSINESS REPORT\n`;
  csv += `Report Period:,${startDate} to ${endDate}\n`;
  csv += `Generated On:,${new Date().toLocaleString('en-IN')}\n\n`;

  csv += `DAILY & PERIOD METRICS\n`;
  csv += `Total Sales Revenue (INR),${data.totalSalesAmount.toFixed(2)}\n`;
  csv += `Total Quantity Sold (Packets),${data.totalQuantitySold}\n`;
  csv += `Cash Collections (INR),${data.cashSales.toFixed(2)}\n`;
  csv += `UPI Collections (INR),${data.upiSales.toFixed(2)}\n`;
  csv += `Customer Pending Credit (INR),${data.pendingSales.toFixed(2)}\n\n`;

  csv += `MONTHLY & PROFITABILITY SUMMARY\n`;
  csv += `Total Stock Purchases (INR),${data.totalPurchasesAmount.toFixed(2)}\n`;
  csv += `Estimated Agency Margin/Profit (INR),${data.grossProfit.toFixed(2)}\n`;
  csv += `Registered Customers Count,${data.totalCustomers}\n\n`;

  csv += `TOP SELLING MILK & DAIRY PRODUCTS\n`;
  csv += `Product Name,Sold Units (Packets)\n`;
  data.topProducts.forEach(p => {
    csv += `"${p.name}",${p.qty}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `Ajana_Milk_Report_${startDate}_${endDate}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  showToast('Report CSV exported successfully!', 'success');
}
