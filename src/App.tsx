import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ALL_APP_TABS } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ThermalReceipt } from './components/pos/ThermalReceipt';
import { PrinterGuideModal } from './components/printer/PrinterGuideModal';
import { LoginLockScreen } from './components/auth/LoginLockScreen';
import { FirstTimeSetupModal } from './components/onboarding/FirstTimeSetupModal';
import { CloudAuthModal } from './components/auth/CloudAuthModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { ShieldAlert, Loader2 } from 'lucide-react';

const POSBilling = lazy(() => import('./components/pos/POSBilling').then((m) => ({ default: m.POSBilling })));
const SalesRegister = lazy(() => import('./components/sales/SalesRegister').then((m) => ({ default: m.SalesRegister })));
const InventoryManager = lazy(() => import('./components/inventory/InventoryManager').then((m) => ({ default: m.InventoryManager })));
const PriceTagGenerator = lazy(() => import('./components/tags/PriceTagGenerator').then((m) => ({ default: m.PriceTagGenerator })));
const VendorPurchaseManager = lazy(() => import('./components/vendors/VendorPurchaseManager').then((m) => ({ default: m.VendorPurchaseManager })));
const ReturnsExchangeManager = lazy(() => import('./components/returns/ReturnsExchangeManager').then((m) => ({ default: m.ReturnsExchangeManager })));
const AlterationsManager = lazy(() => import('./components/alterations/AlterationsManager').then((m) => ({ default: m.AlterationsManager })));
const CustomerKhataManager = lazy(() => import('./components/khata/CustomerKhataManager').then((m) => ({ default: m.CustomerKhataManager })));
const DayRegisterManager = lazy(() => import('./components/cash/DayRegisterManager').then((m) => ({ default: m.DayRegisterManager })));
const CustomerCRM = lazy(() => import('./components/crm/CustomerCRM').then((m) => ({ default: m.CustomerCRM })));
const ReportsDashboard = lazy(() => import('./components/reports/ReportsDashboard').then((m) => ({ default: m.ReportsDashboard })));
const SettingsManager = lazy(() => import('./components/settings/SettingsManager').then((m) => ({ default: m.SettingsManager })));
const LandingPage = lazy(() => import('./components/landing/LandingPage').then((m) => ({ default: m.LandingPage })));
const CustomerDisplay = lazy(() => import('./components/pos/CustomerDisplay').then((m) => ({ default: m.CustomerDisplay })));
const CustomerDisplayManager = lazy(() => import('./components/pos/CustomerDisplayManager').then((m) => ({ default: m.CustomerDisplayManager })));
const CustomerPortalPage = lazy(() => import('./components/portal/CustomerPortalPage').then((m) => ({ default: m.CustomerPortalPage })));

const RouteFallback: React.FC<{ dark?: boolean }> = ({ dark = false }) => (
  <div
    className={`min-h-[60vh] flex flex-col items-center justify-center gap-2 text-xs font-semibold ${
      dark ? 'min-h-screen bg-slate-950 text-slate-300' : 'text-slate-500'
    }`}
  >
    <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
    <span>Loading...</span>
  </div>
);

const VALID_TABS = new Set([
  'pos',
  'sales-register',
  'inventory',
  'tags',
  'vendors',
  'returns',
  'khata',
  'alterations',
  'cash',
  'crm',
  'reports',
  'customer-display',
  'settings',
  'companies',
  'landing',
]);

const TAB_TITLES: Record<string, string> = {
  pos: 'POS Billing',
  'sales-register': 'Sales Register',
  inventory: 'Inventory',
  tags: 'Price Tags',
  vendors: 'Vendors & Stock',
  returns: 'Returns & Credit',
  khata: 'Customer Khata',
  alterations: 'Alterations',
  cash: 'Day Register (Z)',
  crm: 'CRM & Loyalty',
  reports: 'Reports & Taxes',
  'customer-display': 'Customer Screen Studio',
  settings: 'Settings',
  companies: 'Settings',
  landing: 'Welcome',
};

function getTabFromPath(): string {
  if (typeof window === 'undefined') return 'pos';
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (!seg) return 'pos';
  return VALID_TABS.has(seg) ? seg : 'pos';
}

const AppContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>(() => getTabFromPath());
  const [isPrinterGuideOpen, setIsPrinterGuideOpen] = useState(false);
  const [accessDeniedNotice, setAccessDeniedNotice] = useState<string | null>(null);

  // Sidebar collapse & mobile drawer states
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('garment_os_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('garment_os_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const {
    activeReceipt,
    isReceiptModalOpen,
    setIsReceiptModalOpen,
    isLocked,
    currentUser,
    hasPermission,
    isOnboardingOpen,
    setIsOnboardingOpen,
  } = useApp();

  const navigateToTab = (tab: string, replace = false) => {
    const normalized = VALID_TABS.has(tab) ? tab : 'pos';
    setCurrentTab(normalized);
    if (typeof window !== 'undefined') {
      const targetPath = `/${normalized}`;
      if (window.location.pathname !== targetPath) {
        if (replace) {
          window.history.replaceState({ tab: normalized }, '', `${targetPath}${window.location.search}${window.location.hash}`);
        } else {
          window.history.pushState({ tab: normalized }, '', targetPath);
        }
      }
    }
  };

  // Keep URL in sync on initial load (e.g. / -> /pos) and handle browser Back/Forward
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isOAuthHash = window.location.hash.includes('access_token') || window.location.search.includes('code=');
    if (!isOAuthHash && window.location.pathname === '/') {
      window.history.replaceState({ tab: currentTab }, '', `/${currentTab}${window.location.search}${window.location.hash}`);
    }
    const onPopState = () => {
      setCurrentTab(getTabFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Update browser tab title
  useEffect(() => {
    const label = TAB_TITLES[currentTab] || 'Garment OS';
    document.title = `${label} - Garment OS`;
  }, [currentTab]);

  // Route protection guard: if role loses access to active tab, redirect to first allowed tab
  useEffect(() => {
    if (hasPermission(currentTab)) {
      setAccessDeniedNotice(null);
      return;
    }
    const firstAllowed = ALL_APP_TABS.find((t) => hasPermission(t.id))?.id || 'landing';
    setAccessDeniedNotice(
      `Tab restricted: Role "${currentUser.role.replace('_', ' ')}" is not authorized to view this section.`
    );
    navigateToTab(firstAllowed, true);
    const timer = setTimeout(() => setAccessDeniedNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [currentTab, currentUser.role, hasPermission]);

  const handleTabChange = (tab: string) => {
    if (hasPermission(tab)) {
      navigateToTab(tab);
    } else {
      setAccessDeniedNotice(`Access restricted for ${currentUser.fullName} (${currentUser.role}).`);
      setTimeout(() => setAccessDeniedNotice(null), 3000);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Front UI Lock Screen Overlay */}
      {isLocked && <LoginLockScreen />}

      {/* Top Bar with Brand, Entity Selector, Staff Switcher & Tools */}
      <Navbar
        currentTab={currentTab}
        onTabChange={handleTabChange}
        onOpenPrinterGuide={() => setIsPrinterGuideOpen(true)}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebarCollapse={toggleSidebarCollapse}
        onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
      />

      {/* Access Denied Feedback Banner */}
      {accessDeniedNotice && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 border-b border-amber-600/30 no-print animate-in fade-in">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{accessDeniedNotice}</span>
        </div>
      )}

      {/* App Shell: Left Vertical Navigation Sidebar + Main Workspace Viewport */}
      <div className="flex-1 flex min-h-0">
        {/* Navigation Sidebar */}
        <Sidebar
          currentTab={currentTab}
          onTabChange={handleTabChange}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenMobile={() => setIsMobileSidebarOpen(true)}
        />

        {/* Main Workspace Viewport */}
        <main className={`flex-1 min-w-0 overflow-y-auto no-print ${currentTab === 'landing' ? 'p-0' : 'p-2 sm:p-4 md:p-6 pb-20 lg:pb-6'}`}>
          <div className={currentTab === 'landing' ? 'w-full' : 'max-w-7xl mx-auto'}>
            <ErrorBoundary compact resetKey={currentTab}>
              <Suspense fallback={<RouteFallback />}>
              {currentTab === 'pos' && hasPermission('pos') && <POSBilling />}
              {currentTab === 'sales-register' && hasPermission('sales-register') && <SalesRegister />}
              {currentTab === 'inventory' && hasPermission('inventory') && (
                <InventoryManager onNavigateToTags={() => navigateToTab('tags')} />
              )}
              {currentTab === 'tags' && hasPermission('tags') && <PriceTagGenerator />}
              {currentTab === 'vendors' && hasPermission('vendors') && <VendorPurchaseManager />}
              {currentTab === 'returns' && hasPermission('returns') && <ReturnsExchangeManager />}
              {currentTab === 'khata' && hasPermission('khata') && <CustomerKhataManager />}
              {currentTab === 'alterations' && hasPermission('alterations') && <AlterationsManager />}
              {currentTab === 'cash' && hasPermission('cash') && <DayRegisterManager />}
              {currentTab === 'crm' && hasPermission('crm') && <CustomerCRM />}
              {currentTab === 'reports' && hasPermission('reports') && <ReportsDashboard />}
              {currentTab === 'customer-display' && hasPermission('customer-display') && (
                <CustomerDisplayManager />
              )}
              {(currentTab === 'settings' || currentTab === 'companies') && hasPermission('settings') && (
                <SettingsManager />
              )}
              {currentTab === 'landing' && (
                <LandingPage
                  onNavigateToPOS={() => navigateToTab('pos')}
                  onNavigateToTab={(t) => navigateToTab(t)}
                />
              )}
              </Suspense>
            </ErrorBoundary>
          </div>
        </main>
      </div>

      {/* Thermal Receipt Preview & Print Modal */}
      <ThermalReceipt
        receipt={activeReceipt}
        isOpen={isReceiptModalOpen}
        onClose={() => setIsReceiptModalOpen(false)}
        onOpenPrinterGuide={() => setIsPrinterGuideOpen(true)}
      />

      {/* Thermal Printer Settings Guide Modal */}
      <PrinterGuideModal
        isOpen={isPrinterGuideOpen}
        onClose={() => setIsPrinterGuideOpen(false)}
      />

      {/* First-Time Setup Wizard Modal */}
      <FirstTimeSetupModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />

      {/* Multi-Device Cloud Sync & Google Auth Modal */}
      <CloudAuthModal />

      {/* Dedicated print mount point for @media print */}
      <div id="print-mount-point" className="hidden print:block fixed inset-0 bg-white z-[99999]" />
    </div>
  );
};

export default function App() {
  const isCustomerPortalMode =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/store' ||
      window.location.pathname.startsWith('/store/') ||
      window.location.pathname === '/connect' ||
      window.location.search.includes('page=store'));

  if (isCustomerPortalMode) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback dark />}>
          <CustomerPortalPage />
        </Suspense>
      </ErrorBoundary>
    );
  }

  const isCustomerDisplayMode =
    typeof window !== 'undefined' &&
    (window.location.search.includes('display=customer') || window.name === 'GarmentPOS_CustomerDisplay');

  if (isCustomerDisplayMode) {
    return (
      <ErrorBoundary>
        <Suspense fallback={<RouteFallback dark />}>
          <CustomerDisplay />
        </Suspense>
      </ErrorBoundary>
    );
  }

  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
