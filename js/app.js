/**
 * AJANA MILK AGENCY - CORE DATA ENGINE & SHARED UTILITIES
 * Pure JavaScript + localStorage persistence layer
 * Modular and ready for future Java Spring Boot + MySQL backend connection
 */

const AJANA_STORAGE_KEY = 'ajana_milk_agency_saas_v2';

// Dynamic Date Helper (returns YYYY-MM-DD string offset from today)
function getDateOffset(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split('T')[0];
}

// Initial Realistic Demo Dataset for Milk Agency Owner
function generateInitialData() {
  const today = getDateOffset(0);
  const day1 = getDateOffset(-1);
  const day2 = getDateOffset(-2);
  const day3 = getDateOffset(-3);
  const day4 = getDateOffset(-4);
  const day5 = getDateOffset(-5);
  const day6 = getDateOffset(-6);

  return {
    products: [
      { id: 1, name: 'Amul Milk 500ml', brand: 'Amul', category: 'Milk', unit: '500ml', rate: 30.00, cost_price: 26.50, opening_stock: 120 },
      { id: 2, name: 'Amul Milk 1L', brand: 'Amul', category: 'Milk', unit: '1L', rate: 66.00, cost_price: 61.00, opening_stock: 70 },
      { id: 3, name: 'Gokul Milk 500ml', brand: 'Gokul', category: 'Milk', unit: '500ml', rate: 33.00, cost_price: 29.00, opening_stock: 90 },
      { id: 4, name: 'Gokul Milk 1L', brand: 'Gokul', category: 'Milk', unit: '1L', rate: 68.00, cost_price: 63.00, opening_stock: 60 },
      { id: 5, name: 'Curd', brand: 'Amul', category: 'Curd', unit: '400g', rate: 35.00, cost_price: 30.00, opening_stock: 50 },
      { id: 6, name: 'Buttermilk', brand: 'Amul', category: 'Buttermilk', unit: '200ml', rate: 15.00, cost_price: 12.00, opening_stock: 80 }
    ],
    customers: [
      { id: 1, name: 'Ramesh Patil', mobile: '9822011223', address: 'Flat 402, Shanti Heights, Station Road', pending_amount: 350.00 },
      { id: 2, name: 'Suresh Jadhav', mobile: '9890123456', address: 'Shop 12, Main Market', pending_amount: 800.00 },
      { id: 3, name: 'Amit Shah', mobile: '9765432109', address: 'B-14, Green Park Society', pending_amount: 0.00 },
      { id: 4, name: 'Prakash More', mobile: '9823145678', address: 'Near Ganpati Temple', pending_amount: 1200.00 },
      { id: 5, name: 'Ganesh Pawar', mobile: '9921345678', address: 'Galli No. 4, Old Town', pending_amount: 0.00 },
      { id: 6, name: 'Anita Deshmukh', mobile: '9850123789', address: 'Society Wing A-12', pending_amount: 0.00 },
      { id: 7, name: 'Hotel Raj Classic', mobile: '9823001122', address: 'Bus Stand Chowk', pending_amount: 1500.00 },
      { id: 8, name: 'Sai Kirana Stores', mobile: '9890456123', address: 'Market Yard Road', pending_amount: 500.00 }
    ],
    stock_entries: [
      { id: 1, date: today, product_id: 1, product_name: 'Amul Milk 500ml', quantity: 50, supplier: 'Amul Dairy Depot' },
      { id: 2, date: today, product_id: 2, product_name: 'Amul Milk 1L', quantity: 30, supplier: 'Amul Dairy Depot' },
      { id: 3, date: today, product_id: 3, product_name: 'Gokul Milk 500ml', quantity: 40, supplier: 'Gokul Milk Dist.' },
      { id: 4, date: day1, product_id: 1, product_name: 'Amul Milk 500ml', quantity: 60, supplier: 'Amul Dairy Depot' },
      { id: 5, date: day2, product_id: 5, product_name: 'Curd', quantity: 25, supplier: 'Amul Dairy Depot' }
    ],
    sales: [
      // Today's Sales (Totals ~ ₹4,850, Milk sold ~ 125L)
      {
        id: 1,
        invoice_no: 'INV-2026-101',
        date: today,
        time: '06:30 AM',
        customer_id: 1,
        customer_name: 'Ramesh Patil',
        customer_mobile: '9822011223',
        items: [
          { product_id: 1, product_name: 'Amul Milk 500ml', quantity: 5, rate: 30.00, amount: 150.00 },
          { product_id: 5, product_name: 'Curd', quantity: 2, rate: 35.00, amount: 70.00 }
        ],
        total_amount: 220.00,
        payment_status: 'Paid',
        payment_mode: 'Cash',
        notes: 'Morning home delivery'
      },
      {
        id: 2,
        invoice_no: 'INV-2026-102',
        date: today,
        time: '07:15 AM',
        customer_id: 7,
        customer_name: 'Hotel Raj Classic',
        customer_mobile: '9823001122',
        items: [
          { product_id: 2, product_name: 'Amul Milk 1L', quantity: 25, rate: 66.00, amount: 1650.00 },
          { product_id: 4, product_name: 'Gokul Milk 1L', quantity: 20, rate: 68.00, amount: 1360.00 }
        ],
        total_amount: 3010.00,
        payment_status: 'Pending',
        payment_mode: 'Credit',
        notes: 'Morning tea batch crates'
      },
      {
        id: 3,
        invoice_no: 'INV-2026-103',
        date: today,
        time: '08:00 AM',
        customer_id: 2,
        customer_name: 'Suresh Jadhav',
        customer_mobile: '9890123456',
        items: [
          { product_id: 1, product_name: 'Amul Milk 500ml', quantity: 4, rate: 30.00, amount: 120.00 },
          { product_id: 6, product_name: 'Buttermilk', quantity: 4, rate: 15.00, amount: 60.00 }
        ],
        total_amount: 180.00,
        payment_status: 'Paid',
        payment_mode: 'UPI',
        notes: 'GPay payment'
      },
      {
        id: 4,
        invoice_no: 'INV-2026-104',
        date: today,
        time: '08:45 AM',
        customer_id: 3,
        customer_name: 'Amit Shah',
        customer_mobile: '9765432109',
        items: [
          { product_id: 3, product_name: 'Gokul Milk 500ml', quantity: 6, rate: 33.00, amount: 198.00 },
          { product_id: 5, product_name: 'Curd', quantity: 3, rate: 35.00, amount: 105.00 }
        ],
        total_amount: 303.00,
        payment_status: 'Paid',
        payment_mode: 'Cash',
        notes: 'Counter purchase'
      },
      {
        id: 5,
        invoice_no: 'INV-2026-105',
        date: today,
        time: '09:30 AM',
        customer_id: 8,
        customer_name: 'Sai Kirana Stores',
        customer_mobile: '9890456123',
        items: [
          { product_id: 1, product_name: 'Amul Milk 500ml', quantity: 20, rate: 30.00, amount: 600.00 },
          { product_id: 6, product_name: 'Buttermilk', quantity: 15, rate: 15.00, amount: 225.00 },
          { product_id: 2, product_name: 'Amul Milk 1L', quantity: 4, rate: 66.00, amount: 264.00 }
        ],
        total_amount: 1089.00,
        payment_status: 'Paid',
        payment_mode: 'UPI',
        notes: 'Resale stock'
      },
      {
        id: 6,
        invoice_no: 'INV-2026-106',
        date: today,
        time: '10:15 AM',
        customer_id: 5,
        customer_name: 'Ganesh Pawar',
        customer_mobile: '9921345678',
        items: [
          { product_id: 3, product_name: 'Gokul Milk 500ml', quantity: 1, rate: 33.00, amount: 33.00 },
          { product_id: 6, product_name: 'Buttermilk', quantity: 1, rate: 15.00, amount: 15.00 }
        ],
        total_amount: 48.00,
        payment_status: 'Paid',
        payment_mode: 'Cash',
        notes: 'Counter walk-in'
      },

      // Past 6 Days Records (for History & Chart verification)
      {
        id: 7,
        invoice_no: 'INV-2026-095',
        date: day1,
        time: '07:00 AM',
        customer_id: 1,
        customer_name: 'Ramesh Patil',
        customer_mobile: '9822011223',
        items: [{ product_id: 1, product_name: 'Amul Milk 500ml', quantity: 5, rate: 30.00, amount: 150.00 }],
        total_amount: 150.00,
        payment_status: 'Paid',
        payment_mode: 'Cash',
        notes: 'Daily milk'
      },
      {
        id: 8,
        invoice_no: 'INV-2026-094',
        date: day1,
        time: '07:30 AM',
        customer_id: 7,
        customer_name: 'Hotel Raj Classic',
        customer_mobile: '9823001122',
        items: [
          { product_id: 2, product_name: 'Amul Milk 1L', quantity: 30, rate: 66.00, amount: 1980.00 },
          { product_id: 4, product_name: 'Gokul Milk 1L', quantity: 30, rate: 68.00, amount: 2040.00 }
        ],
        total_amount: 4020.00,
        payment_status: 'Paid',
        payment_mode: 'Bank Transfer',
        notes: 'Cleared via NEFT'
      },
      {
        id: 9,
        invoice_no: 'INV-2026-090',
        date: day2,
        time: '08:00 AM',
        customer_id: 2,
        customer_name: 'Suresh Jadhav',
        customer_mobile: '9890123456',
        items: [{ product_id: 2, product_name: 'Amul Milk 1L', quantity: 2, rate: 66.00, amount: 132.00 }],
        total_amount: 132.00,
        payment_status: 'Pending',
        payment_mode: 'Credit',
        notes: 'Unpaid'
      },
      {
        id: 10,
        invoice_no: 'INV-2026-085',
        date: day3,
        time: '07:45 AM',
        customer_id: 3,
        customer_name: 'Amit Shah',
        customer_mobile: '9765432109',
        items: [{ product_id: 5, product_name: 'Curd', quantity: 3, rate: 35.00, amount: 105.00 }],
        total_amount: 105.00,
        payment_status: 'Paid',
        payment_mode: 'Cash',
        notes: 'Dahi purchase'
      },
      {
        id: 11,
        invoice_no: 'INV-2026-079',
        date: day4,
        time: '08:15 AM',
        customer_id: 4,
        customer_name: 'Prakash More',
        customer_mobile: '9823145678',
        items: [
          { product_id: 1, product_name: 'Amul Milk 500ml', quantity: 10, rate: 30.00, amount: 300.00 },
          { product_id: 3, product_name: 'Gokul Milk 500ml', quantity: 10, rate: 33.00, amount: 330.00 }
        ],
        total_amount: 630.00,
        payment_status: 'Pending',
        payment_mode: 'Credit',
        notes: 'Add to ledger'
      },
      {
        id: 12,
        invoice_no: 'INV-2026-072',
        date: day5,
        time: '07:20 AM',
        customer_id: 6,
        customer_name: 'Anita Deshmukh',
        customer_mobile: '9850123789',
        items: [{ product_id: 1, product_name: 'Amul Milk 500ml', quantity: 2, rate: 30.00, amount: 60.00 }],
        total_amount: 60.00,
        payment_status: 'Paid',
        payment_mode: 'UPI',
        notes: 'Monthly member'
      },
      {
        id: 13,
        invoice_no: 'INV-2026-065',
        date: day6,
        time: '09:00 AM',
        customer_id: 8,
        customer_name: 'Sai Kirana Stores',
        customer_mobile: '9890456123',
        items: [{ product_id: 2, product_name: 'Amul Milk 1L', quantity: 15, rate: 66.00, amount: 990.00 }],
        total_amount: 990.00,
        payment_status: 'Paid',
        payment_mode: 'Cash',
        notes: 'Morning crates'
      }
    ]
  };
}

// Data Store Class
class AjanaMilkStore {
  constructor() {
    this.init();
  }

  init() {
    const raw = localStorage.getItem(AJANA_STORAGE_KEY);
    if (!raw) {
      this.save(generateInitialData());
    }
  }

  get() {
    try {
      const raw = localStorage.getItem(AJANA_STORAGE_KEY);
      return raw ? JSON.parse(raw) : generateInitialData();
    } catch (e) {
      console.error('Data Store Read Error:', e);
      return generateInitialData();
    }
  }

  save(data) {
    try {
      localStorage.setItem(AJANA_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Data Store Save Error:', e);
    }
  }

  reset() {
    const initial = generateInitialData();
    this.save(initial);
    return initial;
  }

  // --- PRODUCTS ---
  getProducts() {
    return this.get().products || [];
  }

  getProductById(id) {
    return this.getProducts().find(p => p.id === Number(id));
  }

  // --- CUSTOMERS ---
  getCustomers() {
    return this.get().customers || [];
  }

  getCustomerById(id) {
    return this.getCustomers().find(c => c.id === Number(id));
  }

  saveCustomer(customerData) {
    const data = this.get();
    if (customerData.id) {
      const idx = data.customers.findIndex(c => c.id === Number(customerData.id));
      if (idx !== -1) {
        data.customers[idx] = { ...data.customers[idx], ...customerData };
      }
    } else {
      const newId = data.customers.length > 0 ? Math.max(...data.customers.map(c => c.id)) + 1 : 1;
      data.customers.push({
        id: newId,
        name: customerData.name.trim(),
        mobile: customerData.mobile.trim(),
        address: customerData.address ? customerData.address.trim() : '',
        pending_amount: parseFloat(customerData.pending_amount) || 0
      });
    }
    this.save(data);
    return true;
  }

  deleteCustomer(id) {
    const data = this.get();
    data.customers = data.customers.filter(c => c.id !== Number(id));
    this.save(data);
    return true;
  }

  collectCustomerPayment(customerId, amountPaid) {
    const data = this.get();
    const cust = data.customers.find(c => c.id === Number(customerId));
    if (cust) {
      cust.pending_amount = Math.max(0, (parseFloat(cust.pending_amount) || 0) - parseFloat(amountPaid));
      this.save(data);
      return true;
    }
    return false;
  }

  // --- SALES & FAST POS ---
  getSales() {
    const sales = this.get().sales || [];
    // Sort descending by date and ID
    return sales.sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id);
  }

  getSaleById(id) {
    return this.getSales().find(s => s.id === Number(id) || s.invoice_no === id);
  }

  saveSale(saleData) {
    const data = this.get();
    const newId = data.sales.length > 0 ? Math.max(...data.sales.map(s => s.id)) + 1 : 1;
    const invoiceNo = `INV-2026-${String(newId).padStart(3, '0')}`;

    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const timeFormatted = `${hours % 12 || 12}:${minutes} ${ampm}`;

    // Auto-create customer if name provided but not selected from dropdown
    let customerId = saleData.customer_id ? Number(saleData.customer_id) : null;
    let customerName = saleData.customer_name ? saleData.customer_name.trim() : 'Counter Customer';
    let customerMobile = saleData.customer_mobile ? saleData.customer_mobile.trim() : '';

    if (!customerId && customerName && customerName !== 'Counter Customer') {
      const existingCust = data.customers.find(c => c.name.toLowerCase() === customerName.toLowerCase());
      if (existingCust) {
        customerId = existingCust.id;
        customerMobile = customerMobile || existingCust.mobile;
      } else {
        const newCustId = data.customers.length > 0 ? Math.max(...data.customers.map(c => c.id)) + 1 : 1;
        data.customers.push({
          id: newCustId,
          name: customerName,
          mobile: customerMobile || '',
          address: '',
          pending_amount: 0
        });
        customerId = newCustId;
      }
    }

    const totalAmount = parseFloat(saleData.total_amount) || 0;
    const isPending = saleData.payment_status === 'Pending';

    const newSale = {
      id: newId,
      invoice_no: invoiceNo,
      date: saleData.date || now.toISOString().split('T')[0],
      time: timeFormatted,
      customer_id: customerId,
      customer_name: customerName,
      customer_mobile: customerMobile,
      items: saleData.items || [],
      total_amount: totalAmount,
      payment_status: saleData.payment_status || 'Paid',
      payment_mode: saleData.payment_mode || (isPending ? 'Credit' : 'Cash'),
      notes: saleData.notes || ''
    };

    data.sales.unshift(newSale);

    // 1. Automatically update customer pending balance if Pending
    if (customerId && isPending) {
      const custIdx = data.customers.findIndex(c => c.id === customerId);
      if (custIdx !== -1) {
        data.customers[custIdx].pending_amount = (parseFloat(data.customers[custIdx].pending_amount) || 0) + totalAmount;
      }
    }

    this.save(data);
    return newSale;
  }

  editSale(saleId, updatedSaleData) {
    const data = this.get();
    const idx = data.sales.findIndex(s => s.id === Number(saleId));
    if (idx === -1) return false;

    const oldSale = data.sales[idx];
    // Revert old pending balance if old was pending
    if (oldSale.customer_id && oldSale.payment_status === 'Pending') {
      const custIdx = data.customers.findIndex(c => c.id === oldSale.customer_id);
      if (custIdx !== -1) {
        data.customers[custIdx].pending_amount = Math.max(0, (parseFloat(data.customers[custIdx].pending_amount) || 0) - oldSale.total_amount);
      }
    }

    const totalAmount = parseFloat(updatedSaleData.total_amount) || oldSale.total_amount;
    const newStatus = updatedSaleData.payment_status || oldSale.payment_status;

    data.sales[idx] = {
      ...oldSale,
      ...updatedSaleData,
      total_amount: totalAmount,
      payment_status: newStatus
    };

    // Apply new pending balance if new status is pending
    if (data.sales[idx].customer_id && newStatus === 'Pending') {
      const custIdx = data.customers.findIndex(c => c.id === data.sales[idx].customer_id);
      if (custIdx !== -1) {
        data.customers[custIdx].pending_amount = (parseFloat(data.customers[custIdx].pending_amount) || 0) + totalAmount;
      }
    }

    this.save(data);
    return true;
  }

  deleteSale(saleId) {
    const data = this.get();
    const sale = data.sales.find(s => s.id === Number(saleId));
    if (!sale) return false;

    // If sale was pending, deduct pending amount from customer
    if (sale.customer_id && sale.payment_status === 'Pending') {
      const custIdx = data.customers.findIndex(c => c.id === sale.customer_id);
      if (custIdx !== -1) {
        data.customers[custIdx].pending_amount = Math.max(0, (parseFloat(data.customers[custIdx].pending_amount) || 0) - sale.total_amount);
      }
    }

    data.sales = data.sales.filter(s => s.id !== Number(saleId));
    this.save(data);
    return true;
  }

  // --- STOCK MANAGEMENT ---
  addStock(productId, quantity, supplier = 'Dairy Depot') {
    const data = this.get();
    const prod = data.products.find(p => p.id === Number(productId));
    if (!prod) return false;

    const today = new Date().toISOString().split('T')[0];
    const newId = data.stock_entries && data.stock_entries.length > 0
      ? Math.max(...data.stock_entries.map(s => s.id)) + 1
      : 1;

    data.stock_entries = data.stock_entries || [];
    data.stock_entries.unshift({
      id: newId,
      date: today,
      product_id: Number(productId),
      product_name: prod.name,
      quantity: parseInt(quantity) || 0,
      supplier: supplier || 'Dairy Depot'
    });

    this.save(data);
    return true;
  }

  // Calculates today's stock: Opening, Added, Sold, Remaining = Opening + Added - Sold
  getStockSummary() {
    const data = this.get();
    const today = new Date().toISOString().split('T')[0];

    return data.products.map(prod => {
      // Added today
      const addedToday = (data.stock_entries || [])
        .filter(s => s.product_id === prod.id && s.date === today)
        .reduce((sum, s) => sum + Number(s.quantity), 0);

      // Sold today from sales records
      let soldToday = 0;
      (data.sales || [])
        .filter(s => s.date === today)
        .forEach(sale => {
          if (Array.isArray(sale.items)) {
            sale.items.forEach(item => {
              if (item.product_id === prod.id) {
                soldToday += Number(item.quantity);
              }
            });
          }
        });

      const opening = Number(prod.opening_stock || 100);
      const remaining = opening + addedToday - soldToday;

      return {
        id: prod.id,
        name: prod.name,
        brand: prod.brand,
        category: prod.category,
        unit: prod.unit,
        rate: prod.rate,
        opening_stock: opening,
        added: addedToday,
        sold: soldToday,
        remaining: Math.max(0, remaining)
      };
    });
  }

  // --- DASHBOARD METRICS ---
  calculateDashboard() {
    const data = this.get();
    const today = new Date().toISOString().split('T')[0];

    // 1. Today's Sales (₹)
    const todaySalesList = (data.sales || []).filter(s => s.date === today);
    const todaySalesTotal = todaySalesList.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);

    // 2. Milk Sold (Calculated in Litres for 500ml/1L products)
    let totalMilkLiters = 0;
    todaySalesList.forEach(sale => {
      if (Array.isArray(sale.items)) {
        sale.items.forEach(item => {
          const prod = data.products.find(p => p.id === Number(item.product_id));
          if (prod && prod.category === 'Milk') {
            if (prod.unit === '500ml') {
              totalMilkLiters += (Number(item.quantity) * 0.5);
            } else if (prod.unit === '1L') {
              totalMilkLiters += Number(item.quantity);
            }
          }
        });
      }
    });

    // 3. Customers Count
    const totalCustomers = (data.customers || []).length;

    // 4. Pending Amount (Total from all customers)
    const totalPending = (data.customers || []).reduce((sum, c) => sum + Number(c.pending_amount || 0), 0);

    return {
      todaySalesTotal,
      todayMilkSoldLiters: Math.round(totalMilkLiters),
      totalCustomers,
      totalPending,
      todayOrdersCount: todaySalesList.length
    };
  }

  // --- DATE FILTER HELPER ---
  getSalesByFilter(filterType = 'TODAY', customDate = '', customStart = '', customEnd = '') {
    const allSales = this.getSales();
    const today = getDateOffset(0);
    const yesterday = getDateOffset(-1);
    const last7DaysStart = getDateOffset(-6);

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    switch (filterType) {
      case 'TODAY':
        return allSales.filter(s => s.date === today);
      case 'YESTERDAY':
        return allSales.filter(s => s.date === yesterday);
      case 'LAST_7_DAYS':
        return allSales.filter(s => s.date >= last7DaysStart && s.date <= today);
      case 'THIS_MONTH':
        return allSales.filter(s => s.date >= firstDayOfMonth && s.date <= today);
      case 'CUSTOM_DATE':
        return customDate ? allSales.filter(s => s.date === customDate) : allSales;
      case 'CUSTOM_RANGE':
        if (customStart && customEnd) {
          return allSales.filter(s => s.date >= customStart && s.date <= customEnd);
        }
        return allSales;
      default:
        return allSales;
    }
  }

  // --- CUSTOMER HISTORY ---
  getCustomerHistory(customerId, dateFilter = 'ALL') {
    const allSales = this.getSales().filter(s => s.customer_id === Number(customerId));
    const today = getDateOffset(0);
    const last7DaysStart = getDateOffset(-6);
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    let filteredSales = allSales;
    if (dateFilter === 'LAST_7_DAYS') {
      filteredSales = allSales.filter(s => s.date >= last7DaysStart && s.date <= today);
    } else if (dateFilter === 'THIS_MONTH') {
      filteredSales = allSales.filter(s => s.date >= firstDayOfMonth && s.date <= today);
    }

    const totalPurchase = filteredSales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    const totalPaid = filteredSales.filter(s => s.payment_status === 'Paid').reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    const totalPending = filteredSales.filter(s => s.payment_status === 'Pending').reduce((sum, s) => sum + Number(s.total_amount || 0), 0);

    return {
      sales: filteredSales,
      totalPurchase,
      totalPaid,
      totalPending
    };
  }

  // --- REPORTS AGGREGATOR ---
  getReportsSummary(filterType = 'LAST_7_DAYS', customDate = '') {
    const sales = this.getSalesByFilter(filterType, customDate);

    const totalSales = sales.reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    let totalItemsCount = 0;
    sales.forEach(s => {
      if (Array.isArray(s.items)) {
        s.items.forEach(i => totalItemsCount += Number(i.quantity));
      }
    });

    const totalPaid = sales.filter(s => s.payment_status === 'Paid').reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
    const totalPending = sales.filter(s => s.payment_status === 'Pending').reduce((sum, s) => sum + Number(s.total_amount || 0), 0);

    // 7 Days Chart Trend Data (Day-by-Day)
    const chartLabels = [];
    const chartSales = [];

    for (let i = 6; i >= 0; i--) {
      const dateStr = getDateOffset(-i);
      const d = new Date(dateStr + 'T00:00:00');
      const dayName = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
      chartLabels.push(dayName);

      const dayTotal = (this.get().sales || [])
        .filter(s => s.date === dateStr)
        .reduce((sum, s) => sum + Number(s.total_amount || 0), 0);
      chartSales.push(dayTotal);
    }

    return {
      salesCount: sales.length,
      totalSales,
      totalItemsCount,
      totalPaid,
      totalPending,
      chartLabels,
      chartSales
    };
  }
}

// Global Singleton Instance
window.ajanaStore = new AjanaMilkStore();

// UI Formatters & Helpers
function formatRupee(amount) {
  const num = Number(amount || 0);
  return '₹ ' + num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function formatDateDisplay(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

function showToast(message, type = 'success', duration = 3000) {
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

  toast.innerHTML = `
    <i class="bi ${icon} fs-5"></i>
    <div class="flex-grow-1 fw-bold">${message}</div>
    <button type="button" class="btn-close btn-sm" aria-label="Close" style="font-size: 0.65rem;"></button>
  `;

  const closeBtn = toast.querySelector('.btn-close');
  closeBtn.addEventListener('click', () => toast.remove());

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Navigation & Active State Handling
document.addEventListener('DOMContentLoaded', () => {
  // Update Live Top Date
  const dateEls = document.querySelectorAll('.live-today-date');
  const now = new Date();
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const formattedToday = now.toLocaleDateString('en-IN', options);
  dateEls.forEach(el => el.textContent = formattedToday);

  // Set Active Nav Link
  const currentPath = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.sidebar-nav-link, .mobile-nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === 'index.html' && href === 'dashboard.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Mobile sidebar toggle
  const toggleBtn = document.getElementById('mobileSidebarToggle');
  const sidebar = document.querySelector('.app-sidebar');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('show');
    });
  }
});

// Demo Data Reset Helper
function resetDemoDataWithConfirm() {
  if (confirm('Reset demo data to original realistic sample records?')) {
    window.ajanaStore.reset();
    showToast('Demo data restored successfully ✓', 'success');
    setTimeout(() => window.location.reload(), 600);
  }
}
