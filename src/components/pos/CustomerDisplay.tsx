import React, { useState, useEffect, useMemo, useRef } from 'react';
import QRCode from 'qrcode';
import { Company, CustomerDisplayPayload } from '../../types';
import {
  listenCustomerDisplay,
  getCurrentCustomerDisplay,
} from '../../utils/customerDisplaySync';
import { buildUpiPaymentUri } from '../../utils/upi';
import {
  ShoppingBag,
  Sparkles,
  Smartphone,
  Star,
  CheckCircle2,
  Maximize2,
  Minimize2,
  Clock,
  Scissors,
  ShieldCheck,
  Tag,
  ArrowRight,
  CreditCard,
  Banknote,
  QrCode,
  Gift,
  Sun,
  Moon,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Settings,
  X,
  Volume2,
  VolumeX,
  Video,
  Image as ImageIcon,
  Flame,
  Palette,
  Crown,
  Percent,
  Check,
  BellRing,
  Award,
  Menu,
} from 'lucide-react';
import { LoyaltyStampCard } from '../loyalty/LoyaltyStampCard';
import { fetchStorePortalConfig } from '../../services/supabase';

import {
  FestiveThemeKey,
  FestiveThemeConfig,
  FESTIVE_THEMES,
  IdleMediaSlide,
  DEFAULT_SLIDES,
  DEFAULT_PROMOS,
  CustomerDisplayCustomConfig,
  loadCustomerDisplayConfig,
  saveCustomerDisplayConfig,
  listenCustomerDisplayConfig,
} from '../../utils/customerDisplayConfig';

function loadActiveCompanyFallback(): Partial<Company> | null {
  try {
    const rawCompanies = localStorage.getItem('verve_clothing_companies_v2');
    const companies: Company[] = rawCompanies ? JSON.parse(rawCompanies) : [];
    const activeId = localStorage.getItem('verve_clothing_active_company_v2');
    if (Array.isArray(companies) && companies.length > 0) {
      return companies.find((c) => c.id === activeId) || companies[0];
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function loadAnyCompanyLogoFallback(): string | undefined {
  try {
    const rawCompanies = localStorage.getItem('verve_clothing_companies_v2');
    const companies: Company[] = rawCompanies ? JSON.parse(rawCompanies) : [];
    if (Array.isArray(companies)) {
      const withLogo = companies.find((c) => c.logoUrl && c.logoUrl.trim().length > 0);
      return withLogo?.logoUrl;
    }
  } catch {
    // Ignore storage read errors
  }
  return undefined;
}

export const CustomerDisplay: React.FC = () => {
  const [activeCompany, setActiveCompany] = useState<Partial<Company> | null>(() => loadActiveCompanyFallback());
  const [fallbackCompanyLogoUrl, setFallbackCompanyLogoUrl] = useState<string | undefined>(() => loadAnyCompanyLogoFallback());
  const [cloudStoreLogoUrl, setCloudStoreLogoUrl] = useState<string | undefined>(undefined);
  const [config, setConfig] = useState<CustomerDisplayCustomConfig>(() => loadCustomerDisplayConfig());
  const [logoLoadError, setLogoLoadError] = useState(false);

  const [payload, setPayload] = useState<CustomerDisplayPayload>(() => {
    return (
      getCurrentCustomerDisplay() || {
        state: 'idle',
        companyName: activeCompany?.name || 'Fantasy Outfits',
        companyTagline: activeCompany?.tagline || 'Premium Apparel & Ethnic Fashion Store',
        companyLogoUrl: activeCompany?.logoUrl,
        companyLogoDisplayMode: activeCompany?.logoDisplayMode,
        companyCustomerScreenLogoDisplayMode: activeCompany?.customerScreenLogoDisplayMode,
        items: [],
        subtotal: 0,
        discountTotal: 0,
        taxTotal: 0,
        grandTotal: 0,
        timestamp: Date.now(),
      }
    );
  });

  // Light / Dark Mode State
  const [displayMode, setDisplayMode] = useState<'dark' | 'light'>(() => {
    return config.displayMode || 'dark';
  });

  const toggleDisplayMode = () => {
    setDisplayMode((prev) => {
      const next: 'dark' | 'light' = prev === 'dark' ? 'light' : 'dark';
      const updated: CustomerDisplayCustomConfig = { ...config, displayMode: next };
      setConfig(updated);
      saveCustomerDisplayConfig(updated);
      return next;
    });
  };

  // Festive Theme State
  const [festiveThemeKey, setFestiveThemeKey] = useState<FestiveThemeKey>(() => {
    return config.activeFestiveTheme || 'modern';
  });

  const [isHeaderMenuOpen, setIsHeaderMenuOpen] = useState(false);
  const headerMenuRef = useRef<HTMLDivElement>(null);
  const activeTheme = FESTIVE_THEMES[festiveThemeKey] || FESTIVE_THEMES.modern;

  const selectFestiveTheme = (themeKey: FestiveThemeKey) => {
    setFestiveThemeKey(themeKey);
    const updated = { ...config, activeFestiveTheme: themeKey };
    setConfig(updated);
    saveCustomerDisplayConfig(updated);
    setIsHeaderMenuOpen(false);
  };

  useEffect(() => {
    if (!isHeaderMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (headerMenuRef.current && !headerMenuRef.current.contains(event.target as Node)) {
        setIsHeaderMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsHeaderMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isHeaderMenuOpen]);

  // Slideshow State
  const [slides, setSlides] = useState<IdleMediaSlide[]>(() => {
    return config.slides && config.slides.length > 0 ? config.slides : DEFAULT_SLIDES;
  });

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);
  const [activePromoIndex, setActivePromoIndex] = useState(0);

  // Fantasy Check-in Stamp Card Modal Preview
  const [isStampModalOpen, setIsStampModalOpen] = useState(false);

  useEffect(() => {
    if (payload.showStampCardModal !== undefined) {
      setIsStampModalOpen(payload.showStampCardModal);
    }
  }, [payload.showStampCardModal]);

  // Marquee announcement text
  const [tickerText, setTickerText] = useState<string>(() => {
    return (
      config.marqueeText ||
      '✨ Welcome to our Store • Complimentary Master-Tailor Alterations • Instant UPI, Card & Cash Payments Accepted • 7-Day Exchange Guarantee with Tags • Follow us for latest drops!'
    );
  });

  // Real-time synchronization with Customer Display Studio admin updates
  useEffect(() => {
    const unsub = listenCustomerDisplayConfig((updatedConfig) => {
      setConfig(updatedConfig);
      setDisplayMode(updatedConfig.displayMode);
      setFestiveThemeKey(updatedConfig.activeFestiveTheme);
      if (updatedConfig.slides && updatedConfig.slides.length > 0) {
        setSlides(updatedConfig.slides);
      }
      setTickerText(updatedConfig.marqueeText);
    });
    return () => unsub();
  }, [config]);

  // Listen to live broadcast updates from cashier POS screen
  useEffect(() => {
    const unsubscribe = listenCustomerDisplay((updated) => {
      setPayload(updated);
    });
    return () => unsubscribe();
  }, []);

  // Keep active company fallback in sync across tabs (e.g. logo uploaded in Company Settings)
  useEffect(() => {
    const handleCompanyStorage = (event: StorageEvent) => {
      if (
        event.key === 'verve_clothing_companies_v2' ||
        event.key === 'verve_clothing_active_company_v2'
      ) {
        setActiveCompany(loadActiveCompanyFallback());
        setFallbackCompanyLogoUrl(loadAnyCompanyLogoFallback());
      }
    };
    window.addEventListener('storage', handleCompanyStorage);
    return () => window.removeEventListener('storage', handleCompanyStorage);
  }, []);

  // Fetch store/company logo from Supabase (works even if customer display runs on a fresh browser/monitor)
  useEffect(() => {
    let cancelled = false;
    fetchStorePortalConfig()
      .then((portalCfg) => {
        if (!cancelled && portalCfg?.logoUrl) {
          setCloudStoreLogoUrl(portalCfg.logoUrl);
        }
      })
      .catch(() => {
        // Ignore network errors on customer display
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Live Clock updater
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Idle Carousel Rotation
  useEffect(() => {
    if (payload.state !== 'idle' || isPaused || slides.length === 0) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [payload.state, isPaused, slides.length]);

  // Promotional Offer Rotation
  useEffect(() => {
    if (payload.state !== 'idle') return;
    const interval = setInterval(() => {
      setActivePromoIndex((prev) => (prev + 1) % (config.promoCards?.length || DEFAULT_PROMOS.length));
    }, 4500);
    return () => clearInterval(interval);
  }, [payload.state, config.promoCards]);

  // Generate UPI QR SVG
  const [upiQrDataUrl, setUpiQrDataUrl] = useState<string>('');

  // Fallback UPI URI generation if not passed by cashier
  const effectiveUpiUri = useMemo(() => {
    if (payload.upiUri) return payload.upiUri;
    if (payload.grandTotal > 0) {
      return buildUpiPaymentUri({
        upiId: 'retailstore@upi',
        payeeName: payload.companyName || 'Garment Store',
        amount: payload.grandTotal,
        transactionNote: `${payload.companyName || 'Store'} Purchase`,
      });
    }
    return '';
  }, [payload.upiUri, payload.grandTotal, payload.companyName]);

  useEffect(() => {
    if (effectiveUpiUri && (payload.state === 'payment' || payload.state === 'cart')) {
      QRCode.toDataURL(
        effectiveUpiUri,
        {
          width: 340,
          margin: 1.5,
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
          errorCorrectionLevel: 'M',
        },
        (err, url) => {
          if (!err && url) {
            setUpiQrDataUrl(url);
          }
        }
      );
    } else {
      setUpiQrDataUrl('');
    }
  }, [effectiveUpiUri, payload.state]);

  // Generate Google Review QR SVG
  const [reviewQrDataUrl, setReviewQrDataUrl] = useState<string>('');
  useEffect(() => {
    const reviewUrl = payload.googleReviewUrl || 'https://g.page/r/garment-os-reviews';
    if (payload.state === 'completed' && reviewUrl) {
      QRCode.toDataURL(
        reviewUrl,
        {
          width: 240,
          margin: 1.5,
          color: {
            dark: '#000000',
            light: '#ffffff',
          },
          errorCorrectionLevel: 'M',
        },
        (err, url) => {
          if (!err && url) {
            setReviewQrDataUrl(url);
          }
        }
      );
    }
  }, [payload.googleReviewUrl, payload.state]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => { });
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => { });
    }
  };

  const formattedTimeStr = currentTime.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDateStr = currentTime.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  const totalItemPieces = useMemo(() => {
    return payload.items.reduce((sum, i) => sum + i.qty, 0);
  }, [payload.items]);

  const isLight = displayMode === 'light';

  // Current Slide
  const currentSlide = slides[activeSlide] || slides[0] || DEFAULT_SLIDES[0];
  const promoNotifications = useMemo(() => {
    return config.promoCards && config.promoCards.length > 0 ? config.promoCards : DEFAULT_PROMOS;
  }, [config.promoCards]);
  const activePromo = promoNotifications[activePromoIndex % promoNotifications.length] || promoNotifications[0];
  const effectiveBrandName = config.brandNameOverride || payload.companyName || activeCompany?.name || 'Fashion Boutique';
  const effectiveBrandTagline = config.brandTaglineOverride || payload.companyTagline || activeCompany?.tagline || 'Apparel & Ethnic Fashion Boutique';
  const usingFallbackStoreLogo = !payload.companyLogoUrl && !activeCompany?.logoUrl && Boolean(fallbackCompanyLogoUrl || cloudStoreLogoUrl);
  const effectiveLogoUrl =
    payload.companyLogoUrl ||
    activeCompany?.logoUrl ||
    fallbackCompanyLogoUrl ||
    cloudStoreLogoUrl;
  const effectiveLogoMode = usingFallbackStoreLogo
    ? 'logo_and_name'
    : payload.companyCustomerScreenLogoDisplayMode ||
      payload.companyLogoDisplayMode ||
      activeCompany?.customerScreenLogoDisplayMode ||
      activeCompany?.logoDisplayMode ||
      (effectiveLogoUrl ? 'logo_and_name' : 'name_only');

  useEffect(() => {
    setLogoLoadError(false);
  }, [effectiveLogoUrl]);

  const formatDisplayPhone = (phone?: string) => {
    if (!phone) return '';
    if (!config.maskCustomerPhone) return phone;
    const clean = phone.replace(/\s+/g, '');
    if (clean.length <= 5) return clean;
    return `${clean.slice(0, 5)}${'*'.repeat(Math.max(3, clean.length - 5))}`;
  };

  const greetingSizeClass =
    config.customerGreetingSize === '3xl'
      ? 'text-xl sm:text-3xl'
      : config.customerGreetingSize === '2xl'
        ? 'text-lg sm:text-2xl'
        : 'text-base sm:text-xl';

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 36 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 29 + 7) % 100}%`,
        size: idx % 3 === 0 ? 'text-base' : idx % 2 === 0 ? 'text-xs' : 'text-[10px]',
        duration: `${7 + (idx % 7) * 1.4}s`,
        delay: `-${(idx * 1.3) % 9}s`,
        opacity: idx % 2 === 0 ? 0.85 : 0.6,
      })),
    []
  );

  return (
    <div
      className={`relative h-screen w-screen flex flex-col font-sans select-none overflow-hidden transition-colors duration-300 ${isLight ? 'bg-slate-100 text-slate-800' : 'bg-slate-950 text-slate-100'
        }`}
    >
      {/* ================= CHRISTMAS FALLING SNOW OVERLAY ================= */}
      {festiveThemeKey === 'christmas' && (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
          {snowflakes.map((flake) => (
            <span
              key={flake.id}
              className={`absolute -top-6 select-none animate-snowfall ${flake.size} ${isLight ? 'text-sky-400 drop-shadow-xs' : 'text-white drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]'
                }`}
              style={{
                left: flake.left,
                opacity: flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            >
              ❄
            </span>
          ))}
        </div>
      )}
      {/* ================= FESTIVE GREETING BANNER ================= */}
      {festiveThemeKey !== 'modern' && (
        <div
          className={`h-8 px-6 flex items-center justify-between text-xs font-bold tracking-wide transition-all ${activeTheme.bannerBg
            } ${activeTheme.bannerText}`}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm">{activeTheme.emoji}</span>
            <span>{activeTheme.greeting}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-medium opacity-90">
            <span>{activeTheme.subGreeting}</span>
            <span className="text-sm">{activeTheme.particle}</span>
          </div>
        </div>
      )}

      {/* ================= TOP HEADER BAR ================= */}
      <header
        className={`h-20 border-b px-6 sm:px-10 flex items-center justify-between shrink-0 backdrop-blur-md transition-colors ${isLight
            ? 'bg-white/95 border-slate-200 shadow-xs'
            : 'bg-slate-900/90 border-slate-800'
          }`}
      >
        {/* Brand Logo & Store Header (Based on Display Mode) */}
        <div className="flex items-center gap-3 sm:gap-4">
          {effectiveLogoUrl && !logoLoadError && (effectiveLogoMode === 'logo_and_name' || effectiveLogoMode === 'logo_only') ? (
            <div className="flex items-center gap-3">
              <img
                src={effectiveLogoUrl}
                alt={effectiveBrandName}
                onError={() => setLogoLoadError(true)}
                className="h-12 sm:h-14 max-w-[160px] sm:max-w-[200px] object-contain rounded-xl p-1 bg-white shadow-xs border border-slate-200/60"
              />
              {effectiveLogoMode === 'logo_and_name' && (
                <div>
                  <div className="flex items-center gap-2">
                    <h1
                      className={`text-xl sm:text-2xl font-black tracking-tight uppercase ${isLight ? 'text-slate-900' : 'text-white'
                        }`}
                    >
                      {effectiveBrandName}
                    </h1>
                    {festiveThemeKey !== 'modern' && (
                      <span className="text-base" title={activeTheme.name}>
                        {activeTheme.emoji}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs font-medium tracking-wide ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    {effectiveBrandTagline}
                  </p>
                </div>
              )}
              {effectiveLogoMode === 'logo_only' &&
                effectiveBrandTagline && (
                  <p className={`hidden md:block text-xs font-medium tracking-wide ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                    {effectiveBrandTagline}
                  </p>
                )}
            </div>
          ) : (
            <>
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg font-black text-xl text-white bg-gradient-to-tr ${
                  activeTheme.accentGradient
                }`}
              >
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1
                    className={`text-xl sm:text-2xl font-black tracking-tight uppercase ${isLight ? 'text-slate-900' : 'text-white'
                      }`}
                  >
                    {effectiveBrandName}
                  </h1>
                  {festiveThemeKey !== 'modern' && (
                    <span className="text-base" title={activeTheme.name}>
                      {activeTheme.emoji}
                    </span>
                  )}
                </div>
                <p className={`text-xs font-medium tracking-wide ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {effectiveBrandTagline}
                </p>
              </div>
            </>
          )}
        </div>

        {/* ================= PROMINENT CUSTOMER RECOGNITION (WELCOME + NAME ONLY) ================= */}
        {payload.customerName ? (
          <div
            className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl border transition-all shadow-sm ${isLight
                ? 'bg-indigo-50 border-indigo-200 text-indigo-950'
                : 'bg-indigo-950/80 border-indigo-500/40 text-indigo-100'
              }`}
          >
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs sm:text-sm uppercase font-extrabold tracking-wider text-indigo-400">
                Welcome,
              </span>
              <span className={`${greetingSizeClass} font-black tracking-tight leading-none`}>
                {payload.customerName}
              </span>
            </div>
          </div>
        ) : (
          /* When in idle mode, show store tagline/festive status */
          <div className="hidden lg:flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Interactive Secondary Screen • Live Billing Updates</span>
          </div>
        )}

        {/* Right Info: Clock, Fullscreen, Hamburger Menu */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Live Clock */}
          <div className="text-right hidden sm:block">
            <div
              className={`text-sm sm:text-base font-extrabold font-mono tracking-wider flex items-center gap-1.5 justify-end ${isLight ? 'text-slate-900' : 'text-white'
                }`}
            >
              <Clock className="w-4 h-4 text-indigo-500" />
              <span>{formattedTimeStr}</span>
            </div>
            <div className={`text-[11px] font-medium ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
              {formattedDateStr}
            </div>
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${isLight
                ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
              }`}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Hamburger Menu (Theme & Display Mode) */}
          <div className="relative" ref={headerMenuRef}>
            <button
              onClick={() => setIsHeaderMenuOpen((prev) => !prev)}
              title="Display Menu (Theme & Light/Dark Mode)"
              aria-label="Open display menu"
              aria-expanded={isHeaderMenuOpen}
              className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${isLight
                  ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                }`}
            >
              {isHeaderMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            {isHeaderMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-64 rounded-2xl p-2 border shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-700 text-white'
                  }`}
              >
                {/* Display Mode Section */}
                <div
                  className={`px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b mb-1 ${isLight ? 'border-slate-200' : 'border-slate-700/50'
                    }`}
                >
                  Display Mode
                </div>
                <button
                  onClick={toggleDisplayMode}
                  title={isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer mb-2 ${isLight
                      ? 'hover:bg-slate-100 text-slate-700'
                      : 'hover:bg-slate-800 text-slate-200'
                    }`}
                >
                  <div className="flex items-center gap-2">
                    {isLight ? (
                      <Moon className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Sun className="w-4 h-4 text-amber-400" />
                    )}
                    <span>{isLight ? 'Switch to Dark Mode' : 'Switch to Light Mode'}</span>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-800 text-slate-300'
                      }`}
                  >
                    {isLight ? 'Light' : 'Dark'}
                  </span>
                </button>

                {/* Festive Theme Section */}
                <div
                  className={`px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b mb-1 flex items-center gap-1.5 ${isLight ? 'border-slate-200' : 'border-slate-700/50'
                    }`}
                >
                  <Palette className="w-3.5 h-3.5 text-amber-500" />
                  <span>Festive Themes</span>
                </div>
                <div className="space-y-1">
                  {Object.values(FESTIVE_THEMES).map((th) => (
                    <button
                      key={th.id}
                      onClick={() => selectFestiveTheme(th.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${festiveThemeKey === th.id
                          ? 'bg-indigo-600 text-white'
                          : isLight
                            ? 'hover:bg-slate-100 text-slate-700'
                            : 'hover:bg-slate-800 text-slate-200'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{th.emoji}</span>
                        <span>{th.name}</span>
                      </div>
                      {festiveThemeKey === th.id && <Check className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ================= MAIN SCREEN BODY ================= */}
      <main className="flex-1 min-h-0 overflow-hidden p-3 sm:p-4 flex flex-col justify-start relative">
        {/* ================= STATE 1: IDLE / MULTIMEDIA SLIDESHOW & OFFERS ================= */}
        {payload.state === 'idle' && (
          <div className="w-full max-w-7xl mx-auto h-full flex flex-col justify-between py-2 animate-in fade-in duration-300">
            {/* Customer Check-in Recognition Bar (When customer is identified) */}
            {payload.customerName && (
              <div
                className={`mb-3 p-3.5 rounded-2xl border flex items-center justify-between shadow-lg transition-all ${isLight
                    ? 'bg-blue-50 border-blue-200 text-blue-950'
                    : 'bg-blue-950/80 border-blue-500/40 text-blue-100'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
                    F
                  </div>
                  <div>
                    <div className="text-xs uppercase font-extrabold tracking-wider text-blue-500 dark:text-blue-300">
                      Check-in Card Active
                    </div>
                    <div className="text-sm font-black">
                      Welcome, {payload.customerName}!{config.showCustomerLoyalty ? ` • ${payload.customerStamps ?? 0}/10 Active Stamps` : ''}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsStampModalOpen(true)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Preview Fantasy Card</span>
                </button>
              </div>
            )}

            {/* Top Carousel / Video Card */}
            <div className="relative w-full flex-1 rounded-3xl overflow-hidden shadow-2xl border flex flex-col justify-end p-8 sm:p-12 transition-all">
              {/* Slide Background: Video or Image */}
              {currentSlide.type === 'video' ? (
                <div className="absolute inset-0 w-full h-full overflow-hidden bg-black">
                  <video
                    src={currentSlide.url}
                    autoPlay
                    loop
                    muted={isVideoMuted}
                    playsInline
                    className="w-full h-full object-cover opacity-80"
                  />
                  <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                    <button
                      onClick={() => setIsVideoMuted(!isVideoMuted)}
                      className="p-2 rounded-xl bg-black/60 text-white hover:bg-black/80 backdrop-blur-md cursor-pointer"
                    >
                      {isVideoMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="absolute inset-0 w-full h-full bg-cover bg-center transition-all duration-700"
                  style={{ backgroundImage: `url(${currentSlide.url})` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                </div>
              )}

              {/* Ambient Glow */}
              <div
                className={`absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-20 bg-gradient-to-tr ${activeTheme.accentGradient
                  }`}
              />

              {/* Floating Slide Content */}
              <div className="relative z-10 space-y-4 max-w-3xl">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-white/20 text-white backdrop-blur-md border border-white/30 flex items-center gap-1.5 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{currentSlide.tag}</span>
                  </span>

                  {currentSlide.discountBadge && (
                    <span className="px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-amber-500 text-slate-950 flex items-center gap-1 shadow-lg animate-pulse">
                      <Percent className="w-3.5 h-3.5" />
                      <span>{currentSlide.discountBadge}</span>
                    </span>
                  )}
                </div>

                <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                  {currentSlide.title}
                </h2>

                <p className="text-base sm:text-lg text-slate-200 font-medium leading-relaxed drop-shadow max-w-2xl">
                  {currentSlide.subtitle}
                </p>

                {/* Slide Controls & Carousel Indicators */}
                <div className="flex items-center gap-4 pt-4">
                  <button
                    onClick={() => setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                    className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    onClick={() => setIsPaused(!isPaused)}
                    className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md cursor-pointer transition-colors"
                  >
                    {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                  </button>

                  <button
                    onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
                    className="p-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md cursor-pointer transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  <div className="flex items-center gap-1.5 ml-2">
                    {slides.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveSlide(idx)}
                        className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${activeSlide === idx ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'
                          }`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={() => setIsCustomizerOpen(true)}
                    className="ml-auto text-xs font-bold text-white/80 hover:text-white bg-black/40 hover:bg-black/60 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Customize Media</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Bottom Row: Rotating Discount Notification & Prompt */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Rotating Offer Notification Banner */}
              <div
                className={`md:col-span-8 p-3.5 rounded-2xl border flex items-center gap-3.5 shadow-sm transition-all ${isLight
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                  }`}
              >
                <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0 shadow-md">
                  <Tag className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-600 font-mono">
                      {activePromo.badge}
                    </span>
                    <span className="font-extrabold text-sm">{activePromo.title}</span>
                    {activePromo.code && (
                      <span className="font-mono font-bold text-xs bg-white/50 px-1.5 py-0.5 rounded text-amber-800">
                        Code: {activePromo.code}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 font-medium truncate mt-0.5">
                    {activePromo.text}
                  </p>
                </div>
              </div>

              {/* Present Items Prompt */}
              <div
                className={`md:col-span-4 p-3.5 rounded-2xl border flex items-center gap-3 text-xs font-bold ${isLight
                    ? 'bg-white border-slate-200 text-slate-700 shadow-xs'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
              >
                <ShoppingBag className="w-5 h-5 text-indigo-500 animate-bounce shrink-0" />
                <span>Please present your selected clothing garments at the counter</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= STATE 2: CART / SCANNING APPAREL ================= */}
        {payload.state === 'cart' && (
          <div className="h-full w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-4 items-stretch min-h-0 overflow-hidden animate-in fade-in duration-200">
            {/* Left 7 Cols: Live Item List + Bottom Khata Balance */}
            <div
              className={`lg:col-span-7 rounded-3xl border p-3.5 sm:p-4 flex flex-col h-full min-h-0 shadow-xl backdrop-blur-xs transition-colors overflow-hidden ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900/90 border-slate-800 text-slate-100'
                }`}
            >
              {/* Header Bar */}
              <div className={`flex items-center justify-between pb-2.5 border-b shrink-0 ${isLight ? 'border-slate-100' : 'border-slate-800'}`}>
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider">
                  <ShoppingBag className="w-4 h-4 text-indigo-500" />
                  <span>Garments Scanned ({totalItemPieces} pcs)</span>
                </div>
                <span className={`text-[11px] sm:text-xs font-mono font-bold ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                  {payload.items.length} unique items
                </span>
              </div>

              {/* Scanned Items: Auto-Adjusting Density Container (ZERO Scrollbar) */}
              <div className="flex-1 min-h-0 overflow-hidden py-2 flex flex-col justify-start">
                {payload.items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-4">
                    <ShoppingBag className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-2 animate-bounce" />
                    <p className="text-xs font-semibold">Ready to scan garments...</p>
                  </div>
                ) : payload.items.length >= 10 ? (
                  /* 10+ Items: Dual-Column Compact Micro-Grid */
                  <div className="grid grid-cols-2 gap-1.5 h-full overflow-hidden content-start">
                    {payload.items.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className={`py-1.5 px-2 rounded-xl border flex items-center justify-between gap-1.5 transition-all ${isLight
                            ? 'bg-slate-50/90 border-slate-200/80 hover:bg-slate-100'
                            : 'bg-slate-800/60 border-slate-700/60 hover:bg-slate-800'
                          }`}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-6 h-6 rounded-md object-cover shrink-0 border border-white/20" />
                          ) : (
                            <div className="w-5 h-5 rounded-md bg-indigo-600 text-white font-black flex items-center justify-center shrink-0 text-[10px] shadow-2xs">
                              {idx + 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className={`text-[11px] font-bold truncate leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                              {item.name}
                            </div>
                            <div className="text-[9.5px] text-slate-400 font-medium truncate">
                              {item.size ? `Sz ${item.size}` : ''} {item.color ? `• ${item.color}` : ''}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className={`text-xs font-black font-mono leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            ₹{item.total.toFixed(0)}
                          </div>
                          <div className={`text-[9px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            {item.qty > 1 ? `${item.qty} × ₹${item.price.toFixed(0)}` : ''}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : payload.items.length >= 7 ? (
                  /* 7-9 Items: Compact Single-Column Slim Rows */
                  <div className="space-y-1.5 h-full overflow-hidden flex flex-col justify-start">
                    {payload.items.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className={`py-1.5 px-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${isLight
                            ? 'bg-slate-50/90 border-slate-200/80'
                            : 'bg-slate-800/60 border-slate-700/60'
                          }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-7 h-7 rounded-lg object-cover shrink-0 border border-white/20" />
                          ) : (
                            <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-extrabold flex items-center justify-center shrink-0 text-[11px] shadow-2xs">
                              {idx + 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className={`text-xs font-extrabold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                              {item.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                              {item.size && <span className="font-mono font-semibold">Size: {item.size}</span>}
                              {item.color && <span>• {item.color}</span>}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className={`text-xs font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            ₹{item.total.toFixed(2)}
                          </div>
                          <div className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            {item.qty} × ₹{item.price.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : payload.items.length >= 4 ? (
                  /* 4-6 Items: Normal Medium Rows */
                  <div className="space-y-2 h-full overflow-hidden flex flex-col justify-start">
                    {payload.items.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className={`p-2.5 rounded-2xl border flex items-center justify-between gap-3 transition-all ${isLight
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-800/60 border-slate-700/60'
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-9 h-9 rounded-xl object-cover shrink-0 border border-white/20" />
                          ) : (
                            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center shrink-0 text-xs shadow-xs">
                              {idx + 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className={`text-sm font-extrabold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                              {item.name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-xs font-medium">
                              {item.size && (
                                <span className={`px-1.5 py-0.2 rounded font-mono font-bold text-[10px] ${isLight ? 'bg-slate-200 text-slate-800' : 'bg-slate-700 text-slate-200'
                                  }`}>
                                  Size: {item.size}
                                </span>
                              )}
                              {item.color && (
                                <span className={`px-1.5 py-0.2 rounded text-[10px] ${isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-700 text-slate-300'
                                  }`}>
                                  {item.color}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className={`text-sm font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            ₹{item.total.toFixed(2)}
                          </div>
                          <div className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            {item.qty} × ₹{item.price.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* 1-3 Items: Spacious Rows */
                  <div className="space-y-2.5 h-full overflow-hidden flex flex-col justify-start">
                    {payload.items.map((item, idx) => (
                      <div
                        key={`${item.id}-${idx}`}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-all ${isLight
                            ? 'bg-slate-50 border-slate-200'
                            : 'bg-slate-800/60 border-slate-700/60'
                          }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-11 h-11 rounded-xl object-cover shrink-0 border border-white/20" />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white font-black flex items-center justify-center shrink-0 text-sm shadow-xs">
                              {idx + 1}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className={`text-base font-extrabold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>
                              {item.name}
                            </div>
                            <div className="flex items-center gap-2 mt-0.5 text-xs font-medium">
                              {item.size && (
                                <span className={`px-2 py-0.5 rounded-md font-mono font-bold text-[11px] ${isLight ? 'bg-slate-200 text-slate-800' : 'bg-slate-700 text-slate-200'
                                  }`}>
                                  Size: {item.size}
                                </span>
                              )}
                              {item.color && (
                                <span className={`px-2 py-0.5 rounded-md text-[11px] ${isLight ? 'bg-slate-200 text-slate-700' : 'bg-slate-700 text-slate-300'
                                  }`}>
                                  {item.color}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <div className={`text-base font-black font-mono ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            ₹{item.total.toFixed(2)}
                          </div>
                          <div className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>
                            {item.qty} × ₹{item.price.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ================= KHATA BALANCE BAR AT BOTTOM OF LIST ================= */}
              <div className="shrink-0 mt-auto pt-2 border-t border-slate-200/80 dark:border-slate-800">
                {payload.previousKhataIncluded && payload.previousKhataIncluded > 0 ? (
                  <div className="p-2 sm:p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-950 dark:text-amber-100 flex items-center justify-between gap-2.5 shadow-2xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shrink-0 shadow-2xs">
                        <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                            Previous Khata Due:
                          </span>
                          <span className="text-xs sm:text-sm font-black font-mono text-amber-950 dark:text-white">
                            ₹{payload.previousKhataIncluded.toFixed(2)}
                          </span>
                          <span className="px-1.5 sm:px-2 py-0.2 rounded-full bg-emerald-500 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider">
                            ✓ Added to Current Bill
                          </span>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {payload.settledKhataInvoices && payload.settledKhataInvoices.length > 0
                            ? `Settling: ${payload.settledKhataInvoices.map((i) => `#${i.invoiceNumber}`).join(', ')} • Clear all debt!`
                            : 'Pay current bill total to clear all pending customer dues'}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-500 block leading-tight">Due After Bill</span>
                      <span className="text-xs sm:text-sm font-black font-mono text-emerald-600 dark:text-emerald-400 leading-tight">₹0.00 (Cleared)</span>
                    </div>
                  </div>
                ) : payload.customerKhataBalance !== undefined && payload.customerKhataBalance > 0 ? (
                  <div className="p-2 sm:p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-950 dark:text-rose-100 flex items-center justify-between gap-2.5 shadow-2xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-rose-600 text-white flex items-center justify-center font-bold shrink-0 shadow-2xs">
                        <CreditCard className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                            Khata Balance:
                          </span>
                          <span className="text-xs sm:text-sm font-black font-mono text-rose-700 dark:text-rose-300">
                            ₹{payload.customerKhataBalance.toFixed(2)} Due
                          </span>
                        </div>
                        <p className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          Customer has unpaid credit. Ask counter staff to add it to this bill.
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[9px] sm:text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
                        Pending Due
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className={`p-2 rounded-2xl border flex items-center justify-between gap-2 text-xs font-semibold ${isLight ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-slate-800/40 border-slate-800 text-slate-400'
                    }`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 shrink-0" />
                      <span className="truncate">Customer Khata Status:</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold truncate">
                        {payload.customerName ? '₹0.00 Outstanding • All Dues Cleared' : 'Walk-in Shopper • No Debt'}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">Clean Ledger</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 Cols: Bill Payable, UPI QR & Fantasy Stamp Card Preview (ZERO Scrollbar) */}
            <div className="lg:col-span-5 flex flex-col h-full min-h-0 justify-between gap-2.5 overflow-hidden">
              {/* Savings Celebration Banner (if applicable) */}
              {payload.discountTotal > 0 && (
                <div
                  className={`p-2 sm:p-2.5 rounded-2xl border flex items-center justify-between gap-2 shrink-0 shadow-xs transition-all ${isLight
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                      : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                    }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-lg bg-emerald-500 text-white shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-extrabold">
                      You are saving ₹{payload.discountTotal.toFixed(2)} on this purchase!
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-200 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 shrink-0">
                    VIP Offer
                  </span>
                </div>
              )}

              {/* Bill Details Box */}
              <div
                className={`p-3.5 sm:p-4 rounded-3xl border shadow-lg space-y-2 shrink-0 ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800'
                  }`}
              >
                <div className={`space-y-1.5 text-xs pb-2 border-b ${isLight ? 'border-slate-100 text-slate-600' : 'border-slate-800 text-slate-300'}`}>
                  <div className="flex items-center justify-between">
                    <span>Items Subtotal ({totalItemPieces} items)</span>
                    <span className="font-mono font-semibold">₹{payload.subtotal.toFixed(2)}</span>
                  </div>

                  {payload.discountTotal > 0 && (
                    <div className="flex items-center justify-between text-emerald-500 font-bold">
                      <span>Total Discounts & Offers</span>
                      <span className="font-mono">-₹{payload.discountTotal.toFixed(2)}</span>
                    </div>
                  )}

                  {payload.previousKhataIncluded && payload.previousKhataIncluded > 0 && (
                    <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 font-extrabold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                      <span>+ Previous Khata Due (Settlement)</span>
                      <span className="font-mono">+₹{payload.previousKhataIncluded.toFixed(2)}</span>
                    </div>
                  )}

                  <div className={`flex items-center justify-between text-[11px] ${isLight ? 'text-slate-400' : 'text-slate-500'}`}>
                    <span>GST (Indian Garment Tax)</span>
                    <span>Included in MRP</span>
                  </div>
                </div>

                {/* Net Payable Highlight */}
                <div className="flex items-baseline justify-between pt-0.5">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-500 block">
                    {payload.previousKhataIncluded && payload.previousKhataIncluded > 0 ? 'Total Payable (Bill + Khata)' : 'Total Amount Payable'}
                  </span>
                  <div
                    className={`text-3xl sm:text-4xl font-black font-mono tracking-tight leading-none ${isLight ? 'text-slate-950' : 'text-white'
                      }`}
                  >
                    ₹{payload.grandTotal.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* ================= DYNAMIC QR CODE FOR IMMEDIATE PAYMENT ================= */}
              {upiQrDataUrl && (
                <div
                  className={`p-2.5 sm:p-3 rounded-2xl border flex items-center gap-3 shadow-md shrink-0 transition-all ${isLight
                      ? 'bg-emerald-50/80 border-emerald-300 text-slate-900'
                      : 'bg-slate-900 border-emerald-500/50 text-white'
                    }`}
                >
                  <div className="p-1 rounded-xl bg-white shadow-2xs shrink-0">
                    <img
                      src={upiQrDataUrl}
                      alt="Dynamic UPI QR Code"
                      className="w-18 h-18 sm:w-20 sm:h-20 object-contain"
                    />
                  </div>

                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1 text-[11px] font-black text-emerald-600 uppercase tracking-wide">
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Instant Dynamic UPI Pay</span>
                    </div>
                    <div className="text-xl sm:text-2xl font-black font-mono text-emerald-600 leading-tight">
                      ₹{payload.grandTotal.toFixed(2)}
                    </div>
                    <p className={`text-[10px] leading-tight ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                      Scan with PhonePe, Google Pay, Paytm, or BHIM.
                    </p>
                    <div className="flex items-center gap-1.5 pt-0.5 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                      <span>GPay</span> • <span>PhonePe</span> • <span>Paytm</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= FANTASY CHECK-IN CARD PREVIEW SECTION ================= */}
              {payload.customerName && (
                <div
                  className={`p-3 rounded-2xl border shadow-lg flex-1 min-h-0 flex flex-col justify-between overflow-hidden transition-all ${isLight
                      ? 'bg-white border-slate-200 text-slate-900'
                      : 'bg-slate-900/95 border-slate-800 text-white'
                    }`}
                >
                  <div
                    className={`flex items-center justify-between border-b pb-2 mb-1.5 shrink-0 ${isLight ? 'border-slate-100' : 'border-slate-800'
                      }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-2xs">
                        F
                      </div>
                      <div>
                        <h3 className={`font-bold text-xs ${isLight ? 'text-slate-900' : 'text-white'}`}>
                          Fantasy Check-in Card
                        </h3>
                        <p className="text-[10px] text-slate-400 leading-none">
                          Customer: {payload.customerName} {payload.customerPhone ? `(${payload.customerPhone})` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] sm:text-[11px] font-mono font-black text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300 px-1.5 py-0.2 rounded border border-blue-200 dark:border-blue-800">
                        {payload.customerStamps ?? 0} / 10 Stamps
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsStampModalOpen(true)}
                        className="p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        title="Expand Full Card"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden">
                    <LoyaltyStampCard
                      customerName={payload.customerName}
                      customerPhone={payload.customerPhone}
                      stamps={payload.customerStamps ?? 0}
                      cyclesCompleted={payload.customerStampCycles ?? 0}
                      stampsEarnedThisSale={payload.stampsEarnedThisSale ?? 0}
                      config={payload.stampConfig}
                      variant="compact"
                      showTermsInitially={false}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= STATE 3: FULLSCREEN UPI PAYMENT QR ================= */}
        {payload.state === 'payment' && (
          <div className="w-full max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center animate-in zoom-in-95 duration-200">
            {/* Left: Huge High-Contrast QR Code */}
            <div className="bg-white rounded-3xl p-8 flex flex-col items-center justify-center shadow-2xl border-4 border-emerald-500">
              {upiQrDataUrl ? (
                <img
                  src={upiQrDataUrl}
                  alt="Scan to Pay via UPI"
                  className="w-72 h-72 sm:w-80 sm:h-80 object-contain"
                />
              ) : (
                <div className="w-72 h-72 flex flex-col items-center justify-center text-slate-600 gap-3">
                  <QrCode className="w-20 h-20 text-slate-400 animate-pulse" />
                  <span className="text-sm font-bold">Generating Dynamic UPI QR...</span>
                </div>
              )}

              <div className="mt-4 flex items-center gap-3 text-slate-700 font-extrabold text-xs uppercase tracking-wider">
                <span>PhonePe</span>
                <span>•</span>
                <span>Google Pay</span>
                <span>•</span>
                <span>Paytm</span>
                <span>•</span>
                <span>BHIM</span>
              </div>
            </div>

            {/* Right: Payment Instructions & Exact Amount */}
            <div className="space-y-6 text-center md:text-left">
              <div>
                <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-500 border border-emerald-500/30">
                  Instant Payment Checkout
                </span>
                <h2 className={`text-3xl sm:text-5xl font-black mt-3 leading-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                  Please Scan & Pay
                </h2>
                <p className={`text-sm mt-1.5 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                  Point your phone camera or any UPI app at the dynamic QR code.
                </p>
              </div>

              {/* Amount Box */}
              <div
                className={`p-6 rounded-3xl border space-y-1 shadow-lg ${isLight ? 'bg-white border-slate-200' : 'bg-slate-900 border-slate-800'
                  }`}
              >
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Exact Bill Amount
                </span>
                <div className="text-4xl sm:text-6xl font-black font-mono text-emerald-500">
                  ₹{payload.grandTotal.toFixed(2)}
                </div>
                <div className="text-xs text-slate-400 font-medium pt-1">
                  Total Items: {totalItemPieces} garments
                </div>
              </div>

              <div className="flex items-center justify-center md:justify-start gap-2 text-xs font-medium text-emerald-500">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <span>Waiting for payment confirmation from counter...</span>
              </div>
            </div>
          </div>
        )}

        {/* ================= STATE 4: COMPLETED / THANK YOU & GOOGLE REVIEW ================= */}
        {payload.state === 'completed' && (
          <div className="w-full max-w-5xl mx-auto flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in-95 duration-200 overflow-y-auto max-h-[calc(100vh-12rem)] py-2 pr-1">
            {/* Green Checkmark */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500 flex items-center justify-center text-emerald-500 shadow-xl shadow-emerald-500/20 shrink-0">
              <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12 stroke-[2.5]" />
            </div>

            <div>
              <h2 className={`text-2xl sm:text-4xl font-black tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                Thank You for Shopping with Us!
              </h2>
              <p className={`text-xs sm:text-sm mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>
                Your purchase has been completed. Cashier is printing your thermal receipt.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                {payload.invoiceNumber && (
                  <span className="px-3 py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-xs font-mono font-bold text-indigo-400">
                    Invoice: {payload.invoiceNumber}
                  </span>
                )}
                {payload.previousKhataIncluded && payload.previousKhataIncluded > 0 ? (
                  <span className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-emerald-500 flex items-center gap-1.5 shadow-2xs">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Previous Khata Settled: ₹{payload.previousKhataIncluded.toFixed(2)} (All Dues Cleared)</span>
                  </span>
                ) : null}
                {payload.stampsEarnedThisSale && payload.stampsEarnedThisSale > 0 ? (
                  <span className="px-3.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-xs font-extrabold text-emerald-500 flex items-center gap-1.5 shadow-xs">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>+{payload.stampsEarnedThisSale} Check-in Stamp Earned on this Visit!</span>
                  </span>
                ) : null}
              </div>
            </div>

            {/* 2-Column Responsive Layout: Fantasy Check-in Card Preview UI + Google Review */}
            <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-start justify-center">
              {/* Fantasy Check-in Card Preview Card */}
              {payload.customerName && (
                <div className={`${reviewQrDataUrl ? 'md:col-span-7' : 'md:col-span-12 max-w-lg mx-auto'} w-full text-left`}>
                  <div
                    className={`rounded-3xl border shadow-2xl p-5 space-y-3 transition-all ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                  >
                    <div
                      className={`flex items-center justify-between border-b pb-3 ${isLight ? 'border-slate-100' : 'border-slate-800'
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                          F
                        </div>
                        <div>
                          <h3 className={`font-bold text-sm ${isLight ? 'text-slate-900' : 'text-white'}`}>
                            Fantasy Check-in Card Preview
                          </h3>
                          <p className="text-[11px] text-slate-400">
                            Customer: {payload.customerName} {payload.customerPhone ? `(${formatDisplayPhone(payload.customerPhone)})` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-black text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300 px-2 py-0.5 rounded-lg border border-blue-200 dark:border-blue-800">
                        {payload.customerStamps ?? 0} / 10 Stamps
                      </span>
                    </div>

                    <LoyaltyStampCard
                      customerName={payload.customerName}
                      customerPhone={payload.customerPhone}
                      stamps={payload.customerStamps ?? 0}
                      cyclesCompleted={payload.customerStampCycles ?? 0}
                      stampsEarnedThisSale={payload.stampsEarnedThisSale ?? 0}
                      config={payload.stampConfig}
                      variant="card"
                      showTermsInitially={false}
                    />
                  </div>
                </div>
              )}

              {/* Google Review Card */}
              {reviewQrDataUrl && (
                <div className={`${payload.customerName ? 'md:col-span-5' : 'md:col-span-12 max-w-md mx-auto'} w-full`}>
                  <div
                    className={`p-6 rounded-3xl border flex flex-col items-center gap-4 shadow-2xl text-center ${isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-white'
                      }`}
                  >
                    <img
                      src={reviewQrDataUrl}
                      alt="Google Review QR"
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-white p-2 shrink-0 shadow-lg"
                    />
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-center gap-1 text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold">Loved your shopping experience?</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Scan with your phone camera to leave a quick 5-star review on Google!
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ================= MODAL: FANTASY CHECK-IN CARD PREVIEW FULL MODAL ================= */}
      {isStampModalOpen && payload.customerName && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden p-6 space-y-4 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
                  F
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Fantasy Check-in Card Preview
                  </h3>
                  <p className="text-xs text-slate-500">
                    Customer: {payload.customerName} {payload.customerPhone ? `(${payload.customerPhone})` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsStampModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <LoyaltyStampCard
              customerName={payload.customerName}
              customerPhone={payload.customerPhone}
              stamps={payload.customerStamps ?? 0}
              cyclesCompleted={payload.customerStampCycles ?? 0}
              stampsEarnedThisSale={payload.stampsEarnedThisSale ?? 0}
              config={payload.stampConfig}
              variant="card"
              showTermsInitially={false}
            />

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsStampModalOpen(false)}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
              >
                Close Card
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MARQUEE TICKER & FOOTER ================= */}
      {config.enableMarquee !== false && (
        <div
          className={`h-9 border-t px-6 flex items-center overflow-hidden text-xs font-bold tracking-wide transition-colors shrink-0 ${isLight ? 'bg-slate-200/80 border-slate-300 text-slate-700' : 'bg-slate-900 border-slate-800 text-slate-300'
            }`}
        >
          <div className="flex items-center gap-2 shrink-0 mr-4 text-indigo-500 font-extrabold uppercase">
            <BellRing className="w-3.5 h-3.5" />
            <span>Announcements:</span>
          </div>
          <div className="whitespace-nowrap overflow-hidden relative flex-1 min-w-0">
            <div
              className={`whitespace-nowrap ${config.marqueeSpeed === 'slow'
                  ? 'animate-marquee-slow'
                  : config.marqueeSpeed === 'fast'
                    ? 'animate-marquee-fast'
                    : 'animate-marquee'
                }`}
            >
              <span className="pr-16">{tickerText}</span>
              <span className="pr-16" aria-hidden="true">{tickerText}</span>
            </div>
          </div>
        </div>
      )}

      <footer
        className={`h-10 border-t px-6 sm:px-10 flex items-center justify-between text-[11px] transition-colors ${isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-slate-950 border-slate-800 text-slate-500'
          }`}
      >
        <div>
          Powered by <span className="font-bold">Garment OS</span> • Customer Interactive Display
        </div>
        <div>{payload.companyAddress || 'High-Street Retail Counter'}</div>
      </footer>

      {/* ================= MODAL: CUSTOMIZE IDLE MEDIA & OFFERS ================= */}
      {isCustomizerOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`w-full max-w-2xl rounded-3xl p-6 sm:p-8 border shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto ${isLight ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-900 border-slate-800 text-white'
              }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-700/50">
              <div className="flex items-center gap-2 font-black text-lg">
                <Settings className="w-5 h-5 text-indigo-500" />
                <span>Customize Customer Idle Screen</span>
              </div>
              <button
                onClick={() => setIsCustomizerOpen(false)}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Announcement Ticker Text */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Scrolling Bottom Marquee Announcements
              </label>
              <textarea
                value={tickerText}
                onChange={(e) => {
                  setTickerText(e.target.value);
                  try {
                    localStorage.setItem('garment_customer_display_ticker', e.target.value);
                  } catch { }
                }}
                rows={2}
                className={`w-full p-3 rounded-2xl border text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none ${isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-800 border-slate-700 text-white'
                  }`}
                placeholder="Enter store news, exchange policy, festive greetings..."
              />
            </div>

            {/* Media Slides List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Active Idle Slides ({slides.length})
                </span>
                <button
                  onClick={() => {
                    const newSlide: IdleMediaSlide = {
                      id: `slide_${Date.now()}`,
                      type: 'image',
                      url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1600&q=80',
                      tag: 'New Collection',
                      title: 'Fresh Festive Styles',
                      subtitle: 'Premium handloom fabrics and bespoke designer fits.',
                      accent: 'from-indigo-600 to-purple-600',
                      discountBadge: 'Flat 15% Off',
                    };
                    const next = [...slides, newSlide];
                    setSlides(next);
                    localStorage.setItem('garment_customer_display_slides', JSON.stringify(next));
                  }}
                  className="px-3 py-1 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  + Add Slide
                </button>
              </div>

              <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                {slides.map((s, idx) => (
                  <div
                    key={s.id}
                    className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-xs ${isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-800/80 border-slate-700'
                      }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="font-extrabold truncate">{s.title}</div>
                        <div className="text-[11px] text-slate-400 truncate font-mono">
                          {s.type.toUpperCase()}: {s.url}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const filtered = slides.filter((_, i) => i !== idx);
                        setSlides(filtered);
                        localStorage.setItem('garment_customer_display_slides', JSON.stringify(filtered));
                      }}
                      className="text-rose-500 hover:text-rose-700 font-bold px-2 py-1 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-700/50 flex justify-end">
              <button
                onClick={() => setIsCustomizerOpen(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold text-xs text-white cursor-pointer"
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
