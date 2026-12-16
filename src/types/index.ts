export interface Product {
  product_id: number;
  name: string;
  description: string | null;
  price: string | number;
  stock_quantity: number;
  category_id: number;
  category_name: string;
  sku: string;
  low_stock_threshold: number;
  image_url: string | null;
  created_at: string;
  updated_at: string;
  stock_status: 'In Stock' | 'Low Stock' | 'Out of Stock';
}

export interface Category {
  category_id: number;
  category_name: string;
  description: string | null;
  product_count?: string | number;
  created_at: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: 'customer' | 'admin';
}

export interface Order {
  order_id: number;
  user_id: number | null;
  auth_user_id?: string | null;
  total_amount: string | number;
  order_status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';
  order_date: string;
  customer_name: string;
  customer_email: string;
  shipping_address: string;
  status_note?: string | null;
  courier_name?: string | null;
  tracking_id?: string | null;
  total_items: string | number;
  total_units: string | number;
  updated_at?: string;
}

export interface OrderItem {
  item_id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  image_url: string | null;
  quantity: number;
  unit_price: string | number;
  line_total: string | number;
  category_name?: string;
}

export interface InventoryTransaction {
  transaction_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  category_name: string;
  transaction_type: 'IN' | 'OUT' | 'SALE' | 'RETURN' | 'ADJUSTMENT' | 'DAMAGE';
  quantity: number;
  notes: string | null;
  transaction_date: string;
}

export interface InventorySummary {
  total_products: string | number;
  total_units_in_stock: string | number;
  total_inventory_valuation: string | number;
  low_stock_count: string | number;
  out_of_stock_count: string | number;
  healthy_stock_count: string | number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface QueryLog {
  id: string;
  sql: string;
  params?: unknown[];
  durationMs: number;
  timestamp: string;
  rowCount?: number;
  success: boolean;
  error?: string;
  source: 'Supabase Postgres' | 'Embedded Postgres (PGlite)';
}
