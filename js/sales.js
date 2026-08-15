/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Fast Sales Entry & POS Billing Controller
 */

let currentCart = [];
let allProducts = [];
let allCustomers = [];

document.addEventListener('DOMContentLoaded', () => {
  initPOS();
});

function initPOS() {
  allProducts = window.ajanaDataStore.getProducts();
  allCustomers = window.ajanaDataStore.getCustomers();

  renderProductGrid();
  populateCustomerSelect();
  initPOSListeners();
  updateCartDisplay();
}

function initPOSListeners() {
  const searchInput = document.getElementById('posProductSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = allProducts.filter(p =>
        p.product_name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
      renderProductGrid(filtered);
    });
  }

  const brandFilter = document.getElementById('posBrandFilter');
  if (brandFilter) {
    brandFilter.addEventListener('change', () => {
      const b = brandFilter.value;
      const filtered = b === 'ALL' ? allProducts : allProducts.filter(p => p.brand === b);
      renderProductGrid(filtered);
    });
  }

  const custSelect = document.getElementById('posCustomerSelect');
  if (custSelect) {
    custSelect.addEventListener('change', handleCustomerChange);
  }

  const paidInput = document.getElementById('posPaidAmount');
  if (paidInput) {
    paidInput.addEventListener('input', calculateTotals);
  }

  const discountInput = document.getElementById('posDiscount');
  if (discountInput) {
    discountInput.addEventListener('input', calculateTotals);
  }

  const payModeSelect = document.getElementById('posPaymentMode');
  if (payModeSelect) {
    payModeSelect.addEventListener('change', () => {
      const mode = payModeSelect.value;
      const subtotal = calculateSubtotal();
      const discount = parseFloat(document.getElementById('posDiscount').value) || 0;
      const grandTotal = Math.max(0, subtotal - discount);

      if (mode === 'CREDIT') {
        document.getElementById('posPaidAmount').value = 0;
      } else if (mode === 'CASH' || mode === 'UPI' || mode === 'BANK_TRANSFER') {
        document.getElementById('posPaidAmount').value = grandTotal;
      }
      calculateTotals();
    });
  }
}

function populateCustomerSelect() {
  const select = document.getElementById('posCustomerSelect');
  if (!select) return;

  let html = '<option value="">-- Counter Customer (Walk-in Cash) --</option>';
  allCustomers.forEach(c => {
    html += `<option value="${c.id}" data-mobile="${c.mobile_number}" data-pending="${c.current_pending_amount}" data-type="${c.customer_type}">
      ${c.customer_name} (${c.mobile_number}) - Pending: ₹${c.current_pending_amount}
    </option>`;
  });

  select.innerHTML = html;
}

function handleCustomerChange() {
  const select = document.getElementById('posCustomerSelect');
  const infoBox = document.getElementById('posCustomerInfoBox');
  const selectedOption = select.options[select.selectedIndex];

  if (!selectedOption || !selectedOption.value) {
    if (infoBox) infoBox.style.display = 'none';
    return;
  }

  const mobile = selectedOption.getAttribute('data-mobile') || '-';
  const pending = parseFloat(selectedOption.getAttribute('data-pending')) || 0;
  const type = selectedOption.getAttribute('data-type') || '';

  if (infoBox) {
    infoBox.style.display = 'block';
    infoBox.innerHTML = `
      <div class="p-2 bg-light border rounded small d-flex justify-content-between align-items-center">
        <div>
          <span class="fw-bold text-dark d-block">${selectedOption.text.split('(')[0]}</span>
          <span class="text-muted"><i class="bi bi-telephone"></i> ${mobile}</span>
        </div>
        <div class="text-end">
          <span class="text-muted d-block small">Old Ledger Due:</span>
          <span class="badge ${pending > 0 ? 'bg-danger' : 'bg-success'}">${formatCurrency(pending)}</span>
        </div>
      </div>
    `;
  }
}

function renderProductGrid(products = allProducts) {
  const container = document.getElementById('posProductGrid');
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = `<div class="col-12 text-center py-4 text-muted">No matching dairy products found.</div>`;
    return;
  }

  let html = '';
  products.forEach(p => {
    const isOut = p.current_stock <= 0;
    const isLow = p.current_stock > 0 && p.current_stock <= p.min_stock_level;

    let stockTag = `<span class="text-success fw-semibold"><i class="bi bi-box-seam"></i> ${p.current_stock} pkts</span>`;
    if (isOut) stockTag = `<span class="text-danger fw-bold"><i class="bi bi-x-circle"></i> Out</span>`;
    else if (isLow) stockTag = `<span class="text-warning fw-bold"><i class="bi bi-exclamation-triangle"></i> Low (${p.current_stock})</span>`;

    html += `
      <div class="col-6 col-md-4 col-lg-4 mb-3">
        <div class="pos-product-card ${isOut ? 'out-of-stock' : ''}" onclick="addToCart(${p.id})">
          <div>
            <span class="pos-brand-tag">${p.brand}</span>
            <div class="pos-prod-name">${p.product_name}</div>
          </div>
          <div class="pos-prod-footer">
            <div class="pos-prod-price">${formatCurrency(p.selling_price)}</div>
            <div class="pos-stock-tag">${stockTag}</div>
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function addToCart(productId) {
  const prod = allProducts.find(p => p.id === productId);
  if (!prod) return;

  if (prod.current_stock <= 0) {
    showToast(`"${prod.product_name}" is currently out of stock!`, 'warning');
    return;
  }

  const existing = currentCart.find(item => item.product_id === productId);
  if (existing) {
    if (existing.quantity >= prod.current_stock) {
      showToast(`Cannot add more than available stock (${prod.current_stock})`, 'warning');
      return;
    }
    existing.quantity += 1;
    existing.total_price = existing.quantity * existing.unit_price;
  } else {
    currentCart.push({
      product_id: prod.id,
      product_name: prod.product_name,
      brand: prod.brand,
      unit_price: prod.selling_price,
      quantity: 1,
      total_price: prod.selling_price,
      max_stock: prod.current_stock
    });
  }

  updateCartDisplay();
}

function updateCartItemQty(productId, delta) {
  const item = currentCart.find(i => i.product_id === productId);
  if (!item) return;

  const newQty = item.quantity + delta;
  if (newQty <= 0) {
    removeFromCart(productId);
    return;
  }

  if (newQty > item.max_stock) {
    showToast(`Maximum available stock is ${item.max_stock}`, 'warning');
    return;
  }

  item.quantity = newQty;
  item.total_price = item.quantity * item.unit_price;
  updateCartDisplay();
}

function removeFromCart(productId) {
  currentCart = currentCart.filter(i => i.product_id !== productId);
  updateCartDisplay();
}

function clearCart() {
  if (currentCart.length === 0) return;
  if (confirm('Clear all items from current bill?')) {
    currentCart = [];
    updateCartDisplay();
  }
}

function calculateSubtotal() {
  return currentCart.reduce((sum, item) => sum + item.total_price, 0);
}

function updateCartDisplay() {
  const container = document.getElementById('posCartItemsContainer');
  const countBadge = document.getElementById('posCartCountBadge');
  const subtotalEl = document.getElementById('posSubtotal');
  const grandTotalEl = document.getElementById('posGrandTotal');
  const paidInput = document.getElementById('posPaidAmount');
  const checkoutBtn = document.getElementById('posCompleteSaleBtn');

  if (!container) return;

  const totalItemsCount = currentCart.reduce((sum, i) => sum + i.quantity, 0);
  if (countBadge) countBadge.textContent = `${totalItemsCount} items`;

  if (currentCart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-cart-x fs-1 d-block mb-2 text-light"></i>
        <span>No items selected yet.</span><br>
        <small class="text-muted">Click any milk product on the left to add to bill.</small>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = '₹0.00';
    if (grandTotalEl) grandTotalEl.textContent = '₹0.00';
    if (paidInput) paidInput.value = 0;
    if (checkoutBtn) checkoutBtn.disabled = true;
    calculateTotals();
    return;
  }

  if (checkoutBtn) checkoutBtn.disabled = false;

  let html = '';
  currentCart.forEach(item => {
    html += `
      <div class="cart-item-row">
        <div class="flex-grow-1 pe-2">
          <div class="fw-bold text-dark" style="font-size: 0.88rem;">${item.product_name}</div>
          <div class="small text-muted">${formatCurrency(item.unit_price)} each</div>
        </div>
        <div class="cart-qty-control me-3">
          <button class="cart-qty-btn" onclick="updateCartItemQty(${item.product_id}, -1)">-</button>
          <span class="cart-qty-val">${item.quantity}</span>
          <button class="cart-qty-btn" onclick="updateCartItemQty(${item.product_id}, 1)">+</button>
        </div>
        <div class="text-end" style="min-width: 70px;">
          <div class="fw-bold text-dark">${formatCurrency(item.total_price)}</div>
        </div>
        <button class="btn btn-link text-danger p-0 ms-2" onclick="removeFromCart(${item.product_id})" title="Remove">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    `;
  });

  container.innerHTML = html;
  calculateTotals();
}

function calculateTotals() {
  const subtotal = calculateSubtotal();
  const discount = parseFloat(document.getElementById('posDiscount')?.value) || 0;
  const grandTotal = Math.max(0, subtotal - discount);

  const subtotalEl = document.getElementById('posSubtotal');
  const grandTotalEl = document.getElementById('posGrandTotal');
  const paidInput = document.getElementById('posPaidAmount');
  const pendingEl = document.getElementById('posPendingBalance');

  if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
  if (grandTotalEl) grandTotalEl.textContent = formatCurrency(grandTotal);

  if (paidInput && (!paidInput.value || paidInput.dataset.autoFilled === 'true')) {
    const mode = document.getElementById('posPaymentMode')?.value;
    if (mode !== 'CREDIT') {
      paidInput.value = grandTotal;
      paidInput.dataset.autoFilled = 'true';
    }
  }

  const paidAmount = parseFloat(paidInput?.value) || 0;
  const pendingAmount = Math.max(0, grandTotal - paidAmount);

  if (pendingEl) {
    pendingEl.textContent = formatCurrency(pendingAmount);
    pendingEl.className = pendingAmount > 0 ? 'fw-bold text-danger' : 'fw-bold text-success';
  }
}

function setFullPaid() {
  const subtotal = calculateSubtotal();
  const discount = parseFloat(document.getElementById('posDiscount')?.value) || 0;
  const grandTotal = Math.max(0, subtotal - discount);
  const paidInput = document.getElementById('posPaidAmount');
  if (paidInput) {
    paidInput.value = grandTotal;
    paidInput.dataset.autoFilled = 'false';
  }
  calculateTotals();
}

function handleCompleteSale(shouldPrint = false) {
  if (currentCart.length === 0) {
    showToast('Cannot complete an empty bill!', 'warning');
    return;
  }

  const subtotal = calculateSubtotal();
  const discount = parseFloat(document.getElementById('posDiscount')?.value) || 0;
  const grandTotal = Math.max(0, subtotal - discount);
  const paidAmount = parseFloat(document.getElementById('posPaidAmount')?.value) || 0;
  const paymentMode = document.getElementById('posPaymentMode')?.value || 'CASH';
  const notes = document.getElementById('posNotes')?.value.trim() || '';

  const custSelect = document.getElementById('posCustomerSelect');
  const custId = custSelect?.value ? Number(custSelect.value) : null;
  let custName = 'Counter Customer (Walk-in)';
  let custMobile = '-';

  if (custId) {
    const cust = allCustomers.find(c => c.id === custId);
    if (cust) {
      custName = cust.customer_name;
      custMobile = cust.mobile_number;
    }
  }

  const saleData = {
    customer_id: custId,
    customer_name: custName,
    customer_mobile: custMobile,
    items: currentCart.map(item => ({
      product_id: item.product_id,
      product_name: item.product_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.total_price
    })),
    subtotal_amount: subtotal,
    discount_amount: discount,
    grand_total: grandTotal,
    paid_amount: paidAmount,
    payment_mode: paymentMode,
    notes: notes
  };

  const newSale = window.ajanaDataStore.recordSale(saleData);
  showToast(`Bill ${newSale.invoice_number} created successfully! Stock updated.`, 'success');

  // Reset Cart
  currentCart = [];
  document.getElementById('posNotes').value = '';
  document.getElementById('posDiscount').value = 0;
  document.getElementById('posCustomerSelect').value = '';
  handleCustomerChange();
  updateCartDisplay();

  // Reload products with latest stock
  allProducts = window.ajanaDataStore.getProducts();
  allCustomers = window.ajanaDataStore.getCustomers();
  renderProductGrid();
  populateCustomerSelect();
  updateSidebarBadges();

  if (shouldPrint) {
    // Redirect to bill view with print modal
    setTimeout(() => {
      window.location.href = `billing.html?invoice=${newSale.invoice_number}&autoprint=1`;
    }, 600);
  }
}
