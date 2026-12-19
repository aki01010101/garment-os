import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import {
  Smartphone,
  QrCode,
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
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StorePortalConfig } from '../../types';
import {
  DEFAULT_STORE_PORTAL_CONFIG,
  fetchStorePortalConfig,
  saveStorePortalConfig,
} from '../../services/supabase';

export const StorePortalSettings: React.FC = () => {
  const { activeCompany, cloudUser } = useApp();
  const [config, setConfig] = useState<StorePortalConfig>(DEFAULT_STORE_PORTAL_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  const storeUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/store${cloudUser?.id ? `?store=${cloudUser.id}` : ''}`
      : '/store';

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    fetchStorePortalConfig(cloudUser?.id)
      .then((cfg) => {
        if (!mounted) return;
        setConfig({
          ...cfg,
          userId: cloudUser?.id || cfg.userId,
          brandName: cfg.brandName || activeCompany?.name || DEFAULT_STORE_PORTAL_CONFIG.brandName,
          logoUrl: cfg.logoUrl || activeCompany?.logoUrl,
          callPhone: cfg.callPhone || activeCompany?.phone || '',
          address:
            cfg.address ||
            [activeCompany?.address, activeCompany?.city].filter(Boolean).join(', '),
        });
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
    const res = await saveStorePortalConfig({
      ...config,
      userId: cloudUser?.id || config.userId,
    });
    setIsSaving(false);
    setSaveMessage(
      res.success
        ? 'Customer App & Social Portal settings saved!'
        : `Error: ${res.error || 'Failed to save'}`
    );
  };

  const updateSocialLink = (id: string, patch: { url?: string; label?: string; enabled?: boolean }) => {
    setConfig((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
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
            Share this link or print the QR code at your billing counter. Customers can sign in with their mobile number to view their Fantasy Check-in Card, call you, submit requirements, and install it on their phone!
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <div className="px-3 py-1.5 bg-white/10 border border-white/15 rounded-lg text-[11px] font-mono text-amber-200 truncate max-w-md">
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
            <label className="block font-bold text-slate-700 mb-1">Logo Image URL (Optional, defaults to Entity Logo)</label>
            <input
              type="text"
              value={config.logoUrl || ''}
              onChange={(e) => setConfig({ ...config, logoUrl: e.target.value })}
              placeholder="https://... or data:image/..."
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Social Media Links */}
        <div className="pt-3 border-t border-slate-100 space-y-3">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 text-sm">
            <Globe className="w-4 h-4 text-indigo-600" />
            <span>Social Media & Link Buttons</span>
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
                  placeholder="https://..."
                  className="md:col-span-6 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono"
                />
              </div>
            ))}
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
    </div>
  );
};
