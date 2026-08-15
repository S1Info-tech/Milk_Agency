/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Products Management Module Controller
 */

let currentProductsList = [];
let editingProductId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  initEventListeners();
});

function initEventListeners() {
  const searchInput = document.getElementById('searchProductInput');
  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }

  const brandFilter = document.getElementById('filterBrand');
  if (brandFilter) {
    brandFilter.addEventListener('change', applyFilters);
  }

  const categoryFilter = document.getElementById('filterCategory');
  if (categoryFilter) {
    categoryFilter.addEventListener('change', applyFilters);
  }

  const form = document.getElementById('productForm');
  if (form) {
    form.addEventListener('submit', handleSaveProduct);
  }

  // Margin calculation helper inside product modal
  const buyInput = document.getElementById('prodPurchasePrice');
  const sellInput = document.getElementById('prodSellingPrice');
  if (buyInput && sellInput) {
    [buyInput, sellInput].forEach(inp => {
      inp.addEventListener('input', updateMarginHelper);
    });
  }
}

function updateMarginHelper() {
  const buy = parseFloat(document.getElementById('prodPurchasePrice').value) || 0;
  const sell = parseFloat(document.getElementById('prodSellingPrice').value) || 0;
  const marginBadge = document.getElementById('productMarginPreview');
  if (!marginBadge) return;

  if (sell > 0 && sell >= buy) {
    const profit = sell - buy;
    const marginPct = ((profit / sell) * 100).toFixed(1);
    marginBadge.innerHTML = `<span class="text-success fw-bold">Profit: ₹${profit.toFixed(2)} (${marginPct}%)</span>`;
  } else if (sell > 0 && sell < buy) {
    marginBadge.innerHTML = `<span class="text-danger fw-bold">Warning: Selling below cost price!</span>`;
  } else {
    marginBadge.textContent = '';
  }
}

function loadProducts() {
  currentProductsList = window.ajanaDataStore.getProducts();
  applyFilters();
}

function applyFilters() {
  const searchQuery = (document.getElementById('searchProductInput')?.value || '').toLowerCase().trim();
  const selectedBrand = document.getElementById('filterBrand')?.value || 'ALL';
  const selectedCategory = document.getElementById('filterCategory')?.value || 'ALL';

  let filtered = currentProductsList.filter(prod => {
    const matchSearch =
      prod.product_name.toLowerCase().includes(searchQuery) ||
      prod.brand.toLowerCase().includes(searchQuery) ||
      prod.category.toLowerCase().includes(searchQuery);

    const matchBrand = selectedBrand === 'ALL' || prod.brand === selectedBrand;
    const matchCategory = selectedCategory === 'ALL' || prod.category === selectedCategory;

    return matchSearch && matchBrand && matchCategory;
  });

  renderProductsTable(filtered);
  updateProductsSummary(filtered);
}

function renderProductsTable(products) {
  const tbody = document.getElementById('productsTableBody');
  const mobileContainer = document.getElementById('productsMobileContainer');
  if (!tbody) return;

  if (products.length === 0) {
    const emptyRow = `
      <tr>
        <td colspan="8" class="text-center py-5 text-muted">
          <i class="bi bi-inbox fs-2 d-block mb-2"></i>
          No dairy products found matching your search criteria.
        </td>
      </tr>
    `;
    tbody.innerHTML = emptyRow;
    if (mobileContainer) mobileContainer.innerHTML = `<div class="text-center py-4 text-muted">No products found.</div>`;
    return;
  }

  let tableHtml = '';
  let mobileHtml = '';

  products.forEach((prod, index) => {
    const isLow = Number(prod.current_stock) <= Number(prod.min_stock_level);
    const isOut = Number(prod.current_stock) <= 0;

    let stockBadge = `<span class="badge-pill-custom badge-in-stock"><i class="bi bi-check-circle"></i> In Stock (${prod.current_stock})</span>`;
    if (isOut) {
      stockBadge = `<span class="badge-pill-custom badge-out-stock"><i class="bi bi-x-circle"></i> Out of Stock</span>`;
    } else if (isLow) {
      stockBadge = `<span class="badge-pill-custom badge-low-stock"><i class="bi bi-exclamation-triangle"></i> Low Stock (${prod.current_stock})</span>`;
    }

    const marginPct = prod.selling_price > 0
      ? (((prod.selling_price - prod.purchase_price) / prod.selling_price) * 100).toFixed(1)
      : 0;

    // Desktop Row
    tableHtml += `
      <tr>
        <td class="text-muted">${index + 1}</td>
        <td>
          <div class="fw-bold text-dark">${prod.product_name}</div>
          <small class="text-muted">${prod.unit_quantity} ${prod.unit}</small>
        </td>
        <td><span class="badge badge-pill-custom badge-brand">${prod.brand}</span></td>
        <td><span class="badge bg-light text-dark border">${formatCategory(prod.category)}</span></td>
        <td>${formatCurrency(prod.purchase_price)}</td>
        <td class="fw-bold text-dark">${formatCurrency(prod.selling_price)} <small class="text-success small fw-normal ms-1">(${marginPct}%)</small></td>
        <td>${stockBadge}</td>
        <td>
          <div class="btn-group btn-group-sm">
            <button class="btn btn-outline-secondary btn-sm" onclick="openEditProductModal(${prod.id})" title="Edit Product">
              <i class="bi bi-pencil"></i>
            </button>
            <a href="stock.html?prodId=${prod.id}" class="btn btn-outline-primary btn-sm" title="Add Stock">
              <i class="bi bi-plus-circle"></i> Stock
            </a>
            <button class="btn btn-outline-danger btn-sm" onclick="confirmDeleteProduct(${prod.id}, '${prod.product_name}')" title="Delete">
              <i class="bi bi-trash"></i>
            </button>
          </div>
        </td>
      </tr>
    `;

    // Mobile Card View
    mobileHtml += `
      <div class="card agency-card mb-3">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <span class="badge badge-pill-custom badge-brand mb-1">${prod.brand}</span>
              <h6 class="fw-bold mb-0">${prod.product_name}</h6>
              <small class="text-muted">${prod.unit_quantity} ${prod.unit} • ${formatCategory(prod.category)}</small>
            </div>
            <div>${stockBadge}</div>
          </div>
          <div class="d-flex justify-content-between align-items-center py-2 my-2 border-top border-bottom bg-light rounded px-2">
            <div>
              <span class="text-muted small d-block">Cost: ${formatCurrency(prod.purchase_price)}</span>
            </div>
            <div class="text-end">
              <span class="fw-bold fs-6 text-dark">${formatCurrency(prod.selling_price)}</span>
              <span class="text-success small fw-semibold d-block">${marginPct}% Margin</span>
            </div>
          </div>
          <div class="d-flex gap-2 justify-content-end mt-2">
            <a href="stock.html?prodId=${prod.id}" class="btn btn-sm btn-primary flex-grow-1">
              <i class="bi bi-plus-circle"></i> Inward Stock
            </a>
            <button class="btn btn-sm btn-outline-secondary" onclick="openEditProductModal(${prod.id})">
              <i class="bi bi-pencil"></i> Edit
            </button>
            <button class="btn btn-sm btn-outline-danger" onclick="confirmDeleteProduct(${prod.id}, '${prod.product_name}')">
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

function updateProductsSummary(products) {
  const totalCountEl = document.getElementById('totalProductsCount');
  if (totalCountEl) totalCountEl.textContent = products.length;

  const lowStockCountEl = document.getElementById('lowStockProductsCount');
  if (lowStockCountEl) {
    const lowCount = products.filter(p => Number(p.current_stock) <= Number(p.min_stock_level)).length;
    lowStockCountEl.textContent = lowCount;
  }
}

function formatCategory(cat) {
  if (!cat) return '-';
  return cat.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
}

// Modal Handlers
function openAddProductModal() {
  editingProductId = null;
  document.getElementById('productModalTitle').textContent = 'Add New Milk Product';
  document.getElementById('productForm').reset();
  document.getElementById('prodId').value = '';
  document.getElementById('productMarginPreview').textContent = '';

  const modalEl = document.getElementById('productModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

function openEditProductModal(id) {
  const prod = window.ajanaDataStore.getProductById(id);
  if (!prod) return;

  editingProductId = id;
  document.getElementById('productModalTitle').textContent = 'Edit Milk Product';
  document.getElementById('prodId').value = prod.id;
  document.getElementById('prodName').value = prod.product_name;
  document.getElementById('prodBrand').value = prod.brand;
  document.getElementById('prodCategory').value = prod.category;
  document.getElementById('prodUnit').value = prod.unit;
  document.getElementById('prodUnitQty').value = prod.unit_quantity;
  document.getElementById('prodPurchasePrice').value = prod.purchase_price;
  document.getElementById('prodSellingPrice').value = prod.selling_price;
  document.getElementById('prodCurrentStock').value = prod.current_stock;
  document.getElementById('prodMinStock').value = prod.min_stock_level;

  updateMarginHelper();

  const modalEl = document.getElementById('productModal');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modal.show();
}

function handleSaveProduct(e) {
  e.preventDefault();

  const id = document.getElementById('prodId').value;
  const productData = {
    id: id ? Number(id) : null,
    product_name: document.getElementById('prodName').value.trim(),
    brand: document.getElementById('prodBrand').value.trim(),
    category: document.getElementById('prodCategory').value,
    unit: document.getElementById('prodUnit').value,
    unit_quantity: parseFloat(document.getElementById('prodUnitQty').value) || 500,
    purchase_price: parseFloat(document.getElementById('prodPurchasePrice').value) || 0,
    selling_price: parseFloat(document.getElementById('prodSellingPrice').value) || 0,
    current_stock: parseInt(document.getElementById('prodCurrentStock').value) || 0,
    min_stock_level: parseInt(document.getElementById('prodMinStock').value) || 20
  };

  if (!productData.product_name || !productData.brand) {
    showToast('Please provide product name and brand', 'warning');
    return;
  }

  window.ajanaDataStore.saveProduct(productData);
  showToast(id ? 'Product updated successfully' : 'New milk product added successfully', 'success');

  const modalEl = document.getElementById('productModal');
  const modal = bootstrap.Modal.getInstance(modalEl);
  if (modal) modal.hide();

  loadProducts();
  updateSidebarBadges();
}

function confirmDeleteProduct(id, name) {
  if (confirm(`Are you sure you want to delete "${name}"?`)) {
    window.ajanaDataStore.deleteProduct(id);
    showToast(`Product "${name}" deleted`, 'info');
    loadProducts();
    updateSidebarBadges();
  }
}
