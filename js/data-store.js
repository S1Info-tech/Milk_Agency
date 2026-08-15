/**
 * AJANA MILK AGENCY MANAGEMENT SYSTEM
 * Central Data Persistence & Business Logic Layer
 * Simulates Spring Boot REST API & persists reactive data to localStorage
 */

const AJANA_STORAGE_KEY = 'ajana_milk_agency_data_v1';

// Initial Realistic Seed Dataset for Ajana Milk Agency
const INITIAL_SEED_DATA = {
  products: [
    {
      id: 1,
      product_name: 'Amul Taaza Toned Milk 500ml',
      brand: 'Amul',
      category: 'TONED_MILK',
      unit: 'PACKET',
      unit_quantity: 500,
      purchase_price: 25.50,
      selling_price: 27.00,
      current_stock: 180,
      min_stock_level: 40,
      status: 'ACTIVE'
    },
    {
      id: 2,
      product_name: 'Amul Gold Full Cream Milk 1L',
      brand: 'Amul',
      category: 'FULL_CREAM_MILK',
      unit: 'PACKET',
      unit_quantity: 1000,
      purchase_price: 62.00,
      selling_price: 66.00,
      current_stock: 110,
      min_stock_level: 30,
      status: 'ACTIVE'
    },
    {
      id: 3,
      product_name: 'Amul Gold Full Cream Milk 500ml',
      brand: 'Amul',
      category: 'FULL_CREAM_MILK',
      unit: 'PACKET',
      unit_quantity: 500,
      purchase_price: 31.50,
      selling_price: 33.00,
      current_stock: 140,
      min_stock_level: 35,
      status: 'ACTIVE'
    },
    {
      id: 4,
      product_name: 'Amul Masti Dahi (Curd) 400g',
      brand: 'Amul',
      category: 'CURD',
      unit: 'PACKET',
      unit_quantity: 400,
      purchase_price: 32.00,
      selling_price: 35.00,
      current_stock: 65,
      min_stock_level: 20,
      status: 'ACTIVE'
    },
    {
      id: 5,
      product_name: 'Amul Masti Spiced Buttermilk 200ml',
      brand: 'Amul',
      category: 'BUTTERMILK',
      unit: 'PACKET',
      unit_quantity: 200,
      purchase_price: 12.00,
      selling_price: 15.00,
      current_stock: 90,
      min_stock_level: 25,
      status: 'ACTIVE'
    },
    {
      id: 6,
      product_name: 'Gokul Special Full Cream Milk 1L',
      brand: 'Gokul',
      category: 'FULL_CREAM_MILK',
      unit: 'PACKET',
      unit_quantity: 1000,
      purchase_price: 63.00,
      selling_price: 67.00,
      current_stock: 85,
      min_stock_level: 25,
      status: 'ACTIVE'
    },
    {
      id: 7,
      product_name: 'Gokul Toned Fresh Milk 500ml',
      brand: 'Gokul',
      category: 'TONED_MILK',
      unit: 'PACKET',
      unit_quantity: 500,
      purchase_price: 26.00,
      selling_price: 28.00,
      current_stock: 95,
      min_stock_level: 30,
      status: 'ACTIVE'
    },
    {
      id: 8,
      product_name: 'Gokul Fresh Paneer 200g',
      brand: 'Gokul',
      category: 'PANEER',
      unit: 'PACKET',
      unit_quantity: 200,
      purchase_price: 82.00,
      selling_price: 92.00,
      current_stock: 35,
      min_stock_level: 15,
      status: 'ACTIVE'
    },
    {
      id: 9,
      product_name: 'Nandini GoodLife Cow Milk 500ml',
      brand: 'Nandini',
      category: 'COW_MILK',
      unit: 'PACKET',
      unit_quantity: 500,
      purchase_price: 24.50,
      selling_price: 26.50,
      current_stock: 70,
      min_stock_level: 25,
      status: 'ACTIVE'
    },
    {
      id: 10,
      product_name: 'Mother Dairy Classic Curd 200g',
      brand: 'Mother Dairy',
      category: 'CURD',
      unit: 'PACKET',
      unit_quantity: 200,
      purchase_price: 18.00,
      selling_price: 20.00,
      current_stock: 45,
      min_stock_level: 15,
      status: 'ACTIVE'
    },
    {
      id: 11,
      product_name: 'Amul Pure Cow Ghee 500ml',
      brand: 'Amul',
      category: 'GHEE',
      unit: 'BOTTLE',
      unit_quantity: 500,
      purchase_price: 290.00,
      selling_price: 325.00,
      current_stock: 18,
      min_stock_level: 10,
      status: 'ACTIVE'
    }
  ],
  customers: [
    {
      id: 1,
      customer_code: 'CUST-101',
      customer_name: 'Suresh Patel (Daily Resident)',
      mobile_number: '9822011223',
      email: 'suresh@patel.com',
      address: 'Flat 402, Shanti Heights, Station Road',
      customer_type: 'MONTHLY_SUBSCRIPTION',
      opening_balance: 0.00,
      current_pending_amount: 450.00,
      status: 'ACTIVE'
    },
    {
      id: 2,
      customer_code: 'CUST-102',
      customer_name: 'Hotel Raj Classic & Tea Corner',
      mobile_number: '9890123456',
      email: 'rajhotel@gmail.com',
      address: 'Shop 12, Main Market, Bus Stand Chowk',
      customer_type: 'HOTEL_RESTAURANT',
      opening_balance: 500.00,
      current_pending_amount: 1850.00,
      status: 'ACTIVE'
    },
    {
      id: 3,
      customer_code: 'CUST-103',
      customer_name: 'Anita Deshmukh (Society Member)',
      mobile_number: '9765432109',
      email: 'anita.d@yahoo.com',
      address: 'B-14, Green Park Society, Shivaji Nagar',
      customer_type: 'MONTHLY_SUBSCRIPTION',
      opening_balance: 0.00,
      current_pending_amount: 180.00,
      status: 'ACTIVE'
    },
    {
      id: 4,
      customer_code: 'CUST-104',
      customer_name: 'Sai Kirana & General Stores',
      mobile_number: '9823145678',
      email: 'saikirana@gmail.com',
      address: 'Near Ganpati Temple, Market Yard',
      customer_type: 'WHOLESALE_DEALER',
      opening_balance: 1200.00,
      current_pending_amount: 4200.00,
      status: 'ACTIVE'
    },
    {
      id: 5,
      customer_code: 'CUST-105',
      customer_name: 'Ramesh Jadhav (Walk-in Regular)',
      mobile_number: '9921345678',
      email: '',
      address: 'Galli No. 4, Old Town',
      customer_type: 'DAILY_RETAIL',
      opening_balance: 0.00,
      current_pending_amount: 0.00,
      status: 'ACTIVE'
    }
  ],
  stock_entries: [
    {
      id: 1,
      entry_number: 'STK-2026-001',
      entry_date: '2026-08-15',
      product_id: 1,
      product_name: 'Amul Taaza Toned Milk 500ml',
      quantity_received: 200,
      supplier_name: 'Gujarat Co-operative Milk Marketing (Amul Depot)',
      purchase_price: 25.50,
      total_amount: 5100.00,
      batch_number: 'AML-AUG-15A',
      remarks: 'Morning delivery on time'
    },
    {
      id: 2,
      entry_number: 'STK-2026-002',
      entry_date: '2026-08-15',
      product_id: 2,
      product_name: 'Amul Gold Full Cream Milk 1L',
      quantity_received: 120,
      supplier_name: 'Gujarat Co-operative Milk Marketing (Amul Depot)',
      purchase_price: 62.00,
      total_amount: 7440.00,
      batch_number: 'AML-AUG-15B',
      remarks: 'Fresh stock received cold'
    },
    {
      id: 3,
      entry_number: 'STK-2026-003',
      entry_date: '2026-08-15',
      product_id: 6,
      product_name: 'Gokul Special Full Cream Milk 1L',
      quantity_received: 100,
      supplier_name: 'Kolhapur Zilla Sahakari Dudh Utpadak (Gokul)',
      purchase_price: 63.00,
      total_amount: 6300.00,
      batch_number: 'GKL-AUG-15M',
      remarks: 'Morning crates intact'
    }
  ],
  sales: [
    {
      id: 1,
      invoice_number: 'INV-2026-0001',
      customer_id: 2,
      customer_name: 'Hotel Raj Classic & Tea Corner',
      customer_mobile: '9890123456',
      sale_date: '2026-08-15',
      sale_time: '06:45 AM',
      items: [
        { product_id: 2, product_name: 'Amul Gold Full Cream Milk 1L', quantity: 10, unit_price: 66.00, total_price: 660.00 }
      ],
      subtotal_amount: 660.00,
      discount_amount: 0.00,
      grand_total: 660.00,
      paid_amount: 200.00,
      pending_amount: 460.00,
      payment_mode: 'SPLIT',
      payment_status: 'PARTIALLY_PAID',
      notes: 'Morning tea batch'
    },
    {
      id: 2,
      invoice_number: 'INV-2026-0002',
      customer_id: 1,
      customer_name: 'Suresh Patel (Daily Resident)',
      customer_mobile: '9822011223',
      sale_date: '2026-08-15',
      sale_time: '07:15 AM',
      items: [
        { product_id: 1, product_name: 'Amul Taaza Toned Milk 500ml', quantity: 4, unit_price: 27.00, total_price: 108.00 }
      ],
      subtotal_amount: 108.00,
      discount_amount: 0.00,
      grand_total: 108.00,
      paid_amount: 108.00,
      pending_amount: 0.00,
      payment_mode: 'UPI',
      payment_status: 'PAID',
      notes: 'GPay paid directly'
    },
    {
      id: 3,
      invoice_number: 'INV-2026-0003',
      customer_id: null,
      customer_name: 'Counter Customer (Walk-in)',
      customer_mobile: '-',
      sale_date: '2026-08-15',
      sale_time: '08:10 AM',
      items: [
        { product_id: 1, product_name: 'Amul Taaza Toned Milk 500ml', quantity: 2, unit_price: 27.00, total_price: 54.00 },
        { product_id: 4, product_name: 'Amul Masti Dahi (Curd) 400g', quantity: 2, unit_price: 35.00, total_price: 70.00 },
        { product_id: 5, product_name: 'Amul Masti Spiced Buttermilk 200ml', quantity: 2, unit_price: 15.00, total_price: 30.00 }
      ],
      subtotal_amount: 154.00,
      discount_amount: 0.00,
      grand_total: 154.00,
      paid_amount: 154.00,
      pending_amount: 0.00,
      payment_mode: 'CASH',
      payment_status: 'PAID',
      notes: 'Cash counter purchase'
    }
  ],
  payments: [
    {
      id: 1,
      payment_number: 'PAY-2026-0001',
      customer_id: 2,
      customer_name: 'Hotel Raj Classic & Tea Corner',
      sale_id: 1,
      invoice_number: 'INV-2026-0001',
      payment_date: '2026-08-15',
      amount_paid: 200.00,
      payment_method: 'CASH',
      transaction_reference: 'CASH-REC-01',
      notes: 'Advance partial payment for morning order'
    },
    {
      id: 2,
      payment_number: 'PAY-2026-0002',
      customer_id: 1,
      customer_name: 'Suresh Patel (Daily Resident)',
      sale_id: 2,
      invoice_number: 'INV-2026-0002',
      payment_date: '2026-08-15',
      amount_paid: 108.00,
      payment_method: 'UPI',
      transaction_reference: 'UPI/2026081512390/AM',
      notes: 'GPay morning settlement'
    },
    {
      id: 3,
      payment_number: 'PAY-2026-0003',
      customer_id: 4,
      customer_name: 'Sai Kirana & General Stores',
      sale_id: null,
      invoice_number: 'LEDGER-SETTLEMENT',
      payment_date: '2026-08-14',
      amount_paid: 2000.00,
      payment_method: 'BANK_TRANSFER',
      transaction_reference: 'NEFT-MAHB-98982',
      notes: 'Weekly ledger part-clearance'
    }
  ],
  expenses: [
    {
      id: 1,
      expense_date: '2026-08-15',
      category: 'DELIVERY_BOY_WAGES',
      description: 'Daily morning route distribution wages (3 boys)',
      amount: 750.00,
      payment_method: 'CASH',
      receipt_reference: 'VOUCH-108'
    },
    {
      id: 2,
      expense_date: '2026-08-15',
      category: 'VEHICLE_FUEL',
      description: 'Delivery tempo diesel top-up',
      amount: 450.00,
      payment_method: 'UPI',
      receipt_reference: 'PETROL-PUMP-981'
    },
    {
      id: 3,
      expense_date: '2026-08-14',
      category: 'ELECTRICITY_COLD_STORAGE',
      description: 'Cold room refrigeration power bill advance',
      amount: 1200.00,
      payment_method: 'BANK_TRANSFER',
      receipt_reference: 'MSEDCL-8890'
    }
  ],
  user_session: {
    logged_in: true,
    user_id: 1,
    username: 'admin',
    full_name: 'Ajana Milk Agency Admin',
    role: 'ADMIN',
    mobile: '9876543210'
  }
};

class AjanaDataStore {
  constructor() {
    this.initStore();
  }

  initStore() {
    const existing = localStorage.getItem(AJANA_STORAGE_KEY);
    if (!existing) {
      this.saveStore(INITIAL_SEED_DATA);
    }
  }

  getStore() {
    try {
      const data = localStorage.getItem(AJANA_STORAGE_KEY);
      return data ? JSON.parse(data) : JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
    } catch (e) {
      console.error('Error reading localStorage', e);
      return JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
    }
  }

  saveStore(data) {
    try {
      localStorage.setItem(AJANA_STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Error saving to localStorage', e);
    }
  }

  resetToDefaults() {
    localStorage.removeItem(AJANA_STORAGE_KEY);
    this.saveStore(INITIAL_SEED_DATA);
    return true;
  }

  // --- PRODUCTS ---
  getProducts() {
    const store = this.getStore();
    return store.products || [];
  }

  getProductById(id) {
    const products = this.getProducts();
    return products.find(p => p.id === Number(id));
  }

  saveProduct(productData) {
    const store = this.getStore();
    if (productData.id) {
      const idx = store.products.findIndex(p => p.id === Number(productData.id));
      if (idx !== -1) {
        store.products[idx] = { ...store.products[idx], ...productData };
      }
    } else {
      const newId = store.products.length > 0 ? Math.max(...store.products.map(p => p.id)) + 1 : 1;
      const newProduct = {
        ...productData,
        id: newId,
        current_stock: Number(productData.current_stock || 0),
        status: 'ACTIVE'
      };
      store.products.push(newProduct);
    }
    this.saveStore(store);
    return true;
  }

  deleteProduct(id) {
    const store = this.getStore();
    store.products = store.products.filter(p => p.id !== Number(id));
    this.saveStore(store);
    return true;
  }

  // --- STOCK ENTRIES ---
  getStockEntries() {
    const store = this.getStore();
    return store.stock_entries || [];
  }

  addStockEntry(entryData) {
    const store = this.getStore();
    const newId = store.stock_entries.length > 0 ? Math.max(...store.stock_entries.map(s => s.id)) + 1 : 1;
    const entryNumber = `STK-2026-${String(newId).padStart(3, '0')}`;

    const newEntry = {
      ...entryData,
      id: newId,
      entry_number: entryNumber,
      quantity_received: Number(entryData.quantity_received),
      purchase_price: Number(entryData.purchase_price),
      total_amount: Number(entryData.quantity_received) * Number(entryData.purchase_price)
    };

    store.stock_entries.unshift(newEntry);

    // Auto-update Product current stock and latest purchase price
    const prodIdx = store.products.findIndex(p => p.id === Number(entryData.product_id));
    if (prodIdx !== -1) {
      store.products[prodIdx].current_stock = Number(store.products[prodIdx].current_stock || 0) + Number(entryData.quantity_received);
      if (entryData.purchase_price) {
        store.products[prodIdx].purchase_price = Number(entryData.purchase_price);
      }
    }

    this.saveStore(store);
    return newEntry;
  }

  // --- CUSTOMERS ---
  getCustomers() {
    const store = this.getStore();
    return store.customers || [];
  }

  getCustomerById(id) {
    const customers = this.getCustomers();
    return customers.find(c => c.id === Number(id));
  }

  saveCustomer(customerData) {
    const store = this.getStore();
    if (customerData.id) {
      const idx = store.customers.findIndex(c => c.id === Number(customerData.id));
      if (idx !== -1) {
        store.customers[idx] = { ...store.customers[idx], ...customerData };
      }
    } else {
      const newId = store.customers.length > 0 ? Math.max(...store.customers.map(c => c.id)) + 1 : 1;
      const newCustomer = {
        ...customerData,
        id: newId,
        customer_code: `CUST-${100 + newId}`,
        opening_balance: Number(customerData.opening_balance || 0),
        current_pending_amount: Number(customerData.opening_balance || 0),
        status: 'ACTIVE'
      };
      store.customers.push(newCustomer);
    }
    this.saveStore(store);
    return true;
  }

  deleteCustomer(id) {
    const store = this.getStore();
    store.customers = store.customers.filter(c => c.id !== Number(id));
    this.saveStore(store);
    return true;
  }

  updateCustomerPendingAmount(customerId, amountDelta) {
    const store = this.getStore();
    const idx = store.customers.findIndex(c => c.id === Number(customerId));
    if (idx !== -1) {
      store.customers[idx].current_pending_amount = Math.max(0, (Number(store.customers[idx].current_pending_amount) + Number(amountDelta)));
      this.saveStore(store);
    }
  }

  // --- SALES & BILLING ---
  getSales() {
    const store = this.getStore();
    return store.sales || [];
  }

  getSaleById(id) {
    const sales = this.getSales();
    return sales.find(s => s.id === Number(id) || s.invoice_number === id);
  }

  recordSale(saleData) {
    const store = this.getStore();
    const newId = store.sales.length > 0 ? Math.max(...store.sales.map(s => s.id)) + 1 : 1;
    const invoiceNumber = `INV-2026-${String(newId).padStart(4, '0')}`;

    const grandTotal = Number(saleData.grand_total);
    const paidAmount = Number(saleData.paid_amount || 0);
    const pendingAmount = Math.max(0, grandTotal - paidAmount);

    let paymentStatus = 'PAID';
    if (paidAmount === 0 && grandTotal > 0) {
      paymentStatus = 'UNPAID';
    } else if (paidAmount < grandTotal) {
      paymentStatus = 'PARTIALLY_PAID';
    }

    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const timeFormatted = `${hours % 12 || 12}:${minutes} ${ampm}`;

    const newSale = {
      id: newId,
      invoice_number: invoiceNumber,
      customer_id: saleData.customer_id ? Number(saleData.customer_id) : null,
      customer_name: saleData.customer_name || 'Counter Customer (Walk-in)',
      customer_mobile: saleData.customer_mobile || '-',
      sale_date: saleData.sale_date || now.toISOString().split('T')[0],
      sale_time: timeFormatted,
      items: saleData.items || [],
      subtotal_amount: Number(saleData.subtotal_amount || grandTotal),
      discount_amount: Number(saleData.discount_amount || 0),
      grand_total: grandTotal,
      paid_amount: paidAmount,
      pending_amount: pendingAmount,
      payment_mode: saleData.payment_mode || 'CASH',
      payment_status: paymentStatus,
      notes: saleData.notes || ''
    };

    store.sales.unshift(newSale);

    // 1. Stock Deduction Logic
    if (Array.isArray(saleData.items)) {
      saleData.items.forEach(item => {
        const prodIdx = store.products.findIndex(p => p.id === Number(item.product_id));
        if (prodIdx !== -1) {
          store.products[prodIdx].current_stock = Math.max(0, Number(store.products[prodIdx].current_stock || 0) - Number(item.quantity));
        }
      });
    }

    // 2. Customer Pending Balance Update if credit or partial payment
    if (saleData.customer_id && pendingAmount > 0) {
      const custIdx = store.customers.findIndex(c => c.id === Number(saleData.customer_id));
      if (custIdx !== -1) {
        store.customers[custIdx].current_pending_amount = (Number(store.customers[custIdx].current_pending_amount || 0) + pendingAmount);
      }
    }

    // 3. Payment Record generation if paid amount > 0
    if (paidAmount > 0) {
      const newPayId = store.payments.length > 0 ? Math.max(...store.payments.map(p => p.id)) + 1 : 1;
      const paymentNumber = `PAY-2026-${String(newPayId).padStart(4, '0')}`;
      store.payments.unshift({
        id: newPayId,
        payment_number: paymentNumber,
        customer_id: saleData.customer_id ? Number(saleData.customer_id) : 0,
        customer_name: saleData.customer_name || 'Walk-in Customer',
        sale_id: newId,
        invoice_number: invoiceNumber,
        payment_date: saleData.sale_date || now.toISOString().split('T')[0],
        amount_paid: paidAmount,
        payment_method: saleData.payment_mode === 'SPLIT' ? 'CASH/UPI' : saleData.payment_mode,
        transaction_reference: `SALE-${invoiceNumber}`,
        notes: `Instant sale settlement`
      });
    }

    this.saveStore(store);
    return newSale;
  }

  // --- PAYMENTS MODULE ---
  getPayments() {
    const store = this.getStore();
    return store.payments || [];
  }

  recordPayment(paymentData) {
    const store = this.getStore();
    const newId = store.payments.length > 0 ? Math.max(...store.payments.map(p => p.id)) + 1 : 1;
    const paymentNumber = `PAY-2026-${String(newId).padStart(4, '0')}`;

    const newPayment = {
      id: newId,
      payment_number: paymentNumber,
      customer_id: Number(paymentData.customer_id),
      customer_name: paymentData.customer_name,
      sale_id: paymentData.sale_id ? Number(paymentData.sale_id) : null,
      invoice_number: paymentData.invoice_number || 'LEDGER-SETTLEMENT',
      payment_date: paymentData.payment_date || new Date().toISOString().split('T')[0],
      amount_paid: Number(paymentData.amount_paid),
      payment_method: paymentData.payment_method || 'CASH',
      transaction_reference: paymentData.transaction_reference || 'REF-' + Date.now().toString().slice(-6),
      notes: paymentData.notes || ''
    };

    store.payments.unshift(newPayment);

    // Deduct pending balance from customer
    const custIdx = store.customers.findIndex(c => c.id === Number(paymentData.customer_id));
    if (custIdx !== -1) {
      store.customers[custIdx].current_pending_amount = Math.max(0, Number(store.customers[custIdx].current_pending_amount || 0) - Number(paymentData.amount_paid));
    }

    // If linked to a specific sale, update the sale invoice paid and pending amounts
    if (paymentData.sale_id) {
      const saleIdx = store.sales.findIndex(s => s.id === Number(paymentData.sale_id));
      if (saleIdx !== -1) {
        store.sales[saleIdx].paid_amount = Number(store.sales[saleIdx].paid_amount) + Number(paymentData.amount_paid);
        store.sales[saleIdx].pending_amount = Math.max(0, Number(store.sales[saleIdx].grand_total) - store.sales[saleIdx].paid_amount);
        store.sales[saleIdx].payment_status = store.sales[saleIdx].pending_amount === 0 ? 'PAID' : 'PARTIALLY_PAID';
      }
    }

    this.saveStore(store);
    return newPayment;
  }

  // --- EXPENSES ---
  getExpenses() {
    const store = this.getStore();
    return store.expenses || [];
  }

  addExpense(expenseData) {
    const store = this.getStore();
    const newId = store.expenses.length > 0 ? Math.max(...store.expenses.map(e => e.id)) + 1 : 1;
    const newExpense = {
      ...expenseData,
      id: newId,
      amount: Number(expenseData.amount),
      expense_date: expenseData.expense_date || new Date().toISOString().split('T')[0]
    };
    store.expenses.unshift(newExpense);
    this.saveStore(store);
    return newExpense;
  }

  // --- DASHBOARD & ANALYTICS METRICS ---
  getDashboardMetrics() {
    const today = new Date().toISOString().split('T')[0];
    const store = this.getStore();

    // 1. Today's Total Sales
    const todaySalesList = store.sales.filter(s => s.sale_date === today);
    const todaySalesTotal = todaySalesList.reduce((sum, s) => sum + Number(s.grand_total), 0);

    // 2. Today's Milk / Packets Sold (calculated in Litres & Unit Packets)
    let totalPacketsSold = 0;
    let totalLitersSold = 0;
    todaySalesList.forEach(sale => {
      if (Array.isArray(sale.items)) {
        sale.items.forEach(item => {
          totalPacketsSold += Number(item.quantity);
          const prod = store.products.find(p => p.id === Number(item.product_id));
          if (prod && (prod.unit === 'ML' || prod.unit_quantity)) {
            totalLitersSold += (Number(item.quantity) * Number(prod.unit_quantity || 500)) / 1000;
          }
        });
      }
    });

    // 3. Total Customers
    const totalCustomers = store.customers.length;

    // 4. Pending Payments (Total from customer ledgers)
    const pendingPaymentsTotal = store.customers.reduce((sum, c) => sum + Number(c.current_pending_amount || 0), 0);

    // 5. Available Stock
    const availableStockCount = store.products.reduce((sum, p) => sum + Number(p.current_stock || 0), 0);

    // 6. Today's Expenses
    const todayExpenses = store.expenses
      .filter(e => e.expense_date === today)
      .reduce((sum, e) => sum + Number(e.amount), 0);

    // Low stock alerts
    const lowStockProducts = store.products.filter(p => Number(p.current_stock) <= Number(p.min_stock_level));

    // Recent 5 Transactions
    const recentTransactions = store.sales.slice(0, 5);

    return {
      todaySalesTotal,
      totalPacketsSold,
      totalLitersSold: Number(totalLitersSold.toFixed(1)),
      totalCustomers,
      pendingPaymentsTotal,
      availableStockCount,
      todayExpenses,
      lowStockProducts,
      recentTransactions,
      todaySalesCount: todaySalesList.length
    };
  }

  // --- REPORTS DATA AGGREGATOR ---
  getReportsData(startDate, endDate) {
    const store = this.getStore();
    const today = new Date().toISOString().split('T')[0];

    // Filter sales by date range if provided
    let sales = store.sales;
    if (startDate && endDate) {
      sales = sales.filter(s => s.sale_date >= startDate && s.sale_date <= endDate);
    }

    const totalSalesAmount = sales.reduce((sum, s) => sum + Number(s.grand_total), 0);
    const cashSales = sales.filter(s => s.payment_mode === 'CASH').reduce((sum, s) => sum + Number(s.paid_amount), 0);
    const upiSales = sales.filter(s => s.payment_mode === 'UPI').reduce((sum, s) => sum + Number(s.paid_amount), 0);
    const pendingSales = sales.reduce((sum, s) => sum + Number(s.pending_amount), 0);

    let totalQuantitySold = 0;
    const productSalesMap = {};
    const brandSalesMap = {};

    sales.forEach(sale => {
      if (Array.isArray(sale.items)) {
        sale.items.forEach(item => {
          totalQuantitySold += Number(item.quantity);
          productSalesMap[item.product_name] = (productSalesMap[item.product_name] || 0) + Number(item.quantity);
          const prod = store.products.find(p => p.id === Number(item.product_id));
          const brand = prod ? prod.brand : 'Other';
          brandSalesMap[brand] = (brandSalesMap[brand] || 0) + Number(item.total_price);
        });
      }
    });

    // Purchases
    let purchases = store.stock_entries;
    if (startDate && endDate) {
      purchases = purchases.filter(p => p.entry_date >= startDate && p.entry_date <= endDate);
    }
    const totalPurchasesAmount = purchases.reduce((sum, p) => sum + Number(p.total_amount), 0);

    // Expenses
    let expenses = store.expenses;
    if (startDate && endDate) {
      expenses = expenses.filter(e => e.expense_date >= startDate && e.expense_date <= endDate);
    }
    const totalExpensesAmount = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    // Top selling products sorted
    const topProducts = Object.keys(productSalesMap)
      .map(name => ({ name, qty: productSalesMap[name] }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalSalesAmount,
      cashSales,
      upiSales,
      pendingSales,
      totalQuantitySold,
      totalPurchasesAmount,
      totalExpensesAmount,
      grossProfit: Math.max(0, totalSalesAmount - (totalSalesAmount * 0.88)), // realistic ~12% gross dairy agency margin
      totalCustomers: store.customers.length,
      topProducts,
      brandSalesMap,
      salesCount: sales.length
    };
  }
}

// Global Singleton Instance
window.ajanaDataStore = new AjanaDataStore();
