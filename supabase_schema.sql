-- =============================================================================
-- GARMENT OS RETAIL POS - COMPLETE SUPABASE POSTGRESQL SCHEMA
-- Comprehensive schema for EVERY page and module in Garment POS
-- Run this script in the Supabase Dashboard -> SQL Editor -> Click 'Run'
-- =============================================================================

-- 1. COMPANIES & STORES (Multi-Entity / Cash vs Billed Counter)
-- Used on: POS Billing, Day Register, Settings Entities, Receipt Headers
CREATE TABLE IF NOT EXISTS companies (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  legal_name TEXT,
  type TEXT NOT NULL DEFAULT 'billed',
  tax_id TEXT,
  address TEXT,
  city TEXT,
  phone TEXT,
  email TEXT,
  invoice_prefix TEXT DEFAULT 'INV',
  current_invoice_number INT DEFAULT 1000,
  return_policy TEXT,
  accent_color TEXT DEFAULT '#4f46e5',
  tagline TEXT,
  is_default BOOLEAN DEFAULT FALSE,
  enable_dynamic_garment_gst BOOLEAN DEFAULT TRUE,
  tax_inclusive BOOLEAN DEFAULT TRUE,
  is_composition_scheme BOOLEAN DEFAULT FALSE,
  google_review_url TEXT,
  logo_url TEXT,
  logo_display_mode TEXT DEFAULT 'logo_and_name',
  receipt_logo_display_mode TEXT DEFAULT 'logo_and_name',
  customer_screen_logo_display_mode TEXT DEFAULT 'logo_and_name',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE companies ADD COLUMN IF NOT EXISTS is_composition_scheme BOOLEAN DEFAULT FALSE;

-- 2. PRODUCTS & INVENTORY
-- Used on: POS Billing, Inventory Manager, Price Tags Generator, Reports & Taxes
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT NOT NULL,
  barcode TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  sub_category TEXT,
  size TEXT,
  color TEXT,
  season TEXT,
  cost_price NUMERIC(12,2) DEFAULT 0,
  selling_price NUMERIC(12,2) DEFAULT 0,
  stock INT DEFAULT 0,
  defective_stock INT DEFAULT 0,
  min_stock_alert INT DEFAULT 5,
  tax_rate NUMERIC(5,2) DEFAULT 5,
  tax_inclusive BOOLEAN DEFAULT TRUE,
  purchase_source TEXT,
  description TEXT,
  image_url TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  brand TEXT,
  rack TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]'::jsonb;
ALTER TABLE products ADD COLUMN IF NOT EXISTS brand TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS rack TEXT;

CREATE INDEX IF NOT EXISTS idx_products_barcode ON products (barcode);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products (sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category);

-- 3. CUSTOMERS & CRM
-- Used on: POS Billing, CRM & Loyalty, Reports & Taxes
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  loyalty_points NUMERIC(12,2) DEFAULT 0,
  loyalty_stamps INT DEFAULT 0,
  stamp_card_cycles_completed INT DEFAULT 0,
  total_spend NUMERIC(12,2) DEFAULT 0,
  total_visits INT DEFAULT 0,
  created_at TEXT,
  last_purchase_date TEXT,
  notes TEXT,
  is_vip BOOLEAN DEFAULT FALSE,
  profile JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers (phone);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS loyalty_stamps INT DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS stamp_card_cycles_completed INT DEFAULT 0;

-- 4. SALES TRANSACTIONS & INVOICES
-- Used on: POS Billing, Returns & Credit, Reports & Taxes, CRM Purchase History
CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
  invoice_number TEXT NOT NULL UNIQUE,
  company_id TEXT NOT NULL,
  company_name TEXT,
  company_tax_id TEXT,
  company_address TEXT,
  company_phone TEXT,
  company_return_policy TEXT,
  date TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12,2) DEFAULT 0,
  item_discounts_total NUMERIC(12,2) DEFAULT 0,
  loyalty_points_used NUMERIC(12,2) DEFAULT 0,
  loyalty_discount_amount NUMERIC(12,2) DEFAULT 0,
  coupon_code_applied TEXT,
  coupon_discount_amount NUMERIC(12,2) DEFAULT 0,
  promo_discount_amount NUMERIC(12,2) DEFAULT 0,
  promo_title_applied TEXT,
  credit_note_code_applied TEXT,
  credit_note_discount_amount NUMERIC(12,2) DEFAULT 0,
  tax_total NUMERIC(12,2) DEFAULT 0,
  grand_total NUMERIC(12,2) DEFAULT 0,
  payment_mode TEXT NOT NULL,
  cash_tendered NUMERIC(12,2),
  change_due NUMERIC(12,2),
  split_breakdown JSONB,
  credit_amount NUMERIC(12,2) DEFAULT 0,
  credit_remaining_balance NUMERIC(12,2) DEFAULT 0,
  credit_due_date TEXT,
  credit_status TEXT,
  credit_notes TEXT,
  credit_settled_date TEXT,
  customer_previous_balance NUMERIC(12,2) DEFAULT 0,
  customer_new_balance NUMERIC(12,2) DEFAULT 0,
  previous_khata_included NUMERIC(12,2) DEFAULT 0,
  previous_khata_invoices JSONB DEFAULT '[]'::jsonb,
  customer_signature TEXT,
  customer_signed_at TEXT,
  stamps_earned_this_sale INT DEFAULT 0,
  stamps_balance_after_sale INT,
  stamp_card_cycle INT,
  notes TEXT,
  cashier_name TEXT,
  sales_associate TEXT,
  tax_inclusive BOOLEAN DEFAULT TRUE,
  is_composition_scheme BOOLEAN DEFAULT FALSE,
  google_review_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sales ADD COLUMN IF NOT EXISTS promo_discount_amount NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS promo_title_applied TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_amount NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_remaining_balance NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_due_date TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_status TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_notes TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_settled_date TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_previous_balance NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_new_balance NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS previous_khata_included NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS previous_khata_invoices JSONB DEFAULT '[]'::jsonb;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_signature TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_signed_at TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS stamps_earned_this_sale INT DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS stamps_balance_after_sale INT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS stamp_card_cycle INT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS is_composition_scheme BOOLEAN DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_sales_invoice_number ON sales (invoice_number);
CREATE INDEX IF NOT EXISTS idx_sales_date ON sales (date);
CREATE INDEX IF NOT EXISTS idx_sales_customer_phone ON sales (customer_phone);

-- 5. VENDORS & SUPPLIERS
-- Used on: Vendors & Stock Entry (Supplier Ledgers)
CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  contact_person TEXT,
  phone TEXT,
  email TEXT,
  city TEXT,
  gstin TEXT,
  billed_payable_balance NUMERIC(12,2) DEFAULT 0,
  cash_payable_balance NUMERIC(12,2) DEFAULT 0,
  total_billed_purchased NUMERIC(12,2) DEFAULT 0,
  total_cash_purchased NUMERIC(12,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PURCHASES (DUAL LEDGER: CASH VS BILLED GOODS RECEIVED)
-- Used on: Vendors & Stock Entry (Goods Inwards & Invoices)
CREATE TABLE IF NOT EXISTS purchases (
  id TEXT PRIMARY KEY,
  purchase_number TEXT NOT NULL,
  vendor_id TEXT,
  vendor_name TEXT,
  date TEXT NOT NULL,
  invoice_type TEXT NOT NULL,
  items JSONB DEFAULT '[]'::jsonb,
  subtotal NUMERIC(12,2) DEFAULT 0,
  tax_amount NUMERIC(12,2) DEFAULT 0,
  total_amount NUMERIC(12,2) DEFAULT 0,
  paid_amount NUMERIC(12,2) DEFAULT 0,
  payment_status TEXT,
  payment_mode TEXT,
  notes TEXT,
  company_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. VENDOR PAYMENTS
-- Used on: Vendors & Stock Entry (Payment Vouchers & Settlements)
CREATE TABLE IF NOT EXISTS vendor_payments (
  id TEXT PRIMARY KEY,
  purchase_id TEXT,
  vendor_id TEXT NOT NULL,
  date TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  payment_mode TEXT NOT NULL,
  ledger_type TEXT NOT NULL,
  reference_no TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. ALTERATION & TAILOR JOBS
-- Used on: Alterations Tracker, POS Billing Checkout Slips
CREATE TABLE IF NOT EXISTS alterations (
  id TEXT PRIMARY KEY,
  sale_id TEXT,
  invoice_number TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  garment_name TEXT,
  size TEXT,
  color TEXT,
  alteration_notes TEXT,
  tailor_name TEXT,
  promised_date TEXT,
  status TEXT DEFAULT 'Pending',
  created_date TEXT,
  customer_notified_at TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. CREDIT NOTES (RETURNS & EXCHANGES)
-- Used on: Returns & Credit Page, POS Billing Redemption
CREATE TABLE IF NOT EXISTS credit_notes (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  original_invoice_number TEXT,
  company_id TEXT,
  company_name TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  amount NUMERIC(12,2) NOT NULL,
  remaining_amount NUMERIC(12,2) NOT NULL,
  status TEXT DEFAULT 'active',
  issued_date TEXT,
  expiry_date TEXT,
  items_returned JSONB DEFAULT '[]'::jsonb,
  notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. DAY REGISTERS & Z-REPORTS
-- Used on: Day Register (Z), Close Day & Count Cash, End of Day Summary
CREATE TABLE IF NOT EXISTS day_registers (
  id TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  company_id TEXT NOT NULL,
  opening_cash NUMERIC(12,2) DEFAULT 0,
  expenses JSONB DEFAULT '[]'::jsonb,
  cash_drops JSONB DEFAULT '[]'::jsonb,
  closing_cash_counted NUMERIC(12,2),
  closing_notes TEXT,
  closed_at TEXT,
  status TEXT DEFAULT 'open',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. STAFF USERS & PERMISSIONS (RBAC)
-- Used on: Settings Staff, Login / Lock Screen, Cashier Tracking
CREATE TABLE IF NOT EXISTS staff_users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'sales_cashier',
  avatar TEXT,
  designation TEXT,
  allowed_tabs JSONB DEFAULT '[]'::jsonb,
  module_permissions JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. PARKED CARTS & HELD BILLS
-- Used on: POS Billing (Multi-Ticket Hold & Recall)
CREATE TABLE IF NOT EXISTS parked_carts (
  id TEXT PRIMARY KEY,
  ticket_number INT NOT NULL,
  label TEXT,
  parked_at TEXT,
  cashier_name TEXT,
  customer_id TEXT,
  customer_name TEXT,
  customer_phone TEXT,
  items JSONB DEFAULT '[]'::jsonb,
  selected_associate TEXT,
  applied_coupon JSONB,
  applied_credit_note JSONB,
  redeemed_points NUMERIC(12,2) DEFAULT 0,
  subtotal NUMERIC(12,2) DEFAULT 0,
  grand_total NUMERIC(12,2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. COUPONS & PROMO DISCOUNTS
-- Used on: POS Billing Discounts & Coupons
CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  discount_type TEXT NOT NULL,
  discount_value NUMERIC(12,2) NOT NULL,
  min_bill_amount NUMERIC(12,2) DEFAULT 0,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. APP SETTINGS & CONFIGURATIONS
-- Used on: Settings Store Preferences, Terminal Security, Dynamic UPI QR, Barcode/QR formats
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. CUSTOMER DISPLAY SETTINGS & DIGITAL SIGNAGE STUDIO
-- Used on: Customer Screen Studio, Dual-Monitor Secondary Display, Festive Themes & Idle Media
CREATE TABLE IF NOT EXISTS customer_display_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  display_mode TEXT NOT NULL DEFAULT 'dark',
  active_festive_theme TEXT NOT NULL DEFAULT 'modern',
  brand_name_override TEXT,
  brand_tagline_override TEXT,
  store_phone TEXT,
  store_instagram TEXT,
  enable_slideshow BOOLEAN NOT NULL DEFAULT TRUE,
  slide_interval_seconds INT NOT NULL DEFAULT 6,
  slides JSONB NOT NULL DEFAULT '[]'::jsonb,
  enable_video_showcase BOOLEAN NOT NULL DEFAULT TRUE,
  video_url TEXT,
  video_title TEXT,
  video_subtitle TEXT,
  auto_loop_video BOOLEAN NOT NULL DEFAULT TRUE,
  auto_mute_video BOOLEAN NOT NULL DEFAULT TRUE,
  enable_marquee BOOLEAN NOT NULL DEFAULT TRUE,
  marquee_speed TEXT NOT NULL DEFAULT 'normal',
  marquee_text TEXT,
  enable_promo_cards BOOLEAN NOT NULL DEFAULT TRUE,
  promo_cards JSONB NOT NULL DEFAULT '[]'::jsonb,
  show_dynamic_upi_qr BOOLEAN NOT NULL DEFAULT TRUE,
  upi_id_override TEXT,
  upi_merchant_name_override TEXT,
  customer_greeting_size TEXT NOT NULL DEFAULT '3xl',
  show_customer_loyalty BOOLEAN NOT NULL DEFAULT TRUE,
  show_customer_vip_badge BOOLEAN NOT NULL DEFAULT TRUE,
  mask_customer_phone BOOLEAN NOT NULL DEFAULT FALSE,
  show_savings_callout BOOLEAN NOT NULL DEFAULT TRUE,
  show_google_review_qr BOOLEAN NOT NULL DEFAULT TRUE,
  google_review_url TEXT,
  post_checkout_idle_timeout_seconds INT NOT NULL DEFAULT 15,
  user_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. AUTOMATED PROMOTIONS & DEALS (BOGO, Cart Slabs, Bundles)
CREATE TABLE IF NOT EXISTS promotions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  code TEXT,
  type TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  applicable_category TEXT,
  min_quantity INTEGER,
  free_quantity INTEGER,
  bundle_price NUMERIC(12,2),
  min_cart_amount NUMERIC(12,2),
  slab_discount_amount NUMERIC(12,2),
  slab_discount_percent NUMERIC(5,2),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. PHYSICAL STOCK TAKE AUDITS & RECONCILIATIONS
CREATE TABLE IF NOT EXISTS stock_audits (
  id TEXT PRIMARY KEY,
  session_name TEXT NOT NULL,
  audited_at TIMESTAMPTZ DEFAULT NOW(),
  auditor_name TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  category_filter TEXT,
  notes TEXT,
  total_expected_qty INTEGER DEFAULT 0,
  total_counted_qty INTEGER DEFAULT 0,
  discrepancy_cost NUMERIC(12,2) DEFAULT 0,
  items JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 16. MULTI-BRANCH STOCK TRANSFERS (STO)
CREATE TABLE IF NOT EXISTS stock_transfers (
  id TEXT PRIMARY KEY,
  transfer_number TEXT NOT NULL UNIQUE,
  date TIMESTAMPTZ DEFAULT NOW(),
  source_branch TEXT NOT NULL,
  destination_branch TEXT NOT NULL,
  dispatched_by TEXT NOT NULL,
  received_by TEXT,
  received_at TIMESTAMPTZ,
  status TEXT DEFAULT 'in_transit',
  total_dispatched_qty INTEGER NOT NULL DEFAULT 0,
  total_received_qty INTEGER,
  vehicle_or_challan_no TEXT,
  notes TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- 17. SALES ASSOCIATE COMMISSION CONFIGURATIONS
CREATE TABLE IF NOT EXISTS associate_commissions (
  associate_name TEXT PRIMARY KEY,
  monthly_sales_target NUMERIC(12,2) DEFAULT 150000,
  base_commission_percent NUMERIC(5,2) DEFAULT 1.5,
  bonus_commission_percent NUMERIC(5,2) DEFAULT 2.5,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 18. WHATSAPP CAMPAIGN TEMPLATES
CREATE TABLE IF NOT EXISTS campaign_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  target_segment TEXT NOT NULL,
  message_template TEXT NOT NULL,
  coupon_code TEXT,
  discount_text TEXT
);

-- 19. DIGITAL GIFT CARDS & VOUCHERS
CREATE TABLE IF NOT EXISTS gift_vouchers (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  barcode TEXT NOT NULL,
  initial_amount NUMERIC(12,2) NOT NULL,
  current_balance NUMERIC(12,2) NOT NULL,
  issued_to_name TEXT NOT NULL,
  issued_to_phone TEXT NOT NULL,
  sender_name TEXT,
  message TEXT,
  expiry_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  issued_by TEXT,
  redemptions JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gift_vouchers_code ON gift_vouchers (code);
CREATE INDEX IF NOT EXISTS idx_gift_vouchers_barcode ON gift_vouchers (barcode);
CREATE INDEX IF NOT EXISTS idx_gift_vouchers_phone ON gift_vouchers (issued_to_phone);

-- 20. CUSTOMER BESPOKE MEASUREMENT PROFILES
CREATE TABLE IF NOT EXISTS customer_measurements (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  profile_name TEXT NOT NULL,
  garment_type TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT,
  values JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_customer_measurements_cust ON customer_measurements (customer_id);

-- 21. ASSOCIATE COMMISSION PAYOUTS
CREATE TABLE IF NOT EXISTS associate_commission_payouts (
  id TEXT PRIMARY KEY,
  associate_name TEXT NOT NULL,
  period_month TEXT NOT NULL,
  total_sales_revenue NUMERIC(12,2) NOT NULL DEFAULT 0,
  bills_handled INTEGER NOT NULL DEFAULT 0,
  target_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  target_achieved_percent NUMERIC(6,2) NOT NULL DEFAULT 0,
  commission_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  bonus_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
  total_payout NUMERIC(12,2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  paid_by TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE alterations ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE day_registers ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE promotions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_transfers ENABLE ROW LEVEL SECURITY;
ALTER TABLE associate_commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaign_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_vouchers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE associate_commission_payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_display_settings ENABLE ROW LEVEL SECURITY;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_companies_all') THEN
    CREATE POLICY pos_companies_all ON companies FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_products_all') THEN
    CREATE POLICY pos_products_all ON products FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_customers_all') THEN
    CREATE POLICY pos_customers_all ON customers FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_sales_all') THEN
    CREATE POLICY pos_sales_all ON sales FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_vendors_all') THEN
    CREATE POLICY pos_vendors_all ON vendors FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_purchases_all') THEN
    CREATE POLICY pos_purchases_all ON purchases FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_vendor_payments_all') THEN
    CREATE POLICY pos_vendor_payments_all ON vendor_payments FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_alterations_all') THEN
    CREATE POLICY pos_alterations_all ON alterations FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_credit_notes_all') THEN
    CREATE POLICY pos_credit_notes_all ON credit_notes FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_day_registers_all') THEN
    CREATE POLICY pos_day_registers_all ON day_registers FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_staff_users_all') THEN
    CREATE POLICY pos_staff_users_all ON staff_users FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_coupons_all') THEN
    CREATE POLICY pos_coupons_all ON coupons FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_app_settings_all') THEN
    CREATE POLICY pos_app_settings_all ON app_settings FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_promotions_all') THEN
    CREATE POLICY pos_promotions_all ON promotions FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_stock_audits_all') THEN
    CREATE POLICY pos_stock_audits_all ON stock_audits FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_stock_transfers_all') THEN
    CREATE POLICY pos_stock_transfers_all ON stock_transfers FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_associate_commissions_all') THEN
    CREATE POLICY pos_associate_commissions_all ON associate_commissions FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_campaign_templates_all') THEN
    CREATE POLICY pos_campaign_templates_all ON campaign_templates FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_gift_vouchers_all') THEN
    CREATE POLICY pos_gift_vouchers_all ON gift_vouchers FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_customer_measurements_all') THEN
    CREATE POLICY pos_customer_measurements_all ON customer_measurements FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_associate_commission_payouts_all') THEN
    CREATE POLICY pos_associate_commission_payouts_all ON associate_commission_payouts FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'pos_customer_display_settings_all') THEN
    CREATE POLICY pos_customer_display_settings_all ON customer_display_settings FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

-- =============================================================================
-- MULTI-ACCOUNT ISOLATION & SCHEMA UPGRADES (SAFE TO RE-RUN)
-- Ensures every account (Google / Email) stores its own firms, settings,
-- employees, inventory, sales, customers, vendors, audits, and transfers.
-- =============================================================================

ALTER TABLE companies ADD COLUMN IF NOT EXISTS is_composition_scheme BOOLEAN DEFAULT FALSE;
ALTER TABLE companies ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE products ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE customers ADD COLUMN IF NOT EXISTS credit_limit NUMERIC(12,2) DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS outstanding_credit NUMERIC(12,2) DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS credit_status TEXT DEFAULT 'good';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS oldest_credit_date TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS vip_tier TEXT DEFAULT 'Regular';
ALTER TABLE customers ADD COLUMN IF NOT EXISTS lifetime_stamps INT DEFAULT 0;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS last_stamp_date TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS stamp_reward_available TEXT;
ALTER TABLE customers ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE sales ADD COLUMN IF NOT EXISTS is_composition_scheme BOOLEAN DEFAULT FALSE;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS promo_discount_amount NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS promo_title_applied TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_amount NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_remaining_balance NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_due_date TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS credit_status TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_previous_balance NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_new_balance NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS previous_khata_included NUMERIC(12,2) DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS previous_khata_invoices JSONB DEFAULT '[]'::jsonb;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_signature TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS customer_signed_at TEXT;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS stamps_earned_this_sale INT DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS stamps_balance_after_sale INT DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS stamp_card_cycle INT DEFAULT 0;
ALTER TABLE sales ADD COLUMN IF NOT EXISTS user_id UUID;

ALTER TABLE vendors ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE purchases ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE vendor_payments ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE alterations ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE credit_notes ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE day_registers ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE staff_users ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE parked_carts ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE coupons ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE app_settings ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE promotions ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE stock_audits ADD COLUMN IF NOT EXISTS audit_number TEXT;
ALTER TABLE stock_audits ADD COLUMN IF NOT EXISTS net_variance INT DEFAULT 0;
ALTER TABLE stock_audits ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE stock_transfers ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE associate_commissions ADD COLUMN IF NOT EXISTS id TEXT;
ALTER TABLE associate_commissions ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE campaign_templates ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE gift_vouchers ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE customer_measurements ADD COLUMN IF NOT EXISTS user_id UUID;
ALTER TABLE associate_commission_payouts ADD COLUMN IF NOT EXISTS user_id UUID;

-- Drop single-column global unique constraints that could block two separate store accounts
ALTER TABLE customers DROP CONSTRAINT IF EXISTS customers_phone_key;
ALTER TABLE sales DROP CONSTRAINT IF EXISTS sales_invoice_number_key;
ALTER TABLE credit_notes DROP CONSTRAINT IF EXISTS credit_notes_code_key;
ALTER TABLE staff_users DROP CONSTRAINT IF EXISTS staff_users_username_key;
ALTER TABLE stock_transfers DROP CONSTRAINT IF EXISTS stock_transfers_transfer_number_key;
ALTER TABLE gift_vouchers DROP CONSTRAINT IF EXISTS gift_vouchers_code_key;

-- Indexes for fast per-account lookups
CREATE INDEX IF NOT EXISTS idx_companies_user_id ON companies (user_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON products (user_id);
CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers (user_id);
CREATE INDEX IF NOT EXISTS idx_sales_user_id ON sales (user_id);
CREATE INDEX IF NOT EXISTS idx_vendors_user_id ON vendors (user_id);
CREATE INDEX IF NOT EXISTS idx_purchases_user_id ON purchases (user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_payments_user_id ON vendor_payments (user_id);
CREATE INDEX IF NOT EXISTS idx_alterations_user_id ON alterations (user_id);
CREATE INDEX IF NOT EXISTS idx_credit_notes_user_id ON credit_notes (user_id);
CREATE INDEX IF NOT EXISTS idx_day_registers_user_id ON day_registers (user_id);
CREATE INDEX IF NOT EXISTS idx_staff_users_user_id ON staff_users (user_id);
CREATE INDEX IF NOT EXISTS idx_parked_carts_user_id ON parked_carts (user_id);
CREATE INDEX IF NOT EXISTS idx_app_settings_user_id ON app_settings (user_id);
CREATE INDEX IF NOT EXISTS idx_promotions_user_id ON promotions (user_id);
CREATE INDEX IF NOT EXISTS idx_stock_audits_user_id ON stock_audits (user_id);
CREATE INDEX IF NOT EXISTS idx_stock_transfers_user_id ON stock_transfers (user_id);
CREATE INDEX IF NOT EXISTS idx_associate_commissions_user_id ON associate_commissions (user_id);
CREATE INDEX IF NOT EXISTS idx_campaign_templates_user_id ON campaign_templates (user_id);
CREATE INDEX IF NOT EXISTS idx_gift_vouchers_user_id ON gift_vouchers (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_measurements_user_id ON customer_measurements (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_display_settings_user_id ON customer_display_settings (user_id);

-- 23. CUSTOMER-FACING STORE PORTAL & PWA CONFIGURATION
CREATE TABLE IF NOT EXISTS store_portal_configs (
  id TEXT PRIMARY KEY,
  user_id UUID,
  brand_name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  call_phone TEXT NOT NULL,
  whatsapp_phone TEXT,
  address TEXT NOT NULL,
  google_maps_url TEXT,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 24. CUSTOMER REQUIREMENTS / WISHLIST REQUESTS FROM PORTAL
CREATE TABLE IF NOT EXISTS customer_requirements (
  id TEXT PRIMARY KEY,
  user_id UUID,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  requirement_title TEXT NOT NULL,
  category TEXT,
  preferred_size TEXT,
  budget TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_portal_configs_user_id ON store_portal_configs (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_requirements_user_id ON customer_requirements (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_requirements_phone ON customer_requirements (customer_phone);

ALTER TABLE store_portal_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_requirements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read store portal" ON store_portal_configs;
CREATE POLICY "Public read store portal" ON store_portal_configs FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner manage store portal" ON store_portal_configs;
CREATE POLICY "Owner manage store portal" ON store_portal_configs FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert customer requirements" ON customer_requirements;
CREATE POLICY "Public insert customer requirements" ON customer_requirements FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public read customer requirements" ON customer_requirements;
CREATE POLICY "Public read customer requirements" ON customer_requirements FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner update customer requirements" ON customer_requirements;
CREATE POLICY "Owner update customer requirements" ON customer_requirements FOR UPDATE USING (true) WITH CHECK (true);

ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_install_banner BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_call_button BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_check_in_card BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_loyalty_points BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_social_links BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_requirements_form BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_address BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS store_slug TEXT;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS enable_virtual_try_on BOOLEAN DEFAULT false;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS virtual_try_on_daily_limit INT DEFAULT 10;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS theme JSONB;
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 25. STORE PUSH NOTIFICATIONS & CUSTOMER BROADCASTS
CREATE TABLE IF NOT EXISTS store_notifications (
  id TEXT PRIMARY KEY,
  user_id UUID,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  target_phone TEXT,
  link_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 26. CUSTOMER WEB PUSH SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id UUID,
  customer_phone TEXT,
  endpoint TEXT NOT NULL,
  subscription JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_notifications_user_id ON store_notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions (user_id);

ALTER TABLE store_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read store notifications" ON store_notifications;
CREATE POLICY "Public read store notifications" ON store_notifications FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner insert store notifications" ON store_notifications;
CREATE POLICY "Owner insert store notifications" ON store_notifications FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public manage push subscriptions" ON push_subscriptions;
CREATE POLICY "Public manage push subscriptions" ON push_subscriptions FOR ALL USING (true) WITH CHECK (true);

-- 23. CUSTOMER-FACING STORE PORTAL & PWA CONFIGURATION
CREATE TABLE IF NOT EXISTS store_portal_configs (
  id TEXT PRIMARY KEY,
  user_id UUID,
  brand_name TEXT NOT NULL,
  tagline TEXT,
  logo_url TEXT,
  call_phone TEXT NOT NULL,
  whatsapp_phone TEXT,
  address TEXT NOT NULL,
  google_maps_url TEXT,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 24. CUSTOMER REQUIREMENTS / WISHLIST REQUESTS FROM PORTAL
CREATE TABLE IF NOT EXISTS customer_requirements (
  id TEXT PRIMARY KEY,
  user_id UUID,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  requirement_title TEXT NOT NULL,
  category TEXT,
  preferred_size TEXT,
  budget TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_portal_configs_user_id ON store_portal_configs (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_requirements_user_id ON customer_requirements (user_id);
CREATE INDEX IF NOT EXISTS idx_customer_requirements_phone ON customer_requirements (customer_phone);

ALTER TABLE store_portal_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_requirements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read store portal" ON store_portal_configs;
CREATE POLICY "Public read store portal" ON store_portal_configs FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner manage store portal" ON store_portal_configs;
CREATE POLICY "Owner manage store portal" ON store_portal_configs FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public insert customer requirements" ON customer_requirements;
CREATE POLICY "Public insert customer requirements" ON customer_requirements FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Public read customer requirements" ON customer_requirements;
CREATE POLICY "Public read customer requirements" ON customer_requirements FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner update customer requirements" ON customer_requirements;
CREATE POLICY "Owner update customer requirements" ON customer_requirements FOR UPDATE USING (true) WITH CHECK (true);

ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_install_banner BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_call_button BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_check_in_card BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_loyalty_points BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_social_links BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_requirements_form BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS show_address BOOLEAN DEFAULT true;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS store_slug TEXT;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS enable_virtual_try_on BOOLEAN DEFAULT false;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS virtual_try_on_daily_limit INT DEFAULT 10;
ALTER TABLE store_portal_configs ADD COLUMN IF NOT EXISTS theme JSONB;
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;

-- 25. STORE PUSH NOTIFICATIONS & CUSTOMER BROADCASTS
CREATE TABLE IF NOT EXISTS store_notifications (
  id TEXT PRIMARY KEY,
  user_id UUID,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  target_phone TEXT,
  link_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 26. CUSTOMER WEB PUSH SUBSCRIPTIONS
CREATE TABLE IF NOT EXISTS push_subscriptions (
  id TEXT PRIMARY KEY,
  user_id UUID,
  customer_phone TEXT,
  endpoint TEXT NOT NULL,
  subscription JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_store_notifications_user_id ON store_notifications (user_id);
CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id ON push_subscriptions (user_id);

ALTER TABLE store_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read store notifications" ON store_notifications;
CREATE POLICY "Public read store notifications" ON store_notifications FOR SELECT USING (true);
DROP POLICY IF EXISTS "Owner insert store notifications" ON store_notifications;
CREATE POLICY "Owner insert store notifications" ON store_notifications FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public manage push subscriptions" ON push_subscriptions;
CREATE POLICY "Public manage push subscriptions" ON push_subscriptions FOR ALL USING (true) WITH CHECK (true);
