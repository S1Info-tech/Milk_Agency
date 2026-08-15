-- ============================================================================
-- DATABASE SCHEMA: Ajana Milk Agency Management System
-- Database Name: ajana_milk_agency
-- Target RDBMS: MySQL 8.0+ / MariaDB 10.5+
-- Compatible with Java / Spring Boot (JPA / Hibernate) Backend
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `ajana_milk_agency`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ajana_milk_agency`;

-- Disable foreign key checks during initialization
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- Stores administrative and operational staff credentials
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `mobile_number` VARCHAR(15) NOT NULL UNIQUE,
  `email` VARCHAR(100) DEFAULT NULL,
  `role` ENUM('ADMIN', 'MANAGER', 'BILLING_STAFF', 'DELIVERY_BOY') NOT NULL DEFAULT 'BILLING_STAFF',
  `status` ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
  `last_login_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_users_username` (`username`),
  INDEX `idx_users_mobile` (`mobile_number`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. PRODUCTS TABLE
-- Master catalog of milk and dairy products
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `products`;
CREATE TABLE `products` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `product_name` VARCHAR(120) NOT NULL,
  `brand` VARCHAR(80) NOT NULL COMMENT 'e.g. Amul, Gokul, Nandini, Mother Dairy',
  `category` ENUM('TONED_MILK', 'FULL_CREAM_MILK', 'COW_MILK', 'BUFFALO_MILK', 'CURD', 'BUTTERMILK', 'PANEER', 'GHEE', 'OTHER') NOT NULL DEFAULT 'TONED_MILK',
  `unit` ENUM('ML', 'LITRE', 'GRAM', 'KG', 'PACKET', 'BOTTLE', 'BOX') NOT NULL DEFAULT 'PACKET',
  `unit_quantity` DECIMAL(10,2) NOT NULL DEFAULT 500.00 COMMENT 'e.g. 500 for 500ml, 1000 for 1L',
  `purchase_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Agency buying price from supplier',
  `selling_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT 'Retail / Customer selling price',
  `current_stock` INT NOT NULL DEFAULT 0 COMMENT 'Total available units in packets/bottles',
  `min_stock_level` INT NOT NULL DEFAULT 20 COMMENT 'Threshold for low stock notification',
  `hsn_code` VARCHAR(20) DEFAULT '0401' COMMENT 'Dairy HSN Code',
  `status` ENUM('ACTIVE', 'DISCONTINUED') NOT NULL DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_products_brand` (`brand`),
  INDEX `idx_products_category` (`category`),
  INDEX `idx_products_current_stock` (`current_stock`),
  INDEX `idx_products_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. CUSTOMERS TABLE
-- Customer accounts, dairy subscriptions, opening & pending balances
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `customers`;
CREATE TABLE `customers` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `customer_code` VARCHAR(30) NOT NULL UNIQUE COMMENT 'e.g. CUST-001',
  `customer_name` VARCHAR(120) NOT NULL,
  `mobile_number` VARCHAR(15) NOT NULL UNIQUE,
  `email` VARCHAR(100) DEFAULT NULL,
  `address` TEXT DEFAULT NULL,
  `customer_type` ENUM('DAILY_RETAIL', 'MONTHLY_SUBSCRIPTION', 'HOTEL_RESTAURANT', 'WHOLESALE_DEALER') NOT NULL DEFAULT 'DAILY_RETAIL',
  `opening_balance` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `current_pending_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `credit_limit` DECIMAL(10,2) NOT NULL DEFAULT 5000.00,
  `status` ENUM('ACTIVE', 'INACTIVE') NOT NULL DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_customers_mobile` (`mobile_number`),
  INDEX `idx_customers_type` (`customer_type`),
  INDEX `idx_customers_pending` (`current_pending_amount`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. STOCK_ENTRIES TABLE
-- Inward milk & dairy deliveries from dairy companies / suppliers
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `stock_entries`;
CREATE TABLE `stock_entries` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `entry_number` VARCHAR(40) NOT NULL UNIQUE COMMENT 'e.g. STK-2026-0001',
  `entry_date` DATE NOT NULL,
  `product_id` BIGINT UNSIGNED NOT NULL,
  `quantity_received` INT NOT NULL,
  `supplier_name` VARCHAR(120) NOT NULL COMMENT 'e.g. Gujarat Milk Co-op (Amul Dist.)',
  `purchase_price` DECIMAL(10,2) NOT NULL,
  `total_amount` DECIMAL(10,2) NOT NULL,
  `batch_number` VARCHAR(50) DEFAULT NULL,
  `expiry_date` DATE DEFAULT NULL,
  `remarks` VARCHAR(255) DEFAULT NULL,
  `created_by_user_id` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_stock_entries_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_stock_entries_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_stock_date` (`entry_date`),
  INDEX `idx_stock_product` (`product_id`),
  INDEX `idx_stock_supplier` (`supplier_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. SALES TABLE (Customer Bills / Invoices Master)
-- Stores customer sales and order headers
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `sales`;
CREATE TABLE `sales` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `invoice_number` VARCHAR(40) NOT NULL UNIQUE COMMENT 'e.g. INV-2026-0001',
  `customer_id` BIGINT UNSIGNED DEFAULT NULL COMMENT 'NULL represents Walk-in Counter Customer',
  `sale_date` DATE NOT NULL,
  `subtotal_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `discount_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `grand_total` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `paid_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `pending_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `payment_mode` ENUM('CASH', 'UPI', 'BANK_TRANSFER', 'CREDIT', 'SPLIT') NOT NULL DEFAULT 'CASH',
  `payment_status` ENUM('PAID', 'PARTIALLY_PAID', 'UNPAID') NOT NULL DEFAULT 'PAID',
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_by_user_id` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_sales_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_sales_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_sales_invoice` (`invoice_number`),
  INDEX `idx_sales_date` (`sale_date`),
  INDEX `idx_sales_customer` (`customer_id`),
  INDEX `idx_sales_status` (`payment_status`),
  INDEX `idx_sales_mode` (`payment_mode`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. SALE_ITEMS TABLE
-- Line items for each sales transaction
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `sale_items`;
CREATE TABLE `sale_items` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sale_id` BIGINT UNSIGNED NOT NULL,
  `product_id` BIGINT UNSIGNED NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `unit_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_price` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_sale_items_sale` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_sale_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_sale_items_sale` (`sale_id`),
  INDEX `idx_sale_items_product` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. PAYMENTS TABLE
-- Ledger of payment collections from customers & bill settlements
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `payments`;
CREATE TABLE `payments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `payment_number` VARCHAR(40) NOT NULL UNIQUE COMMENT 'e.g. PAY-2026-0001',
  `customer_id` BIGINT UNSIGNED NOT NULL,
  `sale_id` BIGINT UNSIGNED DEFAULT NULL COMMENT 'Optional: link directly to a specific bill',
  `payment_date` DATE NOT NULL,
  `amount_paid` DECIMAL(10,2) NOT NULL,
  `payment_method` ENUM('CASH', 'UPI', 'BANK_TRANSFER', 'CHEQUE') NOT NULL DEFAULT 'CASH',
  `transaction_reference` VARCHAR(100) DEFAULT NULL COMMENT 'e.g. UPI Ref / Cheque No / Bank Ref',
  `notes` VARCHAR(255) DEFAULT NULL,
  `recorded_by_user_id` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_payments_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_sale` FOREIGN KEY (`sale_id`) REFERENCES `sales` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`recorded_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_payments_customer` (`customer_id`),
  INDEX `idx_payments_sale` (`sale_id`),
  INDEX `idx_payments_date` (`payment_date`),
  INDEX `idx_payments_method` (`payment_method`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. EXPENSES TABLE (Agency daily operational costs)
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS `expenses`;
CREATE TABLE `expenses` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `expense_date` DATE NOT NULL,
  `category` ENUM('VEHICLE_FUEL', 'DELIVERY_BOY_WAGES', 'ELECTRICITY_COLD_STORAGE', 'REPAIRS_MAINTENANCE', 'PACKAGING', 'TEA_SNACKS', 'OTHER') NOT NULL DEFAULT 'OTHER',
  `description` VARCHAR(255) NOT NULL,
  `amount` DECIMAL(10,2) NOT NULL,
  `payment_method` ENUM('CASH', 'UPI', 'BANK_TRANSFER') NOT NULL DEFAULT 'CASH',
  `receipt_reference` VARCHAR(100) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_expenses_date` (`expense_date`),
  INDEX `idx_expenses_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Re-enable foreign key checks
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- SEED DATA FOR DEMONSTRATION / INITIAL SETUP
-- ============================================================================

INSERT INTO `users` (`username`, `password_hash`, `full_name`, `mobile_number`, `email`, `role`, `status`) VALUES
('admin', '$2a$12$e8Y5tW...samplehash', 'Ajana Milk Agency Admin', '9876543210', 'admin@ajanamilk.com', 'ADMIN', 'ACTIVE'),
('manager', '$2a$12$e8Y5tW...samplehash', 'Rajesh Sharma (Manager)', '9876543211', 'rajesh@ajanamilk.com', 'MANAGER', 'ACTIVE');

INSERT INTO `products` (`product_name`, `brand`, `category`, `unit`, `unit_quantity`, `purchase_price`, `selling_price`, `current_stock`, `min_stock_level`) VALUES
('Amul Taaza Toned Milk 500ml', 'Amul', 'TONED_MILK', 'PACKET', 500.00, 25.50, 27.00, 180, 40),
('Amul Gold Full Cream Milk 1L', 'Amul', 'FULL_CREAM_MILK', 'PACKET', 1000.00, 62.00, 66.00, 110, 30),
('Amul Gold Full Cream Milk 500ml', 'Amul', 'FULL_CREAM_MILK', 'PACKET', 500.00, 31.50, 33.00, 140, 35),
('Amul Masti Dahi (Curd) 400g', 'Amul', 'CURD', 'PACKET', 400.00, 32.00, 35.00, 65, 20),
('Amul Masti Spiced Buttermilk 200ml', 'Amul', 'BUTTERMILK', 'PACKET', 200.00, 12.00, 15.00, 90, 25),
('Gokul Special Full Cream Milk 1L', 'Gokul', 'FULL_CREAM_MILK', 'PACKET', 1000.00, 63.00, 67.00, 85, 25),
('Gokul Toned Fresh Milk 500ml', 'Gokul', 'TONED_MILK', 'PACKET', 500.00, 26.00, 28.00, 95, 30),
('Gokul Fresh Paneer 200g', 'Gokul', 'PANEER', 'PACKET', 200.00, 82.00, 92.00, 35, 15),
('Nandini GoodLife Cow Milk 500ml', 'Nandini', 'COW_MILK', 'PACKET', 500.00, 24.50, 26.50, 70, 25),
('Mother Dairy Classic Curd 200g', 'Mother Dairy', 'CURD', 'PACKET', 200.00, 18.00, 20.00, 45, 15),
('Amul Pure Cow Ghee 500ml', 'Amul', 'GHEE', 'BOTTLE', 500.00, 290.00, 325.00, 18, 10);

INSERT INTO `customers` (`customer_code`, `customer_name`, `mobile_number`, `email`, `address`, `customer_type`, `opening_balance`, `current_pending_amount`) VALUES
('CUST-101', 'Suresh Patel (Daily Resident)', '9822011223', 'suresh@patel.com', 'Flat 402, Shanti Heights, Station Road', 'MONTHLY_SUBSCRIPTION', 0.00, 450.00),
('CUST-102', 'Hotel Raj Classic & Tea Corner', '9890123456', 'rajhotel@gmail.com', 'Shop 12, Main Market, Bus Stand Chowk', 'HOTEL_RESTAURANT', 500.00, 1850.00),
('CUST-103', 'Anita Deshmukh (Society Member)', '9765432109', 'anita.d@yahoo.com', 'B-14, Green Park Society, Shivaji Nagar', 'MONTHLY_SUBSCRIPTION', 0.00, 180.00),
('CUST-104', 'Sai Kirana & General Stores', '9823145678', 'saikirana@gmail.com', 'Near Ganpati Temple, Market Yard', 'WHOLESALE_DEALER', 1200.00, 4200.00),
('CUST-105', 'Ramesh Jadhav (Walk-in Regular)', '9921345678', NULL, 'Galli No. 4, Old Town', 'DAILY_RETAIL', 0.00, 0.00);

INSERT INTO `stock_entries` (`entry_number`, `entry_date`, `product_id`, `quantity_received`, `supplier_name`, `purchase_price`, `total_amount`, `batch_number`, `remarks`) VALUES
('STK-2026-001', '2026-08-15', 1, 200, 'Gujarat Co-operative Milk Marketing (Amul Depot)', 25.50, 5100.00, 'AML-AUG-15A', 'Morning delivery on time'),
('STK-2026-002', '2026-08-15', 2, 120, 'Gujarat Co-operative Milk Marketing (Amul Depot)', 62.00, 7440.00, 'AML-AUG-15B', 'Fresh stock received cold'),
('STK-2026-003', '2026-08-15', 6, 100, 'Kolhapur Zilla Sahakari Dudh Utpadak (Gokul)', 63.00, 6300.00, 'GKL-AUG-15M', 'Morning crates intact');

INSERT INTO `sales` (`invoice_number`, `customer_id`, `sale_date`, `subtotal_amount`, `discount_amount`, `grand_total`, `paid_amount`, `pending_amount`, `payment_mode`, `payment_status`) VALUES
('INV-2026-0001', 2, '2026-08-15', 660.00, 0.00, 660.00, 200.00, 460.00, 'SPLIT', 'PARTIALLY_PAID'),
('INV-2026-0002', 1, '2026-08-15', 108.00, 0.00, 108.00, 108.00, 0.00, 'UPI', 'PAID'),
('INV-2026-0003', NULL, '2026-08-15', 160.00, 0.00, 160.00, 160.00, 0.00, 'CASH', 'PAID');

INSERT INTO `sale_items` (`sale_id`, `product_id`, `quantity`, `unit_price`, `total_price`) VALUES
(1, 2, 10, 66.00, 660.00),
(2, 1, 4, 27.00, 108.00),
(3, 1, 2, 27.00, 54.00),
(3, 4, 2, 35.00, 70.00),
(3, 5, 2, 15.00, 30.00);

INSERT INTO `payments` (`payment_number`, `customer_id`, `sale_id`, `payment_date`, `amount_paid`, `payment_method`, `transaction_reference`, `notes`) VALUES
('PAY-2026-0001', 2, 1, '2026-08-15', 200.00, 'CASH', NULL, 'Advance partial payment for morning order'),
('PAY-2026-0002', 1, 2, '2026-08-15', 108.00, 'UPI', 'UPI/2026081512390/AM', 'GPay morning settlement'),
('PAY-2026-0003', 4, NULL, '2026-08-14', 2000.00, 'BANK_TRANSFER', 'NEFT-MAHB-98982', 'Weekly ledger part-clearance');

INSERT INTO `expenses` (`expense_date`, `category`, `description`, `amount`, `payment_method`, `receipt_reference`) VALUES
('2026-08-15', 'DELIVERY_BOY_WAGES', 'Daily morning route distribution wages (3 boys)', 750.00, 'CASH', 'VOUCH-108'),
('2026-08-15', 'VEHICLE_FUEL', 'Delivery tempo diesel top-up', 450.00, 'UPI', 'PETROL-PUMP-981'),
('2026-08-14', 'ELECTRICITY_COLD_STORAGE', 'Cold room refrigeration power bill advance', 1200.00, 'BANK_TRANSFER', 'MSEDCL-8890');
