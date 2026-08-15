/**
 * AJANA MILK AGENCY - DAILY SALES ENTRY CONTROLLER
 * Fast multi-item sales entry with automatic stock deduction and customer history update
 */

let saleItemRows = [];

document.addEventListener('DOMContentLoaded', () => {
  initSalesEntry();
});

function initSalesEntry() {
  populateCustomerDatalist();
  // Start with 1 default product line
  addItemRow(1); // default Amul 500ml
  initSalesListeners();
}

function populateCustomerDatalist() {
  const datalist = document.getElementById('customerDatalist');
  if (!datalist) return;

  const customers = window.ajanaStore.getCustomers();
  let html = '';
  customers.forEach(c => {
    html += `<option value="${c.name}" data-mobile="${c.mobile}" data-id="${c.id}" data-pending="${c.pending_amount}">`;
  });
  datalist.innerHTML = html;
}

function initSalesListeners() {
  // Customer input change handler (auto-fills mobile number & displays existing pending balance)
  const nameInput = document.getElementById('saleCustName');
  if (nameInput) {
    nameInput.addEventListener('input', () => {
      const val = nameInput.value.trim();
      const customers = window.ajanaStore.getCustomers();
      const match = customers.find(c => c.name.toLowerCase() === val.toLowerCase());
      const mobileInput = document.getElementById('saleCustMobile');
      const pendingBadge = document.getElementById('saleCustPendingBadge');

      if (match) {
        if (mobileInput) mobileInput.value = match.mobile;
        if (pendingBadge) {
          pendingBadge.innerHTML = match.pending_amount > 0
            ? `<span class="badge bg-danger-subtle text-danger border border-danger-subtle">Old Due: ${formatRupee(match.pending_amount)}</span>`
            : `<span class="badge bg-success-subtle text-success border border-success-subtle">No Old Due</span>`;
        }
      } else {
        if (pendingBadge) pendingBadge.innerHTML = '';
      }
    });
  }

  // Payment Status Change
  const statusSelect = document.getElementById('salePaymentStatus');
  if (statusSelect) {
    statusSelect.addEventListener('change', () => {
      const modeSelect = document.getElementById('salePaymentMode');
      if (modeSelect) {
        if (statusSelect.value === 'Pending') {
          modeSelect.value = 'Credit';
        } else if (modeSelect.value === 'Credit') {
          modeSelect.value = 'Cash';
        }
      }
    });
  }

  // Save Sale Form Submit
  const form = document.getElementById('salesEntryForm');
  if (form) {
    form.addEventListener('submit', handleSaveSale);
  }
}

// Add a Product Row to the Bill Builder
function addItemRow(defaultProdId = null) {
  const products = window.ajanaStore.getProducts();
  const rowId = Date.now() + Math.floor(Math.random() * 1000);

  const defaultProd = defaultProdId
    ? products.find(p => p.id === defaultProdId) || products[0]
    : products[0];

  const newRow = {
    rowId,
    product_id: defaultProd.id,
    product_name: defaultProd.name,
    quantity: 1,
    rate: defaultProd.rate,
    amount: defaultProd.rate * 1
  };

  saleItemRows.push(newRow);
  renderItemRows();
  calculateGrandTotal();
}

// Add Product via Quick Chip Button
function quickAddProduct(prodId) {
  const products = window.ajanaStore.getProducts();
  const prod = products.find(p => p.id === Number(prodId));
  if (!prod) return;

  // Check if product already exists in item rows, if so increment quantity
  const existing = saleItemRows.find(r => r.product_id === prod.id);
  if (existing) {
    existing.quantity += 1;
    existing.amount = existing.quantity * existing.rate;
  } else {
    saleItemRows.push({
      rowId: Date.now() + Math.floor(Math.random() * 1000),
      product_id: prod.id,
      product_name: prod.name,
      quantity: 1,
      rate: prod.rate,
      amount: prod.rate * 1
    });
  }

  renderItemRows();
  calculateGrandTotal();
  showToast(`Added ${prod.name} to bill`, 'info', 1200);
}

// Remove an item row
function removeItemRow(rowId) {
  if (saleItemRows.length <= 1) {
    showToast('At least one product item is required in a sale.', 'warning');
    return;
  }
  saleItemRows = saleItemRows.filter(r => r.rowId !== rowId);
  renderItemRows();
  calculateGrandTotal();
}

// Handle change in product select, quantity or rate inside a row
function handleRowChange(rowId, field, value) {
  const row = saleItemRows.find(r => r.rowId === rowId);
  if (!row) return;

  if (field === 'product_id') {
    const prod = window.ajanaStore.getProductById(value);
    if (prod) {
      row.product_id = prod.id;
      row.product_name = prod.name;
      row.rate = prod.rate;
      row.amount = row.quantity * row.rate;
    }
  } else if (field === 'quantity') {
    row.quantity = Math.max(1, parseInt(value) || 1);
    row.amount = row.quantity * row.rate;
  } else if (field === 'rate') {
    row.rate = Math.max(0, parseFloat(value) || 0);
    row.amount = row.quantity * row.rate;
  }

  renderItemRows();
  calculateGrandTotal();
}

// Adjust quantity with +/- button
function adjustQty(rowId, delta) {
  const row = saleItemRows.find(r => r.rowId === rowId);
  if (!row) return;
  const newQty = row.quantity + delta;
  if (newQty <= 0) {
    removeItemRow(rowId);
  } else {
    row.quantity = newQty;
    row.amount = row.quantity * row.rate;
    renderItemRows();
    calculateGrandTotal();
  }
}

// Render dynamic item rows
function renderItemRows() {
  const container = document.getElementById('salesItemRowsContainer');
  if (!container) return;

  const products = window.ajanaStore.getProducts();

  let html = '';
  saleItemRows.forEach((row, index) => {
    let optionsHtml = '';
    products.forEach(p => {
      const isSel = p.id === row.product_id ? 'selected' : '';
      optionsHtml += `<option value="${p.id}" ${isSel}>${p.name} (₹${p.rate})</option>`;
    });

    html += `
      <div class="p-3 mb-2 bg-light border rounded-3 d-flex flex-wrap align-items-center gap-2">
        <div class="flex-grow-1" style="min-width: 180px;">
          <label class="form-label small text-muted mb-1">Product #${index + 1}</label>
          <select class="form-select" onchange="handleRowChange(${row.rowId}, 'product_id', this.value)">
            ${optionsHtml}
          </select>
        </div>

        <div style="width: 140px;">
          <label class="form-label small text-muted mb-1">Quantity</label>
          <div class="input-group">
            <button class="btn btn-outline-secondary px-2" type="button" onclick="adjustQty(${row.rowId}, -1)">-</button>
            <input type="number" min="1" class="form-control text-center px-1 fw-bold" value="${row.quantity}"
              onchange="handleRowChange(${row.rowId}, 'quantity', this.value)">
            <button class="btn btn-outline-secondary px-2" type="button" onclick="adjustQty(${row.rowId}, 1)">+</button>
          </div>
        </div>

        <div style="width: 100px;">
          <label class="form-label small text-muted mb-1">Rate (₹)</label>
          <input type="number" step="0.5" class="form-control text-end fw-semibold" value="${row.rate}"
            onchange="handleRowChange(${row.rowId}, 'rate', this.value)">
        </div>

        <div style="width: 110px;" class="text-end">
          <label class="form-label small text-muted mb-1">Total</label>
          <div class="fw-bold fs-6 text-dark pt-1">${formatRupee(row.amount)}</div>
        </div>

        <div class="pt-4">
          <button type="button" class="btn btn-outline-danger btn-sm" onclick="removeItemRow(${row.rowId})" title="Remove item">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Calculate Grand Total
function calculateGrandTotal() {
  const grandTotal = saleItemRows.reduce((sum, r) => sum + r.amount, 0);
  const totalDisplay = document.getElementById('saleGrandTotalDisplay');
  if (totalDisplay) {
    totalDisplay.textContent = formatRupee(grandTotal);
  }
  return grandTotal;
}

// Save Sale Handler
function handleSaveSale(e) {
  e.preventDefault();

  if (saleItemRows.length === 0) {
    showToast('Please add at least one product to the sale.', 'warning');
    return;
  }

  const custName = (document.getElementById('saleCustName')?.value || 'Counter Customer').trim();
  const custMobile = (document.getElementById('saleCustMobile')?.value || '').trim();
  const paymentStatus = document.getElementById('salePaymentStatus')?.value || 'Paid';
  const paymentMode = document.getElementById('salePaymentMode')?.value || 'Cash';
  const saleDate = document.getElementById('saleDate')?.value || new Date().toISOString().split('T')[0];
  const notes = document.getElementById('saleNotes')?.value.trim() || '';

  const grandTotal = calculateGrandTotal();

  const saleData = {
    date: saleDate,
    customer_name: custName,
    customer_mobile: custMobile,
    items: saleItemRows.map(r => ({
      product_id: r.product_id,
      product_name: r.product_name,
      quantity: r.quantity,
      rate: r.rate,
      amount: r.amount
    })),
    total_amount: grandTotal,
    payment_status: paymentStatus,
    payment_mode: paymentMode,
    notes: notes
  };

  const newSale = window.ajanaStore.saveSale(saleData);

  // Success Message as requested in instructions
  showToast('Sale saved successfully! ✓', 'success');

  // Open Receipt Print Confirmation Modal
  openSaleSuccessModal(newSale);

  // Reset form for fast next entry
  resetSaleForm();
}

function resetSaleForm() {
  document.getElementById('salesEntryForm').reset();
  document.getElementById('saleDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('saleCustPendingBadge').innerHTML = '';
  saleItemRows = [];
  addItemRow(1);
  populateCustomerDatalist();
}

function openSaleSuccessModal(sale) {
  document.getElementById('succInvoiceNo').textContent = sale.invoice_no;
  document.getElementById('succCustName').textContent = sale.customer_name;
  document.getElementById('succAmount').textContent = formatRupee(sale.total_amount);
  document.getElementById('succStatus').textContent = sale.payment_status;
  document.getElementById('succStatus').className = sale.payment_status === 'Paid' ? 'badge bg-success' : 'badge bg-danger';

  const modalEl = document.getElementById('saleSuccessModal');
  if (modalEl) {
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    modal.show();
  }
}
