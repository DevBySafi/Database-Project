-- =========================================================================
-- E-COMMERCE INVENTORY AND STOCK MANAGEMENT SYSTEM
-- Course: Advance Database Management System Lab V14
-- Instructor: Sir Abdullah Fiaz
-- Student: MUHAMMAD SAFIULLAH (Roll No: F2023266820)
-- University of Management and Technology, Lahore Campus
-- =========================================================================
-- Complete PostgreSQL Schema & Initial Seed Script for Supabase
-- Paste this entire script into your Supabase project's SQL Editor and run.
-- =========================================================================

-- Drop existing tables in reverse order of foreign key dependencies
DROP TABLE IF EXISTS inventory_transactions CASCADE;
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- =========================================================================
-- STEP 2: DATA MODEL CREATION
-- =========================================================================

-- 1. Users Table
-- Important attributes: user_id, name, email, password, role
CREATE TABLE users (
  user_id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('Admin', 'Store Owner', 'Inventory Manager', 'Customer')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Categories Table
-- Important attributes: category_id, category_name
CREATE TABLE categories (
  category_id SERIAL PRIMARY KEY,
  category_name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Products Table
-- Important attributes: product_id, name, description, price, stock_quantity, category_id
-- Additional attributes for completeness: sku, low_stock_threshold, image_url, created_at, updated_at
CREATE TABLE products (
  product_id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  category_id INTEGER NOT NULL REFERENCES categories(category_id) ON DELETE RESTRICT,
  sku VARCHAR(50) UNIQUE NOT NULL,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Orders Table
-- Important attributes: order_id, user_id, total_amount, order_status, order_date
-- Additional attributes: customer_name, customer_email, shipping_address
CREATE TABLE orders (
  order_id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  order_status VARCHAR(30) NOT NULL DEFAULT 'Pending' CHECK (order_status IN ('Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled')),
  order_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  customer_name VARCHAR(100) NOT NULL,
  customer_email VARCHAR(100) NOT NULL,
  shipping_address TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Order_Items Table
-- Important attributes: item_id, order_id, product_id, quantity, unit_price
CREATE TABLE order_items (
  item_id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(product_id) ON DELETE RESTRICT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0)
);

-- 6. Inventory_Transactions Table
-- Important attributes: transaction_id, product_id, transaction_type, quantity, transaction_date
CREATE TABLE inventory_transactions (
  transaction_id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
  transaction_type VARCHAR(20) NOT NULL CHECK (transaction_type IN ('IN', 'OUT', 'SALE', 'RETURN', 'ADJUSTMENT', 'DAMAGE')),
  quantity INTEGER NOT NULL,
  notes TEXT,
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Performance Indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_stock ON products(stock_quantity);
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_inventory_product ON inventory_transactions(product_id);

-- =========================================================================
-- SEED DATA
-- =========================================================================

-- Insert Users
INSERT INTO users (name, email, password, role) VALUES
('Muhammad Safiullah', 'safiullah@umt.edu.pk', 'password123', 'Admin'),
('Ali Raza', 'manager@umt.edu.pk', 'password123', 'Inventory Manager'),
('Store Admin', 'owner@umt.edu.pk', 'password123', 'Store Owner'),
('Talha Ahmed', 'talha@gmail.com', 'password123', 'Customer'),
('Ayesha Khan', 'ayesha.k@gmail.com', 'password123', 'Customer'),
('Bilal Hussain', 'bilal.h@gmail.com', 'password123', 'Customer');

-- Insert Categories
INSERT INTO categories (category_name, description) VALUES
('Electronics & Gadgets', 'Audio devices, smart wear, peripherals, and modern digital hardware'),
('Apparel & Fashion', 'Designer jackets, minimalist everyday wear, and quality clothing'),
('Footwear & Shoes', 'Performance athletic runners, formal loafers, and casual sneakers'),
('Home & Kitchen', 'Modern appliances, premium cookware, and lifestyle home accessories'),
('Sports & Outdoors', 'Hydration gear, protective cycling equipment, and adventure accessories');

-- Insert Products
INSERT INTO products (name, description, price, stock_quantity, category_id, sku, low_stock_threshold, image_url) VALUES
('Aura Pro Wireless ANC Headphones', 'Premium high-fidelity active noise-cancelling headphones with 40-hour battery life and memory foam earcups.', 199.99, 18, 1, 'ELEC-HP-001', 5, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80'),
('Chronos Ultra Smartwatch', 'Rugged titanium fitness smartwatch with heart rate tracking, GPS mapping, and waterproof casing.', 149.50, 3, 1, 'ELEC-WT-002', 5, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'),
('Vortex RGB Mechanical Keyboard', 'Custom tactile mechanical gaming keyboard with hot-swappable switches and aircraft-grade aluminum frame.', 89.99, 0, 1, 'ELEC-KB-003', 4, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&q=80'),
('Heritage Vintage Leather Bomber', 'Handcrafted genuine top-grain cowhide leather jacket with quilted thermal lining and antique brass zippers.', 139.00, 12, 2, 'APPL-JK-101', 3, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&q=80'),
('Organic Fleece Minimalist Hoodie', 'Ultra-soft 100% organic cotton heavy-knit pullover hoodie in muted charcoal grey.', 59.99, 2, 2, 'APPL-HD-102', 6, 'https://images.unsplash.com/photo-1578587018452-892b6f79c198?w=800&q=80'),
('Velocity Air Cushion Running Shoes', 'High-rebound responsive foam athletic shoes engineered for marathon durability and breathability.', 119.99, 24, 3, 'FOOT-RS-201', 8, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80'),
('Savile Row Suede Oxford Loafers', 'Classic Italian Goodyear-welted suede leather dress shoes with cushioned leather insoles.', 129.50, 1, 3, 'FOOT-LF-202', 4, 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&q=80'),
('Barista Touch Dual Boiler Espresso', 'Commercial-grade 15-bar Italian pump espresso machine with integrated conical burr grinder.', 299.00, 8, 4, 'HOME-EM-301', 2, 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=800&q=80'),
('Artisan Cast Iron Dutch Oven 5Qt', 'Heavy-duty enameled cast iron round pot with self-basting lid for slow roasting and baking.', 79.50, 15, 4, 'HOME-DO-302', 4, 'https://images.unsplash.com/photo-1584990347449-3a3399672051?w=800&q=80'),
('Aerodynamic Carbon Road Bike Helmet', 'In-mold lightweight EPS safety helmet with multi-channel cooling ventilation and dial fit system.', 85.00, 10, 5, 'SPRT-HM-401', 3, 'https://images.unsplash.com/photo-1557803175-2d6ec14389e8?w=800&q=80'),
('HydroShield Insulated Flask 32oz', 'Double-wall vacuum-insulated food-grade stainless steel bottle keeping drinks icy for 24 hours.', 24.99, 45, 5, 'SPRT-FL-402', 10, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80');

-- Insert Initial Inventory Transactions
INSERT INTO inventory_transactions (product_id, transaction_type, quantity, notes, transaction_date) VALUES
(1, 'IN', 25, 'Initial shipment received from audio manufacturer', NOW() - INTERVAL '14 days'),
(1, 'SALE', 7, 'Customer orders deducted via checkout', NOW() - INTERVAL '5 days'),
(2, 'IN', 15, 'Initial batch of smartwatch inventory', NOW() - INTERVAL '12 days'),
(2, 'SALE', 12, 'High-demand flash sale batch', NOW() - INTERVAL '3 days'),
(3, 'IN', 10, 'Supplier delivery of gaming keyboards', NOW() - INTERVAL '20 days'),
(3, 'SALE', 10, 'All units sold out', NOW() - INTERVAL '2 days'),
(4, 'IN', 15, 'Winter stock arrival', NOW() - INTERVAL '10 days'),
(4, 'SALE', 3, 'In-store & online orders', NOW() - INTERVAL '4 days'),
(5, 'IN', 20, 'Seasonal delivery', NOW() - INTERVAL '15 days'),
(5, 'SALE', 18, 'Black Friday weekend volume', NOW() - INTERVAL '1 day'),
(6, 'IN', 30, 'Footwear distributor drop', NOW() - INTERVAL '8 days'),
(6, 'SALE', 6, 'Retail store fulfillment', NOW() - INTERVAL '3 days'),
(7, 'IN', 10, 'Imported Italian collection', NOW() - INTERVAL '18 days'),
(7, 'SALE', 8, 'Corporate gifting orders', NOW() - INTERVAL '6 days'),
(7, 'DAMAGE', 1, 'Water damaged unit removed during QC inspection', NOW() - INTERVAL '2 days'),
(8, 'IN', 10, 'Direct container restock', NOW() - INTERVAL '7 days'),
(8, 'SALE', 2, 'Holiday orders', NOW() - INTERVAL '2 days'),
(9, 'IN', 20, 'Cookware batch #402', NOW() - INTERVAL '9 days'),
(9, 'SALE', 5, 'Kitchen upgrade orders', NOW() - INTERVAL '4 days'),
(10, 'IN', 12, 'Cycling season initial stock', NOW() - INTERVAL '11 days'),
(10, 'SALE', 2, 'Weekend club riders', NOW() - INTERVAL '5 days'),
(11, 'IN', 50, 'Bulk pallet arrival', NOW() - INTERVAL '16 days'),
(11, 'SALE', 5, 'Gym starter packs', NOW() - INTERVAL '7 days');

-- Insert Initial Orders & Order Items
INSERT INTO orders (user_id, total_amount, order_status, order_date, customer_name, customer_email, shipping_address)
VALUES (4, 349.49, 'Delivered', NOW() - INTERVAL '5 days', 'Talha Ahmed', 'talha@gmail.com', 'House 42, Street 8, DHA Phase 5, Lahore');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1, 1, 1, 199.99),
(1, 2, 1, 149.50);

INSERT INTO orders (user_id, total_amount, order_status, order_date, customer_name, customer_email, shipping_address)
VALUES (5, 179.98, 'Shipped', NOW() - INTERVAL '2 days', 'Ayesha Khan', 'ayesha.k@gmail.com', 'Flat 304, Gulberg Heights, Lahore');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(2, 4, 1, 139.00),
(2, 11, 1, 24.99),
(2, 11, 1, 15.99);

INSERT INTO orders (user_id, total_amount, order_status, order_date, customer_name, customer_email, shipping_address)
VALUES (6, 299.00, 'Processing', NOW() - INTERVAL '1 day', 'Bilal Hussain', 'bilal.h@gmail.com', 'House 12-B, Model Town, Lahore');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(3, 8, 1, 299.00);

INSERT INTO orders (user_id, total_amount, order_status, order_date, customer_name, customer_email, shipping_address)
VALUES (4, 119.99, 'Pending', NOW() - INTERVAL '3 hours', 'Talha Ahmed', 'talha@gmail.com', 'House 42, Street 8, DHA Phase 5, Lahore');

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(4, 6, 1, 119.99);
