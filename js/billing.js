/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Billing, Invoice Generator & Thermal Receipt Controller
 */

let allBillsList = [];
let currentActiveBill = null;

document.addEventListener('DOMContentLoaded', () => {
  loadBills();
  initBillingListeners();
  checkUrlParamsForInvoice();
});

function initBillingListeners() {
  const searchInput = document.getElementById('searchBillInput');
  if (searchInput) {
    searchInput.addEventListener('input', applyBillFilters);
  }

  const statusFilter = document.getElementById('filterBillStatus');
  if (statusFilter) {
    statusFilter.addEventListener('change', applyBillFilters);
  }
}

function loadBills() {
  allBillsList = window.ajanaDataStore.getSales();
  applyBillFilters();
}

function applyBillFilters() {
  const search = (document.getElementById('searchBillInput')?.value || '').toLowerCase().trim();
  const status = document.getElementById('filterBillStatus')?.value || 'ALL';

  const filtered = allBillsList.filter(bill => {
    const matchSearch =
      bill.invoice_number.toLowerCase().includes(search) ||
      bill.customer_name.toLowerCase().includes(search) ||
      (bill.customer_mobile && bill.customer_mobile.includes(search));

    const matchStatus = status === 'ALL' || bill.payment_status === status;

    return matchSearch && matchStatus;
  });

  renderBillsTable(filtered);
}

function renderBillsTable(bills) {
  const tbody = document.getElementById('billsTableBody');
  const totalBilledEl = document.getElementById('totalBilledSummary');
  const totalPaidEl = document.getElementById('totalPaidSummary');
  const totalPendingEl = document.getElementById('totalPendingSummary');

  if (!tbody) return;

  let sumGrand = 0;
  let sumPaid = 0;
  let sumPending = 0;

  if (bills.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center py-5 text-muted">
          <i class="bi bi-receipt fs-2 d-block mb-2"></i>
          No bills found matching your criteria.
        </td>
      </tr>
    `;
    if (totalBilledEl) totalBilledEl.textContent = '₹0.00';
    if (totalPaidEl) totalPaidEl.textContent = '₹0.00';
    if (totalPendingEl) totalPendingEl.textContent = '₹0.00';
    return;
  }

  let html = '';
  bills.forEach(bill => {
    sumGrand += Number(bill.grand_total || 0);
    sumPaid += Number(bill.paid_amount || 0);
    sumPending += Number(bill.pending_amount || 0);

    let statusBadge = '<span class="badge-pill-custom badge-paid"><i class="bi bi-check-circle"></i> Paid</span>';
    if (bill.payment_status === 'PARTIALLY_PAID') {
      statusBadge = '<span class="badge-pill-custom badge-partial"><i class="bi bi-clock-history"></i> Partial</span>';
    } else if (bill.payment_status === 'UNPAID') {
      statusBadge = '<span class="badge-pill-custom badge-unpaid"><i class="bi bi-exclamation-circle"></i> Unpaid</span>';
    }

    const itemsSummary = Array.isArray(bill.items)
      ? bill.items.map(i => `${i.product_name} (${i.quantity})`).join(', ')
      : '-';

    html += `
      <tr>
        <td class="fw-bold text-primary">${bill.invoice_number}</td>
        <td>
          <div>${formatDate(bill.sale_date)}</div>
          <small class="text-muted">${bill.sale_time || ''}</small>
        </td>
        <td>
          <div class="fw-bold">${bill.customer_name}</div>
          <small class="text-muted">${bill.customer_mobile || '-'}</small>
        </td>
        <td class="text-truncate" style="max-width: 180px;" title="${itemsSummary}">
          <small class="text-secondary">${itemsSummary}</small>
        </td>
        <td class="fw-bold text-dark">${formatCurrency(bill.grand_total)}</td>
        <td class="text-success fw-semibold">${formatCurrency(bill.paid_amount)}</td>
        <td class="${bill.pending_amount > 0 ? 'text-danger fw-bold' : 'text-muted'}">${formatCurrency(bill.pending_amount)}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-primary btn-sm" onclick="viewBillModal('${bill.invoice_number}')" title="View & Print Bill">
              <i class="bi bi-printer"></i> View & Print
            </button>
          </div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  if (totalBilledEl) totalBilledEl.textContent = formatCurrency(sumGrand);
  if (totalPaidEl) totalPaidEl.textContent = formatCurrency(sumPaid);
  if (totalPendingEl) totalPendingEl.textContent = formatCurrency(sumPending);
}

// Display Bill Modal (Formatted Receipt / A4 Tax Invoice)
function viewBillModal(invoiceNumber) {
  const bill = allBillsList.find(b => b.invoice_number === invoiceNumber);
  if (!bill) return;

  currentActiveBill = bill;

  // Fill Printable Bill Content
  document.getElementById('billModalInvoiceNo').textContent = bill.invoice_number;
  document.getElementById('billModalDate').textContent = `${formatDate(bill.sale_date)} ${bill.sale_time || ''}`;
  document.getElementById('billModalCustName').textContent = bill.customer_name;
  document.getElementById('billModalCustMobile').textContent = bill.customer_mobile || '-';
  document.getElementById('billModalPayMode').textContent = bill.payment_mode;

  const itemsBody = document.getElementById('billModalItemsBody');
  let itemsHtml = '';

  if (Array.isArray(bill.items)) {
    bill.items.forEach((item, idx) => {
      itemsHtml += `
        <tr>
          <td>${idx + 1}</td>
          <td class="fw-semibold">${item.product_name}</td>
          <td class="text-center">${item.quantity}</td>
          <td class="text-end">${formatCurrency(item.unit_price)}</td>
          <td class="text-end fw-bold">${formatCurrency(item.total_price)}</td>
        </tr>
      `;
    });
  }
  itemsBody.innerHTML = itemsHtml;

  document.getElementById('billModalSubtotal').textContent = formatCurrency(bill.subtotal_amount || bill.grand_total);
  document.getElementById('billModalDiscount').textContent = formatCurrency(bill.discount_amount || 0);
  document.getElementById('billModalGrandTotal').textContent = formatCurrency(bill.grand_total);
  document.getElementById('billModalPaidAmount').textContent = formatCurrency(bill.paid_amount);
  document.getElementById('billModalPendingAmount').textContent = formatCurrency(bill.pending_amount);

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('billViewModal'));
  modal.show();
}

function printCurrentBill() {
  window.print();
}

function downloadReceiptText() {
  if (!currentActiveBill) return;
  const bill = currentActiveBill;

  let txt = `========================================\n`;
  txt += `       AJANA MILK AGENCY MANAGEMENT     \n`;
  txt += `  Fresh Milk, Dahi, Buttermilk & Dairy  \n`;
  txt += `  Shop 4, Dairy Complex, Main Road      \n`;
  txt += `  Contact: +91 98765 43210              \n`;
  txt += `========================================\n`;
  txt += `Invoice No : ${bill.invoice_number}\n`;
  txt += `Date & Time: ${formatDate(bill.sale_date)} ${bill.sale_time || ''}\n`;
  txt += `Customer   : ${bill.customer_name}\n`;
  txt += `Mobile     : ${bill.customer_mobile || '-'}\n`;
  txt += `----------------------------------------\n`;
  txt += `Item                      Qty   Amount  \n`;
  txt += `----------------------------------------\n`;

  if (Array.isArray(bill.items)) {
    bill.items.forEach(i => {
      const name = i.product_name.padEnd(25, ' ').slice(0, 25);
      const qty = String(i.quantity).padStart(3, ' ');
      const tot = String('₹' + i.total_price.toFixed(2)).padStart(9, ' ');
      txt += `${name} ${qty} ${tot}\n`;
    });
  }

  txt += `----------------------------------------\n`;
  txt += `Grand Total : ₹${bill.grand_total.toFixed(2)}\n`;
  txt += `Paid Amount : ₹${bill.paid_amount.toFixed(2)} (${bill.payment_mode})\n`;
  txt += `Due Balance : ₹${bill.pending_amount.toFixed(2)}\n`;
  txt += `========================================\n`;
  txt += `      Thank You! Visit Again!           \n`;
  txt += `========================================\n`;

  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Bill_${bill.invoice_number}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast(`Receipt downloaded for ${bill.invoice_number}`, 'success');
}

function checkUrlParamsForInvoice() {
  const params = new URLSearchParams(window.location.search);
  const inv = params.get('invoice');
  const autoprint = params.get('autoprint');

  if (inv) {
    setTimeout(() => {
      viewBillModal(inv);
      if (autoprint === '1') {
        setTimeout(() => {
          window.print();
        }, 500);
      }
    }, 300);
  }
}
