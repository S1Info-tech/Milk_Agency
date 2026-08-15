/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Common Application Utilities, Navigation & UI Helpers
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initDateDisplay();
  initAuthGuard();
  updateSidebarBadges();
});

// Format Currency to Indian Rupee (INR)
function formatCurrency(amount) {
  const num = Number(amount || 0);
  return '₹' + num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

// Format Date to friendly string (e.g. 15 Aug 2026)
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

// Global Custom Toast Notification
function showToast(message, type = 'success', duration = 3500) {
  let container = document.querySelector('.toast-container-custom');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container-custom';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `custom-toast ${type}`;

  let icon = 'bi-check-circle-fill text-success';
  if (type === 'error') icon = 'bi-exclamation-triangle-fill text-danger';
  if (type === 'warning') icon = 'bi-exclamation-circle-fill text-warning';
  if (type === 'info') icon = 'bi-info-circle-fill text-info';

  toast.innerHTML = `
    <i class="bi ${icon} fs-5"></i>
    <div class="flex-grow-1">${message}</div>
    <button type="button" class="btn-close btn-sm" aria-label="Close" style="font-size: 0.65rem;"></button>
  `;

  const closeBtn = toast.querySelector('.btn-close');
  closeBtn.addEventListener('click', () => toast.remove());

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Navigation & Sidebar Handlers
function initNavigation() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  // Highlight active sidebar links
  document.querySelectorAll('.sidebar-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'dashboard.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Highlight active mobile bottom nav links
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Sidebar toggle button (Mobile & Tablet)
  const toggleBtn = document.getElementById('sidebarToggleBtn');
  const sidebar = document.querySelector('.app-sidebar');
  let overlay = document.querySelector('.sidebar-overlay');

  if (!overlay && sidebar) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }

  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('show');
      if (overlay) overlay.classList.toggle('show');
    });
  }

  if (overlay && sidebar) {
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('show');
      overlay.classList.remove('show');
    });
  }

  // Logout Handlers
  document.querySelectorAll('.sidebar-logout-btn, .logout-action').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Are you sure you want to log out from Ajana Milk Agency?')) {
        const store = window.ajanaDataStore.getStore();
        if (store.user_session) {
          store.user_session.logged_in = false;
          window.ajanaDataStore.saveStore(store);
        }
        window.location.href = 'index.html';
      }
    });
  });
}

// Live Header Date Display
function initDateDisplay() {
  const dateElements = document.querySelectorAll('.current-live-date');
  const now = new Date();
  const formatted = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  dateElements.forEach(el => {
    el.textContent = formatted;
  });
}

// Basic Authentication Guard
function initAuthGuard() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const store = window.ajanaDataStore ? window.ajanaDataStore.getStore() : null;
  const isLoggedIn = store && store.user_session && store.user_session.logged_in;

  if (currentPage === 'index.html' || currentPage === '') {
    if (isLoggedIn) {
      window.location.href = 'dashboard.html';
    }
  } else {
    if (!isLoggedIn) {
      window.location.href = 'index.html';
    }
  }
}

// Sidebar badge counts (e.g. Low stock count)
function updateSidebarBadges() {
  if (!window.ajanaDataStore) return;
  const products = window.ajanaDataStore.getProducts();
  const lowStockCount = products.filter(p => Number(p.current_stock) <= Number(p.min_stock_level)).length;

  const lowStockBadges = document.querySelectorAll('.low-stock-count-badge');
  lowStockBadges.forEach(badge => {
    if (lowStockCount > 0) {
      badge.textContent = lowStockCount;
      badge.style.display = 'inline-block';
      badge.className = 'sidebar-badge bg-warning text-dark low-stock-count-badge';
    } else {
      badge.style.display = 'none';
    }
  });
}

// Reset Data Confirmation Helper
function confirmResetData() {
  if (confirm('⚠️ WARNING: This will reset all milk products, stock, sales invoices, and customer balances back to original sample data. Do you want to proceed?')) {
    window.ajanaDataStore.resetToDefaults();
    showToast('Database reset to demo data successfully!', 'success');
    setTimeout(() => {
      window.location.reload();
    }, 800);
  }
}
