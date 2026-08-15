/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Customers Management & Ledger Controller
 */

let currentCustomersList = [];
let editingCustomerId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadCustomers();
  initCustomerListeners();
});

function initCustomerListeners() {
  const searchInput = document.getElementById('searchCustomerInput');
  if (searchInput) {
    searchInput.addEventListener('input', applyCustomerFilters);
  }

  const typeFilter = document.getElementById('filterCustomerType');
  if (typeFilter) {
    typeFilter.addEventListener('change', applyCustomerFilters);
  }

  const form = document.getElementById('customerForm');
  if (form) {
    form.addEventListener('submit', handleSaveCustomer);
  }

  const paymentForm = document.getElementById('quickPaymentForm');
  if (paymentForm) {
    paymentForm.addEventListener('submit', handleQuickPaymentSubmit);
  }
}

function loadCustomers() {
  currentCustomersList = window.ajanaDataStore.getCustomers();
  applyCustomerFilters();
}

function applyCustomerFilters() {
  const search = (document.getElementById('searchCustomerInput')?.value || '').toLowerCase().trim();
  const selectedType = document.getElementById('filterCustomerType')?.value || 'ALL';

  const filtered = currentCustomersList.filter(cust => {
    const matchSearch =
      cust.customer_name.toLowerCase().includes(search) ||
      cust.mobile_number.toLowerCase().includes(search) ||
      cust.customer_code.toLowerCase().includes(search) ||
      (cust.address && cust.address.toLowerCase().includes(search));

    const matchType = selectedType === 'ALL' || cust.customer_type === selectedType;

    return matchSearch && matchType;
  });

  renderCustomersTable(filtered);
  updateCustomerMetrics(filtered);
}

function renderCustomersTable(customers) {
  const tbody = document.getElementById('customersTableBody');
  const mobileContainer = document.getElementById('customersMobileContainer');
  if (!tbody) return;

  if (customers.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-5 text-muted">
          <i class="bi bi-person-x fs-2 d-block mb-2"></i>
          No customers found matching your criteria.
        </td>
      </tr>
    `;
    if (mobileContainer) mobileContainer.innerHTML = `<div class="text-center py-4 text-muted">No customers found.</div>`;
    return;
  }

  let tableHtml = '';
  let mobileHtml = '';

  customers.forEach(cust => {
    const pending = Number(cust.current_pending_amount || 0);
    let pendingBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">₹0.00 (Clear)</span>`;
    if (pending > 0) {
      pendingBadge = `<span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1 fw-bold">${formatCurrency(pending)}</span>`;
    }

    // Table Row (Desktop)
    tableHtml += `
      <tr>
        <td class="fw-semibold text-primary">${cust.customer_code}</td>
        <td>
          <div class="fw-bold text-dark">${cust.customer_name}</div>
          <small class="text-muted"><i class="bi bi-telephone"></i> ${cust.mobile_number}</small>
        </td>
        <td><span class="badge bg-light text-dark border">${formatCustomerType(cust.customer_type)}</span></td>
        <td class="text-truncate" style="max-width: 180px;" title="${cust.address || '-'}">
          <small class="text-secondary">${cust.address || '-'}</small>
        </td>
        <td>${formatCurrency(cust.opening_balance)}</td>
        <td>${pendingBadge}</td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-primary btn-sm" onclick="viewCustomerLedger(${cust.id})" title="View Details & Ledger">
              <i class="bi bi-file-earmark-text"></i> Ledger
            </button>
            <button class="btn btn-outline-success btn-sm" onclick="openQuickPaymentModal(${cust.id})" title="Collect Payment">
              <i class="bi bi-cash-stack"></i> Pay
            </button>
            <button class="btn btn-outline-secondary btn-sm" onclick="openEditCustomerModal(${cust.id})" title="Edit">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-outline-danger btn-sm" onclick="confirmDeleteCustomer(${cust.id}, '${cust.customer_name}')" title="Delete">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;

    // Card View (Mobile)
    mobileHtml += `
      <div class="card agency-card mb-3">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <div>
              <span class="badge bg-light text-secondary border small">${cust.customer_code}</span>
              <h6 class="fw-bold mb-0 mt-1">${cust.customer_name}</h6>
              <span class="text-muted small"><i class="bi bi-telephone"></i> ${cust.mobile_number}</span>
            </div>
            <div>${pendingBadge}</div>
          </div>
          <div class="text-muted small mb-2">${formatCustomerType(cust.customer_type)} • ${cust.address || 'No address'}</div>
          <div class="d-flex gap-1 justify-content-end mt-2 pt-2 border-top">
            <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="viewCustomerLedger(${cust.id})">
              <i class="bi bi-file-earmark-text"></i> Ledger
            </button>
            <button class="btn btn-sm btn-success flex-grow-1" onclick="openQuickPaymentModal(${cust.id})">
              <i class="bi bi-cash-stack"></i> Collect
            </button>
            <button class="btn btn-sm btn-outline-secondary" onclick="openEditCustomerModal(${cust.id})">
              <i class="bi bi-pencil"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  tbody.innerHTML = tableHtml;
  if (mobileContainer) mobileContainer.innerHTML = mobileHtml;
}

function updateCustomerMetrics(customers) {
  const countEl = document.getElementById('totalCustomersBadge');
  const pendingEl = document.getElementById('totalCustomerPendingBadge');

  if (countEl) countEl.textContent = `${customers.length} Accounts`;
  if (pendingEl) {
    const totalPending = customers.reduce((sum, c) => sum + Number(c.current_pending_amount || 0), 0);
    pendingEl.textContent = formatCurrency(totalPending);
  }
}

function formatCustomerType(type) {
  if (!type) return 'Daily Retail';
  return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

// Add/Edit Customer Modals
function openAddCustomerModal() {
  editingCustomerId = null;
  document.getElementById('customerModalTitle').textContent = 'Add New Customer Account';
  document.getElementById('customerForm').reset();
  document.getElementById('custId').value = '';

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('customerModal'));
  modal.show();
}

function openEditCustomerModal(id) {
  const cust = window.ajanaDataStore.getCustomerById(id);
  if (!cust) return;

  editingCustomerId = id;
  document.getElementById('customerModalTitle').textContent = 'Edit Customer Details';
  document.getElementById('custId').value = cust.id;
  document.getElementById('custName').value = cust.customer_name;
  document.getElementById('custMobile').value = cust.mobile_number;
  document.getElementById('custEmail').value = cust.email || '';
  document.getElementById('custType').value = cust.customer_type;
  document.getElementById('custAddress').value = cust.address || '';
  document.getElementById('custOpeningBalance').value = cust.opening_balance || 0;

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('customerModal'));
  modal.show();
}

function handleSaveCustomer(e) {
  e.preventDefault();

  const id = document.getElementById('custId').value;
  const custData = {
    id: id ? Number(id) : null,
    customer_name: document.getElementById('custName').value.trim(),
    mobile_number: document.getElementById('custMobile').value.trim(),
    email: document.getElementById('custEmail').value.trim(),
    customer_type: document.getElementById('custType').value,
    address: document.getElementById('custAddress').value.trim(),
    opening_balance: parseFloat(document.getElementById('custOpeningBalance').value) || 0
  };

  if (!custData.customer_name || !custData.mobile_number) {
    showToast('Customer name and valid mobile number are required', 'warning');
    return;
  }

  window.ajanaDataStore.saveCustomer(custData);
  showToast(id ? 'Customer details updated' : 'New customer registered successfully', 'success');

  const modal = bootstrap.Modal.getInstance(document.getElementById('customerModal'));
  if (modal) modal.hide();

  loadCustomers();
}

function confirmDeleteCustomer(id, name) {
  if (confirm(`Are you sure you want to delete customer "${name}"?`)) {
    window.ajanaDataStore.deleteCustomer(id);
    showToast(`Customer "${name}" removed`, 'info');
    loadCustomers();
  }
}

// View Customer Ledger History (Sales Bills & Payment Receipts)
function viewCustomerLedger(customerId) {
  const cust = window.ajanaDataStore.getCustomerById(customerId);
  if (!cust) return;

  document.getElementById('ledgerCustomerName').textContent = cust.customer_name;
  document.getElementById('ledgerCustomerMobile').textContent = `Mobile: ${cust.mobile_number} | Type: ${formatCustomerType(cust.customer_type)}`;
  document.getElementById('ledgerPendingBalance').textContent = formatCurrency(cust.current_pending_amount);
  document.getElementById('ledgerPendingBalance').className = cust.current_pending_amount > 0 ? 'fs-5 fw-bold text-danger' : 'fs-5 fw-bold text-success';

  const allSales = window.ajanaDataStore.getSales().filter(s => s.customer_id === customerId);
  const allPayments = window.ajanaDataStore.getPayments().filter(p => p.customer_id === customerId);

  // Combine into unified chronological ledger statement
  const statement = [];

  allSales.forEach(s => {
    statement.push({
      date: s.sale_date,
      type: 'INVOICE',
      ref: s.invoice_number,
      description: `Milk Sale (${s.items ? s.items.length : 1} items)`,
      debit: Number(s.grand_total),
      credit: 0,
      status: s.payment_status
    });
  });

  allPayments.forEach(p => {
    statement.push({
      date: p.payment_date,
      type: 'PAYMENT',
      ref: p.payment_number,
      description: `Payment Received via ${p.payment_method} (${p.transaction_reference || 'Counter'})`,
      debit: 0,
      credit: Number(p.amount_paid),
      status: 'RECEIVED'
    });
  });

  statement.sort((a, b) => new Date(b.date) - new Date(a.date));

  const tbody = document.getElementById('customerLedgerTableBody');
  if (statement.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No transactions found for this customer yet.</td></tr>`;
  } else {
    let html = '';
    statement.forEach(entry => {
      const isInvoice = entry.type === 'INVOICE';
      html += `
        <tr>
          <td>${formatDate(entry.date)}</td>
          <td><span class="badge ${isInvoice ? 'bg-primary' : 'bg-success'}">${entry.type}</span></td>
          <td class="fw-semibold">${entry.ref}</td>
          <td><small class="text-secondary">${entry.description}</small></td>
          <td class="text-danger fw-semibold">${entry.debit > 0 ? formatCurrency(entry.debit) : '-'}</td>
          <td class="text-success fw-semibold">${entry.credit > 0 ? formatCurrency(entry.credit) : '-'}</td>
        </tr>
      `;
    });
    tbody.innerHTML = html;
  }

  // Set up Quick Pay button inside Ledger Modal
  const payBtn = document.getElementById('ledgerCollectPayBtn');
  if (payBtn) {
    payBtn.onclick = () => {
      const ledgerModal = bootstrap.Modal.getInstance(document.getElementById('customerLedgerModal'));
      if (ledgerModal) ledgerModal.hide();
      setTimeout(() => openQuickPaymentModal(customerId), 300);
    };
  }

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('customerLedgerModal'));
  modal.show();
}

// Quick Payment Collection Modal
function openQuickPaymentModal(customerId) {
  const cust = window.ajanaDataStore.getCustomerById(customerId);
  if (!cust) return;

  document.getElementById('payCustId').value = cust.id;
  document.getElementById('payCustName').value = cust.customer_name;
  document.getElementById('payCurrentPending').textContent = formatCurrency(cust.current_pending_amount);
  document.getElementById('payAmount').value = cust.current_pending_amount > 0 ? cust.current_pending_amount : '';
  document.getElementById('payDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('payRef').value = '';
  document.getElementById('payNotes').value = '';

  const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('quickPaymentModal'));
  modal.show();
}

function handleQuickPaymentSubmit(e) {
  e.preventDefault();

  const customerId = document.getElementById('payCustId').value;
  const amount = parseFloat(document.getElementById('payAmount').value);
  const method = document.getElementById('payMethod').value;
  const date = document.getElementById('payDate').value;
  const ref = document.getElementById('payRef').value.trim();
  const notes = document.getElementById('payNotes').value.trim();

  if (!customerId || isNaN(amount) || amount <= 0) {
    showToast('Please enter a valid payment collection amount', 'warning');
    return;
  }

  const cust = window.ajanaDataStore.getCustomerById(customerId);
  const paymentData = {
    customer_id: Number(customerId),
    customer_name: cust ? cust.customer_name : 'Customer',
    amount_paid: amount,
    payment_method: method,
    payment_date: date,
    transaction_reference: ref || `${method}-REC-${Date.now().toString().slice(-4)}`,
    notes: notes || `Direct ledger payment settlement`
  };

  window.ajanaDataStore.recordPayment(paymentData);
  showToast(`Payment of ${formatCurrency(amount)} recorded successfully! Ledger updated.`, 'success');

  const modal = bootstrap.Modal.getInstance(document.getElementById('quickPaymentModal'));
  if (modal) modal.hide();

  loadCustomers();
}
