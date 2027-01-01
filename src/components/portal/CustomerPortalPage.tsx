import React, { useState, useEffect, useMemo } from 'react';
import QRCode from 'qrcode';
import { VirtualTryOnTab } from './VirtualTryOnTab';
import {
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  Globe,
  Star,
  QrCode,
  Download,
  Smartphone,
  LogIn,
  LogOut,
  CheckCircle2,
  Sparkles,
  Award,
  Send,
  ClipboardList,
  ExternalLink,
  X,
  Clock,
  Loader2,
  Store,
  Share2,
  Bell,
  BellRing,
  Home,
  Receipt,
  ShoppingBag,
  Trash2,
  Lock,
  KeyRound,
} from 'lucide-react';
import {
  getOrCreateDeviceToken,
  getStoredDeviceToken,
  clearStoredDeviceToken,
} from '../../utils/portalPinAuth';
import {
  Customer,
  CustomerRequirement,
  LoyaltyConfig,
  Product,
  StoreNotification,
  StorePortalConfig,
  StorePortalSocialLink,
} from '../../types';
import {
  CustomerPortalDashboardData,
  DEFAULT_STORE_PORTAL_CONFIG,
  fetchCustomerPortalDashboardData,
  fetchCustomerRequirements,
  fetchStoreNewArrivals,
  fetchStoreTryOnProducts,
  fetchStoreNotifications,
  fetchStorePortalConfig,
  getSupabase,
  lookupCustomerForPortal,
  registerCustomerForPortal,
  savePushSubscription,
  submitCustomerRequirement,
  verifyOrSetupCustomerPortalPin,
} from '../../services/supabase';
import { DEFAULT_STAMP_CARD_CONFIG } from '../../data/seedData';
import { LoyaltyStampCard } from '../loyalty/LoyaltyStampCard';
import {
  PortalPublicGrowthSections,
  PortalSignedInSections,
} from './CustomerPortalDashboardSections';
import {
  DEFAULT_PORTAL_THEME,
  getPortalButtonRadiusClass,
  getPortalFontStyle,
} from '../../utils/portalThemes';
import { applyDynamicStoreManifest } from '../../utils/dynamicPwaManifest';

const PORTAL_CUSTOMER_PHONE_KEY = 'garment_os_portal_customer_phone';

function sanitizeSafeUrl(raw?: string | null): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed, window.location.origin);
    if (['http:', 'https:', 'tel:', 'mailto:', 'upi:'].includes(parsed.protocol)) {
      return parsed.href;
    }
  } catch {}
  return undefined;
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const CustomerPortalPage: React.FC = () => {
  const storeUserId = useMemo(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromQuery = params.get('store') || params.get('u') || undefined;
      if (fromQuery) return fromQuery;
      const pathMatch = window.location.pathname.match(/^\/store\/([^/]+)\/?$/i);
      return pathMatch ? decodeURIComponent(pathMatch[1]) : undefined;
    } catch {
      return undefined;
    }
  }, []);

  const cacheSuffix = storeUserId || 'default';
  const cfgCacheKey = `garment_os_portal_cfg_cache_${cacheSuffix}`;
  const arrivalsCacheKey = `garment_os_portal_arrivals_cache_${cacheSuffix}`;

  const [portalConfig, setPortalConfig] = useState<StorePortalConfig>(() => {
    try {
      const raw = localStorage.getItem(cfgCacheKey);
      if (raw) return { ...DEFAULT_STORE_PORTAL_CONFIG, ...JSON.parse(raw) };
    } catch {}
    return DEFAULT_STORE_PORTAL_CONFIG;
  });
  const [isLoadingConfig, setIsLoadingConfig] = useState<boolean>(() => {
    try {
      return !localStorage.getItem(cfgCacheKey);
    } catch {
      return true;
    }
  });
  const [activeTab, setActiveTab] = useState<'home' | 'card' | 'tryon' | 'bills' | 'alerts' | 'shop'>('home');

  // PWA Install Prompt
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showIosInstallTip, setShowIosInstallTip] = useState(false);
  const [showInstallToast, setShowInstallToast] = useState(false);

  // QR Modal
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [portalQrDataUrl, setPortalQrDataUrl] = useState<string>('');

  // Customer Sign-In / Sign-Up & Check-In Card
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [loginPhone, setLoginPhone] = useState<string>(() => {
    try {
      return localStorage.getItem(PORTAL_CUSTOMER_PHONE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [signupName, setSignupName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupBirthday, setSignupBirthday] = useState('');
  const [signupAnniversary, setSignupAnniversary] = useState('');
  const [signupPin, setSignupPin] = useState('');
  const [pinStep, setPinStep] = useState<'phone' | 'enter_pin' | 'set_pin'>('phone');
  const [pendingPinCustomer, setPendingPinCustomer] = useState<Customer | null>(null);
  const [pendingLoyaltyConfig, setPendingLoyaltyConfig] = useState<LoyaltyConfig | undefined>(undefined);
  const [pinInput, setPinInput] = useState('');
  const [pinConfirmInput, setPinConfirmInput] = useState('');
  const [signedInCustomer, setSignedInCustomer] = useState<Customer | null>(null);
  const [loyaltyConfig, setLoyaltyConfig] = useState<LoyaltyConfig | undefined>(undefined);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  // Customer Requirements Form & History
  const [reqName, setReqName] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState('');
  const [reqSize, setReqSize] = useState('');
  const [reqBudget, setReqBudget] = useState('');
  const [reqVisitDate, setReqVisitDate] = useState('');
  const [reqNotes, setReqNotes] = useState('');
  const [isSubmittingReq, setIsSubmittingReq] = useState(false);
  const [reqSuccessMsg, setReqSuccessMsg] = useState<string | null>(null);
  const [reqWhatsAppUrl, setReqWhatsAppUrl] = useState<string | null>(null);
  const [reqErrorMsg, setReqErrorMsg] = useState<string | null>(null);
  const [customerRequirements, setCustomerRequirements] = useState<CustomerRequirement[]>([]);

  // Signed-in Dashboard Data + Public New Arrivals
  const [dashboardData, setDashboardData] = useState<CustomerPortalDashboardData>({
    sales: [],
    creditNotes: [],
    giftVouchers: [],
    alterations: [],
    newArrivals: [],
  });
  const [publicNewArrivals, setPublicNewArrivals] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(arrivalsCacheKey);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [tryOnProducts, setTryOnProducts] = useState<Product[]>([]);

  // Push Notifications State
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [notifications, setNotifications] = useState<StoreNotification[]>([]);
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('garment_os_portal_dismissed_notifs');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [notifStatusMsg, setNotifStatusMsg] = useState<string | null>(null);
  const seenNotifIdsRef = React.useRef<Set<string>>(new Set());

  const visibleNotifications = useMemo(
    () => notifications.filter((n) => !dismissedNotifIds.includes(n.id)),
    [notifications, dismissedNotifIds]
  );

  const handleDismissNotification = (id: string) => {
    setDismissedNotifIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      try {
        localStorage.setItem('garment_os_portal_dismissed_notifs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleClearAllNotifications = () => {
    const allIds = notifications.map((n) => n.id);
    setDismissedNotifIds((prev) => {
      const next = Array.from(new Set([...prev, ...allIds]));
      try {
        localStorage.setItem('garment_os_portal_dismissed_notifs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Load Store Portal Config (stale-while-revalidate: cached UI renders immediately, Supabase refreshes in background)
  useEffect(() => {
    let mounted = true;
    if (portalConfig.brandName) {
      document.title = `${portalConfig.brandName} - Customer Club & Store`;
    }
    fetchStorePortalConfig(storeUserId)
      .then((cfg) => {
        if (mounted) {
          setPortalConfig(cfg);
          document.title = `${cfg.brandName} - Customer Club & Store`;
          try {
            localStorage.setItem(cfgCacheKey, JSON.stringify(cfg));
          } catch {}
          const resolvedUid = cfg.userId || storeUserId;
          fetchStoreNewArrivals(resolvedUid).then((items) => {
            if (mounted) {
              setPublicNewArrivals(items);
              try {
                localStorage.setItem(arrivalsCacheKey, JSON.stringify(items));
              } catch {}
            }
          });
          if (cfg.enableVirtualTryOn) {
            fetchStoreTryOnProducts(resolvedUid).then((items) => {
              if (mounted) setTryOnProducts(items);
            });
          }
        }
      })
      .finally(() => {
        if (mounted) setIsLoadingConfig(false);
      });
    return () => {
      mounted = false;
    };
  }, [storeUserId]);

  // Keep PWA manifest, app icon, apple-touch-icon, and title synced to the store's own name & logo
  useEffect(() => {
    const storeTitle = (portalConfig.brandName || '').trim();
    if (storeTitle) {
      document.title = storeTitle;
    }
    applyDynamicStoreManifest({
      storeName: storeTitle || 'Store Loyalty & Customer App',
      storeParam: storeUserId || portalConfig.userId,
      description: portalConfig.tagline || undefined,
      logoUrl: portalConfig.logoUrl || undefined,
      themeColor: portalConfig.theme?.accentColor || '#0f172a',
      backgroundColor: portalConfig.theme?.bgColor1 || '#0f172a',
    });
  }, [
    storeUserId,
    portalConfig.userId,
    portalConfig.brandName,
    portalConfig.logoUrl,
    portalConfig.tagline,
    portalConfig.theme?.accentColor,
    portalConfig.theme?.bgColor1,
  ]);

  const autoLoginAttemptedRef = React.useRef(false);
  // Auto sign-in if phone saved in localStorage once store userId is known (runs in parallel when ?store= is present)
  useEffect(() => {
    const resolvedUid = storeUserId || portalConfig.userId;
    if (
      !autoLoginAttemptedRef.current &&
      loginPhone &&
      loginPhone.length === 10 &&
      !signedInCustomer &&
      resolvedUid
    ) {
      autoLoginAttemptedRef.current = true;
      handleCustomerSignIn(loginPhone, true);
    }
  }, [storeUserId, portalConfig.userId]);

  // Refresh signed-in customer's stamps, bills, and wallet whenever switching to Check-in or Bills tab
  useEffect(() => {
    if (signedInCustomer && (activeTab === 'card' || activeTab === 'bills')) {
      const targetUid = storeUserId || portalConfig.userId;
      Promise.all([
        lookupCustomerForPortal(signedInCustomer.phone, targetUid),
        fetchCustomerPortalDashboardData(signedInCustomer, targetUid),
      ])
        .then(([lookupRes, dash]) => {
          if (lookupRes.customer) setSignedInCustomer(lookupRes.customer);
          if (lookupRes.loyaltyConfig) setLoyaltyConfig(lookupRes.loyaltyConfig);
          setDashboardData(dash);
        })
        .catch(() => {});
    }
  }, [activeTab]);

  // PWA Install Event Listener
  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    if (isStandalone) setIsInstalled(true);

    let timer: number | undefined;
    if (!isStandalone) {
      let recentlyDismissed = false;
      try {
        const ts = localStorage.getItem('garment_os_portal_install_dismissed_at');
        if (ts && Date.now() - Number(ts) < 24 * 60 * 60 * 1000) {
          recentlyDismissed = true;
        }
      } catch {}
      if (!recentlyDismissed) {
        timer = window.setTimeout(() => setShowInstallToast(true), 2500);
      }
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setShowInstallToast(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  // Generate QR for this Store Portal page
  useEffect(() => {
    const url = window.location.href;
    QRCode.toDataURL(url, { width: 260, margin: 1 })
      .then(setPortalQrDataUrl)
      .catch(() => {});
  }, [storeUserId]);

  // Load Store Notifications & subscribe for live push updates
  useEffect(() => {
    const targetUid = storeUserId || portalConfig.userId;
    const customerPhone = signedInCustomer?.phone;

    const triggerBrowserNotification = async (n: StoreNotification) => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      try {
        const reg = await navigator.serviceWorker?.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(n.title, {
            body: n.body,
            icon: portalConfig.logoUrl || '/icon-192.png',
            badge: '/icon-192.png',
            data: { url: n.linkUrl || window.location.href },
          });
        } else {
          new Notification(n.title, {
            body: n.body,
            icon: portalConfig.logoUrl || '/icon-192.png',
          });
        }
      } catch {}
    };

    const syncNotifications = async (isInitial = false) => {
      const list = await fetchStoreNotifications(targetUid, customerPhone);
      setNotifications(list);
      if (isInitial) {
        list.forEach((n) => seenNotifIdsRef.current.add(n.id));
      } else {
        for (const n of list) {
          if (!seenNotifIdsRef.current.has(n.id)) {
            seenNotifIdsRef.current.add(n.id);
            triggerBrowserNotification(n);
          }
        }
      }
    };

    syncNotifications(true);
    const pollInterval = setInterval(() => syncNotifications(false), 15000);

    const supabase = getSupabase();
    const channel = supabase
      ? supabase
          .channel(`portal_notifs_${targetUid || 'default'}`)
          .on(
            'postgres_changes',
            { event: 'INSERT', schema: 'public', table: 'store_notifications' },
            () => syncNotifications(false)
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'app_settings' },
            () => syncNotifications(false)
          )
          .subscribe()
      : null;

    return () => {
      clearInterval(pollInterval);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [storeUserId, portalConfig.userId, portalConfig.logoUrl, signedInCustomer?.phone]);

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatusMsg('Notifications are not supported in this browser.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setNotifPermission(perm);
      if (perm !== 'granted') {
        setNotifStatusMsg(
          perm === 'denied'
            ? 'Notifications are blocked in browser settings. Tap the lock icon in your address bar to allow.'
            : 'Please allow notifications when prompted.'
        );
        return;
      }

      const targetUid = storeUserId || portalConfig.userId;
      let endpoint = `browser_${navigator.userAgent.slice(0, 32)}_${Date.now()}`;
      let subscriptionObj: any = { browserOptIn: true };

      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        const existingSub = await reg.pushManager?.getSubscription().catch(() => null);
        if (existingSub) {
          endpoint = existingSub.endpoint;
          subscriptionObj = existingSub.toJSON();
        }
        if (reg.showNotification) {
          await reg.showNotification(`${portalConfig.brandName} Alerts Enabled`, {
            body: 'You will now receive store offers, new arrivals, and check-in updates!',
            icon: portalConfig.logoUrl || '/icon-192.png',
            badge: '/icon-192.png',
          });
        }
      }

      await savePushSubscription(
        endpoint,
        subscriptionObj,
        targetUid,
        signedInCustomer?.phone || loginPhone
      );
      setNotifStatusMsg('Push notifications enabled!');
    } catch {
      setNotifStatusMsg('Could not enable notifications.');
    }
  };

  const handleDismissInstallToast = () => {
    setShowInstallToast(false);
    try {
      localStorage.setItem('garment_os_portal_install_dismissed_at', String(Date.now()));
    } catch {}
  };

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        setShowInstallToast(false);
      }
      setDeferredPrompt(null);
      return;
    }
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIos) {
      setShowIosInstallTip((prev) => !prev);
      setShowInstallToast(false);
    } else {
      alert('To install: open your browser menu (⋮) and tap "Install App" or "Add to Home screen".');
    }
  };

  const completeCustomerLogin = async (customer: Customer, lCfg?: LoyaltyConfig) => {
    const targetUid = storeUserId || portalConfig.userId;
    const cleanPhone = (customer.phone || '').replace(/\D/g, '').slice(-10);
    setSignedInCustomer(customer);
    if (lCfg) setLoyaltyConfig(lCfg);
    setReqName(customer.name);
    setReqPhone(cleanPhone);
    setPinStep('phone');
    setPendingPinCustomer(null);
    setPinInput('');
    setPinConfirmInput('');
    try {
      localStorage.setItem(PORTAL_CUSTOMER_PHONE_KEY, cleanPhone);
    } catch {}
    const [reqs, dash] = await Promise.all([
      fetchCustomerRequirements(targetUid, cleanPhone),
      fetchCustomerPortalDashboardData(customer, targetUid),
    ]);
    setCustomerRequirements(reqs);
    setDashboardData(dash);
  };

  const handleCustomerSignIn = async (phoneArg?: string, silent = false) => {
    const cleanPhone = (phoneArg ?? loginPhone).replace(/\D/g, '').slice(0, 10);
    if (cleanPhone.length !== 10) {
      if (!silent) setSignInError('Please enter your 10-digit mobile number.');
      return;
    }

    const targetUid = storeUserId || portalConfig.userId;
    setIsSigningIn(true);
    setSignInError(null);
    try {
      const { customer, loyaltyConfig: lCfg } = await lookupCustomerForPortal(cleanPhone, targetUid);
      if (customer) {
        const storedToken = getStoredDeviceToken(targetUid, cleanPhone) || '';
        const pinCheck = await verifyOrSetupCustomerPortalPin({
          customer,
          storeUserId: targetUid,
          mode: 'auto',
          deviceToken: storedToken,
        });
        if (pinCheck.success) {
          await completeCustomerLogin(customer, lCfg);
        } else if (!silent) {
          setPendingPinCustomer(customer);
          setPendingLoyaltyConfig(lCfg);
          setPinInput('');
          setPinConfirmInput('');
          setPinStep(pinCheck.needsPinSetup ? 'set_pin' : 'enter_pin');
        }
      } else {
        if (!silent) {
          setSignInError(
            'No account found for this mobile number yet. Tap "Sign Up" to create your Loyalty & Check-in Card!'
          );
          setSignupPhone(cleanPhone);
        }
      }
    } catch {
      if (!silent) setSignInError('Unable to check your card right now. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleVerifyPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPinCustomer) return;
    if (pinInput.length !== 4) {
      setSignInError('Please enter your 4-digit PIN.');
      return;
    }
    const targetUid = storeUserId || portalConfig.userId;
    setIsSigningIn(true);
    setSignInError(null);
    try {
      const deviceToken = getOrCreateDeviceToken(targetUid, pendingPinCustomer.phone);
      const res = await verifyOrSetupCustomerPortalPin({
        customer: pendingPinCustomer,
        storeUserId: targetUid,
        mode: 'verify_pin',
        pin: pinInput,
        deviceToken,
      });
      if (res.success && res.customer) {
        await completeCustomerLogin(res.customer, pendingLoyaltyConfig);
      } else {
        if (res.customer) setPendingPinCustomer(res.customer);
        setSignInError(res.error || 'Incorrect 4-digit PIN.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSetPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingPinCustomer) return;
    if (pinInput.length !== 4) {
      setSignInError('Please enter a 4-digit PIN.');
      return;
    }
    if (pinInput !== pinConfirmInput) {
      setSignInError('PINs do not match. Please enter the same 4-digit PIN.');
      return;
    }
    const targetUid = storeUserId || portalConfig.userId;
    setIsSigningIn(true);
    setSignInError(null);
    try {
      const deviceToken = getOrCreateDeviceToken(targetUid, pendingPinCustomer.phone);
      const res = await verifyOrSetupCustomerPortalPin({
        customer: pendingPinCustomer,
        storeUserId: targetUid,
        mode: 'set_pin',
        pin: pinInput,
        deviceToken,
      });
      if (res.success && res.customer) {
        await completeCustomerLogin(res.customer, pendingLoyaltyConfig);
      } else {
        setSignInError(res.error || 'Could not save PIN. Please try again.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleCustomerSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetUid = storeUserId || portalConfig.userId;
    const cleanPhone = signupPhone.replace(/\D/g, '').slice(0, 10);
    if (!signupName.trim()) {
      setSignInError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setSignInError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (signupPin.length !== 4) {
      setSignInError('Please set a 4-digit PIN for your account.');
      return;
    }
    setIsSigningIn(true);
    setSignInError(null);
    try {
      const deviceToken = getOrCreateDeviceToken(targetUid, cleanPhone);
      const res = await registerCustomerForPortal(
        {
          name: signupName.trim(),
          phone: cleanPhone,
          email: signupEmail.trim() || undefined,
          birthday: signupBirthday || undefined,
          anniversary: signupAnniversary || undefined,
          pin: signupPin,
          deviceToken,
        },
        targetUid
      );
      if (res.success && res.customer) {
        setSignupPin('');
        await completeCustomerLogin(res.customer);
      } else if (res.existingCustomer) {
        setAuthMode('signin');
        setLoginPhone(cleanPhone);
        setSignInError(res.error || 'Mobile already registered. Please enter your 4-digit PIN.');
      } else {
        setSignInError(res.error || 'Unable to sign up right now.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = () => {
    const targetUid = storeUserId || portalConfig.userId;
    if (signedInCustomer?.phone) {
      clearStoredDeviceToken(targetUid, signedInCustomer.phone);
    }
    setSignedInCustomer(null);
    setCustomerRequirements([]);
    setLoginPhone('');
    setPinStep('phone');
    setPendingPinCustomer(null);
    setPinInput('');
    setPinConfirmInput('');
    try {
      localStorage.removeItem(PORTAL_CUSTOMER_PHONE_KEY);
    } catch {}
  };

  const handleSubmitRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqErrorMsg(null);
    setReqSuccessMsg(null);
    setReqWhatsAppUrl(null);

    const effectiveName = (signedInCustomer?.name || reqName).trim();
    const cleanPhone = (signedInCustomer?.phone || reqPhone).replace(/\D/g, '').slice(-10);
    if (!effectiveName) {
      setReqErrorMsg('Please enter your name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setReqErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!reqTitle.trim()) {
      setReqErrorMsg('Please describe what garment or item you are looking for.');
      return;
    }

    setIsSubmittingReq(true);
    try {
      const res = await submitCustomerRequirement(
        {
          userId: storeUserId || portalConfig.userId,
          customerId: signedInCustomer?.id,
          customerName: effectiveName,
          customerPhone: cleanPhone,
          requirementTitle: reqTitle.trim(),
          category: reqCategory.trim() || undefined,
          preferredSize: reqSize.trim() || undefined,
          budget: reqBudget.trim() || undefined,
          notes:
            [reqVisitDate ? `Preferred Visit: ${reqVisitDate}` : '', reqNotes.trim()]
              .filter(Boolean)
              .join(' | ') || undefined,
        },
        storeUserId || portalConfig.userId
      );

      if (res.success && res.requirement) {
        const reqItem = res.requirement;
        const ownerPhone = (portalConfig.whatsappPhone || portalConfig.callPhone || '')
          .replace(/\D/g, '')
          .slice(-10);
        const waLines = [
          `🛍️ *NEW CUSTOMER REQUIREMENT*`,
          `Store: *${portalConfig.brandName}*`,
          `Customer: *${reqItem.customerName}* (+91 ${reqItem.customerPhone})`,
          `Looking for: *${reqItem.requirementTitle}*`,
          reqItem.category ? `Category: ${reqItem.category}` : '',
          reqItem.preferredSize ? `Size: ${reqItem.preferredSize}` : '',
          reqItem.budget ? `Budget: ₹${reqItem.budget}` : '',
          reqItem.notes ? `Notes: ${reqItem.notes}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        const waUrl =
          ownerPhone.length === 10
            ? `https://wa.me/91${ownerPhone}?text=${encodeURIComponent(waLines)}`
            : `https://wa.me/?text=${encodeURIComponent(waLines)}`;
        setReqWhatsAppUrl(waUrl);
        window.open(waUrl, '_blank');

        setReqSuccessMsg('Your requirement has been sent to our store dashboard & WhatsApp!');
        setCustomerRequirements((prev) => [res.requirement!, ...prev]);
        setReqTitle('');
        setReqCategory('');
        setReqSize('');
        setReqBudget('');
        setReqVisitDate('');
        setReqNotes('');
      } else {
        setReqErrorMsg(res.error || 'Could not submit requirement.');
      }
    } finally {
      setIsSubmittingReq(false);
    }
  };

  const getSocialButtonStyle = (platform: StorePortalSocialLink['platform']) => {
    switch (platform) {
      case 'instagram':
        return {
          icon: <Instagram className="w-4 h-4 shrink-0" />,
          classes: 'bg-gradient-to-r from-pink-600 via-rose-500 to-amber-500 text-white hover:opacity-95',
        };
      case 'facebook':
        return {
          icon: <Facebook className="w-4 h-4 shrink-0" />,
          classes: 'bg-blue-600 text-white hover:bg-blue-700',
        };
      case 'youtube':
        return {
          icon: <Youtube className="w-4 h-4 shrink-0" />,
          classes: 'bg-red-600 text-white hover:bg-red-700',
        };
      case 'whatsapp':
        return {
          icon: <MessageCircle className="w-4 h-4 shrink-0" />,
          classes: 'bg-emerald-600 text-white hover:bg-emerald-700',
        };
      case 'google_review':
        return {
          icon: <Star className="w-4 h-4 shrink-0 fill-current" />,
          classes: 'bg-amber-500 text-slate-950 hover:bg-amber-400',
        };
      case 'x':
        return {
          icon: <span className="w-4 h-4 shrink-0 font-black text-sm leading-none flex items-center justify-center">𝕏</span>,
          classes: 'bg-black text-white hover:bg-slate-900 border border-white/20',
        };
      default:
        return {
          icon: <Globe className="w-4 h-4 shrink-0" />,
          classes: 'bg-slate-800 text-white hover:bg-slate-700',
        };
    }
  };

  const activeSocialLinks = (portalConfig.socialLinks || []).filter(
    (s) =>
      s.enabled &&
      s.url &&
      s.url.trim().length > 0 &&
      s.platform !== 'whatsapp' &&
      s.platform !== 'google_review'
  );

  const stampConfig = loyaltyConfig?.stampCard || DEFAULT_STAMP_CARD_CONFIG;
  const currentStamps = Math.max(
    signedInCustomer?.loyaltyStamps || 0,
    dashboardData.latestSaleStampBalance || 0
  );
  const stampsLeftFor5th = Math.max(0, 5 - currentStamps);
  const stampsLeftFor10th = Math.max(0, 10 - currentStamps);

  const activeTheme = portalConfig.theme || DEFAULT_PORTAL_THEME;
  const isDark = activeTheme.isDark;
  const btnRadius = getPortalButtonRadiusClass(activeTheme.buttonShape);
  const cardSurface = isDark
    ? 'bg-slate-900/85 border-white/10 text-slate-100'
    : 'bg-white/90 border-slate-900/10 text-slate-900 shadow-sm';
  const subSurface = isDark
    ? 'bg-white/5 border-white/10'
    : 'bg-slate-900/5 border-slate-900/10';
  const inputSurface = isDark
    ? 'bg-slate-950 border-white/15 text-white placeholder:text-slate-500'
    : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400';
  const headingTxt = isDark ? 'text-white' : 'text-slate-900';
  const mutedTxt = isDark ? 'text-slate-300' : 'text-slate-600';
  const portalBgStyle: React.CSSProperties = {
    background:
      activeTheme.backgroundType === 'gradient'
        ? `linear-gradient(160deg, ${activeTheme.bgColor1}, ${activeTheme.bgColor2})`
        : activeTheme.bgColor1,
    ...getPortalFontStyle(activeTheme.fontFamily),
  };

  return (
    <div
      style={portalBgStyle}
      className={`min-h-screen w-full max-w-full overflow-x-hidden flex flex-col transition-colors ${
        isDark ? 'text-slate-100' : 'text-slate-900'
      }`}
    >
      {/* Top Brand Header */}
      <header
        className={`border-b px-4 pt-6 pb-6 ${
          isDark ? 'border-white/10 bg-black/20' : 'border-slate-900/10 bg-white/40 backdrop-blur-xs'
        }`}
      >
        <div className="max-w-lg mx-auto flex flex-col items-center text-center space-y-3">
          {(() => {
            const displayMode = portalConfig.logoDisplayMode || 'logo_and_name';
            const size = portalConfig.logoSize || 'md';
            const shape = portalConfig.logoShape || 'auto';
            const heightCls =
              size === 'sm' ? 'h-14' : size === 'lg' ? 'h-24' : size === 'xl' ? 'h-28' : 'h-20';
            const shapeCls =
              shape === 'circle'
                ? 'aspect-square rounded-full p-1'
                : shape === 'square'
                ? 'aspect-square rounded-2xl p-1.5'
                : shape === 'wide'
                ? 'aspect-video max-w-[280px] rounded-2xl p-1.5'
                : shape === 'banner'
                ? 'aspect-[3/1] w-full max-w-[320px] rounded-2xl p-1.5'
                : 'w-auto max-w-[280px] rounded-2xl px-2.5 py-1.5';

            return (
              <>
                {displayMode !== 'name_only' && (
                  portalConfig.logoUrl ? (
                    <div
                      className={`${heightCls} ${shapeCls} bg-white shadow-xl overflow-hidden flex items-center justify-center`}
                      style={{ boxShadow: `0 0 0 2px ${activeTheme.accentColor}` }}
                    >
                      <img
                        src={portalConfig.logoUrl}
                        alt={portalConfig.brandName}
                        className={`h-full w-full object-contain ${shape === 'circle' ? 'rounded-full' : 'rounded-xl'}`}
                      />
                    </div>
                  ) : (
                    <div
                      className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl ring-2 ring-white/20"
                      style={{ backgroundColor: activeTheme.accentColor }}
                    >
                      <Store className="w-8 h-8 text-white" />
                    </div>
                  )
                )}

                <div>
                  {displayMode !== 'logo_only' && (
                    <h1 className={`text-2xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-slate-950'}`}>
                      {isLoadingConfig ? 'Loading Store...' : portalConfig.brandName}
                    </h1>
                  )}
                  {portalConfig.tagline && (
                    <p className={`text-xs mt-1 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {portalConfig.tagline}
                    </p>
                  )}
                </div>
              </>
            );
          })()}

          {/* Action Pills: Install App + Notifications + QR Code */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {!isInstalled && (portalConfig.showInstallBanner ?? true) && (
              <button
                type="button"
                onClick={handleInstallApp}
                style={{ backgroundColor: activeTheme.accentColor }}
                className={`px-3.5 py-2 text-white text-xs font-extrabold ${btnRadius} flex items-center gap-1.5 shadow-md cursor-pointer transition-opacity hover:opacity-90`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Install App on Phone</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleEnableNotifications}
              className={`px-3.5 py-2 text-xs font-bold ${btnRadius} flex items-center gap-1.5 cursor-pointer transition-colors border ${
                notifPermission === 'granted'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : isDark
                  ? 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                  : 'bg-slate-900 text-white border-slate-900'
              }`}
            >
              {notifPermission === 'granted' ? (
                <BellRing className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Bell className="w-3.5 h-3.5" />
              )}
              <span>{notifPermission === 'granted' ? 'Alerts On' : 'Enable Alerts'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className={`px-3.5 py-2 text-xs font-bold ${btnRadius} flex items-center gap-1.5 cursor-pointer transition-colors border ${
                isDark
                  ? 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                  : 'bg-white/80 hover:bg-white text-slate-900 border-slate-300'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} />
              <span>Show Page QR</span>
            </button>
            {!signedInCustomer && (
              <button
                type="button"
                onClick={() => setActiveTab('card')}
                className={`px-3.5 py-2 text-xs font-bold ${btnRadius} flex items-center gap-1.5 cursor-pointer transition-colors border ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/20 text-white border-white/15'
                    : 'bg-white/80 hover:bg-white text-slate-900 border-slate-300'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} />
                <span>Sign In / Sign Up</span>
              </button>
            )}
          </div>
          {notifStatusMsg && (
            <p className="text-[11px] text-emerald-400 font-medium">{notifStatusMsg}</p>
          )}

          {showIosInstallTip && (
            <div className="w-full p-3 rounded-xl bg-indigo-900/60 border border-indigo-400/30 text-[11px] text-indigo-100">
              On iPhone/iPad Safari: tap the <strong>Share</strong> icon at the bottom, then select{' '}
              <strong>Add to Home Screen</strong>.
            </div>
          )}
        </div>
      </header>

      {/* Main Content (pb-24 for bottom nav) */}
      <main className="flex-1 w-full min-w-0 max-w-lg mx-auto px-3.5 sm:px-5 py-4 pb-24 space-y-4 overflow-x-hidden">
        {/* HOME TAB */}
        {activeTab === 'home' && (
          <>
        {/* Direct Call & WhatsApp Card */}
        {(portalConfig.showCallButton ?? true) && portalConfig.callPhone && (
          <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.accentColor }}>
                  Direct Store Contact
                </span>
                <div className={`text-base font-extrabold font-mono mt-0.5 ${headingTxt}`}>
                  +91 {portalConfig.callPhone.replace(/\D/g, '').slice(-10)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${portalConfig.callPhone.replace(/\s+/g, '')}`}
                  style={{ backgroundColor: activeTheme.accentColor }}
                  className={`px-4 py-2.5 text-white text-xs font-bold ${btnRadius} flex items-center gap-1.5 shadow-sm transition-opacity hover:opacity-90`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Now</span>
                </a>
                {portalConfig.whatsappPhone && (
                  <a
                    href={`https://wa.me/91${portalConfig.whatsappPhone.replace(/\D/g, '').slice(-10)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Refer a Friend (+1 Stamp) & Google Review */}
        <PortalPublicGrowthSections
          brandName={portalConfig.brandName}
          whatsappPhone={portalConfig.whatsappPhone || portalConfig.callPhone}
          googleReviewUrl={
            portalConfig.socialLinks?.find((s) => s.platform === 'google_review' && s.url)?.url
          }
          newArrivals={[]}
          showNewArrivals={false}
          showReferral={portalConfig.showReferral ?? true}
          isDark={isDark}
          accentColor={activeTheme.accentColor}
        />

        {/* Bottom Store Address Card on Home */}
        {(portalConfig.showAddress ?? true) && (
          <section className={`${cardSurface} border rounded-2xl p-4 text-center space-y-2`}>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: activeTheme.accentColor }}>
              <MapPin className="w-4 h-4" />
              <span>Visit Our Store</span>
            </div>
            <p className={`text-sm font-semibold ${headingTxt}`}>{portalConfig.address}</p>
            {sanitizeSafeUrl(portalConfig.googleMapsUrl) && (
              <a
                href={sanitizeSafeUrl(portalConfig.googleMapsUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 ${subSurface} border text-xs font-bold rounded-full transition-colors`}
              >
                <MapPin className="w-3.5 h-3.5" style={{ color: activeTheme.accentColor }} />
                <span>Open in Google Maps</span>
              </a>
            )}
          </section>
        )}

        {/* Social Media Icons Row at Bottom of Home (Above Bottom Navigation) */}
        {(portalConfig.showSocialLinks ?? true) && activeSocialLinks.length > 0 && (
          <section className="pt-1 pb-2 text-center space-y-2.5">
            <div className="text-[10px] font-bold uppercase tracking-widest opacity-70">
              Follow Us
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {activeSocialLinks.map((link) => {
                const safeHref = sanitizeSafeUrl(link.url);
                if (!safeHref) return null;
                const style = getSocialButtonStyle(link.platform);
                const btnInlineStyle: React.CSSProperties =
                  activeTheme.buttonStyle === 'outline'
                    ? {
                        background: 'transparent',
                        border: `2px solid ${activeTheme.accentColor}`,
                        color: isDark ? '#ffffff' : '#0f172a',
                      }
                    : activeTheme.buttonStyle === 'glass'
                    ? {
                        background: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
                        backdropFilter: 'blur(8px)',
                        border: `1px solid ${activeTheme.accentColor}`,
                        color: isDark ? '#ffffff' : '#0f172a',
                      }
                    : {};
                return (
                  <a
                    key={link.id}
                    href={safeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={link.label}
                    aria-label={link.label}
                    style={btnInlineStyle}
                    className={`w-12 h-12 ${btnRadius} flex items-center justify-center shadow-md transition-transform active:scale-95 ${
                      activeTheme.buttonStyle === 'filled' ? style.classes : 'hover:opacity-90'
                    }`}
                  >
                    {style.icon}
                  </a>
                );
              })}
            </div>
          </section>
        )}
          </>
        )}

        {/* CHECK-IN CARD TAB */}
        {activeTab === 'card' && (
          <>
        {/* Customer Sign-In & Check-In Card Section */}
        {(portalConfig.showCheckInCard ?? true) && (
        <section id="customer-auth-card" className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
              <h2 className={`text-sm font-extrabold ${headingTxt}`}>
                {signedInCustomer ? 'Your Check-in Card & Rewards' : 'Customer Sign-In (Check-in Card)'}
              </h2>
            </div>
            {signedInCustomer && (
              <button
                type="button"
                onClick={handleSignOut}
                className={`text-[11px] font-semibold flex items-center gap-1 px-2 py-1 rounded-lg border cursor-pointer transition-colors ${
                  isDark
                    ? 'text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border-white/10'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-900/5 hover:bg-slate-900/10 border-slate-900/10'
                }`}
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            )}
          </div>

          {!signedInCustomer ? (
            <div className="space-y-3">
              {/* Sign In / Sign Up Tabs */}
              <div className={`grid grid-cols-2 gap-1.5 ${subSurface} p-1 rounded-xl border text-xs`}>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signin');
                    setSignInError(null);
                  }}
                  className={`py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                    authMode === 'signin'
                      ? 'text-white shadow'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                  style={authMode === 'signin' ? { backgroundColor: activeTheme.accentColor } : undefined}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('signup');
                    setSignInError(null);
                  }}
                  className={`py-2 rounded-lg font-bold transition-colors cursor-pointer ${
                    authMode === 'signup'
                      ? 'text-white shadow'
                      : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                  style={authMode === 'signup' ? { backgroundColor: activeTheme.accentColor } : undefined}
                >
                  Sign Up (New)
                </button>
              </div>

              {authMode === 'signin' ? (
                pinStep === 'enter_pin' && pendingPinCustomer ? (
                  <form onSubmit={handleVerifyPinSubmit} className="space-y-3">
                    <div className={`p-2.5 rounded-xl border text-xs flex items-center justify-between ${subSurface}`}>
                      <div>
                        <div className={`font-bold ${headingTxt}`}>{pendingPinCustomer.name}</div>
                        <div className={`text-[11px] font-mono ${mutedTxt}`}>+91 {pendingPinCustomer.phone}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPinStep('phone');
                          setPendingPinCustomer(null);
                          setPinInput('');
                          setSignInError(null);
                        }}
                        className="text-[11px] font-bold underline cursor-pointer"
                        style={{ color: activeTheme.accentColor }}
                      >
                        Change No.
                      </button>
                    </div>
                    <p className={`text-xs ${mutedTxt}`}>
                      New device detected — enter your <strong className={headingTxt}>4-digit PIN</strong> to continue. (You won't be asked again on this device.)
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        autoFocus
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="4-Digit PIN"
                        className={`flex-1 min-w-0 px-3 py-2.5 text-center text-base tracking-[0.5em] font-mono ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                      <button
                        type="submit"
                        disabled={isSigningIn || pinInput.length !== 4}
                        className={`px-4 py-2.5 disabled:opacity-50 text-white text-xs font-bold ${btnRadius} flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm`}
                        style={{ backgroundColor: activeTheme.accentColor }}
                      >
                        {isSigningIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                        <span>Verify</span>
                      </button>
                    </div>
                    {portalConfig.whatsappPhone && (
                      <a
                        href={`https://wa.me/91${portalConfig.whatsappPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                          `Hi ${portalConfig.brandName}, I forgot my Customer App 4-digit PIN for +91 ${pendingPinCustomer.phone}. Please reset it.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline"
                        style={{ color: activeTheme.accentColor }}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Forgot PIN? Request reset on WhatsApp</span>
                      </a>
                    )}
                  </form>
                ) : pinStep === 'set_pin' && pendingPinCustomer ? (
                  <form onSubmit={handleSetPinSubmit} className="space-y-2.5 text-xs">
                    <div className={`p-2.5 rounded-xl border flex items-center justify-between ${subSurface}`}>
                      <div>
                        <div className={`font-bold ${headingTxt}`}>Welcome, {pendingPinCustomer.name}!</div>
                        <div className={`text-[11px] font-mono ${mutedTxt}`}>+91 {pendingPinCustomer.phone}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setPinStep('phone');
                          setPendingPinCustomer(null);
                          setPinInput('');
                          setPinConfirmInput('');
                          setSignInError(null);
                        }}
                        className="text-[11px] font-bold underline cursor-pointer"
                        style={{ color: activeTheme.accentColor }}
                      >
                        Change No.
                      </button>
                    </div>
                    <p className={mutedTxt}>
                      Create a <strong className={headingTxt}>4-digit PIN</strong> to protect your bills & Khata when signing in from other devices:
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        autoFocus
                        required
                        value={pinInput}
                        onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="Set 4-Digit PIN"
                        className={`w-full px-3 py-2.5 text-center font-mono tracking-[0.35em] ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        required
                        value={pinConfirmInput}
                        onChange={(e) => setPinConfirmInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="Confirm PIN"
                        className={`w-full px-3 py-2.5 text-center font-mono tracking-[0.35em] ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className={`w-full py-2.5 disabled:opacity-60 text-white text-xs font-bold ${btnRadius} flex items-center justify-center gap-1.5 cursor-pointer shadow-sm`}
                      style={{ backgroundColor: activeTheme.accentColor }}
                    >
                      {isSigningIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                      <span>Save PIN & Open My Card</span>
                    </button>
                  </form>
                ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleCustomerSignIn();
                  }}
                  className="space-y-3"
                >
                  <p className={`text-xs ${mutedTxt}`}>
                    Sign in with your 10-digit mobile number to view your{' '}
                    <strong style={{ color: activeTheme.accentColor }}>Fantasy Check-in Card</strong>, previous bills, credit notes, and rewards.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="Enter 10-digit mobile no."
                      className={`flex-1 min-w-0 px-3 py-2.5 text-sm font-mono ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                    />
                    <button
                      type="submit"
                      disabled={isSigningIn}
                      className={`px-4 py-2.5 disabled:opacity-60 text-white text-xs font-bold ${btnRadius} flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm hover:opacity-95 transition-opacity`}
                      style={{ backgroundColor: activeTheme.accentColor }}
                    >
                      {isSigningIn ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <LogIn className="w-4 h-4" />
                      )}
                      <span>Sign In</span>
                    </button>
                  </div>
                </form>
                )
              ) : (
                <form onSubmit={handleCustomerSignUp} className="space-y-2.5 text-xs">
                  <p className={mutedTxt}>
                    Join our Loyalty Club to get your digital{' '}
                    <strong style={{ color: activeTheme.accentColor }}>Fantasy Check-in Card</strong> and track bills & offers!
                  </p>
                  <input
                    type="text"
                    required
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    placeholder="Your Full Name *"
                    className={`w-full px-3.5 py-2.5 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-Digit Mobile Number *"
                    className={`w-full px-3.5 py-2.5 font-mono ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    required
                    value={signupPin}
                    onChange={(e) => setSignupPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="Set 4-Digit Security PIN *"
                    className={`w-full px-3.5 py-2.5 font-mono ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  <input
                    type="email"
                    value={signupEmail}
                    onChange={(e) => setSignupEmail(e.target.value)}
                    placeholder="Email (optional — for digital bills & offers)"
                    className={`w-full px-3.5 py-2.5 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={`block text-[10px] ${mutedTxt} mb-1`}>Birthday (Optional)</label>
                      <input
                        type="date"
                        value={signupBirthday}
                        onChange={(e) => setSignupBirthday(e.target.value)}
                        className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>
                    <div>
                      <label className={`block text-[10px] ${mutedTxt} mb-1`}>Anniversary (Optional)</label>
                      <input
                        type="date"
                        value={signupAnniversary}
                        onChange={(e) => setSignupAnniversary(e.target.value)}
                        className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={isSigningIn}
                    className={`w-full py-2.5 disabled:opacity-60 text-white text-xs font-bold ${btnRadius} flex items-center justify-center gap-1.5 cursor-pointer shadow-sm hover:opacity-95 transition-opacity`}
                    style={{ backgroundColor: activeTheme.accentColor }}
                  >
                    {isSigningIn ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <LogIn className="w-4 h-4" />
                    )}
                    <span>Create My Check-in Card</span>
                  </button>
                </form>
              )}

              {signInError && (
                <div className="text-xs text-amber-300 bg-amber-500/10 border border-amber-400/20 rounded-lg p-2.5 space-y-1.5">
                  <p>{signInError}</p>
                  {authMode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('signup');
                        setSignInError(null);
                      }}
                      className="text-amber-200 underline font-bold cursor-pointer"
                    >
                      Switch to Sign Up →
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Customer Profile Summary */}
              <div className={`flex items-center justify-between rounded-xl p-3 border ${subSurface}`}>
                <div>
                  <div className={`text-sm font-extrabold ${headingTxt}`}>{signedInCustomer.name}</div>
                  <div className={`text-[11px] font-mono ${mutedTxt}`}>
                    +91 {signedInCustomer.phone}
                  </div>
                </div>
                <div className="text-right">
                  {(portalConfig.showLoyaltyPoints ?? true) && (
                    <div
                      className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full border ${
                        isDark
                          ? 'text-amber-300 bg-amber-500/15 border-amber-400/30'
                          : 'text-amber-800 bg-amber-100 border-amber-300'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>{signedInCustomer.loyaltyPoints} Pts</span>
                    </div>
                  )}
                  {(signedInCustomer.outstandingCredit || 0) > 0 && (
                    <div className={`text-[10px] font-mono mt-1 ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                      Khata Due: ₹{(signedInCustomer.outstandingCredit || 0).toLocaleString('en-IN')}
                    </div>
                  )}
                </div>
              </div>

              {/* Live Check-In Card */}
              <LoyaltyStampCard
                customerName={signedInCustomer.name}
                customerPhone={signedInCustomer.phone}
                stamps={currentStamps}
                cyclesCompleted={signedInCustomer.stampCardCyclesCompleted || 0}
                config={stampConfig}
                showTermsInitially={false}
              />

              {/* Check-In Card Details & Stamp History */}
              <div className={`${subSurface} border rounded-xl p-3.5 space-y-2.5`}>
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${headingTxt}`}>Check-in Card Details</span>
                  <span className="font-mono font-bold" style={{ color: activeTheme.accentColor }}>
                    {currentStamps}/10 Stamps · Cycle #{(signedInCustomer.stampCardCyclesCompleted || 0) + 1}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className={`p-2 rounded-lg border ${subSurface}`}>
                    <div className={mutedTxt}>5th Visit Reward</div>
                    <div className={`font-bold ${headingTxt} mt-0.5`}>
                      {currentStamps >= 5 ? 'Unlocked! ₹200 item free' : `${stampsLeftFor5th} more stamp(s)`}
                    </div>
                  </div>
                  <div className={`p-2 rounded-lg border ${subSurface}`}>
                    <div className={mutedTxt}>10th Visit Reward</div>
                    <div className={`font-bold ${headingTxt} mt-0.5`}>
                      {currentStamps >= 10 ? 'Unlocked! ₹400 item free' : `${stampsLeftFor10th} more stamp(s)`}
                    </div>
                  </div>
                </div>

                {signedInCustomer.stampHistory && signedInCustomer.stampHistory.length > 0 && (
                  <div className={`pt-2 border-t space-y-1.5 ${isDark ? 'border-white/10' : 'border-slate-900/10'}`}>
                    <div className={`text-[10px] font-bold uppercase tracking-wider ${mutedTxt}`}>
                      Recent Stamp Activity
                    </div>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                      {signedInCustomer.stampHistory.slice(0, 8).map((log) => (
                        <div
                          key={log.id}
                          className={`flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg border ${subSurface}`}
                        >
                          <div>
                            <span className={`font-semibold ${headingTxt}`}>
                              {log.stampsDelta > 0 ? `+${log.stampsDelta} Stamp` : `${log.stampsDelta} Stamp`}
                            </span>
                            {log.invoiceNumber && (
                              <span className={`${mutedTxt} font-mono ml-1.5`}>
                                #{log.invoiceNumber}
                              </span>
                            )}
                          </div>
                          <span className={`${mutedTxt} text-[10px]`}>
                            {new Date(log.date).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
        )}

        {/* Signed-in Customer Wallet/Khata & Sizes/Family */}
        {signedInCustomer && (
          <PortalSignedInSections
            customer={signedInCustomer}
            onCustomerUpdated={(upd) => setSignedInCustomer(upd)}
            storeUserId={storeUserId || portalConfig.userId}
            brandName={portalConfig.brandName}
            whatsappPhone={portalConfig.whatsappPhone || portalConfig.callPhone}
            sales={dashboardData.sales}
            creditNotes={dashboardData.creditNotes}
            giftVouchers={dashboardData.giftVouchers}
            alterations={dashboardData.alterations}
            storeUpiId={dashboardData.storeUpiId}
            storeUpiName={dashboardData.storeUpiName}
            showPastBills={portalConfig.showPastBills ?? true}
            showWallet={portalConfig.showWallet ?? true}
            showAlterations={portalConfig.showAlterations ?? true}
            sectionFilter="card"
            isDark={isDark}
            accentColor={activeTheme.accentColor}
          />
        )}
          </>
        )}

        {/* BILLS & ALTERATIONS TAB */}
        {activeTab === 'tryon' && portalConfig.enableVirtualTryOn && (
          <VirtualTryOnTab
            portalConfig={portalConfig}
            products={
              tryOnProducts.length > 0
                ? tryOnProducts
                : dashboardData.newArrivals.length > 0
                ? dashboardData.newArrivals
                : publicNewArrivals
            }
            signedInCustomer={signedInCustomer}
            storeUserId={storeUserId}
            isDark={isDark}
            accentColor={activeTheme.accentColor}
          />
        )}

        {activeTab === 'bills' && (
          <>
            {!signedInCustomer ? (
              <section className={`${cardSurface} border rounded-2xl p-6 text-center space-y-3`}>
                <Receipt className="w-8 h-8 mx-auto" style={{ color: activeTheme.accentColor }} />
                <h2 className={`text-sm font-extrabold ${headingTxt}`}>Sign In to View Your Bills & Alterations</h2>
                <p className={`text-xs ${mutedTxt}`}>
                  Access all your past invoices, exchange receipts, and live tailoring status.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('card')}
                  style={{ backgroundColor: activeTheme.accentColor }}
                  className={`px-5 py-2.5 text-white text-xs font-bold ${btnRadius} cursor-pointer hover:opacity-90`}
                >
                  Go to Sign In / Sign Up
                </button>
              </section>
            ) : (
              <PortalSignedInSections
                customer={signedInCustomer}
                onCustomerUpdated={(upd) => setSignedInCustomer(upd)}
                storeUserId={storeUserId || portalConfig.userId}
                brandName={portalConfig.brandName}
                whatsappPhone={portalConfig.whatsappPhone || portalConfig.callPhone}
                sales={dashboardData.sales}
                creditNotes={dashboardData.creditNotes}
                giftVouchers={dashboardData.giftVouchers}
                alterations={dashboardData.alterations}
                storeUpiId={dashboardData.storeUpiId}
                storeUpiName={dashboardData.storeUpiName}
                showPastBills={portalConfig.showPastBills ?? true}
                showWallet={portalConfig.showWallet ?? true}
                showAlterations={portalConfig.showAlterations ?? true}
                sectionFilter="bills"
                isDark={isDark}
                accentColor={activeTheme.accentColor}
              />
            )}
          </>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'alerts' && (
          <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
            <div className={`flex flex-wrap items-center justify-between gap-2 pb-2 border-b ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
                <h2 className={`text-sm font-extrabold ${headingTxt}`}>
                  Notifications & Offers ({visibleNotifications.length})
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {notifPermission !== 'granted' && (
                  <button
                    type="button"
                    onClick={handleEnableNotifications}
                    className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold rounded-lg cursor-pointer"
                  >
                    Enable Push
                  </button>
                )}
                {visibleNotifications.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllNotifications}
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-lg flex items-center gap-1 cursor-pointer border transition-colors ${
                      isDark
                        ? 'bg-white/10 hover:bg-rose-500/20 text-slate-200 hover:text-rose-200 border-white/10'
                        : 'bg-slate-900/5 hover:bg-rose-100 text-slate-700 hover:text-rose-700 border-slate-900/10'
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>
            </div>

            {visibleNotifications.length === 0 ? (
              <div className={`py-10 text-center space-y-2 ${mutedTxt} text-xs`}>
                <Bell className="w-9 h-9 mx-auto opacity-40" />
                <p>You're all caught up! No notifications right now.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {visibleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-3 rounded-xl border text-xs space-y-1.5 ${subSurface}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className={`font-bold ${headingTxt}`}>{n.title}</div>
                        <div className={`text-[10px] ${mutedTxt}`}>
                          {new Date(n.createdAt).toLocaleString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDismissNotification(n.id)}
                        className={`p-1 rounded-lg cursor-pointer shrink-0 transition-colors ${
                          isDark
                            ? 'text-slate-400 hover:text-rose-300 hover:bg-white/10'
                            : 'text-slate-500 hover:text-rose-700 hover:bg-rose-100'
                        }`}
                        title="Remove notification"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className={`${mutedTxt} text-[11px]`}>{n.body}</p>
                    {sanitizeSafeUrl(n.linkUrl) && (
                      <a
                        href={sanitizeSafeUrl(n.linkUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-bold hover:underline pt-0.5"
                        style={{ color: activeTheme.accentColor }}
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* SHOP & REQUIREMENTS TAB */}
        {activeTab === 'shop' && (
          <>
        {/* New Arrivals Showcase */}
        <PortalPublicGrowthSections
          brandName={portalConfig.brandName}
          whatsappPhone={portalConfig.whatsappPhone || portalConfig.callPhone}
          newArrivals={
            dashboardData.newArrivals.length > 0 ? dashboardData.newArrivals : publicNewArrivals
          }
          showNewArrivals={portalConfig.showNewArrivals ?? true}
          showReferral={false}
          isDark={isDark}
          accentColor={activeTheme.accentColor}
        />

        {/* Customer Requirements Form */}
        {(portalConfig.showRequirementsForm ?? true) && (
        <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
          <div className="flex items-center gap-2">
            <ClipboardList className="w-4 h-4" style={{ color: activeTheme.accentColor }} />
            <div>
              <h2 className={`text-sm font-extrabold ${headingTxt}`}>Share Your Requirement</h2>
              <p className={`text-[11px] ${mutedTxt}`}>
                Looking for a specific outfit, size, or custom order? Let us know!
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmitRequirement} className="space-y-2.5 text-xs">
            {signedInCustomer ? (
              <div className={`px-3 py-2 rounded-xl border text-[11px] flex items-center justify-between ${subSurface} ${mutedTxt}`}>
                <span>
                  Requesting as <strong className={headingTxt}>{signedInCustomer.name}</strong>
                </span>
                <span className="font-mono font-bold" style={{ color: activeTheme.accentColor }}>+91 {signedInCustomer.phone}</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="Your Name *"
                  className={`w-full px-3 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={reqPhone}
                  onChange={(e) => setReqPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-Digit Mobile No. *"
                  className={`w-full px-3 py-2 ${inputSurface} border rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>
            )}

            <input
              type="text"
              required
              value={reqTitle}
              onChange={(e) => setReqTitle(e.target.value)}
              placeholder="What are you looking for? (e.g. Festive Kurti, Track Suit) *"
              className={`w-full px-3 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
            />

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                value={reqCategory}
                onChange={(e) => setReqCategory(e.target.value)}
                placeholder="Category"
                className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
              <input
                type="text"
                value={reqSize}
                onChange={(e) => setReqSize(e.target.value)}
                placeholder="Size (e.g. M, XL)"
                className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
              <input
                type="text"
                value={reqBudget}
                onChange={(e) => setReqBudget(e.target.value)}
                placeholder="Budget (₹)"
                className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>
                  Book Store Visit / Fitting Date (Optional)
                </label>
                <input
                  type="date"
                  value={reqVisitDate}
                  onChange={(e) => setReqVisitDate(e.target.value)}
                  className={`w-full px-3 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>
              <div>
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>
                  Color / Tailoring Notes (Optional)
                </label>
                <input
                  type="text"
                  value={reqNotes}
                  onChange={(e) => setReqNotes(e.target.value)}
                  placeholder="Color preference, occasion, notes..."
                  className={`w-full px-3 py-2 ${inputSurface} border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmittingReq}
              className={`w-full py-2.5 disabled:opacity-60 text-white font-bold ${btnRadius} flex items-center justify-center gap-1.5 cursor-pointer transition-opacity hover:opacity-95 shadow-sm`}
              style={{ backgroundColor: activeTheme.accentColor }}
            >
              {isSubmittingReq ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>Submit Requirement</span>
            </button>

            {reqSuccessMsg && (
              <div
                className={`p-3 rounded-xl border space-y-2 ${
                  isDark
                    ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                    : 'bg-emerald-50 border-emerald-300 text-emerald-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{reqSuccessMsg}</span>
                </div>
                {reqWhatsAppUrl && (
                  <a
                    href={reqWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Send on Owner WhatsApp</span>
                  </a>
                )}
              </div>
            )}
            {reqErrorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200">
                {reqErrorMsg}
              </div>
            )}
          </form>

          {/* Customer's Submitted Requirements */}
          {customerRequirements.length > 0 && (
            <div className={`pt-3 border-t space-y-2 ${isDark ? 'border-white/10' : 'border-slate-900/10'}`}>
              <div className={`text-[11px] font-bold uppercase tracking-wider ${mutedTxt}`}>
                Your Recent Requests
              </div>
              {customerRequirements.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${subSurface}`}
                >
                  <div>
                    <div className={`font-bold ${headingTxt}`}>{r.requirementTitle}</div>
                    <div className={`text-[10px] ${mutedTxt} flex items-center gap-1.5 mt-0.5`}>
                      <Clock className="w-3 h-3" />
                      <span>{new Date(r.createdAt).toLocaleDateString('en-IN')}</span>
                      {r.preferredSize && <span>· Size: {r.preferredSize}</span>}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      r.status === 'fulfilled'
                        ? isDark
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-emerald-100 text-emerald-800'
                        : r.status === 'contacted'
                        ? isDark
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-amber-100 text-amber-800'
                        : isDark
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
        )}
          </>
        )}
      </main>

      {/* Sticky Bottom Navigation Bar */}
      <nav
        className={`fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md ${
          isDark
            ? 'bg-slate-950/90 border-white/10 text-slate-300'
            : 'bg-white/95 border-slate-200 text-slate-600'
        }`}
      >
        <div
          className={`max-w-lg mx-auto grid ${
            portalConfig.enableVirtualTryOn ? 'grid-cols-6' : 'grid-cols-5'
          } h-16`}
        >
          {[
            { id: 'home' as const, label: 'Home', icon: Home, badge: 0 },
            { id: 'card' as const, label: 'Check-in', icon: Award, badge: 0 },
            ...(portalConfig.enableVirtualTryOn
              ? [{ id: 'tryon' as const, label: 'Try-On', icon: Sparkles, badge: 0 }]
              : []),
            { id: 'bills' as const, label: 'Bills', icon: Receipt, badge: 0 },
            { id: 'alerts' as const, label: 'Alerts', icon: Bell, badge: visibleNotifications.length },
            { id: 'shop' as const, label: 'Shop', icon: ShoppingBag, badge: 0 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="relative flex flex-col items-center justify-center gap-1 text-[10px] font-bold cursor-pointer transition-colors"
                style={
                  isActive
                    ? { color: activeTheme.accentColor }
                    : undefined
                }
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {tab.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                      {tab.badge > 9 ? '9+' : tab.badge}
                    </span>
                  )}
                </div>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Page QR Code Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4 text-center">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-indigo-600" />
                <span>Scan to Open {portalConfig.brandName}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsQrModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {portalQrDataUrl && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl inline-block">
                <img src={portalQrDataUrl} alt="Store Portal QR" className="w-52 h-52 mx-auto" />
              </div>
            )}
            <p className="text-xs text-slate-600">
              Scan this QR code to view our social links, check-in card, call us, or install our app!
            </p>
            <div className="flex items-center justify-center gap-2">
              {portalQrDataUrl && (
                <a
                  href={portalQrDataUrl}
                  download={`${portalConfig.brandName.replace(/\s+/g, '_')}_QR.png`}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download QR</span>
                </a>
              )}
              {typeof navigator !== 'undefined' && 'share' in navigator && (
                <button
                  type="button"
                  onClick={() =>
                    navigator
                      .share({
                        title: portalConfig.brandName,
                        url: window.location.href,
                      })
                      .catch(() => {})
                  }
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Link</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Install App Floating Toast / Popup */}
      {showInstallToast && !isInstalled && (portalConfig.showInstallBanner ?? true) && (
        <div className="fixed bottom-20 left-3 right-3 z-40 max-w-md mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div
            className={`${cardSurface} border rounded-2xl p-3.5 shadow-2xl backdrop-blur-md flex items-center gap-3`}
          >
            {portalConfig.logoUrl ? (
              <img
                src={portalConfig.logoUrl}
                alt={portalConfig.brandName}
                className="w-11 h-11 rounded-xl object-contain bg-white p-1 border border-slate-200 shrink-0"
              />
            ) : (
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm"
                style={{ backgroundColor: activeTheme.accentColor }}
              >
                <Smartphone className="w-5 h-5" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className={`text-xs font-extrabold truncate ${headingTxt}`}>
                Install {portalConfig.brandName} App
              </div>
              <p className={`text-[11px] leading-snug mt-0.5 ${mutedTxt}`}>
                {/iPad|iPhone|iPod/.test(navigator.userAgent) && !deferredPrompt
                  ? 'Tap Share → Add to Home Screen for 1-tap access'
                  : 'Get instant access to bills, check-in card & offers'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleInstallApp}
              style={{ backgroundColor: activeTheme.accentColor }}
              className={`px-3 py-2 text-white text-[11px] font-extrabold ${btnRadius} shrink-0 shadow-sm cursor-pointer hover:opacity-90 transition-opacity`}
            >
              Install
            </button>
            <button
              type="button"
              onClick={handleDismissInstallToast}
              aria-label="Dismiss install prompt"
              className={`p-1.5 rounded-lg cursor-pointer shrink-0 transition-colors ${
                isDark
                  ? 'text-slate-400 hover:text-white hover:bg-white/10'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-900/5'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
