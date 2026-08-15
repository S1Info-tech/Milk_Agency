/**
 * AJANA MILK AGENCY - DAILY RECORDS / HISTORY CONTROLLER
 * Full date filtering (Today, Yesterday, Last 7 Days, This Month, Custom Date)
 * Search, View, Edit, Delete records with persistence in localStorage
 */

let activeDateFilter = 'TODAY';
let customSelectedDate = '';
let currentEditingSaleId = null;

document.addEventListener('DOMContentLoaded', () => {
  initDailyRecords();
});

function initDailyRecords() {
  initFilterButtons();
  initSearchInput();
  loadRecords();
}

function initFilterButtons() {
  document.querySelectorAll('.filter-pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-pill-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      activeDateFilter = btn.getAttribute('data-filter');
      const customDateBox = document.getElementById('customDateContainer');

      if (activeDateFilter === 'CUSTOM_DATE') {
        if (customDateBox) customDateBox.style.display = 'block';
      } else {
        if (customDateBox) customDateBox.style.display = 'none';
        loadRecords();
      }
    });
  });

  const customInput = document.getElementById('customDatePicker');
  if (customInput) {
    customInput.value = new Date().toISOString().split('T')[0];
    customInput.addEventListener('change', () => {
      customSelectedDate = customInput.value;
      loadRecords();
    });
  }
}

function initSearchInput() {
  const searchInput = document.getElementById('searchRecordsInput');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      loadRecords();
    });
  }
}

function loadRecords() {
  const search = (document.getElementById('searchRecordsInput')?.value || '').toLowerCase().trim();
  const sales = window.ajanaStore.getSalesByFilter(activeDateFilter, customSelectedDate);

  const filtered = sales.filter(s => {
    const matchCust = s.customer_name.toLowerCase().includes(search);
    const matchMobile = (s.customer_mobile || '').includes(search);
    const matchInvoice = (s.invoice_no || '').toLowerCase().includes(search);
    const matchProduct = Array.isArray(s.items) && s.items.some(i => i.product_name.toLowerCase().includes(search));

    return matchCust || matchMobile || matchInvoice || matchProduct;
  });

  renderRecordsTable(filtered);
  updateRecordsSummary(filtered);
}

function renderRecordsTable(records) {
  const tbody = document.getElementById('recordsTableBody');
  const mobileContainer = document.getElementById('recordsMobileContainer');
  if (!tbody) return;

  if (records.length === 0) {
    const emptyHtml = `
      <tr>
        <td colspan="7" class="text-center py-5 text-muted">
          <i class="bi bi-calendar-x fs-2 d-block mb-2 text-light"></i>
          No sales records found for the selected period.
        </td>
      </tr>
    `;
    tbody.innerHTML = emptyHtml;
    if (mobileContainer) {
      mobileContainer.innerHTML = `<div class="text-center py-5 text-muted">No records found for this period.</div>`;
    }
    return;
  }

  let tableHtml = '';
  let mobileHtml = '';

  records.forEach(sale => {
    const isPaid = sale.payment_status === 'Paid';
    const statusBadge = isPaid
      ? `<span class="badge-status-paid"><i class="bi bi-check-circle-fill"></i> Paid</span>`
      : `<span class="badge-status-pending"><i class="bi bi-clock-fill"></i> Pending</span>`;

    const itemsSummary = Array.isArray(sale.items)
      ? sale.items.map(i => `${i.product_name} × ${i.quantity}`).join(', ')
      : '-';

    // Desktop Table Row
    tableHtml += `
      <tr>
        <td>
          <div class="fw-bold text-dark">${formatDateDisplay(sale.date)}</div>
          <small class="text-muted">${sale.time || ''}</small>
        </td>
        <td>
          <div class="fw-bold text-dark">${sale.customer_name}</div>
          <small class="text-muted"><i class="bi bi-telephone"></i> ${sale.customer_mobile || '-'}</small>
        </td>
        <td>
          <span class="text-secondary small fw-medium">${itemsSummary}</span>
        </td>
        <td class="fw-bold text-dark fs-6">${formatRupee(sale.total_amount)}</td>
        <td>${statusBadge}</td>
        <td><span class="badge bg-light text-secondary border">${sale.payment_mode || 'Cash'}</span></td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-primary btn-sm" onclick="viewSaleDetails(${sale.id})" title="View Receipt">
              <i class="bi bi-receipt"></i> View
            </button>
            <button class="btn btn-outline-secondary btn-sm" onclick="openEditSaleModal(${sale.id})" title="Edit">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-outline-danger btn-sm" onclick="confirmDeleteSale(${sale.id}, '${sale.customer_name}', '${sale.invoice_no}')" title="Delete">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;

    // Mobile Responsive Card
    mobileHtml += `
      <div class="card agency-card mb-2.5">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <div>
              <div class="fw-bold text-dark fs-6">${sale.customer_name}</div>
              <small class="text-muted">${formatDateDisplay(sale.date)} ${sale.time || ''}</small>
            </div>
            <div>${statusBadge}</div>
          </div>

          <div class="text-secondary small my-2 py-1.5 px-2 bg-light rounded">
            ${itemsSummary}
          </div>

          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-light text-dark border">${sale.payment_mode || 'Cash'}</span>
            <span class="fw-bold fs-6 text-dark">${formatRupee(sale.total_amount)}</span>
          </div>

          <div class="d-flex gap-2 pt-2 border-top">
            <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="viewSaleDetails(${sale.id})">
              <i class="bi bi-receipt"></i> View Receipt
            </button>
            <button class="btn btn-sm btn-outline-secondary" onclick="openEditSaleModal(${sale.id})">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="confirmDeleteSale(${sale.id}, '${sale.customer_name}', '${sale.invoice_no}')">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  tbody.innerHTML = tableHtml;
  if (mobileContainer) mobileContainer.innerHTML = mobileHtml;
}

function updateRecordsSummary(records) {
  const sumTotalEl = document.getElementById('summaryTotalSales');
  const sumPaidEl = document.getElementById('summaryTotalPaid');
  const sumPendingEl = document.getElementById('summaryTotalPending');
  const sumCountEl = document.getElementById('summaryRecordCount');

  const total = records.reduce((sum, r) => sum + Number(r.total_amount || 0), 0);
  const paid = records.filter(r => r.payment_status === 'Paid').reduce((sum, r) => sum + Number(r.total_amount || 0), 0);
  const pending = records.filter(r => r.payment_status === 'Pending').reduce((sum, r) => sum + Number(r.total_amount || 0), 0);

  if (sumTotalEl) sumTotalEl.textContent = formatRupee(total);
  if (sumPaidEl) sumPaidEl.textContent = formatRupee(paid);
  if (sumPendingEl) sumPendingEl.textContent = formatRupee(pending);
  if (sumCountEl) sumCountEl.textContent = `${records.length} records`;
}

// View Sale / Receipt Modal
function viewSaleDetails(saleId) {
  const sale = window.ajanaStore.getSaleById(saleId);
  if (!sale) return;

  document.getElementById('viewRecInvoice').textContent = sale.invoice_no;
  document.getElementById('viewRecDate').textContent = `${formatDateDisplay(sale.date)} ${sale.time || ''}`;
  document.getElementById('viewRecCust').textContent = sale.customer_name;
  document.getElementById('viewRecMobile').textContent = sale.customer_mobile || '-';
  document.getElementById('viewRecMode').textContent = sale.payment_mode || 'Cash';
  document.getElementById('viewRecStatus').textContent = sale.payment_status;
  document.getElementById('viewRecStatus').className = sale.payment_status === 'Paid' ? 'badge bg-success' : 'badge bg-danger';

  const itemsBody = document.getElementById('viewRecItemsBody');
  let itemsHtml = '';
  if (Array.isArray(sale.items)) {
    sale.items.forEach((item, idx) => {
      itemsHtml += `
        <tr>
          <td>${idx + 1}</td>
          <td class="fw-semibold">${item.product_name}</td>
          <td class="text-center">${item.quantity}</td>
          <td class="text-end">${formatRupee(item.rate)}</td>
          <td class="text-end fw-bold">${formatRupee(item.amount)}</td>
        </tr>
      `;
    });
  }
  itemsBody.innerHTML = itemsHtml;
  document.getElementById('viewRecGrandTotal').textContent = formatRupee(sale.total_amount);

  const modalEl = document.getElementById('viewReceiptModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}

// Edit Sale Modal
function openEditSaleModal(saleId) {
  const sale = window.ajanaStore.getSaleById(saleId);
  if (!sale) return;

  currentEditingSaleId = sale.id;

  document.getElementById('editSaleId').value = sale.id;
  document.getElementById('editCustName').value = sale.customer_name;
  document.getElementById('editCustMobile').value = sale.customer_mobile || '';
  document.getElementById('editSaleDate').value = sale.date;
  document.getElementById('editPaymentStatus').value = sale.payment_status;
  document.getElementById('editPaymentMode').value = sale.payment_mode || 'Cash';
  document.getElementById('editTotalAmount').value = sale.total_amount;
  document.getElementById('editNotes').value = sale.notes || '';

  const modalEl = document.getElementById('editSaleModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}

function handleSaveEditedSale(e) {
  e.preventDefault();
  if (!currentEditingSaleId) return;

  const updatedData = {
    customer_name: document.getElementById('editCustName').value.trim(),
    customer_mobile: document.getElementById('editCustMobile').value.trim(),
    date: document.getElementById('editSaleDate').value,
    payment_status: document.getElementById('editPaymentStatus').value,
    payment_mode: document.getElementById('editPaymentMode').value,
    total_amount: parseFloat(document.getElementById('editTotalAmount').value) || 0,
    notes: document.getElementById('editNotes').value.trim()
  };

  window.ajanaStore.editSale(currentEditingSaleId, updatedData);
  showToast('Record updated successfully! ✓', 'success');

  const modalEl = document.getElementById('editSaleModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  loadRecords();
}

// Delete Sale Confirmation
function confirmDeleteSale(saleId, customerName, invoiceNo) {
  if (confirm(`Are you sure you want to delete sale record ${invoiceNo} for ${customerName}?`)) {
    window.ajanaStore.deleteSale(saleId);
    showToast('Record deleted successfully! ✓', 'info');
    loadRecords();
  }
}
