import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Company,
  Product,
  ClothingCategory,
  ClothingSize,
  Season,
  Vendor,
  Customer,
  SaleTransaction,
  PurchaseOrder,
  VendorPaymentRecord,
  CartItem,
  LoyaltyConfig,
  AlterationRecord,
  CreditNote,
  DayEndRegister,
  PettyExpense,
  CouponCode,
  AlterationDetails,
  BulkProductUpdate,
  BulkCsvImportRow,
  UserAccount,
  UserRole,
  PermissionAction,
  ModulePermissionsMap,
  getDefaultModulePermissions,
  SplitPaymentBreakdown,
  CodePrintType,
  QrPrintSize,
  ParkedCart,
  CashDrop,
  MatrixBatchProductInput,
  StockAuditItem,
  StockAuditSession,
  PromotionRule,
  StockTransferOrder,
  StockTransferStatus,
  AssociateCommissionConfig,
  AssociateCommissionPayout,
  WhatsAppCampaignTemplate,
  CustomerCreditPayment,
  KhataLedgerEntry,
  KhataSummaryStats,
  PaymentMode,
  CustomerCreditPaymentAllocation,
  GiftVoucher,
  GiftVoucherRedemption,
  getCustomerTier,
  StampCheckoutOptions,
  CustomerStampLog,
  LoyaltyStampCardConfig,
} from '../types';
import {
  INITIAL_COMPANIES,
  INITIAL_PRODUCTS,
  INITIAL_VENDORS,
  INITIAL_CUSTOMERS,
  INITIAL_PURCHASES,
  INITIAL_PAYMENTS,
  INITIAL_SALES,
  DEFAULT_LOYALTY_CONFIG,
  DEFAULT_STAMP_CARD_CONFIG,
  INITIAL_COUPONS,
  INITIAL_PROMOTIONS,
  INITIAL_CREDIT_NOTES,
  INITIAL_ALTERATIONS,
  INITIAL_REGISTER,
  SALES_ASSOCIATES,
  DEFAULT_USERS,
  DEFAULT_STORE_BRANCHES,
  INITIAL_CAMPAIGN_TEMPLATES,
  INITIAL_COMMISSION_CONFIGS,
  INITIAL_STOCK_TRANSFERS,
  INITIAL_CREDIT_PAYMENTS,
} from '../data/seedData';

import { playBarcodeBeep } from '../utils/audio';
import { autofillRow, sanitizeBarcode, isInvalidOrCorruptedBarcode, generateRetailBarcode } from '../utils/csvAutofill';
import { loadCustomerDisplayConfig, saveCustomerDisplayConfig } from '../utils/customerDisplayConfig';
import {
  getSupabaseConfig,
  saveSupabaseCredentials,
  clearSupabaseCredentials,
  testSupabaseConnection,
  pushAllToSupabase,
  pullAllFromSupabase,
  asyncSyncSale,
  asyncSyncProduct,
  asyncSyncCustomer,
  asyncSyncPurchase,
  asyncSyncVendorPayment,
  asyncSyncAlteration,
  asyncSyncCreditNote,
  asyncSyncDayRegister,
  asyncSyncSetting,
  asyncSyncGiftVoucher,
  asyncSyncCompany,
  asyncSyncPromotion,
  asyncSyncDeletePromotion,
  asyncSyncCustomerDisplayConfig,
  asyncSyncVendor,
  asyncSyncStaffUsers,
  asyncSyncDeleteProduct,
  asyncSyncDeleteSale,
  asyncSyncStockAudit,
  asyncSyncStockTransfer,
  asyncSyncParkedCarts,
  asyncSyncCommissionConfigs,
  asyncSyncCampaignTemplates,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  signOutCloud,
  getCloudSession,
  getCloudUser,
  getSupabase,
  displayAuthIdentifier,
  SupabaseConfig,
  SUPABASE_STORAGE_KEYS,
} from '../services/supabase';
import { CloudUser } from '../types';

export function getNextInvoiceSequenceNumber(
  company: Pick<Company, 'id' | 'invoicePrefix' | 'currentInvoiceNumber'>,
  salesList: Pick<SaleTransaction, 'companyId' | 'invoiceNumber'>[]
): number {
  const prefix = (company.invoicePrefix || '').trim();
  const prefixLower = prefix.toLowerCase();
  let maxSeq = 0;

  for (const sale of salesList) {
    if (sale.companyId !== company.id) continue;
    const inv = (sale.invoiceNumber || '').trim();
    if (!inv) continue;
    if (prefixLower) {
      if (!inv.toLowerCase().startsWith(prefixLower)) continue;
      const suffix = inv.slice(prefix.length).trim();
      if (/^\d+$/.test(suffix)) {
        const num = parseInt(suffix, 10);
        if (num > maxSeq) maxSeq = num;
      }
    } else if (/^\d+$/.test(inv)) {
      const num = parseInt(inv, 10);
      if (num > maxSeq) maxSeq = num;
    }
  }

  return maxSeq > 0 ? maxSeq + 1 : (company.currentInvoiceNumber || 1);
}

interface AppContextType {
  // Companies
  companies: Company[];
  activeCompanyId: string;
  activeCompany: Company;
  setActiveCompanyId: (id: string) => void;
  updateCompany: (company: Company) => void;
  addCompany: (company: Omit<Company, 'id'>) => void;

  // Products / Inventory
  products: Product[];
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  bulkDeleteProducts: (ids: string[]) => void;
  adjustStock: (productId: string, adjustment: number, reason?: string) => void;
  bulkUpdateProducts: (updates: BulkProductUpdate[]) => void;
  bulkImportProducts: (items: BulkCsvImportRow[]) => {
    updatedCount: number;
    createdCount?: number;
    notFoundCount: number;
    errors: string[];
  };
  addMatrixProducts: (input: MatrixBatchProductInput) => Product[];

  // Physical Stock Take Audit
  stockAudits: StockAuditSession[];
  saveStockAudit: (audit: StockAuditSession) => void;
  applyStockAuditReconciliation: (auditId: string) => { adjustedCount: number; message: string };

  // Retail Promotions & Offers Engine
  promotions: PromotionRule[];
  addPromotion: (promo: Omit<PromotionRule, 'id'>) => PromotionRule;
  updatePromotion: (promo: PromotionRule) => void;
  deletePromotion: (id: string) => void;
  togglePromotion: (id: string) => void;
  calculatePromotionsDiscount: (cartItems: CartItem[]) => { discountAmount: number; appliedRule: PromotionRule | null; explanation: string };

  // Vendors & Purchases (Dual Ledger: Cash vs Billed)
  vendors: Vendor[];
  purchases: PurchaseOrder[];
  vendorPayments: VendorPaymentRecord[];
  addVendor: (vendor: Omit<Vendor, 'id' | 'billedPayableBalance' | 'cashPayableBalance' | 'totalBilledPurchased' | 'totalCashPurchased'>) => Vendor;
  updateVendor: (vendor: Vendor) => void;
  recordPurchaseOrder: (order: Omit<PurchaseOrder, 'id'>) => PurchaseOrder;
  recordVendorPayment: (payment: Omit<VendorPaymentRecord, 'id'>) => void;

  // Customers & CRM
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'loyaltyPoints' | 'totalSpend' | 'totalVisits' | 'createdAt'>) => Customer;
  updateCustomer: (customer: Customer) => void;
  adjustLoyaltyPoints: (customerId: string, pointsDelta: number, reason?: string) => void;
  updateCustomerStamps: (
    customerId: string,
    stampsDeltaOrValue: number,
    isAbsolute?: boolean,
    reason?: CustomerStampLog['reason'],
    notes?: string,
    milestoneClaimed?: boolean
  ) => void;

  // POS Cart & Checkout
  cart: CartItem[];
  selectedCustomerId: string | null;
  selectedCustomer: Customer | null;
  setSelectedCustomerId: (id: string | null) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQty: (productId: string, qty: number) => void;
  updateCartItemPrice: (productId: string, newPrice: number) => void;
  updateCartItemDiscount: (productId: string, discountPercent: number) => void;
  updateCartItemAlteration: (productId: string, alteration: AlterationDetails | undefined) => void;
  clearCart: () => void;
  redeemedPoints: number;
  setRedeemedPoints: (points: number) => void;
  appliedCoupon: CouponCode | null;
  applyCouponCode: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  appliedCreditNote: CreditNote | null;
  applyCreditNoteCode: (code: string) => { success: boolean; message: string };
  removeCreditNote: () => void;
  selectedAssociate: string;
  setSelectedAssociate: (name: string) => void;
  salesAssociates: string[];
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  checkoutSale: (
    paymentMode: PaymentMode,
    cashTendered?: number,
    notes?: string,
    splitBreakdown?: SplitPaymentBreakdown,
    taxInclusive?: boolean,
    creditDueDate?: string,
    creditNotes?: string,
    customerSignature?: string,
    stampOptions?: StampCheckoutOptions,
    khataSettlement?: {
      previousKhataIncluded: number;
      previousKhataInvoices?: Array<{
        saleId?: string;
        invoiceNumber: string;
        date?: string;
        amount: number;
      }>;
    },
    customInvoiceNumber?: string,
    returnExchangeAdjustment?: {
      deductionAmount: number;
      items: Array<{
        productId?: string;
        qty: number;
        name: string;
        invoiceNumber: string;
        unitValue: number;
      }>;
    }
  ) => SaleTransaction;

  // Sales History & Receipts
  sales: SaleTransaction[];
  activeReceipt: SaleTransaction | null;
  setActiveReceipt: (receipt: SaleTransaction | null) => void;
  isReceiptModalOpen: boolean;
  setIsReceiptModalOpen: (isOpen: boolean) => void;
  lastCompletedSale: SaleTransaction | null;
  setLastCompletedSale: (sale: SaleTransaction | null) => void;
  startNextSale: () => void;
  updateSale: (updatedSale: SaleTransaction) => void;
  deleteSale: (saleId: string) => void;

  // Alterations / Tailoring
  alterations: AlterationRecord[];
  addAlteration: (record: Omit<AlterationRecord, 'id' | 'createdDate'>) => void;
  updateAlterationStatus: (id: string, status: AlterationRecord['status']) => void;
  markAlterationNotified: (id: string, timestamp?: string) => void;

  // Credit Notes & Exchanges
  creditNotes: CreditNote[];
  issueCreditNote: (data: Omit<CreditNote, 'id' | 'code' | 'issuedDate' | 'remainingAmount' | 'status'>) => CreditNote;

  // Day-End Register
  dayRegister: DayEndRegister;
  updateOpeningCash: (amount: number) => void;
  addPettyExpense: (expense: Omit<PettyExpense, 'id' | 'time'>) => void;
  addCashDrop: (drop: Omit<CashDrop, 'id' | 'time'>) => void;
  closeDayRegister: (countedCash: number, notes?: string) => void;

  // Parked Carts & Multi-Ticket Counter (Hold & Recall)
  parkedCarts: ParkedCart[];
  parkCurrentCart: (label?: string) => ParkedCart;
  recallParkedCart: (id: string) => void;
  deleteParkedCart: (id: string) => void;
  clearAllParkedCarts: () => void;

  // Loyalty Config
  // Loyalty Config
  loyaltyConfig: LoyaltyConfig;
  updateLoyaltyConfig: (config: LoyaltyConfig) => void;

  // Authentication & RBAC
  users: UserAccount[];
  currentUser: UserAccount;
  isLocked: boolean;
  lockReason?: string;
  login: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
  lockScreen: (reason?: string) => void;
  unlockScreen: (password: string) => { success: boolean; error?: string };
  switchUser: (account: UserAccount) => void;
  hasPermission: (tabKey: string) => boolean;
  hasModuleAction: (tabKey: string, action: PermissionAction) => boolean;

  // User & Permission Management (Settings)
  addUser: (user: Omit<UserAccount, 'id'>) => UserAccount;
  updateUser: (user: UserAccount) => void;
  deleteUser: (id: string) => { success: boolean; message?: string };
  updateUserPassword: (userId: string, newPassword: string) => void;
  updateUserRole: (userId: string, newRole: UserRole) => void;
  updateUserPermissions: (userId: string, allowedTabs: string[], modulePermissions?: ModulePermissionsMap) => void;

  // Security & Global Thresholds
  autoLockMinutes: number;
  setAutoLockMinutes: (minutes: number) => void;
  globalLowStockThreshold: number;
  setGlobalLowStockThreshold: (threshold: number) => void;

  // Printing & Code Format
  codePrintType: CodePrintType;
  setCodePrintType: (type: CodePrintType) => void;
  qrPrintSize: QrPrintSize;
  setQrPrintSize: (size: QrPrintSize) => void;
  autoSendWhatsAppOnPrint: boolean;
  setAutoSendWhatsAppOnPrint: (enabled: boolean) => void;
  thermalPrintMethod: 'bluetooth' | 'rawbt' | 'browser';
  setThermalPrintMethod: (method: 'bluetooth' | 'rawbt' | 'browser') => void;
  thermalPaperColumns: 32 | 48;
  setThermalPaperColumns: (cols: 32 | 48) => void;

  // UPI & Digital Payments
  storeUpiId: string;
  setStoreUpiId: (id: string) => void;
  storeUpiName: string;
  setStoreUpiName: (name: string) => void;

  // Digital Gift Cards & Store Credit Vouchers
  giftVouchers: GiftVoucher[];
  issueGiftVoucher: (voucher: Omit<GiftVoucher, 'id' | 'currentBalance' | 'createdAt' | 'isActive'>) => GiftVoucher;
  redeemGiftVoucher: (codeOrBarcode: string, amount: number, details?: { saleId?: string; invoiceNumber?: string; cashierName?: string }) => { success: boolean; redeemedAmount: number; remainingBalance: number; error?: string };
  lookupGiftVoucher: (codeOrBarcode: string) => GiftVoucher | null;

  // Supabase Cloud Database & Sync
  supabaseConfig: SupabaseConfig;
  saveSupabaseCreds: (url: string, key: string) => void;
  clearSupabaseCreds: () => void;
  pushToSupabase: () => Promise<{ success: boolean; message: string; stats?: any }>;
  pullFromSupabase: () => Promise<{ success: boolean; message: string }>;
  testSupabase: (overrideUrl?: string, overrideKey?: string) => Promise<{ success: boolean; message: string }>;
  lastSupabaseSync: string | null;
  isSupabaseAutoSync: boolean;
  setIsSupabaseAutoSync: (val: boolean) => void;

  // Cloud Multi-Terminal Auth & Cross-Device Sync
  isOnboardingOpen: boolean;
  setIsOnboardingOpen: (open: boolean) => void;
  markOnboardingCompleted: () => void;
  cloudUser: CloudUser | null;
  isCloudLoading: boolean;
  cloudAuthModalOpen: boolean;
  setCloudAuthModalOpen: (open: boolean) => void;
  signInWithGoogleCloud: () => Promise<{ error?: string }>;
  signInWithEmailCloud: (email: string, pass: string) => Promise<{ error?: string }>;
  signUpWithEmailCloud: (email: string, pass: string) => Promise<{ error?: string }>;
  signOutCloudUser: () => Promise<void>;
  migrateLocalDataToCloud: () => Promise<{ success: boolean; message: string; count?: number }>;
  cloudSyncState: 'idle' | 'syncing' | 'synced' | 'error';

  // Phase 4: Multi-Branch Stock Transfers (STO)
  storeBranches: string[];
  stockTransfers: StockTransferOrder[];
  createStockTransfer: (order: Omit<StockTransferOrder, 'id' | 'transferNumber' | 'date'>) => StockTransferOrder;
  updateStockTransferStatus: (id: string, status: StockTransferStatus, notes?: string) => void;
  receiveStockTransfer: (id: string, receivedItems: { productId: string; qtyReceived: number }[], receivedBy: string) => { success: boolean; message: string };

  // Phase 4: Sales Associate Commission Engine
  associateCommissions: AssociateCommissionConfig[];
  updateAssociateCommission: (config: AssociateCommissionConfig) => void;
  calculateAssociateCommissions: (monthPeriod: string) => AssociateCommissionPayout[];

  // Phase 4: RFM WhatsApp Campaigns
  campaignTemplates: WhatsAppCampaignTemplate[];
  saveCampaignTemplate: (template: WhatsAppCampaignTemplate) => void;

  // Phase 4: Digital E-Receipt & Google Reviews
  storeGoogleReviewUrl: string;
  setStoreGoogleReviewUrl: (url: string) => void;
  googleReviewPromptText: string;
  setGoogleReviewPromptText: (text: string) => void;
  enableReceiptReviewQr: boolean;
  setEnableReceiptReviewQr: (enable: boolean) => void;
  enableEReceiptQr: boolean;
  setEnableEReceiptQr: (enable: boolean) => void;

  // Customer Khata (Credit) & Recovery System
  creditPayments: CustomerCreditPayment[];
  recordCreditPayment: (payment: Omit<CustomerCreditPayment, 'id' | 'receiptNumber'>) => CustomerCreditPayment;
  getCustomerKhata: (customerId: string) => {
    creditSales: SaleTransaction[];
    payments: CustomerCreditPayment[];
    ledger: KhataLedgerEntry[];
    totalOutstanding: number;
    agingBuckets: {
      '0-15': number;
      '16-30': number;
      '31-60': number;
      '60+': number;
    };
    oldestCreditDays: number;
  };
  getKhataSummaryStats: () => KhataSummaryStats;

  // System
  resetToSampleData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  COMPANIES: 'verve_clothing_companies_v2',
  PRODUCTS: 'verve_clothing_products_v2',
  VENDORS: 'verve_clothing_vendors_v2',
  PURCHASES: 'verve_clothing_purchases_v2',
  PAYMENTS: 'verve_clothing_payments_v2',
  SALES: 'verve_clothing_sales_v2',
  CUSTOMERS: 'verve_clothing_customers_v2',
  ACTIVE_COMPANY: 'verve_clothing_active_company_v2',
  LOYALTY: 'verve_clothing_loyalty_v2',
  ALTERATIONS: 'verve_clothing_alterations_v2',
  CREDIT_NOTES: 'verve_clothing_credit_notes_v2',
  REGISTER: 'verve_clothing_register_v2',
  CODE_PRINT_TYPE: 'garment_os_code_print_type',
  QR_PRINT_SIZE: 'garment_os_qr_print_size',
  AUTO_SEND_WHATSAPP_ON_PRINT: 'garment_os_auto_send_whatsapp_on_print',
  STORE_UPI_ID: 'garment_os_store_upi_id',
  STORE_UPI_NAME: 'garment_os_store_upi_name',
  SOUND: 'verve_clothing_sound_v2',
  CURRENT_USER: 'verve_clothing_user_v2',
  USERS: 'verve_clothing_staff_users_v2',
  IS_LOCKED: 'verve_clothing_locked_v2',
  LOW_STOCK_THRESHOLD: 'verve_clothing_low_stock_threshold_v2',
  AUTO_LOCK_MINUTES: 'verve_clothing_autolock_minutes_v2',
  PARKED_CARTS: 'garment_os_parked_carts_v1',
  PROMOTIONS: 'garment_os_promotions_v1',
  STOCK_AUDITS: 'garment_os_stock_audits_v1',
  STOCK_TRANSFERS: 'garment_os_stock_transfers_v1',
  COMMISSION_CONFIGS: 'garment_os_commission_configs_v1',
  CAMPAIGN_TEMPLATES: 'garment_os_campaign_templates_v1',
  GOOGLE_REVIEW_URL: 'garment_os_google_review_url_v1',
  GOOGLE_REVIEW_PROMPT: 'garment_os_google_review_prompt_v1',
  ENABLE_RECEIPT_REVIEW_QR: 'garment_os_enable_receipt_review_qr_v1',
  ENABLE_E_RECEIPT_QR: 'garment_os_enable_ereceipt_qr_v1',
  CREDIT_PAYMENTS: 'garment_os_customer_credit_payments_v1',
  GIFT_VOUCHERS: 'garment_os_gift_vouchers_v1',
};

const INITIAL_GIFT_VOUCHERS: GiftVoucher[] = [
  {
    id: 'gift_sample_1',
    code: 'FANTASY-GIFT-5000',
    barcode: '890881234567',
    initialAmount: 5000,
    currentBalance: 5000,
    issuedToName: 'Priya Sharma',
    issuedToPhone: '9876543210',
    senderName: 'Rohit Sharma',
    message: 'Happy Anniversary my love! Shop your favourite ethnic outfits at Fantasy.',
    expiryDate: '2027-11-11',
    isActive: true,
    createdAt: '2026-11-01',
    redemptionHistory: [],
  },
  {
    id: 'gift_sample_2',
    code: 'FANTASY-GIFT-2000',
    barcode: '890881234568',
    initialAmount: 2000,
    currentBalance: 1200,
    issuedToName: 'Ananya Verma',
    issuedToPhone: '9812345678',
    senderName: 'Deepa Verma',
    message: 'Happy Birthday Ananya! Enjoy festive shopping.',
    expiryDate: '2027-11-11',
    isActive: true,
    createdAt: '2026-10-15',
    redemptionHistory: [
      {
        id: 'red_1',
        date: '2026-10-20',
        amountDeducted: 800,
        remainingBalance: 1200,
        invoiceNumber: 'INV-2041',
        cashierName: 'Raj Kumar',
      },
    ],
  },
];



function safeLoad<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (!saved || saved === 'undefined' || saved === 'null') return fallback;
    return JSON.parse(saved);
  } catch (err) {
    console.warn(`Failed to parse localStorage key "${key}", falling back to default:`, err);
    return fallback;
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [companies, setCompanies] = useState<Company[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMPANIES);
      if (saved && saved !== 'undefined') {
        const parsed: Company[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c) => ({
            ...c,
            name: c.name?.replace(/Verve Threads/gi, 'Garment OS')?.replace(/Verve Street Counter/gi, 'Garment OS Counter') || c.name,
            legalName: c.legalName?.replace(/Verve Threads/gi, 'Garment OS')?.replace(/Verve Retail/gi, 'Garment OS') || c.legalName,
            email: c.email?.replace(/vervethreads\.in/gi, 'garmentos.in')?.replace(/vervestreet\.in/gi, 'garmentos.in') || c.email,
          }));
        }
      }
    } catch {
      return INITIAL_COMPANIES;
    }
    return INITIAL_COMPANIES;
  });

  const [activeCompanyId, setActiveCompanyId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_COMPANY);
    return saved || 'comp_billed';
  });

  const normalizeLegacyProducts = (list: Product[]): { normalized: Product[]; changed: Product[] } => {
    const changed: Product[] = [];
    const normalized = list.map((p) => {
      let next = p;
      let isDirty = false;

      const isLegacyCustom =
        p.stock >= 990 &&
        (p.subCategory === 'Custom Item' ||
          p.sku?.startsWith('CUST-') ||
          p.barcode?.startsWith('CUST-'));
      if (isLegacyCustom) {
        next = { ...next, stock: 5 };
        isDirty = true;
      }

      if (p.taxRate === 12) {
        const isInc = p.taxInclusive !== false;
        const preTax = isInc ? p.sellingPrice / 1.05 : p.sellingPrice;
        const updatedTaxRate = preTax <= 2500 ? 5 : 18;
        next = { ...next, taxRate: updatedTaxRate };
        isDirty = true;
      }

      if (isDirty) changed.push(next);
      return next;
    });
    return { normalized, changed };
  };

  const [products, setProducts] = useState<Product[]>(() =>
    normalizeLegacyProducts(safeLoad(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)).normalized
  );
  const [vendors, setVendors] = useState<Vendor[]>(() => safeLoad(STORAGE_KEYS.VENDORS, INITIAL_VENDORS));
  const [purchases, setPurchases] = useState<PurchaseOrder[]>(() => safeLoad(STORAGE_KEYS.PURCHASES, INITIAL_PURCHASES));
  const [vendorPayments, setVendorPayments] = useState<VendorPaymentRecord[]>(() => safeLoad(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS));
  const [sales, setSales] = useState<SaleTransaction[]>(() => safeLoad(STORAGE_KEYS.SALES, INITIAL_SALES));
  const [customers, setCustomers] = useState<Customer[]>(() => safeLoad(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS));
  const [loyaltyConfig, setLoyaltyConfig] = useState<LoyaltyConfig>(() => {
    const loaded = safeLoad(STORAGE_KEYS.LOYALTY, DEFAULT_LOYALTY_CONFIG);
    return {
      ...DEFAULT_LOYALTY_CONFIG,
      ...loaded,
      stampCard: {
        ...DEFAULT_STAMP_CARD_CONFIG,
        ...(loaded?.stampCard || {}),
      },
    };
  });
  const [alterations, setAlterations] = useState<AlterationRecord[]>(() => safeLoad(STORAGE_KEYS.ALTERATIONS, INITIAL_ALTERATIONS));
  const [creditNotes, setCreditNotes] = useState<CreditNote[]>(() => safeLoad(STORAGE_KEYS.CREDIT_NOTES, INITIAL_CREDIT_NOTES));
  const [creditPayments, setCreditPayments] = useState<CustomerCreditPayment[]>(() =>
    safeLoad(STORAGE_KEYS.CREDIT_PAYMENTS, INITIAL_CREDIT_PAYMENTS)
  );
  const [giftVouchers, setGiftVouchers] = useState<GiftVoucher[]>(() =>
    safeLoad(STORAGE_KEYS.GIFT_VOUCHERS, INITIAL_GIFT_VOUCHERS)
  );
  const [dayRegister, setDayRegister] = useState<DayEndRegister>(() => safeLoad(STORAGE_KEYS.REGISTER, INITIAL_REGISTER));
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => safeLoad(STORAGE_KEYS.SOUND, true));

  // Users & Staff Management State
  const [users, setUsers] = useState<UserAccount[]>(() => safeLoad(STORAGE_KEYS.USERS, DEFAULT_USERS));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  // Authentication & RBAC State
  const [currentUser, setCurrentUser] = useState<UserAccount>(() => safeLoad(STORAGE_KEYS.CURRENT_USER, DEFAULT_USERS[0]));

  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.IS_LOCKED);
    // If not set yet, start unlocked with the default admin user for immediate demo friendliness
    return saved === 'true';
  });

  const [lockReason, setLockReason] = useState<string | undefined>(undefined);

  // Supabase Cloud Sync Status
  const [isSupabaseAutoSync, setIsSupabaseAutoSyncState] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SUPABASE_STORAGE_KEYS.AUTO_SYNC) !== 'false';
    } catch {
      return true;
    }
  });

  const setIsSupabaseAutoSync = (val: boolean) => {
    setIsSupabaseAutoSyncState(val);
    try {
      localStorage.setItem(SUPABASE_STORAGE_KEYS.AUTO_SYNC, String(val));
    } catch {}
  };

  // Auto-Lock Inactivity Timeout (minutes)
  const [autoLockMinutes, setAutoLockMinutesState] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AUTO_LOCK_MINUTES);
    return saved !== null ? parseInt(saved, 10) : 5;
  });

  const setAutoLockMinutes = (minutes: number) => {
    setAutoLockMinutesState(minutes);
    localStorage.setItem(STORAGE_KEYS.AUTO_LOCK_MINUTES, minutes.toString());
    if (isSupabaseAutoSync) asyncSyncSetting('autoLockMinutes', minutes);
  };

  // Global Low-Stock Threshold State
  const [globalLowStockThreshold, setGlobalLowStockThresholdState] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOW_STOCK_THRESHOLD);
    return saved ? parseInt(saved, 10) : 5;
  });

  const setGlobalLowStockThreshold = (threshold: number) => {
    const val = Math.max(0, threshold);
    setGlobalLowStockThresholdState(val);
    localStorage.setItem(STORAGE_KEYS.LOW_STOCK_THRESHOLD, val.toString());
    if (isSupabaseAutoSync) asyncSyncSetting('globalLowStockThreshold', val);
  };

  const [codePrintType, setCodePrintTypeState] = useState<CodePrintType>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CODE_PRINT_TYPE);
    return saved === 'qr' ? 'qr' : 'barcode';
  });

  const setCodePrintType = (type: CodePrintType) => {
    setCodePrintTypeState(type);
    localStorage.setItem(STORAGE_KEYS.CODE_PRINT_TYPE, type);
    if (isSupabaseAutoSync) asyncSyncSetting('codePrintType', type);
  };

  const [qrPrintSize, setQrPrintSizeState] = useState<QrPrintSize>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.QR_PRINT_SIZE);
    return saved === 'compact' || saved === 'medium' || saved === 'large' || saved === 'xlarge'
      ? saved
      : 'xlarge';
  });

  const setQrPrintSize = (size: QrPrintSize) => {
    setQrPrintSizeState(size);
    localStorage.setItem(STORAGE_KEYS.QR_PRINT_SIZE, size);
    if (isSupabaseAutoSync) asyncSyncSetting('qrPrintSize', size);
  };

  const [autoSendWhatsAppOnPrint, setAutoSendWhatsAppOnPrintState] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AUTO_SEND_WHATSAPP_ON_PRINT);
    return saved === 'true';
  });

  const setAutoSendWhatsAppOnPrint = (enabled: boolean) => {
    setAutoSendWhatsAppOnPrintState(enabled);
    localStorage.setItem(STORAGE_KEYS.AUTO_SEND_WHATSAPP_ON_PRINT, String(enabled));
    if (isSupabaseAutoSync) asyncSyncSetting('autoSendWhatsAppOnPrint', enabled);
  };

  const [thermalPrintMethod, setThermalPrintMethodState] = useState<'bluetooth' | 'rawbt' | 'browser'>(() => {
    const saved = localStorage.getItem('thermal_print_method');
    if (saved === 'bluetooth' || saved === 'rawbt' || saved === 'browser') return saved;
    return 'browser';
  });

  const setThermalPrintMethod = (method: 'bluetooth' | 'rawbt' | 'browser') => {
    setThermalPrintMethodState(method);
    localStorage.setItem('thermal_print_method', method);
    if (isSupabaseAutoSync) asyncSyncSetting('thermalPrintMethod', method);
  };

  const [thermalPaperColumns, setThermalPaperColumnsState] = useState<32 | 48>(() => {
    const saved = localStorage.getItem('thermal_paper_columns');
    return saved === '48' ? 48 : 32;
  });

  const setThermalPaperColumns = (cols: 32 | 48) => {
    setThermalPaperColumnsState(cols);
    localStorage.setItem('thermal_paper_columns', String(cols));
    if (isSupabaseAutoSync) asyncSyncSetting('thermalPaperColumns', cols);
  };

  // Store UPI VPA / ID & Merchant Name for Dynamic Payment QR Codes
  const [storeUpiId, setStoreUpiIdState] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STORE_UPI_ID);
    return saved !== null && saved !== '' ? saved : 'garmentos@icici';
  });

  const setStoreUpiId = (id: string) => {
    const trimmed = id.trim();
    setStoreUpiIdState(trimmed);
    localStorage.setItem(STORAGE_KEYS.STORE_UPI_ID, trimmed);
    if (isSupabaseAutoSync) asyncSyncSetting('storeUpiId', trimmed);
  };

  const [storeUpiName, setStoreUpiNameState] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.STORE_UPI_NAME);
    return saved !== null && saved !== '' ? saved : 'Garment OS Retail';
  });

  const setStoreUpiName = (name: string) => {
    const trimmed = name.trim();
    setStoreUpiNameState(trimmed);
    localStorage.setItem(STORAGE_KEYS.STORE_UPI_NAME, trimmed);
    if (isSupabaseAutoSync) asyncSyncSetting('storeUpiName', trimmed);
  };

  // Supabase Cloud Database & Sync State
  const [supabaseConfig, setSupabaseConfigState] = useState<SupabaseConfig>(getSupabaseConfig);

  const [lastSupabaseSync, setLastSupabaseSync] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SUPABASE_STORAGE_KEYS.LAST_SYNC);
    } catch {
      return null;
    }
  });

  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [isCloudLoading, setIsCloudLoading] = useState<boolean>(true);
  const [cloudAuthModalOpen, setCloudAuthModalOpen] = useState<boolean>(false);
  const [cloudSyncState, setCloudSyncState] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem('garment_os_onboarding_completed') !== 'true';
    } catch {
      return false;
    }
  });

  const saveSupabaseCreds = (url: string, key: string) => {
    saveSupabaseCredentials(url, key);
    setSupabaseConfigState(getSupabaseConfig());
  };

  const clearSupabaseCreds = () => {
    clearSupabaseCredentials();
    setSupabaseConfigState(getSupabaseConfig());
    setLastSupabaseSync(null);
  };

  const testSupabase = async (overrideUrl?: string, overrideKey?: string) => {
    return await testSupabaseConnection(overrideUrl, overrideKey);
  };

  const pushToSupabase = async () => {
    setCloudSyncState('syncing');
    const res = await pushAllToSupabase({
      companies,
      products,
      customers,
      sales,
      vendors,
      purchases,
      vendorPayments,
      alterations,
      creditNotes,
      dayRegister,
      users,
      coupons: INITIAL_COUPONS,
      loyaltyConfig,
      settings: {
        autoLockMinutes,
        globalLowStockThreshold,
        codePrintType,
        qrPrintSize,
        autoSendWhatsAppOnPrint,
        storeUpiId,
        storeUpiName,
        storeGoogleReviewUrl,
        googleReviewPromptText,
        enableReceiptReviewQr,
        enableEReceiptQr,
        soundEnabled,
        activeCompanyId,
      },
      giftVouchers,
      promotions,
      creditPayments,
      customerDisplayConfig: loadCustomerDisplayConfig(),
      stockAudits,
      stockTransfers,
      parkedCarts,
      commissionConfigs: associateCommissions,
      campaignTemplates,
    });
    if (res.success) {
      setLastSupabaseSync(new Date().toISOString());
      setCloudSyncState('synced');
    } else {
      setCloudSyncState('error');
    }
    return res;
  };

  const pullFromSupabase = async () => {
    setCloudSyncState('syncing');
    const currentUserSession = await getCloudUser();
    const currentCloudId = currentUserSession?.id || null;
    const prevCloudId = (() => {
      try {
        return localStorage.getItem('garment_os_last_cloud_user_id');
      } catch {
        return null;
      }
    })();
    const isSwitchingAccount = Boolean(currentCloudId && prevCloudId && prevCloudId !== currentCloudId);

    const res = await pullAllFromSupabase();
    if (res.success && res.data) {
      if (res.data.hasAnyCloudData) {
        // Account has existing cloud data: load every module from cloud (and clear any leftover data from a previous account)
        if (res.data.companies && res.data.companies.length > 0) {
          setCompanies(res.data.companies);
        } else if (isSwitchingAccount) {
          setCompanies(INITIAL_COMPANIES);
        }

        if (res.data.products && res.data.products.length > 0) {
          const { normalized, changed } = normalizeLegacyProducts(res.data.products);
          setProducts(normalized);
          if (changed.length > 0) {
            changed.forEach((p) => asyncSyncProduct(p));
          }
        }
        else if (isSwitchingAccount) setProducts([]);

        if (res.data.customers && res.data.customers.length > 0) setCustomers(res.data.customers);
        else if (isSwitchingAccount) setCustomers([]);

        if (res.data.sales && res.data.sales.length > 0) setSales(res.data.sales);
        else if (isSwitchingAccount) setSales([]);

        if (res.data.vendors && res.data.vendors.length > 0) setVendors(res.data.vendors);
        else if (isSwitchingAccount) setVendors([]);

        if (res.data.purchases && res.data.purchases.length > 0) setPurchases(res.data.purchases);
        else if (isSwitchingAccount) setPurchases([]);

        if (res.data.vendorPayments && res.data.vendorPayments.length > 0) setVendorPayments(res.data.vendorPayments);
        else if (isSwitchingAccount) setVendorPayments([]);

        if (res.data.alterations && res.data.alterations.length > 0) setAlterations(res.data.alterations);
        else if (isSwitchingAccount) setAlterations([]);

        if (res.data.creditNotes && res.data.creditNotes.length > 0) setCreditNotes(res.data.creditNotes);
        else if (isSwitchingAccount) setCreditNotes([]);

        if (res.data.dayRegister) setDayRegister(res.data.dayRegister);
        else if (isSwitchingAccount) setDayRegister(INITIAL_REGISTER);

        if (res.data.users && res.data.users.length > 0) setUsers(res.data.users);
        else if (isSwitchingAccount) setUsers(DEFAULT_USERS);

        if (res.data.giftVouchers && res.data.giftVouchers.length > 0) setGiftVouchers(res.data.giftVouchers);
        else if (isSwitchingAccount) setGiftVouchers([]);

        if (res.data.loyaltyConfig) setLoyaltyConfig(res.data.loyaltyConfig);
        else if (isSwitchingAccount) setLoyaltyConfig(DEFAULT_LOYALTY_CONFIG);

        if (res.data.promotions) setPromotions(res.data.promotions);
        else if (isSwitchingAccount) setPromotions([]);

        if (res.data.creditPayments && res.data.creditPayments.length > 0) setCreditPayments(res.data.creditPayments);
        else if (isSwitchingAccount) setCreditPayments([]);

        if (res.data.stockAudits && res.data.stockAudits.length > 0) setStockAudits(res.data.stockAudits);
        else if (isSwitchingAccount) setStockAudits([]);

        if (res.data.stockTransfers && res.data.stockTransfers.length > 0) setStockTransfers(res.data.stockTransfers);
        else if (isSwitchingAccount) setStockTransfers([]);

        if (res.data.parkedCarts && res.data.parkedCarts.length > 0) setParkedCarts(res.data.parkedCarts);
        else if (isSwitchingAccount) setParkedCarts([]);

        if (res.data.commissionConfigs && res.data.commissionConfigs.length > 0) setAssociateCommissions(res.data.commissionConfigs);
        else if (isSwitchingAccount) setAssociateCommissions(INITIAL_COMMISSION_CONFIGS);

        if (res.data.campaignTemplates && res.data.campaignTemplates.length > 0) setCampaignTemplates(res.data.campaignTemplates);
        else if (isSwitchingAccount) setCampaignTemplates(INITIAL_CAMPAIGN_TEMPLATES);

        if (res.data.customerDisplayConfig) saveCustomerDisplayConfig(res.data.customerDisplayConfig);

        if (res.data.settings) {
          const s = res.data.settings;
          if (s.storeUpiId !== undefined) setStoreUpiId(s.storeUpiId);
          if (s.storeUpiName !== undefined) setStoreUpiName(s.storeUpiName);
          if (s.codePrintType !== undefined) setCodePrintType(s.codePrintType);
          if (s.qrPrintSize !== undefined) setQrPrintSize(s.qrPrintSize);
          if (s.autoLockMinutes !== undefined) setAutoLockMinutes(s.autoLockMinutes);
          if (s.globalLowStockThreshold !== undefined) setGlobalLowStockThreshold(s.globalLowStockThreshold);
          if (s.storeGoogleReviewUrl !== undefined) setStoreGoogleReviewUrl(s.storeGoogleReviewUrl);
          if (s.googleReviewPromptText !== undefined) setGoogleReviewPromptText(s.googleReviewPromptText);
          if (s.enableReceiptReviewQr !== undefined) setEnableReceiptReviewQr(s.enableReceiptReviewQr);
          if (s.enableEReceiptQr !== undefined) setEnableEReceiptQr(s.enableEReceiptQr);
          if (s.autoSendWhatsAppOnPrint !== undefined) setAutoSendWhatsAppOnPrint(s.autoSendWhatsAppOnPrint);
          if (s.thermalPrintMethod !== undefined) setThermalPrintMethod(s.thermalPrintMethod);
          if (s.thermalPaperColumns !== undefined) setThermalPaperColumns(s.thermalPaperColumns);
          if (s.soundEnabled !== undefined) setSoundEnabled(s.soundEnabled);
          if (s.activeCompanyId !== undefined) setActiveCompanyId(s.activeCompanyId);
        }
      } else if (currentCloudId) {
        // Brand-new account with no cloud data yet:
        // If switching from another account, reset to clean starter data so previous account's data never leaks!
        if (isSwitchingAccount) {
          resetToSampleData();
          try {
            localStorage.removeItem('garment_os_onboarding_completed');
          } catch {}
          setIsOnboardingOpen(true);
        } else {
          // Check if this browser already has real store data (e.g. customized company or created sales/products)
          const hasRealLocalData =
            companies.some((c) => c.name && c.name !== 'Garment OS Apparel Pvt Ltd' && c.name !== 'Garment OS Counter') ||
            sales.some((s) => !s.id.startsWith('sale_208') && !s.id.startsWith('sale_104') && !s.id.startsWith('sale_credit_')) ||
            products.some((p) => !/^prod_\d{1,2}$/.test(p.id));

          if (hasRealLocalData) {
            // Automatically upload & bind existing local store data to the newly linked Gmail account
            pushToSupabase().catch((err) => console.warn('Auto upload local data to linked Gmail:', err));
          } else {
            // Fresh device with sample data only: prompt onboarding without polluting cloud with sample data
            try {
              localStorage.removeItem('garment_os_onboarding_completed');
            } catch {}
            setIsOnboardingOpen(true);
          }
        }
      }

      // Also show setup popup if cloud account has not completed onboarding yet
      // and still has default sample company names
      if (res.data.hasAnyCloudData && currentCloudId) {
        const cloudOnboardingDone = res.data.settings?.onboardingCompleted === true;
        const fetchedCompanies = res.data.companies || [];
        const stillHasDefaultCompany =
          fetchedCompanies.length === 0 ||
          fetchedCompanies.some((c) => c.name === 'Garment OS Apparel Pvt Ltd');

        if (cloudOnboardingDone) {
          try {
            localStorage.setItem('garment_os_onboarding_completed', 'true');
          } catch {}
          setIsOnboardingOpen(false);
        } else if (stillHasDefaultCompany) {
          setIsOnboardingOpen(true);
        }
      }

      if (currentCloudId) {
        try {
          localStorage.setItem('garment_os_last_cloud_user_id', currentCloudId);
        } catch {}
      }

      setLastSupabaseSync(new Date().toISOString());
      setCloudSyncState('synced');
    } else {
      setCloudSyncState(res.success ? 'synced' : 'error');
    }
    return { success: res.success, message: res.message };
  };

  const markOnboardingCompleted = () => {
    try {
      localStorage.setItem('garment_os_onboarding_completed', 'true');
    } catch {}
    setIsOnboardingOpen(false);
    if (isSupabaseAutoSync) {
      asyncSyncSetting('onboardingCompleted', true);
      // Persist all newly entered company & employee details to cloud immediately
      setTimeout(() => {
        pushToSupabase().catch((err) => console.warn('Post-onboarding sync error:', err));
      }, 250);
    }
  };

  const signInWithGoogleCloud = async (): Promise<{ error?: string }> => {
    const res = await signInWithGoogle();
    return { error: res?.error ? (res.error as any).message || String(res.error) : undefined };
  };

  const signInWithEmailCloud = async (email: string, pass: string): Promise<{ error?: string }> => {
    setCloudSyncState('syncing');
    const res = await signInWithEmail(email, pass);
    if (!res.error && res.user) {
      setCloudUser({
        id: res.user.id,
        email: res.user.email || '',
        name: res.user.user_metadata?.full_name || res.user.email?.split('@')[0],
        provider: 'email',
      });
      await pullFromSupabase();
      return {};
    } else {
      setCloudSyncState('error');
      return { error: res.error ? (res.error as any).message || String(res.error) : 'Login failed' };
    }
  };

  const signUpWithEmailCloud = async (email: string, pass: string): Promise<{ error?: string }> => {
    setCloudSyncState('syncing');
    const res = await signUpWithEmail(email, pass);
    if (!res.error && res.user) {
      setCloudUser({
        id: res.user.id,
        email: res.user.email || '',
        name: res.user.user_metadata?.full_name || res.user.email?.split('@')[0],
        provider: 'email',
      });
      await pushToSupabase();
      try {
        localStorage.removeItem('garment_os_onboarding_completed');
      } catch {}
      setIsOnboardingOpen(true);
      return {};
    } else {
      setCloudSyncState('error');
      return { error: res.error ? (res.error as any).message || String(res.error) : 'Signup failed' };
    }
  };

  const signOutCloudUser = async () => {
    await signOutCloud();
    setCloudUser(null);
    setCloudSyncState('idle');
  };

  const migrateLocalDataToCloud = async () => {
    setCloudSyncState('syncing');
    const res = await pushToSupabase();
    setCloudSyncState(res.success ? 'synced' : 'error');
    return {
      success: res.success,
      message: res.message,
      count: products.length + sales.length,
    };
  };

  // Cloud Auth Session Listener & Real-Time Sync Subscription
  useEffect(() => {
    let isMounted = true;
    let lastAutoPulledUserId: string | null = null;
    const initAuth = async () => {
      try {
        setIsCloudLoading(true);
        const supabase = getSupabase();
        if (!supabase) {
          if (isMounted) setIsCloudLoading(false);
          return;
        }

        const session = await getCloudSession();
        if (session?.user && isMounted) {
          const rawEmail = session.user.email || '';
          const cleanUser = session.user.user_metadata?.username || displayAuthIdentifier(rawEmail);
          const u: CloudUser = {
            id: session.user.id,
            email: rawEmail,
            username: cleanUser,
            name: session.user.user_metadata?.full_name || cleanUser,
            avatarUrl: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
            provider: (session.user.app_metadata?.provider as any) || 'email',
          };
          setCloudUser(u);
          lastAutoPulledUserId = session.user.id;
          // Pull from cloud so this terminal is immediately up to date
          pullFromSupabase().catch((err) => console.warn('Auto pull on session init:', err));
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (!isMounted) return;
          if (session?.user) {
            const rawEmail = session.user.email || '';
            const cleanUser = session.user.user_metadata?.username || displayAuthIdentifier(rawEmail);
            const u: CloudUser = {
              id: session.user.id,
              email: rawEmail,
              username: cleanUser,
              name: session.user.user_metadata?.full_name || cleanUser,
              avatarUrl: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
              provider: (session.user.app_metadata?.provider as any) || 'email',
            };
            setCloudUser(u);
            if (event === 'SIGNED_IN' && lastAutoPulledUserId !== session.user.id) {
              lastAutoPulledUserId = session.user.id;
              pullFromSupabase().catch((err) => console.warn('Auto pull on SIGNED_IN:', err));
            }
          } else {
            lastAutoPulledUserId = null;
            setCloudUser(null);
          }
        });

        return () => {
          subscription.unsubscribe();
        };
      } catch (err) {
        console.warn('Supabase auth init error:', err);
      } finally {
        if (isMounted) setIsCloudLoading(false);
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  // Inactivity Auto-Lock Watcher
  useEffect(() => {
    if (isLocked || autoLockMinutes <= 0) return;

    const timeoutMs = autoLockMinutes * 60 * 1000;
    let timeoutId: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setIsLocked(true);
        setLockReason(`Auto-locked due to ${autoLockMinutes} minutes of inactivity`);
        localStorage.setItem(STORAGE_KEYS.IS_LOCKED, 'true');
      }, timeoutMs);
    };

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    activityEvents.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      activityEvents.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [isLocked, autoLockMinutes]);

  // Auth Operations
  const login = (username: string, password: string) => {
    const trimmed = username.trim().toLowerCase();
    const matched = users.find(
      (u) => u.username.toLowerCase() === trimmed && u.password === password
    );
    if (!matched) {
      return { success: false, error: 'Incorrect username or password. Check credentials.' };
    }
    setCurrentUser(matched);
    setIsLocked(false);
    setLockReason(undefined);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(matched));
    localStorage.setItem(STORAGE_KEYS.IS_LOCKED, 'false');
    return { success: true };
  };

  const logout = () => {
    setIsLocked(true);
    setLockReason('Logged out by user');
    localStorage.setItem(STORAGE_KEYS.IS_LOCKED, 'true');
  };

  const lockScreen = (reason: string = 'Screen locked by staff') => {
    setIsLocked(true);
    setLockReason(reason);
    localStorage.setItem(STORAGE_KEYS.IS_LOCKED, 'true');
  };

  const unlockScreen = (password: string) => {
    const freshUser = users.find((u) => u.id === currentUser.id) || currentUser;
    if (freshUser.password === password) {
      setIsLocked(false);
      setLockReason(undefined);
      localStorage.setItem(STORAGE_KEYS.IS_LOCKED, 'false');
      return { success: true };
    }
    return { success: false, error: `Invalid password for ${freshUser.fullName}.` };
  };

  const switchUser = (account: UserAccount) => {
    setCurrentUser(account);
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(account));
  };

  const hasPermission = (tabKey: string): boolean => {
    if (tabKey === 'landing' || tabKey === 'overview') return true;
    const active = users.find((u) => u.id === currentUser.id) || currentUser;
    // 1. Admin ALWAYS has unrestricted access to all tabs
    if (active.role === 'admin') return true;
    // 2. Granular modulePermissions check (view action)
    if (active.modulePermissions && tabKey in active.modulePermissions) {
      return active.modulePermissions[tabKey].includes('view');
    }
    // 3. Explicit customized permissions for staff
    if (active.allowedTabs && active.allowedTabs.length > 0) {
      return active.allowedTabs.includes(tabKey);
    }
    // 4. Default Role Matrix
    if (active.role === 'store_manager') {
      // Store managers access all daily operations, but are restricted from P&L/Tax Reports and Settings
      return !['reports', 'companies', 'settings'].includes(tabKey);
    }
    if (active.role === 'sales_cashier') {
      // Sales cashiers can access POS billing, Returns/Exchanges, Alterations, Sales Register, and Khata
      return ['pos', 'returns', 'alterations', 'sales-register', 'khata'].includes(tabKey);
    }
    return false;
  };

  const hasModuleAction = (tabKey: string, action: PermissionAction): boolean => {
    const active = users.find((u) => u.id === currentUser.id) || currentUser;
    if (active.role === 'admin') return true;
    if (active.modulePermissions && tabKey in active.modulePermissions) {
      return active.modulePermissions[tabKey].includes(action);
    }
    if (tabKey.includes('.')) {
      const parentKey = tabKey.split('.')[0];
      if (active.modulePermissions && parentKey in active.modulePermissions) {
        return active.modulePermissions[parentKey].includes(action);
      }
    }
    const defaults = getDefaultModulePermissions(active.role, active.allowedTabs);
    return defaults[tabKey]?.includes(action) ?? false;
  };

  // User Management Methods
  const addUser = (newUser: Omit<UserAccount, 'id'>): UserAccount => {
    const initials = newUser.fullName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'ST';
    const created: UserAccount = {
      ...newUser,
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      avatar: newUser.avatar || initials,
      allowedTabs: newUser.allowedTabs || undefined,
    };
    setUsers((prev) => {
      const nextUsers = [...prev, created];
      if (isSupabaseAutoSync) asyncSyncStaffUsers(nextUsers);
      return nextUsers;
    });
    return created;
  };

  const updateUser = (updated: UserAccount) => {
    setUsers((prev) => {
      const nextUsers = prev.map((u) => (u.id === updated.id ? updated : u));
      if (isSupabaseAutoSync) asyncSyncStaffUsers(nextUsers);
      return nextUsers;
    });
    if (currentUser.id === updated.id) {
      setCurrentUser(updated);
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updated));
    }
  };

  const deleteUser = (userId: string) => {
    if (userId === currentUser.id) {
      return { success: false, message: 'Cannot delete the currently active logged-in user.' };
    }
    const nextUsers = users.filter((u) => u.id !== userId);
    setUsers(nextUsers);
    if (isSupabaseAutoSync) asyncSyncStaffUsers(nextUsers);
    return { success: true };
  };

  const updateUserPassword = (userId: string, newPassword: string) => {
    const nextUsers = users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u));
    setUsers(nextUsers);
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, password: newPassword }));
    }
    if (isSupabaseAutoSync) asyncSyncStaffUsers(nextUsers);
  };

  const updateUserRole = (userId: string, newRole: UserRole) => {
    const nextUsers = users.map((u) => (u.id === userId ? { ...u, role: newRole } : u));
    setUsers(nextUsers);
    if (currentUser.id === userId) {
      setCurrentUser((prev) => ({ ...prev, role: newRole }));
    }
    if (isSupabaseAutoSync) asyncSyncStaffUsers(nextUsers);
  };

  const updateUserPermissions = (
    userId: string,
    allowedTabs: string[],
    modulePermissions?: ModulePermissionsMap
  ) => {
    const nextUsers = users.map((u) =>
      u.id === userId
        ? {
            ...u,
            allowedTabs,
            ...(modulePermissions !== undefined ? { modulePermissions } : {}),
          }
        : u
    );
    setUsers(nextUsers);
    if (currentUser.id === userId) {
      setCurrentUser((prev) => {
        const updated = {
          ...prev,
          allowedTabs,
          ...(modulePermissions !== undefined ? { modulePermissions } : {}),
        };
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(updated));
        return updated;
      });
    }
    if (isSupabaseAutoSync) asyncSyncStaffUsers(nextUsers);
  };


  // POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [redeemedPoints, setRedeemedPoints] = useState<number>(0);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponCode | null>(null);
  const [appliedCreditNote, setAppliedCreditNote] = useState<CreditNote | null>(null);
  const [selectedAssociate, setSelectedAssociate] = useState<string>(SALES_ASSOCIATES[0]);
  const [activeReceipt, setActiveReceipt] = useState<SaleTransaction | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<SaleTransaction | null>(null);

  // Parked Carts (Multi-Ticket Counter Hold & Recall)
  const [parkedCarts, setParkedCarts] = useState<ParkedCart[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PARKED_CARTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PARKED_CARTS, JSON.stringify(parkedCarts));
    } catch (e) {
      console.warn('Failed to save parked carts to localStorage:', e);
    }
  }, [parkedCarts]);

  const parkCurrentCart = (label?: string): ParkedCart => {
    if (cart.length === 0) {
      throw new Error('Cannot hold an empty cart');
    }

    let subtotal = 0;
    let discounts = 0;
    cart.forEach((item) => {
      const gross = item.unitPrice * item.quantity;
      const disc = (gross * item.discountPercent) / 100;
      subtotal += gross;
      discounts += disc;
    });

    const highestTicket = parkedCarts.reduce((max, p) => Math.max(max, p.ticketNumber || 0), 0);
    const ticketNumber = highestTicket + 1;
    const customer = customers.find((c) => c.id === selectedCustomerId);

    const newParked: ParkedCart = {
      id: `ticket_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      ticketNumber,
      label: label?.trim() || `Ticket #${ticketNumber}${customer ? ` (${customer.name})` : ''}`,
      parkedAt: new Date().toISOString(),
      cashierName: currentUser.fullName,
      customerId: selectedCustomerId,
      customerName: customer?.name,
      customerPhone: customer?.phone,
      items: [...cart],
      selectedAssociate,
      appliedCoupon,
      appliedCreditNote,
      redeemedPoints,
      subtotal,
      grandTotal: Math.max(0, subtotal - discounts),
    };

    const nextParked = [newParked, ...parkedCarts];
    setParkedCarts(nextParked);
    if (isSupabaseAutoSync) asyncSyncParkedCarts(nextParked);
    clearCart();
    return newParked;
  };

  const recallParkedCart = (id: string) => {
    const target = parkedCarts.find((p) => p.id === id);
    if (!target) return;

    setCart(target.items);
    setSelectedCustomerId(target.customerId || null);
    setSelectedAssociate(target.selectedAssociate || SALES_ASSOCIATES[0]);
    setAppliedCoupon(target.appliedCoupon || null);
    setAppliedCreditNote(target.appliedCreditNote || null);
    setRedeemedPoints(target.redeemedPoints || 0);

    const nextParked = parkedCarts.filter((p) => p.id !== id);
    setParkedCarts(nextParked);
    if (isSupabaseAutoSync) asyncSyncParkedCarts(nextParked);
  };

  const deleteParkedCart = (id: string) => {
    const nextParked = parkedCarts.filter((p) => p.id !== id);
    setParkedCarts(nextParked);
    if (isSupabaseAutoSync) asyncSyncParkedCarts(nextParked);
  };

  const clearAllParkedCarts = () => {
    setParkedCarts([]);
  };

  // Retail Promotions State & Rules Engine
  const [promotions, setPromotions] = useState<PromotionRule[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROMOTIONS);
      return saved ? JSON.parse(saved) : INITIAL_PROMOTIONS;
    } catch {
      return INITIAL_PROMOTIONS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(promotions));
    } catch (e) {
      console.warn('Failed to save promotions to localStorage:', e);
    }
  }, [promotions]);

  const addPromotion = (promo: Omit<PromotionRule, 'id'>): PromotionRule => {
    const newPromo: PromotionRule = {
      ...promo,
      id: `promo_${Date.now()}`,
    };
    setPromotions((prev) => [newPromo, ...prev]);
    if (isSupabaseAutoSync) asyncSyncPromotion(newPromo);
    return newPromo;
  };

  const updatePromotion = (promo: PromotionRule) => {
    setPromotions((prev) => prev.map((p) => (p.id === promo.id ? promo : p)));
    if (isSupabaseAutoSync) asyncSyncPromotion(promo);
  };

  const deletePromotion = (id: string) => {
    setPromotions((prev) => prev.filter((p) => p.id !== id));
    if (isSupabaseAutoSync) asyncSyncDeletePromotion(id);
  };

  const togglePromotion = (id: string) => {
    setPromotions((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, isActive: !p.isActive };
          if (isSupabaseAutoSync) asyncSyncPromotion(updated);
          return updated;
        }
        return p;
      })
    );
  };

  const calculatePromotionsDiscount = (
    cartItems: CartItem[]
  ): { discountAmount: number; appliedRule: PromotionRule | null; explanation: string } => {
    if (cartItems.length === 0) {
      return { discountAmount: 0, appliedRule: null, explanation: '' };
    }

    const activeRules = promotions.filter((p) => p.isActive);
    if (activeRules.length === 0) {
      return { discountAmount: 0, appliedRule: null, explanation: '' };
    }

    const individualPieces: { item: CartItem; netPrice: number }[] = [];
    let grossCartTotal = 0;
    cartItems.forEach((ci) => {
      const unitNet = (ci.unitPrice * (100 - ci.discountPercent)) / 100;
      grossCartTotal += ci.unitPrice * ci.quantity;
      for (let i = 0; i < ci.quantity; i++) {
        individualPieces.push({ item: ci, netPrice: unitNet });
      }
    });

    for (const rule of activeRules) {
      // 1. BOGO (Buy X Get Y Free)
      if (rule.type === 'bogo' && rule.minQuantity && rule.freeQuantity) {
        const qualifyingPieces = rule.applicableCategory && rule.applicableCategory !== 'ALL'
          ? individualPieces.filter((p) => p.item.product.category === rule.applicableCategory)
          : individualPieces;

        if (qualifyingPieces.length >= rule.minQuantity) {
          const sorted = [...qualifyingPieces].sort((a, b) => a.netPrice - b.netPrice);
          const howManySets = Math.floor(qualifyingPieces.length / rule.minQuantity);
          const totalFreePieces = Math.min(howManySets * rule.freeQuantity, sorted.length);
          const freePieces = sorted.slice(0, totalFreePieces);
          const savings = freePieces.reduce((sum, p) => sum + p.netPrice, 0);

          if (savings > 0) {
            return {
              discountAmount: Math.round(savings),
              appliedRule: rule,
              explanation: `${rule.title}: ${totalFreePieces} free garment(s) (-₹${Math.round(savings)})`,
            };
          }
        }
      }

      // 2. Cart Slab (e.g. Spend ₹3,000 get ₹500 off)
      if (rule.type === 'cart_slab' && rule.minCartAmount) {
        if (grossCartTotal >= rule.minCartAmount) {
          let savings = 0;
          if (rule.slabDiscountAmount) {
            savings = rule.slabDiscountAmount;
          } else if (rule.slabDiscountPercent) {
            savings = (grossCartTotal * rule.slabDiscountPercent) / 100;
          }
          if (savings > 0) {
            return {
              discountAmount: Math.round(savings),
              appliedRule: rule,
              explanation: `${rule.title}: Instant ₹${Math.round(savings)} cart discount`,
            };
          }
        }
      }

      // 3. Bundle Price (e.g. Any 2 for ₹1,499)
      if (rule.type === 'bundle_price' && rule.minQuantity && rule.bundlePrice) {
        const qualifyingPieces = rule.applicableCategory && rule.applicableCategory !== 'ALL'
          ? individualPieces.filter((p) => p.item.product.category === rule.applicableCategory)
          : individualPieces;

        if (qualifyingPieces.length >= rule.minQuantity) {
          const sets = Math.floor(qualifyingPieces.length / rule.minQuantity);
          const sortedDesc = [...qualifyingPieces].sort((a, b) => b.netPrice - a.netPrice);
          const bundlePieces = sortedDesc.slice(0, sets * rule.minQuantity);
          const normalTotal = bundlePieces.reduce((sum, p) => sum + p.netPrice, 0);
          const bundleTotal = sets * rule.bundlePrice;
          const savings = normalTotal - bundleTotal;

          if (savings > 0) {
            return {
              discountAmount: Math.round(savings),
              appliedRule: rule,
              explanation: `${rule.title}: Combo bundle savings (-₹${Math.round(savings)})`,
            };
          }
        }
      }
    }

    return { discountAmount: 0, appliedRule: null, explanation: '' };
  };

  // Stock Take Audits State
  const [stockAudits, setStockAudits] = useState<StockAuditSession[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STOCK_AUDITS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STOCK_AUDITS, JSON.stringify(stockAudits));
    } catch (e) {
      console.warn('Failed to save stock audits to localStorage:', e);
    }
  }, [stockAudits]);

  const saveStockAudit = (audit: StockAuditSession) => {
    const nextAudits = [audit, ...stockAudits.filter((a) => a.id !== audit.id)];
    setStockAudits(nextAudits);
    if (isSupabaseAutoSync) asyncSyncStockAudit(audit, nextAudits);
  };

  const applyStockAuditReconciliation = (
    auditId: string
  ): { adjustedCount: number; message: string } => {
    const targetAudit = stockAudits.find((a) => a.id === auditId);
    if (!targetAudit) {
      return { adjustedCount: 0, message: 'Audit session not found' };
    }

    let adjustedCount = 0;
    setProducts((prev) => {
      const updated = [...prev];
      targetAudit.items.forEach((auditItem) => {
        const idx = updated.findIndex((p) => p.id === auditItem.productId);
        if (idx !== -1) {
          if (updated[idx].stock !== auditItem.scannedStock) {
            updated[idx] = { ...updated[idx], stock: auditItem.scannedStock };
            adjustedCount++;
            if (isSupabaseAutoSync) {
              try {
                asyncSyncProduct(updated[idx]);
              } catch {}
            }
          }
        }
      });
      return updated;
    });

    const completedAudit: StockAuditSession = {
      ...targetAudit,
      status: 'completed',
    };
    saveStockAudit(completedAudit);

    return {
      adjustedCount,
      message: `Stock reconciled for ${adjustedCount} garments from Audit #${targetAudit.auditNumber}.`,
    };
  };

  // Phase 4: Multi-Branch Stock Transfer (STO) State
  const [storeBranches] = useState<string[]>(DEFAULT_STORE_BRANCHES);
  const [stockTransfers, setStockTransfers] = useState<StockTransferOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.STOCK_TRANSFERS);
      return saved ? JSON.parse(saved) : INITIAL_STOCK_TRANSFERS;
    } catch {
      return INITIAL_STOCK_TRANSFERS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STOCK_TRANSFERS, JSON.stringify(stockTransfers));
    } catch (e) {
      console.warn('Failed to save stock transfers to localStorage:', e);
    }
  }, [stockTransfers]);

  const createStockTransfer = (
    order: Omit<StockTransferOrder, 'id' | 'transferNumber' | 'date'>
  ): StockTransferOrder => {
    const highestNum = stockTransfers.reduce((max, t) => {
      const match = t.transferNumber.match(/\d+$/);
      return match ? Math.max(max, parseInt(match[0], 10)) : max;
    }, 0);
    const transferNumber = `STO-${new Date().getFullYear()}-${String(highestNum + 1).padStart(3, '0')}`;
    const newTransfer: StockTransferOrder = {
      ...order,
      id: `sto_${Date.now()}`,
      transferNumber,
      date: new Date().toISOString(),
    };

    const nextTransfers = [newTransfer, ...stockTransfers];
    setStockTransfers(nextTransfers);
    if (isSupabaseAutoSync) asyncSyncStockTransfer(newTransfer, nextTransfers);

    // Automatically deduct inventory stock for dispatched products if dispatched/in_transit
    if (order.status === 'dispatched' || order.status === 'in_transit') {
      setProducts((prev) =>
        prev.map((p) => {
          const item = order.items.find((i) => i.productId === p.id);
          if (item) {
            return { ...p, stock: Math.max(0, p.stock - item.qtyDispatched) };
          }
          return p;
        })
      );
    }

    return newTransfer;
  };

  const updateStockTransferStatus = (id: string, status: StockTransferStatus, notes?: string) => {
    setStockTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status, ...(notes ? { notes } : {}) } : t))
    );
  };

  const receiveStockTransfer = (
    id: string,
    receivedItems: { productId: string; qtyReceived: number }[],
    receivedBy: string
  ): { success: boolean; message: string } => {
    const target = stockTransfers.find((t) => t.id === id);
    if (!target) return { success: false, message: 'Stock transfer order not found.' };

    let totalReceived = 0;
    let hasDiscrepancy = false;

    const updatedItems = target.items.map((item) => {
      const match = receivedItems.find((r) => r.productId === item.productId);
      const qtyReceived = match ? match.qtyReceived : item.qtyDispatched;
      const variance = qtyReceived - item.qtyDispatched;
      if (variance !== 0) hasDiscrepancy = true;
      totalReceived += qtyReceived;
      return {
        ...item,
        qtyReceived,
        variance,
      };
    });

    const newStatus: StockTransferStatus = hasDiscrepancy ? 'discrepancy' : 'received';

    const updatedTransfer: StockTransferOrder = {
      ...target,
      status: newStatus,
      items: updatedItems,
      totalReceivedQty: totalReceived,
      receivedBy,
      receivedAt: new Date().toISOString(),
    };
    const nextTransfers = stockTransfers.map((t) => (t.id === id ? updatedTransfer : t));
    setStockTransfers(nextTransfers);
    if (isSupabaseAutoSync) asyncSyncStockTransfer(updatedTransfer, nextTransfers);

    // Increment inventory stock for products received
    setProducts((prev) =>
      prev.map((p) => {
        const item = updatedItems.find((i) => i.productId === p.id);
        if (item && item.qtyReceived) {
          return { ...p, stock: p.stock + item.qtyReceived };
        }
        return p;
      })
    );

    return {
      success: true,
      message: `Stock Transfer ${target.transferNumber} received (${totalReceived} units). Status: ${newStatus.toUpperCase()}`,
    };
  };

  // Phase 4: Sales Associate Commission Engine
  const [associateCommissions, setAssociateCommissions] = useState<AssociateCommissionConfig[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMMISSION_CONFIGS);
      return saved ? JSON.parse(saved) : INITIAL_COMMISSION_CONFIGS;
    } catch {
      return INITIAL_COMMISSION_CONFIGS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMMISSION_CONFIGS, JSON.stringify(associateCommissions));
    } catch (e) {
      console.warn('Failed to save commission configs to localStorage:', e);
    }
  }, [associateCommissions]);

  const updateAssociateCommission = (config: AssociateCommissionConfig) => {
    const exists = associateCommissions.some((c) => c.associateName === config.associateName);
    const nextConfigs = exists
      ? associateCommissions.map((c) => (c.associateName === config.associateName ? config : c))
      : [...associateCommissions, config];
    setAssociateCommissions(nextConfigs);
    if (isSupabaseAutoSync) asyncSyncCommissionConfigs(nextConfigs);
  };

  const calculateAssociateCommissions = (monthPeriod: string): AssociateCommissionPayout[] => {
    return SALES_ASSOCIATES.map((assocName) => {
      const config = associateCommissions.find((c) => c.associateName === assocName) || {
        associateName: assocName,
        monthlySalesTarget: 150000,
        baseCommissionPercent: 1.5,
        bonusCommissionPercent: 2.5,
      };

      const monthSales = sales.filter(
        (s) => s.salesAssociate === assocName && s.date.startsWith(monthPeriod)
      );
      const totalSalesRevenue = monthSales.reduce((sum, s) => sum + s.grandTotal, 0);
      const billsHandled = monthSales.length;

      const targetAmount = config.monthlySalesTarget;
      const targetAchievedPercent = targetAmount > 0 ? Math.round((totalSalesRevenue / targetAmount) * 100) : 0;

      const baseCommission = (totalSalesRevenue * config.baseCommissionPercent) / 100;
      let bonusAmount = 0;
      if (targetAchievedPercent >= 100 && config.bonusCommissionPercent) {
        const surplus = totalSalesRevenue - targetAmount;
        bonusAmount = (surplus * config.bonusCommissionPercent) / 100;
      }

      const totalPayout = Math.round(baseCommission + bonusAmount);

      return {
        id: `payout_${assocName}_${monthPeriod}`,
        associateName: assocName,
        periodMonth: monthPeriod,
        totalSalesRevenue,
        billsHandled,
        targetAmount,
        targetAchievedPercent,
        commissionAmount: Math.round(baseCommission),
        bonusAmount: Math.round(bonusAmount),
        totalPayout,
        status: 'pending',
      };
    });
  };

  // Phase 4: WhatsApp Campaign Templates
  const [campaignTemplates, setCampaignTemplates] = useState<WhatsAppCampaignTemplate[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CAMPAIGN_TEMPLATES);
      return saved ? JSON.parse(saved) : INITIAL_CAMPAIGN_TEMPLATES;
    } catch {
      return INITIAL_CAMPAIGN_TEMPLATES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CAMPAIGN_TEMPLATES, JSON.stringify(campaignTemplates));
    } catch (e) {
      console.warn('Failed to save campaign templates to localStorage:', e);
    }
  }, [campaignTemplates]);

  const saveCampaignTemplate = (template: WhatsAppCampaignTemplate) => {
    setCampaignTemplates((prev) => {
      const exists = prev.some((t) => t.id === template.id);
      if (exists) {
        return prev.map((t) => (t.id === template.id ? template : t));
      }
      return [template, ...prev];
    });
  };

  // Phase 4: Digital E-Receipt & Google Reviews
  const [storeGoogleReviewUrl, setStoreGoogleReviewUrlState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.GOOGLE_REVIEW_URL) || 'https://g.page/r/garment-os-reviews';
  });

  const setStoreGoogleReviewUrl = (url: string) => {
    setStoreGoogleReviewUrlState(url);
    try {
      localStorage.setItem(STORAGE_KEYS.GOOGLE_REVIEW_URL, url);
    } catch (e) {
      console.warn(e);
    }
    if (isSupabaseAutoSync) asyncSyncSetting('storeGoogleReviewUrl', url);
  };

  const [googleReviewPromptText, setGoogleReviewPromptTextState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.GOOGLE_REVIEW_PROMPT) || 'Rate Us 5★ On Google';
  });

  const setGoogleReviewPromptText = (text: string) => {
    setGoogleReviewPromptTextState(text);
    try {
      localStorage.setItem(STORAGE_KEYS.GOOGLE_REVIEW_PROMPT, text);
    } catch (e) {
      console.warn(e);
    }
    if (isSupabaseAutoSync) asyncSyncSetting('googleReviewPromptText', text);
  };

  const [enableReceiptReviewQr, setEnableReceiptReviewQrState] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.ENABLE_RECEIPT_REVIEW_QR) !== 'false';
  });

  const setEnableReceiptReviewQr = (enable: boolean) => {
    setEnableReceiptReviewQrState(enable);
    try {
      localStorage.setItem(STORAGE_KEYS.ENABLE_RECEIPT_REVIEW_QR, String(enable));
    } catch (e) {
      console.warn(e);
    }
    if (isSupabaseAutoSync) asyncSyncSetting('enableReceiptReviewQr', enable);
  };

  const [enableEReceiptQr, setEnableEReceiptQrState] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEYS.ENABLE_E_RECEIPT_QR) !== 'false';
  });

  const setEnableEReceiptQr = (enable: boolean) => {
    setEnableEReceiptQrState(enable);
    try {
      localStorage.setItem(STORAGE_KEYS.ENABLE_E_RECEIPT_QR, String(enable));
    } catch (e) {
      console.warn(e);
    }
    if (isSupabaseAutoSync) asyncSyncSetting('enableEReceiptQr', enable);
  };

  const startNextSale = () => {
    clearCart();
    setLastCompletedSale(null);
  };

  const updateSale = (updatedSale: SaleTransaction) => {
    const oldSale = sales.find((s) => s.id === updatedSale.id);
    if (!oldSale) return;

    // 1. Stock reconciliation: adjust for qty differences
    setProducts((prev) => {
      const updatedProducts = [...prev];

      // Restore old quantities
      oldSale.items.forEach((oldItem) => {
        const idx = updatedProducts.findIndex((p) => p.id === oldItem.productId);
        if (idx !== -1) {
          updatedProducts[idx] = {
            ...updatedProducts[idx],
            stock: updatedProducts[idx].stock + oldItem.qty,
          };
        }
      });

      // Deduct new quantities
      updatedSale.items.forEach((newItem) => {
        const idx = updatedProducts.findIndex((p) => p.id === newItem.productId);
        if (idx !== -1) {
          updatedProducts[idx] = {
            ...updatedProducts[idx],
            stock: Math.max(0, updatedProducts[idx].stock - newItem.qty),
          };
        }
      });

      return updatedProducts;
    });

    // 2. Customer spend & credit (Khata) reconciliation
    if (updatedSale.customerId) {
      const spendDelta = updatedSale.grandTotal - oldSale.grandTotal;
      const oldCredit =
        oldSale.paymentMode === 'Credit'
          ? oldSale.creditRemainingBalance ?? oldSale.creditAmount ?? oldSale.grandTotal
          : oldSale.paymentMode === 'Split'
          ? oldSale.splitBreakdown?.credit || 0
          : 0;
      const newCredit =
        updatedSale.paymentMode === 'Credit'
          ? updatedSale.creditRemainingBalance ?? updatedSale.creditAmount ?? updatedSale.grandTotal
          : updatedSale.paymentMode === 'Split'
          ? updatedSale.splitBreakdown?.credit || 0
          : 0;
      const creditDelta = newCredit - oldCredit;

      if (spendDelta !== 0 || creditDelta !== 0) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === updatedSale.customerId
              ? {
                  ...c,
                  totalSpend: Math.max(0, c.totalSpend + spendDelta),
                  outstandingCredit: Math.max(0, (c.outstandingCredit || 0) + creditDelta),
                }
              : c
          )
        );
      }
    }

    // 3. Update sale in state
    setSales((prev) =>
      prev.map((s) => (s.id === updatedSale.id ? updatedSale : s))
    );

    // If activeReceipt is the same sale, update it too
    if (activeReceipt?.id === updatedSale.id) {
      setActiveReceipt(updatedSale);
    }
    if (lastCompletedSale?.id === updatedSale.id) {
      setLastCompletedSale(updatedSale);
    }

    // 4. Background Supabase sync
    if (isSupabaseAutoSync) {
      try {
        asyncSyncSale(updatedSale);
      } catch (err) {
        console.warn('Background Supabase updateSale error:', err);
      }
    }
  };

  const deleteSale = (saleId: string) => {
    const saleToDelete = sales.find((s) => s.id === saleId);
    if (!saleToDelete) return;

    // 1. Restore product stock
    setProducts((prev) => {
      const updatedProducts = [...prev];
      saleToDelete.items.forEach((item) => {
        const idx = updatedProducts.findIndex((p) => p.id === item.productId);
        if (idx !== -1) {
          updatedProducts[idx] = {
            ...updatedProducts[idx],
            stock: updatedProducts[idx].stock + item.qty,
          };
        }
      });
      return updatedProducts;
    });

    // 2. Adjust customer spend, visits, and credit if applicable
    if (saleToDelete.customerId) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id !== saleToDelete.customerId) return c;
          const creditReduction =
            saleToDelete.paymentMode === 'Credit' ? saleToDelete.grandTotal : 0;
          return {
            ...c,
            totalSpend: Math.max(0, c.totalSpend - saleToDelete.grandTotal),
            totalVisits: Math.max(0, (c.totalVisits || 0) - 1),
            outstandingCredit: Math.max(0, (c.outstandingCredit || 0) - creditReduction),
          };
        })
      );
    }

    // 3. Remove sale from state
    setSales((prev) => prev.filter((s) => s.id !== saleId));

    // Clear active receipt / lastCompletedSale if it was this bill
    if (activeReceipt?.id === saleId) {
      setActiveReceipt(null);
      setIsReceiptModalOpen(false);
    }
    if (lastCompletedSale?.id === saleId) {
      setLastCompletedSale(null);
    }

    // 4. Background Supabase sync
    if (isSupabaseAutoSync) {
      try {
        asyncSyncDeleteSale(saleId);
      } catch (err) {
        console.warn('Background Supabase deleteSale error:', err);
      }
    }
  };


  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(companies));
  }, [companies]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_COMPANY, activeCompanyId);
  }, [activeCompanyId]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.VENDORS, JSON.stringify(vendors));
  }, [vendors]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PURCHASES, JSON.stringify(purchases));
  }, [purchases]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(vendorPayments));
  }, [vendorPayments]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOYALTY, JSON.stringify(loyaltyConfig));
  }, [loyaltyConfig]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ALTERATIONS, JSON.stringify(alterations));
  }, [alterations]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CREDIT_NOTES, JSON.stringify(creditNotes));
  }, [creditNotes]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CREDIT_PAYMENTS, JSON.stringify(creditPayments));
  }, [creditPayments]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GIFT_VOUCHERS, JSON.stringify(giftVouchers));
  }, [giftVouchers]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.REGISTER, JSON.stringify(dayRegister));
  }, [dayRegister]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SOUND, JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  const activeCompany =
    companies.find((c) => c.id === activeCompanyId) || companies[0] || INITIAL_COMPANIES[0];

  const selectedCustomer =
    customers.find((c) => c.id === selectedCustomerId) || null;

  // Companies
  const updateCompany = (updated: Company) => {
    setCompanies((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (isSupabaseAutoSync) asyncSyncCompany(updated);
  };

  const addCompany = (newComp: Omit<Company, 'id'>) => {
    const id = `comp_${Date.now()}`;
    const fullCompany: Company = { ...newComp, id };
    setCompanies((prev) => [...prev, fullCompany]);
    if (isSupabaseAutoSync) asyncSyncCompany(fullCompany);
  };

  // Products
  const addProduct = (p: Omit<Product, 'id'>): Product => {
    const id = `prod_${Date.now()}`;
    const newProduct: Product = { ...p, id };
    setProducts((prev) => [newProduct, ...prev]);
    if (isSupabaseAutoSync) asyncSyncProduct(newProduct);
    return newProduct;
  };

  const updateProduct = (p: Product) => {
    setProducts((prev) => prev.map((item) => (item.id === p.id ? p : item)));
    if (isSupabaseAutoSync) asyncSyncProduct(p);
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((item) => item.id !== id));
    if (isSupabaseAutoSync) asyncSyncDeleteProduct(id);
  };

  const adjustStock = (productId: string, adjustment: number) => {
    setProducts((prev) =>
      prev.map((item) => {
        if (item.id === productId) {
          const newStock = Math.max(0, item.stock + adjustment);
          const updated = { ...item, stock: newStock };
          if (isSupabaseAutoSync) asyncSyncProduct(updated);
          return updated;
        }
        return item;
      })
    );
  };

  const bulkDeleteProducts = (ids: string[]) => {
    const idSet = new Set(ids);
    setProducts((prev) => prev.filter((item) => !idSet.has(item.id)));
    if (isSupabaseAutoSync) {
      ids.forEach((id) => asyncSyncDeleteProduct(id));
    }
  };

  const bulkUpdateProducts = (updates: BulkProductUpdate[]) => {
    const updateMap = new Map<string, BulkProductUpdate>();
    updates.forEach((u) => updateMap.set(u.id, u));

    setProducts((prev) =>
      prev.map((item) => {
        const u = updateMap.get(item.id);
        if (!u) return item;

        let stock = item.stock;
        if (typeof u.newStock === 'number') {
          stock = Math.max(0, u.newStock);
        } else if (typeof u.stockDelta === 'number') {
          stock = Math.max(0, stock + u.stockDelta);
        }

        let sellingPrice = item.sellingPrice;
        if (typeof u.newPrice === 'number') {
          sellingPrice = Math.max(0, u.newPrice);
        } else if (typeof u.priceDeltaPercent === 'number') {
          sellingPrice = Math.max(0, Math.round(sellingPrice * (1 + u.priceDeltaPercent / 100)));
        } else if (typeof u.priceDeltaFlat === 'number') {
          sellingPrice = Math.max(0, sellingPrice + u.priceDeltaFlat);
        }

        const costPrice =
          typeof u.newCostPrice === 'number' ? Math.max(0, u.newCostPrice) : item.costPrice;
        const season = u.season || item.season;

        return {
          ...item,
          stock,
          sellingPrice,
          costPrice,
          season,
        };
      })
    );
  };

  const bulkImportProducts = (
    items: BulkCsvImportRow[]
  ): { updatedCount: number; createdCount: number; notFoundCount: number; errors: string[] } => {
    let updatedCount = 0;
    let createdCount = 0;
    let notFoundCount = 0;
    const errors: string[] = [];

    const normalizeCategory = (val?: string): ClothingCategory => {
      if (!val) return 'Men';
      const v = val.toLowerCase().trim();
      if (/women|female|ladies|saree|kurti|lehenga|top|dress/i.test(v)) return 'Women';
      if (/kid|child|boy|girl|baby|toddler/i.test(v)) return 'Kids';
      if (/acc|bag|belt|wallet|jewel|scarf|socks|tie|perfume|cap/i.test(v)) return 'Accessories';
      if (/men|male|gent/i.test(v)) return 'Men';
      return 'Men';
    };

    const normalizeSeason = (val?: string): Season => {
      if (!val) return 'All-Season';
      const v = val.toLowerCase().trim();
      if (/summer|spring|ss/i.test(v)) return 'Summer';
      if (/winter|fall|fw/i.test(v)) return 'Winter';
      if (/fest|autumn|diwali|puja|wedding/i.test(v)) return 'Festive / Autumn';
      return 'All-Season';
    };

    setProducts((prev) => {
      const initialProducts = [...prev];
      const copy = [...prev];
      const newlyAdded: Product[] = [];
      const existingSkusSet = new Set(copy.map((p) => p.sku.toLowerCase()));
      const existingBarcodesSet = new Set(
        copy.map((p) => p.barcode).filter((b) => !isInvalidOrCorruptedBarcode(b))
      );
      const updatedProductIdsInBatch = new Set<string>();

      items.forEach((row, idx) => {
        const skuQ = (row.sku || '').trim().toLowerCase();
        const barcodeQ = sanitizeBarcode(row.barcode).toLowerCase();
        const nameQ = (row.name || '').trim().toLowerCase();

        // Check if row is completely blank
        const hasAnyData =
          Boolean(skuQ || barcodeQ || nameQ) ||
          typeof row.stock === 'number' ||
          typeof row.stockDelta === 'number' ||
          typeof row.sellingPrice === 'number' ||
          typeof row.costPrice === 'number' ||
          Boolean(row.category || row.size || row.color);

        if (!hasAnyData) {
          return; // Ignore empty blank rows
        }

        // 1. Try to find match in pre-existing catalog only (never match another row from this batch)
        let foundInitialIdx = -1;
        if (skuQ) {
          foundInitialIdx = initialProducts.findIndex((p) => p.sku.toLowerCase() === skuQ && !updatedProductIdsInBatch.has(p.id));
        }
        if (foundInitialIdx === -1 && barcodeQ) {
          foundInitialIdx = initialProducts.findIndex((p) => sanitizeBarcode(p.barcode).toLowerCase() === barcodeQ && !updatedProductIdsInBatch.has(p.id));
        }
        // ONLY match by name if SKU and Barcode were NOT provided in the row, AND size matches exactly!
        if (foundInitialIdx === -1 && !skuQ && !barcodeQ && nameQ) {
          foundInitialIdx = initialProducts.findIndex((p) => {
            if (updatedProductIdsInBatch.has(p.id)) return false;
            if (p.name.toLowerCase() !== nameQ) return false;
            const rowSizeNorm = (row.size || '').toString().toLowerCase().trim();
            const prodSizeNorm = (p.size || '').toString().toLowerCase().trim();
            if (rowSizeNorm && prodSizeNorm !== rowSizeNorm) return false;
            if (!rowSizeNorm && prodSizeNorm !== 'free size' && prodSizeNorm !== '') return false;
            if (row.color && p.color.toLowerCase() !== String(row.color).toLowerCase().trim()) return false;
            return true;
          });
        }

        if (foundInitialIdx !== -1) {
          // UPDATE EXISTING PRODUCT (only update fields that were provided)
          const matchedTarget = initialProducts[foundInitialIdx];
          updatedProductIdsInBatch.add(matchedTarget.id);

          const foundCopyIdx = copy.findIndex((p) => p.id === matchedTarget.id);
          const current = copy[foundCopyIdx] || matchedTarget;

          let stock = current.stock;
          if (typeof row.stock === 'number' && !isNaN(row.stock)) {
            stock = Math.max(0, row.stock);
          } else if (typeof row.stockDelta === 'number' && !isNaN(row.stockDelta)) {
            stock = Math.max(0, stock + row.stockDelta);
          }

          const sellingPrice =
            typeof row.sellingPrice === 'number' && !isNaN(row.sellingPrice)
              ? Math.max(0, row.sellingPrice)
              : current.sellingPrice;

          const costPrice =
            typeof row.costPrice === 'number' && !isNaN(row.costPrice)
              ? Math.max(0, row.costPrice)
              : current.costPrice;

          const taxRate =
            typeof row.taxRate === 'number' && !isNaN(row.taxRate)
              ? Math.max(0, row.taxRate)
              : current.taxRate;

          const minStockAlert =
            typeof row.minStockAlert === 'number' && !isNaN(row.minStockAlert)
              ? Math.max(0, row.minStockAlert)
              : current.minStockAlert;

          const updatedProduct: Product = {
            ...current,
            name: row.name?.trim() ? row.name.trim() : current.name,
            category: row.category ? normalizeCategory(String(row.category)) : current.category,
            subCategory: row.subCategory?.trim() ? row.subCategory.trim() : current.subCategory,
            size: row.size?.trim() ? (row.size.trim() as ClothingSize) : current.size,
            color: row.color?.trim() ? row.color.trim() : current.color,
            season: row.season ? normalizeSeason(String(row.season)) : current.season,
            brand: row.brand?.trim() ? row.brand.trim() : current.brand,
            rack: row.rack?.trim() ? row.rack.trim() : current.rack,
            description: row.description?.trim() ? row.description.trim() : current.description,
            stock,
            sellingPrice,
            costPrice,
            taxRate,
            minStockAlert,
          };

          copy[foundCopyIdx] = updatedProduct;
          if (updatedProduct.sku) existingSkusSet.add(updatedProduct.sku.toLowerCase());
          if (updatedProduct.barcode && !isInvalidOrCorruptedBarcode(updatedProduct.barcode)) {
            existingBarcodesSet.add(updatedProduct.barcode);
          }
          if (isSupabaseAutoSync) asyncSyncProduct(updatedProduct);
          updatedCount++;
        } else {
          // CREATE NEW PRODUCT - Auto-enrich missing fields with intelligent defaults
          const hasAnyNewData = Boolean(nameQ || skuQ || barcodeQ || row.category || row.sellingPrice);
          if (hasAnyNewData) {
            const autofillRes = autofillRow(row, copy, existingSkusSet, existingBarcodesSet);
            const enriched = autofillRes.row;
            const timestamp = Date.now() + idx;
            const category = normalizeCategory(enriched.category ? String(enriched.category) : undefined);
            const season = normalizeSeason(enriched.season ? String(enriched.season) : undefined);

            const stock =
              typeof enriched.stock === 'number' && !isNaN(enriched.stock)
                ? Math.max(0, enriched.stock)
                : typeof enriched.stockDelta === 'number' && !isNaN(enriched.stockDelta)
                ? Math.max(0, enriched.stockDelta)
                : 10;

            const sellingPrice =
              typeof enriched.sellingPrice === 'number' && !isNaN(enriched.sellingPrice)
                ? Math.max(0, enriched.sellingPrice)
                : 0;

            const costPrice =
              typeof enriched.costPrice === 'number' && !isNaN(enriched.costPrice)
                ? Math.max(0, enriched.costPrice)
                : 0;

            const taxRate =
              typeof enriched.taxRate === 'number' && !isNaN(enriched.taxRate)
                ? Math.max(0, enriched.taxRate)
                : (sellingPrice / 1.05 > 2500 ? 18 : 5);

            const minStockAlert =
              typeof enriched.minStockAlert === 'number' && !isNaN(enriched.minStockAlert)
                ? Math.max(0, enriched.minStockAlert)
                : 5;

            const cleanBarcode =
              sanitizeBarcode(enriched.barcode) || generateRetailBarcode(existingBarcodesSet);

            const newProduct: Product = {
              id: `prod_${timestamp}`,
              sku: (enriched.sku || '').trim(),
              barcode: cleanBarcode,
              name: (enriched.name || '').trim() || `Garment ${enriched.sku || timestamp}`,
              category,
              subCategory: (enriched.subCategory || '').trim() || 'General',
              size: ((enriched.size || '').trim() || 'Free Size') as ClothingSize,
              color: (enriched.color || '').trim() || 'Standard',
              season,
              stock,
              sellingPrice,
              costPrice,
              taxRate,
              minStockAlert,
              brand: enriched.brand?.trim(),
              rack: enriched.rack?.trim(),
              description: enriched.description?.trim(),
            };

            copy.unshift(newProduct);
            newlyAdded.push(newProduct);
            existingSkusSet.add(newProduct.sku.toLowerCase());
            existingBarcodesSet.add(newProduct.barcode);
            if (isSupabaseAutoSync) asyncSyncProduct(newProduct);
            createdCount++;
          } else {
            notFoundCount++;
            errors.push(`Row ${idx + 1}: Skipped (missing garment name, SKU, or barcode)`);
          }
        }
      });

      return copy;
    });

    return { updatedCount, createdCount, notFoundCount, errors };
  };

  const addMatrixProducts = (input: MatrixBatchProductInput): Product[] => {
    const newProducts: Product[] = [];
    const timestamp = Date.now();
    let counter = 1;

    if (input.salePrices && input.salePrices.length > 0) {
      const baseColor = (input.color || 'Standard').trim() || 'Standard';
      for (const price of input.salePrices) {
        for (const size of input.sizes) {
          const key = `${price}__${size}`;
          const qty = input.grid[key] ?? 0;

          const sizeCode = size.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
          const sku = `${input.skuPrefix.trim().toUpperCase()}-${price}-${sizeCode}`;
          const barcode = `890${Math.floor(100000000 + Math.random() * 900000000)}`;
          const isInc = input.taxInclusive !== false;
          const preTax = isInc ? price / 1.05 : price;
          const computedTaxRate = input.taxRate === 0 ? 0 : (preTax > 2500 ? 18 : 5);

          const resolvedImageUrl = input.imageUrl || input.images?.[0] || undefined;
          const newProd: Product = {
            id: `prod_mtx_${timestamp}_${counter++}`,
            name: `${input.styleName} - ₹${price} (${size})`,
            sku,
            barcode,
            category: input.category,
            subCategory: input.subCategory,
            size,
            color: baseColor,
            season: input.season,
            costPrice: input.costPrice,
            sellingPrice: price,
            stock: qty,
            minStockAlert: input.minStockAlert || 4,
            taxRate: computedTaxRate,
            taxInclusive: input.taxInclusive,
            purchaseSource: input.purchaseSource || 'billed',
            description: input.description || `${input.styleName} (₹${price}), size ${size}`,
            imageUrl: resolvedImageUrl,
          };

          newProducts.push(newProd);
        }
      }
    } else {
      for (const color of input.colors) {
        for (const size of input.sizes) {
          const key = `${color}__${size}`;
          const qty = input.grid[key] ?? 0;

          const colorCode = color.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase();
          const sizeCode = size.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
          const sku = `${input.skuPrefix.trim().toUpperCase()}-${colorCode}-${sizeCode}`;
          const barcode = `890${Math.floor(100000000 + Math.random() * 900000000)}`;

          const resolvedImageUrl = input.imageUrl || input.images?.[0] || undefined;
          const newProd: Product = {
            id: `prod_mtx_${timestamp}_${counter++}`,
            name: `${input.styleName} - ${color} (${size})`,
            sku,
            barcode,
            category: input.category,
            subCategory: input.subCategory,
            size,
            color,
            season: input.season,
            costPrice: input.costPrice,
            sellingPrice: input.sellingPrice,
            stock: qty,
            minStockAlert: input.minStockAlert || 4,
            taxRate: input.taxRate || 5,
            taxInclusive: input.taxInclusive,
            purchaseSource: input.purchaseSource || 'billed',
            description: input.description || `${input.styleName} in ${color}, size ${size}`,
            imageUrl: resolvedImageUrl,
          };

          newProducts.push(newProd);
        }
      }
    }

    if (newProducts.length > 0) {
      setProducts((prev) => [...newProducts, ...prev]);
      if (isSupabaseAutoSync) {
        newProducts.forEach((p) => {
          try {
            asyncSyncProduct(p);
          } catch {}
        });
      }
    }

    return newProducts;
  };

  // Vendors & Purchases
  const addVendor = (v: Omit<Vendor, 'id' | 'billedPayableBalance' | 'cashPayableBalance' | 'totalBilledPurchased' | 'totalCashPurchased'>) => {
    const newVendor: Vendor = {
      ...v,
      id: `ven_${Date.now()}`,
      billedPayableBalance: 0,
      cashPayableBalance: 0,
      totalBilledPurchased: 0,
      totalCashPurchased: 0,
    };
    setVendors((prev) => [...prev, newVendor]);
    if (isSupabaseAutoSync) asyncSyncVendor(newVendor);
    return newVendor;
  };

  const updateVendor = (v: Vendor) => {
    setVendors((prev) => prev.map((item) => (item.id === v.id ? v : item)));
    if (isSupabaseAutoSync) asyncSyncVendor(v);
  };

  const recordPurchaseOrder = (orderData: Omit<PurchaseOrder, 'id'>): PurchaseOrder => {
    const id = `po_${Date.now()}`;
    const newOrder: PurchaseOrder = { ...orderData, id };

    setPurchases((prev) => [newOrder, ...prev]);

    // Restock products
    setProducts((prevProducts) => {
      const updated = [...prevProducts];
      orderData.items.forEach((item) => {
        if (item.productId) {
          const index = updated.findIndex((p) => p.id === item.productId);
          if (index !== -1) {
            updated[index] = {
              ...updated[index],
              stock: updated[index].stock + item.qty,
              costPrice: item.costPrice || updated[index].costPrice,
              purchaseSource:
                updated[index].purchaseSource === orderData.purchaseType
                  ? updated[index].purchaseSource
                  : 'mixed',
            };
          }
        }
      });
      return updated;
    });

    // Update Vendor Ledger balances
    const unpaidAmount = orderData.totalAmount - orderData.paidAmount;
    setVendors((prevVendors) =>
      prevVendors.map((vendor) => {
        if (vendor.id === orderData.vendorId) {
          if (orderData.purchaseType === 'billed') {
            return {
              ...vendor,
              totalBilledPurchased: vendor.totalBilledPurchased + orderData.totalAmount,
              billedPayableBalance: Math.max(0, vendor.billedPayableBalance + unpaidAmount),
            };
          } else {
            return {
              ...vendor,
              totalCashPurchased: vendor.totalCashPurchased + orderData.totalAmount,
              cashPayableBalance: Math.max(0, vendor.cashPayableBalance + unpaidAmount),
            };
          }
        }
        return vendor;
      })
    );

    if (orderData.paidAmount > 0) {
      const paymentRecord: VendorPaymentRecord = {
        id: `pay_${Date.now()}`,
        vendorId: orderData.vendorId,
        vendorName: orderData.vendorName,
        date: orderData.date,
        amount: orderData.paidAmount,
        ledgerType: orderData.purchaseType,
        paymentMode: orderData.paymentMode,
        referenceNo: orderData.billOrVoucherNumber,
        notes: `Initial payment at purchase entry (${orderData.purchaseType.toUpperCase()})`,
      };
      setVendorPayments((prev) => [paymentRecord, ...prev]);
      if (isSupabaseAutoSync) asyncSyncVendorPayment(paymentRecord);
    }

    if (isSupabaseAutoSync) asyncSyncPurchase(newOrder);

    return newOrder;
  };

  const recordVendorPayment = (paymentData: Omit<VendorPaymentRecord, 'id'>) => {
    const id = `pay_${Date.now()}`;
    const newPayment: VendorPaymentRecord = { ...paymentData, id };
    setVendorPayments((prev) => [newPayment, ...prev]);
    if (isSupabaseAutoSync) asyncSyncVendorPayment(newPayment);

    setVendors((prevVendors) =>
      prevVendors.map((v) => {
        if (v.id === paymentData.vendorId) {
          if (paymentData.ledgerType === 'billed') {
            return {
              ...v,
              billedPayableBalance: Math.max(0, v.billedPayableBalance - paymentData.amount),
            };
          } else {
            return {
              ...v,
              cashPayableBalance: Math.max(0, v.cashPayableBalance - paymentData.amount),
            };
          }
        }
        return v;
      })
    );
  };

  // Customers
  const addCustomer = (data: Omit<Customer, 'id' | 'loyaltyPoints' | 'totalSpend' | 'totalVisits' | 'createdAt'>): Customer => {
    const newCust: Customer = {
      ...data,
      id: `cust_${Date.now()}`,
      loyaltyPoints: 0,
      totalSpend: 0,
      totalVisits: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCustomers((prev) => [newCust, ...prev]);
    if (isSupabaseAutoSync) asyncSyncCustomer(newCust);
    return newCust;
  };

  const updateCustomer = (cust: Customer) => {
    setCustomers((prev) => prev.map((c) => (c.id === cust.id ? cust : c)));
    if (isSupabaseAutoSync) asyncSyncCustomer(cust);
  };

  const adjustLoyaltyPoints = (customerId: string, pointsDelta: number) => {
    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id === customerId) {
          const newPoints = Math.max(0, c.loyaltyPoints + pointsDelta);
          const updated = { ...c, loyaltyPoints: newPoints };
          if (isSupabaseAutoSync) asyncSyncCustomer(updated);
          return updated;
        }
        return c;
      })
    );
  };

  const updateCustomerStamps = (
    customerId: string,
    stampsDeltaOrValue: number,
    isAbsolute = false,
    reason: CustomerStampLog['reason'] = 'manual_override',
    notes?: string,
    milestoneClaimed = false
  ) => {
    const stampConfig = loyaltyConfig.stampCard || DEFAULT_STAMP_CARD_CONFIG;
    const maxStamps = stampConfig.totalStamps || 10;

    setCustomers((prev) =>
      prev.map((c) => {
        if (c.id !== customerId) return c;
        const currentStamps = c.loyaltyStamps ?? 0;
        let newBalance = isAbsolute
          ? Math.max(0, stampsDeltaOrValue)
          : Math.max(0, currentStamps + stampsDeltaOrValue);
        const actualDelta = isAbsolute ? newBalance - currentStamps : stampsDeltaOrValue;

        let cyclesCompleted = c.stampCardCyclesCompleted ?? 0;

        if (newBalance >= maxStamps && milestoneClaimed) {
          const cyclesToAdd = Math.floor(newBalance / maxStamps);
          cyclesCompleted += cyclesToAdd;
          newBalance = newBalance % maxStamps;
        }

        let rewardAvailable: 'none' | 'small_gift' | 'shirt_top' = 'none';
        if (newBalance >= maxStamps) {
          rewardAvailable = 'shirt_top';
        } else if (newBalance >= 5) {
          rewardAvailable = 'small_gift';
        }

        const logEntry: CustomerStampLog = {
          id: `stamplog_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          date: new Date().toISOString(),
          stampsDelta: actualDelta,
          newBalance,
          reason,
          notes,
          createdBy: currentUser?.fullName || currentUser?.username || 'Staff',
        };

        const updatedCust: Customer = {
          ...c,
          loyaltyStamps: newBalance,
          stampCardCyclesCompleted: cyclesCompleted,
          lifetimeStamps: (c.lifetimeStamps ?? currentStamps) + (actualDelta > 0 ? actualDelta : 0),
          lastStampDate: new Date().toISOString(),
          stampRewardAvailable: rewardAvailable,
          stampHistory: [logEntry, ...(c.stampHistory || [])],
        };

        if (isSupabaseAutoSync) asyncSyncCustomer(updatedCust);
        return updatedCust;
      })
    );
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    if (soundEnabled) {
      playBarcodeBeep();
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          product,
          quantity,
          unitPrice: product.sellingPrice,
          discountPercent: 0,
          taxRate: activeCompany.type === 'billed' ? product.taxRate : 0,
        },
      ];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartItemQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const updateCartItemPrice = (productId: string, newPrice: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, unitPrice: Math.max(0, newPrice) }
          : item
      )
    );
  };

  const updateCartItemDiscount = (productId: string, discountPercent: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, discountPercent: Math.min(100, Math.max(0, discountPercent)) }
          : item
      )
    );
  };

  const updateCartItemAlteration = (productId: string, alteration: AlterationDetails | undefined) => {
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, alteration } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setSelectedCustomerId(null);
    setRedeemedPoints(0);
    setAppliedCoupon(null);
    setAppliedCreditNote(null);
  };

  // Coupon application
  const applyCouponCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const coupon = INITIAL_COUPONS.find((c) => c.code === clean);
    if (!coupon) {
      return { success: false, message: 'Invalid promo code' };
    }
    const currentSubtotal = cart.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0);
    if (currentSubtotal < coupon.minBillAmount) {
      return {
        success: false,
        message: `Min bill value ₹${coupon.minBillAmount} required for ${clean}`,
      };
    }
    setAppliedCoupon(coupon);
    return { success: true, message: `Coupon ${clean} applied successfully!` };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  // Credit Note redemption
  const applyCreditNoteCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const note = creditNotes.find((cn) => cn.code === clean && cn.status === 'active');
    if (!note) {
      return { success: false, message: 'Invalid or already redeemed Credit Note' };
    }
    if (note.remainingAmount <= 0) {
      return { success: false, message: 'Credit Note has zero balance' };
    }
    setAppliedCreditNote(note);
    return { success: true, message: `Credit Note ${clean} (₹${note.remainingAmount}) applied!` };
  };

  const removeCreditNote = () => {
    setAppliedCreditNote(null);
  };

  // Alterations
  const addAlteration = (record: Omit<AlterationRecord, 'id' | 'createdDate'>) => {
    const newRecord: AlterationRecord = {
      ...record,
      id: `alt_${Date.now()}`,
      createdDate: new Date().toISOString().split('T')[0],
    };
    setAlterations((prev) => [newRecord, ...prev]);
    if (isSupabaseAutoSync) asyncSyncAlteration(newRecord);
  };

  const updateAlterationStatus = (id: string, status: AlterationRecord['status']) => {
    setAlterations((prev) =>
      prev.map((alt) => {
        if (alt.id === id) {
          const updated = { ...alt, status };
          if (isSupabaseAutoSync) asyncSyncAlteration(updated);
          return updated;
        }
        return alt;
      })
    );
  };

  const markAlterationNotified = (id: string, timestamp?: string) => {
    const timeStr =
      timestamp ||
      new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    setAlterations((prev) =>
      prev.map((alt) => {
        if (alt.id === id) {
          const updated = { ...alt, customerNotifiedAt: timeStr };
          if (isSupabaseAutoSync) asyncSyncAlteration(updated);
          return updated;
        }
        return alt;
      })
    );
  };

  // Credit Notes / Exchanges
  const issueCreditNote = (
    data: Omit<CreditNote, 'id' | 'code' | 'issuedDate' | 'remainingAmount' | 'status'>
  ): CreditNote => {
    const code = `CN-${Math.floor(1000 + Math.random() * 9000)}`;
    const newNote: CreditNote = {
      ...data,
      id: `cn_${Date.now()}`,
      code,
      issuedDate: new Date().toISOString().split('T')[0],
      remainingAmount: data.amount,
      status: 'active',
    };

    setCreditNotes((prev) => [newNote, ...prev]);
    if (isSupabaseAutoSync) asyncSyncCreditNote(newNote);

    // Handle returned items inventory (restock or quarantine defective)
    setProducts((prev) => {
      const copy = [...prev];
      data.itemsReturned.forEach((ret) => {
        const idx = copy.findIndex((p) => p.sku === ret.sku);
        if (idx !== -1) {
          if (ret.isDefective) {
            copy[idx] = {
              ...copy[idx],
              defectiveStock: (copy[idx].defectiveStock || 0) + ret.qty,
            };
          } else {
            copy[idx] = {
              ...copy[idx],
              stock: copy[idx].stock + ret.qty,
            };
          }
          if (isSupabaseAutoSync) asyncSyncProduct(copy[idx]);
        }
      });
      return copy;
    });

    return newNote;
  };

  // Day Register
  const updateOpeningCash = (amount: number) => {
    setDayRegister((prev) => {
      const updated = { ...prev, openingCash: Math.max(0, amount) };
      if (isSupabaseAutoSync) asyncSyncDayRegister(updated);
      return updated;
    });
  };

  const addPettyExpense = (expense: Omit<PettyExpense, 'id' | 'time'>) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newExp: PettyExpense = {
      ...expense,
      id: `exp_${Date.now()}`,
      time,
    };
    setDayRegister((prev) => {
      const updated = {
        ...prev,
        expenses: [...prev.expenses, newExp],
      };
      if (isSupabaseAutoSync) asyncSyncDayRegister(updated);
      return updated;
    });
  };

  const addCashDrop = (drop: Omit<CashDrop, 'id' | 'time'>) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newDrop: CashDrop = {
      ...drop,
      id: `drop_${Date.now()}`,
      time,
    };
    setDayRegister((prev) => {
      const existingDrops = prev.cashDrops || [];
      const updated = {
        ...prev,
        cashDrops: [...existingDrops, newDrop],
      };
      if (isSupabaseAutoSync) asyncSyncDayRegister(updated);
      return updated;
    });
  };

  const closeDayRegister = (countedCash: number, notes?: string) => {
    const now = new Date();
    const time = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setDayRegister((prev) => {
      const updated: DayEndRegister = {
        ...prev,
        closingCashCounted: countedCash,
        closingNotes: notes,
        closedAt: time,
        status: 'closed',
      };
      if (isSupabaseAutoSync) asyncSyncDayRegister(updated);
      return updated;
    });
  };

  // Sale Checkout
  const checkoutSale = (
    paymentMode: PaymentMode,
    cashTendered?: number,
    notes?: string,
    splitBreakdown?: SplitPaymentBreakdown,
    taxInclusive?: boolean,
    creditDueDate?: string,
    creditNotes?: string,
    customerSignature?: string,
    stampOptions?: StampCheckoutOptions,
    khataSettlement?: {
      previousKhataIncluded: number;
      previousKhataInvoices?: Array<{
        saleId?: string;
        invoiceNumber: string;
        date?: string;
        amount: number;
      }>;
    },
    customInvoiceNumber?: string,
    returnExchangeAdjustment?: {
      deductionAmount: number;
      items: Array<{
        productId?: string;
        qty: number;
        name: string;
        invoiceNumber: string;
        unitValue: number;
      }>;
    }
  ): SaleTransaction => {
    if (cart.length === 0) throw new Error('Cart is empty');

    const company = activeCompany;
    const nextInvoiceSeq = getNextInvoiceSequenceNumber(company, sales);
    const defaultInvoiceNumber = `${company.invoicePrefix}${nextInvoiceSeq}`;
    const invoiceNumber = customInvoiceNumber?.trim() ? customInvoiceNumber.trim() : defaultInvoiceNumber;
    const defaultInclusive = taxInclusive !== undefined ? taxInclusive : (company.taxInclusive !== false);

    let subtotal = 0;
    let itemDiscountsTotal = 0;
    let taxTotal = 0;
    let totalExclusiveTax = 0;

    const saleItems = cart.map((item) => {
      const itemGross = item.unitPrice * item.quantity;
      const discount = (itemGross * item.discountPercent) / 100;
      const itemNet = itemGross - discount;
      const itemIsInclusive = item.product.taxInclusive !== undefined ? item.product.taxInclusive : defaultInclusive;

      // Dynamic Indian Garment GST Slabs (Sep 22, 2025 revision): 5% if pre-tax unit price <= 2500, 18% if > 2500
      let taxRate = company.type === 'billed' ? item.product.taxRate : 0;
      if (company.type === 'billed' && company.enableDynamicGarmentGst !== false) {
        const netPerUnit = itemNet / (item.quantity || 1);
        const preTaxPerUnit = itemIsInclusive ? netPerUnit / 1.05 : netPerUnit;
        taxRate = preTaxPerUnit <= 2500 ? 5 : 18;
      }

      let tax = 0;
      let lineTotal = itemNet;

      if (company.type === 'billed') {
        if (itemIsInclusive) {
          tax = itemNet - itemNet / (1 + taxRate / 100);
          lineTotal = itemNet;
        } else {
          tax = (itemNet * taxRate) / 100;
          lineTotal = itemNet + tax;
          totalExclusiveTax += tax;
        }
      }

      subtotal += itemGross;
      itemDiscountsTotal += discount;
      taxTotal += tax;

      return {
        productId: item.product.id,
        name: item.product.name,
        sku: item.product.sku,
        barcode: item.product.barcode,
        category: item.product.category,
        size: item.product.size,
        color: item.product.color,
        qty: item.quantity,
        unitPrice: item.unitPrice,
        discountPercent: item.discountPercent,
        discountAmount: discount,
        taxRate,
        taxAmount: tax,
        total: lineTotal,
        alteration: item.alteration,
      };
    });

    // Loyalty redemption
    const loyaltyDiscountAmount = redeemedPoints * loyaltyConfig.pointRedemptionValue;

    // Coupon discount
    let couponDiscountAmount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'percentage') {
        couponDiscountAmount = ((subtotal - itemDiscountsTotal) * appliedCoupon.discountValue) / 100;
      } else {
        couponDiscountAmount = appliedCoupon.discountValue;
      }
    }

    // Credit Note discount
    let creditNoteDiscountAmount = 0;
    if (appliedCreditNote) {
      creditNoteDiscountAmount = Math.min(
        appliedCreditNote.remainingAmount,
        Math.max(0, subtotal - itemDiscountsTotal - loyaltyDiscountAmount - couponDiscountAmount)
      );
    }

    // Promotional Discount (BOGO, Cart Slabs, Bundle Combo Deals)
    const promoResult = calculatePromotionsDiscount(cart);
    const promoDiscountAmount = promoResult.discountAmount;
    const promoTitleApplied = promoResult.appliedRule?.title;

    const returnDeductionAmount = returnExchangeAdjustment?.deductionAmount || 0;
    const itemsGrandTotal = Math.max(
      0,
      Math.round(
        subtotal -
          itemDiscountsTotal -
          promoDiscountAmount +
          totalExclusiveTax -
          loyaltyDiscountAmount -
          couponDiscountAmount -
          creditNoteDiscountAmount -
          returnDeductionAmount
      )
    );

    const settledKhataAmount = khataSettlement?.previousKhataIncluded || 0;
    const finalGrandTotal = itemsGrandTotal + settledKhataAmount;

    const tierMultiplier = selectedCustomer
      ? getCustomerTier(selectedCustomer.totalSpend).multiplier
      : 1.0;
    const pointsEarned = Math.floor(
      (itemsGrandTotal / 100) * loyaltyConfig.pointsPerHundredSpent * tierMultiplier
    );

    const changeDue =
      paymentMode === 'Cash' && cashTendered !== undefined
        ? Math.max(0, cashTendered - finalGrandTotal)
        : undefined;

    // Calculate Credit parameters
    let creditAmount: number | undefined = undefined;
    let creditRemainingBalance: number | undefined = undefined;
    let creditStatus: 'unpaid' | 'partially_paid' | 'paid' | undefined = undefined;
    let resolvedDueDate: string | undefined = undefined;

    if (paymentMode === 'Credit') {
      creditAmount = finalGrandTotal;
      creditRemainingBalance = finalGrandTotal;
      creditStatus = 'unpaid';
      resolvedDueDate = creditDueDate || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0];
    } else if (paymentMode === 'Split' && splitBreakdown?.credit && splitBreakdown.credit > 0) {
      creditAmount = Math.min(finalGrandTotal, splitBreakdown.credit);
      creditRemainingBalance = creditAmount;
      creditStatus = 'unpaid';
      resolvedDueDate = creditDueDate || new Date(Date.now() + 15 * 86400000).toISOString().split('T')[0];
    }

    // Loyalty Check-in Stamp Card calculations
    const stampConfig = loyaltyConfig.stampCard || DEFAULT_STAMP_CARD_CONFIG;
    let stampsEarnedThisSale = 0;
    let stampsBalanceAfterSale: number | undefined = undefined;
    let stampCardCycle: number | undefined = undefined;
    let stampMilestoneReached: 'none' | 'small_gift' | 'shirt_top' = 'none';
    let stampMilestoneClaimed: boolean = Boolean(stampOptions?.milestoneClaimed);
    const stampOverrideReason: string | undefined = stampOptions?.overrideReason;

    if (selectedCustomer && stampConfig.enabled !== false) {
      const minAmount = stampConfig.minPurchaseAmount || 1000;
      const qualifiesBySpend = itemsGrandTotal >= minAmount;
      const autoStamps = qualifiesBySpend ? 1 : 0;
      const referralStamps = stampOptions?.friendReferralBonus ? (stampConfig.friendReferralBonus || 1) : 0;

      if (stampOptions?.stampsEarnedOverride !== undefined) {
        stampsEarnedThisSale = stampOptions.stampsEarnedOverride;
      } else {
        stampsEarnedThisSale = autoStamps + referralStamps;
      }

      const currentStamps = selectedCustomer.loyaltyStamps ?? 0;
      let calculatedBalance = Math.max(0, currentStamps + stampsEarnedThisSale);
      let currentCycle = selectedCustomer.stampCardCyclesCompleted ?? 0;
      const maxStamps = stampConfig.totalStamps || 10;

      if (calculatedBalance >= maxStamps) {
        stampMilestoneReached = 'shirt_top';
      } else if (calculatedBalance >= 5) {
        stampMilestoneReached = 'small_gift';
      }

      if (calculatedBalance >= maxStamps && stampMilestoneClaimed) {
        currentCycle += Math.floor(calculatedBalance / maxStamps);
        calculatedBalance = calculatedBalance % maxStamps;
      }

      stampsBalanceAfterSale = calculatedBalance;
      stampCardCycle = currentCycle;
    }

    const transaction: SaleTransaction = {
      id: `sale_${Date.now()}`,
      invoiceNumber,
      companyId: company.id,
      companyName: company.name,
      companyTaxId: company.taxId,
      companyAddress: company.address,
      companyPhone: company.phone,
      companyReturnPolicy: company.returnPolicy,
      date: new Date().toISOString(),
      customerId: selectedCustomer?.id,
      customerName: selectedCustomer ? selectedCustomer.name : 'Walk-in Retail Shopper',
      customerPhone: selectedCustomer ? selectedCustomer.phone : 'N/A',
      items: saleItems,
      subtotal,
      itemDiscountsTotal,
      loyaltyPointsUsed: redeemedPoints,
      loyaltyDiscountAmount,
      couponCodeApplied: appliedCoupon?.code,
      couponDiscountAmount,
      promoDiscountAmount: promoDiscountAmount > 0 ? promoDiscountAmount : undefined,
      promoTitleApplied: promoDiscountAmount > 0 ? promoTitleApplied : undefined,
      creditNoteCodeApplied: appliedCreditNote?.code,
      creditNoteDiscountAmount: creditNoteDiscountAmount + returnDeductionAmount,
      taxTotal,
      grandTotal: finalGrandTotal,
      paymentMode,
      cashTendered,
      changeDue,
      splitBreakdown,
      creditAmount,
      creditRemainingBalance,
      creditDueDate: resolvedDueDate,
      creditStatus,
      creditNotes,
      customerPreviousBalance: selectedCustomer?.outstandingCredit || 0,
      customerNewBalance:
        khataSettlement && khataSettlement.previousKhataIncluded > 0
          ? Math.max(0, (selectedCustomer?.outstandingCredit || 0) - khataSettlement.previousKhataIncluded + (creditAmount || 0))
          : (selectedCustomer?.outstandingCredit || 0) + (creditAmount || 0),
      customerSignature,
      customerSignedAt: customerSignature ? new Date().toISOString() : undefined,
      notes,
      taxInclusive: defaultInclusive,
      isCompositionScheme: company.isCompositionScheme ?? false,
      googleReviewUrl: company.googleReviewUrl || storeGoogleReviewUrl,
      cashierName: company.type === 'billed' ? 'Billing Clerk (Reg 1)' : 'Cashier (Counter 2)',
      salesAssociate: selectedAssociate,
      // Loyalty Check-in Stamp Card
      stampsEarnedThisSale: stampsEarnedThisSale > 0 ? stampsEarnedThisSale : undefined,
      stampsBalanceAfterSale: selectedCustomer ? stampsBalanceAfterSale : undefined,
      stampCardCycle: selectedCustomer ? stampCardCycle : undefined,
      stampMilestoneReached: stampMilestoneReached !== 'none' ? stampMilestoneReached : undefined,
      stampMilestoneClaimed: stampMilestoneClaimed ? true : undefined,
      stampOverrideReason,
      // Khata settlement details
      previousKhataIncluded: khataSettlement?.previousKhataIncluded,
      previousKhataInvoices: khataSettlement?.previousKhataInvoices,
    };

    // 1. Decrement sold stock & restock any POS return items
    setProducts((prev) => {
      const updated = [...prev];
      cart.forEach((cartItem) => {
        const idx = updated.findIndex((p) => p.id === cartItem.product.id);
        if (idx !== -1) {
          updated[idx] = {
            ...updated[idx],
            stock: Math.max(0, updated[idx].stock - cartItem.quantity),
          };
        }
      });
      if (returnExchangeAdjustment?.items?.length) {
        returnExchangeAdjustment.items.forEach((ret) => {
          if (!ret.productId) return;
          const idx = updated.findIndex((p) => p.id === ret.productId);
          if (idx !== -1) {
            updated[idx] = {
              ...updated[idx],
              stock: updated[idx].stock + ret.qty,
            };
          }
        });
      }
      return updated;
    });

    // 2. Sync Company Invoice Counter to max cut bill number + 1 & sync to Supabase
    const updatedNextSeq = getNextInvoiceSequenceNumber(company, [transaction, ...sales]);
    if (updatedNextSeq !== company.currentInvoiceNumber) {
      const nextCompanyState = { ...company, currentInvoiceNumber: updatedNextSeq };
      setCompanies((prev) =>
        prev.map((c) => (c.id === company.id ? nextCompanyState : c))
      );
      if (isSupabaseAutoSync) asyncSyncCompany(nextCompanyState);
    }

    // 3. Update customer CRM
    if (selectedCustomer) {
      setCustomers((prev) =>
        prev.map((cust) => {
          if (cust.id === selectedCustomer.id) {
            const netPoints = Math.max(0, cust.loyaltyPoints - redeemedPoints + pointsEarned);
            const creditAmt = creditAmount || 0;
            const settledAmt = khataSettlement?.previousKhataIncluded || 0;
            const newOutstanding = Math.max(0, (cust.outstandingCredit || 0) - settledAmt) + creditAmt;
            const oldestDate = newOutstanding > 0 ? (cust.oldestCreditDate || (creditAmt > 0 ? transaction.date : undefined)) : undefined;
            const newTotalSpend = cust.totalSpend + itemsGrandTotal;
            const newTier = getCustomerTier(newTotalSpend).tier;

            // Stamp Card updates
            let updatedStamps = cust.loyaltyStamps ?? 0;
            let updatedCycles = cust.stampCardCyclesCompleted ?? 0;
            let updatedLifetimeStamps = cust.lifetimeStamps ?? updatedStamps;
            let updatedStampHistory = cust.stampHistory ? [...cust.stampHistory] : [];
            let updatedRewardAvail = cust.stampRewardAvailable || 'none';

            if (stampConfig.enabled !== false && (stampsEarnedThisSale !== 0 || stampMilestoneClaimed)) {
              updatedStamps = stampsBalanceAfterSale ?? updatedStamps;
              updatedCycles = stampCardCycle ?? updatedCycles;
              if (stampsEarnedThisSale > 0) {
                updatedLifetimeStamps += stampsEarnedThisSale;
              }

              let logReason: CustomerStampLog['reason'] = 'purchase';
              if (stampOptions?.stampsEarnedOverride !== undefined) {
                logReason = 'manual_override';
              } else if (stampOptions?.friendReferralBonus) {
                logReason = 'friend_referral';
              } else if (stampMilestoneClaimed) {
                logReason = 'milestone_reward';
              }

              const stampLog: CustomerStampLog = {
                id: `stamplog_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                date: new Date().toISOString(),
                stampsDelta: stampsEarnedThisSale,
                newBalance: updatedStamps,
                reason: logReason,
                saleId: transaction.id,
                invoiceNumber,
                notes:
                  stampOverrideReason ||
                  (stampOptions?.friendReferralBonus
                    ? 'Friend referral bonus (+1 stamp)'
                    : `Purchase of ₹${itemsGrandTotal}`),
                createdBy: currentUser?.fullName || currentUser?.username || 'Billing Staff',
              };

              updatedStampHistory = [stampLog, ...updatedStampHistory];

              if (updatedStamps >= (stampConfig.totalStamps || 10)) {
                updatedRewardAvail = 'shirt_top';
              } else if (updatedStamps >= 5) {
                updatedRewardAvail = 'small_gift';
              } else {
                updatedRewardAvail = 'none';
              }
            }

            const updatedCustomerObj: Customer = {
              ...cust,
              loyaltyPoints: netPoints,
              totalSpend: newTotalSpend,
              totalVisits: cust.totalVisits + 1,
              vipTier: newTier,
              isVip: newTier !== 'Regular',
              lastPurchaseDate: new Date().toISOString().split('T')[0],
              outstandingCredit: newOutstanding,
              oldestCreditDate: oldestDate,
              creditStatus: newOutstanding > 0 ? (cust.creditStatus || 'good') : 'good',
              loyaltyStamps: updatedStamps,
              stampCardCyclesCompleted: updatedCycles,
              lifetimeStamps: updatedLifetimeStamps,
              lastStampDate: stampsEarnedThisSale > 0 ? new Date().toISOString() : cust.lastStampDate,
              stampRewardAvailable: updatedRewardAvail,
              stampHistory: updatedStampHistory,
            };

            if (isSupabaseAutoSync) asyncSyncCustomer(updatedCustomerObj);
            return updatedCustomerObj;
          }
          return cust;
        })
      );
    }

    // 4. Update Credit Note if used
    if (appliedCreditNote && creditNoteDiscountAmount > 0) {
      setCreditNotes((prev) =>
        prev.map((cn) => {
          if (cn.id === appliedCreditNote.id) {
            const nextRemaining = Math.max(0, cn.remainingAmount - creditNoteDiscountAmount);
            return {
              ...cn,
              remainingAmount: nextRemaining,
              status: nextRemaining === 0 ? 'used' : 'active',
            };
          }
          return cn;
        })
      );
    }

    // 5. Automatically create Alteration Records if specified on items
    cart.forEach((item) => {
      if (item.alteration?.needed) {
        addAlteration({
          saleId: transaction.id,
          invoiceNumber,
          customerName: transaction.customerName,
          customerPhone: transaction.customerPhone,
          garmentName: item.product.name,
          size: item.product.size,
          color: item.product.color,
          alterationNotes: item.alteration.notes,
          tailorName: item.alteration.tailorName || '',
          promisedDate:
            item.alteration.promisedDate ||
            new Date(Date.now() + 86400000).toISOString().split('T')[0],
          status: 'In Progress',
        });
      }
    });

    // 6. Save sale transaction
    setSales((prev) => [transaction, ...prev]);

    // Background Supabase Sync if enabled
    if (isSupabaseAutoSync) {
      try {
        asyncSyncSale(transaction);
        cart.forEach((cartItem) => {
          const prod = products.find((p) => p.id === cartItem.product.id);
          if (prod) {
            asyncSyncProduct({
              ...prod,
              stock: Math.max(0, prod.stock - cartItem.quantity),
            });
          }
        });
        if (selectedCustomer) {
          const creditAmt = creditAmount || 0;
          const newOutstanding = Math.max(0, (selectedCustomer.outstandingCredit || 0) - settledKhataAmount) + creditAmt;
          asyncSyncCustomer({
            ...selectedCustomer,
            loyaltyPoints: Math.max(0, selectedCustomer.loyaltyPoints - redeemedPoints + pointsEarned),
            totalSpend: selectedCustomer.totalSpend + itemsGrandTotal,
            totalVisits: selectedCustomer.totalVisits + 1,
            lastPurchaseDate: new Date().toISOString().split('T')[0],
            outstandingCredit: newOutstanding,
            oldestCreditDate: selectedCustomer.oldestCreditDate || (creditAmt > 0 ? transaction.date : undefined),
            creditStatus: newOutstanding > 0 ? (selectedCustomer.creditStatus || 'good') : 'good',
          });
        }
      } catch (err) {
        console.warn('Background Supabase sync error on sale:', err);
      }
    }

    // 7. Open receipt
    setActiveReceipt(transaction);
    setIsReceiptModalOpen(true);

    // 8. Retain completed sale data until cashier explicitly starts next sale
    setLastCompletedSale(transaction);

    return transaction;
  };

  // Customer Khata Management
  const recordCreditPayment = (
    paymentData: Omit<CustomerCreditPayment, 'id' | 'receiptNumber'>
  ): CustomerCreditPayment => {
    const id = `cp_${Date.now()}`;
    const receiptNumber = `REC-KHATA-${Date.now().toString().slice(-6)}`;
    let remainingToAllocate = paymentData.amount;
    const allocations: CustomerCreditPaymentAllocation[] = [];

    // Find customer's unpaid / partially paid credit sales sorted oldest first (FIFO)
    const customerCreditSales = sales
      .filter(
        (s) =>
          s.customerId === paymentData.customerId &&
          ((s.creditAmount || 0) > 0 || s.paymentMode === 'Credit' || (s.splitBreakdown?.credit || 0) > 0) &&
          (s.creditRemainingBalance === undefined || s.creditRemainingBalance > 0)
      )
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Allocations map
    const updatedSaleMap = new Map<string, { balance: number; status: 'unpaid' | 'partially_paid' | 'paid' }>();

    for (const sale of customerCreditSales) {
      if (remainingToAllocate <= 0) break;
      const currentBalance = sale.creditRemainingBalance !== undefined ? sale.creditRemainingBalance : (sale.creditAmount || sale.grandTotal);
      if (currentBalance <= 0) continue;

      const allocated = Math.min(remainingToAllocate, currentBalance);
      const newBalance = Math.max(0, currentBalance - allocated);
      const newStatus: 'unpaid' | 'partially_paid' | 'paid' = newBalance === 0 ? 'paid' : 'partially_paid';

      allocations.push({
        saleId: sale.id,
        invoiceNumber: sale.invoiceNumber,
        amountAllocated: allocated,
        remainingOnInvoice: newBalance,
      });

      updatedSaleMap.set(sale.id, { balance: newBalance, status: newStatus });
      remainingToAllocate -= allocated;
    }

    // Update sales state
    if (updatedSaleMap.size > 0) {
      setSales((prev) =>
        prev.map((s) => {
          const update = updatedSaleMap.get(s.id);
          if (update) {
            const updatedSale: SaleTransaction = {
              ...s,
              creditRemainingBalance: update.balance,
              creditStatus: update.status,
              creditSettledDate: update.status === 'paid' ? (paymentData.date || new Date().toISOString()) : s.creditSettledDate,
            };
            if (isSupabaseAutoSync) {
              try { asyncSyncSale(updatedSale); } catch {}
            }
            return updatedSale;
          }
          return s;
        })
      );
    }

    const currentCustomer = customers.find((c) => c.id === paymentData.customerId);
    const prevBalance = currentCustomer?.outstandingCredit || 0;
    const newBalance = Math.max(0, prevBalance - paymentData.amount);

    // Update customer balance & oldest credit date
    setCustomers((prev) =>
      prev.map((cust) => {
        if (cust.id === paymentData.customerId) {
          // Find remaining oldest unpaid sale
          const remainingUnpaidSales = sales
            .filter(
              (s) =>
                s.customerId === cust.id &&
                s.id !== undefined &&
                ((updatedSaleMap.has(s.id) ? updatedSaleMap.get(s.id)!.balance : (s.creditRemainingBalance ?? s.creditAmount ?? 0)) > 0)
            )
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

          const newOldestDate = remainingUnpaidSales.length > 0 ? remainingUnpaidSales[0].date : undefined;
          let newStatus: 'good' | 'overdue' | 'blocked' = 'good';
          if (newBalance > 0 && newOldestDate) {
            const daysOld = Math.floor((Date.now() - new Date(newOldestDate).getTime()) / (1000 * 60 * 60 * 24));
            if (daysOld > 30) newStatus = 'overdue';
          }

          const updatedCust: Customer = {
            ...cust,
            outstandingCredit: newBalance,
            oldestCreditDate: newOldestDate,
            creditStatus: newStatus,
          };
          if (isSupabaseAutoSync) {
            try { asyncSyncCustomer(updatedCust); } catch {}
          }
          return updatedCust;
        }
        return cust;
      })
    );

    const newPayment: CustomerCreditPayment = {
      ...paymentData,
      id,
      receiptNumber,
      allocations: paymentData.allocations && paymentData.allocations.length > 0 ? paymentData.allocations : allocations,
      customerPreviousBalance: paymentData.customerPreviousBalance !== undefined ? paymentData.customerPreviousBalance : prevBalance,
      customerNewBalance: paymentData.customerNewBalance !== undefined ? paymentData.customerNewBalance : newBalance,
      date: paymentData.date || new Date().toISOString(),
    };

    setCreditPayments((prev) => [newPayment, ...prev]);
    if (isSupabaseAutoSync) {
      try {
        asyncSyncSetting('customer_credit_payments', [newPayment, ...creditPayments]);
      } catch {}
    }
    return newPayment;
  };

  const getCustomerKhata = (customerId: string) => {
    const cust = customers.find((c) => c.id === customerId);
    const creditSales = sales.filter(
      (s) =>
        s.customerId === customerId &&
        ((s.creditAmount || 0) > 0 || s.paymentMode === 'Credit' || (s.splitBreakdown?.credit || 0) > 0)
    );

    const payments = creditPayments.filter((cp) => cp.customerId === customerId);

    // Build unified chronological ledger
    const rawEntries: {
      id: string;
      date: string;
      type: 'DEBIT' | 'CREDIT';
      description: string;
      referenceNumber: string;
      amount: number;
      saleId?: string;
      paymentId?: string;
      dueDate?: string;
      paymentMode?: string;
      rawTransaction?: SaleTransaction | CustomerCreditPayment;
    }[] = [];

    creditSales.forEach((s) => {
      rawEntries.push({
        id: `led_sale_${s.id}`,
        date: s.date,
        type: 'DEBIT',
        description: `Credit Purchase (Bill #${s.invoiceNumber})`,
        amount: s.creditAmount !== undefined ? s.creditAmount : s.grandTotal,
        referenceNumber: s.invoiceNumber,
        saleId: s.id,
        dueDate: s.creditDueDate,
        paymentMode: s.paymentMode,
        rawTransaction: s,
      });
    });

    payments.forEach((cp) => {
      rawEntries.push({
        id: `led_pay_${cp.id}`,
        date: cp.date,
        type: 'CREDIT',
        description: `Payment Received (${cp.paymentMode}${cp.notes ? ' - ' + cp.notes : ''})`,
        amount: cp.amount,
        referenceNumber: cp.receiptNumber,
        paymentId: cp.id,
        paymentMode: cp.paymentMode,
        rawTransaction: cp,
      });
    });

    // Sort ascending by date to calculate running balance
    rawEntries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let currentBal = 0;
    const now = Date.now();
    const ledger: KhataLedgerEntry[] = rawEntries.map((e) => {
      if (e.type === 'DEBIT') {
        currentBal += e.amount;
      } else {
        currentBal = Math.max(0, currentBal - e.amount);
      }
      const daysElapsed = Math.max(0, Math.floor((now - new Date(e.date).getTime()) / (1000 * 60 * 60 * 24)));
      const isOverdue = e.type === 'DEBIT' && e.dueDate ? new Date(e.dueDate).getTime() < now : (e.type === 'DEBIT' && daysElapsed > 15);
      return {
        id: e.id,
        type: e.type,
        date: e.date,
        referenceNumber: e.referenceNumber,
        description: e.description,
        amount: e.amount,
        runningBalance: currentBal,
        daysElapsed,
        dueDate: e.dueDate,
        isOverdue,
        paymentMode: e.paymentMode,
        rawTransaction: e.rawTransaction,
      };
    });

    // Aging buckets
    const agingBuckets = {
      '0-15': 0,
      '16-30': 0,
      '31-60': 0,
      '60+': 0,
    };

    let maxDays = 0;

    creditSales.forEach((s) => {
      const bal = s.creditRemainingBalance !== undefined ? s.creditRemainingBalance : (s.creditAmount || s.grandTotal);
      if (bal > 0) {
        const days = Math.max(0, Math.floor((now - new Date(s.date).getTime()) / (1000 * 60 * 60 * 24)));
        if (days > maxDays) maxDays = days;

        if (days <= 15) agingBuckets['0-15'] += bal;
        else if (days <= 30) agingBuckets['16-30'] += bal;
        else if (days <= 60) agingBuckets['31-60'] += bal;
        else agingBuckets['60+'] += bal;
      }
    });

    const totalOutstanding = cust?.outstandingCredit ?? Math.max(0, currentBal);

    return {
      creditSales,
      payments,
      ledger,
      totalOutstanding,
      agingBuckets,
      oldestCreditDays: maxDays,
    };
  };

  const getKhataSummaryStats = (): KhataSummaryStats => {
    let totalOutstanding = 0;
    let overdueAmount = 0;
    let customerCount = 0;
    const now = Date.now();
    const currentMonthStr = new Date().toISOString().slice(0, 7); // 'YYYY-MM'

    customers.forEach((c) => {
      const bal = c.outstandingCredit || 0;
      if (bal > 0) {
        totalOutstanding += bal;
        customerCount += 1;
      }
    });

    const agingBuckets: KhataSummaryStats['agingBuckets'] = {
      '0-15': { amount: 0, count: 0 },
      '16-30': { amount: 0, count: 0 },
      '31-60': { amount: 0, count: 0 },
      '60+': { amount: 0, count: 0 },
    };

    // Inspect each unpaid credit sale
    sales.forEach((s) => {
      const bal = s.creditRemainingBalance !== undefined ? s.creditRemainingBalance : (s.creditAmount || (s.paymentMode === 'Credit' ? s.grandTotal : 0));
      if (bal > 0) {
        const days = Math.max(0, Math.floor((now - new Date(s.date).getTime()) / (1000 * 60 * 60 * 24)));
        if (days > 15 || (s.creditDueDate && new Date(s.creditDueDate).getTime() < now)) {
          overdueAmount += bal;
        }

        if (days <= 15) {
          agingBuckets['0-15'].amount += bal;
          agingBuckets['0-15'].count += 1;
        } else if (days <= 30) {
          agingBuckets['16-30'].amount += bal;
          agingBuckets['16-30'].count += 1;
        } else if (days <= 60) {
          agingBuckets['31-60'].amount += bal;
          agingBuckets['31-60'].count += 1;
        } else {
          agingBuckets['60+'].amount += bal;
          agingBuckets['60+'].count += 1;
        }
      }
    });

    const recoveredThisMonth = creditPayments
      .filter((cp) => (cp.date || '').startsWith(currentMonthStr))
      .reduce((sum, cp) => sum + cp.amount, 0);

    return {
      totalOutstanding,
      overdueAmount,
      customerCount,
      recoveredThisMonth,
      agingBuckets,
    };
  };

  const issueGiftVoucher = (
    voucherData: Omit<GiftVoucher, 'id' | 'currentBalance' | 'createdAt' | 'isActive'>
  ): GiftVoucher => {
    const id = `gift_${Date.now()}`;
    const newVoucher: GiftVoucher = {
      ...voucherData,
      id,
      currentBalance: voucherData.initialAmount,
      isActive: true,
      createdAt: new Date().toISOString().split('T')[0],
      redemptionHistory: [],
    };
    setGiftVouchers((prev) => [newVoucher, ...prev]);
    asyncSyncGiftVoucher(newVoucher);
    return newVoucher;
  };

  const lookupGiftVoucher = (codeOrBarcode: string): GiftVoucher | null => {
    if (!codeOrBarcode) return null;
    const clean = codeOrBarcode.trim().toLowerCase();
    const found = giftVouchers.find(
      (v) => v.code.toLowerCase() === clean || v.barcode.toLowerCase() === clean
    );
    return found || null;
  };

  const redeemGiftVoucher = (
    codeOrBarcode: string,
    amount: number,
    details?: { saleId?: string; invoiceNumber?: string; cashierName?: string }
  ): { success: boolean; redeemedAmount: number; remainingBalance: number; error?: string } => {
    const voucher = lookupGiftVoucher(codeOrBarcode);
    if (!voucher) {
      return { success: false, redeemedAmount: 0, remainingBalance: 0, error: 'Gift voucher not found.' };
    }
    if (!voucher.isActive) {
      return { success: false, redeemedAmount: 0, remainingBalance: voucher.currentBalance, error: 'Gift voucher is deactivated.' };
    }
    const today = new Date().toISOString().split('T')[0];
    if (voucher.expiryDate && voucher.expiryDate < today) {
      return { success: false, redeemedAmount: 0, remainingBalance: voucher.currentBalance, error: `Gift voucher expired on ${voucher.expiryDate}.` };
    }
    if (voucher.currentBalance <= 0) {
      return { success: false, redeemedAmount: 0, remainingBalance: 0, error: 'Gift voucher balance is ₹0.00.' };
    }

    const toDeduct = Math.min(amount, voucher.currentBalance);
    const newBal = voucher.currentBalance - toDeduct;

    const record: GiftVoucherRedemption = {
      id: `red_${Date.now()}`,
      date: today,
      amountDeducted: toDeduct,
      remainingBalance: newBal,
      saleId: details?.saleId,
      invoiceNumber: details?.invoiceNumber,
      cashierName: details?.cashierName || currentUser?.fullName || currentUser?.username || 'Cashier',
    };

    const updatedVoucher = {
      ...voucher,
      currentBalance: newBal,
      isActive: newBal > 0,
      redemptionHistory: [record, ...(voucher.redemptionHistory || [])],
    };

    setGiftVouchers((prev) =>
      prev.map((v) => (v.id === voucher.id ? updatedVoucher : v))
    );
    asyncSyncGiftVoucher(updatedVoucher);

    return { success: true, redeemedAmount: toDeduct, remainingBalance: newBal };
  };

  const resetToSampleData = () => {
    setCompanies(INITIAL_COMPANIES);
    setActiveCompanyId('comp_billed');
    setProducts(INITIAL_PRODUCTS);
    setVendors(INITIAL_VENDORS);
    setPurchases(INITIAL_PURCHASES);
    setVendorPayments(INITIAL_PAYMENTS);
    setSales(INITIAL_SALES);
    setCustomers(INITIAL_CUSTOMERS);
    setLoyaltyConfig(DEFAULT_LOYALTY_CONFIG);
    setAlterations(INITIAL_ALTERATIONS);
    setCreditNotes(INITIAL_CREDIT_NOTES);
    setCreditPayments(INITIAL_CREDIT_PAYMENTS);
    setDayRegister(INITIAL_REGISTER);
    setSoundEnabled(true);
    setUsers(DEFAULT_USERS);
    setCurrentUser(DEFAULT_USERS[0]);
    setIsLocked(false);
    setLockReason(undefined);
    setGlobalLowStockThresholdState(5);
    setAutoLockMinutesState(5);
    clearCart();
    setActiveReceipt(null);
    setIsReceiptModalOpen(false);

    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  };

  const handleSetActiveCompanyId = (id: string) => {
    setActiveCompanyId(id);
    if (isSupabaseAutoSync) asyncSyncSetting('activeCompanyId', id);
  };

  const handleSetSoundEnabled = (val: boolean) => {
    setSoundEnabled(val);
    if (isSupabaseAutoSync) asyncSyncSetting('soundEnabled', val);
  };

  const handleUpdateLoyaltyConfig = (config: LoyaltyConfig) => {
    setLoyaltyConfig(config);
    if (isSupabaseAutoSync) asyncSyncSetting('loyalty_config', config);
  };

  return (
    <AppContext.Provider
      value={{
        companies,
        activeCompanyId,
        activeCompany,
        setActiveCompanyId: handleSetActiveCompanyId,
        updateCompany,
        addCompany,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        bulkDeleteProducts,
        adjustStock,
        bulkUpdateProducts,
        bulkImportProducts,
        addMatrixProducts,
        stockAudits,
        saveStockAudit,
        applyStockAuditReconciliation,
        promotions,
        addPromotion,
        updatePromotion,
        deletePromotion,
        togglePromotion,
        calculatePromotionsDiscount,
        vendors,
        purchases,
        vendorPayments,
        addVendor,
        updateVendor,
        recordPurchaseOrder,
        recordVendorPayment,
        customers,
        addCustomer,
        updateCustomer,
        adjustLoyaltyPoints,
        updateCustomerStamps,
        cart,
        selectedCustomerId,
        selectedCustomer,
        setSelectedCustomerId,
        addToCart,
        removeFromCart,
        updateCartItemQty,
        updateCartItemPrice,
        updateCartItemDiscount,
        updateCartItemAlteration,
        clearCart,
        redeemedPoints,
        setRedeemedPoints,
        appliedCoupon,
        applyCouponCode,
        removeCoupon,
        appliedCreditNote,
        applyCreditNoteCode,
        removeCreditNote,
        selectedAssociate,
        setSelectedAssociate,
        salesAssociates: SALES_ASSOCIATES,
        soundEnabled,
        setSoundEnabled: handleSetSoundEnabled,
        checkoutSale,
        sales,
        activeReceipt,
        setActiveReceipt,
        isReceiptModalOpen,
        setIsReceiptModalOpen,
        lastCompletedSale,
        setLastCompletedSale,
        startNextSale,
        updateSale,
        deleteSale,
        alterations,
        addAlteration,
        updateAlterationStatus,
        markAlterationNotified,
        creditNotes,
        issueCreditNote,
        dayRegister,
        updateOpeningCash,
        addPettyExpense,
        addCashDrop,
        closeDayRegister,
        // Parked Carts (Multi-Ticket Hold & Recall)
        parkedCarts,
        parkCurrentCart,
        recallParkedCart,
        deleteParkedCart,
        clearAllParkedCarts,
        loyaltyConfig,
        updateLoyaltyConfig: handleUpdateLoyaltyConfig,
        // Authentication & RBAC
        users,
        currentUser,
        isLocked,
        lockReason,
        login,
        logout,
        lockScreen,
        unlockScreen,
        switchUser,
        hasPermission,
        hasModuleAction,
        // User & Permission Management (Settings)
        addUser,
        updateUser,
        deleteUser,
        updateUserPassword,
        updateUserRole,
        updateUserPermissions,
        // Security & Global Thresholds
        autoLockMinutes,
        setAutoLockMinutes,
        globalLowStockThreshold,
        setGlobalLowStockThreshold,
        codePrintType,
        setCodePrintType,
        qrPrintSize,
        setQrPrintSize,
        autoSendWhatsAppOnPrint,
        setAutoSendWhatsAppOnPrint,
        thermalPrintMethod,
        setThermalPrintMethod,
        thermalPaperColumns,
        setThermalPaperColumns,
        // UPI & Digital Payments
        storeUpiId,
        setStoreUpiId,
        storeUpiName,
        setStoreUpiName,
        // Digital Gift Cards & Store Credit Vouchers
        giftVouchers,
        issueGiftVoucher,
        lookupGiftVoucher,
        redeemGiftVoucher,
        // Supabase Cloud Database & Sync
        supabaseConfig,
        saveSupabaseCreds,
        clearSupabaseCreds,
        pushToSupabase,
        pullFromSupabase,
        testSupabase,
        lastSupabaseSync,
        isSupabaseAutoSync,
        setIsSupabaseAutoSync,
        // Cloud Multi-Terminal Auth & Cross-Device Sync
        isOnboardingOpen,
        setIsOnboardingOpen,
        markOnboardingCompleted,
        cloudUser,
        isCloudLoading,
        cloudAuthModalOpen,
        setCloudAuthModalOpen,
        signInWithGoogleCloud,
        signInWithEmailCloud,
        signUpWithEmailCloud,
        signOutCloudUser,
        migrateLocalDataToCloud,
        cloudSyncState,
        // Phase 4: Multi-Branch Stock Transfers (STO)
        storeBranches,
        stockTransfers,
        createStockTransfer,
        updateStockTransferStatus,
        receiveStockTransfer,
        // Phase 4: Sales Associate Commission Engine
        associateCommissions,
        updateAssociateCommission,
        calculateAssociateCommissions,
        // Phase 4: RFM WhatsApp Campaigns
        campaignTemplates,
        saveCampaignTemplate,
        // Phase 4: Digital E-Receipt & Google Reviews
        storeGoogleReviewUrl,
        setStoreGoogleReviewUrl,
        googleReviewPromptText,
        setGoogleReviewPromptText,
        enableReceiptReviewQr,
        setEnableReceiptReviewQr,
        enableEReceiptQr,
        setEnableEReceiptQr,
        // Customer Khata (Credit) & Recovery System
        creditPayments,
        recordCreditPayment,
        getCustomerKhata,
        getKhataSummaryStats,
        resetToSampleData,
      }}
    >
      {children}
    </AppContext.Provider>
  );


};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
