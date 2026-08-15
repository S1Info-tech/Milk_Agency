/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Stock Management Module Controller
 */

let stockEntriesList = [];

document.addEventListener('DOMContentLoaded', () => {
  initStockForm();
  loadStockEntries();
  checkUrlParams();
});

function initStockForm() {
  populateProductDropdown();

  const productSelect = document.getElementById('stockProductSelect');
  const qtyInput = document.getElementById('stockQuantity');
  const priceInput = document.getElementById('stockPurchasePrice');
  const dateInput = document.getElementById('stockDate');

  if (dateInput) {
    dateInput.value = new Date().toISOString().split('T')[0];
  }

  if (productSelect) {
    productSelect.addEventListener('change', handleProductSelectionChange);
  }

  if (qtyInput) {
    qtyInput.addEventListener('input', calculateStockTotalAndPreview);
  }

  if (priceInput) {
    priceInput.addEventListener('input', calculateStockTotalAndPreview);
  }

  const form = document.getElementById('stockEntryForm');
  if (form) {
    form.addEventListener('submit', handleSaveStockEntry);
  }

  const searchInput = document.getElementById('searchStockInput');
  if (searchInput) {
    searchInput.addEventListener('input', filterStockHistory);
  }
}

function populateProductDropdown() {
  const select = document.getElementById('stockProductSelect');
  if (!select) return;

  const products = window.ajanaDataStore.getProducts();
  let html = '<option value="">-- Select Milk / Dairy Product --</option>';

  products.forEach(p => {
    html += `<option value="${p.id}" data-price="${p.purchase_price}" data-stock="${p.current_stock}" data-unit="${p.unit}">
      ${p.product_name} (${p.brand}) - Current Stock: ${p.current_stock}
    </option>`;
  });

  select.innerHTML = html;
}

function handleProductSelectionChange() {
  const select = document.getElementById('stockProductSelect');
  const selectedOption = select.options[select.selectedIndex];

  if (!selectedOption || !selectedOption.value) {
    document.getElementById('stockPurchasePrice').value = '';
    document.getElementById('stockCalculationPreview').innerHTML = '';
    return;
  }

  const defaultPrice = selectedOption.getAttribute('data-price') || 0;
  document.getElementById('stockPurchasePrice').value = defaultPrice;

  calculateStockTotalAndPreview();
}

function calculateStockTotalAndPreview() {
  const select = document.getElementById('stockProductSelect');
  const selectedOption = select.options[select.selectedIndex];
  const qty = parseInt(document.getElementById('stockQuantity').value) || 0;
  const price = parseFloat(document.getElementById('stockPurchasePrice').value) || 0;

  const total = qty * price;
  const totalDisplay = document.getElementById('stockTotalAmountDisplay');
  if (totalDisplay) {
    totalDisplay.textContent = formatCurrency(total);
  }

  const previewBox = document.getElementById('stockCalculationPreview');
  if (!previewBox || !selectedOption || !selectedOption.value) return;

  const currentStock = parseInt(selectedOption.getAttribute('data-stock')) || 0;
  const newStock = currentStock + qty;

  previewBox.innerHTML = `
    <div class="alert alert-info py-2 px-3 mb-0 small">
      <div class="d-flex justify-content-between align-items-center">
        <span>Current Stock: <strong>${currentStock}</strong></span>
        <i class="bi bi-arrow-right text-primary"></i>
        <span>Incoming: <strong class="text-success">+${qty}</strong></span>
        <i class="bi bi-arrow-right text-primary"></i>
        <span>Updated Stock: <strong class="text-primary fs-6">${newStock}</strong> pkts</span>
      </div>
    </div>
  `;
}

function handleSaveStockEntry(e) {
  e.preventDefault();

  const productId = document.getElementById('stockProductSelect').value;
  const qty = parseInt(document.getElementById('stockQuantity').value);
  const price = parseFloat(document.getElementById('stockPurchasePrice').value);
  const supplier = document.getElementById('stockSupplier').value.trim();
  const date = document.getElementById('stockDate').value;
  const batch = document.getElementById('stockBatch').value.trim();
  const remarks = document.getElementById('stockRemarks').value.trim();

  if (!productId || isNaN(qty) || qty <= 0 || isNaN(price) || price < 0 || !supplier) {
    showToast('Please fill all required stock fields with valid quantities', 'warning');
    return;
  }

  const prod = window.ajanaDataStore.getProductById(productId);
  if (!prod) {
    showToast('Selected product was not found', 'error');
    return;
  }

  const entryData = {
    entry_date: date,
    product_id: Number(productId),
    product_name: prod.product_name,
    quantity_received: qty,
    supplier_name: supplier,
    purchase_price: price,
    batch_number: batch || 'BATCH-' + Date.now().toString().slice(-4),
    remarks: remarks
  };

  window.ajanaDataStore.addStockEntry(entryData);
  showToast(`Successfully received ${qty} units of ${prod.product_name}! Stock updated.`, 'success');

  // Reset form
  document.getElementById('stockEntryForm').reset();
  document.getElementById('stockDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('stockTotalAmountDisplay').textContent = '₹0.00';
  document.getElementById('stockCalculationPreview').innerHTML = '';

  populateProductDropdown();
  loadStockEntries();
  updateSidebarBadges();
}

function loadStockEntries() {
  stockEntriesList = window.ajanaDataStore.getStockEntries();
  renderStockHistory(stockEntriesList);
}

function filterStockHistory() {
  const query = (document.getElementById('searchStockInput')?.value || '').toLowerCase().trim();
  const filtered = stockEntriesList.filter(entry =>
    entry.product_name.toLowerCase().includes(query) ||
    entry.supplier_name.toLowerCase().includes(query) ||
    entry.entry_number.toLowerCase().includes(query) ||
    (entry.batch_number && entry.batch_number.toLowerCase().includes(query))
  );
  renderStockHistory(filtered);
}

function renderStockHistory(entries) {
  const tbody = document.getElementById('stockHistoryTableBody');
  const totalAmountEl = document.getElementById('totalInwardCostSummary');
  const totalUnitsEl = document.getElementById('totalInwardUnitsSummary');

  if (!tbody) return;

  let sumAmount = 0;
  let sumUnits = 0;

  if (entries.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center py-4 text-muted">
          No stock delivery logs found.
        </td>
      </tr>
    `;
    if (totalAmountEl) totalAmountEl.textContent = '₹0.00';
    if (totalUnitsEl) totalUnitsEl.textContent = '0 pkts';
    return;
  }

  let html = '';
  entries.forEach(entry => {
    sumAmount += Number(entry.total_amount || 0);
    sumUnits += Number(entry.quantity_received || 0);

    html += `
      <tr>
        <td class="fw-semibold text-primary">${entry.entry_number}</td>
        <td>${formatDate(entry.entry_date)}</td>
        <td>
          <div class="fw-bold">${entry.product_name}</div>
          <small class="text-muted">Batch: ${entry.batch_number || '-'}</small>
        </td>
        <td class="text-secondary">${entry.supplier_name}</td>
        <td class="fw-bold text-success">+${entry.quantity_received}</td>
        <td>${formatCurrency(entry.purchase_price)}</td>
        <td class="fw-bold text-dark">${formatCurrency(entry.total_amount)}</td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
  if (totalAmountEl) totalAmountEl.textContent = formatCurrency(sumAmount);
  if (totalUnitsEl) totalUnitsEl.textContent = `${sumUnits} pkts`;
}

function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const prodId = params.get('prodId');
  if (prodId) {
    const select = document.getElementById('stockProductSelect');
    if (select) {
      select.value = prodId;
      handleProductSelectionChange();
    }
  }
}
