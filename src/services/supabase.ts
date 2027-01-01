import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  Company,
  Product,
  Customer,
  SaleTransaction,
  Vendor,
  PurchaseOrder,
  VendorPaymentRecord,
  AlterationRecord,
  CreditNote,
  DayEndRegister,
  UserAccount,
  CouponCode,
  LoyaltyConfig,
  GiftVoucher,
  GarmentMeasurementProfile,
  PromotionRule,
  CustomerCreditPayment,
  StockAuditSession,
  StockTransferOrder,
  ParkedCart,
  AssociateCommissionConfig,
  WhatsAppCampaignTemplate,
  StorePortalConfig,
  CustomerRequirement,
  StoreNotification,
} from '../types';
import {
  CustomerDisplayCustomConfig,
  DEFAULT_CUSTOMER_DISPLAY_CONFIG,
} from '../utils/customerDisplayConfig';
import { DEFAULT_PORTAL_THEME } from '../utils/portalThemes';
import { hashCustomerPin } from '../utils/portalPinAuth';

export const SUPABASE_STORAGE_KEYS = {
  URL: 'garment_os_supabase_url',
  ANON_KEY: 'garment_os_supabase_anon_key',
  LAST_SYNC: 'garment_os_supabase_last_sync',
  AUTO_SYNC: 'garment_os_supabase_auto_sync',
};

let cachedClient: SupabaseClient | null = null;
let lastKnownUrl = '';
let lastKnownKey = '';

export const DEFAULT_SUPABASE_URL = 'https://gkmfgstlsphnflqedjlb.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdrbWZnc3Rsc3BobmZscWVkamxiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM1MTUyMzMsImV4cCI6MjEwOTA5MTIzM30.gt7c6QnKzyanE6wpQXh7-ez6v1Osu1WuJI8ML-UVewU';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConfigured: boolean;
  source: 'env' | 'storage' | 'default' | 'none';
}

export function getSupabaseConfig(): SupabaseConfig {
  const envUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
    (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_URL) ||
    '';
  const envKey =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) ||
    (typeof process !== 'undefined' && process.env?.VITE_SUPABASE_ANON_KEY) ||
    '';

  if (envUrl && envKey) {
    return {
      url: envUrl.trim(),
      anonKey: envKey.trim(),
      isConfigured: true,
      source: 'env',
    };
  }

  try {
    const storedUrl = localStorage.getItem(SUPABASE_STORAGE_KEYS.URL) || '';
    const storedKey = localStorage.getItem(SUPABASE_STORAGE_KEYS.ANON_KEY) || '';

    if (storedUrl && storedKey) {
      return {
        url: storedUrl.trim(),
        anonKey: storedKey.trim(),
        isConfigured: true,
        source: 'storage',
      };
    }
  } catch {
    // Ignore localStorage errors
  }

  // Pre-configured production fallback so fresh devices connect automatically
  if (DEFAULT_SUPABASE_URL && DEFAULT_SUPABASE_ANON_KEY) {
    return {
      url: DEFAULT_SUPABASE_URL,
      anonKey: DEFAULT_SUPABASE_ANON_KEY,
      isConfigured: true,
      source: 'default',
    };
  }

  return {
    url: '',
    anonKey: '',
    isConfigured: false,
    source: 'none',
  };
}

export function saveSupabaseCredentials(url: string, anonKey: string): void {
  try {
    localStorage.setItem(SUPABASE_STORAGE_KEYS.URL, url.trim());
    localStorage.setItem(SUPABASE_STORAGE_KEYS.ANON_KEY, anonKey.trim());
  } catch (err) {
    console.warn('Failed to save Supabase credentials to localStorage:', err);
  }
  cachedClient = null;
  lastKnownUrl = '';
  lastKnownKey = '';
}

export function clearSupabaseCredentials(): void {
  try {
    localStorage.removeItem(SUPABASE_STORAGE_KEYS.URL);
    localStorage.removeItem(SUPABASE_STORAGE_KEYS.ANON_KEY);
    localStorage.removeItem(SUPABASE_STORAGE_KEYS.LAST_SYNC);
  } catch { }
  cachedClient = null;
  lastKnownUrl = '';
  lastKnownKey = '';
}

export function getSupabase(): SupabaseClient | null {
  const config = getSupabaseConfig();
  if (!config.isConfigured || !config.url || !config.anonKey) {
    return null;
  }

  if (cachedClient && lastKnownUrl === config.url && lastKnownKey === config.anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
    lastKnownUrl = config.url;
    lastKnownKey = config.anonKey;
    return cachedClient;
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
}

// -----------------------------------------------------------------------------
// SUPABASE AUTHENTICATION API (GOOGLE OAUTH & EMAIL)
// -----------------------------------------------------------------------------

export async function signInWithGoogle(): Promise<{ error: Error | null }> {
  const supabase = getSupabase();
  if (!supabase) return { error: new Error('Supabase client not initialized') };

  const redirectUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : undefined;

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
      queryParams: {
        access_type: 'offline',
        prompt: 'select_account',
      },
    },
  });
  return { error };
}

export function normalizeAuthIdentifier(identifier: string): string {
  const trimmed = identifier.trim().toLowerCase();
  if (trimmed.includes('@')) {
    return trimmed;
  }
  const cleanUsername = trimmed.replace(/[^a-z0-9._-]/g, '');
  return `${cleanUsername || 'store'}@garmentos.store`;
}

export function displayAuthIdentifier(emailOrIdentifier?: string): string {
  if (!emailOrIdentifier) return '';
  if (emailOrIdentifier.endsWith('@garmentos.store')) {
    return emailOrIdentifier.replace('@garmentos.store', '');
  }
  return emailOrIdentifier;
}

export async function signInWithEmail(identifier: string, password: string) {
  const supabase = getSupabase();
  if (!supabase) return { error: new Error('Supabase client not initialized'), user: null, session: null };

  const email = normalizeAuthIdentifier(identifier);
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  return { error, user: data?.user || null, session: data?.session || null };
}

export async function signUpWithEmail(identifier: string, password: string, fullName?: string) {
  const supabase = getSupabase();
  if (!supabase) return { error: new Error('Supabase client not initialized'), user: null, session: null };

  const email = normalizeAuthIdentifier(identifier);
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName || displayAuthIdentifier(identifier),
        username: displayAuthIdentifier(identifier),
      },
    },
  });
  return { error, user: data?.user || null, session: data?.session || null };
}

export async function signOutCloud() {
  const supabase = getSupabase();
  if (!supabase) return { error: null };
  const { error } = await supabase.auth.signOut();
  return { error };
}

export async function getCloudSession() {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data: { session } } = await supabase.auth.getSession();
  return session;
}

export async function getCloudUser() {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function testSupabaseConnection(
  overrideUrl?: string,
  overrideKey?: string
): Promise<{ success: boolean; message: string }> {
  try {
    const config = getSupabaseConfig();
    const url = overrideUrl || config.url;
    const key = overrideKey || config.anonKey;

    if (!url || !key) {
      return { success: false, message: 'Please provide both Supabase Project URL and Anon Public Key.' };
    }

    if (!url.startsWith('https://')) {
      return { success: false, message: 'Supabase URL must start with https://' };
    }

    const testClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { error } = await testClient.from('products').select('id').limit(1);

    if (error) {
      if (
        error.code === '42P01' ||
        error.message.toLowerCase().includes('relation') ||
        error.message.toLowerCase().includes('does not exist')
      ) {
        return {
          success: false,
          message: `Connected to Supabase, but database tables are missing. Please run supabase_schema.sql in the Supabase SQL Editor.`,
        };
      }
      return { success: false, message: `Supabase Error: ${error.message}` };
    }

    return { success: true, message: 'Successfully connected to Supabase PostgreSQL database!' };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Network error connecting to Supabase.' };
  }
}

// -----------------------------------------------------------------------------
// DATA MAPPINGS: React camelCase <-> PostgreSQL snake_case FOR ALL PAGES
// -----------------------------------------------------------------------------

export function stripUserPrefix(val: any, userId?: string): string {
  if (!val || typeof val !== 'string') return val || '';
  if (userId && val.startsWith(`${userId}_`)) {
    return val.slice(userId.length + 1);
  }
  return val;
}

// 1. COMPANIES (Store Profiles)
export function mapCompanyToDb(c: Company, userId?: string) {
  return {
    id: c.id,
    name: c.name,
    legal_name: c.legalName,
    type: c.type,
    tax_id: c.taxId,
    address: c.address,
    city: c.city,
    phone: c.phone,
    email: c.email,
    invoice_prefix: c.invoicePrefix,
    current_invoice_number: c.currentInvoiceNumber,
    return_policy: c.returnPolicy,
    accent_color: c.accentColor,
    tagline: c.tagline,
    is_default: c.isDefault || false,
    enable_dynamic_garment_gst: c.enableDynamicGarmentGst ?? true,
    tax_inclusive: c.taxInclusive ?? true,
    is_composition_scheme: c.isCompositionScheme ?? false,
    google_review_url: c.googleReviewUrl || null,
    logo_url: c.logoUrl || null,
    logo_display_mode: c.logoDisplayMode || 'logo_and_name',
    receipt_logo_display_mode: c.receiptLogoDisplayMode || c.logoDisplayMode || 'logo_and_name',
    customer_screen_logo_display_mode: c.customerScreenLogoDisplayMode || c.logoDisplayMode || 'logo_and_name',
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCompanyFromDb(row: any): Company {
  const cleanId =
    row.id && typeof row.id === 'string' && row.user_id && row.id.startsWith(row.user_id + '_')
      ? row.id.slice(row.user_id.length + 1)
      : row.id;

  return {
    id: cleanId,
    name: row.name,
    legalName: row.legal_name || row.name,
    type: row.type || 'billed',
    taxId: row.tax_id || '',
    address: row.address || '',
    city: row.city || '',
    phone: row.phone || '',
    email: row.email || '',
    invoicePrefix: row.invoice_prefix || 'INV',
    currentInvoiceNumber: row.current_invoice_number || 1000,
    returnPolicy: row.return_policy || '',
    accentColor: row.accent_color || '#4f46e5',
    tagline: row.tagline || '',
    isDefault: row.is_default || false,
    enableDynamicGarmentGst: row.enable_dynamic_garment_gst ?? true,
    taxInclusive: row.tax_inclusive ?? true,
    isCompositionScheme: row.is_composition_scheme ?? false,
    googleReviewUrl: row.google_review_url || '',
    logoUrl: row.logo_url || undefined,
    logoDisplayMode: row.logo_display_mode || (row.logo_url ? 'logo_and_name' : 'name_only'),
    receiptLogoDisplayMode: row.receipt_logo_display_mode || row.logo_display_mode || (row.logo_url ? 'logo_and_name' : 'name_only'),
    customerScreenLogoDisplayMode: row.customer_screen_logo_display_mode || row.logo_display_mode || (row.logo_url ? 'logo_and_name' : 'name_only'),
  };
}

// 2. PRODUCTS (Inventory, POS, Price Tags)
export function mapProductToDb(p: Product, userId?: string) {
  return {
    id: p.id,
    sku: p.sku,
    barcode: p.barcode,
    name: p.name,
    category: p.category,
    sub_category: p.subCategory,
    size: p.size,
    color: p.color,
    season: p.season,
    cost_price: p.costPrice,
    selling_price: p.sellingPrice,
    stock: p.stock,
    defective_stock: p.defectiveStock || 0,
    min_stock_alert: p.minStockAlert,
    tax_rate: p.taxRate,
    tax_inclusive: p.taxInclusive ?? true,
    purchase_source: p.purchaseSource || null,
    description: p.description || null,
    image_url: p.imageUrl || null,
    images: Array.isArray(p.images) ? p.images : [],
    brand: p.brand || null,
    rack: p.rack || null,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapProductFromDb(row: any): Product {
  const cleanId = stripUserPrefix(row.id, row.user_id);

  return {
    id: cleanId,
    sku: row.sku,
    barcode: row.barcode,
    name: row.name,
    category: row.category,
    subCategory: row.sub_category || '',
    size: row.size || '',
    color: row.color || '',
    season: row.season || 'All-Season',
    costPrice: Number(row.cost_price) || 0,
    sellingPrice: Number(row.selling_price) || 0,
    stock: Number(row.stock) || 0,
    defectiveStock: Number(row.defective_stock) || 0,
    minStockAlert: Number(row.min_stock_alert) || 5,
    taxRate: Number(row.tax_rate) || 5,
    taxInclusive: row.tax_inclusive ?? true,
    purchaseSource: row.purchase_source || undefined,
    description: row.description || undefined,
    imageUrl: row.image_url || undefined,
    images: Array.isArray(row.images) && row.images.length > 0 ? row.images : undefined,
    brand: row.brand || undefined,
    rack: row.rack || undefined,
  };
}

// 3. CUSTOMERS (CRM, Loyalty)
export function mapCustomerToDb(c: Customer, userId?: string) {
  const profileWithExtras = {
    ...(c.profile || {}),
    loyaltyStamps: c.loyaltyStamps ?? c.profile?.loyaltyStamps ?? 0,
    stampCardCyclesCompleted: c.stampCardCyclesCompleted ?? c.profile?.stampCardCyclesCompleted ?? 0,
    stampHistory: c.stampHistory ?? c.profile?.stampHistory ?? [],
    creditLimit: c.creditLimit,
    outstandingCredit: c.outstandingCredit,
    creditStatus: c.creditStatus,
    oldestCreditDate: c.oldestCreditDate,
    vipTier: c.vipTier,
    lifetimeStamps: c.lifetimeStamps,
    lastStampDate: c.lastStampDate,
    stampRewardAvailable: c.stampRewardAvailable,
  };

  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email || null,
    loyalty_points: c.loyaltyPoints || 0,
    loyalty_stamps: c.loyaltyStamps ?? c.profile?.loyaltyStamps ?? 0,
    stamp_card_cycles_completed: c.stampCardCyclesCompleted ?? c.profile?.stampCardCyclesCompleted ?? 0,
    total_spend: c.totalSpend || 0,
    total_visits: c.totalVisits || 0,
    created_at: c.createdAt,
    last_purchase_date: c.lastPurchaseDate || null,
    notes: c.notes || null,
    is_vip: c.isVip || false,
    vip_tier: c.vipTier || 'Regular',
    credit_limit: c.creditLimit || 0,
    outstanding_credit: c.outstandingCredit || 0,
    credit_status: c.creditStatus || 'good',
    oldest_credit_date: c.oldestCreditDate || null,
    lifetime_stamps: c.lifetimeStamps || 0,
    last_stamp_date: c.lastStampDate || null,
    stamp_reward_available: c.stampRewardAvailable || null,
    profile: profileWithExtras,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCustomerFromDb(row: any): Customer {
  const prof = row.profile || {};
  return {
    id: stripUserPrefix(row.id, row.user_id),
    name: row.name,
    phone: row.phone,
    email: row.email || undefined,
    loyaltyPoints: Number(row.loyalty_points) || 0,
    loyaltyStamps: Number(row.loyalty_stamps ?? prof.loyaltyStamps) || 0,
    stampCardCyclesCompleted: Number(row.stamp_card_cycles_completed ?? prof.stampCardCyclesCompleted) || 0,
    stampHistory: prof.stampHistory || undefined,
    totalSpend: Number(row.total_spend) || 0,
    totalVisits: Number(row.total_visits) || 0,
    createdAt: row.created_at || new Date().toISOString(),
    lastPurchaseDate: row.last_purchase_date || undefined,
    notes: row.notes || undefined,
    isVip: row.is_vip || false,
    vipTier: row.vip_tier || prof.vipTier || undefined,
    creditLimit: row.credit_limit !== undefined ? Number(row.credit_limit) : prof.creditLimit,
    outstandingCredit: row.outstanding_credit !== undefined ? Number(row.outstanding_credit) : prof.outstandingCredit,
    creditStatus: row.credit_status || prof.creditStatus || undefined,
    oldestCreditDate: row.oldest_credit_date || prof.oldestCreditDate || undefined,
    lifetimeStamps: row.lifetime_stamps !== undefined ? Number(row.lifetime_stamps) : prof.lifetimeStamps,
    lastStampDate: row.last_stamp_date || prof.lastStampDate || undefined,
    stampRewardAvailable: row.stamp_reward_available || prof.stampRewardAvailable || undefined,
    profile: row.profile || undefined,
  };
}

// 4. SALES (POS Invoices, Reports)
export function mapSaleToDb(s: SaleTransaction, userId?: string) {
  return {
    id: s.id,
    invoice_number: s.invoiceNumber,
    company_id: s.companyId,
    company_name: s.companyName,
    company_tax_id: s.companyTaxId,
    company_address: s.companyAddress,
    company_phone: s.companyPhone,
    company_return_policy: s.companyReturnPolicy,
    date: s.date,
    customer_id: s.customerId || null,
    customer_name: s.customerName,
    customer_phone: s.customerPhone,
    items: s.items || [],
    subtotal: s.subtotal,
    item_discounts_total: s.itemDiscountsTotal || 0,
    loyalty_points_used: s.loyaltyPointsUsed || 0,
    loyalty_discount_amount: s.loyaltyDiscountAmount || 0,
    coupon_code_applied: s.couponCodeApplied || null,
    coupon_discount_amount: s.couponDiscountAmount || 0,
    promo_discount_amount: s.promoDiscountAmount || 0,
    promo_title_applied: s.promoTitleApplied || null,
    credit_note_code_applied: s.creditNoteCodeApplied || null,
    credit_note_discount_amount: s.creditNoteDiscountAmount || 0,
    tax_total: s.taxTotal || 0,
    grand_total: s.grandTotal || 0,
    payment_mode: s.paymentMode,
    cash_tendered: s.cashTendered || null,
    change_due: s.changeDue || null,
    split_breakdown: s.splitBreakdown || null,
    credit_amount: s.creditAmount || 0,
    credit_remaining_balance: s.creditRemainingBalance || 0,
    credit_due_date: s.creditDueDate || null,
    credit_status: s.creditStatus || null,
    credit_notes: s.creditNotes || null,
    credit_settled_date: s.creditSettledDate || null,
    customer_previous_balance: s.customerPreviousBalance || 0,
    customer_new_balance: s.customerNewBalance || 0,
    previous_khata_included: s.previousKhataIncluded || 0,
    previous_khata_invoices: s.previousKhataInvoices || [],
    customer_signature: s.customerSignature || null,
    customer_signed_at: s.customerSignedAt || null,
    stamps_earned_this_sale: s.stampsEarnedThisSale || 0,
    stamps_balance_after_sale: s.stampsBalanceAfterSale ?? null,
    stamp_card_cycle: s.stampCardCycle ?? null,
    notes: s.notes || null,
    cashier_name: s.cashierName,
    sales_associate: s.salesAssociate || null,
    tax_inclusive: s.taxInclusive ?? true,
    is_composition_scheme: s.isCompositionScheme ?? false,
    google_review_url: s.googleReviewUrl || null,
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapSaleFromDb(row: any): SaleTransaction {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    invoiceNumber: row.invoice_number,
    companyId: stripUserPrefix(row.company_id, row.user_id),
    companyName: row.company_name,
    companyTaxId: row.company_tax_id || '',
    companyAddress: row.company_address || '',
    companyPhone: row.company_phone || '',
    companyReturnPolicy: row.company_return_policy || '',
    date: row.date,
    customerId: row.customer_id ? stripUserPrefix(row.customer_id, row.user_id) : undefined,
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    items: row.items || [],
    subtotal: Number(row.subtotal) || 0,
    itemDiscountsTotal: Number(row.item_discounts_total) || 0,
    loyaltyPointsUsed: Number(row.loyalty_points_used) || 0,
    loyaltyDiscountAmount: Number(row.loyalty_discount_amount) || 0,
    couponCodeApplied: row.coupon_code_applied || undefined,
    couponDiscountAmount: Number(row.coupon_discount_amount) || 0,
    promoDiscountAmount: row.promo_discount_amount ? Number(row.promo_discount_amount) : undefined,
    promoTitleApplied: row.promo_title_applied || undefined,
    creditNoteCodeApplied: row.credit_note_code_applied || undefined,
    creditNoteDiscountAmount: Number(row.credit_note_discount_amount) || 0,
    taxTotal: Number(row.tax_total) || 0,
    grandTotal: Number(row.grand_total) || 0,
    paymentMode: row.payment_mode || 'Cash',
    cashTendered: row.cash_tendered ? Number(row.cash_tendered) : undefined,
    changeDue: row.change_due ? Number(row.change_due) : undefined,
    splitBreakdown: row.split_breakdown || undefined,
    creditAmount: row.credit_amount ? Number(row.credit_amount) : undefined,
    creditRemainingBalance: row.credit_remaining_balance !== undefined && row.credit_remaining_balance !== null ? Number(row.credit_remaining_balance) : undefined,
    creditDueDate: row.credit_due_date || undefined,
    creditStatus: row.credit_status || undefined,
    creditNotes: row.credit_notes || undefined,
    creditSettledDate: row.credit_settled_date || undefined,
    customerPreviousBalance: row.customer_previous_balance ? Number(row.customer_previous_balance) : undefined,
    customerNewBalance: row.customer_new_balance ? Number(row.customer_new_balance) : undefined,
    previousKhataIncluded: row.previous_khata_included ? Number(row.previous_khata_included) : undefined,
    previousKhataInvoices: Array.isArray(row.previous_khata_invoices) && row.previous_khata_invoices.length > 0 ? row.previous_khata_invoices : undefined,
    customerSignature: row.customer_signature || undefined,
    customerSignedAt: row.customer_signed_at || undefined,
    stampsEarnedThisSale: row.stamps_earned_this_sale ? Number(row.stamps_earned_this_sale) : undefined,
    stampsBalanceAfterSale: row.stamps_balance_after_sale !== undefined && row.stamps_balance_after_sale !== null ? Number(row.stamps_balance_after_sale) : undefined,
    stampCardCycle: row.stamp_card_cycle !== undefined && row.stamp_card_cycle !== null ? Number(row.stamp_card_cycle) : undefined,
    notes: row.notes || undefined,
    cashierName: row.cashier_name || 'Cashier',
    salesAssociate: row.sales_associate || undefined,
    taxInclusive: row.tax_inclusive ?? true,
    isCompositionScheme: row.is_composition_scheme ?? false,
    googleReviewUrl: row.google_review_url || undefined,
  };
}

// 5. VENDORS (Supplier Ledgers)
export function mapVendorToDb(v: Vendor, userId?: string) {
  return {
    id: v.id,
    name: v.name,
    contact_person: v.contactPerson,
    phone: v.phone,
    email: v.email,
    city: v.city,
    gstin: v.gstin || null,
    billed_payable_balance: v.billedPayableBalance || 0,
    cash_payable_balance: v.cashPayableBalance || 0,
    total_billed_purchased: v.totalBilledPurchased || 0,
    total_cash_purchased: v.totalCashPurchased || 0,
    notes: v.notes || null,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapVendorFromDb(row: any): Vendor {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    name: row.name,
    contactPerson: row.contact_person || '',
    phone: row.phone || '',
    email: row.email || '',
    city: row.city || '',
    gstin: row.gstin || undefined,
    billedPayableBalance: Number(row.billed_payable_balance) || 0,
    cashPayableBalance: Number(row.cash_payable_balance) || 0,
    totalBilledPurchased: Number(row.total_billed_purchased) || 0,
    totalCashPurchased: Number(row.total_cash_purchased) || 0,
    notes: row.notes || undefined,
  };
}

// 6. PURCHASES (Stock Received / Vendor Invoices)
export function mapPurchaseToDb(p: PurchaseOrder, userId?: string) {
  return {
    id: p.id,
    purchase_number: p.billOrVoucherNumber || `PO-${p.id}`,
    vendor_id: p.vendorId,
    vendor_name: p.vendorName,
    company_id: p.companyId,
    date: p.date,
    invoice_type: p.purchaseType,
    items: p.items || [],
    subtotal: p.subtotal || 0,
    tax_amount: p.taxAmount || 0,
    total_amount: p.totalAmount || 0,
    paid_amount: p.paidAmount || 0,
    payment_status: p.paymentStatus,
    payment_mode: p.paymentMode,
    notes: p.notes || null,
    created_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapPurchaseFromDb(row: any): PurchaseOrder {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    vendorId: stripUserPrefix(row.vendor_id, row.user_id) || '',
    vendorName: row.vendor_name || '',
    companyId: stripUserPrefix(row.company_id, row.user_id) || 'comp_billed',
    companyName: row.company_id === 'comp_cash' ? 'Garment OS Counter' : 'Garment OS Apparel Pvt Ltd',
    purchaseType: row.invoice_type || 'billed',
    billOrVoucherNumber: row.purchase_number || '',
    date: row.date || new Date().toISOString().split('T')[0],
    items: row.items || [],
    subtotal: Number(row.subtotal) || 0,
    taxRate: 5,
    taxAmount: Number(row.tax_amount) || 0,
    totalAmount: Number(row.total_amount) || 0,
    paidAmount: Number(row.paid_amount) || 0,
    paymentStatus: row.payment_status || 'paid',
    paymentMode: row.payment_mode || 'Cash',
    notes: row.notes || undefined,
  };
}

// 7. VENDOR PAYMENTS (Payment Settlements)
export function mapVendorPaymentToDb(v: VendorPaymentRecord, userId?: string) {
  return {
    id: v.id,
    purchase_id: null,
    vendor_id: v.vendorId,
    date: v.date,
    amount: v.amount,
    payment_mode: v.paymentMode,
    ledger_type: v.ledgerType,
    reference_no: v.referenceNo || null,
    notes: v.notes || null,
    created_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapVendorPaymentFromDb(row: any): VendorPaymentRecord {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    vendorId: stripUserPrefix(row.vendor_id, row.user_id) || '',
    vendorName: '',
    date: row.date || new Date().toISOString().split('T')[0],
    amount: Number(row.amount) || 0,
    ledgerType: row.ledger_type || 'billed',
    paymentMode: row.payment_mode || 'Cash',
    referenceNo: row.reference_no || undefined,
    notes: row.notes || undefined,
  };
}

// 8. ALTERATIONS (Tailor Job Tracker)
export function mapAlterationToDb(a: AlterationRecord, userId?: string) {
  return {
    id: a.id,
    sale_id: a.saleId || null,
    invoice_number: a.invoiceNumber || '',
    customer_name: a.customerName || '',
    customer_phone: a.customerPhone || '',
    garment_name: a.garmentName || '',
    size: a.size || '',
    color: a.color || '',
    alteration_notes: a.alterationNotes || '',
    tailor_name: a.tailorName || '',
    promised_date: a.promisedDate || '',
    status: a.status || 'Pending',
    created_date: a.createdDate || new Date().toISOString().split('T')[0],
    customer_notified_at: a.customerNotifiedAt || null,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapAlterationFromDb(row: any): AlterationRecord {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    saleId: stripUserPrefix(row.sale_id, row.user_id) || '',
    invoiceNumber: row.invoice_number || '',
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    garmentName: row.garment_name || '',
    size: row.size || '',
    color: row.color || '',
    alterationNotes: row.alteration_notes || '',
    tailorName: row.tailor_name || '',
    promisedDate: row.promised_date || '',
    status: row.status || 'Pending',
    createdDate: row.created_date || '',
    customerNotifiedAt: row.customer_notified_at || undefined,
  };
}

// 9. CREDIT NOTES (Returns & Exchanges)
export function mapCreditNoteToDb(cn: CreditNote, userId?: string) {
  return {
    id: cn.id,
    code: cn.code,
    original_invoice_number: cn.originalInvoiceNumber || '',
    company_id: cn.companyId || '',
    company_name: cn.companyName || '',
    customer_name: cn.customerName || '',
    customer_phone: cn.customerPhone || '',
    amount: cn.amount || 0,
    remaining_amount: cn.remainingAmount || 0,
    status: cn.status || 'active',
    issued_date: cn.issuedDate || '',
    expiry_date: cn.expiryDate || '',
    items_returned: cn.itemsReturned || [],
    notes: cn.notes || null,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCreditNoteFromDb(row: any): CreditNote {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    code: row.code,
    originalInvoiceNumber: row.original_invoice_number || '',
    companyId: stripUserPrefix(row.company_id, row.user_id) || '',
    companyName: row.company_name || '',
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    amount: Number(row.amount) || 0,
    remainingAmount: Number(row.remaining_amount) || 0,
    status: row.status || 'active',
    issuedDate: row.issued_date || '',
    expiryDate: row.expiry_date || '',
    itemsReturned: row.items_returned || [],
    notes: row.notes || undefined,
  };
}

// 10. DAY REGISTERS (Till Float, Petty Expenses, Cashier Closing)
export function mapDayRegisterToDb(r: DayEndRegister, userId?: string) {
  return {
    id: r.id,
    date: r.date,
    company_id: r.companyId,
    opening_cash: r.openingCash || 0,
    expenses: r.expenses || [],
    cash_drops: r.cashDrops || [],
    closing_cash_counted: r.closingCashCounted !== undefined ? r.closingCashCounted : null,
    closing_notes: r.closingNotes || null,
    closed_at: r.closedAt || null,
    status: r.status || 'open',
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapDayRegisterFromDb(row: any): DayEndRegister {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    date: row.date,
    companyId: stripUserPrefix(row.company_id, row.user_id),
    openingCash: Number(row.opening_cash) || 0,
    expenses: row.expenses || [],
    cashDrops: row.cash_drops || [],
    closingCashCounted: row.closing_cash_counted !== null ? Number(row.closing_cash_counted) : undefined,
    closingNotes: row.closing_notes || undefined,
    closedAt: row.closed_at || undefined,
    status: row.status || 'open',
  };
}

// 11. STAFF USERS (Settings & RBAC)
export function mapStaffUserToDb(u: UserAccount, userId?: string) {
  return {
    id: u.id,
    username: u.username,
    password: u.password,
    full_name: u.fullName,
    role: u.role,
    avatar: u.avatar || '',
    designation: u.designation || '',
    allowed_tabs: u.allowedTabs || [],
    module_permissions: u.modulePermissions || {},
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapStaffUserFromDb(row: any): UserAccount {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    username: row.username,
    password: row.password,
    fullName: row.full_name || row.username,
    role: row.role || 'sales_cashier',
    avatar: row.avatar || '',
    designation: row.designation || '',
    allowedTabs: row.allowed_tabs || undefined,
    modulePermissions: row.module_permissions && Object.keys(row.module_permissions).length > 0 ? row.module_permissions : undefined,
  };
}

// 12. DIGITAL GIFT CARDS & VOUCHERS
export function mapGiftVoucherToDb(v: GiftVoucher, userId?: string) {
  return {
    id: v.id,
    code: v.code,
    barcode: v.barcode,
    initial_amount: v.initialAmount,
    current_balance: v.currentBalance,
    issued_to_name: v.issuedToName,
    issued_to_phone: v.issuedToPhone,
    sender_name: v.senderName || null,
    message: v.message || null,
    expiry_date: v.expiryDate,
    status: v.isActive ? 'active' : 'inactive',
    issued_at: v.createdAt,
    redemptions: v.redemptionHistory || [],
    created_at: v.createdAt || new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapGiftVoucherFromDb(row: any): GiftVoucher {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    code: row.code,
    barcode: row.barcode,
    initialAmount: Number(row.initial_amount) || 0,
    currentBalance: Number(row.current_balance) || 0,
    issuedToName: row.issued_to_name || '',
    issuedToPhone: row.issued_to_phone || '',
    senderName: row.sender_name || undefined,
    message: row.message || undefined,
    expiryDate: row.expiry_date || '',
    isActive: row.status === 'active' || (Number(row.current_balance) > 0),
    createdAt: row.issued_at || row.created_at || new Date().toISOString().split('T')[0],
    redemptionHistory: row.redemptions || [],
  };
}

// 13. CUSTOMER MEASUREMENT PROFILES
export function mapCustomerMeasurementToDb(m: GarmentMeasurementProfile, userId?: string) {
  return {
    id: m.id,
    customer_id: m.customerId,
    profile_name: m.profileName,
    garment_type: m.garmentType,
    updated_at: m.updatedAt || new Date().toISOString(),
    notes: m.notes || null,
    values: m.values || {},
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCustomerMeasurementFromDb(row: any): GarmentMeasurementProfile {
  return {
    id: row.id,
    customerId: row.customer_id,
    profileName: row.profile_name || 'Bespoke Fit',
    garmentType: row.garment_type || 'Custom Dress',
    updatedAt: row.updated_at || '',
    notes: row.notes || undefined,
    values: row.values || {},
  };
}

// 14. PROMOTIONS & DEALS
export function mapPromotionToDb(pr: PromotionRule, userId?: string) {
  return {
    id: pr.id,
    title: pr.title,
    code: pr.code || null,
    type: pr.type,
    is_active: pr.isActive,
    applicable_category: pr.applicableCategory || null,
    min_quantity: pr.minQuantity || null,
    free_quantity: pr.freeQuantity || null,
    bundle_price: pr.bundlePrice || null,
    min_cart_amount: pr.minCartAmount || null,
    slab_discount_amount: pr.slabDiscountAmount || null,
    slab_discount_percent: pr.slabDiscountPercent || null,
    description: pr.description || null,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapPromotionFromDb(row: any): PromotionRule {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    title: row.title,
    code: row.code || undefined,
    type: row.type,
    isActive: row.is_active ?? true,
    applicableCategory: row.applicable_category || undefined,
    minQuantity: row.min_quantity ? Number(row.min_quantity) : undefined,
    freeQuantity: row.free_quantity ? Number(row.free_quantity) : undefined,
    bundlePrice: row.bundle_price ? Number(row.bundle_price) : undefined,
    minCartAmount: row.min_cart_amount ? Number(row.min_cart_amount) : undefined,
    slabDiscountAmount: row.slab_discount_amount ? Number(row.slab_discount_amount) : undefined,
    slabDiscountPercent: row.slab_discount_percent ? Number(row.slab_discount_percent) : undefined,
    description: row.description || '',
  };
}

export function mapCustomerDisplayConfigToDb(cfg: CustomerDisplayCustomConfig, userId?: string) {
  return {
    id: userId ? `user_${userId}` : 'default',
    display_mode: cfg.displayMode || 'dark',
    active_festive_theme: cfg.activeFestiveTheme || 'modern',
    brand_name_override: cfg.brandNameOverride || null,
    brand_tagline_override: cfg.brandTaglineOverride || null,
    store_phone: cfg.storePhone || null,
    store_instagram: cfg.storeInstagram || null,
    enable_slideshow: cfg.enableSlideshow ?? true,
    slide_interval_seconds: cfg.slideIntervalSeconds || 6,
    slides: cfg.slides || [],
    enable_video_showcase: cfg.enableVideoShowcase ?? true,
    video_url: cfg.videoUrl || null,
    video_title: cfg.videoTitle || null,
    video_subtitle: cfg.videoSubtitle || null,
    auto_loop_video: cfg.autoLoopVideo ?? true,
    auto_mute_video: cfg.autoMuteVideo ?? true,
    enable_marquee: cfg.enableMarquee ?? true,
    marquee_speed: cfg.marqueeSpeed || 'normal',
    marquee_text: cfg.marqueeText || null,
    enable_promo_cards: cfg.enablePromoCards ?? true,
    promo_cards: cfg.promoCards || [],
    show_dynamic_upi_qr: cfg.showDynamicUpiQr ?? true,
    upi_id_override: cfg.upiIdOverride || null,
    upi_merchant_name_override: cfg.upiMerchantNameOverride || null,
    customer_greeting_size: cfg.customerGreetingSize || '3xl',
    show_customer_loyalty: cfg.showCustomerLoyalty ?? true,
    show_customer_vip_badge: cfg.showCustomerVipBadge ?? true,
    mask_customer_phone: cfg.maskCustomerPhone ?? false,
    show_savings_callout: cfg.showSavingsCallout ?? true,
    show_google_review_qr: cfg.showGoogleReviewQr ?? true,
    google_review_url: cfg.googleReviewUrl || null,
    post_checkout_idle_timeout_seconds: cfg.postCheckoutIdleTimeoutSeconds || 15,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCustomerDisplayConfigFromDb(row: any): CustomerDisplayCustomConfig {
  return {
    ...DEFAULT_CUSTOMER_DISPLAY_CONFIG,
    displayMode: row.display_mode || 'dark',
    activeFestiveTheme: row.active_festive_theme || 'modern',
    brandNameOverride: row.brand_name_override || '',
    brandTaglineOverride: row.brand_tagline_override || '',
    storePhone: row.store_phone || '+91 98765 43210',
    storeInstagram: row.store_instagram || '@couture_apparel',
    enableSlideshow: row.enable_slideshow ?? true,
    slideIntervalSeconds: Number(row.slide_interval_seconds) || 6,
    slides: Array.isArray(row.slides) ? row.slides : DEFAULT_CUSTOMER_DISPLAY_CONFIG.slides,
    enableVideoShowcase: row.enable_video_showcase ?? true,
    videoUrl: row.video_url || DEFAULT_CUSTOMER_DISPLAY_CONFIG.videoUrl,
    videoTitle: row.video_title || DEFAULT_CUSTOMER_DISPLAY_CONFIG.videoTitle,
    videoSubtitle: row.video_subtitle || DEFAULT_CUSTOMER_DISPLAY_CONFIG.videoSubtitle,
    autoLoopVideo: row.auto_loop_video ?? true,
    autoMuteVideo: row.auto_mute_video ?? true,
    enableMarquee: row.enable_marquee ?? true,
    marqueeSpeed: row.marquee_speed || 'normal',
    marqueeText: row.marquee_text || DEFAULT_CUSTOMER_DISPLAY_CONFIG.marqueeText,
    enablePromoCards: row.enable_promo_cards ?? true,
    promoCards: Array.isArray(row.promo_cards) ? row.promo_cards : DEFAULT_CUSTOMER_DISPLAY_CONFIG.promoCards,
    showDynamicUpiQr: row.show_dynamic_upi_qr ?? true,
    upiIdOverride: row.upi_id_override || '',
    upiMerchantNameOverride: row.upi_merchant_name_override || '',
    customerGreetingSize: row.customer_greeting_size || '3xl',
    showCustomerLoyalty: row.show_customer_loyalty ?? true,
    showCustomerVipBadge: row.show_customer_vip_badge ?? true,
    maskCustomerPhone: row.mask_customer_phone ?? false,
    showSavingsCallout: row.show_savings_callout ?? true,
    showGoogleReviewQr: row.show_google_review_qr ?? true,
    googleReviewUrl: row.google_review_url || DEFAULT_CUSTOMER_DISPLAY_CONFIG.googleReviewUrl,
    postCheckoutIdleTimeoutSeconds: Number(row.post_checkout_idle_timeout_seconds) || 15,
  };
}

// 16. STOCK AUDITS
export function mapStockAuditToDb(a: StockAuditSession, userId?: string) {
  return {
    id: a.id,
    audit_number: a.auditNumber,
    session_name: a.auditNumber,
    audited_at: a.date || new Date().toISOString(),
    auditor_name: a.auditorName,
    status: a.status || 'completed',
    category_filter: a.categoryFilter || 'All',
    notes: a.notes || null,
    total_expected_qty: a.totalExpected || 0,
    total_counted_qty: a.totalScanned || 0,
    net_variance: a.netVariance || 0,
    discrepancy_cost: a.netCostImpact || 0,
    items: a.items || [],
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapStockAuditFromDb(row: any): StockAuditSession {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    auditNumber: row.audit_number || row.session_name || '',
    date: row.audited_at || new Date().toISOString(),
    auditorName: row.auditor_name || '',
    categoryFilter: row.category_filter || 'All',
    items: row.items || [],
    totalExpected: Number(row.total_expected_qty) || 0,
    totalScanned: Number(row.total_counted_qty) || 0,
    netVariance: Number(row.net_variance) || (Number(row.total_counted_qty) || 0) - (Number(row.total_expected_qty) || 0),
    netCostImpact: Number(row.discrepancy_cost) || 0,
    status: row.status || 'completed',
    notes: row.notes || undefined,
  };
}

// 17. STOCK TRANSFERS
export function mapStockTransferToDb(t: StockTransferOrder, userId?: string) {
  return {
    id: t.id,
    transfer_number: t.transferNumber,
    date: t.date || new Date().toISOString(),
    source_branch: t.sourceBranch,
    destination_branch: t.destinationBranch,
    dispatched_by: t.dispatchedBy,
    received_by: t.receivedBy || null,
    received_at: t.receivedAt || null,
    status: t.status || 'in_transit',
    total_dispatched_qty: t.totalDispatchedQty || 0,
    total_received_qty: t.totalReceivedQty ?? null,
    vehicle_or_challan_no: t.vehicleOrChallanNo || null,
    notes: t.notes || null,
    items: t.items || [],
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapStockTransferFromDb(row: any): StockTransferOrder {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    transferNumber: row.transfer_number || '',
    date: row.date || new Date().toISOString(),
    sourceBranch: row.source_branch || '',
    destinationBranch: row.destination_branch || '',
    dispatchedBy: row.dispatched_by || '',
    receivedBy: row.received_by || undefined,
    receivedAt: row.received_at || undefined,
    status: row.status || 'in_transit',
    items: row.items || [],
    totalDispatchedQty: Number(row.total_dispatched_qty) || 0,
    totalReceivedQty: row.total_received_qty !== null && row.total_received_qty !== undefined ? Number(row.total_received_qty) : undefined,
    vehicleOrChallanNo: row.vehicle_or_challan_no || undefined,
    notes: row.notes || undefined,
  };
}

// 18. PARKED CARTS
export function mapParkedCartToDb(pc: ParkedCart, userId?: string) {
  return {
    id: pc.id,
    ticket_number: pc.ticketNumber,
    label: pc.label || null,
    parked_at: pc.parkedAt,
    cashier_name: pc.cashierName,
    customer_id: pc.customerId || null,
    customer_name: pc.customerName || null,
    customer_phone: pc.customerPhone || null,
    items: pc.items || [],
    selected_associate: pc.selectedAssociate || null,
    applied_coupon: pc.appliedCoupon || null,
    applied_credit_note: pc.appliedCreditNote || null,
    redeemed_points: pc.redeemedPoints || 0,
    subtotal: pc.subtotal || 0,
    grand_total: pc.grandTotal || 0,
    notes: pc.notes || null,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapParkedCartFromDb(row: any): ParkedCart {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    ticketNumber: Number(row.ticket_number) || 1,
    label: row.label || undefined,
    parkedAt: row.parked_at || new Date().toISOString(),
    cashierName: row.cashier_name || 'Cashier',
    customerId: row.customer_id ? stripUserPrefix(row.customer_id, row.user_id) : undefined,
    customerName: row.customer_name || undefined,
    customerPhone: row.customer_phone || undefined,
    items: row.items || [],
    selectedAssociate: row.selected_associate || undefined,
    appliedCoupon: row.applied_coupon || undefined,
    appliedCreditNote: row.applied_credit_note || undefined,
    redeemedPoints: Number(row.redeemed_points) || 0,
    subtotal: Number(row.subtotal) || 0,
    grandTotal: Number(row.grand_total) || 0,
    notes: row.notes || undefined,
  };
}

// 19. ASSOCIATE COMMISSIONS
export function mapCommissionConfigToDb(c: AssociateCommissionConfig, userId?: string) {
  return {
    associate_name: userId ? `${userId}::${c.associateName}` : c.associateName,
    monthly_sales_target: c.monthlySalesTarget || 150000,
    base_commission_percent: c.baseCommissionPercent || 1.5,
    bonus_commission_percent: c.bonusCommissionPercent || 2.5,
    updated_at: new Date().toISOString(),
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCommissionConfigFromDb(row: any): AssociateCommissionConfig {
  const rawName = String(row.associate_name || '');
  const cleanName =
    row.user_id && rawName.startsWith(`${row.user_id}::`)
      ? rawName.slice(row.user_id.length + 2)
      : rawName;
  return {
    associateName: cleanName,
    monthlySalesTarget: Number(row.monthly_sales_target) || 150000,
    baseCommissionPercent: Number(row.base_commission_percent) || 1.5,
    bonusCommissionPercent: row.bonus_commission_percent !== undefined ? Number(row.bonus_commission_percent) : 2.5,
  };
}

// 20. CAMPAIGN TEMPLATES
export function mapCampaignTemplateToDb(t: WhatsAppCampaignTemplate, userId?: string) {
  return {
    id: t.id,
    name: t.name,
    target_segment: t.targetSegment,
    message_template: t.messageTemplate,
    coupon_code: t.couponCode || null,
    discount_text: t.discountText || null,
    ...(userId ? { user_id: userId } : {}),
  };
}

export function mapCampaignTemplateFromDb(row: any): WhatsAppCampaignTemplate {
  return {
    id: stripUserPrefix(row.id, row.user_id),
    name: row.name || '',
    targetSegment: row.target_segment || 'all',
    messageTemplate: row.message_template || '',
    couponCode: row.coupon_code || undefined,
    discountText: row.discount_text || undefined,
  };
}

// -----------------------------------------------------------------------------
// RESILIENT POSTGREST UPSERT WITH SCHEMA AUTO-HEAL & RLS COLLISION RESOLUTION
// -----------------------------------------------------------------------------

export async function safeUpsert(
  table: string,
  records: any | any[],
  userId?: string
): Promise<{ success: boolean; error?: string; count?: number }> {
  const supabase = getSupabase();
  if (!supabase) return { success: false, error: 'Supabase client not initialized' };
  if (!records || (Array.isArray(records) && records.length === 0)) {
    return { success: true, count: 0 };
  }

  let currentRecords = Array.isArray(records) ? [...records] : [{ ...records }];

  // Always isolate per-user rows by scoping primary key `id` with `userId_` when authenticated
  // (prevents accounts with default IDs like `comp_billed`, `prod_1`, `user_admin` from colliding)
  if (userId && table !== 'app_settings') {
    currentRecords = currentRecords.map((r) => {
      const copy = { ...r, user_id: userId };
      if (copy.id && !String(copy.id).startsWith(`${userId}_`)) {
        copy.id = `${userId}_${copy.id}`;
      }
      return copy;
    });
  }

  // Max 10 attempts to strip missing columns or handle RLS/unique re-scoping
  for (let attempt = 0; attempt < 10; attempt++) {
    const { error } = await supabase.from(table).upsert(currentRecords);
    if (!error) {
      return { success: true, count: currentRecords.length };
    }

    // 1. Column missing in PostgREST schema cache (e.g. table created before new columns)
    const match =
      error.message.match(/Could not find the '([^']+)' column/i) ||
      error.message.match(/column [^.]*\.?([^\s]+) does not exist/i);

    if (match && match[1]) {
      const missingCol = match[1];
      console.warn(`[Auto-Heal] Table '${table}' lacks column '${missingCol}'. Stripping and retrying push...`);
      currentRecords = currentRecords.map((r) => {
        const copy = { ...r };
        delete copy[missingCol];
        return copy;
      });
      continue;
    }

    // 2. RLS policy violation or unique key collision on existing seed row
    if (
      error.message.includes('violates row-level security policy') ||
      error.message.includes('duplicate key value') ||
      error.code === '42501' ||
      error.code === '23505'
    ) {
      if (userId) {
        console.warn(`[Auto-Heal] Table '${table}' conflict (${error.code}). Re-scoping keys with user prefix and retrying...`);
        currentRecords = currentRecords.map((r) => {
          const copy = { ...r };
          if (copy.id && !String(copy.id).startsWith(userId)) {
            copy.id = `${userId}_${copy.id}`;
          }
          if (copy.key && !String(copy.key).startsWith(`user_${userId}_`)) {
            copy.key = `user_${userId}_${copy.key}`;
          }
          if (copy.code && !String(copy.code).startsWith(userId)) {
            copy.code = `${userId}_${copy.code}`;
          }
          if (error.code === '23505' && error.message.includes('username') && copy.username && !String(copy.username).includes(userId.slice(0, 6))) {
            copy.username = `${copy.username}_${userId.slice(0, 6)}`;
          }
          if (error.code === '23505' && error.message.includes('invoice_number') && copy.invoice_number && !String(copy.invoice_number).startsWith(userId.slice(0, 6))) {
            copy.invoice_number = `${userId.slice(0, 6)}-${copy.invoice_number}`;
          }
          if (error.code === '23505' && error.message.includes('phone') && copy.phone && !String(copy.phone).startsWith(userId.slice(0, 6))) {
            copy.phone = `${userId.slice(0, 6)}_${copy.phone}`;
          }
          copy.user_id = userId;
          return copy;
        });
        continue;
      }
    }

    // Any other error cannot be auto-healed
    console.error(`[Supabase safeUpsert] Table '${table}' push failed:`, error.message);
    return { success: false, error: error.message };
  }

  return { success: false, error: `Exceeded retry attempts for table '${table}'` };
}

// -----------------------------------------------------------------------------
// COMPREHENSIVE PUSH ALL TO SUPABASE (COVERS EVERY SINGLE PAGE)
// -----------------------------------------------------------------------------

export async function pushAllToSupabase(payload: {
  companies: Company[];
  products: Product[];
  customers: Customer[];
  sales: SaleTransaction[];
  vendors: Vendor[];
  purchases: PurchaseOrder[];
  vendorPayments: VendorPaymentRecord[];
  alterations: AlterationRecord[];
  creditNotes: CreditNote[];
  dayRegister: DayEndRegister;
  users?: UserAccount[];
  coupons?: CouponCode[];
  loyaltyConfig?: LoyaltyConfig;
  settings?: Record<string, any>;
  giftVouchers?: GiftVoucher[];
  promotions?: PromotionRule[];
  creditPayments?: CustomerCreditPayment[];
  customerDisplayConfig?: CustomerDisplayCustomConfig;
  stockAudits?: StockAuditSession[];
  stockTransfers?: StockTransferOrder[];
  parkedCarts?: ParkedCart[];
  commissionConfigs?: AssociateCommissionConfig[];
  campaignTemplates?: WhatsAppCampaignTemplate[];
}, explicitUserId?: string): Promise<{ success: boolean; message: string; stats?: any }> {
  const supabase = getSupabase();
  if (!supabase) {
    return { success: false, message: 'Supabase is not configured.' };
  }

  try {
    const user = await getCloudUser();
    const userId = explicitUserId || user?.id;
    const errors: string[] = [];

    // 1. Companies (POS & Settings)
    if (payload.companies.length > 0) {
      const res = await safeUpsert('companies', payload.companies.map((c) => mapCompanyToDb(c, userId)), userId);
      if (!res.success) errors.push(`Companies (${res.error})`);
    }

    // 2. Products (Inventory, POS, Tags)
    if (payload.products.length > 0) {
      const res = await safeUpsert('products', payload.products.map((p) => mapProductToDb(p, userId)), userId);
      if (!res.success) errors.push(`Products (${res.error})`);
    }

    // 3. Customers (CRM & Loyalty)
    if (payload.customers.length > 0) {
      const res = await safeUpsert('customers', payload.customers.map((c) => mapCustomerToDb(c, userId)), userId);
      if (!res.success) errors.push(`Customers (${res.error})`);
    }

    // 4. Vendors (Suppliers)
    if (payload.vendors.length > 0) {
      const res = await safeUpsert('vendors', payload.vendors.map((v) => mapVendorToDb(v, userId)), userId);
      if (!res.success) errors.push(`Vendors (${res.error})`);
    }

    // 5. Purchases (Goods Inwards)
    if (payload.purchases && payload.purchases.length > 0) {
      const res = await safeUpsert('purchases', payload.purchases.map((p) => mapPurchaseToDb(p, userId)), userId);
      if (!res.success) errors.push(`Purchases (${res.error})`);
    }

    // 6. Vendor Payments
    if (payload.vendorPayments && payload.vendorPayments.length > 0) {
      const res = await safeUpsert('vendor_payments', payload.vendorPayments.map((vp) => mapVendorPaymentToDb(vp, userId)), userId);
      if (!res.success) errors.push(`Vendor Payments (${res.error})`);
    }

    // 7. Sales (POS Invoices & Reports)
    if (payload.sales.length > 0) {
      const res = await safeUpsert('sales', payload.sales.map((s) => mapSaleToDb(s, userId)), userId);
      if (!res.success) errors.push(`Sales (${res.error})`);
    }

    // 8. Alterations (Tailor Tracker)
    if (payload.alterations && payload.alterations.length > 0) {
      const res = await safeUpsert('alterations', payload.alterations.map((a) => mapAlterationToDb(a, userId)), userId);
      if (!res.success) errors.push(`Alterations (${res.error})`);
    }

    // 9. Credit Notes (Returns & Exchanges)
    if (payload.creditNotes && payload.creditNotes.length > 0) {
      const res = await safeUpsert('credit_notes', payload.creditNotes.map((cn) => mapCreditNoteToDb(cn, userId)), userId);
      if (!res.success) errors.push(`Credit Notes (${res.error})`);
    }

    // 10. Day Register (Z-Report & Reconciliation)
    if (payload.dayRegister) {
      const res = await safeUpsert('day_registers', mapDayRegisterToDb(payload.dayRegister, userId), userId);
      if (!res.success) errors.push(`Day Registers (${res.error})`);
    }

    // 11. Staff Users (Try staff_users table + fallback to app_settings)
    if (payload.users && payload.users.length > 0) {
      try {
        await safeUpsert('staff_users', payload.users.map((u) => mapStaffUserToDb(u, userId)), userId);
      } catch { }
      const settingKey = userId ? `user_${userId}_staff_users` : 'staff_users';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: payload.users,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }

    // 12. Coupons (Try coupons table + fallback to app_settings)
    if (payload.coupons && payload.coupons.length > 0) {
      try {
        await safeUpsert(
          'coupons',
          payload.coupons.map((c) => ({
            code: c.code,
            discount_type: c.discountType,
            discount_value: c.discountValue,
            min_bill_amount: c.minBillAmount || 0,
            description: c.description || null,
            created_at: new Date().toISOString(),
            ...(userId ? { user_id: userId } : {}),
          })),
          userId
        );
      } catch { }
      const settingKey = userId ? `user_${userId}_coupons` : 'coupons';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: payload.coupons,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }

    // 13. App Settings (Loyalty rules, UPI QR, Terminal settings)
    if (payload.loyaltyConfig) {
      const settingKey = userId ? `user_${userId}_loyalty_config` : 'loyalty_config';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: payload.loyaltyConfig,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }
    if (payload.settings) {
      const settingKey = userId ? `user_${userId}_terminal_settings` : 'terminal_settings';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: payload.settings,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }

    // 14. Digital Gift Vouchers
    if (payload.giftVouchers && payload.giftVouchers.length > 0) {
      const res = await safeUpsert('gift_vouchers', payload.giftVouchers.map((v) => mapGiftVoucherToDb(v, userId)), userId);
      if (!res.success) errors.push(`Gift Vouchers (${res.error})`);
    }

    // 15. Promotions & Offers Engine
    if (payload.promotions && payload.promotions.length > 0) {
      const res = await safeUpsert('promotions', payload.promotions.map((p) => mapPromotionToDb(p, userId)), userId);
      if (!res.success) errors.push(`Promotions (${res.error})`);
    }

    // 16. Customer Khata Credit Payments / Settlements
    if (payload.creditPayments && payload.creditPayments.length > 0) {
      const settingKey = userId ? `user_${userId}_customer_credit_payments` : 'customer_credit_payments';
      await safeUpsert(
        'app_settings',
        {
          key: settingKey,
          value: payload.creditPayments,
          updated_at: new Date().toISOString(),
          ...(userId ? { user_id: userId } : {}),
        },
        userId
      );
    }

    // 17. Customer Display Settings (Studio / Dual Monitor)
    if (payload.customerDisplayConfig) {
      try {
        const dbRow = mapCustomerDisplayConfigToDb(payload.customerDisplayConfig, userId);
        const res = await safeUpsert('customer_display_settings', dbRow, userId);
        if (!res.success) {
          // Graceful fallback to app_settings if customer_display_settings table is not migrated yet
          const settingKey = userId ? `user_${userId}_customer_display_config` : 'customer_display_config';
          await safeUpsert(
            'app_settings',
            {
              key: settingKey,
              value: payload.customerDisplayConfig,
              updated_at: new Date().toISOString(),
              ...(userId ? { user_id: userId } : {}),
            },
            userId
          );
        }
      } catch (err) {
        console.warn('Customer display settings sync warning:', err);
      }
    }

    // 18. Stock Audits (Physical Stock Take)
    if (payload.stockAudits && payload.stockAudits.length > 0) {
      const res = await safeUpsert('stock_audits', payload.stockAudits.map((a) => mapStockAuditToDb(a, userId)), userId);
      if (!res.success) {
        const settingKey = userId ? `user_${userId}_stock_audits` : 'stock_audits';
        await safeUpsert('app_settings', {
          key: settingKey,
          value: payload.stockAudits,
          updated_at: new Date().toISOString(),
          ...(userId ? { user_id: userId } : {}),
        }, userId);
      }
    }

    // 19. Stock Transfers (Multi-Branch STO)
    if (payload.stockTransfers && payload.stockTransfers.length > 0) {
      const res = await safeUpsert('stock_transfers', payload.stockTransfers.map((t) => mapStockTransferToDb(t, userId)), userId);
      if (!res.success) {
        const settingKey = userId ? `user_${userId}_stock_transfers` : 'stock_transfers';
        await safeUpsert('app_settings', {
          key: settingKey,
          value: payload.stockTransfers,
          updated_at: new Date().toISOString(),
          ...(userId ? { user_id: userId } : {}),
        }, userId);
      }
    }

    // 20. Parked Carts (Held Bills)
    if (payload.parkedCarts && payload.parkedCarts.length > 0) {
      const res = await safeUpsert('parked_carts', payload.parkedCarts.map((pc) => mapParkedCartToDb(pc, userId)), userId);
      if (!res.success) {
        const settingKey = userId ? `user_${userId}_parked_carts` : 'parked_carts';
        await safeUpsert('app_settings', {
          key: settingKey,
          value: payload.parkedCarts,
          updated_at: new Date().toISOString(),
          ...(userId ? { user_id: userId } : {}),
        }, userId);
      }
    }

    // 21. Associate Commission Configs
    if (payload.commissionConfigs && payload.commissionConfigs.length > 0) {
      try {
        await safeUpsert('associate_commissions', payload.commissionConfigs.map((c) => mapCommissionConfigToDb(c, userId)), userId);
      } catch { }
      const settingKey = userId ? `user_${userId}_commission_configs` : 'commission_configs';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: payload.commissionConfigs,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }

    // 22. Campaign Templates (WhatsApp CRM)
    if (payload.campaignTemplates && payload.campaignTemplates.length > 0) {
      try {
        await safeUpsert('campaign_templates', payload.campaignTemplates.map((t) => mapCampaignTemplateToDb(t, userId)), userId);
      } catch { }
      const settingKey = userId ? `user_${userId}_campaign_templates` : 'campaign_templates';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: payload.campaignTemplates,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }

    if (errors.length > 0) {
      console.warn('pushAllToSupabase encountered errors on some tables:', errors);
      return {
        success: false,
        message: `Some tables failed to sync: ${errors.join(', ')}`,
      };
    }

    const now = new Date().toISOString();
    try {
      localStorage.setItem(SUPABASE_STORAGE_KEYS.LAST_SYNC, now);
    } catch { }

    return {
      success: true,
      message: `Successfully synchronized all pages & records to Supabase!`,
      stats: {
        products: payload.products.length,
        sales: payload.sales.length,
        customers: payload.customers.length,
        vendors: payload.vendors.length,
        purchases: payload.purchases ? payload.purchases.length : 0,
        alterations: payload.alterations ? payload.alterations.length : 0,
        creditNotes: payload.creditNotes ? payload.creditNotes.length : 0,
        timestamp: now,
      },
    };
  } catch (err: any) {
    console.error('pushAllToSupabase fatal error:', err);
    return { success: false, message: err?.message || 'Error pushing data to Supabase.' };
  }
}

// -----------------------------------------------------------------------------
// COMPREHENSIVE PULL ALL FROM SUPABASE (COVERS EVERY SINGLE PAGE)
// -----------------------------------------------------------------------------

export async function pullAllFromSupabase(): Promise<{
  success: boolean;
  message: string;
  data?: {
    companies?: Company[];
    companiesUserScoped?: boolean;
    products?: Product[];
    customers?: Customer[];
    sales?: SaleTransaction[];
    vendors?: Vendor[];
    purchases?: PurchaseOrder[];
    vendorPayments?: VendorPaymentRecord[];
    alterations?: AlterationRecord[];
    creditNotes?: CreditNote[];
    dayRegister?: DayEndRegister;
    users?: UserAccount[];
    coupons?: CouponCode[];
    loyaltyConfig?: LoyaltyConfig;
    settings?: Record<string, any>;
    giftVouchers?: GiftVoucher[];
    promotions?: PromotionRule[];
    creditPayments?: CustomerCreditPayment[];
    customerDisplayConfig?: CustomerDisplayCustomConfig;
    stockAudits?: StockAuditSession[];
    stockTransfers?: StockTransferOrder[];
    parkedCarts?: ParkedCart[];
    commissionConfigs?: AssociateCommissionConfig[];
    campaignTemplates?: WhatsAppCampaignTemplate[];
    hasAnyCloudData?: boolean;
  };
}> {
  const supabase = getSupabase();
  if (!supabase) {
    return { success: false, message: 'Supabase is not configured.' };
  }

  try {
    const user = await getCloudUser();
    const userId = user?.id;

    const [
      companiesRes,
      productsRes,
      customersRes,
      salesRes,
      vendorsRes,
      purchasesRes,
      paymentsRes,
      alterationsRes,
      creditNotesRes,
      dayRegRes,
      settingsRes,
      giftVouchersRes,
      promotionsRes,
      customerDisplayRes,
      staffUsersRes,
      stockAuditsRes,
      stockTransfersRes,
      parkedCartsRes,
      commissionsRes,
      campaignsRes,
    ] = await Promise.all([
      supabase.from('companies').select('*'),
      supabase.from('products').select('*'),
      supabase.from('customers').select('*'),
      supabase.from('sales').select('*').order('date', { ascending: false }),
      supabase.from('vendors').select('*'),
      supabase.from('purchases').select('*'),
      supabase.from('vendor_payments').select('*'),
      supabase.from('alterations').select('*'),
      supabase.from('credit_notes').select('*'),
      supabase.from('day_registers').select('*').order('date', { ascending: false }).limit(20),
      supabase.from('app_settings').select('*'),
      supabase.from('gift_vouchers').select('*'),
      supabase.from('promotions').select('*'),
      supabase.from('customer_display_settings').select('*'),
      supabase.from('staff_users').select('*'),
      supabase.from('stock_audits').select('*'),
      supabase.from('stock_transfers').select('*'),
      supabase.from('parked_carts').select('*'),
      supabase.from('associate_commissions').select('*'),
      supabase.from('campaign_templates').select('*'),
    ]);

    // Helper: When logged in, strictly prioritize rows that belong to this user (user_id === userId)
    const filterByUser = (rows: any[] | null) => {
      if (!rows || rows.length === 0) return [];
      if (userId) {
        // Authenticated user: ONLY take records that belong to this user or are scoped to this user
        return rows.filter(
          (r) => r.user_id === userId || (r.id && typeof r.id === 'string' && r.id.startsWith(userId + '_'))
        );
      }
      return rows.filter((r) => !r.user_id);
    };

    const hasUserScopedCompanies = Boolean(
      userId &&
      companiesRes.data &&
      companiesRes.data.some((r: any) => r.user_id === userId || (r.id && typeof r.id === 'string' && r.id.startsWith(userId + '_')))
    );

    // Parse Customer Display Settings (try dedicated customer_display_settings table first)
    let customerDisplayConfigFromDb: CustomerDisplayCustomConfig | undefined;
    if (customerDisplayRes && customerDisplayRes.data && customerDisplayRes.data.length > 0) {
      const userDisplayRows = filterByUser(customerDisplayRes.data);
      const row = userId ? userDisplayRows[0] : (userDisplayRows[0] || customerDisplayRes.data[0]);
      if (row) {
        customerDisplayConfigFromDb = mapCustomerDisplayConfigFromDb(row);
      }
    }

    // Parse App Settings prioritizing authenticated user's records
    let usersFromDb: UserAccount[] | undefined;
    let couponsFromDb: CouponCode[] | undefined;
    let loyaltyFromDb: LoyaltyConfig | undefined;
    let terminalSettings: Record<string, any> | undefined;
    let creditPaymentsFromDb: CustomerCreditPayment[] | undefined;
    let stockAuditsFromSettings: StockAuditSession[] | undefined;
    let stockTransfersFromSettings: StockTransferOrder[] | undefined;
    let parkedCartsFromSettings: ParkedCart[] | undefined;
    let commissionConfigsFromSettings: AssociateCommissionConfig[] | undefined;
    let campaignTemplatesFromSettings: WhatsAppCampaignTemplate[] | undefined;
    let hasUserSettings = false;

    if (settingsRes.data && settingsRes.data.length > 0) {
      const userSettings = userId
        ? settingsRes.data.filter(
          (r: any) => r.user_id === userId || (r.key && typeof r.key === 'string' && r.key.startsWith(`user_${userId}_`))
        )
        : [];
      hasUserSettings = userSettings.length > 0;
      const unclaimedSettings = userId
        ? []
        : settingsRes.data.filter(
          (r: any) => !r.user_id && !(r.key && typeof r.key === 'string' && r.key.startsWith('user_'))
        );
      const mergedList = [...unclaimedSettings, ...userSettings];

      mergedList.forEach((row: any) => {
        const cleanKey =
          userId && typeof row.key === 'string' && row.key.startsWith(`user_${userId}_`)
            ? row.key.replace(`user_${userId}_`, '')
            : row.key;

        if (cleanKey === 'staff_users') usersFromDb = row.value;
        if (cleanKey === 'coupons') couponsFromDb = row.value;
        if (cleanKey === 'loyalty_config') loyaltyFromDb = row.value;
        if (cleanKey === 'customer_credit_payments') creditPaymentsFromDb = row.value;
        if (cleanKey === 'stock_audits') stockAuditsFromSettings = row.value;
        if (cleanKey === 'stock_transfers') stockTransfersFromSettings = row.value;
        if (cleanKey === 'parked_carts') parkedCartsFromSettings = row.value;
        if (cleanKey === 'commission_configs') commissionConfigsFromSettings = row.value;
        if (cleanKey === 'campaign_templates') campaignTemplatesFromSettings = row.value;
        if (cleanKey === 'customer_display_config' && !customerDisplayConfigFromDb) {
          customerDisplayConfigFromDb = row.value;
        }
        if (cleanKey === 'terminal_settings') {
          terminalSettings = { ...(terminalSettings || {}), ...(row.value || {}) };
        } else if (
          [
            'storeUpiId',
            'storeUpiName',
            'codePrintType',
            'qrPrintSize',
            'autoLockMinutes',
            'globalLowStockThreshold',
            'soundEnabled',
            'activeCompanyId',
            'storeGoogleReviewUrl',
            'googleReviewPromptText',
            'enableReceiptReviewQr',
            'enableEReceiptQr',
            'autoSendWhatsAppOnPrint',
            'thermalPrintMethod',
            'thermalPaperColumns',
            'onboardingCompleted',
          ].includes(cleanKey)
        ) {
          if (!terminalSettings) terminalSettings = {};
          terminalSettings[cleanKey] = row.value;
        }
      });
    }

    const filteredCompaniesRaw = filterByUser(companiesRes.data);
    // Deduplicate companies by stripped id, preferring user-prefixed rows and newest updated_at
    const dedupedCompaniesMap = new Map<string, any>();
    [...filteredCompaniesRaw]
      .sort((a: any, b: any) => {
        const aPref = userId && typeof a.id === 'string' && a.id.startsWith(`${userId}_`) ? 1 : 0;
        const bPref = userId && typeof b.id === 'string' && b.id.startsWith(`${userId}_`) ? 1 : 0;
        if (bPref !== aPref) return bPref - aPref;
        return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime();
      })
      .forEach((row: any) => {
        const mapped = mapCompanyFromDb(row);
        if (!dedupedCompaniesMap.has(mapped.id)) {
          dedupedCompaniesMap.set(mapped.id, mapped);
        }
      });
    const dedupedCompanies = Array.from(dedupedCompaniesMap.values());
    const filteredProducts = filterByUser(productsRes.data);
    const filteredCustomers = filterByUser(customersRes.data);
    const filteredSales = filterByUser(salesRes.data);
    const filteredVendors = filterByUser(vendorsRes.data);
    const filteredPurchases = filterByUser(purchasesRes.data);
    const filteredPayments = filterByUser(paymentsRes.data);
    const filteredAlterations = filterByUser(alterationsRes.data);
    const filteredCreditNotes = filterByUser(creditNotesRes.data);
    const filteredGiftVouchers = filterByUser(giftVouchersRes.data);
    const filteredPromotions = filterByUser(promotionsRes.data);
    const filteredDayRegs = filterByUser(dayRegRes.data);
    const filteredStaffUsers = filterByUser(staffUsersRes.data);
    const filteredStockAudits = filterByUser(stockAuditsRes.data);
    const filteredStockTransfers = filterByUser(stockTransfersRes.data);
    const filteredParkedCarts = filterByUser(parkedCartsRes.data);
    const filteredCommissions = filterByUser(commissionsRes.data);
    const filteredCampaigns = filterByUser(campaignsRes.data);

    const resolvedUsers =
      usersFromDb && usersFromDb.length > 0
        ? usersFromDb
        : filteredStaffUsers.length > 0
          ? filteredStaffUsers.map(mapStaffUserFromDb)
          : undefined;

    const hasAnyCloudData = Boolean(
      dedupedCompanies.length > 0 ||
      filteredProducts.length > 0 ||
      filteredCustomers.length > 0 ||
      filteredSales.length > 0 ||
      filteredVendors.length > 0 ||
      filteredDayRegs.length > 0 ||
      (resolvedUsers && resolvedUsers.length > 0) ||
      hasUserSettings
    );

    const result = {
      companies: dedupedCompanies.length > 0 ? dedupedCompanies : undefined,
      companiesUserScoped: hasUserScopedCompanies,
      products: filteredProducts.length > 0 ? filteredProducts.map(mapProductFromDb) : undefined,
      customers: filteredCustomers.length > 0 ? filteredCustomers.map(mapCustomerFromDb) : undefined,
      sales: filteredSales.length > 0 ? filteredSales.map(mapSaleFromDb) : undefined,
      vendors: filteredVendors.length > 0 ? filteredVendors.map(mapVendorFromDb) : undefined,
      purchases: filteredPurchases.length > 0 ? filteredPurchases.map(mapPurchaseFromDb) : undefined,
      vendorPayments: filteredPayments.length > 0 ? filteredPayments.map(mapVendorPaymentFromDb) : undefined,
      alterations: filteredAlterations.length > 0 ? filteredAlterations.map(mapAlterationFromDb) : undefined,
      creditNotes: filteredCreditNotes.length > 0 ? filteredCreditNotes.map(mapCreditNoteFromDb) : undefined,
      dayRegister: filteredDayRegs.length > 0 ? mapDayRegisterFromDb(filteredDayRegs[0]) : undefined,
      users: resolvedUsers,
      coupons: couponsFromDb,
      loyaltyConfig: loyaltyFromDb,
      settings: terminalSettings,
      giftVouchers: filteredGiftVouchers.length > 0 ? filteredGiftVouchers.map(mapGiftVoucherFromDb) : undefined,
      promotions: !promotionsRes.error ? filteredPromotions.map(mapPromotionFromDb) : undefined,
      creditPayments: creditPaymentsFromDb,
      customerDisplayConfig: customerDisplayConfigFromDb,
      stockAudits:
        filteredStockAudits.length > 0
          ? filteredStockAudits.map(mapStockAuditFromDb)
          : stockAuditsFromSettings,
      stockTransfers:
        filteredStockTransfers.length > 0
          ? filteredStockTransfers.map(mapStockTransferFromDb)
          : stockTransfersFromSettings,
      parkedCarts:
        filteredParkedCarts.length > 0
          ? filteredParkedCarts.map(mapParkedCartFromDb)
          : parkedCartsFromSettings,
      commissionConfigs:
        filteredCommissions.length > 0
          ? filteredCommissions.map(mapCommissionConfigFromDb)
          : commissionConfigsFromSettings,
      campaignTemplates:
        filteredCampaigns.length > 0
          ? filteredCampaigns.map(mapCampaignTemplateFromDb)
          : campaignTemplatesFromSettings,
      hasAnyCloudData,
    };

    const now = new Date().toISOString();
    try {
      localStorage.setItem(SUPABASE_STORAGE_KEYS.LAST_SYNC, now);
    } catch { }

    return {
      success: true,
      message: 'Successfully pulled latest records for every page from Supabase!',
      data: result,
    };
  } catch (err: any) {
    console.error('pullAllFromSupabase error:', err);
    return { success: false, message: err?.message || 'Error pulling data from Supabase.' };
  }
}

// -----------------------------------------------------------------------------
// REAL-TIME BACKGROUND SYNC HELPERS (FOR IMMEDIATE PAGE ACTIONS)
// -----------------------------------------------------------------------------

export async function asyncSyncCompany(company: Company): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getCloudUser();
    return await safeUpsert('companies', mapCompanyToDb(company, user?.id), user?.id);
  } catch (err: any) {
    console.warn('Background Supabase company sync error:', err);
    return { success: false, error: err?.message };
  }
}

export async function asyncSyncSale(sale: SaleTransaction) {
  try {
    const user = await getCloudUser();
    await safeUpsert('sales', mapSaleToDb(sale, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase sale sync error:', err);
  }
}

export async function asyncSyncProduct(product: Product) {
  try {
    const user = await getCloudUser();
    await safeUpsert('products', mapProductToDb(product, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase product sync error:', err);
  }
}

export async function asyncSyncCustomer(customer: Customer) {
  try {
    const user = await getCloudUser();
    await safeUpsert('customers', mapCustomerToDb(customer, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase customer sync error:', err);
  }
}

export async function asyncSyncPurchase(purchase: PurchaseOrder) {
  try {
    const user = await getCloudUser();
    await safeUpsert('purchases', mapPurchaseToDb(purchase, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase purchase sync error:', err);
  }
}

export async function asyncSyncVendorPayment(payment: VendorPaymentRecord) {
  try {
    const user = await getCloudUser();
    await safeUpsert('vendor_payments', mapVendorPaymentToDb(payment, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase vendor payment sync error:', err);
  }
}

export async function asyncSyncAlteration(alteration: AlterationRecord) {
  try {
    const user = await getCloudUser();
    await safeUpsert('alterations', mapAlterationToDb(alteration, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase alteration sync error:', err);
  }
}

export async function asyncSyncCreditNote(creditNote: CreditNote) {
  try {
    const user = await getCloudUser();
    await safeUpsert('credit_notes', mapCreditNoteToDb(creditNote, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase credit note sync error:', err);
  }
}

export async function asyncSyncDayRegister(dayRegister: DayEndRegister) {
  try {
    const user = await getCloudUser();
    await safeUpsert('day_registers', mapDayRegisterToDb(dayRegister, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase day register sync error:', err);
  }
}

export async function asyncSyncSetting(key: string, value: any) {
  try {
    const user = await getCloudUser();
    const settingKey = user?.id ? `user_${user.id}_${key}` : key;
    await safeUpsert(
      'app_settings',
      {
        key: settingKey,
        value,
        updated_at: new Date().toISOString(),
        ...(user?.id ? { user_id: user.id } : {}),
      },
      user?.id
    );
  } catch (err) {
    console.warn(`Background Supabase setting sync (${key}) error:`, err);
  }
}

export async function asyncSyncGiftVoucher(voucher: GiftVoucher) {
  try {
    const user = await getCloudUser();
    await safeUpsert('gift_vouchers', mapGiftVoucherToDb(voucher, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase gift voucher sync error:', err);
  }
}

export async function asyncSyncCustomerMeasurement(measurement: GarmentMeasurementProfile) {
  try {
    const user = await getCloudUser();
    await safeUpsert('customer_measurements', mapCustomerMeasurementToDb(measurement, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase measurement sync error:', err);
  }
}

export async function asyncSyncPromotion(promo: PromotionRule) {
  try {
    const user = await getCloudUser();
    await safeUpsert('promotions', mapPromotionToDb(promo, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase promotion sync error:', err);
  }
}

export async function asyncSyncDeletePromotion(promoId: string) {
  try {
    const supabase = getSupabase();
    if (!supabase) return;
    const user = await getCloudUser();
    const idsToDelete = user?.id ? [promoId, `${user.id}_${promoId}`] : [promoId];
    let query = supabase.from('promotions').delete().in('id', idsToDelete);
    if (user?.id) query = query.eq('user_id', user.id);
    await query;
  } catch (err) {
    console.warn('Background Supabase promotion delete error:', err);
  }
}

export async function asyncSyncCustomerDisplayConfig(config: CustomerDisplayCustomConfig) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    const dbRow = mapCustomerDisplayConfigToDb(config, userId);
    const res = await safeUpsert('customer_display_settings', dbRow, userId);
    if (!res.success) {
      const settingKey = userId ? `user_${userId}_customer_display_config` : 'customer_display_config';
      await safeUpsert(
        'app_settings',
        {
          key: settingKey,
          value: config,
          updated_at: new Date().toISOString(),
          ...(userId ? { user_id: userId } : {}),
        },
        userId
      );
    }
  } catch (err) {
    console.warn('Background customer display settings sync error:', err);
  }
}

export async function asyncSyncVendor(vendor: Vendor) {
  try {
    const user = await getCloudUser();
    await safeUpsert('vendors', mapVendorToDb(vendor, user?.id), user?.id);
  } catch (err) {
    console.warn('Background Supabase vendor sync error:', err);
  }
}

export async function asyncSyncStaffUsers(users: UserAccount[]) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    if (users.length > 0) {
      await safeUpsert('staff_users', users.map((u) => mapStaffUserToDb(u, userId)), userId);
    }
    const settingKey = userId ? `user_${userId}_staff_users` : 'staff_users';
    await safeUpsert(
      'app_settings',
      {
        key: settingKey,
        value: users,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      },
      userId
    );
  } catch (err) {
    console.warn('Background Supabase staff users sync error:', err);
  }
}

export async function asyncSyncDeleteProduct(productId: string) {
  try {
    const supabase = getSupabase();
    if (!supabase) return;
    const user = await getCloudUser();
    if (user?.id) {
      await supabase.from('products').delete().eq('id', productId).eq('user_id', user.id);
      await supabase.from('products').delete().eq('id', `${user.id}_${productId}`).eq('user_id', user.id);
    } else {
      await supabase.from('products').delete().eq('id', productId);
    }
  } catch (err) {
    console.warn('Background Supabase product delete error:', err);
  }
}

export async function asyncSyncDeleteSale(saleId: string) {
  try {
    const supabase = getSupabase();
    if (!supabase) return;
    const user = await getCloudUser();
    if (user?.id) {
      await supabase.from('sales').delete().eq('id', saleId).eq('user_id', user.id);
      await supabase.from('sales').delete().eq('id', `${user.id}_${saleId}`).eq('user_id', user.id);
    } else {
      await supabase.from('sales').delete().eq('id', saleId);
    }
  } catch (err) {
    console.warn('Background Supabase sale delete error:', err);
  }
}

export async function asyncSyncStockAudit(audit: StockAuditSession, allAudits?: StockAuditSession[]) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    const res = await safeUpsert('stock_audits', mapStockAuditToDb(audit, userId), userId);
    if (!res.success && allAudits) {
      const settingKey = userId ? `user_${userId}_stock_audits` : 'stock_audits';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: allAudits,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }
  } catch (err) {
    console.warn('Background Supabase stock audit sync error:', err);
  }
}

export async function asyncSyncStockTransfer(transfer: StockTransferOrder, allTransfers?: StockTransferOrder[]) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    const res = await safeUpsert('stock_transfers', mapStockTransferToDb(transfer, userId), userId);
    if (!res.success && allTransfers) {
      const settingKey = userId ? `user_${userId}_stock_transfers` : 'stock_transfers';
      await safeUpsert('app_settings', {
        key: settingKey,
        value: allTransfers,
        updated_at: new Date().toISOString(),
        ...(userId ? { user_id: userId } : {}),
      }, userId);
    }
  } catch (err) {
    console.warn('Background Supabase stock transfer sync error:', err);
  }
}

export async function asyncSyncParkedCarts(carts: ParkedCart[]) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    const settingKey = userId ? `user_${userId}_parked_carts` : 'parked_carts';
    await safeUpsert('app_settings', {
      key: settingKey,
      value: carts,
      updated_at: new Date().toISOString(),
      ...(userId ? { user_id: userId } : {}),
    }, userId);
    if (carts.length > 0) {
      await safeUpsert('parked_carts', carts.map((pc) => mapParkedCartToDb(pc, userId)), userId);
    }
  } catch (err) {
    console.warn('Background Supabase parked carts sync error:', err);
  }
}

export async function asyncSyncCommissionConfigs(configs: AssociateCommissionConfig[]) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    if (configs.length > 0) {
      await safeUpsert('associate_commissions', configs.map((c) => mapCommissionConfigToDb(c, userId)), userId);
    }
    const settingKey = userId ? `user_${userId}_commission_configs` : 'commission_configs';
    await safeUpsert('app_settings', {
      key: settingKey,
      value: configs,
      updated_at: new Date().toISOString(),
      ...(userId ? { user_id: userId } : {}),
    }, userId);
  } catch (err) {
    console.warn('Background Supabase commission configs sync error:', err);
  }
}

export async function asyncSyncCampaignTemplates(templates: WhatsAppCampaignTemplate[]) {
  try {
    const user = await getCloudUser();
    const userId = user?.id;
    if (templates.length > 0) {
      await safeUpsert('campaign_templates', templates.map((t) => mapCampaignTemplateToDb(t, userId)), userId);
    }
    const settingKey = userId ? `user_${userId}_campaign_templates` : 'campaign_templates';
    await safeUpsert('app_settings', {
      key: settingKey,
      value: templates,
      updated_at: new Date().toISOString(),
      ...(userId ? { user_id: userId } : {}),
    }, userId);
  } catch (err) {
    console.warn('Background Supabase campaign templates sync error:', err);
  }
}

// -----------------------------------------------------------------------------
// CUSTOMER-FACING STORE PORTAL, REQUIREMENTS & CHECK-IN CARD LOOKUP
// -----------------------------------------------------------------------------

export const DEFAULT_STORE_PORTAL_CONFIG: StorePortalConfig = {
  brandName: 'FAVOURITE OUTFITS',
  tagline: 'Your Fashion Destination · Loyalty Club & Custom Orders',
  callPhone: '9416109928',
  whatsappPhone: '9416109928',
  address: '23, Purshottam Market, Kunjpura Road, Karnal',
  googleMapsUrl: '',
  socialLinks: [
    { id: 'soc_ig', platform: 'instagram', label: 'Follow us on Instagram', url: '', enabled: true },
    { id: 'soc_fb', platform: 'facebook', label: 'Like us on Facebook', url: '', enabled: true },
    { id: 'soc_x', platform: 'x', label: 'Follow us on X', url: '', enabled: true },
    { id: 'soc_yt', platform: 'youtube', label: 'Subscribe on YouTube', url: '', enabled: true },
    { id: 'soc_wa', platform: 'whatsapp', label: 'Chat on WhatsApp', url: '', enabled: true },
    { id: 'soc_gr', platform: 'google_review', label: 'Rate Us 5★ on Google', url: '', enabled: true },
    { id: 'soc_web', platform: 'website', label: 'Visit Our Website', url: '', enabled: false },
  ],
  showInstallBanner: true,
  showCallButton: true,
  showCheckInCard: true,
  showLoyaltyPoints: true,
  showSocialLinks: true,
  showRequirementsForm: true,
  showAddress: true,
  theme: DEFAULT_PORTAL_THEME,
};

function mapPortalConfigFromDb(row: any): StorePortalConfig {
  return {
    id: row.id,
    userId: row.user_id || undefined,
    storeSlug: row.store_slug || row.theme?.storeSlug || undefined,
    brandName: row.brand_name || DEFAULT_STORE_PORTAL_CONFIG.brandName,
    tagline: row.tagline || DEFAULT_STORE_PORTAL_CONFIG.tagline,
    logoUrl: row.logo_url || undefined,
    callPhone: row.call_phone || '',
    whatsappPhone: row.whatsapp_phone || '',
    address: row.address || '',
    googleMapsUrl: row.google_maps_url || '',
    socialLinks: Array.isArray(row.social_links) ? row.social_links : DEFAULT_STORE_PORTAL_CONFIG.socialLinks,
    showInstallBanner: row.show_install_banner ?? true,
    showCallButton: row.show_call_button ?? true,
    showCheckInCard: row.show_check_in_card ?? true,
    showLoyaltyPoints: row.show_loyalty_points ?? true,
    showSocialLinks: row.show_social_links ?? true,
    showRequirementsForm: row.show_requirements_form ?? true,
    showAddress: row.show_address ?? true,
    enableVirtualTryOn: row.enable_virtual_try_on ?? row.theme?.enableVirtualTryOn ?? false,
    virtualTryOnDailyLimit: row.virtual_try_on_daily_limit ?? row.theme?.virtualTryOnDailyLimit ?? 10,
    virtualTryOnCategories: row.theme?.virtualTryOnCategories ?? ['Men', 'Women', 'Kids'],
    logoDisplayMode: row.theme?.logoDisplayMode || 'logo_and_name',
    logoSize: row.theme?.logoSize || 'md',
    logoShape: row.theme?.logoShape || 'auto',
    theme: row.theme || DEFAULT_PORTAL_THEME,
    updatedAt: row.updated_at || undefined,
  };
}

function mapRequirementFromDb(row: any): CustomerRequirement {
  return {
    id: row.id,
    userId: row.user_id || undefined,
    customerId: row.customer_id || undefined,
    customerName: row.customer_name || '',
    customerPhone: row.customer_phone || '',
    requirementTitle: row.requirement_title || '',
    category: row.category || undefined,
    preferredSize: row.preferred_size || undefined,
    budget: row.budget || undefined,
    notes: row.notes || undefined,
    status: row.status || 'pending',
    createdAt: row.created_at || new Date().toISOString(),
  };
}

export async function fetchStorePortalConfig(storeUserId?: string): Promise<StorePortalConfig> {
  const supabase = getSupabase();
  if (!supabase) return DEFAULT_STORE_PORTAL_CONFIG;

  try {
    let uid: string | undefined = storeUserId;
    const isUuid = (val?: string) =>
      Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

    // Support human-friendly store slugs (e.g. /store/fantasy or ?store=fantasy)
    if (uid && !isUuid(uid)) {
      const cleanSlug = uid.trim().toLowerCase();
      const { data: slugMatch } = await supabase
        .from('store_portal_configs')
        .select('user_id')
        .eq('store_slug', cleanSlug)
        .limit(1);
      if (slugMatch && slugMatch.length > 0 && slugMatch[0].user_id) {
        uid = slugMatch[0].user_id;
      } else {
        // Also check app_settings store_portal_config if store_slug column not yet migrated
        const { data: slugSettings } = await supabase
          .from('app_settings')
          .select('user_id, value')
          .like('key', 'user_%_store_portal_config');
        const matchedSetting = (slugSettings || []).find(
          (r: any) =>
            r.value?.storeSlug?.toLowerCase() === cleanSlug ||
            r.value?.brandName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug
        );
        if (matchedSetting?.user_id) {
          uid = matchedSetting.user_id;
        } else {
          uid = undefined;
        }
      }
    }

    if (!uid) {
      uid = (await getCloudUser())?.id;
    }
    if (!uid) {
      // Fallback: if /store is opened without ?store=, resolve the most recently configured portal's user_id
      const { data: latestPortal } = await supabase
        .from('app_settings')
        .select('user_id, value')
        .like('key', 'user_%_store_portal_config')
        .order('updated_at', { ascending: false })
        .limit(1);
      if (latestPortal && latestPortal.length > 0 && latestPortal[0].user_id) {
        uid = latestPortal[0].user_id;
      }
    }
    if (!uid) return DEFAULT_STORE_PORTAL_CONFIG;

    // 1. Fetch primary company entity first so brand name, logo, phone, address auto-populate everywhere
    const { data: compRows } = await supabase
      .from('companies')
      .select('*')
      .eq('user_id', uid);
    const primaryComp = compRows && compRows.length > 0
      ? compRows.find((c: any) => c.is_default) || compRows[0]
      : null;

    const entityDefaults: StorePortalConfig = {
      ...DEFAULT_STORE_PORTAL_CONFIG,
      userId: uid,
      brandName: primaryComp?.name || DEFAULT_STORE_PORTAL_CONFIG.brandName,
      tagline: primaryComp?.tagline || DEFAULT_STORE_PORTAL_CONFIG.tagline,
      logoUrl: primaryComp?.logo_url || undefined,
      callPhone: primaryComp?.phone || DEFAULT_STORE_PORTAL_CONFIG.callPhone,
      whatsappPhone: primaryComp?.phone || DEFAULT_STORE_PORTAL_CONFIG.whatsappPhone,
      address: primaryComp
        ? [primaryComp.address, primaryComp.city].filter(Boolean).join(', ')
        : DEFAULT_STORE_PORTAL_CONFIG.address,
    };

    // 2. Fetch saved portal config + Google Review URL
    const settingKey = `user_${uid}_store_portal_config`;
    const [{ data: tableRows, error: tableErr }, { data: settingRows }, { data: reviewRows }] = await Promise.all([
      supabase.from('store_portal_configs').select('*').eq('user_id', uid).limit(1),
      supabase.from('app_settings').select('value').eq('key', settingKey).limit(1),
      supabase.from('app_settings').select('value').eq('key', `user_${uid}_storeGoogleReviewUrl`).limit(1),
    ]);
    const savedGoogleReview = primaryComp?.google_review_url || reviewRows?.[0]?.value || '';

    const enrichSocialLinks = (cfg: StorePortalConfig): StorePortalConfig => {
      const cleanWa = (cfg.whatsappPhone || cfg.callPhone || '').replace(/\D/g, '').slice(-10);
      const baseLinks =
        cfg.socialLinks && cfg.socialLinks.length > 0
          ? cfg.socialLinks
          : DEFAULT_STORE_PORTAL_CONFIG.socialLinks;
      const hasX = baseLinks.some((l) => l.platform === 'x');
      const withX = hasX
        ? baseLinks
        : [
            ...baseLinks.slice(0, 2),
            { id: 'soc_x', platform: 'x' as const, label: 'Follow us on X', url: '', enabled: true },
            ...baseLinks.slice(2),
          ];
      return {
        ...cfg,
        socialLinks: withX.map((l) => {
          if (l.platform === 'whatsapp' && !l.url && cleanWa.length === 10) {
            return { ...l, url: `https://wa.me/91${cleanWa}` };
          }
          if (l.platform === 'google_review' && !l.url && savedGoogleReview) {
            return { ...l, url: savedGoogleReview };
          }
          return l;
        }),
      };
    };

    const mergeWithEntity = (saved: Partial<StorePortalConfig>): StorePortalConfig =>
      enrichSocialLinks({
        ...entityDefaults,
        ...saved,
        userId: uid,
        brandName: saved.brandName?.trim() ? saved.brandName : entityDefaults.brandName,
        tagline: saved.tagline?.trim() ? saved.tagline : entityDefaults.tagline,
        logoUrl: saved.logoUrl || entityDefaults.logoUrl,
        callPhone: saved.callPhone?.trim() ? saved.callPhone : entityDefaults.callPhone,
        whatsappPhone: saved.whatsappPhone?.trim() ? saved.whatsappPhone : entityDefaults.whatsappPhone,
        address: saved.address?.trim() ? saved.address : entityDefaults.address,
      });

    if (!tableErr && tableRows && tableRows.length > 0) {
      return mergeWithEntity(mapPortalConfigFromDb(tableRows[0]));
    }
    if (settingRows && settingRows.length > 0 && settingRows[0]?.value) {
      return mergeWithEntity(settingRows[0].value);
    }
    if (primaryComp) {
      return enrichSocialLinks(entityDefaults);
    }
  } catch (err) {
    console.warn('fetchStorePortalConfig error:', err);
  }
  return DEFAULT_STORE_PORTAL_CONFIG;
}

export async function saveStorePortalConfig(
  config: StorePortalConfig
): Promise<{ success: boolean; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { success: false, error: 'Supabase not configured' };

  try {
    const user = await getCloudUser();
    const userId = config.userId || user?.id;
    const now = new Date().toISOString();

    const dbPayload = {
      id: userId ? `portal_${userId}` : 'default',
      brand_name: config.brandName,
      tagline: config.tagline || '',
      logo_url: config.logoUrl || null,
      call_phone: config.callPhone || '',
      whatsapp_phone: config.whatsappPhone || null,
      address: config.address || '',
      google_maps_url: config.googleMapsUrl || null,
      social_links: config.socialLinks || [],
      show_install_banner: config.showInstallBanner ?? true,
      show_call_button: config.showCallButton ?? true,
      show_check_in_card: config.showCheckInCard ?? true,
      show_loyalty_points: config.showLoyaltyPoints ?? true,
      show_social_links: config.showSocialLinks ?? true,
      show_requirements_form: config.showRequirementsForm ?? true,
      show_address: config.showAddress ?? true,
      store_slug: config.storeSlug ? config.storeSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') : null,
      enable_virtual_try_on: config.enableVirtualTryOn ?? false,
      virtual_try_on_daily_limit: config.virtualTryOnDailyLimit ?? 10,
      theme: {
        ...(config.theme || DEFAULT_PORTAL_THEME),
        storeSlug: config.storeSlug ? config.storeSlug.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-') : undefined,
        enableVirtualTryOn: config.enableVirtualTryOn ?? false,
        virtualTryOnDailyLimit: config.virtualTryOnDailyLimit ?? 10,
        virtualTryOnCategories: config.virtualTryOnCategories ?? ['Men', 'Women', 'Kids'],
        logoDisplayMode: config.logoDisplayMode || 'logo_and_name',
        logoSize: config.logoSize || 'md',
        logoShape: config.logoShape || 'auto',
      } as any,
      updated_at: now,
      ...(userId ? { user_id: userId } : {}),
    };

    const res = await safeUpsert('store_portal_configs', dbPayload, userId);

    const settingKey = userId ? `user_${userId}_store_portal_config` : 'store_portal_config';
    const settingsRes = await safeUpsert(
      'app_settings',
      {
        key: settingKey,
        value: { ...config, userId, updatedAt: now },
        updated_at: now,
        ...(userId ? { user_id: userId } : {}),
      },
      userId
    );

    if (res.success || settingsRes.success) {
      return { success: true };
    }
    return { success: false, error: res.error || settingsRes.error || 'Failed to save portal config' };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to save portal config' };
  }
}

export async function submitCustomerRequirement(
  req: Omit<CustomerRequirement, 'id' | 'status' | 'createdAt'>,
  storeUserId?: string
): Promise<{ success: boolean; requirement?: CustomerRequirement; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { success: false, error: 'Cloud database not connected.' };

  const uid = storeUserId || req.userId || (await getCloudUser())?.id;
  const newReq: CustomerRequirement = {
    id: `req_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: uid,
    customerId: req.customerId,
    customerName: req.customerName.trim(),
    customerPhone: req.customerPhone.replace(/\D/g, '').slice(0, 10),
    requirementTitle: req.requirementTitle.trim(),
    category: req.category?.trim() || undefined,
    preferredSize: req.preferredSize?.trim() || undefined,
    budget: req.budget?.trim() || undefined,
    notes: req.notes?.trim() || undefined,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  try {
    const { error } = await supabase.from('customer_requirements').insert({
      id: newReq.id,
      user_id: uid || null,
      customer_id: newReq.customerId || null,
      customer_name: newReq.customerName,
      customer_phone: newReq.customerPhone,
      requirement_title: newReq.requirementTitle,
      category: newReq.category || null,
      preferred_size: newReq.preferredSize || null,
      budget: newReq.budget || null,
      notes: newReq.notes || null,
      status: newReq.status,
      created_at: newReq.createdAt,
    });

    if (!error) {
      return { success: true, requirement: newReq };
    }
  } catch (err) {
    console.warn('submitCustomerRequirement table fallback:', err);
  }

  // Fallback to app_settings list if table isn't created yet
  try {
    const settingKey = uid ? `user_${uid}_customer_requirements` : 'customer_requirements';
    const { data: existing } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const prevList: CustomerRequirement[] = Array.isArray(existing?.[0]?.value)
      ? existing[0].value
      : [];
    const nextList = [newReq, ...prevList];
    const { error: upsertErr } = await supabase.from('app_settings').upsert({
      key: settingKey,
      value: nextList,
      updated_at: new Date().toISOString(),
      ...(uid ? { user_id: uid } : {}),
    });
    if (!upsertErr) {
      return { success: true, requirement: newReq };
    }
    return { success: false, error: upsertErr.message };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to submit requirement' };
  }
}

export async function fetchCustomerRequirements(
  storeUserId?: string,
  phoneFilter?: string
): Promise<CustomerRequirement[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const uid = storeUserId || (await getCloudUser())?.id;
  const cleanPhone = phoneFilter ? phoneFilter.replace(/\D/g, '').slice(-10) : '';

  try {
    let query = supabase
      .from('customer_requirements')
      .select('*')
      .order('created_at', { ascending: false });
    if (uid) query = query.eq('user_id', uid);
    if (cleanPhone) query = query.ilike('customer_phone', `%${cleanPhone}%`);

    const { data, error } = await query;
    if (!error && data) {
      return data.map(mapRequirementFromDb);
    }
  } catch { }

  // Fallback to app_settings
  try {
    const settingKey = uid ? `user_${uid}_customer_requirements` : 'customer_requirements';
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const list: CustomerRequirement[] = Array.isArray(data?.[0]?.value) ? data[0].value : [];
    return cleanPhone
      ? list.filter((r) => (r.customerPhone || '').replace(/\D/g, '').includes(cleanPhone))
      : list;
  } catch {
    return [];
  }
}

export async function updateCustomerRequirementStatus(
  id: string,
  status: CustomerRequirement['status'],
  storeUserId?: string
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const uid = storeUserId || (await getCloudUser())?.id;

  try {
    const { error } = await supabase
      .from('customer_requirements')
      .update({ status })
      .eq('id', id);
    if (!error) return true;
  } catch { }

  try {
    const settingKey = uid ? `user_${uid}_customer_requirements` : 'customer_requirements';
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const list: CustomerRequirement[] = Array.isArray(data?.[0]?.value) ? data[0].value : [];
    const nextList = list.map((r) => (r.id === id ? { ...r, status } : r));
    const { error } = await supabase.from('app_settings').upsert({
      key: settingKey,
      value: nextList,
      updated_at: new Date().toISOString(),
      ...(uid ? { user_id: uid } : {}),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function registerCustomerForPortal(
  payload: { name: string; phone: string; email?: string; birthday?: string; anniversary?: string; city?: string; pin?: string; deviceToken?: string },
  storeUserId?: string
): Promise<{ success: boolean; customer?: Customer; existingCustomer?: boolean; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { success: false, error: 'Cloud database not connected.' };

  const cleanPhone = payload.phone.replace(/\D/g, '').slice(-10);
  const cleanName = payload.name.trim();
  if (!cleanName) return { success: false, error: 'Please enter your full name.' };
  if (cleanPhone.length !== 10) return { success: false, error: 'Please enter a valid 10-digit mobile number.' };

  const uid = storeUserId || (await getCloudUser())?.id;
  if (!uid) return { success: false, error: 'Store link missing. Please open using your store QR/link.' };

  try {
    // Check if customer already exists for this store
    const { customer: existing } = await lookupCustomerForPortal(cleanPhone, uid);
    if (existing) {
      return {
        success: false,
        existingCustomer: true,
        error: 'This mobile number is already registered. Please use Sign In to verify your 4-digit PIN.',
      };
    }

    const cleanPin = (payload.pin || '').replace(/\D/g, '');
    if (cleanPin.length !== 4) {
      return { success: false, error: 'Please set a 4-digit PIN for your account.' };
    }
    const pinHash = await hashCustomerPin(cleanPhone, cleanPin);

    const newCustomer: Customer = {
      id: `cust_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      phone: cleanPhone,
      email: payload.email?.trim() || undefined,
      loyaltyPoints: 0,
      totalSpend: 0,
      totalVisits: 0,
      createdAt: new Date().toISOString(),
      loyaltyStamps: 0,
      stampCardCyclesCompleted: 0,
      lifetimeStamps: 0,
      profile: {
        ...(payload.birthday ? { birthday: payload.birthday } : {}),
        ...(payload.anniversary ? { anniversary: payload.anniversary } : {}),
        ...(payload.city?.trim() ? { city: payload.city.trim() } : {}),
        portalAuth: {
          pinHash,
          trustedDeviceTokens: payload.deviceToken ? [payload.deviceToken] : [],
          failedAttempts: 0,
          pinUpdatedAt: new Date().toISOString(),
        },
      },
    };

    const res = await safeUpsert('customers', mapCustomerToDb(newCustomer, uid), uid);
    if (!res.success) {
      return { success: false, error: res.error || 'Could not create customer account.' };
    }
    return { success: true, customer: newCustomer };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Registration failed.' };
  }
}

const MAX_PIN_ATTEMPTS = 5;
const PIN_LOCK_MINUTES = 15;

export async function verifyOrSetupCustomerPortalPin(payload: {
  customer: Customer;
  storeUserId?: string;
  mode: 'auto' | 'verify_pin' | 'set_pin';
  pin?: string;
  deviceToken: string;
}): Promise<{
  success: boolean;
  needsPinSetup?: boolean;
  needsPinEntry?: boolean;
  customer?: Customer;
  error?: string;
}> {
  const { customer, storeUserId, mode, pin, deviceToken } = payload;
  const auth = customer.profile?.portalAuth || {};
  const trustedTokens = Array.isArray(auth.trustedDeviceTokens) ? auth.trustedDeviceTokens : [];

  // 1. Auto-login check: same device has a matching trusted token
  if (mode === 'auto') {
    if (deviceToken && trustedTokens.includes(deviceToken)) {
      return { success: true, customer };
    }
    if (!auth.pinHash) {
      return { success: false, needsPinSetup: true };
    }
    return { success: false, needsPinEntry: true };
  }

  // 2. First-time PIN setup (for existing POS customers who have no PIN yet)
  if (mode === 'set_pin') {
    const cleanPin = (pin || '').replace(/\D/g, '');
    if (cleanPin.length !== 4) {
      return { success: false, error: 'Please enter a valid 4-digit numeric PIN.' };
    }
    const pinHash = await hashCustomerPin(customer.phone, cleanPin);
    const nextTokens = Array.from(new Set([...trustedTokens, deviceToken])).slice(-5);
    const updatedCustomer: Customer = {
      ...customer,
      profile: {
        ...(customer.profile || {}),
        portalAuth: {
          pinHash,
          trustedDeviceTokens: nextTokens,
          failedAttempts: 0,
          lockedUntil: undefined,
          pinUpdatedAt: new Date().toISOString(),
        },
      },
    };
    await updateCustomerProfileFromPortal(updatedCustomer, storeUserId);
    return { success: true, customer: updatedCustomer };
  }

  // 3. Verify 4-digit PIN (new/untrusted device)
  if (auth.lockedUntil) {
    const lockMs = new Date(auth.lockedUntil).getTime() - Date.now();
    if (lockMs > 0) {
      const minsLeft = Math.max(1, Math.ceil(lockMs / 60000));
      return {
        success: false,
        error: `Too many wrong PIN attempts. Try again in ${minsLeft} min(s) or ask the store to reset your PIN on WhatsApp.`,
      };
    }
  }

  if (!auth.pinHash) {
    return { success: false, needsPinSetup: true };
  }

  const cleanPin = (pin || '').replace(/\D/g, '');
  if (cleanPin.length !== 4) {
    return { success: false, error: 'Please enter your 4-digit PIN.' };
  }

  const enteredHash = await hashCustomerPin(customer.phone, cleanPin);
  if (enteredHash !== auth.pinHash) {
    const nextAttempts = (auth.failedAttempts || 0) + 1;
    const isNowLocked = nextAttempts >= MAX_PIN_ATTEMPTS;
    const updatedCustomer: Customer = {
      ...customer,
      profile: {
        ...(customer.profile || {}),
        portalAuth: {
          ...auth,
          failedAttempts: isNowLocked ? 0 : nextAttempts,
          lockedUntil: isNowLocked
            ? new Date(Date.now() + PIN_LOCK_MINUTES * 60000).toISOString()
            : undefined,
        },
      },
    };
    await updateCustomerProfileFromPortal(updatedCustomer, storeUserId);
    return {
      success: false,
      customer: updatedCustomer,
      error: isNowLocked
        ? `Locked for ${PIN_LOCK_MINUTES} minutes after ${MAX_PIN_ATTEMPTS} wrong attempts. Ask the store to reset your PIN on WhatsApp.`
        : `Incorrect PIN. ${MAX_PIN_ATTEMPTS - nextAttempts} attempt(s) remaining.`,
    };
  }

  // Success! Trust this device so future visits on this same device skip PIN
  const nextTokens = Array.from(new Set([...trustedTokens, deviceToken])).slice(-5);
  const updatedCustomer: Customer = {
    ...customer,
    profile: {
      ...(customer.profile || {}),
      portalAuth: {
        ...auth,
        trustedDeviceTokens: nextTokens,
        failedAttempts: 0,
        lockedUntil: undefined,
      },
    },
  };
  await updateCustomerProfileFromPortal(updatedCustomer, storeUserId);
  return { success: true, customer: updatedCustomer };
}

export async function resetCustomerPortalPinByAdmin(
  customer: Customer,
  storeUserId?: string,
  tempPin?: string
): Promise<{ success: boolean; updatedCustomer: Customer }> {
  const cleanTemp = tempPin ? tempPin.replace(/\D/g, '').slice(0, 4) : '';
  const pinHash =
    cleanTemp.length === 4 ? await hashCustomerPin(customer.phone, cleanTemp) : undefined;

  const updatedCustomer: Customer = {
    ...customer,
    profile: {
      ...(customer.profile || {}),
      portalAuth: {
        pinHash,
        trustedDeviceTokens: [],
        failedAttempts: 0,
        lockedUntil: undefined,
        pinUpdatedAt: new Date().toISOString(),
      },
    },
  };
  const ok = await updateCustomerProfileFromPortal(updatedCustomer, storeUserId);
  return { success: ok, updatedCustomer };
}

export async function lookupCustomerForPortal(
  phone: string,
  storeUserId?: string
): Promise<{ customer: Customer | null; loyaltyConfig?: LoyaltyConfig }> {
  const supabase = getSupabase();
  if (!supabase) return { customer: null };

  const cleanPhone = phone.replace(/\D/g, '').slice(-10);
  if (cleanPhone.length !== 10) return { customer: null };

  try {
    const uid = storeUserId || (await getCloudUser())?.id;
    // Fail closed: never query customers across all stores without a storeUserId
    if (!uid) return { customer: null };

    const { data: custRows } = await supabase
      .from('customers')
      .select('*')
      .eq('user_id', uid)
      .ilike('phone', `%${cleanPhone}%`)
      .limit(10);

    const matchingRows = (custRows || []).filter((r: any) => {
      const p = String(r.phone || '').replace(/\D/g, '');
      return p === cleanPhone || p.endsWith(cleanPhone);
    });
    // If duplicate rows exist for the same customer, prefer the one with more visits/stamps
    const matchedRow = matchingRows.sort((a: any, b: any) => {
      const scoreA = (Number(a.loyalty_stamps) || 0) * 100 + (Number(a.total_visits) || 0);
      const scoreB = (Number(b.loyalty_stamps) || 0) * 100 + (Number(b.total_visits) || 0);
      return scoreB - scoreA;
    })[0];

    let loyaltyConfig: LoyaltyConfig | undefined;
    const loyaltyKey = `user_${uid}_loyalty_config`;
    const { data: loyaltyRows } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', loyaltyKey)
      .limit(1);
    if (loyaltyRows && loyaltyRows.length > 0 && loyaltyRows[0]?.value) {
      loyaltyConfig = loyaltyRows[0].value;
    }

    return {
      customer: matchedRow ? mapCustomerFromDb(matchedRow) : null,
      loyaltyConfig,
    };
  } catch (err) {
    console.warn('lookupCustomerForPortal error:', err);
    return { customer: null };
  }
}

export async function sendStoreNotification(
  payload: Omit<StoreNotification, 'id' | 'createdAt'>,
  storeUserId?: string
): Promise<{ success: boolean; notification?: StoreNotification; error?: string }> {
  const supabase = getSupabase();
  if (!supabase) return { success: false, error: 'Supabase not configured' };

  const uid = storeUserId || payload.userId || (await getCloudUser())?.id;
  const cleanTarget = payload.targetPhone
    ? payload.targetPhone.replace(/\D/g, '').slice(0, 10)
    : undefined;

  const notification: StoreNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: uid,
    title: payload.title.trim(),
    body: payload.body.trim(),
    targetPhone: cleanTarget || undefined,
    linkUrl: payload.linkUrl?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  let savedToTable = false;
  try {
    const { error } = await supabase.from('store_notifications').insert({
      id: notification.id,
      user_id: uid || null,
      title: notification.title,
      body: notification.body,
      target_phone: notification.targetPhone || null,
      link_url: notification.linkUrl || null,
      created_at: notification.createdAt,
    });
    if (!error) savedToTable = true;
  } catch { }

  try {
    const settingKey = uid ? `user_${uid}_store_notifications` : 'store_notifications';
    const { data: existing } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const prevList: StoreNotification[] = Array.isArray(existing?.[0]?.value)
      ? existing[0].value
      : [];
    const nextList = [notification, ...prevList].slice(0, 50);
    const { error: upsertErr } = await supabase.from('app_settings').upsert({
      key: settingKey,
      value: nextList,
      updated_at: new Date().toISOString(),
      ...(uid ? { user_id: uid } : {}),
    });
    if (!upsertErr || savedToTable) {
      return { success: true, notification };
    }
    return { success: false, error: upsertErr.message };
  } catch (err: any) {
    if (savedToTable) return { success: true, notification };
    return { success: false, error: err?.message || 'Failed to send notification' };
  }
}

export async function fetchStoreNotifications(
  storeUserId?: string,
  customerPhone?: string,
  includeAllTargetedForAdmin = false
): Promise<StoreNotification[]> {
  const supabase = getSupabase();
  if (!supabase) return [];

  const uid = storeUserId || (await getCloudUser())?.id;
  if (!uid) return [];

  const cleanPhone = customerPhone ? customerPhone.replace(/\D/g, '').slice(-10) : '';

  const filterForCustomer = (list: StoreNotification[]) => {
    if (includeAllTargetedForAdmin) return list;
    // Never expose targeted notifications to unauthenticated visitors or other phone numbers
    return list.filter((n) => {
      if (!n.targetPhone) return true;
      if (!cleanPhone) return false;
      return n.targetPhone.replace(/\D/g, '').endsWith(cleanPhone);
    });
  };

  try {
    const { data, error } = await supabase
      .from('store_notifications')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false })
      .limit(30);
    if (!error && data) {
      const mapped: StoreNotification[] = data.map((r: any) => ({
        id: r.id,
        userId: r.user_id || undefined,
        title: r.title,
        body: r.body,
        targetPhone: r.target_phone || undefined,
        linkUrl: r.link_url || undefined,
        createdAt: r.created_at,
      }));
      return filterForCustomer(mapped);
    }
  } catch { }

  try {
    const settingKey = `user_${uid}_store_notifications`;
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const list: StoreNotification[] = Array.isArray(data?.[0]?.value) ? data[0].value : [];
    return filterForCustomer(list);
  } catch {
    return [];
  }
}

export async function deleteStoreNotification(
  notificationId: string,
  storeUserId?: string
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const uid = storeUserId || (await getCloudUser())?.id;
  if (!uid) return false;

  let deletedFromTable = false;
  try {
    const { error } = await supabase
      .from('store_notifications')
      .delete()
      .eq('id', notificationId)
      .eq('user_id', uid);
    if (!error) deletedFromTable = true;
  } catch {}

  try {
    const settingKey = `user_${uid}_store_notifications`;
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const list: StoreNotification[] = Array.isArray(data?.[0]?.value) ? data[0].value : [];
    const nextList = list.filter((n) => n.id !== notificationId);
    const { error } = await supabase.from('app_settings').upsert({
      key: settingKey,
      value: nextList,
      updated_at: new Date().toISOString(),
      user_id: uid,
    });
    return !error || deletedFromTable;
  } catch {
    return deletedFromTable;
  }
}

export async function savePushSubscription(
  endpoint: string,
  subscription: any,
  storeUserId?: string,
  customerPhone?: string
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const uid = storeUserId || (await getCloudUser())?.id;
  const cleanPhone = customerPhone ? customerPhone.replace(/\D/g, '').slice(0, 10) : undefined;
  const id = `sub_${btoa(endpoint).replace(/[^a-zA-Z0-9]/g, '').slice(-24)}`;

  try {
    const { error } = await supabase.from('push_subscriptions').upsert({
      id,
      user_id: uid || null,
      customer_phone: cleanPhone || null,
      endpoint,
      subscription,
      created_at: new Date().toISOString(),
    });
    if (!error) return true;
  } catch { }

  try {
    const settingKey = uid ? `user_${uid}_push_subscriptions` : 'push_subscriptions';
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    const prevList: any[] = Array.isArray(data?.[0]?.value) ? data[0].value : [];
    const filtered = prevList.filter((s) => s.endpoint !== endpoint);
    const nextList = [
      { id, userId: uid, customerPhone: cleanPhone, endpoint, subscription, createdAt: new Date().toISOString() },
      ...filtered,
    ];
    const { error } = await supabase.from('app_settings').upsert({
      key: settingKey,
      value: nextList,
      updated_at: new Date().toISOString(),
      ...(uid ? { user_id: uid } : {}),
    });
    return !error;
  } catch {
    return false;
  }
}

export async function fetchPushSubscriptionsCount(storeUserId?: string): Promise<number> {
  const supabase = getSupabase();
  if (!supabase) return 0;
  const uid = storeUserId || (await getCloudUser())?.id;

  try {
    let query = supabase.from('push_subscriptions').select('id');
    if (uid) query = query.eq('user_id', uid);
    const { data, error } = await query;
    if (!error && data) return data.length;
  } catch { }

  try {
    const settingKey = uid ? `user_${uid}_push_subscriptions` : 'push_subscriptions';
    const { data } = await supabase
      .from('app_settings')
      .select('value')
      .eq('key', settingKey)
      .limit(1);
    return Array.isArray(data?.[0]?.value) ? data[0].value.length : 0;
  } catch {
    return 0;
  }
}

export interface CustomerPortalDashboardData {
  sales: SaleTransaction[];
  creditNotes: CreditNote[];
  giftVouchers: GiftVoucher[];
  alterations: AlterationRecord[];
  newArrivals: Product[];
  storeUpiId?: string;
  storeUpiName?: string;
  latestSaleStampBalance?: number;
}

export async function fetchCustomerPortalDashboardData(
  customer: Customer,
  storeUserId?: string
): Promise<CustomerPortalDashboardData> {
  const supabase = getSupabase();
  if (!supabase) {
    return {
      sales: [],
      creditNotes: [],
      giftVouchers: [],
      alterations: [],
      newArrivals: [],
    };
  }

  const uid = storeUserId || (await getCloudUser())?.id;
  const cleanPhone = (customer.phone || '').replace(/\D/g, '').slice(-10);
  // Fail closed: require both storeUserId and 10-digit customer phone
  if (!uid || cleanPhone.length !== 10) {
    return {
      sales: [],
      creditNotes: [],
      giftVouchers: [],
      alterations: [],
      newArrivals: [],
    };
  }
  const phoneMatches = (val?: string | null) => {
    if (!val || !cleanPhone) return false;
    const digits = String(val).replace(/\D/g, '');
    return digits === cleanPhone || digits.endsWith(cleanPhone);
  };

  try {
    const [salesRes, cnRes, gvRes, altRes, prodRes, upiIdRes, upiNameRes] = await Promise.all([
      supabase
        .from('sales')
        .select('*')
        .eq('user_id', uid)
        .or(`customer_id.eq.${customer.id},customer_phone.ilike.%${cleanPhone}%`)
        .order('date', { ascending: false })
        .limit(50),
      supabase
        .from('credit_notes')
        .select('*')
        .eq('user_id', uid)
        .ilike('customer_phone', `%${cleanPhone}%`),
      supabase
        .from('gift_vouchers')
        .select('*')
        .eq('user_id', uid)
        .ilike('issued_to_phone', `%${cleanPhone}%`),
      supabase
        .from('alterations')
        .select('*')
        .eq('user_id', uid)
        .ilike('customer_phone', `%${cleanPhone}%`),
      supabase
        .from('products')
        .select('*')
        .eq('user_id', uid)
        .gt('stock', 0)
        .order('updated_at', { ascending: false })
        .limit(12),
      supabase
        .from('app_settings')
        .select('value')
        .eq('key', `user_${uid}_storeUpiId`)
        .limit(1),
      supabase
        .from('app_settings')
        .select('value')
        .eq('key', `user_${uid}_storeUpiName`)
        .limit(1),
    ]);

    const dedupeByKeys = <T>(items: T[], getKeys: (item: T) => (string | undefined | null)[]): T[] => {
      const seen = new Set<string>();
      const out: T[] = [];
      for (const item of items) {
        const keys = getKeys(item).filter((k): k is string => Boolean(k && String(k).trim()));
        if (keys.some((k) => seen.has(k))) continue;
        for (const k of keys) seen.add(k);
        out.push(item);
      }
      return out;
    };

    const sales = dedupeByKeys(
      (salesRes.data || [])
        .map(mapSaleFromDb)
        .filter((s) => s.customerId === customer.id || phoneMatches(s.customerPhone)),
      (s) => [s.id, s.invoiceNumber]
    );

    const creditNotes = dedupeByKeys(
      (cnRes.data || [])
        .map(mapCreditNoteFromDb)
        .filter((cn) => (cn.remainingAmount > 0 || cn.status === 'active') && phoneMatches(cn.customerPhone)),
      (cn) => [cn.id, cn.code]
    );

    const giftVouchers = dedupeByKeys(
      (gvRes.data || [])
        .map(mapGiftVoucherFromDb)
        .filter((gv) => gv.isActive && gv.currentBalance > 0 && phoneMatches(gv.issuedToPhone)),
      (gv) => [gv.id, gv.code]
    );

    const alterations = dedupeByKeys(
      (altRes.data || [])
        .map(mapAlterationFromDb)
        .filter((a) => phoneMatches(a.customerPhone)),
      (a) => [a.id]
    );

    const newArrivals = (prodRes.data || []).map(mapProductFromDb);
    const latestSaleWithStamp = sales.find(
      (s) => typeof s.stampsBalanceAfterSale === 'number' && s.stampsBalanceAfterSale > 0
    );

    return {
      sales,
      creditNotes,
      giftVouchers,
      alterations,
      newArrivals,
      storeUpiId: upiIdRes.data?.[0]?.value || undefined,
      storeUpiName: upiNameRes.data?.[0]?.value || undefined,
      latestSaleStampBalance: latestSaleWithStamp?.stampsBalanceAfterSale,
    };
  } catch (err) {
    console.warn('fetchCustomerPortalDashboardData error:', err);
    return {
      sales: [],
      creditNotes: [],
      giftVouchers: [],
      alterations: [],
      newArrivals: [],
    };
  }
}

export async function fetchStoreNewArrivals(storeUserId?: string): Promise<Product[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const uid = storeUserId || (await getCloudUser())?.id;
  if (!uid) return [];
  try {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', uid)
      .gt('stock', 0)
      .order('updated_at', { ascending: false })
      .limit(12);
    return (data || []).map(mapProductFromDb);
  } catch {
    return [];
  }
}

export async function fetchStoreTryOnProducts(storeUserId?: string): Promise<Product[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const uid = storeUserId || (await getCloudUser())?.id;
  if (!uid) return [];
  try {
    const { data } = await supabase
      .from('products')
      .select('*')
      .eq('user_id', uid)
      .gt('stock', 0)
      .not('image_url', 'is', null)
      .neq('image_url', '')
      .order('updated_at', { ascending: false })
      .limit(50);
    return (data || []).map(mapProductFromDb);
  } catch {
    return [];
  }
}

export async function updateCustomerProfileFromPortal(
  customer: Customer,
  storeUserId?: string
): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) return false;
  const uid = storeUserId || (await getCloudUser())?.id;
  if (!uid) return false;

  // Least-privilege update: only update `profile` JSONB, never loyaltyStamps, points, or credit
  const sanitizedProfile = {
    ...(customer.profile || {}),
  };
  const now = new Date().toISOString();
  const { error: err1 } = await supabase
    .from('customers')
    .update({ profile: sanitizedProfile, updated_at: now })
    .eq('user_id', uid)
    .or(`id.eq.${customer.id},id.eq.${uid}_${customer.id}`);
  return !err1;
}
