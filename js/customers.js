/**
 * AJANA MILK AGENCY - CUSTOMERS & CUSTOMER HISTORY CONTROLLER
 * Full purchase history, date filters, pending tracking & quick payment collection
 */

let activeCustomerHistoryId = null;
let activeHistoryDateFilter = 'ALL';

document.addEventListener('DOMContentLoaded', () => {
  initCustomersPage();
});

function initCustomersPage() {
  loadCustomersList();

  const searchInput = document.getElementById('searchCustomerInput');
  if (searchInput) {
    searchInput.addEventListener('input', loadCustomersList);
  }

  const filterSelect = document.getElementById('filterPendingStatus');
  if (filterSelect) {
    filterSelect.addEventListener('change', loadCustomersList);
  }

  const custForm = document.getElementById('addCustomerForm');
  if (custForm) {
    custForm.addEventListener('submit', handleSaveNewCustomer);
  }

  const payForm = document.getElementById('collectPaymentForm');
  if (payForm) {
    payForm.addEventListener('submit', handleSaveCustomerPayment);
  }
}

function loadCustomersList() {
  const search = (document.getElementById('searchCustomerInput')?.value || '').toLowerCase().trim();
  const filterPending = document.getElementById('filterPendingStatus')?.value || 'ALL';

  const customers = window.ajanaStore.getCustomers();
  const allSales = window.ajanaStore.getSales();

  // Attach dynamic total purchases to each customer
  const enrichedCustomers = customers.map(c => {
    const custSales = allSales.filter(s => s.customer_id === c.id);
    const totalPurchases = custSales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    return {
      ...c,
      total_purchases: totalPurchases
    };
  });

  const filtered = enrichedCustomers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search) || c.mobile.includes(search);
    const matchPending = filterPending === 'ALL'
      || (filterPending === 'PENDING_ONLY' && c.pending_amount > 0)
      || (filterPending === 'CLEAR_ONLY' && c.pending_amount === 0);

    return matchSearch && matchPending;
  });

  renderCustomersTable(filtered);
  updateCustomerHeaderMetrics(enrichedCustomers);
}

function renderCustomersTable(customers) {
  const tbody = document.getElementById('customersTableBody');
  const mobileContainer = document.getElementById('customersMobileContainer');
  if (!tbody) return;

  if (customers.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-5 text-muted">
          <i class="bi bi-people fs-2 d-block mb-2 text-light"></i>
          No customers found matching your search.
        </td>
      </tr>
    `;
    if (mobileContainer) {
      mobileContainer.innerHTML = `<div class="text-center py-5 text-muted">No customers found.</div>`;
    }
    return;
  }

  let tableHtml = '';
  let mobileHtml = '';

  customers.forEach(cust => {
    const pending = Number(cust.pending_amount || 0);
    const pendingBadge = pending > 0
      ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2.5 py-1.5 fw-bold fs-6">${formatRupee(pending)}</span>`
      : `<span class="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-1.5 fw-semibold">₹ 0 (Clear)</span>`;

    // Desktop Row
    tableHtml += `
      <tr style="cursor: pointer;" onclick="openCustomerHistoryModal(${cust.id})">
        <td>
          <div class="fw-bold text-dark fs-6">${cust.name}</div>
          <small class="text-muted"><i class="bi bi-telephone"></i> ${cust.mobile}</small>
        </td>
        <td>
          <small class="text-secondary">${cust.address || '-'}</small>
        </td>
        <td class="fw-bold text-dark">${formatRupee(cust.total_purchases)}</td>
        <td>${pendingBadge}</td>
        <td onclick="event.stopPropagation();">
          <div class="btn-group btn-group-sm">
            <button class="btn btn-primary btn-sm" onclick="openCustomerHistoryModal(${cust.id})">
              <i class="bi bi-clock-history"></i> History
            </button>
            <button class="btn btn-outline-success btn-sm" onclick="openCollectPaymentModal(${cust.id}, '${cust.name}', ${pending})">
              <i class="bi bi-cash-stack"></i> Collect
            </button>
            <button class="btn btn-outline-danger btn-sm" onclick="confirmDeleteCustomer(${cust.id}, '${cust.name}')">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;

    // Mobile Card
    mobileHtml += `
      <div class="card agency-card mb-2.5" onclick="openCustomerHistoryModal(${cust.id})" style="cursor: pointer;">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <div>
              <div class="fw-bold text-dark fs-6">${cust.name}</div>
              <small class="text-muted"><i class="bi bi-telephone"></i> ${cust.mobile}</small>
            </div>
            <div>${pendingBadge}</div>
          </div>
          <small class="text-secondary d-block my-1">${cust.address || 'No address'}</small>
          <div class="d-flex justify-content-between align-items-center pt-2 mt-2 border-top" onclick="event.stopPropagation();">
            <span class="text-muted small">Total Buy: <strong>${formatRupee(cust.total_purchases)}</strong></span>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-primary" onclick="openCustomerHistoryModal(${cust.id})">
                <i class="bi bi-clock-history"></i> History
              </button>
              <button class="btn btn-sm btn-success" onclick="openCollectPaymentModal(${cust.id}, '${cust.name}', ${pending})">
                <i class="bi bi-cash"></i> Pay
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  tbody.innerHTML = tableHtml;
  if (mobileContainer) mobileContainer.innerHTML = mobileHtml;
}

function updateCustomerHeaderMetrics(customers) {
  const totalCountEl = document.getElementById('custTotalCount');
  const totalPendingEl = document.getElementById('custTotalPending');

  const sumPending = customers.reduce((sum, c) => sum + Number(c.pending_amount || 0), 0);

  if (totalCountEl) totalCountEl.textContent = `${customers.length} Customers`;
  if (totalPendingEl) totalPendingEl.textContent = formatRupee(sumPending);
}

// Open Customer History Modal (with Last 7 Days & This Month filters)
function openCustomerHistoryModal(customerId, dateFilter = 'ALL') {
  activeCustomerHistoryId = customerId;
  activeHistoryDateFilter = dateFilter;

  const cust = window.ajanaStore.getCustomerById(customerId);
  if (!cust) return;

  document.getElementById('histCustName').textContent = cust.name;
  document.getElementById('histCustMobile').textContent = `Mobile: ${cust.mobile} | Address: ${cust.address || 'Local'}`;

  // Highlight active filter pill
  document.querySelectorAll('.hist-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === dateFilter);
  });

  const historyData = window.ajanaStore.getCustomerHistory(customerId, dateFilter);

  // Update Summary Counters
  document.getElementById('histTotalPurchase').textContent = formatRupee(historyData.totalPurchase);
  document.getElementById('histTotalPaid').textContent = formatRupee(historyData.totalPaid);
  document.getElementById('histTotalPending').textContent = formatRupee(cust.pending_amount);

  // Render Purchases List
  const listContainer = document.getElementById('histPurchasesList');
  if (historyData.sales.length === 0) {
    listContainer.innerHTML = `<div class="text-center py-4 text-muted">No purchases found for this customer in this period.</div>`;
  } else {
    let html = '<div class="list-group list-group-flush">';
    historyData.sales.forEach(sale => {
      const isPaid = sale.payment_status === 'Paid';
      const statusBadge = isPaid
        ? `<span class="badge bg-success">Paid</span>`
        : `<span class="badge bg-danger">Pending</span>`;

      const itemsList = Array.isArray(sale.items)
        ? sale.items.map(i => `${i.product_name} × ${i.quantity}`).join(', ')
        : 'Milk';

      html += `
        <div class="list-group-item px-0 py-2.5">
          <div class="d-flex justify-content-between align-items-center mb-1">
            <span class="fw-bold text-dark">${formatDateDisplay(sale.date)} <small class="text-muted fw-normal">(${sale.time || ''})</small></span>
            <div class="d-flex align-items-center gap-2">
              <span class="fw-bold fs-6 text-dark">${formatRupee(sale.total_amount)}</span>
              ${statusBadge}
            </div>
          </div>
          <div class="small text-secondary">${itemsList}</div>
        </div>
      `;
    });
    html += '</div>';
    listContainer.innerHTML = html;
  }

  // Set up Quick Pay Trigger inside History Modal
  const payBtn = document.getElementById('histCollectPayBtn');
  if (payBtn) {
    payBtn.onclick = () => {
      const histModal = bootstrap.Modal.getInstance(document.getElementById('customerHistoryModal'));
      if (histModal) histModal.hide();
      openCollectPaymentModal(cust.id, cust.name, cust.pending_amount);
    };
  }

  const modalEl = document.getElementById('customerHistoryModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}

// Add New Customer Modal Handler
function openAddCustomerModal() {
  document.getElementById('addCustomerForm').reset();
  const modalEl = document.getElementById('addCustomerModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}

function handleSaveNewCustomer(e) {
  e.preventDefault();

  const name = document.getElementById('newCustName').value.trim();
  const mobile = document.getElementById('newCustMobile').value.trim();
  const address = document.getElementById('newCustAddress').value.trim();
  const openingBalance = parseFloat(document.getElementById('newCustOpeningBalance').value) || 0;

  if (!name || !mobile) {
    showToast('Please enter customer name and mobile number', 'warning');
    return;
  }

  window.ajanaStore.saveCustomer({
    name,
    mobile,
    address,
    pending_amount: openingBalance
  });

  // Success Message
  showToast('Customer added successfully! ✓', 'success');

  const modalEl = document.getElementById('addCustomerModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  loadCustomersList();
}

// Collect Payment Modal Handler
function openCollectPaymentModal(customerId, name, pending) {
  document.getElementById('payCustomerId').value = customerId;
  document.getElementById('payCustName').textContent = name;
  document.getElementById('payCustDue').textContent = formatRupee(pending);
  document.getElementById('payAmountInput').value = pending > 0 ? pending : '';

  const modalEl = document.getElementById('collectPaymentModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}

function handleSaveCustomerPayment(e) {
  e.preventDefault();

  const custId = document.getElementById('payCustomerId').value;
  const amount = parseFloat(document.getElementById('payAmountInput').value) || 0;

  if (!custId || amount <= 0) {
    showToast('Please enter a valid payment amount', 'warning');
    return;
  }

  window.ajanaStore.collectCustomerPayment(custId, amount);
  showToast('Payment collected successfully! ✓', 'success');

  const modalEl = document.getElementById('collectPaymentModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  loadCustomersList();
}

function confirmDeleteCustomer(id, name) {
  if (confirm(`Are you sure you want to delete customer "${name}"?`)) {
    window.ajanaStore.deleteCustomer(id);
    showToast('Customer deleted successfully! ✓', 'info');
    loadCustomersList();
  }
}
