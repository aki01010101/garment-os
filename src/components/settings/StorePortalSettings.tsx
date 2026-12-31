import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Smartphone,
  ExternalLink,
  Copy,
  Check,
  Save,
  Loader2,
  CheckCircle2,
  Phone,
  MapPin,
  Globe,
  Download,
  Bell,
  Send,
  Plus,
  Trash2,
  Eye,
  Upload,
  Clock,
  Palette,
  RefreshCw,
  Crop,
  Camera,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LogoDisplayMode, StoreNotification, StorePortalConfig, StorePortalTheme } from '../../types';
import { LogoCropModal, LogoCropShape } from './LogoCropModal';
import { CameraPhotoModal } from '../common/CameraPhotoModal';
import {
  DEFAULT_PORTAL_THEME,
  PORTAL_THEME_PRESETS,
  getPortalButtonRadiusClass,
  getPortalFontStyle,
} from '../../utils/portalThemes';
import {
  DEFAULT_STORE_PORTAL_CONFIG,
  deleteStoreNotification,
  fetchPushSubscriptionsCount,
  fetchStoreNotifications,
  fetchStorePortalConfig,
  saveStorePortalConfig,
  sendStoreNotification,
} from '../../services/supabase';

export const StorePortalSettings: React.FC = () => {
  const { activeCompany, cloudUser, storeGoogleReviewUrl } = useApp();
  const [config, setConfig] = useState<StorePortalConfig>(DEFAULT_STORE_PORTAL_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showProfileOverrides, setShowProfileOverrides] = useState(false);

  // Push Notification Composer State
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifTargetPhone, setNotifTargetPhone] = useState('');
  const [notifLinkUrl, setNotifLinkUrl] = useState('');
  const [isSendingNotif, setIsSendingNotif] = useState(false);
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);
  const [sentNotifications, setSentNotifications] = useState<StoreNotification[]>([]);
  const [subscriberCount, setSubscriberCount] = useState(0);

  const storeUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/store${cloudUser?.id ? `?store=${cloudUser.id}` : ''}`
      : '/store';

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    Promise.all([
      fetchStorePortalConfig(cloudUser?.id),
      fetchStoreNotifications(cloudUser?.id, undefined, true),
      fetchPushSubscriptionsCount(cloudUser?.id),
    ])
      .then(([cfg, notifs, subCount]) => {
        if (!mounted) return;
        setConfig({
          ...DEFAULT_STORE_PORTAL_CONFIG,
          ...cfg,
          userId: cloudUser?.id || cfg.userId,
          brandName: cfg.brandName || activeCompany?.name || DEFAULT_STORE_PORTAL_CONFIG.brandName,
          logoUrl: cfg.logoUrl || activeCompany?.logoUrl,
          callPhone: cfg.callPhone || activeCompany?.phone || '',
          address:
            cfg.address ||
            [activeCompany?.address, activeCompany?.city].filter(Boolean).join(', '),
        });
        setSentNotifications(notifs);
        setSubscriberCount(subCount);
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [cloudUser?.id, activeCompany?.id]);

  useEffect(() => {
    QRCode.toDataURL(storeUrl, { width: 240, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [storeUrl]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);
    const cleanWa = (config.whatsappPhone || config.callPhone || '').replace(/\D/g, '').slice(-10);
    const enrichedSocialLinks = config.socialLinks.map((l) => {
      if (l.platform === 'whatsapp' && !l.url && cleanWa.length === 10) {
        return { ...l, url: `https://wa.me/91${cleanWa}` };
      }
      if (l.platform === 'google_review' && !l.url && storeGoogleReviewUrl) {
        return { ...l, url: storeGoogleReviewUrl };
      }
      return l;
    });
    const res = await saveStorePortalConfig({
      ...config,
      socialLinks: enrichedSocialLinks,
      userId: cloudUser?.id || config.userId,
    });
    setIsSaving(false);
    setSaveMessage(
      res.success
        ? 'Customer App & Social Portal settings saved!'
        : `Error: ${res.error || 'Failed to save'}`
    );
  };

  const [cropModalSrc, setCropModalSrc] = useState<string | null>(null);
  const [isLogoCameraOpen, setIsLogoCameraOpen] = useState(false);

  const processLogoFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropModalSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processLogoFile(file);
    e.target.value = '';
  };

  const updateSocialLink = (id: string, patch: { url?: string; label?: string; enabled?: boolean }) => {
    setConfig((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const addCustomLink = () => {
    setConfig((prev) => ({
      ...prev,
      socialLinks: [
        ...prev.socialLinks,
        {
          id: `soc_custom_${Date.now()}`,
          platform: 'custom',
          label: 'New Link Button',
          url: '',
          enabled: true,
        },
      ],
    }));
  };

  const removeCustomLink = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((s) => s.id !== id),
    }));
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifBody.trim()) return;
    setIsSendingNotif(true);
    setNotifFeedback(null);

    const res = await sendStoreNotification(
      {
        userId: cloudUser?.id || config.userId,
        title: notifTitle.trim(),
        body: notifBody.trim(),
        targetPhone: notifTargetPhone.replace(/\D/g, '').slice(0, 10) || undefined,
        linkUrl: notifLinkUrl.trim() || undefined,
      },
      cloudUser?.id || config.userId
    );
    setIsSendingNotif(false);

    if (res.success && res.notification) {
      setSentNotifications((prev) => [res.notification!, ...prev]);
      setNotifTitle('');
      setNotifBody('');
      setNotifTargetPhone('');
      setNotifLinkUrl('');
      setNotifFeedback('Notification sent! Subscribed customers will receive it immediately.');
    } else {
      setNotifFeedback(`Error: ${res.error || 'Could not send notification'}`);
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(storeUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
        <span>Loading Customer App & Portal settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Live Link & QR Share Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 shadow-md flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="space-y-2 flex-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Installable Customer App (PWA)</span>
          </div>
          <h3 className="text-base font-extrabold">
            Your Customer Club, Social Links & Check-in Card Page
          </h3>
          <p className="text-xs text-slate-300">
            Share this link or print the QR code at your counter. Customers can sign in with their mobile number to view their Fantasy Check-in Card, call you, submit requirements, receive notifications, and install it on their phone!
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1 min-w-0">
            <div className="px-3 py-1.5 bg-white/10 border border-white/15 rounded-lg text-[11px] font-mono text-amber-200 break-all max-w-full">
              {storeUrl}
            </div>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedUrl ? 'Copied' : 'Copy Link'}</span>
            </button>
            <a
              href={storeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold rounded-lg flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Customer App</span>
            </a>
          </div>
        </div>

        {qrDataUrl && (
          <div className="bg-white p-3 rounded-xl text-center shrink-0 space-y-1.5">
            <img src={qrDataUrl} alt="Customer Portal QR" className="w-28 h-28 mx-auto" />
            <a
              href={qrDataUrl}
              download={`${config.brandName.replace(/\s+/g, '_')}_CustomerApp_QR.png`}
              className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 hover:text-indigo-900"
            >
              <Download className="w-3 h-3" />
              <span>Download QR</span>
            </a>
          </div>
        )}
      </div>

      {/* Portal Config Form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900">Store Profile (Synced from Billing Entity)</h4>
            <p className="text-[11px] text-slate-500">
              Showing <strong>{config.brandName || activeCompany?.name}</strong> · +91 {config.callPhone || '—'} ·{' '}
              <span className="truncate">{config.address || 'Address from entity'}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowProfileOverrides((p) => !p)}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 rounded-lg font-bold cursor-pointer"
            >
              {showProfileOverrides ? 'Hide Details' : 'Edit / Override Details'}
            </button>
            {activeCompany && (
              <button
                type="button"
                onClick={() => {
                  const syncedPhone = (activeCompany.phone || config.callPhone || '').replace(/\D/g, '').slice(-10);
                  setConfig((prev) => ({
                    ...prev,
                    brandName: activeCompany.name || prev.brandName,
                    tagline: activeCompany.tagline || prev.tagline,
                    logoUrl: activeCompany.logoUrl || prev.logoUrl,
                    callPhone: syncedPhone,
                    whatsappPhone: syncedPhone || prev.whatsappPhone,
                    address: [activeCompany.address, activeCompany.city].filter(Boolean).join(', ') || prev.address,
                    socialLinks: prev.socialLinks.map((l) => {
                      if (l.platform === 'whatsapp' && syncedPhone.length === 10) {
                        return { ...l, url: `https://wa.me/91${syncedPhone}` };
                      }
                      if (l.platform === 'google_review' && storeGoogleReviewUrl) {
                        return { ...l, url: storeGoogleReviewUrl };
                      }
                      return l;
                    }),
                  }));
                }}
                className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Sync Latest</span>
              </button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {showProfileOverrides && (
            <>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Brand Name (Top Header) *</label>
                <input
                  type="text"
                  required
                  value={config.brandName}
                  onChange={(e) => setConfig({ ...config, brandName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Tagline / Subtitle</label>
                <input
                  type="text"
                  value={config.tagline}
                  onChange={(e) => setConfig({ ...config, tagline: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-indigo-600" />
                    Direct Call Phone Number (10 Digits) *
                  </span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={config.callPhone}
                  onChange={(e) =>
                    setConfig({ ...config, callPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-700 mb-1">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-600" />
                    Store Address (Shown at Bottom of Page) *
                  </span>
                </label>
                <input
                  type="text"
                  required
                  value={config.address}
                  onChange={(e) => setConfig({ ...config, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </>
          )}
          <div>
            <label className="block font-bold text-slate-700 mb-1">WhatsApp Number (10 Digits)</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={config.whatsappPhone || ''}
              onChange={(e) =>
                setConfig({ ...config, whatsappPhone: e.target.value.replace(/\D/g, '').slice(0, 10) })
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Google Maps Link (Optional)</label>
            <input
              type="url"
              value={config.googleMapsUrl || ''}
              onChange={(e) => setConfig({ ...config, googleMapsUrl: e.target.value })}
              placeholder="https://maps.google.com/..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="block font-bold text-slate-700 mb-1">Logo Image (URL or Upload)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={config.logoUrl || ''}
                onChange={(e) => setConfig({ ...config, logoUrl: e.target.value })}
                placeholder="https://... or upload image"
                className="flex-1 min-w-0 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {config.logoUrl && (
                <button
                  type="button"
                  onClick={() => setCropModalSrc(config.logoUrl || null)}
                  className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg font-bold text-indigo-700 flex items-center gap-1 cursor-pointer shrink-0"
                  title="Crop & resize current logo"
                >
                  <Crop className="w-3.5 h-3.5" />
                  <span>Crop</span>
                </button>
              )}
              <label className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg font-bold text-slate-700 flex items-center gap-1 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => setIsLogoCameraOpen(true)}
                className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-bold text-emerald-700 flex items-center gap-1 cursor-pointer shrink-0"
                title="Capture logo using camera"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Camera</span>
              </button>
              <CameraPhotoModal
                isOpen={isLogoCameraOpen}
                onClose={() => setIsLogoCameraOpen(false)}
                title="Capture Store Logo"
                onCapture={processLogoFile}
              />
            </div>
          </div>

          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Header Display</label>
              <select
                value={config.logoDisplayMode || 'logo_and_name'}
                onChange={(e) =>
                  setConfig({ ...config, logoDisplayMode: e.target.value as LogoDisplayMode })
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="logo_and_name">Logo + Brand Name</option>
                <option value="logo_only">Just Logo</option>
                <option value="name_only">Just Brand Name</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Logo Size</label>
              <select
                value={config.logoSize || 'md'}
                onChange={(e) =>
                  setConfig({ ...config, logoSize: e.target.value as 'sm' | 'md' | 'lg' | 'xl' })
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="sm">Small</option>
                <option value="md">Medium (Default)</option>
                <option value="lg">Large</option>
                <option value="xl">Extra Large / Wide</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Logo Shape</label>
              <select
                value={config.logoShape || 'auto'}
                onChange={(e) =>
                  setConfig({ ...config, logoShape: e.target.value as LogoCropShape })
                }
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="auto">Original / Auto</option>
                <option value="square">Square (1:1)</option>
                <option value="wide">Wide (16:9)</option>
                <option value="banner">Banner (3:1)</option>
                <option value="circle">Circle</option>
              </select>
            </div>
          </div>
        </div>

        {/* Linktree-Style Theme & Appearance Customizer */}
        <div className="pt-3 border-t border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
              <Palette className="w-4 h-4 text-indigo-600" />
              <span>Customer App Theme & Appearance (Linktree Style)</span>
            </div>
            <button
              type="button"
              onClick={() => setConfig({ ...config, theme: DEFAULT_PORTAL_THEME })}
              className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
            >
              Reset Default
            </button>
          </div>

          {(() => {
            const activeTheme: StorePortalTheme = config.theme || DEFAULT_PORTAL_THEME;
            const updateTheme = (patch: Partial<StorePortalTheme>) =>
              setConfig((prev) => ({
                ...prev,
                theme: { ...(prev.theme || DEFAULT_PORTAL_THEME), ...patch },
              }));
            const previewBg =
              activeTheme.backgroundType === 'gradient'
                ? `linear-gradient(160deg, ${activeTheme.bgColor1}, ${activeTheme.bgColor2})`
                : activeTheme.bgColor1;
            const previewBtnRadius = getPortalButtonRadiusClass(activeTheme.buttonShape);

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                <div className="lg:col-span-8 space-y-3.5">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1.5">Theme Presets</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {PORTAL_THEME_PRESETS.map((preset) => {
                        const isSelected = activeTheme.presetId === preset.id;
                        const swatchBg =
                          preset.theme.backgroundType === 'gradient'
                            ? `linear-gradient(135deg, ${preset.theme.bgColor1}, ${preset.theme.bgColor2})`
                            : preset.theme.bgColor1;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setConfig({ ...config, theme: { ...preset.theme } })}
                            className={`p-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                              isSelected
                                ? 'border-indigo-600 ring-2 ring-indigo-200 bg-indigo-50/40'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <span
                              className="w-8 h-8 rounded-lg border border-black/10 shrink-0 flex items-center justify-center"
                              style={{ background: swatchBg }}
                            >
                              <span
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: preset.theme.accentColor }}
                              />
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate text-[11px]">
                                {preset.name}
                              </div>
                              <div className="text-[10px] text-slate-500 truncate">
                                {preset.description}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Background</label>
                      <select
                        value={activeTheme.backgroundType}
                        onChange={(e) =>
                          updateTheme({
                            presetId: 'custom',
                            backgroundType: e.target.value as 'solid' | 'gradient',
                          })
                        }
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                      >
                        <option value="gradient">Gradient</option>
                        <option value="solid">Solid</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">BG Color 1</label>
                      <input
                        type="color"
                        value={activeTheme.bgColor1}
                        onChange={(e) => updateTheme({ presetId: 'custom', bgColor1: e.target.value })}
                        className="w-full h-8 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">BG Color 2</label>
                      <input
                        type="color"
                        disabled={activeTheme.backgroundType === 'solid'}
                        value={activeTheme.bgColor2}
                        onChange={(e) => updateTheme({ presetId: 'custom', bgColor2: e.target.value })}
                        className="w-full h-8 rounded cursor-pointer border border-slate-300 bg-white p-0.5 disabled:opacity-40"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Accent Color</label>
                      <input
                        type="color"
                        value={activeTheme.accentColor}
                        onChange={(e) => updateTheme({ presetId: 'custom', accentColor: e.target.value })}
                        className="w-full h-8 rounded cursor-pointer border border-slate-300 bg-white p-0.5"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Text Mode</label>
                      <select
                        value={activeTheme.isDark ? 'dark' : 'light'}
                        onChange={(e) =>
                          updateTheme({ presetId: 'custom', isDark: e.target.value === 'dark' })
                        }
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                      >
                        <option value="dark">Light Text (Dark BG)</option>
                        <option value="light">Dark Text (Light BG)</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Font Style</label>
                      <select
                        value={activeTheme.fontFamily}
                        onChange={(e) =>
                          updateTheme({ fontFamily: e.target.value as StorePortalTheme['fontFamily'] })
                        }
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                      >
                        <option value="sans">Modern Sans</option>
                        <option value="serif">Boutique Serif</option>
                        <option value="rounded">Friendly Rounded</option>
                        <option value="mono">Tech Mono</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Button Shape</label>
                      <select
                        value={activeTheme.buttonShape}
                        onChange={(e) =>
                          updateTheme({ buttonShape: e.target.value as StorePortalTheme['buttonShape'] })
                        }
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                      >
                        <option value="pill">Pill (Full Round)</option>
                        <option value="rounded">Rounded</option>
                        <option value="soft">Soft Card</option>
                        <option value="square">Sharp Square</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 mb-1">Button Style</label>
                      <select
                        value={activeTheme.buttonStyle}
                        onChange={(e) =>
                          updateTheme({ buttonStyle: e.target.value as StorePortalTheme['buttonStyle'] })
                        }
                        className="w-full px-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px]"
                      >
                        <option value="filled">Filled Solid</option>
                        <option value="outline">Outlined</option>
                        <option value="glass">Translucent Glass</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 flex justify-center">
                  <div
                    className="w-56 rounded-3xl p-4 border-4 border-slate-800 shadow-xl space-y-3 text-center"
                    style={{
                      background: previewBg,
                      color: activeTheme.isDark ? '#f8fafc' : '#0f172a',
                      ...getPortalFontStyle(activeTheme.fontFamily),
                    }}
                  >
                    {(config.logoDisplayMode || 'logo_and_name') !== 'name_only' && (
                      <div
                        className={`mx-auto bg-white/95 p-1 flex items-center justify-center shadow overflow-hidden ${
                          config.logoShape === 'circle'
                            ? 'rounded-full w-11 h-11'
                            : config.logoShape === 'wide'
                            ? 'rounded-xl w-24 h-12'
                            : config.logoShape === 'banner'
                            ? 'rounded-xl w-32 h-11'
                            : config.logoShape === 'square'
                            ? 'rounded-xl w-11 h-11'
                            : 'rounded-xl max-w-[140px] h-12 px-2'
                        }`}
                      >
                        {config.logoUrl ? (
                          <img
                            src={config.logoUrl}
                            alt="Preview"
                            className={`w-full h-full object-contain ${
                              config.logoShape === 'circle' ? 'rounded-full' : 'rounded-lg'
                            }`}
                          />
                        ) : (
                          <span className="font-black text-indigo-700 text-sm">
                            {(config.brandName || 'F').slice(0, 1)}
                          </span>
                        )}
                      </div>
                    )}
                    <div>
                      {(config.logoDisplayMode || 'logo_and_name') !== 'logo_only' && (
                        <div className="font-extrabold text-xs truncate">{config.brandName}</div>
                      )}
                      <div className="text-[9px] opacity-75 truncate">{config.tagline}</div>
                    </div>
                    <div className="space-y-1.5 pt-1">
                      {['Check-in Card', 'Instagram', 'Call Store'].map((lbl) => (
                        <div
                          key={lbl}
                          className={`py-1.5 px-3 text-[10px] font-bold ${previewBtnRadius}`}
                          style={
                            activeTheme.buttonStyle === 'outline'
                              ? {
                                  border: `1.5px solid ${activeTheme.accentColor}`,
                                  color: activeTheme.isDark ? '#ffffff' : activeTheme.accentColor,
                                }
                              : activeTheme.buttonStyle === 'glass'
                              ? {
                                  backgroundColor: activeTheme.isDark
                                    ? 'rgba(255,255,255,0.14)'
                                    : 'rgba(15,23,42,0.08)',
                                  border: `1px solid ${activeTheme.accentColor}`,
                                }
                              : {
                                  backgroundColor: activeTheme.accentColor,
                                  color: '#ffffff',
                                }
                          }
                        >
                          {lbl}
                        </div>
                      ))}
                    </div>
                    <div className="text-[8px] opacity-70 truncate pt-1">{config.address}</div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Section Visibility Controls */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
            <Eye className="w-4 h-4 text-indigo-600" />
            <span>Sections Visible on Customer Page</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {[
              { key: 'showInstallBanner', label: 'Install App Button (PWA)' },
              { key: 'showCallButton', label: 'Direct Call & WhatsApp' },
              { key: 'showCheckInCard', label: 'Customer Sign-In & Check-in Card' },
              { key: 'showLoyaltyPoints', label: 'Customer Loyalty Points' },
              { key: 'showPastBills', label: 'Previous Bills & Receipts' },
              { key: 'showWallet', label: 'Store Wallet, Credit Notes & Khata UPI' },
              { key: 'showAlterations', label: 'Live Alteration Tracker' },
              { key: 'showNewArrivals', label: 'New Arrivals Showcase' },
              { key: 'showReferral', label: 'Refer a Friend (+1 Stamp)' },
              { key: 'showSocialLinks', label: 'Social Media Buttons' },
              { key: 'showRequirementsForm', label: 'Customer Requirements & Visit Booking' },
              { key: 'showAddress', label: 'Store Address Footer' },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer font-semibold text-slate-700"
              >
                <input
                  type="checkbox"
                  checked={(config as any)[item.key] ?? true}
                  onChange={(e) => setConfig({ ...config, [item.key]: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>

          {/* Beta / Testing: AI Virtual Try-On */}
          <div className="mt-4 p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                    AI Virtual Try-On Studio
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                    Testing / Beta
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Let customers upload 2 photos (face + full body) &amp; swipe through your inventory in a Tinder-style Try-On deck.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-indigo-200 cursor-pointer font-bold text-xs text-slate-800 shadow-2xs">
                <input
                  type="checkbox"
                  checked={config.enableVirtualTryOn ?? false}
                  onChange={(e) => setConfig({ ...config, enableVirtualTryOn: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 w-4 h-4"
                />
                <span>{config.enableVirtualTryOn ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>

            {config.enableVirtualTryOn && (
              <div className="pt-3 border-t border-indigo-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Daily Try-On Limit / Customer
                  </label>
                  <select
                    value={config.virtualTryOnDailyLimit ?? 10}
                    onChange={(e) =>
                      setConfig({ ...config, virtualTryOnDailyLimit: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg font-mono font-semibold text-xs"
                  >
                    <option value={5}>5 previews / day</option>
                    <option value={10}>10 previews / day (Recommended)</option>
                    <option value={20}>20 previews / day</option>
                    <option value={50}>50 previews / day</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Enabled Inventory Categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['Men', 'Women', 'Kids'] as const).map((cat) => {
                      const activeCats = config.virtualTryOnCategories ?? ['Men', 'Women', 'Kids'];
                      const checked = activeCats.includes(cat);
                      return (
                        <label
                          key={cat}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer font-semibold ${
                            checked
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? activeCats.filter((c) => c !== cat)
                                : [...activeCats, cat];
                              setConfig({ ...config, virtualTryOnCategories: next });
                            }}
                            className="sr-only"
                          />
                          <span>{cat}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Social Media Links */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
              <Globe className="w-4 h-4 text-indigo-600" />
              <span>Social Media & Link Buttons</span>
            </div>
            <button
              type="button"
              onClick={addCustomLink}
              className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Link</span>
            </button>
          </div>
          <div className="space-y-2.5">
            {config.socialLinks.map((link) => (
              <div
                key={link.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200"
              >
                <label className="md:col-span-2 flex items-center gap-2 font-bold text-slate-700 capitalize cursor-pointer">
                  <input
                    type="checkbox"
                    checked={link.enabled}
                    onChange={(e) => updateSocialLink(link.id, { enabled: e.target.checked })}
                    className="rounded border-slate-300 text-indigo-600"
                  />
                  <span>{link.platform.replace('_', ' ')}</span>
                </label>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updateSocialLink(link.id, { label: e.target.value })}
                  placeholder="Button Label"
                  className="md:col-span-4 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg"
                />
                <input
                  type="url"
                  value={link.url}
                  onChange={(e) => updateSocialLink(link.id, { url: e.target.value })}
                  placeholder={
                    link.platform === 'whatsapp'
                      ? 'Auto-filled from WhatsApp Number above'
                      : link.platform === 'google_review'
                      ? 'Auto-filled from Terminal Google Review URL'
                      : 'https://...'
                  }
                  className="md:col-span-5 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                />
                <div className="md:col-span-1 flex justify-end">
                  {link.platform === 'custom' && (
                    <button
                      type="button"
                      onClick={() => removeCustomLink(link.id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Remove link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Beta / Testing: AI Virtual Try-On */}
          <div className="mt-4 p-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-xs sm:text-sm">
                    AI Virtual Try-On Studio
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200">
                    Testing / Beta
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Let customers upload 2 photos (face + full body) &amp; swipe through your inventory in a Tinder-style Try-On deck.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-indigo-200 cursor-pointer font-bold text-xs text-slate-800 shadow-2xs">
                <input
                  type="checkbox"
                  checked={config.enableVirtualTryOn ?? false}
                  onChange={(e) => setConfig({ ...config, enableVirtualTryOn: e.target.checked })}
                  className="rounded border-slate-300 text-indigo-600 w-4 h-4"
                />
                <span>{config.enableVirtualTryOn ? 'Enabled' : 'Disabled'}</span>
              </label>
            </div>

            {config.enableVirtualTryOn && (
              <div className="pt-3 border-t border-indigo-200/70 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Daily Try-On Limit / Customer
                  </label>
                  <select
                    value={config.virtualTryOnDailyLimit ?? 10}
                    onChange={(e) =>
                      setConfig({ ...config, virtualTryOnDailyLimit: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 bg-white border border-indigo-200 rounded-lg font-mono font-semibold text-xs"
                  >
                    <option value={5}>5 previews / day</option>
                    <option value={10}>10 previews / day (Recommended)</option>
                    <option value={20}>20 previews / day</option>
                    <option value={50}>50 previews / day</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Enabled Inventory Categories
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(['Men', 'Women', 'Kids'] as const).map((cat) => {
                      const activeCats = config.virtualTryOnCategories ?? ['Men', 'Women', 'Kids'];
                      const checked = activeCats.includes(cat);
                      return (
                        <label
                          key={cat}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer font-semibold ${
                            checked
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const next = checked
                                ? activeCats.filter((c) => c !== cat)
                                : [...activeCats, cat];
                              setConfig({ ...config, virtualTryOnCategories: next });
                            }}
                            className="sr-only"
                          />
                          <span>{cat}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {saveMessage ? (
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>{saveMessage}</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-bold rounded-xl flex items-center gap-1.5 cursor-pointer"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Customer App Settings</span>
          </button>
        </div>
      </form>

      {/* Send Push Notifications Panel */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Send Push Notification to Customer App
              </h3>
              <p className="text-xs text-slate-500">
                Broadcast new arrivals, festival offers, or check-in reminders to customers who enabled alerts.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-full font-bold text-[11px]">
            {subscriberCount} Opted-in Device(s)
          </span>
        </div>

        <form onSubmit={handleSendNotification} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Notification Title *</label>
              <input
                type="text"
                required
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="e.g. Flat 20% Off Festive Collection!"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Target Customer Mobile (Optional — blank = All Customers)
              </label>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={notifTargetPhone}
                onChange={(e) =>
                  setNotifTargetPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                }
                placeholder="10-digit mobile or leave empty for everyone"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Message Body *</label>
            <textarea
              rows={2}
              required
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              placeholder="Write your announcement, offer details, or personal customer update..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-8">
              <label className="block font-bold text-slate-700 mb-1">Optional Action Link URL</label>
              <input
                type="url"
                value={notifLinkUrl}
                onChange={(e) => setNotifLinkUrl(e.target.value)}
                placeholder="https://instagram.com/... (optional)"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="md:col-span-4">
              <button
                type="submit"
                disabled={isSendingNotif}
                className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-slate-950 font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {isSendingNotif ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>Send Push Notification</span>
              </button>
            </div>
          </div>

          {notifFeedback && (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notifFeedback}</span>
            </div>
          )}
        </form>

        {sentNotifications.length > 0 && (
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Recent Sent Notifications ({sentNotifications.length})
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {sentNotifications.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-slate-900">{n.title}</div>
                    <div className="text-[11px] text-slate-600">{n.body}</div>
                  </div>
                  <div className="flex items-start gap-2.5 shrink-0">
                    <div className="text-right text-[10px] text-slate-500">
                      <div className="font-bold text-indigo-700">
                        {n.targetPhone ? `To: ${n.targetPhone}` : 'All Customers'}
                      </div>
                      <div className="flex items-center gap-1 justify-end mt-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {new Date(n.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setSentNotifications((prev) => prev.filter((item) => item.id !== n.id));
                        await deleteStoreNotification(n.id, cloudUser?.id || config.userId);
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="Delete notification from Customer App"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {cropModalSrc && (
        <LogoCropModal
          imageSrc={cropModalSrc}
          initialShape={config.logoShape || 'auto'}
          onCancel={() => setCropModalSrc(null)}
          onApply={(croppedDataUrl, shape) => {
            setConfig((prev) => ({
              ...prev,
              logoUrl: croppedDataUrl,
              logoShape: shape,
            }));
            setCropModalSrc(null);
          }}
        />
      )}
    </div>
  );
};
