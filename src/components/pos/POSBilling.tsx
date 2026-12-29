import React, { useState, useMemo, useRef, useEffect } from 'react';
import { useApp, getNextInvoiceSequenceNumber } from '../../context/AppContext';
import { Product, ClothingCategory, AlterationDetails, PaymentMode, CustomerDisplayItem } from '../../types';
import { broadcastCustomerDisplay, openCustomerDisplayWindow } from '../../utils/customerDisplaySync';
import { buildUpiPaymentUri } from '../../utils/upi';
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  UserPlus,
  Check,
  CreditCard,
  Banknote,
  Globe,
  QrCode,
  Sparkles,
  Printer,
  Building2,
  AlertCircle,
  Tag,
  X,
  UserCheck,
  Scissors,
  Ticket,
  ShieldCheck,
  Keyboard,
  Camera,
  Crown,
  History,
  Users,
  Link2,
  Heart,
  CheckCircle2,
  PlusCircle,
  Pause,
  Layers,
  Bookmark,
  Clock,
  Wallet,
  ArrowDown,
  LayoutGrid,
  List,
  BookOpen,
  Calendar,
  RotateCcw,
  Receipt,
  FileSignature,
  PenTool,
  Tv,
  Ruler,
  Gift,
  Award,
  Star,
} from 'lucide-react';
import { LoyaltyStampCard } from '../loyalty/LoyaltyStampCard';
import { CameraBarcodeScannerModal } from '../common/CameraBarcodeScannerModal';
import { CustomerPurchasesModal } from '../crm/CustomerPurchasesModal';
import { CustomerProfileModal } from '../crm/CustomerProfileModal';
import { CustomerMeasurementModal } from '../crm/CustomerMeasurementModal';
import { GiftVouchersModal } from './GiftVouchersModal';
import { ManagerPinOverrideModal } from '../common/ManagerPinOverrideModal';
import { computeCustomerSpendMetrics } from '../../utils/crmUtils';
import { getCustomerTier } from '../../types';
import { UpiPaymentQr } from '../common/UpiPaymentQr';
import { DigitalReceiptModal } from './DigitalReceiptModal';
import { StoreCreditNotesModal } from './StoreCreditNotesModal';
import { SignaturePadModal } from '../common/SignaturePadModal';
import { CustomItemModal, CustomItemPayload } from './CustomItemModal';
import { INITIAL_COUPONS, DEFAULT_STAMP_CARD_CONFIG } from '../../data/seedData';

export const POSBilling: React.FC = () => {
  const {
    products,
    addProduct,
    companies,
    activeCompanyId,
    activeCompany,
    setActiveCompanyId,
    cart,
    addToCart,
    removeFromCart,
    updateCartItemQty,
    updateCartItemPrice,
    updateCartItemDiscount,
    updateCartItemAlteration,
    clearCart,
    customers,
    selectedCustomerId,
    selectedCustomer,
    setSelectedCustomerId,
    addCustomer,
    updateCustomer,
    redeemedPoints,
    setRedeemedPoints,
    loyaltyConfig,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    appliedCreditNote,
    applyCreditNoteCode,
    removeCreditNote,
    creditNotes,
    checkoutSale,
    sales,
    storeUpiId,
    storeUpiName,
    lastCompletedSale,
    startNextSale,
    activeReceipt,
    setActiveReceipt,
    setIsReceiptModalOpen,
    parkedCarts,
    parkCurrentCart,
    recallParkedCart,
    deleteParkedCart,
    clearAllParkedCarts,
    promotions,
    calculatePromotionsDiscount,
    storeGoogleReviewUrl,
    giftVouchers,
    lookupGiftVoucher,
    redeemGiftVoucher,
    currentUser,
    recordCreditPayment,
    hasModuleAction,
  } = useApp();

  const nextAutoInvoiceNumber = useMemo(() => {
    return `${activeCompany.invoicePrefix}${getNextInvoiceSequenceNumber(activeCompany, sales)}`;
  }, [activeCompany, sales]);

  const canAddPos = hasModuleAction('pos', 'add');
  const canDeletePos = hasModuleAction('pos', 'delete');

  // Khata (Credit) Settlement on Current Bill
  const [includePreviousKhata, setIncludePreviousKhata] = useState<boolean>(false);
  const [isKhataDetailsOpen, setIsKhataDetailsOpen] = useState<boolean>(false);

  // Operator Khata Payment & Balance Verification Modal
  const [isKhataConfirmModalOpen, setIsKhataConfirmModalOpen] = useState<boolean>(false);
  const [khataConfirmMode, setKhataConfirmMode] = useState<'full' | 'items_only' | 'custom'>('full');
  const [customKhataPaymentAmount, setCustomKhataPaymentAmount] = useState<string>('');
  const [operatorConfirmedCheckbox, setOperatorConfirmedCheckbox] = useState<boolean>(true);

  const [appliedGiftCode, setAppliedGiftCode] = useState<string | null>(null);
  const [isGiftVoucherModalOpen, setIsGiftVoucherModalOpen] = useState(false);
  const [giftCardInput, setGiftCardInput] = useState('');

  const [isDigitalReceiptModalOpen, setIsDigitalReceiptModalOpen] = useState(false);
  const [isCustomerHistoryOpen, setIsCustomerHistoryOpen] = useState(false);
  const [isFamilySizingModalOpen, setIsFamilySizingModalOpen] = useState(false);
  const [isPosProfileModalOpen, setIsPosProfileModalOpen] = useState(false);
  const [isPosMeasurementModalOpen, setIsPosMeasurementModalOpen] = useState(false);
  const [isParkModalOpen, setIsParkModalOpen] = useState(false);
  const [isHoldCartPromptOpen, setIsHoldCartPromptOpen] = useState(false);
  const [parkTicketLabel, setParkTicketLabel] = useState('');
  const [ticketToRecall, setTicketToRecall] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [isCustomerSearchOpen, setIsCustomerSearchOpen] = useState(false);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Cash');
  const [cashTendered, setCashTendered] = useState<string>('');
  const [splitCash, setSplitCash] = useState<string>('');
  const [splitUpi, setSplitUpi] = useState<string>('');
  const [splitCard, setSplitCard] = useState<string>('');
  const [splitCredit, setSplitCredit] = useState<string>('');
  const [creditDaysOption, setCreditDaysOption] = useState<'7' | '15' | '30' | 'custom'>('15');
  const [customDueDate, setCustomDueDate] = useState<string>(() => {
    const d = new Date(Date.now() + 15 * 86400000);
    return d.toISOString().split('T')[0];
  });
  const [creditNotesInput, setCreditNotesInput] = useState<string>('');
  const [saleNotes, setSaleNotes] = useState('');
  const [capturedSignature, setCapturedSignature] = useState<string | null>(null);
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [pendingCheckoutAfterSign, setPendingCheckoutAfterSign] = useState(false);
  const [isNewCustomerModalOpen, setIsNewCustomerModalOpen] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [scanFeedback, setScanFeedback] = useState<string | null>(null);
  const [showQrOnCustomerScreen, setShowQrOnCustomerScreen] = useState(false);
  const [isPosQrModalOpen, setIsPosQrModalOpen] = useState(false);
  const [customerDisplayNotice, setCustomerDisplayNotice] = useState<string | null>(null);
  const [customInvoiceNumber, setCustomInvoiceNumber] = useState<string>('');
  const [isEditingInvoiceNo, setIsEditingInvoiceNo] = useState<boolean>(false);
  const [isPromoApplied, setIsPromoApplied] = useState<boolean>(false);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState<boolean>(false);
  const [posReturnItems, setPosReturnItems] = useState<
    Array<{
      key: string;
      saleId: string;
      invoiceNumber: string;
      itemName: string;
      size: string;
      productId?: string;
      maxQty: number;
      returnQty: number;
      unitReturnValue: number;
    }>
  >([]);
  const [returnModalSelection, setReturnModalSelection] = useState<Record<string, number>>({});

  const customerPast3Bills = useMemo(() => {
    if (!selectedCustomer) return [];
    const cleanPhone = (selectedCustomer.phone || '').replace(/\D/g, '').slice(-10);
    return sales
      .filter((s) => {
        if (s.customerId === selectedCustomer.id) return true;
        if (cleanPhone.length === 10) {
          const sPhone = (s.customerPhone || '').replace(/\D/g, '').slice(-10);
          return sPhone === cleanPhone;
        }
        return false;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3);
  }, [sales, selectedCustomer]);

  useEffect(() => {
    if (cart.length === 0 && isPromoApplied) {
      setIsPromoApplied(false);
    }
  }, [cart.length, isPromoApplied]);

  const flashCustomerDisplayNotice = (msg: string) => {
    setCustomerDisplayNotice(msg);
    setTimeout(() => setCustomerDisplayNotice(null), 3500);
  };

  // Anti-Theft RBAC Manager PIN Override Guard
  const [managerOverrideConfig, setManagerOverrideConfig] = useState<{
    isOpen: boolean;
    title: string;
    actionDescription: string;
    onSuccess: (authorizedBy: string) => void;
  }>({
    isOpen: false,
    title: '',
    actionDescription: '',
    onSuccess: () => {},
  });

  // Cart display mode ('tiles' by default for mobile/tablet screens, 'table' for desktop)
  const [cartDisplayMode, setCartDisplayMode] = useState<'tiles' | 'table'>(() => {
    try {
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        return 'table';
      }
    } catch {}
    return 'tiles';
  });

  // Automatically switch to tile view when screen is resized across tablet/mobile boundary (< 1024px)
  useEffect(() => {
    let lastWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const handleResize = () => {
      if (typeof window === 'undefined') return;
      const currentWidth = window.innerWidth;
      // When crossing from desktop into mobile/tablet (< 1024px)
      if (lastWidth >= 1024 && currentWidth < 1024) {
        setCartDisplayMode('tiles');
      } else if (lastWidth < 1024 && currentWidth >= 1024) {
        setCartDisplayMode('table');
      }
      lastWidth = currentWidth;
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Rate GST Tax Mode override (null = inherit from activeCompany.taxInclusive)
  const [taxInclusiveOverride, setTaxInclusiveOverride] = useState<boolean | null>(null);
  const isTaxInclusive = taxInclusiveOverride !== null ? taxInclusiveOverride : (activeCompany.taxInclusive !== false);

  useEffect(() => {
    setTaxInclusiveOverride(null);
  }, [activeCompanyId]);

  // Reset captured signature & stamp card inputs if customer changes
  const [friendReferralBonus, setFriendReferralBonus] = useState(false);
  const [isStampOverrideActive, setIsStampOverrideActive] = useState(false);
  const [stampsOverrideVal, setStampsOverrideVal] = useState<number>(1);
  const [stampOverrideReason, setStampOverrideReason] = useState('');
  const [milestoneClaimed, setMilestoneClaimed] = useState(false);
  const [isStampModalOpen, setIsStampModalOpen] = useState(false);

  useEffect(() => {
    setCapturedSignature(null);
    setPendingCheckoutAfterSign(false);
    setFriendReferralBonus(false);
    setIsStampOverrideActive(false);
    setStampsOverrideVal(1);
    setStampOverrideReason('');
    setMilestoneClaimed(false);
    setIncludePreviousKhata(false);
    setIsKhataDetailsOpen(false);
  }, [selectedCustomerId]);

  // Coupon & Credit Note inputs
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [creditNoteInput, setCreditNoteInput] = useState('');
  const [creditNoteError, setCreditNoteError] = useState<string | null>(null);
  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const [isCreditNoteModalOpen, setIsCreditNoteModalOpen] = useState(false);

  // Alteration Modal on cart item
  const [alterationModalItem, setAlterationModalItem] = useState<{
    productId: string;
    productName: string;
    size: string;
    color: string;
    details: AlterationDetails;
  } | null>(null);

  const [isCameraScannerOpen, setIsCameraScannerOpen] = useState(false);
  const [isCustomItemModalOpen, setIsCustomItemModalOpen] = useState(false);
  const [customItemInitialName, setCustomItemInitialName] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Quick Custom Item Handler (Instant billing with item name & sale price)
  const handleAddCustomItem = (payload: CustomItemPayload) => {
    let targetProduct: Product;
    const itemIsInclusive = activeCompany.taxInclusive !== false;
    const preTaxPrice = itemIsInclusive ? payload.salePrice / 1.05 : payload.salePrice;
    const defaultCustomTaxRate = activeCompany.type === 'billed' ? (preTaxPrice > 2500 ? 18 : 5) : 0;

    if (payload.saveToCatalog) {
      targetProduct = addProduct({
        name: payload.name,
        sellingPrice: payload.salePrice,
        costPrice: 0,
        sku: `CUST-${Date.now().toString().slice(-4)}`,
        barcode: `CUST-${Date.now().toString().slice(-6)}`,
        category: payload.category,
        subCategory: 'Custom Item',
        size: payload.size,
        color: 'Standard',
        season: 'All-Season',
        stock: 5,
        minStockAlert: 0,
        taxRate: defaultCustomTaxRate,
        taxInclusive: itemIsInclusive,
      });
    } else {
      targetProduct = {
        id: `custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        name: payload.name,
        sellingPrice: payload.salePrice,
        costPrice: 0,
        sku: `CUST-${Date.now().toString().slice(-4)}`,
        barcode: `CUST-${Date.now().toString().slice(-6)}`,
        category: payload.category,
        subCategory: 'Custom Item',
        size: payload.size,
        color: 'Standard',
        season: 'All-Season',
        stock: 5,
        minStockAlert: 0,
        taxRate: defaultCustomTaxRate,
        taxInclusive: itemIsInclusive,
      };
    }

    safeAddToCart(targetProduct, payload.quantity);
    setScanFeedback(`Added Custom: ${payload.name} (₹${payload.salePrice.toFixed(0)})`);
    setSearchQuery('');
  };

  // Keyboard Shortcuts (F2 / Slash for Search, F4 for Payment mode, F7 for Custom Item, Ctrl+Enter for Checkout)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid firing when typing inside an input/textarea (except function keys)
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

      if (e.key === 'F2' || (!isInput && e.key === '/')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'F4') {
        e.preventDefault();
        setPaymentMode((prev) => {
          if (prev === 'Cash') return 'UPI';
          if (prev === 'UPI') return 'Card';
          if (prev === 'Card') return 'Online';
          if (prev === 'Online') return 'Credit';
          if (prev === 'Credit') return 'Split';
          return 'Cash';
        });
      } else if (e.key === 'F6') {
        e.preventDefault();
        if (cart.length > 0) {
          setIsHoldCartPromptOpen(true);
        } else {
          setIsParkModalOpen(true);
        }
      } else if (e.key === 'F7') {
        e.preventDefault();
        setCustomItemInitialName('');
        setIsCustomItemModalOpen(true);
      } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (cart.length > 0) {
          handleCheckout();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cart]);

  // Clear scan feedback after timeout
  useEffect(() => {
    if (scanFeedback) {
      const timer = setTimeout(() => setScanFeedback(null), 2500);
      return () => clearTimeout(timer);
    }
  }, [scanFeedback]);

  // Search results for autocomplete dropdown
  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.barcode.includes(q) ||
          p.color.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [products, searchQuery]);

  // If a completed sale is being shown, adding a new item automatically resets for next sale
  const safeAddToCart = (product: Product, qty: number = 1) => {
    if (lastCompletedSale) {
      startNextSale();
    }
    addToCart(product, qty);
  };

  // Barcode / SKU quick-scan detector & Enter key handler
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      const exactMatch = products.find(
        (p) => p.barcode.toLowerCase() === q || p.sku.toLowerCase() === q
      );

      if (exactMatch) {
        safeAddToCart(exactMatch, 1);
        setScanFeedback(`Added: ${exactMatch.name} (${exactMatch.size})`);
        setSearchQuery('');
        return;
      }

      if (searchResults.length > 0) {
        safeAddToCart(searchResults[0], 1);
        setScanFeedback(`Added: ${searchResults[0].name} (${searchResults[0].size})`);
        setSearchQuery('');
        return;
      }

      // No catalog garment found -> open Custom Item modal with this query prefilled
      setCustomItemInitialName(searchQuery.trim());
      setIsCustomItemModalOpen(true);
      setIsSearchFocused(false);
    }
  };

  const handleSelectSearchResult = (product: Product) => {
    safeAddToCart(product, 1);
    setScanFeedback(`Added: ${product.name} (${product.size})`);
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const sampleBarcodes = useMemo(() => {
    return products.slice(0, 6).map((p) => ({
      label: `${p.name} (${p.size})`,
      code: p.barcode,
      type: 'EAN-13',
    }));
  }, [products]);

  // Parked Cart Handlers
  const handleHoldCart = (customLabel?: string) => {
    if (cart.length === 0) return;
    try {
      const ticket = parkCurrentCart(customLabel);
      setScanFeedback(`Bill held: ${ticket.label}`);
      setIsHoldCartPromptOpen(false);
      setParkTicketLabel('');
    } catch (err: any) {
      alert(err.message || 'Could not hold bill');
    }
  };

  const handleRecallTicket = (ticketId: string) => {
    const target = parkedCarts.find((p) => p.id === ticketId);
    if (!target) return;

    if (cart.length > 0) {
      setTicketToRecall(target);
      return;
    }

    recallParkedCart(ticketId);
    setIsParkModalOpen(false);
    setScanFeedback(`Resumed: ${target.label}`);
  };

  const confirmRecallWithHold = () => {
    if (!ticketToRecall) return;
    try {
      parkCurrentCart();
      recallParkedCart(ticketToRecall.id);
      setIsParkModalOpen(false);
      setTicketToRecall(null);
      setScanFeedback(`Current bill held & resumed ${ticketToRecall.label}`);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const confirmRecallWithDiscard = () => {
    if (!ticketToRecall) return;
    clearCart();
    recallParkedCart(ticketToRecall.id);
    setIsParkModalOpen(false);
    setTicketToRecall(null);
    setScanFeedback(`Resumed: ${ticketToRecall.label}`);
  };

  const handleClearCartWithGuard = () => {
    const isCashier = currentUser?.role === 'sales_cashier';
    if (isCashier && cart.length >= 2) {
      const approxTotal = cart.reduce((sum, i) => sum + i.product.sellingPrice * i.quantity, 0);
      setManagerOverrideConfig({
        isOpen: true,
        title: 'Manager Approval: Void Active Bill',
        actionDescription: `Clear active cart containing ${cart.length} items (Total: ₹${approxTotal.toFixed(2)})`,
        onSuccess: (authorizedBy) => {
          clearCart();
          setScanFeedback(`Cart voided with authorization by ${authorizedBy}`);
        },
      });
      return;
    }
    clearCart();
  };

  const handleUpdateDiscountWithGuard = (productId: string, val: number, productName: string) => {
    const isCashier = currentUser?.role === 'sales_cashier';
    if (isCashier && val > 20) {
      setManagerOverrideConfig({
        isOpen: true,
        title: 'Manager Approval: High Discount (>20%)',
        actionDescription: `Apply ${val}% custom discount on "${productName}"`,
        onSuccess: (authorizedBy) => {
          updateCartItemDiscount(productId, val);
          setScanFeedback(`${val}% discount authorized by ${authorizedBy}`);
        },
      });
      return;
    }
    updateCartItemDiscount(productId, val);
  };

  const handleCameraScan = (scannedText: string) => {
    const q = scannedText.trim().toLowerCase();
    const exactMatch = products.find(
      (p) => p.barcode.toLowerCase() === q || p.sku.toLowerCase() === q
    );

    if (exactMatch) {
      safeAddToCart(exactMatch, 1);
      setScanFeedback(`Scanned & Added: ${exactMatch.name} (${exactMatch.size})`);
    } else {
      setSearchQuery(scannedText);
      setIsSearchFocused(true);
      setScanFeedback(`Code: ${scannedText}`);
    }
  };

  // Cart financial computations
  const cartSummary = useMemo(() => {
    let subtotal = 0;
    let discounts = 0;
    let taxes = 0;
    let taxableAmount = 0;
    let totalExclusiveTax = 0;
    let totalInclusiveTax = 0;

    cart.forEach((item) => {
      const itemGross = item.unitPrice * item.quantity;
      const itemDisc = (itemGross * item.discountPercent) / 100;
      const net = itemGross - itemDisc;
      
      const itemIsInclusive = item.product.taxInclusive !== undefined ? item.product.taxInclusive : isTaxInclusive;

      // Dynamic Indian Garment GST Slabs (Sep 22, 2025 revision): <= ₹2,500 pre-tax attracts 5%, > ₹2,500 attracts 18%
      let taxRate = activeCompany.type === 'billed' ? item.product.taxRate : 0;
      if (activeCompany.type === 'billed' && activeCompany.enableDynamicGarmentGst !== false) {
        const netPerUnit = net / (item.quantity || 1);
        const preTaxPerUnit = itemIsInclusive ? netPerUnit / 1.05 : netPerUnit;
        taxRate = preTaxPerUnit <= 2500 ? 5 : 18;
      }

      let tax = 0;
      if (activeCompany.type === 'billed') {
        if (itemIsInclusive) {
          tax = net - net / (1 + taxRate / 100);
          totalInclusiveTax += tax;
          taxableAmount += (net - tax);
        } else {
          tax = (net * taxRate) / 100;
          totalExclusiveTax += tax;
          taxableAmount += net;
        }
      } else {
        taxableAmount += net;
      }

      subtotal += itemGross;
      discounts += itemDisc;
      taxes += tax;
    });

    const maxRedeemablePoints = selectedCustomer
      ? Math.min(
        selectedCustomer.loyaltyPoints,
        Math.floor((subtotal - discounts) / loyaltyConfig.pointRedemptionValue)
      )
      : 0;

    const actualRedeemedPoints = Math.min(redeemedPoints, maxRedeemablePoints);
    const loyaltyDiscountAmount = actualRedeemedPoints * loyaltyConfig.pointRedemptionValue;

    // Coupon calculation
    let couponDiscountAmount = 0;
    if (appliedCoupon) {
      if (appliedCoupon.discountType === 'percentage') {
        couponDiscountAmount = ((subtotal - discounts) * appliedCoupon.discountValue) / 100;
      } else {
        couponDiscountAmount = appliedCoupon.discountValue;
      }
    }

    // Credit Note calculation
    let creditNoteDiscountAmount = 0;
    if (appliedCreditNote) {
      creditNoteDiscountAmount = Math.min(
        appliedCreditNote.remainingAmount,
        Math.max(0, subtotal - discounts - loyaltyDiscountAmount - couponDiscountAmount)
      );
    }

    // Promotional Engine Discounts (BOGO, Cart Slabs, Bundle Deals) — never auto-applied; requires explicit cashier click
    const promoResult = calculatePromotionsDiscount(cart);
    const eligiblePromoRule = promoResult.appliedRule;
    const eligiblePromoDiscount = promoResult.discountAmount;
    const promoDiscountAmount = isPromoApplied ? eligiblePromoDiscount : 0;

    // Gift Card Voucher calculation
    const appliedGiftVoucher = appliedGiftCode ? lookupGiftVoucher(appliedGiftCode) : null;
    let giftVoucherDiscountAmount = 0;
    if (appliedGiftVoucher && appliedGiftVoucher.isActive && appliedGiftVoucher.currentBalance > 0) {
      const remainingBeforeGift = Math.max(
        0,
        subtotal -
        discounts -
        promoDiscountAmount +
        totalExclusiveTax -
        loyaltyDiscountAmount -
        couponDiscountAmount -
        creditNoteDiscountAmount
      );
      giftVoucherDiscountAmount = Math.min(appliedGiftVoucher.currentBalance, remainingBeforeGift);
    }

    const returnDeductionAmount = posReturnItems.reduce(
      (sum, r) => sum + r.unitReturnValue * r.returnQty,
      0
    );

    const grandTotal = Math.max(
      0,
      Math.round(
        subtotal -
        discounts -
        promoDiscountAmount +
        totalExclusiveTax -
        loyaltyDiscountAmount -
        couponDiscountAmount -
        creditNoteDiscountAmount -
        giftVoucherDiscountAmount -
        returnDeductionAmount
      )
    );

    const pointsEarnedOnThisBill = Math.floor(grandTotal / 100) * loyaltyConfig.pointsPerHundredSpent;

    return {
      subtotal,
      discounts,
      taxes,
      taxableAmount,
      totalExclusiveTax,
      totalInclusiveTax,
      isTaxInclusive,
      promoDiscountAmount,
      appliedPromoRule: isPromoApplied ? eligiblePromoRule : null,
      eligiblePromoRule,
      eligiblePromoDiscount,
      promoExplanation: promoResult.explanation,
      loyaltyDiscountAmount,
      couponDiscountAmount,
      creditNoteDiscountAmount,
      giftVoucherDiscountAmount,
      appliedGiftVoucher,
      returnDeductionAmount,
      grandTotal,
      maxRedeemablePoints,
      pointsEarnedOnThisBill,
    };
  }, [
    cart,
    activeCompany.type,
    activeCompany.enableDynamicGarmentGst,
    isTaxInclusive,
    selectedCustomer,
    redeemedPoints,
    loyaltyConfig,
    appliedCoupon,
    appliedCreditNote,
    appliedGiftCode,
    giftVouchers,
    lookupGiftVoucher,
    calculatePromotionsDiscount,
    promotions,
    isPromoApplied,
    posReturnItems,
  ]);

  // Customer Khata (Credit Due) computation
  const customerUnpaidKhataSales = useMemo(() => {
    if (!selectedCustomer) return [];
    return sales
      .filter(
        (s) =>
          s.customerId === selectedCustomer.id &&
          ((s.creditAmount || 0) > 0 || s.paymentMode === 'Credit' || (s.splitBreakdown?.credit || 0) > 0) &&
          (s.creditRemainingBalance === undefined ? (s.creditAmount || s.grandTotal) > 0 : s.creditRemainingBalance > 0)
      )
      .map((s) => ({
        saleId: s.id,
        invoiceNumber: s.invoiceNumber,
        date: s.date,
        amount: s.creditRemainingBalance !== undefined ? s.creditRemainingBalance : (s.creditAmount || s.grandTotal),
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [sales, selectedCustomer]);

  const customerKhataBalance = selectedCustomer?.outstandingCredit || 0;
  const effectiveKhataToAdd = includePreviousKhata && customerKhataBalance > 0 ? customerKhataBalance : 0;
  const finalPayableTotal = cartSummary.grandTotal + effectiveKhataToAdd;

  const tenderedAmount = parseFloat(cashTendered) || 0;
  const changeDue = Math.max(0, tenderedAmount - finalPayableTotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const res = applyCouponCode(couponInput);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponInput('');
    }
  };

  const handleApplyCouponDirect = (code: string) => {
    setCouponError(null);
    const res = applyCouponCode(code);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponInput('');
    }
  };

  // Phone normalization for reliable matching
  const normalizePhone = (p?: string) => (p || '').replace(/[\s\-\+]/g, '').slice(-10);

  // Active store credit notes with positive remaining balance
  const activeCreditNotes = useMemo(() => {
    return creditNotes.filter((cn) => cn.status === 'active' && cn.remainingAmount > 0);
  }, [creditNotes]);

  // Credit notes specifically belonging to selected customer
  const customerCreditNotes = useMemo(() => {
    if (!selectedCustomer) return [];
    const cleanCustomerPhone = normalizePhone(selectedCustomer.phone);
    const cleanCustomerName = selectedCustomer.name.trim().toLowerCase();

    return activeCreditNotes.filter((cn) => {
      const cnPhone = normalizePhone(cn.customerPhone);
      const cnName = (cn.customerName || '').trim().toLowerCase();
      const phoneMatches = Boolean(cleanCustomerPhone && cnPhone && cleanCustomerPhone === cnPhone);
      const nameMatches = Boolean(cleanCustomerName && cnName && cleanCustomerName === cnName);
      return phoneMatches || nameMatches;
    });
  }, [activeCreditNotes, selectedCustomer]);

  const totalCustomerCredit = useMemo(() => {
    return customerCreditNotes.reduce((sum, cn) => sum + cn.remainingAmount, 0);
  }, [customerCreditNotes]);

  const getCustomerCreditBalance = (cust: { name: string; phone?: string }) => {
    const cleanPhone = normalizePhone(cust.phone);
    const cleanName = cust.name.trim().toLowerCase();
    return activeCreditNotes
      .filter((cn) => {
        const cnPhone = normalizePhone(cn.customerPhone);
        const cnName = (cn.customerName || '').trim().toLowerCase();
        return (cleanPhone && cnPhone && cleanPhone === cnPhone) || (cleanName && cnName && cleanName === cnName);
      })
      .reduce((sum, cn) => sum + cn.remainingAmount, 0);
  };

  const handleApplyCreditNoteDirect = (code: string) => {
    setCreditNoteError(null);
    const res = applyCreditNoteCode(code);
    if (!res.success) {
      setCreditNoteError(res.message);
    } else {
      setCreditNoteInput('');
      setScanFeedback(`Credit Note ${code} Applied!`);
    }
  };

  const handleSelectCreditNote = (cn: any) => {
    const res = applyCreditNoteCode(cn.code);
    if (res.success) {
      if (!selectedCustomerId) {
        const cnPhone = normalizePhone(cn.customerPhone);
        const matched = customers.find(
          (c) =>
            (cnPhone && normalizePhone(c.phone) === cnPhone) ||
            c.name.trim().toLowerCase() === cn.customerName.trim().toLowerCase()
        );
        if (matched) {
          setSelectedCustomerId(matched.id);
        }
      }
      setCreditNoteError(null);
      setScanFeedback(`Credit Note ${cn.code} Applied (₹${cn.remainingAmount})`);
    } else {
      setCreditNoteError(res.message);
    }
  };

  const handleApplyCreditNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditNoteInput.trim()) return;
    setCreditNoteError(null);
    const res = applyCreditNoteCode(creditNoteInput);
    if (!res.success) {
      setCreditNoteError(res.message);
    } else {
      setCreditNoteInput('');
      setScanFeedback('Credit Note Applied!');
    }
  };

  // Split payment computations
  const splitCashVal = parseFloat(splitCash) || 0;
  const splitUpiVal = parseFloat(splitUpi) || 0;
  const splitCardVal = parseFloat(splitCard) || 0;
  const splitCreditVal = parseFloat(splitCredit) || 0;
  const splitAllocatedTotal = Math.round((splitCashVal + splitUpiVal + splitCardVal + splitCreditVal) * 100) / 100;
  const splitRemaining = Math.max(0, Math.round((finalPayableTotal - splitAllocatedTotal) * 100) / 100);
  const splitChangeDue = Math.max(0, Math.round((splitAllocatedTotal - finalPayableTotal) * 100) / 100);

  const handleFillSplitRemaining = (tender: 'cash' | 'upi' | 'card' | 'credit') => {
    let otherSum = 0;
    if (tender === 'cash') otherSum = splitUpiVal + splitCardVal + splitCreditVal;
    else if (tender === 'upi') otherSum = splitCashVal + splitCardVal + splitCreditVal;
    else if (tender === 'card') otherSum = splitCashVal + splitUpiVal + splitCreditVal;
    else if (tender === 'credit') otherSum = splitCashVal + splitUpiVal + splitCardVal;

    const remainder = Math.max(0, Math.round((finalPayableTotal - otherSum) * 100) / 100);
    if (tender === 'cash') setSplitCash(remainder > 0 ? remainder.toString() : '');
    else if (tender === 'upi') setSplitUpi(remainder > 0 ? remainder.toString() : '');
    else if (tender === 'card') setSplitCard(remainder > 0 ? remainder.toString() : '');
    else if (tender === 'credit') setSplitCredit(remainder > 0 ? remainder.toString() : '');
  };

  const handlePresetSplit = (mode: '50-cash-upi' | '50-cash-card' | '50-upi-card' | 'clear') => {
    if (mode === 'clear') {
      setSplitCash('');
      setSplitUpi('');
      setSplitCard('');
      setSplitCredit('');
      return;
    }
    const half = Math.floor(finalPayableTotal / 2);
    const rest = finalPayableTotal - half;

    if (mode === '50-cash-upi') {
      setSplitCash(half.toString());
      setSplitUpi(rest.toString());
      setSplitCard('');
      setSplitCredit('');
    } else if (mode === '50-cash-card') {
      setSplitCash(half.toString());
      setSplitCard(rest.toString());
      setSplitUpi('');
      setSplitCredit('');
    } else if (mode === '50-upi-card') {
      setSplitUpi(half.toString());
      setSplitCard(rest.toString());
      setSplitCash('');
      setSplitCredit('');
    }
  };

  // Broadcast live updates to Customer-Facing Secondary Display
  useEffect(() => {
    const stampCfg = loyaltyConfig?.stampCard || DEFAULT_STAMP_CARD_CONFIG;
    const minSpend = stampCfg.minPurchaseAmount || 1000;
    const qualifiesByBill = cartSummary.grandTotal >= minSpend;
    const autoEarned = qualifiesByBill ? 1 : 0;
    const refEarned = friendReferralBonus ? (stampCfg.friendReferralBonus || 1) : 0;
    const effectiveEarnedStamps = isStampOverrideActive ? stampsOverrideVal : (autoEarned + refEarned);

    if (cart.length === 0) {
      if (lastCompletedSale) {
        // Keep showing Thank You Card & Google Review QR until cashier starts next sale
        return;
      }
      broadcastCustomerDisplay({
        state: 'idle',
        companyName: activeCompany.name,
        companyTagline: activeCompany.tagline,
        companyPhone: activeCompany.phone,
        companyAddress: activeCompany.address,
        companyLogoUrl: activeCompany.logoUrl,
        companyLogoDisplayMode: activeCompany.logoDisplayMode,
        companyCustomerScreenLogoDisplayMode: activeCompany.customerScreenLogoDisplayMode,
        items: [],
        subtotal: 0,
        discountTotal: 0,
        taxTotal: 0,
        grandTotal: 0,
        customerName: selectedCustomer ? selectedCustomer.name : undefined,
        customerPhone: selectedCustomer ? selectedCustomer.phone : undefined,
        customerLoyaltyPoints: selectedCustomer ? selectedCustomer.loyaltyPoints : undefined,
        customerVipTier: selectedCustomer && selectedCustomer.loyaltyPoints >= 200 ? 'VIP Platinum' : (selectedCustomer ? 'Store Member' : undefined),
        customerStamps: selectedCustomer ? (selectedCustomer.loyaltyStamps ?? 0) : undefined,
        customerStampCycles: selectedCustomer ? (selectedCustomer.stampCardCyclesCompleted ?? 0) : undefined,
        stampsEarnedThisSale: 0,
        stampConfig: loyaltyConfig?.stampCard,
        showStampCardModal: isStampModalOpen,
        customerKhataBalance: customerKhataBalance,
        previousKhataIncluded: 0,
        timestamp: Date.now(),
      });
      return;
    }

    const displayItems: CustomerDisplayItem[] = cart.map((item) => ({
      id: item.product.id,
      name: item.product.name,
      size: item.product.size,
      color: item.product.color,
      imageUrl: item.product.imageUrl,
      qty: item.quantity,
      price: item.unitPrice,
      total: item.unitPrice * item.quantity * (1 - item.discountPercent / 100),
    }));

    const isUpiPayment =
      paymentMode === 'UPI' || (paymentMode === 'Split' && splitUpiVal > 0);

    const upiPayAmount = paymentMode === 'Split' && splitUpiVal > 0 ? splitUpiVal : finalPayableTotal;
    const effectiveUpiId = storeUpiId || 'retailstore@upi';

    const dynamicUpiUri =
      effectiveUpiId && upiPayAmount > 0
        ? buildUpiPaymentUri({
            upiId: effectiveUpiId,
            payeeName: storeUpiName || activeCompany.name,
            amount: upiPayAmount,
            transactionNote: `${activeCompany.name} Bill`,
          })
        : undefined;

    const totalDiscounts =
      cartSummary.discounts +
      cartSummary.promoDiscountAmount +
      cartSummary.loyaltyDiscountAmount +
      cartSummary.couponDiscountAmount +
      cartSummary.creditNoteDiscountAmount;

    broadcastCustomerDisplay({
      state: isUpiPayment || showQrOnCustomerScreen ? 'payment' : 'cart',
      companyName: activeCompany.name,
      companyTagline: activeCompany.tagline,
      companyPhone: activeCompany.phone,
      companyAddress: activeCompany.address,
      companyLogoUrl: activeCompany.logoUrl,
      companyLogoDisplayMode: activeCompany.logoDisplayMode,
      companyCustomerScreenLogoDisplayMode: activeCompany.customerScreenLogoDisplayMode,
      items: displayItems,
      subtotal: cartSummary.subtotal,
      discountTotal: totalDiscounts,
      taxTotal: cartSummary.taxes,
      grandTotal: finalPayableTotal,
      customerName: selectedCustomer ? selectedCustomer.name : undefined,
      customerPhone: selectedCustomer ? selectedCustomer.phone : undefined,
      customerLoyaltyPoints: selectedCustomer ? selectedCustomer.loyaltyPoints : undefined,
      customerVipTier: selectedCustomer && selectedCustomer.loyaltyPoints >= 200 ? 'VIP Platinum' : (selectedCustomer ? 'Store Member' : undefined),
      customerStamps: selectedCustomer ? (selectedCustomer.loyaltyStamps ?? 0) : undefined,
      customerStampCycles: selectedCustomer ? (selectedCustomer.stampCardCyclesCompleted ?? 0) : undefined,
      stampsEarnedThisSale: selectedCustomer ? effectiveEarnedStamps : 0,
      stampConfig: loyaltyConfig?.stampCard,
      showStampCardModal: isStampModalOpen,
      customerKhataBalance: customerKhataBalance,
      previousKhataIncluded: effectiveKhataToAdd,
      settledKhataInvoices: includePreviousKhata && customerUnpaidKhataSales.length > 0 ? customerUnpaidKhataSales : undefined,
      paymentMode,
      upiUri: dynamicUpiUri,
      googleReviewUrl: activeCompany.googleReviewUrl || storeGoogleReviewUrl,
      timestamp: Date.now(),
    });
  }, [
    cart,
    cartSummary,
    paymentMode,
    splitUpiVal,
    selectedCustomer,
    activeCompany,
    storeUpiId,
    storeUpiName,
    storeGoogleReviewUrl,
    loyaltyConfig,
    friendReferralBonus,
    isStampOverrideActive,
    stampsOverrideVal,
    isStampModalOpen,
    finalPayableTotal,
    customerKhataBalance,
    effectiveKhataToAdd,
    customerUnpaidKhataSales,
    includePreviousKhata,
    showQrOnCustomerScreen,
    lastCompletedSale,
  ]);

  const broadcastCompletedToCustomerScreen = (sale: typeof lastCompletedSale, settledKhataAmtOverride?: number) => {
    if (!sale) return;
    const settledAmt = settledKhataAmtOverride ?? sale.previousKhataIncluded ?? 0;
    broadcastCustomerDisplay({
      state: 'completed',
      companyName: activeCompany.name,
      companyTagline: activeCompany.tagline,
      companyPhone: activeCompany.phone,
      companyAddress: activeCompany.address,
      companyLogoUrl: activeCompany.logoUrl,
      companyLogoDisplayMode: activeCompany.logoDisplayMode,
      companyCustomerScreenLogoDisplayMode: activeCompany.customerScreenLogoDisplayMode,
      items: [],
      subtotal: sale.subtotal,
      discountTotal:
        sale.itemDiscountsTotal +
        (sale.promoDiscountAmount || 0) +
        sale.loyaltyDiscountAmount +
        (sale.couponDiscountAmount || 0) +
        (sale.creditNoteDiscountAmount || 0),
      taxTotal: sale.taxTotal,
      grandTotal: sale.grandTotal,
      customerName: sale.customerName,
      customerPhone: sale.customerPhone,
      invoiceNumber: sale.invoiceNumber,
      googleReviewUrl: activeCompany.googleReviewUrl || storeGoogleReviewUrl,
      customerStamps: sale.stampsBalanceAfterSale,
      customerStampCycles: sale.stampCardCycle,
      stampsEarnedThisSale: sale.stampsEarnedThisSale,
      stampConfig: loyaltyConfig?.stampCard,
      showStampCardModal: false,
      customerKhataBalance: Math.max(0, customerKhataBalance - settledAmt),
      previousKhataIncluded: settledAmt,
      settledKhataInvoices: settledAmt > 0 ? customerUnpaidKhataSales : undefined,
      timestamp: Date.now(),
    });
  };

  const executeCheckout = (sigToUse?: string, khataAmountOverride?: number) => {
    try {
      const isCreditInvolved = paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0);
      let resolvedDueDate: string | undefined = undefined;
      if (isCreditInvolved) {
        if (creditDaysOption === 'custom') {
          resolvedDueDate = customDueDate;
        } else {
          const days = parseInt(creditDaysOption, 10) || 15;
          resolvedDueDate = new Date(Date.now() + days * 86400000).toISOString().split('T')[0];
        }
      }

      const splitBreakdown =
        paymentMode === 'Split'
          ? {
            cash: splitCashVal,
            upi: splitUpiVal,
            card: splitCardVal,
            credit: splitCreditVal,
          }
          : undefined;

      const stampConfig = loyaltyConfig?.stampCard || DEFAULT_STAMP_CARD_CONFIG;
      const settledKhataAmt = khataAmountOverride !== undefined ? khataAmountOverride : effectiveKhataToAdd;
      const khataSettlement = settledKhataAmt > 0 && selectedCustomer ? {
        previousKhataIncluded: settledKhataAmt,
        previousKhataInvoices: customerUnpaidKhataSales,
      } : undefined;

      const currentPayable = cartSummary.grandTotal + settledKhataAmt;

      const returnNoteText =
        posReturnItems.length > 0
          ? `Returned: ${posReturnItems
              .map(
                (r) =>
                  `${r.returnQty}x ${r.itemName} (#${r.invoiceNumber}, -₹${(
                    r.unitReturnValue * r.returnQty
                  ).toFixed(0)})`
              )
              .join(', ')}`
          : '';
      const combinedNotes = [saleNotes, returnNoteText].filter(Boolean).join(' | ');

      const createdSale = checkoutSale(
        paymentMode,
        paymentMode === 'Cash'
          ? tenderedAmount || currentPayable
          : paymentMode === 'Split' && splitCashVal > 0
            ? splitCashVal
            : undefined,
        combinedNotes,
        splitBreakdown,
        isTaxInclusive,
        resolvedDueDate,
        creditNotesInput.trim() || undefined,
        sigToUse !== undefined ? sigToUse : (capturedSignature || undefined),
        selectedCustomer && stampConfig.enabled !== false
          ? {
              stampsEarnedOverride: isStampOverrideActive ? stampsOverrideVal : undefined,
              friendReferralBonus,
              overrideReason: stampOverrideReason.trim() || undefined,
              milestoneClaimed,
            }
          : undefined,
        khataSettlement,
        customInvoiceNumber.trim() || undefined,
        posReturnItems.length > 0
          ? {
              deductionAmount: cartSummary.returnDeductionAmount,
              items: posReturnItems.map((r) => ({
                productId: r.productId,
                qty: r.returnQty,
                name: r.itemName,
                invoiceNumber: r.invoiceNumber,
                unitValue: r.unitReturnValue,
              })),
            }
          : undefined
      );

      // Record Khata settlement payment if previous Khata was included
      if (settledKhataAmt > 0 && selectedCustomer) {
        try {
          let remainingToAllocate = settledKhataAmt;
          const allocations = customerUnpaidKhataSales.map((s) => {
            const allocated = Math.min(s.amount, remainingToAllocate);
            remainingToAllocate = Math.max(0, remainingToAllocate - allocated);
            return {
              saleId: s.saleId,
              invoiceNumber: s.invoiceNumber,
              amountAllocated: allocated,
              remainingOnInvoice: Math.max(0, s.amount - allocated),
            };
          });

          recordCreditPayment({
            customerId: selectedCustomer.id,
            customerName: selectedCustomer.name,
            customerPhone: selectedCustomer.phone,
            companyId: activeCompany.id,
            companyName: activeCompany.name,
            amount: settledKhataAmt,
            paymentMode: (paymentMode === 'Split' ? (splitUpiVal > 0 ? 'UPI' : 'Cash') : (paymentMode === 'Credit' ? 'Cash' : paymentMode)) as any,
            referenceNumber: `Settled in ${createdSale.invoiceNumber}`,
            date: new Date().toISOString(),
            collectedBy: currentUser?.fullName || currentUser?.username || 'Cashier',
            notes: `Paid & verified via POS Sale Invoice #${createdSale.invoiceNumber}`,
            allocations,
            customerPreviousBalance: customerKhataBalance,
            customerNewBalance: Math.max(0, customerKhataBalance - settledKhataAmt),
          });
        } catch (e) {
          console.error('Failed to record credit payment:', e);
        }
      }

      // Redeem applied gift card voucher if present
      if (cartSummary.appliedGiftVoucher && cartSummary.giftVoucherDiscountAmount > 0) {
        redeemGiftVoucher(cartSummary.appliedGiftVoucher.code, cartSummary.giftVoucherDiscountAmount, {
          saleId: createdSale.id,
          invoiceNumber: createdSale.invoiceNumber,
          cashierName: currentUser?.fullName || currentUser?.username || 'Cashier',
        });
        setAppliedGiftCode(null);
      }

      // Broadcast completed state with invoice number and review QR to Customer Display
      setShowQrOnCustomerScreen(false);
      setIsPosQrModalOpen(false);
      broadcastCompletedToCustomerScreen(createdSale, settledKhataAmt);

      setCashTendered('');
      setSplitCash('');
      setSplitUpi('');
      setSplitCard('');
      setSplitCredit('');
      setSaleNotes('');
      setCreditNotesInput('');
      setIsPromoApplied(false);
      setPosReturnItems([]);
      setCapturedSignature(null);
      setPendingCheckoutAfterSign(false);
      setFriendReferralBonus(false);
      setIsStampOverrideActive(false);
      setStampsOverrideVal(1);
      setStampOverrideReason('');
      setMilestoneClaimed(false);
      setIncludePreviousKhata(false);
      setIsKhataDetailsOpen(false);
      setCustomInvoiceNumber('');
      setIsEditingInvoiceNo(false);
    } catch (err: any) {
      alert(err.message || 'Error checking out sale');
    }
  };

  const handleConfirmKhataPaymentAndCheckout = () => {
    let khataAmtToSettle = effectiveKhataToAdd;
    if (khataConfirmMode === 'items_only') {
      khataAmtToSettle = 0;
      setIncludePreviousKhata(false);
    } else if (khataConfirmMode === 'custom') {
      const parsed = parseFloat(customKhataPaymentAmount) || 0;
      khataAmtToSettle = Math.min(customerKhataBalance, Math.max(0, parsed));
    }

    setIsKhataConfirmModalOpen(false);

    const isCreditInvolved = paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0);
    const hasRemainingBalance = (customerKhataBalance - khataAmtToSettle) > 0;
    const requiresSignature = (isCreditInvolved || hasRemainingBalance) && Boolean(selectedCustomer);

    if (requiresSignature && !capturedSignature) {
      setPendingCheckoutAfterSign(true);
      setIsSignatureModalOpen(true);
      return;
    }

    executeCheckout(capturedSignature || undefined, khataAmtToSettle);
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;

    const isCreditInvolved = paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0);
    if (isCreditInvolved) {
      if (!selectedCustomer) {
        alert('Credit / Udhaar sales require selecting or registering a customer with their mobile number.');
        setIsCustomerSearchOpen(true);
        return;
      }
      if (selectedCustomer.creditStatus === 'blocked') {
        alert(`Customer "${selectedCustomer.name}" is marked as BLOCKED from credit transactions. Please clear previous outstanding debt first.`);
        return;
      }
      const creditPortion = paymentMode === 'Credit' ? cartSummary.grandTotal : splitCreditVal;
      const currentCredit = selectedCustomer.outstandingCredit || 0;
      if (selectedCustomer.creditLimit && selectedCustomer.creditLimit > 0 && currentCredit + creditPortion > selectedCustomer.creditLimit) {
        const confirmCredit = confirm(
          `Credit Limit Notice:\nCustomer: ${selectedCustomer.name}\nLimit: ₹${selectedCustomer.creditLimit.toLocaleString('en-IN')}\nCurrent Debt: ₹${currentCredit.toLocaleString('en-IN')}\nNew Total: ₹${(currentCredit + creditPortion).toLocaleString('en-IN')}\n\nAuthorize this credit sale?`
        );
        if (!confirmCredit) return;
      }
    }

    if (paymentMode === 'Split') {
      if (finalPayableTotal > 0 && splitAllocatedTotal < finalPayableTotal) {
        alert(
          `Please allocate the full bill total of ₹${finalPayableTotal.toFixed(2)}. Unallocated remaining: ₹${splitRemaining.toFixed(2)}`
        );
        return;
      }
      if (finalPayableTotal > 0 && splitAllocatedTotal === 0) {
        alert('Please enter split amounts across Cash, UPI, Card, or Credit.');
        return;
      }
    }

    // Double check if khata balance was paid:
    // When previous Khata is included, open operator confirmation modal before proceeding
    if (includePreviousKhata && effectiveKhataToAdd > 0 && selectedCustomer) {
      setKhataConfirmMode('full');
      setCustomKhataPaymentAmount(effectiveKhataToAdd.toString());
      setOperatorConfirmedCheckbox(true);
      setIsKhataConfirmModalOpen(true);
      return;
    }

    // Check if customer signature is required:
    // Required when customer is taking credit on this bill OR has previous outstanding debt that is NOT being cleared in this bill
    const hasPrevBalance = Boolean(selectedCustomer && !includePreviousKhata && (selectedCustomer.outstandingCredit || 0) > 0);
    const requiresSignature = (isCreditInvolved || hasPrevBalance) && Boolean(selectedCustomer);

    if (requiresSignature && !capturedSignature) {
      setPendingCheckoutAfterSign(true);
      setIsSignatureModalOpen(true);
      return;
    }

    executeCheckout(capturedSignature || undefined);
  };

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim() || !newCustPhone.trim()) return;
    const created = addCustomer({
      name: newCustName.trim(),
      phone: newCustPhone.trim(),
    });
    setSelectedCustomerId(created.id);
    setIsNewCustomerModalOpen(false);
    setNewCustName('');
    setNewCustPhone('');
  };

  const handleSaveAlteration = () => {
    if (!alterationModalItem) return;
    updateCartItemAlteration(alterationModalItem.productId, {
      ...alterationModalItem.details,
      needed: true,
    });
    setAlterationModalItem(null);
  };

  const filteredCustomerList = useMemo(() => {
    if (!customerSearch.trim()) return customers.slice(0, 6);
    const q = customerSearch.toLowerCase();
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.phone.includes(q));
  }, [customers, customerSearch]);

  return (
    <div className="space-y-4">
      {/* 1. ACTIVE BILLING COMPANY BAR & POS UTILITIES */}
      <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 text-slate-700">
            <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-xs font-semibold hidden xs:inline">Billing Entity:</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            {companies.map((comp) => {
              const isSelected = comp.id === activeCompanyId;
              const isBilled = comp.type === 'billed';
              return (
                <button
                  key={comp.id}
                  onClick={() => setActiveCompanyId(comp.id)}
                  className={`px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold flex items-center gap-1.5 sm:gap-2 border transition-all cursor-pointer ${isSelected
                      ? isBilled
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${isBilled ? 'bg-indigo-300' : 'bg-emerald-300'
                      }`}
                  />
                  <span>{comp.name}</span>
                  <span className="font-mono text-[10px] opacity-80">
                    ({comp.invoicePrefix}{getNextInvoiceSequenceNumber(comp, sales)})
                  </span>
                </button>
              );
            })}
          </div>

          {activeCompany.type === 'billed' && (
            <div className="flex items-center gap-1.5 sm:border-l sm:border-slate-200 sm:pl-3">
              <span className="text-[11px] font-medium text-slate-500 hidden md:inline">Rate Tax:</span>
              <button
                type="button"
                onClick={() => setTaxInclusiveOverride(!isTaxInclusive)}
                title={isTaxInclusive ? "Price includes GST. Click to switch to GST Added Separately (+Tax)" : "Price excludes GST (Added on top). Click to switch to GST Included in Price"}
                className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${
                  isTaxInclusive
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 shadow-2xs'
                    : 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 shadow-2xs'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${isTaxInclusive ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span>{isTaxInclusive ? 'GST Inc' : 'GST Added (+Tax)'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Active Store Credit Notes Browser */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsCreditNoteModalOpen(true)}
            className={`px-2.5 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeCreditNotes.length > 0
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 shadow-2xs'
                : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
            }`}
            title="Browse & apply active store credit notes"
          >
            <Wallet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Credit Notes</span>
            {activeCreditNotes.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white font-mono">
                {activeCreditNotes.length}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* 1.5. COMPLETED SALE BANNER & START NEXT SALE ACTION */}
      {lastCompletedSale && (
        <div className="bg-emerald-50 border-2 border-emerald-500/40 rounded-xl p-4 shadow-sm space-y-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900 text-base">
                    Sale Completed: {lastCompletedSale.invoiceNumber}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-2xs">
                    {lastCompletedSale.paymentMode}
                  </span>
                  {Boolean(lastCompletedSale.previousKhataIncluded && lastCompletedSale.previousKhataIncluded > 0) && (
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-600 text-white shadow-2xs">
                      Khata Settled: ₹{(lastCompletedSale.previousKhataIncluded || 0).toFixed(2)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Paid: <span className="font-extrabold text-slate-900 font-mono text-sm">₹{lastCompletedSale.grandTotal.toFixed(2)}</span> • Customer: <span className="font-semibold text-slate-800">{lastCompletedSale.customerName}</span> ({lastCompletedSale.items.reduce((s, i) => s + i.qty, 0)} items)
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  broadcastCompletedToCustomerScreen(lastCompletedSale);
                  flashCustomerDisplayNotice('Thank You Card & Google Review QR shown on Customer Screen ✓');
                }}
                className="px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title="Show Thank You Card & Request Google Review QR on Customer Screen"
              >
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                <span>Thank You &amp; Review QR</span>
              </button>
              <button
                onClick={() => setIsDigitalReceiptModalOpen(true)}
                className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                title="Show Digital E-Receipt and QR Code on screen"
              >
                <QrCode className="w-4 h-4 text-indigo-600" />
                <span>Digital E-Receipt QR</span>
              </button>
              <button
                onClick={() => {
                  setActiveReceipt(lastCompletedSale);
                  setIsReceiptModalOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Printer className="w-4 h-4 text-slate-600" />
                <span>Reprint Receipt</span>
              </button>
              <button
                onClick={startNextSale}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-600/20"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Start Next Sale</span>
              </button>
            </div>
          </div>

          {/* Post-Sale Khata Balance & Payment Confirmation Bar */}
          {Boolean(lastCompletedSale.previousKhataIncluded && lastCompletedSale.previousKhataIncluded > 0) && (
            <div className="pt-2.5 border-t border-emerald-300/80">
              <div className="flex items-center justify-between pb-2">
                <div className="text-xs font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Operator Khata Confirmation: Verified & Settled</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Confirmed by Operator ✓
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Prev Khata Due</span>
                  <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">
                    ₹{(lastCompletedSale.customerPreviousBalance || lastCompletedSale.previousKhataIncluded || 0).toFixed(2)}
                  </span>
                </div>
                <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Khata Settled</span>
                  <span className="font-mono font-bold text-emerald-800 text-sm mt-0.5 block">
                    ₹{(lastCompletedSale.previousKhataIncluded || 0).toFixed(2)}
                  </span>
                </div>
                <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-indigo-700 block">Customer Paid</span>
                  <span className="font-mono font-black text-indigo-950 text-sm mt-0.5 block">
                    ₹{lastCompletedSale.grandTotal.toFixed(2)}
                  </span>
                </div>
                <div className="bg-white/90 p-2.5 rounded-xl border border-emerald-200">
                  <span className="text-[10px] uppercase font-bold text-emerald-700 block">Remaining Due</span>
                  <span className="font-mono font-extrabold text-emerald-700 text-sm mt-0.5 block">
                    ₹0.00 (Cleared ✓)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2 & 3. CUSTOMER DETAILS, PRODUCT SEARCH & BILL/INVOICE NO. BAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
      {/* 2. CUSTOMER DETAILS & LOYALTY */}
      <div className={`${selectedCustomer ? 'lg:col-span-12' : 'lg:col-span-4'} bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-center`}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Customer Attachment Zone */}
          <div className="flex-1">
            {selectedCustomer ? (
              <div className="p-2.5 bg-indigo-50/70 border border-indigo-200/80 rounded-xl space-y-2">
                {/* Top Header Row: Customer Identity (Left) + Redeem & Change (Right) */}
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-2xs">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setIsCustomerHistoryOpen(true)}
                          className="text-xs font-extrabold text-indigo-950 hover:text-indigo-600 hover:underline flex items-center gap-1 cursor-pointer"
                          title="Click to view previous garment sizes & purchases"
                        >
                          <span>{selectedCustomer.name}</span>
                          <History className="w-3 h-3 text-slate-400 hover:text-indigo-600" />
                        </button>

                        {(() => {
                          const isVip = computeCustomerSpendMetrics(selectedCustomer, sales, loyaltyConfig.vipMonthlyThreshold).isVip;
                          const tierInfo = getCustomerTier(selectedCustomer.totalSpend);
                          if (isVip) {
                            return (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950 flex items-center gap-0.5 shadow-2xs ring-1 ring-amber-300">
                                <Crown className="w-2.5 h-2.5 fill-current" />
                                <span>VIP Client</span>
                              </span>
                            );
                          }
                          return (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 shadow-2xs ${tierInfo.badgeClass}`}
                              title={`Tier: ${tierInfo.tier} (${tierInfo.multiplier}x points multiplier). Perks: ${tierInfo.perks}`}
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              <span>{tierInfo.tier} ({tierInfo.multiplier}x)</span>
                            </span>
                          );
                        })()}

                        <span className="text-[11px] font-mono text-slate-500">
                          {selectedCustomer.phone} · {selectedCustomer.totalVisits} visits
                        </span>

                        {(selectedCustomer.profile?.preferredShirtSize || selectedCustomer.profile?.preferredTrouserWaist) && (
                          <span className="text-[10px] font-semibold text-indigo-900 bg-white px-1.5 py-0.5 rounded border border-indigo-200">
                            Fit: {selectedCustomer.profile.preferredShirtSize ? `Shirt ${selectedCustomer.profile.preferredShirtSize}` : ''} {selectedCustomer.profile.preferredTrouserWaist ? `· W${selectedCustomer.profile.preferredTrouserWaist}"` : ''}
                          </span>
                        )}
                      </div>

                      {/* Sub-row: Loyalty Value + Consistent Action Pills */}
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                        <span className="inline-flex items-center gap-1 text-indigo-900 font-medium mr-1">
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span>Loyalty:</span>
                          <strong className="font-mono text-slate-900 font-bold">
                            {selectedCustomer.loyaltyPoints} pts
                          </strong>
                          <span className="text-slate-500 text-[10px]">
                            (₹{selectedCustomer.loyaltyPoints * loyaltyConfig.pointRedemptionValue})
                          </span>
                        </span>

                        <button
                          type="button"
                          onClick={() => setIsCustomerHistoryOpen(true)}
                          className="text-[10px] font-bold text-indigo-700 bg-white hover:bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 cursor-pointer transition-colors"
                        >
                          Past Purchases
                        </button>

                        {selectedCustomer.profile?.familyMembers && selectedCustomer.profile.familyMembers.length > 0 ? (
                          <button
                            type="button"
                            onClick={() => setIsFamilySizingModalOpen(true)}
                            className="text-[10px] font-bold text-pink-700 bg-pink-50 hover:bg-pink-100 px-2 py-0.5 rounded border border-pink-200 flex items-center gap-1 cursor-pointer transition-colors"
                            title="View family member garment sizing and preferences"
                          >
                            <Users className="w-3 h-3 text-pink-600" />
                            <span>Family ({selectedCustomer.profile.familyMembers.length})</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsPosProfileModalOpen(true)}
                            className="text-[10px] font-bold text-slate-700 bg-white hover:bg-pink-50 hover:text-pink-700 px-2 py-0.5 rounded border border-slate-200 hover:border-pink-200 flex items-center gap-1 cursor-pointer transition-colors"
                            title="Link family members"
                          >
                            <Plus className="w-2.5 h-2.5" />
                            <span>Family</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setIsPosMeasurementModalOpen(true)}
                          className="text-[10px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 px-2 py-0.5 rounded border border-purple-200 flex items-center gap-1 cursor-pointer transition-colors"
                          title="View custom tailor measurements & print tailor slip"
                        >
                          <Ruler className="w-3 h-3 text-purple-600" />
                          <span>Fit Card ({selectedCustomer.profile?.measurementProfiles?.length || 0})</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Top-Right Controls: Redeem Pts + Change Customer */}
                  <div className="flex items-center gap-2 shrink-0">
                    {selectedCustomer.loyaltyPoints >= loyaltyConfig.minimumPointsToRedeem ? (
                      <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-indigo-200 text-xs shadow-2xs">
                        <span className="text-slate-600 font-medium text-[11px]">Redeem Pts:</span>
                        <input
                          type="number"
                          min="0"
                          max={cartSummary.maxRedeemablePoints}
                          value={redeemedPoints}
                          onChange={(e) =>
                            setRedeemedPoints(Math.max(0, parseInt(e.target.value) || 0))
                          }
                          className="w-14 px-1.5 py-0.5 text-right font-mono text-xs border border-slate-200 rounded font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => setRedeemedPoints(cartSummary.maxRedeemablePoints)}
                          className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-800 hover:bg-indigo-200 rounded cursor-pointer"
                        >
                          Max
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-500 bg-white/70 px-2 py-1 rounded-lg border border-slate-200">
                        Min {loyaltyConfig.minimumPointsToRedeem} pts to redeem
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomerId(null);
                        setRedeemedPoints(0);
                      }}
                      className="text-[11px] text-rose-600 hover:text-rose-800 font-semibold px-2.5 py-1 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                </div>

                {/* Compact 1-Row Fantasy Check-in Strip */}
                {Boolean(loyaltyConfig?.stampCard?.enabled !== false) && (() => {
                  const stampCfg = loyaltyConfig.stampCard || DEFAULT_STAMP_CARD_CONFIG;
                  const minSpend = stampCfg.minPurchaseAmount || 1000;
                  const qualifiesByBill = cartSummary.grandTotal >= minSpend;
                  const autoEarned = qualifiesByBill ? 1 : 0;
                  const refEarned = friendReferralBonus ? (stampCfg.friendReferralBonus || 1) : 0;
                  const effectiveEarned = isStampOverrideActive ? stampsOverrideVal : (autoEarned + refEarned);
                  const currentStamps = selectedCustomer.loyaltyStamps ?? 0;
                  const newBal = Math.max(0, currentStamps + effectiveEarned);
                  const displayStamps = isStampOverrideActive ? newBal : currentStamps;
                  const reaches5 = newBal >= 5;
                  const reaches10 = newBal >= 10;
                  const cycles = selectedCustomer.stampCardCyclesCompleted ?? 0;

                  return (
                    <div className="pt-2 border-t border-indigo-200/70 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-blue-100 shadow-2xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex items-center gap-1 font-bold text-blue-900 text-[11px]">
                            <Award className="w-3.5 h-3.5 text-blue-600" />
                            <span>Check-in</span>
                            <span className="font-mono font-black text-blue-700 ml-0.5">{displayStamps}/10</span>
                            {cycles > 0 && (
                              <span className="text-[9px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded-full font-bold">
                                #{cycles + 1}
                              </span>
                            )}
                          </div>

                          {/* Single-row 10 Stamp Circles */}
                          <div className="flex items-center gap-1 flex-wrap">
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => {
                              const isStamped = n <= displayStamps;
                              const isWillEarn = !isStamped && n <= newBal;
                              return (
                                <div
                                  key={n}
                                  className={`flex flex-col items-center justify-center rounded-full text-center select-none shrink-0 aspect-square overflow-hidden ${
                                    isStamped
                                      ? 'bg-blue-600 text-white font-bold ring-1 ring-blue-400'
                                      : isWillEarn
                                      ? 'bg-emerald-100 text-emerald-800 border-2 border-emerald-500 font-bold animate-pulse'
                                      : n === 5
                                      ? 'bg-amber-50 border border-dashed border-amber-400 text-amber-900 font-bold'
                                      : n === 10
                                      ? 'bg-blue-50 border border-dashed border-blue-500 text-blue-900 font-bold'
                                      : 'bg-slate-50 border border-slate-200 text-slate-400'
                                  }`}
                                  style={{ width: '25px', height: '25px', minWidth: '25px', minHeight: '25px' }}
                                  title={
                                    n === 5
                                      ? '5th Visit: Small Gift'
                                      : n === 10
                                      ? '10th Visit: Free Gift'
                                      : `Stamp #${n}`
                                  }
                                >
                                  {isStamped ? (
                                    <div className="relative w-full h-full flex flex-col items-center justify-center leading-none overflow-hidden">
                                      <div className="absolute bottom-0.5 left-0.5 pointer-events-none opacity-30 z-0">
                                        <Check className="w-2 h-2 stroke-[3.5] text-white" />
                                      </div>
                                      <div
                                        className="relative z-10 flex flex-col items-center justify-center leading-none"
                                        style={{ transform: 'rotate(-18deg)', width: '100%' }}
                                      >
                                        <span
                                          className="text-[5.5px] font-black text-white tracking-tight leading-none"
                                          style={{ fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}
                                        >
                                          Fantasy
                                        </span>
                                        <span className="text-[4px] font-bold text-blue-100 font-mono leading-none mt-0.5">
                                          #{n}
                                        </span>
                                      </div>
                                    </div>
                                  ) : isWillEarn ? (
                                    <span className="text-[8px] font-black">+1</span>
                                  ) : n === 5 ? (
                                    <Gift className="w-2.5 h-2.5 text-amber-600" />
                                  ) : n === 10 ? (
                                    <Sparkles className="w-2.5 h-2.5 text-blue-600" />
                                  ) : (
                                    <span className="text-[9px] font-mono">{n}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            onClick={() => setIsStampModalOpen(true)}
                            className="text-[10px] text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-2 py-0.5 rounded border border-blue-200 font-bold cursor-pointer"
                          >
                            View Card
                          </button>
                        </div>

                        {/* Right: Qualification + Action Chips */}
                        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                          {qualifiesByBill ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              <Check className="w-3 h-3 text-emerald-600" />
                              <span>+1 Stamp Qualified</span>
                            </span>
                          ) : (
                            <span className="text-slate-500">
                              Add <strong className="text-blue-700">₹{(minSpend - cartSummary.grandTotal).toFixed(0)}</strong> for +1 Stamp
                            </span>
                          )}

                          <label
                            className={`flex items-center gap-1 cursor-pointer select-none font-bold px-2 py-0.5 rounded border transition-colors ${
                              friendReferralBonus
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border-purple-200'
                            }`}
                            title="Customer brought a friend who spent ₹1000+ (+1 stamp)"
                          >
                            <input
                              type="checkbox"
                              checked={friendReferralBonus}
                              onChange={(e) => setFriendReferralBonus(e.target.checked)}
                              className="sr-only"
                            />
                            <span>+1 Friend Referral</span>
                          </label>

                          <button
                            type="button"
                            onClick={() => {
                              setIsStampOverrideActive(!isStampOverrideActive);
                              if (!isStampOverrideActive) setStampsOverrideVal(effectiveEarned);
                            }}
                            className={`font-bold px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                              isStampOverrideActive
                                ? 'bg-amber-500 text-slate-950 border-amber-600'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {isStampOverrideActive ? `Stamps: +${stampsOverrideVal}` : 'Adjust Stamps'}
                          </button>
                        </div>
                      </div>

                      {/* Salesperson Stamp Adjustment Controls Drawer */}
                      {isStampOverrideActive && (
                        <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg text-xs flex flex-wrap items-center justify-between gap-2 animate-in fade-in duration-150">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-amber-950 text-[11px]">Add Stamps:</span>
                            <button
                              type="button"
                              onClick={() => setStampsOverrideVal(Math.max(0, stampsOverrideVal - 1))}
                              className="w-5 h-5 rounded bg-white border border-amber-300 font-bold flex items-center justify-center text-xs hover:bg-amber-100 cursor-pointer"
                            >
                              -
                            </button>
                            <span className="w-7 text-center font-mono font-black text-amber-950">{stampsOverrideVal}</span>
                            <button
                              type="button"
                              onClick={() => setStampsOverrideVal(stampsOverrideVal + 1)}
                              className="w-5 h-5 rounded bg-white border border-amber-300 font-bold flex items-center justify-center text-xs hover:bg-amber-100 cursor-pointer"
                            >
                              +
                            </button>
                            <span className="text-[10px] text-amber-800">stamps this bill</span>
                          </div>
                          <input
                            type="text"
                            value={stampOverrideReason}
                            onChange={(e) => setStampOverrideReason(e.target.value)}
                            placeholder="Reason (e.g. Physical card stamped, Manager permission)..."
                            className="flex-1 min-w-[200px] text-[11px] px-2 py-1 bg-white border border-amber-200 rounded focus:outline-hidden"
                          />
                        </div>
                      )}

                      {/* Milestone Reward Alerts */}
                      {reaches10 && (
                        <div className="p-2 bg-emerald-50 border border-emerald-300 rounded-lg text-xs flex items-center justify-between">
                          <span className="font-bold text-emerald-950 flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>10th Visit Complete! Free Gift (₹400)</span>
                          </span>
                          <label className="flex items-center gap-1 cursor-pointer font-bold text-emerald-900 bg-white px-2 py-0.5 rounded border border-emerald-300">
                            <input
                              type="checkbox"
                              checked={milestoneClaimed}
                              onChange={(e) => setMilestoneClaimed(e.target.checked)}
                              className="w-3.5 h-3.5 text-emerald-600 rounded"
                            />
                            <span>Claim Gift Today</span>
                          </label>
                        </div>
                      )}
                      {!reaches10 && reaches5 && (
                        <div className="p-2 bg-amber-50 border border-amber-300 rounded-lg text-xs flex items-center justify-between">
                          <span className="font-bold text-amber-950 flex items-center gap-1">
                            <Gift className="w-3.5 h-3.5 text-amber-600" />
                            <span>5th Visit Reached! Small Gift (₹200)</span>
                          </span>
                          <label className="flex items-center gap-1 cursor-pointer font-bold text-amber-900 bg-white px-2 py-0.5 rounded border border-amber-300">
                            <input
                              type="checkbox"
                              checked={milestoneClaimed}
                              onChange={(e) => setMilestoneClaimed(e.target.checked)}
                              className="w-3.5 h-3.5 text-amber-600 rounded"
                            />
                            <span>Claim Gift Today</span>
                          </label>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {customerCreditNotes.length > 0 && (
                  <div className="pt-2 border-t border-indigo-200/60 flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 shadow-2xs">
                      <Wallet className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Store Credit Available:</span>
                      <span className="font-mono font-extrabold text-emerald-950">
                        ₹{totalCustomerCredit.toFixed(2)}
                      </span>
                    </span>

                    {customerCreditNotes.map((cn) => {
                      const isApplied = appliedCreditNote?.code === cn.code;
                      return (
                        <div key={cn.id} className="flex items-center gap-1">
                          {isApplied ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-white border border-emerald-300 px-2 py-0.5 rounded shadow-2xs">
                              <Check className="w-3 h-3 text-emerald-700" />
                              <span className="font-mono">{cn.code}</span>
                              <span>Applied (-₹{cartSummary.creditNoteDiscountAmount.toFixed(2)})</span>
                              <button
                                type="button"
                                onClick={removeCreditNote}
                                className="text-rose-600 hover:text-rose-800 text-[10px] ml-1 font-bold underline cursor-pointer"
                                title="Remove this credit note"
                              >
                                Remove
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleApplyCreditNoteDirect(cn.code)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-2.5 py-0.5 rounded shadow-2xs transition-colors cursor-pointer"
                              title={`Redeem ${cn.code} (Remaining: ₹${cn.remainingAmount})`}
                            >
                              <span>Apply {cn.code} (₹{cn.remainingAmount})</span>
                            </button>
                          )}
                        </div>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setIsCreditNoteModalOpen(true)}
                      className="text-[11px] text-indigo-700 hover:text-indigo-900 font-semibold underline cursor-pointer ml-1"
                    >
                      View Details →
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    value={customerSearch}
                    onFocus={() => setIsCustomerSearchOpen(true)}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setIsCustomerSearchOpen(true);
                    }}
                    placeholder="Attach Customer: Search by mobile number or name (or press F8)..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />

                  {/* Customer Quick Search Dropdown */}
                  {isCustomerSearchOpen && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-30 divide-y divide-slate-100 max-h-48 overflow-y-auto">
                      <div className="p-2 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500 font-medium">
                        <span>Select customer to link loyalty rewards:</span>
                        <button
                          onClick={() => setIsCustomerSearchOpen(false)}
                          className="text-slate-400 hover:text-slate-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {filteredCustomerList.map((cust) => {
                        const custCredit = getCustomerCreditBalance(cust);
                        return (
                          <div
                            key={cust.id}
                            onClick={() => {
                              setSelectedCustomerId(cust.id);
                              setIsCustomerSearchOpen(false);
                              setCustomerSearch('');
                            }}
                            className="p-2.5 text-xs hover:bg-indigo-50/70 cursor-pointer flex items-center justify-between transition-colors"
                          >
                            <div>
                              <span className="font-bold text-slate-800">{cust.name}</span>
                              <span className="font-mono text-slate-500 ml-2">({cust.phone})</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {custCredit > 0 && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1 font-mono shadow-2xs">
                                  <Wallet className="w-2.5 h-2.5" />
                                  <span>₹{custCredit.toFixed(0)} Credit</span>
                                </span>
                              )}
                              <div className="text-[11px] font-mono text-indigo-700 flex items-center gap-1 font-semibold">
                                <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                                <span>{cust.loyaltyPoints} pts</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setIsNewCustomerModalOpen(true)}
                  className="px-3 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg flex items-center gap-1.5 border border-indigo-200 shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>+ New Customer</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. PRODUCT SEARCH & BARCODE SCANNER BAR */}
      <div className={`${selectedCustomer ? 'lg:col-span-9' : 'lg:col-span-5'} bg-white p-3 rounded-xl border border-slate-200 shadow-xs relative flex flex-col justify-center`}>
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchFocused(true);
              }}
              onKeyDown={handleSearchKeyDown}
              placeholder="Scan garment barcode or type shirt, denim, SKU... (Enter to add)"
              className="w-full pl-9 pr-4 py-2 text-sm sm:text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setCustomItemInitialName(searchQuery.trim());
              setIsCustomItemModalOpen(true);
            }}
            title="Add Custom / Miscellaneous Item with just Name and Sale Price (F7)"
            className="px-3 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 active:bg-indigo-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-2xs"
          >
            <PlusCircle className="w-4 h-4 text-indigo-600" />
            <span>+ Custom Item</span>
            <kbd className="hidden sm:inline-block px-1 py-0.2 text-[9px] font-mono bg-white border border-indigo-200 text-indigo-600 rounded font-bold">
              F7
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setIsCameraScannerOpen(true)}
            title="Scan Garment Barcode / QR Code with Device Camera"
            className="px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 shadow-xs"
          >
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">Camera Scanner</span>
          </button>

          {scanFeedback && (
            <div className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5 shrink-0 animate-fade-in">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>{scanFeedback}</span>
            </div>
          )}
        </div>

        {/* Live Search Autocomplete Dropdown */}
        {isSearchFocused && searchResults.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-slate-100">
            <div className="p-2 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500 font-medium">
              <span>Matching catalog garments ({searchResults.length} results):</span>
              <button
                onClick={() => setIsSearchFocused(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
              {searchResults.map((p) => (
                <div
                  key={p.id}
                  onClick={() => handleSelectSearchResult(p)}
                  className="p-2.5 hover:bg-indigo-50/60 cursor-pointer flex items-center justify-between gap-3 text-xs transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {p.imageUrl && (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                      />
                    )}
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded shrink-0">
                      {p.size}
                    </span>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 truncate">{p.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        {p.sku} · {p.color} · Barcode: {p.barcode}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-bold font-mono text-slate-900">₹{p.sellingPrice}</div>
                      <div className="text-[10px] text-slate-400">
                        {p.stock > 0 ? `${p.stock} in stock` : 'Out of Stock'}
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectSearchResult(p);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-md flex items-center gap-1 shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              ))}

              {/* Option to add custom item with current query */}
              {searchQuery.trim() && (
                <div
                  onClick={() => {
                    setCustomItemInitialName(searchQuery.trim());
                    setIsCustomItemModalOpen(true);
                    setIsSearchFocused(false);
                  }}
                  className="p-2.5 bg-indigo-50/80 hover:bg-indigo-100 cursor-pointer flex items-center justify-between text-xs text-indigo-950 font-bold transition-colors border-t border-indigo-100"
                >
                  <div className="flex items-center gap-2">
                    <PlusCircle className="w-4 h-4 text-indigo-600" />
                    <span>Add <strong>"{searchQuery}"</strong> as Custom Item (Sale Price)</span>
                  </div>
                  <span className="text-[10px] font-mono bg-white border border-indigo-300 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                    F7
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Live Search: Zero Results Fallback Prompt */}
        {isSearchFocused && searchQuery.trim() && searchResults.length === 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-30 p-3 text-xs animate-fade-in">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span>No catalog garments match "{searchQuery}".</span>
              <button
                onClick={() => setIsSearchFocused(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setCustomItemInitialName(searchQuery.trim());
                setIsCustomItemModalOpen(true);
                setIsSearchFocused(false);
              }}
              className="w-full py-2.5 px-3 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg flex items-center justify-between transition-colors cursor-pointer shadow-2xs"
            >
              <div className="flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-indigo-600" />
                <span>Add <strong>"{searchQuery}"</strong> as Custom Item with Sale Price</span>
              </div>
              <span className="text-[10px] font-mono bg-white border border-indigo-200 text-indigo-700 px-1.5 py-0.5 rounded font-bold">
                Enter / F7
              </span>
            </button>
          </div>
        )}
      </div>

      {/* 3B. EDITABLE BILL / INVOICE NO. (Right of search line) */}
      <div className="lg:col-span-3 bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-600 shrink-0">Bill / Inv No:</span>
        {isEditingInvoiceNo ? (
          <div className="flex items-center gap-1 flex-1 justify-end min-w-0">
            <input
              type="text"
              value={customInvoiceNumber}
              onChange={(e) => setCustomInvoiceNumber(e.target.value)}
              placeholder={nextAutoInvoiceNumber}
              autoFocus
              className="w-full min-w-[80px] max-w-[130px] px-2 py-1.5 text-xs font-mono font-bold bg-slate-50 border border-indigo-400 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-900"
            />
            <button
              type="button"
              onClick={() => setIsEditingInvoiceNo(false)}
              className="px-2 py-1.5 text-[11px] font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 cursor-pointer shrink-0"
            >
              Done
            </button>
            {customInvoiceNumber && (
              <button
                type="button"
                onClick={() => {
                  setCustomInvoiceNumber('');
                  setIsEditingInvoiceNo(false);
                }}
                className="px-1.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer shrink-0"
                title="Reset to auto-generated bill number"
              >
                Reset
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-mono font-extrabold text-slate-900 truncate">
              {customInvoiceNumber.trim() || nextAutoInvoiceNumber}
            </span>
            {customInvoiceNumber.trim() && (
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200 shrink-0">
                Manual
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                if (!customInvoiceNumber) {
                  setCustomInvoiceNumber(nextAutoInvoiceNumber);
                }
                setIsEditingInvoiceNo(true);
              }}
              className="p-1.5 text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-lg transition-colors cursor-pointer shrink-0"
              title="Manually edit Invoice / Bill No."
            >
              <PenTool className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
      </div>

      {/* 4. MAIN WORKSPACE: ADDED STOCK TABLE (LEFT 8 COLS) + CHECKOUT / TOTALS (RIGHT 4 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ADDED STOCK TABLE */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden">
          {/* Table Header Strip */}
          <div className="p-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-slate-50">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-slate-700" />
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Current Bill Stock Items ({cart.reduce((s, i) => s + i.quantity, 0)} Units)
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
              {/* View Mode Switcher: Tiles (Default on Mobile) vs Table */}
              {cart.length > 0 && (
                <div className="flex items-center bg-slate-200/90 p-0.5 rounded-lg text-xs font-semibold shrink-0">
                  <button
                    type="button"
                    onClick={() => setCartDisplayMode('tiles')}
                    title="Switch to Tile View"
                    className={`px-2 sm:px-2.5 py-1 rounded-md flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                      cartDisplayMode === 'tiles'
                        ? 'bg-white text-indigo-700 font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Tiles</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCartDisplayMode('table')}
                    title="Switch to Table View"
                    className={`px-2 sm:px-2.5 py-1 rounded-md flex items-center gap-1 sm:gap-1.5 transition-all cursor-pointer ${
                      cartDisplayMode === 'table'
                        ? 'bg-white text-indigo-700 font-bold shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <List className="w-3.5 h-3.5" />
                    <span className="text-[11px]">Table</span>
                  </button>
                </div>
              )}

              {/* Held / Parked Carts Button */}
              <button
                type="button"
                onClick={() => setIsParkModalOpen(true)}
                className={`text-xs px-2 sm:px-2.5 py-1 rounded-md font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer border shrink-0 ${
                  parkedCarts.length > 0
                    ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
                title="View held/parked customer bills"
              >
                <Layers className="w-3.5 h-3.5 text-amber-600" />
                <span>Held<span className="hidden sm:inline"> Bills</span></span>
                {parkedCarts.length > 0 && (
                  <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-bold">
                    {parkedCarts.length}
                  </span>
                )}
              </button>

              {/* Customer Display Dual Screen Trigger Button */}
              <button
                type="button"
                onClick={openCustomerDisplayWindow}
                className="text-xs px-2 sm:px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 sm:gap-1.5 bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200 transition-colors cursor-pointer shadow-2xs shrink-0"
                title="Open secondary customer-facing display screen (drag to second monitor or customer tablet)"
              >
                <Tv className="w-3.5 h-3.5 text-indigo-600" />
                <span>Customer<span className="hidden sm:inline"> Screen</span></span>
              </button>

              <button
                type="button"
                onClick={() => setIsGiftVoucherModalOpen(true)}
                className="text-xs px-2 sm:px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 sm:gap-1.5 bg-white text-amber-800 hover:bg-amber-50 border border-amber-200 transition-colors cursor-pointer shadow-2xs shrink-0"
                title="Issue and manage store gift cards & vouchers"
              >
                <Gift className="w-3.5 h-3.5 text-amber-600" />
                <span>Gift<span className="hidden sm:inline"> Cards</span></span>
              </button>

              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const initial: Record<string, number> = {};
                    posReturnItems.forEach((r) => {
                      initial[r.key] = r.returnQty;
                    });
                    setReturnModalSelection(initial);
                    setIsReturnModalOpen(true);
                  }}
                  className="text-xs px-2 sm:px-2.5 py-1 rounded-md font-semibold flex items-center gap-1 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer shadow-2xs shrink-0"
                  title="Return an item from customer's past 3 bills & subtract from this bill"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                  <span>Return<span className="hidden sm:inline"> Item</span></span>
                </button>
              )}

              {/* Hold Current Cart Button */}
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsHoldCartPromptOpen(true)}
                  className="text-xs px-2 sm:px-2.5 py-1 rounded-md font-medium flex items-center gap-1 sm:gap-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 transition-colors cursor-pointer shadow-2xs shrink-0"
                  title="Put current cart on hold to serve next customer (F6)"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Hold<span className="hidden sm:inline"> Bill</span> (F6)</span>
                </button>
              )}

              {/* Clear All Items Button */}
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearCartWithGuard}
                  className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 px-1.5 sm:px-2 py-1 rounded hover:bg-rose-50 cursor-pointer shrink-0"
                  title="Void active cart (Manager approval required for cashier)"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {/* Quick Parked Carts Strip */}
          {parkedCarts.length > 0 && (
            <div className="bg-amber-50/70 border-b border-amber-200/80 px-3 py-1.5 flex items-center gap-2 overflow-x-auto text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1 shrink-0">
                <Bookmark className="w-3 h-3 text-amber-600" />
                On Hold:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {parkedCarts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-1.5 bg-white border border-amber-200 rounded-md px-2 py-0.5 shadow-2xs text-[11px] shrink-0"
                  >
                    <span className="font-semibold text-slate-800">{p.label}</span>
                    <span className="text-slate-400 font-mono">({p.items.length} pcs · ₹{p.grandTotal.toFixed(0)})</span>
                    <button
                      type="button"
                      onClick={() => handleRecallTicket(p.id)}
                      className="ml-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-1.5 py-0.2 rounded cursor-pointer"
                    >
                      Resume
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Table Body */}
          <div className="overflow-x-auto flex-1 min-h-[340px]">
            {cart.length === 0 ? (
              <div className="h-full py-16 flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
                <ShoppingCart className="w-10 h-10 stroke-1 text-slate-300" />
                <div className="text-xs font-semibold text-slate-600">
                  No garments added to this bill yet.
                </div>
                <p className="text-[11px] text-slate-400 max-w-sm">
                  Scan a garment barcode with your barcode reader, or type garment name / SKU in the search bar above to add items.
                </p>
                <div className="mt-2 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomItemInitialName('');
                      setIsCustomItemModalOpen(true);
                    }}
                    className="w-52 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer shadow-2xs"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>Add Custom Item (F7)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const initial: Record<string, number> = {};
                      posReturnItems.forEach((r) => {
                        initial[r.key] = r.returnQty;
                      });
                      setReturnModalSelection(initial);
                      setIsReturnModalOpen(true);
                    }}
                    className="w-52 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer shadow-2xs"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>Add Return Item</span>
                  </button>
                </div>
              </div>
            ) : cartDisplayMode === 'table' ? (
              /* Table View (Active when Table mode is selected) */
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase text-[10px] font-bold tracking-wider">
                    <tr>
                      <th className="py-2.5 px-3 text-center w-8">#</th>
                      <th className="py-2.5 px-3">Garment / SKU</th>
                      <th className="py-2.5 px-2">Size / Color</th>
                      <th className="py-2.5 px-3 text-right">{isTaxInclusive ? 'Price (₹)' : 'Rate (₹)'}</th>
                      <th className="py-2.5 px-2 text-center w-28">Quantity</th>
                      <th className="py-2.5 px-2 text-center w-20">Disc %</th>
                      <th className="py-2.5 px-2 text-center">Tailor</th>
                      {activeCompany.type === 'billed' && (
                        <th className="py-2.5 px-2 text-right">{isTaxInclusive ? 'GST (Inc)' : 'GST (+)'}</th>
                      )}
                      <th className="py-2.5 px-3 text-right">Net Amount</th>
                      <th className="py-2.5 px-2 text-center w-10">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {cart.map((item, idx) => {
                      const gross = item.unitPrice * item.quantity;
                      const discount = (gross * item.discountPercent) / 100;
                      const net = gross - discount;
                      const netPerUnit = net / (item.quantity || 1);
                      const itemIsInclusive = item.product.taxInclusive !== undefined ? item.product.taxInclusive : isTaxInclusive;
                      const isDynamicGstActive = activeCompany.type === 'billed' && activeCompany.enableDynamicGarmentGst !== false;
                      let taxRate = activeCompany.type === 'billed' ? item.product.taxRate : 0;
                      if (isDynamicGstActive) {
                        const preTaxPerUnit = itemIsInclusive ? netPerUnit / 1.05 : netPerUnit;
                        taxRate = preTaxPerUnit <= 2500 ? 5 : 18;
                      }
                      let tax = 0;
                      let lineTotal = net;

                      if (activeCompany.type === 'billed') {
                        if (itemIsInclusive) {
                          tax = net - net / (1 + taxRate / 100);
                          lineTotal = net;
                        } else {
                          tax = (net * taxRate) / 100;
                          lineTotal = net + tax;
                        }
                      }

                      return (
                        <tr key={item.product.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 text-center text-slate-400 font-mono text-[11px]">
                            {idx + 1}
                          </td>

                          <td className="py-3 px-3">
                            <div className="flex items-center gap-2.5">
                              {item.product.imageUrl && (
                                <img
                                  src={item.product.imageUrl}
                                  alt={item.product.name}
                                  className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0"
                                />
                              )}
                              <div className="min-w-0">
                            <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5 flex-wrap">
                              <span>{item.product.name}</span>
                              {item.product.id.startsWith('custom-') && (
                                <span className="text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.2 rounded-md">
                                  Custom
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
                              <span className="font-semibold text-slate-700">{item.product.sku}</span>
                              <span>·</span>
                              <span>{item.product.category}</span>
                            </div>
                              </div>
                            </div>
                            {item.alteration?.needed && (
                              <div className="text-[10px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded mt-1 font-medium flex items-center gap-1">
                                <Scissors className="w-3 h-3" />
                                <span>Alteration: {item.alteration.notes}</span>
                              </div>
                            )}
                          </td>

                          <td className="py-3 px-2">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold font-mono text-[10px] px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded">
                                {item.product.size}
                              </span>
                              <span className="text-slate-600 truncate max-w-[90px]">
                                {item.product.color}
                              </span>
                            </div>
                          </td>

                          <td className="py-3 px-3 text-right font-mono text-slate-800">
                            {item.product.id.startsWith('custom-') ? (
                              <div className="flex items-center justify-end gap-1">
                                <span className="text-slate-400 text-[10px]">₹</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={item.unitPrice}
                                  onChange={(e) =>
                                    updateCartItemPrice(
                                      item.product.id,
                                      Math.max(0, parseFloat(e.target.value) || 0)
                                    )
                                  }
                                  className="w-16 py-0.5 text-right font-mono font-bold text-xs border border-amber-300 rounded bg-amber-50/70 focus:bg-white focus:outline-hidden focus:ring-1 focus:ring-amber-500"
                                  title="Edit custom item sale price directly"
                                />
                              </div>
                            ) : (
                              <span>₹{item.unitPrice.toFixed(2)}</span>
                            )}
                          </td>

                          {/* Interactive Quantity Control */}
                          <td className="py-3 px-2">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => updateCartItemQty(item.product.id, item.quantity - 1)}
                                className="w-6 h-6 flex items-center justify-center border border-slate-200 rounded hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) =>
                                  updateCartItemQty(
                                    item.product.id,
                                    Math.max(1, parseInt(e.target.value) || 1)
                                  )
                                }
                                className="w-10 py-0.5 text-center font-mono font-bold text-xs border border-slate-200 rounded bg-white"
                              />
                              <button
                                onClick={() => updateCartItemQty(item.product.id, item.quantity + 1)}
                                className="w-6 h-6 flex items-center justify-center border border-slate-200 rounded hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            {item.product.stock < item.quantity && (
                              <div className="text-[9px] text-rose-600 text-center font-medium mt-0.5">
                                Stock: {item.product.stock}
                              </div>
                            )}
                          </td>

                          {/* Discount % */}
                          <td className="py-3 px-2 text-center">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={item.discountPercent}
                              onChange={(e) =>
                                handleUpdateDiscountWithGuard(
                                  item.product.id,
                                  parseFloat(e.target.value) || 0,
                                  item.product.name
                                )
                              }
                              className="w-14 px-1 py-0.5 border border-slate-200 rounded text-center font-mono text-xs font-semibold"
                            />
                          </td>

                          {/* Tailoring Alteration Action */}
                          <td className="py-3 px-2 text-center">
                            <button
                              onClick={() =>
                                setAlterationModalItem({
                                  productId: item.product.id,
                                  productName: item.product.name,
                                  size: item.product.size,
                                  color: item.product.color,
                                  details: item.alteration || {
                                    needed: false,
                                    notes: 'Shorten length by 1.5 inches',
                                    tailorName: '',
                                    promisedDate: new Date(Date.now() + 86400000)
                                      .toISOString()
                                      .split('T')[0],
                                  },
                                })
                              }
                              title="Attach in-store alteration instructions"
                              className={`p-1.5 rounded transition-colors cursor-pointer ${item.alteration?.needed
                                  ? 'bg-indigo-100 text-indigo-800'
                                  : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
                                }`}
                            >
                              <Scissors className="w-3.5 h-3.5" />
                            </button>
                          </td>

                          {/* GST Tax if billed */}
                          {activeCompany.type === 'billed' && (
                            <td className="py-3 px-2 text-right font-mono text-[11px] text-slate-600">
                              <div>
                                {itemIsInclusive ? (
                                  <span className="text-slate-500">₹{tax.toFixed(2)}</span>
                                ) : (
                                  <span className="text-indigo-600 font-bold">+₹{tax.toFixed(2)}</span>
                                )}
                              </div>
                              <div className="flex items-center justify-end gap-1 text-[9px] text-slate-400 mt-0.5">
                                <span>({taxRate}%)</span>
                                <span className={`text-[8px] px-1 py-0.2 rounded font-semibold ${itemIsInclusive ? 'bg-slate-100 text-slate-600' : 'bg-indigo-50 text-indigo-700'}`}>
                                  {itemIsInclusive ? 'inc' : 'add'}
                                </span>
                                {isDynamicGstActive && (
                                  <span
                                    className={`px-1 py-0.2 rounded font-semibold ${
                                      taxRate === 5
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-indigo-100 text-indigo-800'
                                    }`}
                                    title={taxRate === 5 ? 'Pre-Tax Rate ≤ ₹2,500 (5% GST)' : 'Pre-Tax Rate > ₹2,500 (18% GST)'}
                                  >
                                    {taxRate === 5 ? '≤₹2.5k' : '>₹2.5k'}
                                  </span>
                                )}
                              </div>
                            </td>
                          )}

                          {/* Net Amount */}
                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-900 text-sm">
                            ₹{lineTotal.toFixed(2)}
                          </td>

                          <td className="py-3 px-2 text-center">
                            {canDeletePos && (
                              <button
                                onClick={() => removeFromCart(item.product.id)}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              /* Tile View (Default for Mobile & Tablet screens) */
              <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {cart.map((item, idx) => {
                  const gross = item.unitPrice * item.quantity;
                  const discount = (gross * item.discountPercent) / 100;
                  const net = gross - discount;
                  const netPerUnit = net / (item.quantity || 1);
                  const itemIsInclusive =
                    item.product.taxInclusive !== undefined
                      ? item.product.taxInclusive
                      : isTaxInclusive;
                  const isDynamicGstActive =
                    activeCompany.type === 'billed' &&
                    activeCompany.enableDynamicGarmentGst !== false;
                  let taxRate = activeCompany.type === 'billed' ? item.product.taxRate : 0;
                  if (isDynamicGstActive) {
                    const preTaxPerUnit = itemIsInclusive ? netPerUnit / 1.05 : netPerUnit;
                    taxRate = preTaxPerUnit <= 2500 ? 5 : 18;
                  }
                  let tax = 0;
                  let lineTotal = net;

                  if (activeCompany.type === 'billed') {
                    if (itemIsInclusive) {
                      tax = net - net / (1 + taxRate / 100);
                      lineTotal = net;
                    } else {
                      tax = (net * taxRate) / 100;
                      lineTotal = net + tax;
                    }
                  }

                  return (
                    <div
                      key={item.product.id}
                      className="bg-white rounded-2xl border-2 border-slate-200/90 hover:border-indigo-400 p-3.5 shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between gap-3 relative overflow-hidden"
                    >
                      {/* Row 1: Badges & Delete */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                            #{idx + 1}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-md font-mono font-bold text-xs bg-indigo-50 text-indigo-800 border border-indigo-200 shadow-2xs">
                            Size {item.product.size}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700">
                            {item.product.color}
                          </span>
                        </div>

                        {canDeletePos && (
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id)}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                            title="Remove from cart"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {/* Row 2: Garment Name & Category */}
                      <div>
                        <div className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 flex items-center gap-1.5 flex-wrap">
                          <span>{item.product.name}</span>
                          {item.product.id.startsWith('custom-') && (
                            <span className="text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.2 rounded-md">
                              Custom Item
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-1 flex items-center gap-1.5">
                          <span className="font-semibold text-slate-700">{item.product.sku}</span>
                          <span>·</span>
                          <span>{item.product.category}</span>
                        </div>
                      </div>

                      {/* Row 3: Pricing Strip */}
                      <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                            {isTaxInclusive ? 'Price (Incl. GST)' : 'Rate (+GST)'}
                          </div>
                          <div className="font-mono text-xs font-bold text-slate-700 flex items-center gap-1 mt-0.5">
                            <span>₹{item.unitPrice.toFixed(0)}</span>
                            {activeCompany.type === 'billed' && (
                              <span
                                className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ${
                                  itemIsInclusive
                                    ? 'bg-slate-200 text-slate-700'
                                    : 'bg-indigo-100 text-indigo-800'
                                }`}
                              >
                                {itemIsInclusive ? `${taxRate}% inc` : `+${taxRate}%`}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
                            Line Total
                          </div>
                          <div className="text-base font-black text-slate-900 font-mono leading-tight mt-0.5">
                            ₹{lineTotal.toFixed(2)}
                          </div>
                        </div>
                      </div>

                      {/* Row 4: Controls - Stepper, Disc, Tailor */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                        {/* Stepper */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => updateCartItemQty(item.product.id, item.quantity - 1)}
                            className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 active:scale-95 transition-all cursor-pointer"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              updateCartItemQty(
                                item.product.id,
                                Math.max(1, parseInt(e.target.value) || 1)
                              )
                            }
                            className="w-10 h-8 text-center font-mono font-bold text-xs border border-slate-200 rounded-lg bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => updateCartItemQty(item.product.id, item.quantity + 1)}
                            className="w-8 h-8 flex items-center justify-center border border-slate-200 rounded-lg bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all cursor-pointer"
                            title="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Discount % */}
                        <div className="flex items-center gap-1 text-xs">
                          <span className="text-slate-500 text-[11px] font-medium">Disc%:</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={item.discountPercent}
                            onChange={(e) =>
                              handleUpdateDiscountWithGuard(
                                item.product.id,
                                parseFloat(e.target.value) || 0,
                                item.product.name
                              )
                            }
                            className="w-11 h-8 px-1 border border-slate-200 rounded-lg text-center font-mono text-xs font-semibold bg-white"
                          />
                        </div>

                        {/* Tailoring Button */}
                        <button
                          type="button"
                          onClick={() =>
                            setAlterationModalItem({
                              productId: item.product.id,
                              productName: item.product.name,
                              size: item.product.size,
                              color: item.product.color,
                              details: item.alteration || {
                                needed: false,
                                notes: 'Shorten length by 1.5 inches',
                                tailorName: '',
                                promisedDate: new Date(Date.now() + 86400000)
                                  .toISOString()
                                  .split('T')[0],
                              },
                            })
                          }
                          className={`h-8 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer border ${
                            item.alteration?.needed
                              ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Scissors className="w-3.5 h-3.5 text-indigo-600" />
                          <span>{item.alteration?.needed ? 'Tailored' : 'Alter'}</span>
                        </button>
                      </div>

                      {/* Row 5: Tailoring Notes Strip (if any) */}
                      {item.alteration?.needed && (
                        <div className="text-[10px] text-indigo-800 bg-indigo-50/70 border border-indigo-200 px-2.5 py-1.5 rounded-lg flex items-center justify-between">
                          <div className="flex items-center gap-1.5 truncate">
                            <Scissors className="w-3 h-3 text-indigo-600 shrink-0" />
                            <span className="truncate">Notes: {item.alteration.notes}</span>
                          </div>
                          <span className="font-mono text-slate-500 shrink-0 ml-1">
                            Due: {item.alteration.promisedDate}
                          </span>
                        </div>
                      )}

                      {/* Out of Stock Warning */}
                      {item.product.stock < item.quantity && (
                        <div className="text-[10px] text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>
                            Available stock: {item.product.stock} (Short by{' '}
                            {item.quantity - item.product.stock})
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Keyboard Shortcuts Footer Strip */}
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 hidden sm:flex flex-wrap items-center justify-between text-[11px] text-slate-500 font-mono">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white border border-slate-300 rounded font-bold text-[10px]">F2</kbd> / <kbd className="px-1 py-0.5 bg-white border border-slate-300 rounded font-bold text-[10px]">/</kbd> Search
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white border border-slate-300 rounded font-bold text-[10px]">F4</kbd> Tender Mode
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white border border-slate-300 rounded font-bold text-[10px]">F7</kbd> Custom Item
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 bg-white border border-slate-300 rounded font-bold text-[10px]">Ctrl+Enter</kbd> Print Bill
              </span>
            </div>
            <div className="text-slate-400 font-sans">
              Press Enter in search bar to auto-add item
            </div>
          </div>
        </div>

        {/* CHECKOUT & FINANCIAL SUMMARY PANEL (RIGHT 4 COLS) */}
        <div id="pos-checkout-section" className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2">
              Bill Summary & Settlement
            </h3>

            {/* Active Promotional Offer Banner */}
            {cartSummary.eligiblePromoRule && cartSummary.eligiblePromoDiscount > 0 && (
              <div
                className={`p-2.5 rounded-lg flex items-center justify-between gap-2 text-xs border ${
                  isPromoApplied
                    ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-300'
                    : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-300'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div
                    className={`w-6 h-6 rounded-full text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs ${
                      isPromoApplied ? 'bg-emerald-600' : 'bg-amber-600'
                    }`}
                  >
                    %
                  </div>
                  <div className="min-w-0">
                    <div
                      className={`font-bold flex items-center gap-1.5 flex-wrap ${
                        isPromoApplied ? 'text-emerald-950' : 'text-amber-950'
                      }`}
                    >
                      <span className="truncate">{cartSummary.eligiblePromoRule.title}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                          isPromoApplied
                            ? 'bg-emerald-200 text-emerald-900'
                            : 'bg-amber-200 text-amber-900'
                        }`}
                      >
                        {isPromoApplied ? 'APPLIED' : 'ELIGIBLE'}
                      </span>
                    </div>
                    <div
                      className={`text-[10px] font-sans ${
                        isPromoApplied ? 'text-emerald-700' : 'text-amber-800'
                      }`}
                    >
                      {cartSummary.promoExplanation}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className={`text-right font-mono font-bold ${
                      isPromoApplied ? 'text-emerald-800' : 'text-amber-900'
                    }`}
                  >
                    -₹{cartSummary.eligiblePromoDiscount.toFixed(0)}
                  </div>
                  {isPromoApplied ? (
                    <button
                      type="button"
                      onClick={() => setIsPromoApplied(false)}
                      className="px-2 py-1 text-[10px] font-bold rounded bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsPromoApplied(true)}
                      className="px-2.5 py-1 text-[10px] font-bold rounded bg-amber-600 hover:bg-amber-700 text-white shadow-xs cursor-pointer"
                    >
                      Apply Offer
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Calculations Breakdown */}
            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items):</span>
                <span>₹{cartSummary.subtotal.toFixed(2)}</span>
              </div>

              {cartSummary.discounts > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>Item Discounts:</span>
                  <span>-₹{cartSummary.discounts.toFixed(2)}</span>
                </div>
              )}

              {cartSummary.promoDiscountAmount > 0 && (
                <div className="flex justify-between text-emerald-800 font-semibold bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Offer ({cartSummary.appliedPromoRule?.title}):</span>
                  </span>
                  <span className="font-bold font-mono text-emerald-700">-₹{cartSummary.promoDiscountAmount.toFixed(2)}</span>
                </div>
              )}

              {cartSummary.loyaltyDiscountAmount > 0 && (
                <div className="flex justify-between text-indigo-700 font-semibold">
                  <span>Loyalty Discount ({redeemedPoints} pts):</span>
                  <span>-₹{cartSummary.loyaltyDiscountAmount.toFixed(2)}</span>
                </div>
              )}

              {posReturnItems.length > 0 && (
                <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 space-y-1">
                  <div className="flex justify-between text-rose-800 font-bold">
                    <span>Return Item(s) Subtracted:</span>
                    <span>-₹{cartSummary.returnDeductionAmount.toFixed(2)}</span>
                  </div>
                  {posReturnItems.map((r) => (
                    <div key={r.key} className="flex items-center justify-between text-[10px] text-rose-700">
                      <span className="truncate">
                        {r.returnQty}x {r.itemName} (#{r.invoiceNumber})
                      </span>
                      <button
                        type="button"
                        onClick={() => setPosReturnItems((prev) => prev.filter((x) => x.key !== r.key))}
                        className="text-rose-600 hover:text-rose-900 font-bold underline ml-2 cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {appliedCoupon && (
                <div className="flex justify-between text-indigo-700 font-semibold">
                  <span className="flex items-center gap-1">
                    <span>Coupon ({appliedCoupon.code}):</span>
                    <button
                      onClick={removeCoupon}
                      className="text-rose-500 hover:text-rose-700 text-[10px]"
                    >
                      (remove)
                    </button>
                  </span>
                  <span>-₹{cartSummary.couponDiscountAmount.toFixed(2)}</span>
                </div>
              )}

              {appliedCreditNote && (
                <div className="flex justify-between text-indigo-700 font-semibold">
                  <span className="flex items-center gap-1">
                    <span>Credit Note ({appliedCreditNote.code}):</span>
                    <button
                      onClick={removeCreditNote}
                      className="text-rose-500 hover:text-rose-700 text-[10px]"
                    >
                      (remove)
                    </button>
                  </span>
                  <span>-₹{cartSummary.creditNoteDiscountAmount.toFixed(2)}</span>
                </div>
              )}

              {cartSummary.appliedGiftVoucher && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span className="flex items-center gap-1">
                    <span>Gift Card ({cartSummary.appliedGiftVoucher.code}):</span>
                    <button
                      onClick={() => setAppliedGiftCode(null)}
                      className="text-rose-500 hover:text-rose-700 text-[10px] cursor-pointer"
                    >
                      (remove)
                    </button>
                  </span>
                  <span className="font-mono font-bold">-₹{cartSummary.giftVoucherDiscountAmount.toFixed(2)}</span>
                </div>
              )}

              {activeCompany.type === 'billed' ? (
                <div className="space-y-1 bg-slate-50/80 p-2 rounded-lg border border-slate-200">
                  <div className="flex justify-between text-slate-700 font-medium">
                    <span className="flex items-center gap-1.5">
                      <span>GST (CGST + SGST):</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold border ${
                        isTaxInclusive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                      }`}>
                        {isTaxInclusive ? 'Included in Price' : 'Added Separately'}
                      </span>
                    </span>
                    <span className={`font-mono ${isTaxInclusive ? 'text-slate-600' : 'text-indigo-600 font-bold'}`}>
                      {isTaxInclusive ? `(₹${cartSummary.taxes.toFixed(2)})` : `+₹${cartSummary.taxes.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500 flex justify-between font-mono pt-0.5 border-t border-slate-200/60">
                    <span>Taxable Base: ₹{cartSummary.taxableAmount.toFixed(2)}</span>
                    <span>CGST: ₹{(cartSummary.taxes / 2).toFixed(2)} | SGST: ₹{(cartSummary.taxes / 2).toFixed(2)}</span>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between text-emerald-700 text-[11px] font-sans font-medium">
                  <span>Retail Cash Memo (0% Tax):</span>
                  <span>₹0.00</span>
                </div>
              )}

              <div className="flex justify-between text-lg font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>Net Payable:</span>
                <span>₹{cartSummary.grandTotal.toFixed(2)}</span>
              </div>

              {selectedCustomer && (
                <div className="text-[10px] text-indigo-700 font-sans flex items-center justify-end gap-1 font-medium pt-0.5">
                  <Sparkles className="w-3 h-3 text-amber-500 fill-amber-500" />
                  <span>Customer earns +{cartSummary.pointsEarnedOnThisBill} loyalty pts</span>
                </div>
              )}
            </div>

            {/* Applied Credit Note Active Card */}
            {appliedCreditNote && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-lg text-xs space-y-1.5 animate-in fade-in">
                <div className="flex items-center justify-between font-bold text-emerald-950">
                  <span className="flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-emerald-600" />
                    <span>Credit Note Applied: <strong className="font-mono">{appliedCreditNote.code}</strong></span>
                  </span>
                  <button
                    type="button"
                    onClick={removeCreditNote}
                    className="text-rose-600 hover:text-rose-800 text-[11px] font-semibold underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex justify-between text-emerald-800 text-[11px]">
                  <span>Applied discount on this bill:</span>
                  <span className="font-mono font-bold">-₹{cartSummary.creditNoteDiscountAmount.toFixed(2)}</span>
                </div>
                {appliedCreditNote.remainingAmount > cartSummary.creditNoteDiscountAmount && (
                  <div className="text-[10px] text-emerald-700 italic border-t border-emerald-200/70 pt-1">
                    ₹{(appliedCreditNote.remainingAmount - cartSummary.creditNoteDiscountAmount).toFixed(2)} balance will remain on voucher after this checkout.
                  </div>
                )}
              </div>
            )}

            {/* Applied Gift Voucher Active Card */}
            {cartSummary.appliedGiftVoucher && (
              <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-lg text-xs space-y-1.5 animate-in fade-in">
                <div className="flex items-center justify-between font-bold text-amber-950">
                  <span className="flex items-center gap-1.5">
                    <Gift className="w-4 h-4 text-amber-600" />
                    <span>Gift Card Applied: <strong className="font-mono">{cartSummary.appliedGiftVoucher.code}</strong></span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setAppliedGiftCode(null)}
                    className="text-rose-600 hover:text-rose-800 text-[11px] font-semibold underline cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <div className="flex justify-between text-amber-800 text-[11px]">
                  <span>Applied discount on this bill:</span>
                  <span className="font-mono font-bold">-₹{cartSummary.giftVoucherDiscountAmount.toFixed(2)}</span>
                </div>
                {cartSummary.appliedGiftVoucher.currentBalance > cartSummary.giftVoucherDiscountAmount && (
                  <div className="text-[10px] text-amber-700 italic border-t border-amber-200/70 pt-1">
                    ₹{(cartSummary.appliedGiftVoucher.currentBalance - cartSummary.giftVoucherDiscountAmount).toFixed(2)} balance will remain on card after this checkout.
                  </div>
                )}
              </div>
            )}

            {/* Quick 1-Click Available Credit Note Alert (if customer has active notes and not yet applied) */}
            {customerCreditNotes.length > 0 && !appliedCreditNote && (
              <div className="p-2.5 bg-emerald-50/90 border border-emerald-300 rounded-lg flex items-center justify-between gap-2 text-xs animate-in fade-in">
                <div>
                  <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Wallet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Credit Note Available:</span>
                    <strong className="font-mono text-emerald-700">₹{totalCustomerCredit.toFixed(2)}</strong>
                  </div>
                  <div className="text-[11px] text-emerald-800 font-mono mt-0.5">
                    {customerCreditNotes[0].code} · Bal: ₹{customerCreditNotes[0].remainingAmount}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApplyCreditNoteDirect(customerCreditNotes[0].code)}
                    className="px-2.5 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-md shadow-xs transition-colors cursor-pointer"
                  >
                    Apply (₹{customerCreditNotes[0].remainingAmount})
                  </button>
                  {customerCreditNotes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setIsCreditNoteModalOpen(true)}
                      className="px-2 py-1 text-[11px] font-semibold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-md cursor-pointer"
                      title="View all available vouchers"
                    >
                      +{customerCreditNotes.length - 1}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Promo Codes & Store Credit Voucher Input Toggle */}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsPromoOpen(!isPromoOpen)}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  <span>{isPromoOpen ? 'Hide Coupons & Vouchers' : '+ Apply Coupon or Credit Note'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCreditNoteModalOpen(true)}
                  className="text-[11px] text-slate-500 hover:text-emerald-700 flex items-center gap-1 cursor-pointer font-medium"
                  title="Browse all active credit notes across store"
                >
                  <Wallet className="w-3 h-3 text-emerald-600" />
                  <span>Browse CN ({activeCreditNotes.length})</span>
                </button>
              </div>

              {isPromoOpen && (
                <div className="mt-2 p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5 text-xs">
                  {/* Store Coupons Available (Show First, Never Auto-Apply) */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-indigo-600" />
                        <span>Available Store Coupons:</span>
                      </label>
                      <span className="text-[10px] text-slate-400 font-medium">Click Apply to confirm</span>
                    </div>

                    <div className="space-y-1.5 mb-2.5">
                      {INITIAL_COUPONS.map((cpn) => {
                        const isApplied = appliedCoupon?.code === cpn.code;
                        const isEligible = cartSummary.subtotal >= cpn.minBillAmount;
                        const shortAmount = Math.max(0, cpn.minBillAmount - cartSummary.subtotal);
                        return (
                          <div
                            key={cpn.code}
                            className={`p-2 rounded-lg border text-xs transition-colors ${
                              isApplied
                                ? 'bg-indigo-50/80 border-indigo-300 ring-1 ring-indigo-200'
                                : isEligible
                                ? 'bg-white border-slate-200 hover:border-indigo-300'
                                : 'bg-slate-50 border-slate-200 opacity-60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200 text-[10px]">
                                    {cpn.code}
                                  </span>
                                  <span className="font-bold text-slate-800 text-[11px]">
                                    {cpn.discountType === 'percentage'
                                      ? `${cpn.discountValue}% OFF`
                                      : `₹${cpn.discountValue} OFF`}
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-500 mt-0.5 truncate">
                                  {cpn.description}
                                </p>
                              </div>
                              <div className="shrink-0">
                                {isApplied ? (
                                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200">
                                    Applied ✓
                                  </span>
                                ) : isEligible ? (
                                  <button
                                    type="button"
                                    onClick={() => handleApplyCouponDirect(cpn.code)}
                                    className="px-2.5 py-1 text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded cursor-pointer shadow-2xs"
                                  >
                                    Apply
                                  </button>
                                ) : (
                                  <span className="text-[9px] text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded">
                                    Min ₹{cpn.minBillAmount} (short ₹{Math.round(shortAmount)})
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Or enter custom code */}
                    <label className="block text-[10px] font-semibold text-slate-500 mb-1">
                      Or Enter Custom Coupon Code:
                    </label>
                    <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="WELCOME10, FESTIVE20"
                        className="w-full px-2 py-1 text-xs bg-white border border-slate-200 rounded font-mono uppercase"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {couponError && (
                      <div className="text-[10px] text-rose-600 mt-0.5">{couponError}</div>
                    )}
                  </div>

                  {/* Store Credit Note Section */}
                  <div className="pt-1 border-t border-slate-200/60">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Wallet className="w-3 h-3 text-emerald-600" />
                        <span>Redeem Store Credit Note:</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsCreditNoteModalOpen(true)}
                        className="text-[10px] font-bold text-emerald-700 hover:text-emerald-900 underline cursor-pointer"
                      >
                        Browse All ({activeCreditNotes.length}) →
                      </button>
                    </div>

                    {/* Customer's matching credit notes list */}
                    {customerCreditNotes.length > 0 && (
                      <div className="space-y-1.5 mb-2 bg-emerald-50/70 p-2 rounded-lg border border-emerald-200">
                        <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wide block">
                          Available for {selectedCustomer?.name || 'Customer'}:
                        </span>
                        {customerCreditNotes.map((cn) => {
                          const isApplied = appliedCreditNote?.code === cn.code;
                          return (
                            <div
                              key={cn.id}
                              className="flex items-center justify-between p-1.5 rounded bg-white border border-emerald-200 text-xs"
                            >
                              <div>
                                <span className="font-mono font-bold text-indigo-700 mr-2">{cn.code}</span>
                                <span className="font-mono text-emerald-700 font-bold">₹{cn.remainingAmount}</span>
                                <span className="text-[10px] text-slate-400 ml-1">· Exp: {cn.expiryDate}</span>
                              </div>
                              {isApplied ? (
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                  Applied ✓
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleApplyCreditNoteDirect(cn.code)}
                                  className="px-2 py-0.5 text-[10px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded cursor-pointer shadow-2xs"
                                >
                                  Apply
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <form onSubmit={handleApplyCreditNote} className="flex gap-1.5">
                      <input
                        type="text"
                        value={creditNoteInput}
                        onChange={(e) => setCreditNoteInput(e.target.value.toUpperCase())}
                        placeholder="e.g. CN-1042"
                        className="w-full px-2 py-1 text-xs bg-white border border-slate-200 rounded font-mono uppercase"
                      />
                      <button
                        type="submit"
                        className="px-2.5 py-1 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded shrink-0 cursor-pointer"
                      >
                        Redeem
                      </button>
                    </form>
                    {creditNoteError && (
                      <div className="text-[10px] text-rose-600 mt-0.5">{creditNoteError}</div>
                    )}
                  </div>

                  {/* Digital Gift Card Section */}
                  <div className="pt-2 border-t border-slate-200/60">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                        <Gift className="w-3 h-3 text-amber-600" />
                        <span>Redeem Gift Card:</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsGiftVoucherModalOpen(true)}
                        className="text-[10px] font-bold text-indigo-700 hover:text-indigo-900 underline cursor-pointer"
                      >
                        Browse / Issue ({giftVouchers.length}) →
                      </button>
                    </div>

                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={giftCardInput}
                        onChange={(e) => setGiftCardInput(e.target.value.toUpperCase())}
                        placeholder="e.g. FANTASY-GIFT-5000"
                        className="w-full px-2 py-1 text-xs bg-white border border-slate-200 rounded font-mono uppercase"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const v = lookupGiftVoucher(giftCardInput.trim());
                          if (v) {
                            if (!v.isActive || v.currentBalance <= 0) {
                              alert(`Gift voucher ${v.code} has ₹0.00 balance.`);
                            } else {
                              setAppliedGiftCode(v.code);
                              setGiftCardInput('');
                            }
                          } else {
                            alert('Gift Card not found. Check code or barcode.');
                          }
                        }}
                        className="px-2.5 py-1 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded shrink-0 cursor-pointer"
                      >
                        Apply Card
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Previous Khata (Credit Due) Settlement Option */}
            {selectedCustomer && customerKhataBalance > 0 && (
              <div
                className={`p-3 rounded-xl border transition-all ${
                  includePreviousKhata
                    ? 'bg-amber-500/10 border-amber-500/50 text-amber-950 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className={`p-1.5 rounded-lg shrink-0 ${includePreviousKhata ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-700'}`}>
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black uppercase tracking-wide">
                          Previous Khata Due:
                        </span>
                        <span className="text-sm font-black font-mono text-rose-600">
                          ₹{customerKhataBalance.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {customerUnpaidKhataSales.length > 0
                          ? `${customerUnpaidKhataSales.length} unpaid bill(s) pending on customer profile`
                          : 'Outstanding credit balance on record'}
                      </p>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer select-none shrink-0 bg-white px-2.5 py-1.5 rounded-lg border border-slate-300 shadow-2xs hover:bg-slate-50">
                    <input
                      type="checkbox"
                      checked={includePreviousKhata}
                      onChange={(e) => setIncludePreviousKhata(e.target.checked)}
                      className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                    <span className="text-xs font-extrabold text-slate-900">
                      Add to Current Bill
                    </span>
                  </label>
                </div>

                {includePreviousKhata && (
                  <div className="mt-2.5 pt-2.5 border-t border-amber-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between text-amber-900 font-semibold text-[11px]">
                      <span>Current Items Total:</span>
                      <span className="font-mono">₹{cartSummary.grandTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-amber-900 font-bold text-[11px]">
                      <span>+ Previous Khata Due Added:</span>
                      <span className="font-mono text-amber-800">+₹{customerKhataBalance.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-emerald-800 font-black text-xs pt-1 border-t border-dashed border-amber-300">
                      <span>Total Amount Payable (Clears All Due):</span>
                      <span className="font-mono text-sm">₹{finalPayableTotal.toFixed(2)}</span>
                    </div>

                    {customerUnpaidKhataSales.length > 0 && (
                      <div className="mt-1 pt-1">
                        <button
                          type="button"
                          onClick={() => setIsKhataDetailsOpen(!isKhataDetailsOpen)}
                          className="text-[10px] font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
                        >
                          {isKhataDetailsOpen ? 'Hide Unpaid Invoices Breakdown ▲' : `View ${customerUnpaidKhataSales.length} Pending Bills Breakdown ▼`}
                        </button>
                        {isKhataDetailsOpen && (
                          <div className="mt-1.5 space-y-1 bg-white p-2 rounded-lg border border-amber-200 text-[10px] font-mono shadow-2xs">
                            {customerUnpaidKhataSales.map((inv, idx) => (
                              <div key={idx} className="flex justify-between items-center text-slate-700">
                                <span>Bill #{inv.invoiceNumber} {inv.date ? `(${new Date(inv.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })})` : ''}</span>
                                <span className="font-bold text-rose-600">₹{inv.amount.toFixed(2)} due</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Payment Mode Selector */}
            <div className="pt-2 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 font-sans">
                Payment Mode (Press F4 to Cycle):
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
                {[
                  { id: 'Cash', icon: Banknote, label: 'Cash' },
                  { id: 'UPI', icon: QrCode, label: 'UPI' },
                  { id: 'Card', icon: CreditCard, label: 'Card' },
                  { id: 'Online', icon: Globe, label: 'Online' },
                  { id: 'Credit', icon: BookOpen, label: 'Khata' },
                  { id: 'Split', icon: Tag, label: 'Split' },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = paymentMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => setPaymentMode(mode.id as any)}
                      className={`py-2 px-0.5 min-h-[46px] rounded-lg border text-xs font-semibold flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${isSelected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-[10px] sm:text-[11px]">{mode.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dedicated Show QR Code & Confirm Payment Controls */}
              {cart.length > 0 && (
                <div className="mt-2.5 flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowQrOnCustomerScreen(true);
                      setIsPosQrModalOpen(true);
                      flashCustomerDisplayNotice('UPI Payment QR Code displayed on Customer Screen 📱');
                    }}
                    className={`flex-1 py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
                      showQrOnCustomerScreen || paymentMode === 'UPI'
                        ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                        : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                    }`}
                    title="Show dynamic UPI Payment QR Code in POS and on Customer Screen"
                  >
                    <QrCode className="w-4 h-4 shrink-0" />
                    <span>{showQrOnCustomerScreen ? 'QR Shown on Customer Screen' : 'Show QR Code'}</span>
                  </button>

                  {(showQrOnCustomerScreen || paymentMode === 'UPI') && (
                    <button
                      type="button"
                      onClick={() => {
                        if (paymentMode !== 'UPI' && paymentMode !== 'Split') {
                          setPaymentMode('UPI');
                        }
                        setShowQrOnCustomerScreen(false);
                        setIsPosQrModalOpen(false);
                        handleCheckout();
                        flashCustomerDisplayNotice('Payment confirmed! Thank You Card & Google Review QR sent to Customer Screen ✓');
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                      title="Confirm payment received, complete sale, and show Thank You + Google Review QR on Customer Screen"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Payment Completed</span>
                    </button>
                  )}
                </div>
              )}

              {customerDisplayNotice && (
                <div className="mt-2 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold flex items-center gap-1.5 animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{customerDisplayNotice}</span>
                </div>
              )}
            </div>

            {/* Cash Calculator if mode is Cash */}
            {paymentMode === 'Cash' && (
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 font-medium">Cash Received:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-slate-500">₹</span>
                    <input
                      type="number"
                      value={cashTendered}
                      onChange={(e) => setCashTendered(e.target.value)}
                      placeholder={finalPayableTotal.toString()}
                      className="w-24 px-2 py-1 text-right font-mono font-bold text-xs border border-slate-200 rounded-md bg-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-1.5">
                  {[finalPayableTotal, 500, 1000, 2000, 5000]
                    .filter((v, i, a) => v >= finalPayableTotal && a.indexOf(v) === i)
                    .slice(0, 4)
                    .map((amount) => (
                      <button
                        key={amount}
                        onClick={() => setCashTendered(amount.toString())}
                        className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-white border border-slate-200 rounded hover:bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        ₹{amount}
                      </button>
                    ))}
                </div>

                {tenderedAmount > 0 && (
                  <div className="flex items-center justify-between pt-1 border-t border-slate-200 font-mono font-bold">
                    <span className="text-slate-600">Change Due:</span>
                    <span className="text-emerald-700 text-sm">₹{changeDue.toFixed(2)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Dynamic UPI Payment QR Code if mode is UPI */}
            {paymentMode === 'UPI' && (
              <div className="space-y-2 animate-in fade-in duration-150">
                <UpiPaymentQr
                  upiId={storeUpiId}
                  payeeName={storeUpiName || activeCompany.name}
                  amount={finalPayableTotal}
                  transactionNote={`${activeCompany.name} Bill`}
                  size={140}
                  className="w-full"
                />
              </div>
            )}

            {/* Split Payment Distribution if mode is Split */}
            {paymentMode === 'Split' && (
              <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-200 space-y-3 text-xs animate-in fade-in">
                <div className="flex items-center justify-between border-b border-indigo-100 pb-2">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-950">
                    <Tag className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Split Payment Distribution</span>
                  </div>
                  <span className="font-mono font-bold text-slate-800">
                    Bill: ₹{finalPayableTotal.toFixed(2)}
                  </span>
                </div>

                {/* Tender Inputs */}
                <div className="space-y-2">
                  {/* Cash */}
                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700 min-w-[70px]">
                      <Banknote className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Cash:</span>
                    </div>
                    <div className="flex items-center gap-1 flex-1 justify-end">
                      <span className="text-slate-400 font-mono">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={splitCash}
                        onChange={(e) => setSplitCash(e.target.value)}
                        placeholder="0"
                        className="w-20 px-2 py-0.5 text-right font-mono font-bold text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => handleFillSplitRemaining('cash')}
                        title="Fill remaining balance into Cash"
                        className="px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded cursor-pointer transition-colors"
                      >
                        + Bal
                      </button>
                    </div>
                  </div>

                  {/* UPI */}
                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700 min-w-[70px]">
                      <QrCode className="w-3.5 h-3.5 text-indigo-600" />
                      <span>UPI:</span>
                    </div>
                    <div className="flex items-center gap-1 flex-1 justify-end">
                      <span className="text-slate-400 font-mono">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={splitUpi}
                        onChange={(e) => setSplitUpi(e.target.value)}
                        placeholder="0"
                        className="w-20 px-2 py-0.5 text-right font-mono font-bold text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => handleFillSplitRemaining('upi')}
                        title="Fill remaining balance into UPI"
                        className="px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded cursor-pointer transition-colors"
                      >
                        + Bal
                      </button>
                    </div>
                  </div>

                  {/* Card */}
                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700 min-w-[70px]">
                      <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                      <span>Card:</span>
                    </div>
                    <div className="flex items-center gap-1 flex-1 justify-end">
                      <span className="text-slate-400 font-mono">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={splitCard}
                        onChange={(e) => setSplitCard(e.target.value)}
                        placeholder="0"
                        className="w-20 px-2 py-0.5 text-right font-mono font-bold text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => handleFillSplitRemaining('card')}
                        title="Fill remaining balance into Card"
                        className="px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded cursor-pointer transition-colors"
                      >
                        + Bal
                      </button>
                    </div>
                  </div>

                  {/* Credit / Khata */}
                  <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-700 min-w-[70px]">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Khata:</span>
                    </div>
                    <div className="flex items-center gap-1 flex-1 justify-end">
                      <span className="text-slate-400 font-mono">₹</span>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        value={splitCredit}
                        onChange={(e) => setSplitCredit(e.target.value)}
                        placeholder="0"
                        className="w-20 px-2 py-0.5 text-right font-mono font-bold text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-hidden"
                      />
                      <button
                        type="button"
                        onClick={() => handleFillSplitRemaining('credit')}
                        title="Fill remaining balance into Khata / Credit"
                        className="px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded cursor-pointer transition-colors"
                      >
                        + Bal
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Split Presets */}
                <div className="flex items-center gap-1 flex-wrap pt-1">
                  <span className="text-[10px] text-slate-500 font-semibold mr-1">Presets:</span>
                  <button
                    type="button"
                    onClick={() => handlePresetSplit('50-cash-upi')}
                    className="px-1.5 py-0.5 text-[10px] font-semibold bg-white hover:bg-indigo-50 border border-indigo-200 rounded text-indigo-800 cursor-pointer transition-colors"
                  >
                    50% Cash + UPI
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetSplit('50-cash-card')}
                    className="px-1.5 py-0.5 text-[10px] font-semibold bg-white hover:bg-indigo-50 border border-indigo-200 rounded text-indigo-800 cursor-pointer transition-colors"
                  >
                    50% Cash + Card
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetSplit('50-upi-card')}
                    className="px-1.5 py-0.5 text-[10px] font-semibold bg-white hover:bg-indigo-50 border border-indigo-200 rounded text-indigo-800 cursor-pointer transition-colors"
                  >
                    50% UPI + Card
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePresetSplit('clear')}
                    className="px-1.5 py-0.5 text-[10px] font-semibold bg-white hover:bg-red-50 border border-slate-200 text-slate-500 hover:text-red-700 rounded cursor-pointer transition-colors ml-auto"
                  >
                    Reset
                  </button>
                </div>

                {/* Status Indicator */}
                <div className="pt-2 border-t border-indigo-100 font-mono text-[11px]">
                  {splitRemaining === 0 && splitAllocatedTotal > 0 ? (
                    <div className="flex items-center justify-between text-emerald-800 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 font-bold">
                      <span className="flex items-center gap-1 font-sans text-xs">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Exact Split Match:
                      </span>
                      <span>₹{splitAllocatedTotal.toFixed(2)}</span>
                    </div>
                  ) : splitRemaining > 0 ? (
                    <div className="flex items-center justify-between text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200 font-bold">
                      <span className="flex items-center gap-1 font-sans text-xs">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                        Remaining to Collect:
                      </span>
                      <span>₹{splitRemaining.toFixed(2)}</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-blue-800 bg-blue-50 px-2 py-1 rounded border border-blue-200 font-bold">
                      <span className="font-sans text-xs">Cash Change Due:</span>
                      <span>₹{splitChangeDue.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Dynamic UPI QR for Split Portion */}
                {splitUpiVal > 0 && (
                  <div className="pt-1">
                    <UpiPaymentQr
                      upiId={storeUpiId}
                      payeeName={storeUpiName || activeCompany.name}
                      amount={splitUpiVal}
                      transactionNote={`${activeCompany.name} Split Bill`}
                      size={120}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Customer Khata Debt & Due Date Box (When Payment Mode is Credit or Split has Credit) */}
            {(paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0)) && (
              <div className="space-y-2 animate-in fade-in duration-150">
                {!selectedCustomer ? (
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-300 text-xs space-y-2">
                    <div className="flex items-center gap-2 font-bold text-amber-900">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Customer Required for Khata / Credit</span>
                    </div>
                    <p className="text-[11px] text-amber-800 leading-snug">
                      Credit / Udhaar sales cannot be assigned to anonymous walk-in shoppers. Please select or add a registered customer with a mobile number.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsCustomerSearchOpen(true)}
                      className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Select / Add Customer (F3)</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 bg-indigo-50/80 rounded-xl border border-indigo-200 text-xs space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold text-indigo-950">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        <span>Customer Khata Summary</span>
                      </div>
                      <span className="text-[10px] font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                        {selectedCustomer.name} · {selectedCustomer.phone}
                      </span>
                    </div>

                    {/* 3-column Ledger balances */}
                    <div className="grid grid-cols-3 gap-1.5 text-center">
                      <div className="bg-white p-2 rounded-lg border border-slate-200">
                        <div className="text-[10px] text-slate-500 font-medium">Existing Khata</div>
                        <div className="font-mono font-bold text-slate-800 text-xs">
                          ₹{(selectedCustomer.outstandingCredit || 0).toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div className="bg-amber-50 p-2 rounded-lg border border-amber-200">
                        <div className="text-[10px] text-amber-700 font-medium">This Bill Credit</div>
                        <div className="font-mono font-bold text-amber-900 text-xs">
                          +₹{(paymentMode === 'Credit' ? cartSummary.grandTotal : splitCreditVal).toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div className="bg-indigo-100/70 p-2 rounded-lg border border-indigo-200">
                        <div className="text-[10px] text-indigo-700 font-medium">New Total Debt</div>
                        <div className="font-mono font-bold text-indigo-950 text-xs">
                          ₹{((selectedCustomer.outstandingCredit || 0) + (paymentMode === 'Credit' ? cartSummary.grandTotal : splitCreditVal)).toLocaleString('en-IN')}
                        </div>
                      </div>
                    </div>

                    {/* Promised Payment Due Date Selector */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          Promised Payment Due:
                        </span>
                        <span className="font-mono text-indigo-700 text-[10px] font-bold">
                          {creditDaysOption === 'custom'
                            ? customDueDate
                            : new Date(Date.now() + (parseInt(creditDaysOption, 10) || 15) * 86400000).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1">
                        {[
                          { id: '7', label: '7 Days' },
                          { id: '15', label: '15 Days' },
                          { id: '30', label: '30 Days' },
                          { id: 'custom', label: 'Custom' },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setCreditDaysOption(opt.id as any)}
                            className={`py-1 text-[11px] font-semibold rounded border transition-colors cursor-pointer ${
                              creditDaysOption === opt.id
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                      {creditDaysOption === 'custom' && (
                        <input
                          type="date"
                          value={customDueDate}
                          onChange={(e) => setCustomDueDate(e.target.value)}
                          min={new Date().toISOString().split('T')[0]}
                          className="w-full mt-1 px-2.5 py-1 text-xs font-mono border border-slate-300 rounded-md bg-white focus:outline-hidden"
                        />
                      )}
                    </div>

                    {/* Optional Credit Notes */}
                    <div>
                      <input
                        type="text"
                        value={creditNotesInput}
                        onChange={(e) => setCreditNotesInput(e.target.value)}
                        placeholder="Khata remark / promise note (optional)..."
                        className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-md bg-white focus:outline-hidden placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Customer Signature Acknowledgment Trigger (shown for credit purchases or existing khata balance) */}
            {((paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0)) ||
              Boolean(selectedCustomer && (selectedCustomer.outstandingCredit || 0) > 0)) &&
              selectedCustomer &&
              !lastCompletedSale && (
                <div className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/60 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className={`p-1.5 rounded-lg shrink-0 ${
                        capturedSignature ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'
                      }`}
                    >
                      <FileSignature className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <div className="font-bold text-slate-800 text-[11px] flex items-center gap-1.5">
                        <span>Customer Khata Signature</span>
                        {capturedSignature ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded-full">
                            Signed ✓
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-slate-500">
                            (Will prompt at checkout)
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">
                        {capturedSignature
                          ? 'Signature ready to print on receipt'
                          : selectedCustomer.outstandingCredit && selectedCustomer.outstandingCredit > 0
                            ? `Debt: ₹${selectedCustomer.outstandingCredit.toLocaleString('en-IN')} · Sign on screen or paper`
                            : 'Sign on touch screen or paper slip'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {capturedSignature ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingCheckoutAfterSign(false);
                            setIsSignatureModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 px-2 py-1 rounded bg-white border border-indigo-200 cursor-pointer shadow-2xs"
                        >
                          Re-sign
                        </button>
                        <button
                          type="button"
                          onClick={() => setCapturedSignature(null)}
                          className="text-[11px] font-semibold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-1.5 py-1 rounded cursor-pointer"
                          title="Clear signature"
                        >
                          Clear
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPendingCheckoutAfterSign(false);
                          setIsSignatureModalOpen(true);
                        }}
                        className="text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 px-2.5 py-1 rounded-md bg-white border border-indigo-300 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                      >
                        <PenTool className="w-3 h-3" />
                        Sign Now
                      </button>
                    )}
                  </div>
                </div>
              )}

            {/* Previous Khata Included Settlement Alert in Checkout Area */}
            {includePreviousKhata && effectiveKhataToAdd > 0 && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-xs space-y-1">
                <div className="flex justify-between font-medium text-slate-700">
                  <span>Current Items Bill:</span>
                  <span className="font-mono">₹{cartSummary.grandTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-amber-900">
                  <span>+ Previous Khata Settled:</span>
                  <span className="font-mono">+₹{effectiveKhataToAdd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-sm text-slate-900 border-t border-amber-200 pt-1">
                  <span>Total Payable:</span>
                  <span className="font-mono text-emerald-700">₹{finalPayableTotal.toFixed(2)}</span>
                </div>
                <div className="text-[10.5px] text-emerald-700 font-bold flex items-center gap-1 pt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Clears customer's entire previous debt to ₹0.00!</span>
                </div>
              </div>
            )}

            {/* Complete Sale Button OR Start Next Sale Button */}
            {lastCompletedSale ? (
              <div className="space-y-2">
                <button
                  onClick={startNextSale}
                  className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-extrabold text-sm rounded-xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <PlusCircle className="w-5 h-5" />
                  <span>Start Next Sale</span>
                </button>
                <button
                  onClick={() => {
                    setActiveReceipt(lastCompletedSale);
                    setIsReceiptModalOpen(true);
                  }}
                  className="w-full py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>Reprint Last Bill ({lastCompletedSale.invoiceNumber})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    broadcastCompletedToCustomerScreen(lastCompletedSale);
                    flashCustomerDisplayNotice('Thank You Card & Google Review QR shown on Customer Screen ✓');
                  }}
                  className="w-full py-2 px-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>Show Thank You &amp; Google Review QR on Screen</span>
                </button>
              </div>
            ) : (
              <button
                onClick={handleCheckout}
                disabled={
                  !canAddPos ||
                  cart.length === 0 ||
                  (paymentMode === 'Split' &&
                    finalPayableTotal > 0 &&
                    splitAllocatedTotal < finalPayableTotal) ||
                  ((paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0)) && !selectedCustomer)
                }
                className={`w-full py-3.5 px-4 min-h-[48px] text-white font-extrabold text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  ((paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0)) && !selectedCustomer)
                    ? 'bg-amber-600 hover:bg-amber-700'
                    : 'bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed'
                }`}
              >
                <Printer className="w-4 h-4" />
                <span>
                  {((paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0)) && !selectedCustomer)
                    ? 'Select Customer to Give Credit'
                    : paymentMode === 'Split' && splitRemaining > 0
                      ? `Allocate ₹${splitRemaining.toFixed(2)} to Complete`
                      : paymentMode === 'Credit'
                        ? `Record Khata Sale (₹${finalPayableTotal.toFixed(2)})`
                        : `Complete & Print Receipt (₹${finalPayableTotal.toFixed(2)})`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 5. MOBILE STICKY FLOATING CART DOCK */}
      {cart.length > 0 && (
        <div className="lg:hidden fixed bottom-3 left-3 right-3 z-30 animate-in slide-in-from-bottom-3 duration-200 no-print">
          <div className="bg-slate-900 text-white rounded-2xl shadow-2xl p-2.5 px-4 flex items-center justify-between border border-slate-800/80 backdrop-blur-md">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <ShoppingCart className="w-3.5 h-3.5 text-indigo-400" />
                <span>{cart.reduce((s, i) => s + i.quantity, 0)} items</span>
              </div>
              <div className="text-base font-black font-mono text-white leading-tight">
                ₹{cartSummary.grandTotal.toFixed(2)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('pos-checkout-section');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-indigo-600/30 cursor-pointer transition-all"
            >
              <span>Pay & Settle</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Alteration Fitting Instructions Modal */}
      {alterationModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Scissors className="w-4 h-4 text-indigo-600" />
              <span>Alteration: {alterationModalItem.productName}</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tailoring Instructions *
                </label>
                <textarea
                  rows={2}
                  value={alterationModalItem.details.notes}
                  onChange={(e) =>
                    setAlterationModalItem({
                      ...alterationModalItem,
                      details: { ...alterationModalItem.details, notes: e.target.value },
                    })
                  }
                  placeholder="e.g. Shorten length 1.5 inches, waist taper 1 inch"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Promised Ready Date
                </label>
                <input
                  type="date"
                  value={alterationModalItem.details.promisedDate}
                  onChange={(e) =>
                    setAlterationModalItem({
                      ...alterationModalItem,
                      details: { ...alterationModalItem.details, promisedDate: e.target.value },
                    })
                  }
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAlterationModalItem(null)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveAlteration}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  Save Fitting
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Customer Quick Modal */}
      {isNewCustomerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">Add New CRM Customer</h3>
            <form onSubmit={handleCreateCustomer} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  placeholder="e.g. Ramesh Chandra"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number (10 Digits) *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  required
                  value={newCustPhone}
                  onChange={(e) => setNewCustPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="e.g. 9812345678"
                  className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewCustomerModalOpen(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Save & Select
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. DEVICE CAMERA BARCODE / QR SCANNER MODAL */}
      <CameraBarcodeScannerModal
        isOpen={isCameraScannerOpen}
        onClose={() => setIsCameraScannerOpen(false)}
        onScan={handleCameraScan}
        title="POS Garment Barcode Scanner"
        subtitle="Point camera at clothing price tag or SKU barcode to add to cart"
        allowContinuous={true}
        defaultContinuous={true}
        sampleCodes={sampleBarcodes}
      />

      {/* 9. CUSTOMER PAST PURCHASES MODAL */}
      <CustomerPurchasesModal
        customer={selectedCustomer}
        isOpen={isCustomerHistoryOpen}
        onClose={() => setIsCustomerHistoryOpen(false)}
      />

      {/* 10. POS FAMILY SIZING LOOKUP MODAL */}
      {isFamilySizingModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-5 border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-pink-100 flex items-center justify-center text-pink-600 font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Family Sizing: {selectedCustomer.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Quickly check garment sizes when customer shops for family members
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsFamilySizingModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List of Family Members */}
            <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
              {selectedCustomer.profile?.familyMembers && selectedCustomer.profile.familyMembers.length > 0 ? (
                selectedCustomer.profile.familyMembers.map((member) => {
                  const linkedCust = member.linkedCustomerId
                    ? customers.find((c) => c.id === member.linkedCustomerId)
                    : null;

                  return (
                    <div
                      key={member.id}
                      className="p-3 bg-slate-50 hover:bg-slate-100/70 rounded-xl border border-slate-200 transition-colors space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs text-slate-900">{member.name}</span>
                            <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-pink-100 text-pink-900 border border-pink-200">
                              {member.relation}
                            </span>
                          </div>
                          {member.phone && (
                            <span className="text-[11px] text-slate-500 font-mono block mt-0.5">
                              +91 {member.phone}
                            </span>
                          )}
                        </div>

                        {linkedCust && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCustomerId(linkedCust.id);
                              setIsFamilySizingModalOpen(false);
                            }}
                            className="px-2.5 py-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                            title="Switch bill to this customer"
                          >
                            Switch Bill to Member →
                          </button>
                        )}
                      </div>

                      {/* Sizes */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {member.preferredShirtSize && (
                          <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-800">
                            Shirt / Kurti: <strong className="text-indigo-900">{member.preferredShirtSize}</strong>
                          </span>
                        )}
                        {member.preferredTrouserWaist && (
                          <span className="px-2 py-0.5 bg-white border border-slate-200 rounded text-xs font-semibold text-slate-800">
                            Trouser Waist: <strong className="text-indigo-900">{member.preferredTrouserWaist}"</strong>
                          </span>
                        )}
                        {member.birthday && (
                          <span className="px-2 py-0.5 bg-rose-50 border border-rose-200 rounded text-[11px] font-medium text-rose-800 flex items-center gap-1">
                            <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500" />
                            <span>Bday: {member.birthday}</span>
                          </span>
                        )}
                      </div>

                      {member.notes && (
                        <p className="text-[11px] text-slate-600 italic bg-white p-2 rounded border border-slate-200/80">
                          "{member.notes}"
                        </p>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="p-6 text-center text-xs text-slate-400">
                  No family members recorded for {selectedCustomer.name}.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsFamilySizingModalOpen(false);
                  setIsPosProfileModalOpen(true);
                }}
                className="text-xs font-bold text-pink-700 hover:text-pink-900 flex items-center gap-1.5 bg-pink-50 hover:bg-pink-100 border border-pink-200 px-3 py-1.5 rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Manage / Link Family Members</span>
              </button>

              <button
                type="button"
                onClick={() => setIsFamilySizingModalOpen(false)}
                className="px-4 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11. POS CUSTOMER PROFILE & FAMILY LINKING MODAL */}
      <CustomerProfileModal
        customer={selectedCustomer}
        isOpen={isPosProfileModalOpen}
        initialTab="family"
        onClose={() => setIsPosProfileModalOpen(false)}
        onSave={(updated, secondaryUpdates) => {
          updateCustomer(updated);
          if (secondaryUpdates && secondaryUpdates.length > 0) {
            secondaryUpdates.forEach((sec) => updateCustomer(sec));
          }
        }}
      />

      {/* 11b. POS CUSTOMER MEASUREMENT FIT CARD MODAL */}
      <CustomerMeasurementModal
        customer={selectedCustomer}
        isOpen={isPosMeasurementModalOpen}
        onClose={() => setIsPosMeasurementModalOpen(false)}
        onSave={(updated) => updateCustomer(updated)}
      />

      {/* 12. HOLD CURRENT BILL PROMPT MODAL */}
      {isHoldCartPromptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-indigo-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Pause className="w-5 h-5" />
                <h3 className="font-bold text-sm">Hold Current Bill</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsHoldCartPromptOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleHoldCart(parkTicketLabel);
              }}
              className="p-5 space-y-4"
            >
              <p className="text-xs text-slate-600 leading-relaxed">
                Put this customer's cart on hold to serve the next customer in line. You can resume this bill at any time.
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ticket Label / Reference (Optional)
                </label>
                <input
                  type="text"
                  autoFocus
                  placeholder={selectedCustomer ? `${selectedCustomer.name} - ${selectedCustomer.phone}` : "e.g. Blue Sherwani / Waiting for Trial"}
                  value={parkTicketLabel}
                  onChange={(e) => setParkTicketLabel(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Items to hold:</span>
                  <strong className="font-mono text-slate-900">{cart.reduce((s, i) => s + i.quantity, 0)} Units</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Cart Total:</span>
                  <strong className="font-mono text-slate-900">₹{cartSummary.grandTotal.toFixed(2)}</strong>
                </div>
                {selectedCustomer && (
                  <div className="flex justify-between text-slate-600">
                    <span>Customer:</span>
                    <strong className="text-indigo-700">{selectedCustomer.name}</strong>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsHoldCartPromptOpen(false)}
                  className="px-3.5 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Confirm Hold Bill</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 13. PARKED / HELD BILLS DIRECTORY MODAL */}
      {isParkModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="font-bold text-sm">Held Customer Bills Directory</h3>
                  <p className="text-[11px] text-slate-400">
                    {parkedCarts.length} {parkedCarts.length === 1 ? 'ticket' : 'tickets'} currently suspended on hold
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsParkModalOpen(false)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto flex-1 divide-y divide-slate-100 space-y-4">
              {parkedCarts.length === 0 ? (
                <div className="py-12 text-center text-slate-400 space-y-2">
                  <Bookmark className="w-10 h-10 stroke-1 mx-auto text-slate-300" />
                  <p className="text-xs font-medium text-slate-600">No customer bills currently on hold.</p>
                  <p className="text-[11px] text-slate-400">
                    To hold a bill when a customer steps away, click <strong>Hold Bill (F6)</strong> during checkout.
                  </p>
                </div>
              ) : (
                parkedCarts.map((p) => {
                  const parkedDate = new Date(p.parkedAt);
                  const timeAgoMinutes = Math.max(0, Math.floor((Date.now() - parkedDate.getTime()) / 60000));
                  const timeFormatted = `${parkedDate.getHours().toString().padStart(2, '0')}:${parkedDate.getMinutes().toString().padStart(2, '0')}`;

                  return (
                    <div
                      key={p.id}
                      className="pt-4 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-900 font-bold rounded text-xs font-mono">
                            #{p.ticketNumber}
                          </span>
                          <span className="font-bold text-slate-900 text-sm">{p.label}</span>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {timeFormatted} ({timeAgoMinutes === 0 ? 'just now' : `${timeAgoMinutes}m ago`})
                          </span>
                        </div>

                        <div className="text-xs text-slate-600 flex flex-wrap items-center gap-2">
                          {p.customerName && (
                            <span className="font-medium text-indigo-700">
                              Client: {p.customerName} {p.customerPhone && `(+91 ${p.customerPhone})`}
                            </span>
                          )}
                          <span>·</span>
                          <span>Cashier: {p.cashierName}</span>
                          <span>·</span>
                          <span className="font-semibold text-slate-900 font-mono">
                            Total: ₹{p.grandTotal.toFixed(2)}
                          </span>
                        </div>

                        {/* Garments Preview */}
                        <div className="text-[11px] text-slate-500 line-clamp-1">
                          {p.items.map((i) => `${i.quantity}x ${i.product.name} (${i.product.size})`).join(', ')}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => deleteParkedCart(p.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Discard held bill"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRecallTicket(p.id)}
                          className="px-3.5 py-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <span>Resume Bill →</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {parkedCarts.length > 0 && (
              <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to discard ALL held bills?')) {
                      clearAllParkedCarts();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-800 font-semibold cursor-pointer"
                >
                  Clear All Held Bills
                </button>
                <button
                  type="button"
                  onClick={() => setIsParkModalOpen(false)}
                  className="px-3 py-1 bg-white border border-slate-200 rounded-md font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 14. ACTIVE BILL CONFLICT RESOLUTION MODAL */}
      {ticketToRecall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-amber-500 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                <h3 className="font-bold text-sm">Active Bill in Progress</h3>
              </div>
              <button
                type="button"
                onClick={() => setTicketToRecall(null)}
                className="text-white/80 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Your current counter already has <strong>{cart.length} items (₹{cartSummary.grandTotal.toFixed(0)})</strong> in the active bill. How would you like to handle it before resuming <strong>{ticketToRecall.label}</strong>?
              </p>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={confirmRecallWithHold}
                  className="w-full text-left p-3 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 transition-colors flex items-center justify-between cursor-pointer group"
                >
                  <div>
                    <div className="text-xs font-bold text-indigo-950 group-hover:text-indigo-600">
                      Hold Current Bill & Resume #{ticketToRecall.ticketNumber}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Safely suspends current cart to a new ticket, then opens {ticketToRecall.label}.
                    </div>
                  </div>
                  <Pause className="w-4 h-4 text-indigo-600 shrink-0 ml-2" />
                </button>

                <button
                  type="button"
                  onClick={confirmRecallWithDiscard}
                  className="w-full text-left p-3 rounded-xl border border-rose-200 bg-rose-50/40 hover:bg-rose-50 transition-colors flex items-center justify-between cursor-pointer group"
                >
                  <div>
                    <div className="text-xs font-bold text-rose-950 group-hover:text-rose-600">
                      Discard Current Items & Resume #{ticketToRecall.ticketNumber}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Clears current unsaved cart and restores {ticketToRecall.label}.
                    </div>
                  </div>
                  <Trash2 className="w-4 h-4 text-rose-600 shrink-0 ml-2" />
                </button>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setTicketToRecall(null)}
                  className="px-4 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Operator Khata Balance & Customer Payment Confirmation Modal */}
      {isKhataConfirmModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs no-print">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-amber-500/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm sm:text-base">
                    Confirm Khata Balance & Payment
                  </h3>
                  <p className="text-[11px] text-slate-600">
                    Operator Double-Check: Confirm whether customer paid previous Khata
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsKhataConfirmModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Customer Snapshot */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between">
                <div>
                  <div className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Customer</div>
                  <div className="font-extrabold text-slate-900 text-sm">{selectedCustomer.name}</div>
                  <div className="text-xs text-slate-600 font-mono">{selectedCustomer.phone}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-amber-700 font-bold uppercase tracking-wider">Previous Khata Due</div>
                  <div className="text-base font-black font-mono text-amber-900">₹{customerKhataBalance.toFixed(2)}</div>
                </div>
              </div>

              {/* Bill & Khata Breakdown */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200/80">
                  <div className="text-[10px] uppercase font-bold text-indigo-700">Today's Purchases</div>
                  <div className="text-base font-extrabold font-mono text-indigo-950 mt-0.5">
                    ₹{cartSummary.grandTotal.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-indigo-700 mt-0.5">
                    {cart.reduce((s, i) => s + i.quantity, 0)} items in cart
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80">
                  <div className="text-[10px] uppercase font-bold text-amber-800">Previous Khata Balance</div>
                  <div className="text-base font-extrabold font-mono text-amber-950 mt-0.5">
                    +₹{customerKhataBalance.toFixed(2)}
                  </div>
                  <div className="text-[11px] text-amber-700 mt-0.5 truncate">
                    {customerUnpaidKhataSales.length} unpaid bill(s)
                  </div>
                </div>
              </div>

              {/* Operator Verification Question & Options */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Did the customer pay the previous Khata balance today?</span>
                </div>

                <div className="space-y-2">
                  {/* Option 1: Full Payment */}
                  <label
                    onClick={() => setKhataConfirmMode('full')}
                    className={`block p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      khataConfirmMode === 'full'
                        ? 'border-emerald-500 bg-emerald-50/60 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="khataConfirmOption"
                          checked={khataConfirmMode === 'full'}
                          onChange={() => setKhataConfirmMode('full')}
                          className="w-4 h-4 text-emerald-600 accent-emerald-600"
                        />
                        <span className="font-extrabold text-xs text-slate-900">
                          Yes, Full Payment Received (₹{(cartSummary.grandTotal + customerKhataBalance).toFixed(2)})
                        </span>
                      </div>
                      <span className="text-[10px] font-black uppercase text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        Recommended
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 pl-6 mt-1">
                      Customer pays for today's bill (₹{cartSummary.grandTotal.toFixed(2)}) + settles all previous Khata (₹{customerKhataBalance.toFixed(2)}).
                      <strong className="text-emerald-800 block mt-0.5">New Khata Balance: ₹0.00 (All dues cleared ✓)</strong>
                    </p>
                  </label>

                  {/* Option 2: Items Only */}
                  <label
                    onClick={() => setKhataConfirmMode('items_only')}
                    className={`block p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      khataConfirmMode === 'items_only'
                        ? 'border-indigo-500 bg-indigo-50/60 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="khataConfirmOption"
                        checked={khataConfirmMode === 'items_only'}
                        onChange={() => setKhataConfirmMode('items_only')}
                        className="w-4 h-4 text-indigo-600 accent-indigo-600"
                      />
                      <span className="font-extrabold text-xs text-slate-900">
                        No, Customer Paid Today's Items Only (₹{cartSummary.grandTotal.toFixed(2)})
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 pl-6 mt-1">
                      Customer only paid for today's garments. Previous Khata was NOT paid.
                      <strong className="text-amber-800 block mt-0.5">
                        Previous Khata of ₹{customerKhataBalance.toFixed(2)} remains active and due.
                      </strong>
                    </p>
                  </label>

                  {/* Option 3: Custom / Partial Payment */}
                  <label
                    onClick={() => setKhataConfirmMode('custom')}
                    className={`block p-3 rounded-xl border-2 cursor-pointer transition-all ${
                      khataConfirmMode === 'custom'
                        ? 'border-amber-500 bg-amber-50/60 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="khataConfirmOption"
                        checked={khataConfirmMode === 'custom'}
                        onChange={() => setKhataConfirmMode('custom')}
                        className="w-4 h-4 text-amber-600 accent-amber-600"
                      />
                      <span className="font-extrabold text-xs text-slate-900">
                        Partial Khata Payment Received
                      </span>
                    </div>
                    {khataConfirmMode === 'custom' && (
                      <div className="pl-6 mt-2 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-700 font-semibold">Amount Paid for Khata: ₹</span>
                          <input
                            type="number"
                            min="1"
                            max={customerKhataBalance}
                            value={customKhataPaymentAmount}
                            onChange={(e) => setCustomKhataPaymentAmount(e.target.value)}
                            placeholder="Enter amount"
                            className="w-32 px-2.5 py-1 text-xs border border-amber-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-amber-500"
                          />
                        </div>
                        <p className="text-[11px] text-slate-600">
                          Total customer pays: ₹{(cartSummary.grandTotal + (parseFloat(customKhataPaymentAmount) || 0)).toFixed(2)} • Remaining Khata: ₹{Math.max(0, customerKhataBalance - (parseFloat(customKhataPaymentAmount) || 0)).toFixed(2)}
                        </p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Operator Verification Confirmation Checkbox */}
              <div className="pt-2 border-t border-slate-200">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={operatorConfirmedCheckbox}
                    onChange={(e) => setOperatorConfirmedCheckbox(e.target.checked)}
                    className="w-4 h-4 text-emerald-600 rounded accent-emerald-600"
                  />
                  <span>
                    I confirm that I (Cashier: {currentUser?.fullName || currentUser?.username || 'Operator'}) have verified and collected this payment.
                  </span>
                </label>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsKhataConfirmModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Back to Bill
              </button>

              <button
                type="button"
                disabled={!operatorConfirmedCheckbox}
                onClick={handleConfirmKhataPaymentAndCheckout}
                className={`px-5 py-2.5 rounded-xl text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                  operatorConfirmedCheckbox
                    ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 shadow-emerald-600/20'
                    : 'bg-slate-400 cursor-not-allowed opacity-60'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  Confirm & Complete Sale (₹
                  {khataConfirmMode === 'full'
                    ? (cartSummary.grandTotal + customerKhataBalance).toFixed(2)
                    : khataConfirmMode === 'items_only'
                      ? cartSummary.grandTotal.toFixed(2)
                      : (cartSummary.grandTotal + (parseFloat(customKhataPaymentAmount) || 0)).toFixed(2)}
                  )
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* POS Payment QR Code & Confirm Payment Modal */}
      {isPosQrModalOpen && cart.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 no-print"
          onClick={() => setIsPosQrModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold leading-tight">Scan &amp; Pay via UPI QR</h3>
                  <p className="text-[11px] text-emerald-300 font-medium">
                    Also displayed live on Customer Screen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPosQrModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <UpiPaymentQr
                upiId={storeUpiId}
                payeeName={storeUpiName || activeCompany.name}
                amount={finalPayableTotal}
                transactionNote={`${activeCompany.name} Bill`}
                size={210}
                className="w-full"
              />

              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                <span className="font-semibold">Amount to Collect:</span>
                <span className="font-mono font-black text-base text-emerald-700">
                  ₹{finalPayableTotal.toFixed(2)}
                </span>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (paymentMode !== 'UPI' && paymentMode !== 'Split') {
                      setPaymentMode('UPI');
                    }
                    setShowQrOnCustomerScreen(false);
                    setIsPosQrModalOpen(false);
                    handleCheckout();
                    flashCustomerDisplayNotice('Payment confirmed! Thank You Card & Google Review QR sent to Customer Screen ✓');
                  }}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Confirm Payment Completed · Show Thank You &amp; Google Review QR</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowQrOnCustomerScreen(false);
                    setIsPosQrModalOpen(false);
                  }}
                  className="w-full py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Hide QR &amp; Return to Cart
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Digital E-Receipt & QR Presentation Modal */}
      <DigitalReceiptModal
        isOpen={isDigitalReceiptModalOpen}
        onClose={() => setIsDigitalReceiptModalOpen(false)}
        receipt={lastCompletedSale || activeReceipt}
        googleReviewUrl={storeGoogleReviewUrl}
      />

      {/* Store Credit Notes Browser & Redemption Modal */}
      <StoreCreditNotesModal
        isOpen={isCreditNoteModalOpen}
        onClose={() => setIsCreditNoteModalOpen(false)}
        selectedCustomer={selectedCustomer}
        onSelectCreditNote={handleSelectCreditNote}
        appliedCreditNoteCode={appliedCreditNote?.code}
        onRemoveAppliedCreditNote={removeCreditNote}
      />

      {/* Customer Signature & Khata Acknowledgment Modal */}
      {selectedCustomer && (
        <SignaturePadModal
          isOpen={isSignatureModalOpen}
          onClose={() => {
            setIsSignatureModalOpen(false);
            setPendingCheckoutAfterSign(false);
          }}
          customerName={selectedCustomer.name}
          customerPhone={selectedCustomer.phone}
          previousBalance={selectedCustomer.outstandingCredit || 0}
          creditAmount={
            paymentMode === 'Credit'
              ? cartSummary.grandTotal
              : paymentMode === 'Split'
                ? splitCreditVal
                : 0
          }
          totalNewBalance={
            (selectedCustomer.outstandingCredit || 0) +
            (paymentMode === 'Credit'
              ? cartSummary.grandTotal
              : paymentMode === 'Split'
                ? splitCreditVal
                : 0)
          }
          dueDate={
            paymentMode === 'Credit' || (paymentMode === 'Split' && splitCreditVal > 0)
              ? creditDaysOption === 'custom'
                ? customDueDate
                : new Date(Date.now() + (parseInt(creditDaysOption, 10) || 15) * 86400000)
                    .toISOString()
                    .split('T')[0]
              : undefined
          }
          onConfirm={(sigDataUrl) => {
            setCapturedSignature(sigDataUrl);
            setIsSignatureModalOpen(false);
            if (pendingCheckoutAfterSign) {
              executeCheckout(sigDataUrl);
            }
          }}
          onSignOnPaper={() => {
            setCapturedSignature(null);
            setIsSignatureModalOpen(false);
            if (pendingCheckoutAfterSign) {
              executeCheckout(undefined);
            }
          }}
        />
      )}

      {/* 13. DIGITAL GIFT CARDS & STORE CREDIT VOUCHERS MODAL */}
      <GiftVouchersModal
        isOpen={isGiftVoucherModalOpen}
        onClose={() => setIsGiftVoucherModalOpen(false)}
        onApplyToSale={(code) => setAppliedGiftCode(code)}
      />

      {/* 14. QUICK CUSTOM ITEM MODAL (NAME & SALE PRICE BILLING) */}
      <CustomItemModal
        isOpen={isCustomItemModalOpen}
        onClose={() => {
          setIsCustomItemModalOpen(false);
          setCustomItemInitialName('');
        }}
        initialName={customItemInitialName}
        onAddCustomItem={handleAddCustomItem}
      />

      {/* 15. MANAGER PIN OVERRIDE MODAL (RBAC & ANTI-THEFT GUARD) */}
      <ManagerPinOverrideModal
        isOpen={managerOverrideConfig.isOpen}
        onClose={() => setManagerOverrideConfig((prev) => ({ ...prev, isOpen: false }))}
        title={managerOverrideConfig.title}
        actionDescription={managerOverrideConfig.actionDescription}
        onSuccess={managerOverrideConfig.onSuccess}
      />

      {/* 16. LOYALTY STAMP CARD FULL MODAL */}
      {isStampModalOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
                  F
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">Fantasy Check-in Card Preview</h3>
                  <p className="text-[11px] text-slate-500">
                    Customer: {selectedCustomer.name} ({selectedCustomer.phone})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsStampModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <LoyaltyStampCard
              customerName={selectedCustomer.name}
              customerPhone={selectedCustomer.phone}
              stamps={
                isStampOverrideActive
                  ? Math.max(0, (selectedCustomer.loyaltyStamps ?? 0) + stampsOverrideVal)
                  : (selectedCustomer.loyaltyStamps ?? 0)
              }
              cyclesCompleted={selectedCustomer.stampCardCyclesCompleted ?? 0}
              stampsEarnedThisSale={isStampOverrideActive ? stampsOverrideVal : 0}
              config={loyaltyConfig?.stampCard}
              variant="card"
              showTermsInitially={false}
            />

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsStampModalOpen(false)}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 cursor-pointer"
              >
                Close Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 17. ADD RETURN ITEM FROM PAST 3 BILLS MODAL */}
      {isReturnModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-rose-600 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4" />
                <div>
                  <h3 className="font-bold text-sm">Add Return Item (Subtract from Bill)</h3>
                  <p className="text-[11px] text-rose-100">
                    {selectedCustomer
                      ? `Showing past 3 bills for ${selectedCustomer.name} (${selectedCustomer.phone})`
                      : 'Attach a customer on POS to view their past 3 bills'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReturnModalOpen(false)}
                className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs">
              {!selectedCustomer ? (
                <div className="py-10 text-center space-y-2 text-slate-500">
                  <RotateCcw className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="font-semibold text-slate-700">No Customer Attached</p>
                  <p className="text-[11px]">
                    Please search and attach the customer in POS first to load their past 3 bills.
                  </p>
                </div>
              ) : customerPast3Bills.length === 0 ? (
                <div className="py-10 text-center space-y-2 text-slate-500">
                  <Receipt className="w-8 h-8 mx-auto text-slate-300" />
                  <p className="font-semibold text-slate-700">No Past Bills Found</p>
                  <p className="text-[11px]">
                    {selectedCustomer.name} has no previous bills recorded yet.
                  </p>
                </div>
              ) : (
                customerPast3Bills.map((bill) => (
                  <div key={bill.id} className="border border-slate-200 rounded-xl overflow-hidden">
                    <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                      <div>
                        <span className="font-mono font-extrabold text-indigo-700">
                          {bill.invoiceNumber}
                        </span>
                        <span className="text-[10px] text-slate-500 ml-2">
                          {new Date(bill.date).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-slate-800">
                        Bill Total: ₹{bill.grandTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {bill.items.map((item, idx) => {
                        const key = `${bill.id}_${idx}`;
                        const maxQty = Math.max(1, item.qty);
                        const selectedQty = returnModalSelection[key] || 0;
                        const unitPaid = item.qty > 0 ? item.total / item.qty : item.unitPrice;
                        return (
                          <div
                            key={key}
                            className={`px-3 py-2 flex items-center justify-between gap-2 ${
                              selectedQty > 0 ? 'bg-rose-50/70' : 'bg-white'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">
                                {item.name}{' '}
                                <span className="text-[10px] font-mono text-slate-500">
                                  ({item.size})
                                </span>
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                Bought: {item.qty} · Paid: ₹{unitPaid.toFixed(0)}/pc
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setReturnModalSelection((prev) => ({
                                    ...prev,
                                    [key]: Math.max(0, (prev[key] || 0) - 1),
                                  }))
                                }
                                className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="w-6 text-center font-mono font-bold text-slate-900">
                                {selectedQty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setReturnModalSelection((prev) => ({
                                    ...prev,
                                    [key]: Math.min(maxQty, (prev[key] || 0) + 1),
                                  }))
                                }
                                className="w-6 h-6 rounded border border-slate-300 bg-white hover:bg-slate-100 font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

            {selectedCustomer && customerPast3Bills.length > 0 && (() => {
              const selectedList: Array<{
                key: string;
                saleId: string;
                invoiceNumber: string;
                itemName: string;
                size: string;
                productId?: string;
                maxQty: number;
                returnQty: number;
                unitReturnValue: number;
              }> = [];
              customerPast3Bills.forEach((bill) => {
                bill.items.forEach((item, idx) => {
                  const key = `${bill.id}_${idx}`;
                  const qty = returnModalSelection[key] || 0;
                  if (qty > 0) {
                    selectedList.push({
                      key,
                      saleId: bill.id,
                      invoiceNumber: bill.invoiceNumber,
                      itemName: item.name,
                      size: item.size,
                      productId: item.productId,
                      maxQty: item.qty,
                      returnQty: qty,
                      unitReturnValue: item.qty > 0 ? item.total / item.qty : item.unitPrice,
                    });
                  }
                });
              });
              const totalReturnAmt = selectedList.reduce(
                (s, r) => s + r.unitReturnValue * r.returnQty,
                0
              );

              return (
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
                  <div className="text-xs">
                    <span className="text-slate-600">Return Deduction:</span>{' '}
                    <strong className="font-mono text-rose-700 text-sm">
                      -₹{totalReturnAmt.toFixed(0)}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsReturnModalOpen(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPosReturnItems(selectedList);
                        setIsReturnModalOpen(false);
                      }}
                      className="px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer shadow-xs"
                    >
                      Subtract from Current Bill
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
