/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Payment Collection & Settlement Tracking Controller
 */

let paymentsList = [];
let allCustomers = [];
let allSales = [];

document.addEventListener('DOMContentLoaded', () => {
  loadPaymentData();
  initPaymentListeners();
});

function initPaymentListeners() {
  const searchInput = document.getElementById('searchPaymentInput');
  if (searchInput) {
    searchInput.addEventListener('input', applyPaymentFilters);
  }

  const methodFilter = document.getElementById('filterPaymentMethod');
  if (methodFilter) {
    methodFilter.addEventListener('change', applyPaymentFilters);
  }

  const form = document.getElementById('recordPaymentForm');
  if (form) {
    form.addEventListener('submit', handleSavePaymentRecord);
  }

  const customerSelect = document.getElementById('paymentCustomerSelect');
  if (customerSelect) {
    customerSelect.addEventListener('change', handlePaymentCustomerChange);
  }
}

function loadPaymentData() {
  paymentsList = window.ajanaDataStore.getPayments();
  allCustomers = window.ajanaDataStore.getCustomers();
  allSales = window.ajanaDataStore.getSales();

  populateCustomerDropdown();
  applyPaymentFilters();
}

function populateCustomerDropdown() {
  const select = document.getElementById('paymentCustomerSelect');
  if (!select) return;

  let html = '<option value="">-- Choose Customer Account --</option>';
  allCustomers.forEach(c => {
    html += `<option value="${c.id}" data-pending="${c.current_pending_amount}">
      ${c.customer_name} (${c.customer_code}) - Due: ₹${c.current_pending_amount}
    </option>`;
  });

  select.innerHTML = html;
}

function handlePaymentCustomerChange() {
  const select = document.getElementById('paymentCustomerSelect');
  const selected = select.options[select.selectedIndex];
  const pendingEl = document.getElementById('selectedCustomerPendingDisplay');
  const amountInput = document.getElementById('paymentAmount');
  const billSelect = document.getElementById('paymentBillSelect');

  if (!selected || !selected.value) {
    if (pendingEl) pendingEl.textContent = '₹0.00';
    if (billSelect) billSelect.innerHTML = '<option value="">-- General Ledger Clearance --</option>';
    return;
  }

  const custId = Number(selected.value);
  const pending = parseFloat(selected.getAttribute('data-pending')) || 0;

  if (pendingEl) {
    pendingEl.textContent = formatCurrency(pending);
  }

  if (amountInput && pending > 0) {
    amountInput.value = pending;
  }

  // Populate unpaid bills for this customer
  if (billSelect) {
    const custBills = allSales.filter(s => s.customer_id === custId && s.pending_amount > 0);
    let billOptions = '<option value="">-- General Ledger Clearance (All Pending) --</option>';
    custBills.forEach(b => {
      billOptions += `<option value="${b.id}" data-pending="${b.pending_amount}">
        Bill ${b.invoice_number} (Due: ₹${b.pending_amount})
      </option>`;
    });
    billSelect.innerHTML = billOptions;
  }
}

function applyPaymentFilters() {
  const search = (document.getElementById('searchPaymentInput')?.value || '').toLowerCase().trim();
  const method = document.getElementById('filterPaymentMethod')?.value || 'ALL';

  const filtered = paymentsList.filter(p => {
    const matchSearch =
      p.customer_name.toLowerCase().includes(search) ||
      p.payment_number.toLowerCase().includes(search) ||
      (p.transaction_reference && p.transaction_reference.toLowerCase().includes(search)) ||
      (p.invoice_number && p.invoice_number.toLowerCase().includes(search));

    const matchMethod = method === 'ALL' || p.payment_method === method;

    return matchSearch && matchMethod;
  });

  renderPaymentsTable(filtered);
  updatePaymentKPIs(paymentsList);
}

function renderPaymentsTable(payments) {
  const tbody = document.getElementById('paymentsTableBody');
  if (!tbody) return;

  if (payments.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-5 text-muted">
          <i class="bi bi-wallet2 fs-2 d-block mb-2"></i>
          No payment records found.
        </td>
      </tr>
    `;
    return;
  }

  let html = '';
  payments.forEach(pay => {
    let methodBadge = `<span class="badge bg-light text-dark border"><i class="bi bi-cash"></i> ${pay.payment_method}</span>`;
    if (pay.payment_method === 'UPI') {
      methodBadge = `<span class="badge bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-qr-code"></i> UPI</span>`;
    } else if (pay.payment_method === 'BANK_TRANSFER') {
      methodBadge = `<span class="badge bg-info-subtle text-info border border-info-subtle"><i class="bi bi-bank"></i> Bank</span>`;
    }

    html += `
      <tr>
        <td class="fw-bold text-primary">${pay.payment_number}</td>
        <td>${formatDate(pay.payment_date)}</td>
        <td>
          <div class="fw-bold">${pay.customer_name}</div>
          <small class="text-muted">Ref: ${pay.invoice_number || 'Ledger'}</small>
        </td>
        <td>${methodBadge}</td>
        <td class="text-muted small">${pay.transaction_reference || '-'}</td>
        <td class="fw-bold text-success fs-6">${formatCurrency(pay.amount_paid)}</td>
        <td>
          <button class="btn btn-outline-primary btn-sm" onclick="viewPaymentReceipt(${pay.id})">
            <i class="bi bi-receipt"></i> Voucher
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

function updatePaymentKPIs(payments) {
  const totalCollectedEl = document.getElementById('kpiTotalCollected');
  const cashCollectedEl = document.getElementById('kpiCashCollected');
  const upiCollectedEl = document.getElementById('kpiUpiCollected');
  const bankCollectedEl = document.getElementById('kpiBankCollected');

  const sumTotal = payments.reduce((s, p) => s + Number(p.amount_paid || 0), 0);
  const sumCash = payments.filter(p => p.payment_method === 'CASH').reduce((s, p) => s + Number(p.amount_paid || 0), 0);
  const sumUpi = payments.filter(p => p.payment_method === 'UPI').reduce((s, p) => s + Number(p.amount_paid || 0), 0);
  const sumBank = payments.filter(p => p.payment_method === 'BANK_TRANSFER').reduce((s, p) => s + Number(p.amount_paid || 0), 0);

  if (totalCollectedEl) totalCollectedEl.textContent = formatCurrency(sumTotal);
  if (cashCollectedEl) cashCollectedEl.textContent = formatCurrency(sumCash);
  if (upiCollectedEl) upiCollectedEl.textContent = formatCurrency(sumUpi);
  if (bankCollectedEl) bankCollectedEl.textContent = formatCurrency(sumBank);
}

function openRecordPaymentModal() {
  document.getElementById('recordPaymentForm').reset();
  document.getElementById('paymentDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('selectedCustomerPendingDisplay').textContent = '₹0.00';

  populateCustomerDropdown();

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('recordPaymentModal'));
  modal.show();
}

function handleSavePaymentRecord(e) {
  e.preventDefault();

  const custSelect = document.getElementById('paymentCustomerSelect');
  const custId = custSelect.value;
  const amount = parseFloat(document.getElementById('paymentAmount').value);
  const method = document.getElementById('paymentMethod').value;
  const date = document.getElementById('paymentDate').value;
  const billSelect = document.getElementById('paymentBillSelect');
  const billId = billSelect.value ? Number(billSelect.value) : null;
  const ref = document.getElementById('paymentReference').value.trim();
  const notes = document.getElementById('paymentNotes').value.trim();

  if (!custId || isNaN(amount) || amount <= 0) {
    showToast('Please select customer and enter valid payment amount', 'warning');
    return;
  }

  const cust = allCustomers.find(c => c.id === Number(custId));
  let invNo = 'LEDGER-SETTLEMENT';
  if (billId) {
    const sale = allSales.find(s => s.id === billId);
    if (sale) invNo = sale.invoice_number;
  }

  const paymentData = {
    customer_id: Number(custId),
    customer_name: cust ? cust.customer_name : 'Customer',
    sale_id: billId,
    invoice_number: invNo,
    amount_paid: amount,
    payment_method: method,
    payment_date: date,
    transaction_reference: ref || `${method}-REF-${Date.now().toString().slice(-4)}`,
    notes: notes
  };

  const newPayment = window.ajanaDataStore.recordPayment(paymentData);
  showToast(`Payment voucher ${newPayment.payment_number} generated! Customer ledger updated.`, 'success');

  const modal = bootstrap.Modal.getInstance(document.getElementById('recordPaymentModal'));
  if (modal) modal.hide();

  loadPaymentData();
}

function viewPaymentReceipt(paymentId) {
  const pay = paymentsList.find(p => p.id === paymentId);
  if (!pay) return;

  document.getElementById('voucherNumber').textContent = pay.payment_number;
  document.getElementById('voucherDate').textContent = formatDate(pay.payment_date);
  document.getElementById('voucherCustName').textContent = pay.customer_name;
  document.getElementById('voucherMethod').textContent = pay.payment_method;
  document.getElementById('voucherRef').textContent = pay.transaction_reference || '-';
  document.getElementById('voucherAmount').textContent = formatCurrency(pay.amount_paid);
  document.getElementById('voucherNotes').textContent = pay.notes || 'Full settlement of due dairy payment';

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('paymentReceiptModal'));
  modal.show();
}
