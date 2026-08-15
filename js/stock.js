/**
 * AJANA MILK AGENCY - STOCK MANAGEMENT CONTROLLER
 * Simple stock formula: Remaining = Opening + Added - Sold
 * Add stock with live recalculation and localStorage persistence
 */

document.addEventListener('DOMContentLoaded', () => {
  initStockPage();
});

function initStockPage() {
  loadStockTable();
  populateStockProductSelect();

  const addForm = document.getElementById('addStockForm');
  if (addForm) {
    addForm.addEventListener('submit', handleSaveStock);
  }
}

function populateStockProductSelect() {
  const select = document.getElementById('stockProductSelect');
  if (!select) return;

  const products = window.ajanaStore.getProducts();
  let html = '';
  products.forEach(p => {
    html += `<option value="${p.id}">${p.name} (Current: ${p.unit})</option>`;
  });
  select.innerHTML = html;
}

function loadStockTable() {
  const tbody = document.getElementById('stockTableBody');
  const mobileContainer = document.getElementById('stockMobileContainer');
  if (!tbody) return;

  const stockList = window.ajanaStore.getStockSummary();

  let tableHtml = '';
  let mobileHtml = '';

  let totalOpening = 0;
  let totalAdded = 0;
  let totalSold = 0;
  let totalRemaining = 0;

  stockList.forEach(item => {
    totalOpening += item.opening_stock;
    totalAdded += item.added;
    totalSold += item.sold;
    totalRemaining += item.remaining;

    let stockBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">In Stock</span>`;
    if (item.remaining <= 0) {
      stockBadge = `<span class="badge bg-danger-subtle text-danger border border-danger-subtle px-2 py-1">Out of Stock</span>`;
    } else if (item.remaining <= 25) {
      stockBadge = `<span class="badge bg-warning-subtle text-warning border border-warning-subtle px-2 py-1">Low Stock</span>`;
    }

    // Desktop Row
    tableHtml += `
      <tr>
        <td>
          <div class="fw-bold text-dark fs-6">${item.name}</div>
          <small class="text-muted">${item.brand} • Rate: ${formatRupee(item.rate)}</small>
        </td>
        <td class="text-secondary fw-semibold">${item.opening_stock}</td>
        <td class="text-success fw-bold">+${item.added}</td>
        <td class="text-danger fw-bold">-${item.sold}</td>
        <td>
          <span class="fw-bold fs-5 text-primary">${item.remaining}</span>
        </td>
        <td>${stockBadge}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary" onclick="openAddStockModal(${item.id})">
            <i class="bi bi-plus-circle"></i> Add Stock
          </button>
        </td>
      </tr>
    `;

    // Mobile Card
    mobileHtml += `
      <div class="card agency-card mb-2.5">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <div class="fw-bold text-dark fs-6">${item.name}</div>
              <small class="text-muted">${item.brand} • Rate: ${formatRupee(item.rate)}</small>
            </div>
            <div>${stockBadge}</div>
          </div>

          <div class="row g-2 text-center py-2 bg-light rounded-3 my-2 border">
            <div class="col-3">
              <span class="text-muted small d-block">Opening</span>
              <span class="fw-bold text-dark">${item.opening_stock}</span>
            </div>
            <div class="col-3">
              <span class="text-muted small d-block">Added</span>
              <span class="fw-bold text-success">+${item.added}</span>
            </div>
            <div class="col-3">
              <span class="text-muted small d-block">Sold</span>
              <span class="fw-bold text-danger">-${item.sold}</span>
            </div>
            <div class="col-3 border-start">
              <span class="text-primary small d-block fw-bold">Remaining</span>
              <span class="fw-bold fs-6 text-primary">${item.remaining}</span>
            </div>
          </div>

          <div class="text-end pt-1">
            <button class="btn btn-sm btn-primary w-100 py-1.5" onclick="openAddStockModal(${item.id})">
              <i class="bi bi-plus-circle"></i> + Add Incoming Stock
            </button>
          </div>
        </div>
      </div>
    `;
  });

  tbody.innerHTML = tableHtml;
  if (mobileContainer) mobileContainer.innerHTML = mobileHtml;

  // Summary header metrics
  const sumRemainingEl = document.getElementById('stockTotalRemaining');
  const sumSoldEl = document.getElementById('stockTotalSold');
  const sumAddedEl = document.getElementById('stockTotalAdded');

  if (sumRemainingEl) sumRemainingEl.textContent = `${totalRemaining} pkts`;
  if (sumSoldEl) sumSoldEl.textContent = `${totalSold} pkts`;
  if (sumAddedEl) sumAddedEl.textContent = `+${totalAdded} pkts`;
}

function openAddStockModal(preselectProdId = null) {
  populateStockProductSelect();
  if (preselectProdId) {
    document.getElementById('stockProductSelect').value = preselectProdId;
  }
  document.getElementById('stockQuantityInput').value = '';
  document.getElementById('stockSupplierInput').value = 'Amul Dairy Depot';

  const modalEl = document.getElementById('addStockModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}

function handleSaveStock(e) {
  e.preventDefault();

  const prodId = document.getElementById('stockProductSelect').value;
  const qty = parseInt(document.getElementById('stockQuantityInput').value) || 0;
  const supplier = document.getElementById('stockSupplierInput').value.trim();

  if (!prodId || qty <= 0) {
    showToast('Please enter a valid incoming quantity', 'warning');
    return;
  }

  window.ajanaStore.addStock(prodId, qty, supplier);

  // Success Confirmation as requested
  showToast('Stock updated successfully! ✓', 'success');

  const modalEl = document.getElementById('addStockModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();
  }

  loadStockTable();
}
