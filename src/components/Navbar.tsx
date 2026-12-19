import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { GarmentOsLogo } from './common/GarmentOsLogo';
import { OfflineSyncIndicator } from './common/OfflineSyncIndicator';
import { CustomerRequirement } from '../types';
import {
  fetchCustomerRequirements,
  getSupabase,
  updateCustomerRequirementStatus,
} from '../services/supabase';
import {
  RotateCcw,
  HelpCircle,
  Menu,
  ChevronDown,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
  Cloud,
  ClipboardList,
  Phone,
  MessageCircle,
  Check,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onOpenPrinterGuide: () => void;
  isSidebarCollapsed?: boolean;
  onToggleSidebarCollapse?: () => void;
  onOpenMobileSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onTabChange,
  onOpenPrinterGuide,
  isSidebarCollapsed = false,
  onToggleSidebarCollapse,
  onOpenMobileSidebar,
}) => {
  const {
    companies,
    activeCompanyId,
    activeCompany,
    setActiveCompanyId,
    resetToSampleData,
    currentUser,
    lockScreen,
    cloudUser,
    setCloudAuthModalOpen,
  } = useApp();

  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isReqMenuOpen, setIsReqMenuOpen] = useState(false);
  const [pendingReqs, setPendingReqs] = useState<CustomerRequirement[]>([]);

  useEffect(() => {
    let mounted = true;
    const loadReqs = async () => {
      const list = await fetchCustomerRequirements(cloudUser?.id);
      if (mounted) {
        setPendingReqs(list.filter((r) => r.status === 'pending'));
      }
    };
    loadReqs();
    const timer = setInterval(loadReqs, 25000);
    const supabase = getSupabase();
    const channel = supabase
      ? supabase
          .channel('navbar_customer_reqs')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'customer_requirements' },
            loadReqs
          )
          .subscribe()
      : null;

    return () => {
      mounted = false;
      clearInterval(timer);
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [cloudUser?.id]);

  const handleReset = () => {
    if (
      confirm(
        'Reset application state to sample clothing shop data? (Restores 2 companies, sample inventory, dual-ledger vendors, and CRM customers)'
      )
    ) {
      resetToSampleData();
    }
  };

  const getRoleStyle = (role: string) => {
    switch (role) {
      case 'admin':
        return {
          label: 'Admin',
          badge: 'bg-purple-100 text-purple-800 border-purple-200',
          dot: 'bg-purple-600',
        };
      case 'store_manager':
        return {
          label: 'Manager',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-600',
        };
      case 'sales_cashier':
      default:
        return {
          label: 'Cashier',
          badge: 'bg-amber-100 text-amber-800 border-amber-200',
          dot: 'bg-amber-600',
        };
    }
  };

  const roleInfo = getRoleStyle(currentUser.role);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 no-print">
      <div className="w-full px-2.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 h-16">
        {/* Zone 1: Sidebar Toggle & Brand Wordmark */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Mobile Menu Trigger (< lg) */}
          {onOpenMobileSidebar && (
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              title="Open Navigation Menu"
              className="w-9 h-9 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          {/* Desktop Sidebar Collapse / Expand Toggle (>= lg) */}
          {onToggleSidebarCollapse && (
            <button
              type="button"
              onClick={onToggleSidebarCollapse}
              title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              className="w-9 h-9 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 hidden lg:flex items-center justify-center cursor-pointer transition-colors"
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="w-5 h-5 text-indigo-600" />
              ) : (
                <PanelLeftClose className="w-5 h-5" />
              )}
            </button>
          )}

          {/* Brand Logo & Wordmark */}
          <button
            onClick={() => onTabChange('pos')}
            className="text-left group flex items-center gap-2 cursor-pointer"
          >
            <GarmentOsLogo size="sm" />
            <div className="flex flex-col">
              <span className="text-sm font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                Garment <span className="text-indigo-600">OS</span>
              </span>
              <span className="text-[10px] text-slate-400 font-medium tracking-normal -mt-0.5 hidden xs:inline">
                POS & Retail CRM
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Active Company Profile Selector, Staff Badge & Tools (Other Top Items) */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Active Company Pill Dropdown (Only for Admin & Store Manager) */}
          {currentUser.role !== 'sales_cashier' && (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setIsCompanyDropdownOpen(!isCompanyDropdownOpen)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    activeCompany.type === 'billed' ? 'bg-indigo-600' : 'bg-emerald-600'
                  }`}
                />
                <span className="max-w-[110px] md:max-w-[150px] truncate">
                  {activeCompany.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isCompanyDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-50 text-xs">
                  <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Switch Active Billing Entity
                  </div>
                  {companies.map((c) => {
                    const isCur = c.id === activeCompanyId;
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setActiveCompanyId(c.id);
                          setIsCompanyDropdownOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                          isCur
                            ? 'bg-indigo-50 font-bold text-indigo-900'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div>
                          <div className="truncate">{c.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">
                            {c.type === 'billed' ? 'Official GST Invoices' : 'Cash Counter Memo'}
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-1 rounded">
                          {c.invoicePrefix}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Staff Profile Badge with Fast Role Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-xs cursor-pointer"
              title="Click to switch staff role or view account"
            >
              <div className="w-6 h-6 rounded-md bg-slate-900 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                {currentUser.avatar}
              </div>
              <div className="hidden md:flex flex-col text-left">
                <span className="font-bold text-slate-800 leading-tight text-[11px] truncate max-w-[100px]">
                  {currentUser.fullName.split(' ')[0]}
                </span>
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider px-1 py-0.2 rounded border ${roleInfo.badge} w-fit`}
                >
                  {roleInfo.label}
                </span>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 text-xs animate-in fade-in">
                <div className="px-2 py-1.5 border-b border-slate-100 mb-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Active Staff Account
                  </div>
                  <div className="font-bold text-slate-900 text-xs mt-0.5">{currentUser.fullName}</div>
                  <div className="text-[10px] text-slate-500 font-mono">@{currentUser.username} ({currentUser.role})</div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      lockScreen('Switch staff account');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Lock &amp; Switch Staff</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Live Customer Requirements Inbox Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsReqMenuOpen((p) => !p)}
              title="Customer Requirements submitted from Customer App"
              className="relative min-h-[36px] px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden md:inline">Requests</span>
              {pendingReqs.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                  {pendingReqs.length}
                </span>
              )}
            </button>

            {isReqMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-slate-900">
                    Pending Customer Requests ({pendingReqs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setIsReqMenuOpen(false);
                      onTabChange('crm');
                    }}
                    className="text-indigo-600 hover:underline font-bold cursor-pointer"
                  >
                    Open CRM
                  </button>
                </div>
                {pendingReqs.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">
                    No pending customer requests.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {pendingReqs.slice(0, 6).map((req) => (
                      <div key={req.id} className="p-3 text-xs space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-slate-900">{req.requirementTitle}</div>
                            <div className="text-[11px] text-slate-500">
                              {req.customerName} · <span className="font-mono">{req.customerPhone}</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              setPendingReqs((p) => p.filter((x) => x.id !== req.id));
                              await updateCustomerRequirementStatus(req.id, 'contacted', cloudUser?.id);
                            }}
                            title="Mark as Contacted"
                            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 pt-0.5">
                          <a
                            href={`tel:${req.customerPhone}`}
                            className="px-2 py-1 bg-indigo-50 text-indigo-700 font-bold rounded text-[10px] flex items-center gap-1"
                          >
                            <Phone className="w-2.5 h-2.5" />
                            <span>Call</span>
                          </a>
                          <a
                            href={`https://wa.me/91${req.customerPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                              `Hi ${req.customerName}, regarding your requirement "${req.requirementTitle}"...`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2 py-1 bg-emerald-50 text-emerald-700 font-bold rounded text-[10px] flex items-center gap-1"
                          >
                            <MessageCircle className="w-2.5 h-2.5" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Offline-First PWA Synchronization Indicator */}
          <OfflineSyncIndicator />

          {/* Multi-Device Cloud Sync Button / Badge */}
          <button
            type="button"
            onClick={() => setCloudAuthModalOpen(true)}
            title={
              cloudUser
                ? `Signed in as @${cloudUser.username || cloudUser.email} (Cloud Synced)`
                : 'Sign in to sync store catalog & sales across devices'
            }
            className={`min-h-[36px] px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer border flex items-center gap-1.5 ${
              cloudUser
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 shadow-2xs'
                : 'bg-indigo-600 text-white border-indigo-700 hover:bg-indigo-700 shadow-xs'
            }`}
          >
            {cloudUser ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="hidden sm:inline font-bold">Cloud Synced</span>
                <span className="sm:hidden font-bold">Cloud</span>
              </>
            ) : (
              <>
                <Cloud className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline font-bold">Sync Devices</span>
                <span className="sm:hidden font-bold">Sync</span>
              </>
            )}
          </button>

          {/* Landing Page Button */}
          <button
            onClick={() => onTabChange(currentTab === 'landing' ? 'pos' : 'landing')}
            title="View Modern Clean Landing Page & Product Overview"
            className={`flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer border ${
              currentTab === 'landing'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border-indigo-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="hidden md:inline">{currentTab === 'landing' ? 'Back to POS' : 'Landing Page'}</span>
          </button>

          {/* Quick Lock Terminal Button */}
          <button
            onClick={() => lockScreen('Terminal locked by staff')}
            title="Lock Front UI (Staff Handover / Away)"
            className="flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
            <span className="hidden sm:inline">Lock</span>
          </button>

          {/* Thermal Printer Settings Guide */}
          <button
            onClick={onOpenPrinterGuide}
            title="58mm Thermal Printer Setup Guide"
            className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Reset Seed Data (Admin Only) */}
          {currentUser.role === 'admin' && (
            <button
              onClick={handleReset}
              title="Reset to Sample Seed Data"
              className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors hidden sm:flex cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
