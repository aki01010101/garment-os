import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserAccount } from '../types';
import { GarmentOsLogo } from './common/GarmentOsLogo';
import { OfflineSyncIndicator } from './common/OfflineSyncIndicator';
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
  KeyRound,
  X,
  Eye,
  EyeOff,
  AlertCircle,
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
    users,
    switchUser,
    lockScreen,
    cloudUser,
    setCloudAuthModalOpen,
  } = useApp();

  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [pendingSwitchUser, setPendingSwitchUser] = useState<UserAccount | null>(null);
  const [switchPassword, setSwitchPassword] = useState('');
  const [showSwitchPassword, setShowSwitchPassword] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const handleConfirmSwitchUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingSwitchUser) return;
    if (switchPassword !== pendingSwitchUser.password) {
      setSwitchError(`Incorrect password for ${pendingSwitchUser.fullName}.`);
      return;
    }
    switchUser(pendingSwitchUser);
    setPendingSwitchUser(null);
    setSwitchPassword('');
    setSwitchError(null);
  };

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

                <div className="py-1 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 py-1">
                    Fast Switch Staff Account
                  </div>
                  {users.map((u) => {
                    const isCur = u.id === currentUser.id;
                    return (
                      <button
                        key={u.id}
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          if (u.id === currentUser.id) return;
                          setPendingSwitchUser(u);
                          setSwitchPassword('');
                          setSwitchError(null);
                          setShowSwitchPassword(false);
                        }}
                        className={`w-full text-left px-2 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors cursor-pointer ${
                          isCur
                            ? 'bg-indigo-50 font-bold text-indigo-950 border border-indigo-200'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded bg-slate-800 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                            {u.avatar}
                          </span>
                          <div>
                            <div className="text-[11px] font-semibold">{u.fullName}</div>
                            <div className="text-[9px] text-slate-400 font-mono">
                              {u.role === 'admin'
                                ? 'Admin (Full Access)'
                                : u.role === 'store_manager'
                                ? 'Store Manager'
                                : 'Sales Cashier'}
                            </div>
                          </div>
                        </div>
                        {isCur && (
                          <span className="text-[9px] font-bold px-1.5 py-0.2 bg-indigo-600 text-white rounded">
                            Active
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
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

      {/* Password Prompt Modal for Fast Staff Switcher */}
      {pendingSwitchUser && (
        <div
          className="fixed inset-0 z-[110] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 no-print"
          onClick={() => setPendingSwitchUser(null)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                  {pendingSwitchUser.avatar}
                </div>
                <div>
                  <h4 className="text-sm font-bold leading-tight">Switch to {pendingSwitchUser.fullName}</h4>
                  <p className="text-[11px] text-slate-300 font-mono">@{pendingSwitchUser.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingSwitchUser(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSwitchUser} className="p-4 space-y-3">
              {switchError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{switchError}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                  Enter Password for {pendingSwitchUser.fullName}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <input
                    type={showSwitchPassword ? 'text' : 'password'}
                    value={switchPassword}
                    onChange={(e) => {
                      setSwitchPassword(e.target.value);
                      setSwitchError(null);
                    }}
                    placeholder="Enter staff password"
                    autoFocus
                    required
                    className="w-full pl-9 pr-9 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSwitchPassword(!showSwitchPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showSwitchPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPendingSwitchUser(null)}
                  className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs cursor-pointer"
                >
                  Verify &amp; Switch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
