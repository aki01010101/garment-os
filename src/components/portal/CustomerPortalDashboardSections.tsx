import React, { useState } from 'react';
import {
  Receipt,
  Wallet,
  Scissors,
  Ruler,
  ShoppingBag,
  Users,
  Star,
  Share2,
  X,
  IndianRupee,
  Gift,
  Ticket,
  MessageCircle,
  CheckCircle2,
  Plus,
  Edit2,
  Save,
  Loader2,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import {
  AlterationRecord,
  CreditNote,
  Customer,
  FamilyMember,
  GiftVoucher,
  Product,
  SaleTransaction,
} from '../../types';
import { updateCustomerProfileFromPortal } from '../../services/supabase';

interface PortalSignedInSectionsProps {
  customer: Customer;
  onCustomerUpdated: (updated: Customer) => void;
  storeUserId?: string;
  brandName: string;
  whatsappPhone?: string;
  sales: SaleTransaction[];
  creditNotes: CreditNote[];
  giftVouchers: GiftVoucher[];
  alterations: AlterationRecord[];
  storeUpiId?: string;
  storeUpiName?: string;
  showPastBills?: boolean;
  showWallet?: boolean;
  showAlterations?: boolean;
  sectionFilter?: 'card' | 'bills' | 'all';
  isDark?: boolean;
  accentColor?: string;
}

export const PortalSignedInSections: React.FC<PortalSignedInSectionsProps> = ({
  customer,
  onCustomerUpdated,
  storeUserId,
  brandName,
  whatsappPhone,
  sales,
  creditNotes,
  giftVouchers,
  alterations,
  storeUpiId,
  storeUpiName,
  showPastBills = true,
  showWallet = true,
  showAlterations = true,
  sectionFilter = 'all',
  isDark = true,
  accentColor = '#f59e0b',
}) => {
  const cardSurface = isDark
    ? 'bg-slate-900/85 border-white/10 text-slate-100'
    : 'bg-white/90 border-slate-900/10 text-slate-900 shadow-sm';
  const subSurface = isDark
    ? 'bg-white/5 border-white/10'
    : 'bg-slate-900/5 border-slate-900/10';
  const headingTxt = isDark ? 'text-white' : 'text-slate-900';
  const mutedTxt = isDark ? 'text-slate-400' : 'text-slate-600';
  const inputSurface = isDark
    ? 'bg-slate-950 border-white/15 text-white'
    : 'bg-white border-slate-300 text-slate-900';
  const [selectedBill, setSelectedBill] = useState<SaleTransaction | null>(null);

  // Size & Family Profile Editor State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [emailInput, setEmailInput] = useState(customer.email || '');
  const [alternatePhone, setAlternatePhone] = useState(customer.profile?.alternatePhone || '');
  const [shirtSize, setShirtSize] = useState(customer.profile?.preferredShirtSize || '');
  const [trouserWaist, setTrouserWaist] = useState(customer.profile?.preferredTrouserWaist || '');
  const [preferredFit, setPreferredFit] = useState(customer.profile?.preferredFit || '');
  const [birthday, setBirthday] = useState(customer.profile?.birthday || '');
  const [anniversary, setAnniversary] = useState(customer.profile?.anniversary || '');
  const [address, setAddress] = useState(customer.profile?.address || '');
  const [city, setCity] = useState(customer.profile?.city || '');
  const [pincode, setPincode] = useState(customer.profile?.pincode || '');
  const [preferredStyles, setPreferredStyles] = useState<string[]>(customer.profile?.preferredStyles || []);
  const [preferredColors, setPreferredColors] = useState<string[]>(customer.profile?.preferredColors || []);
  const [specialInstructions, setSpecialInstructions] = useState(customer.profile?.specialInstructions || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSavedMsg, setProfileSavedMsg] = useState<string | null>(null);

  // Quick Add Family Member
  const [showAddFamily, setShowAddFamily] = useState(false);
  const [famName, setFamName] = useState('');
  const [famRelation, setFamRelation] = useState('Spouse');
  const [famPhone, setFamPhone] = useState('');
  const [famBirthday, setFamBirthday] = useState('');
  const [famShirt, setFamShirt] = useState('');
  const [famWaist, setFamWaist] = useState('');

  const STYLE_OPTIONS = [
    'Ethnic Kurtis',
    'Formal Shirts',
    'Denim Jeans',
    'Sarees & Suits',
    'Casual Tees',
    'Kids Wear',
    'Winter Wear',
    'Party / Wedding',
  ];
  const COLOR_OPTIONS = [
    'Black',
    'White',
    'Navy Blue',
    'Pastels',
    'Red / Maroon',
    'Olive / Earthy',
    'Yellow / Mustard',
    'Pink',
  ];
  const toggleChip = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    setList((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const khataDue = customer.outstandingCredit || 0;
  const upiPayLink =
    storeUpiId && khataDue > 0
      ? `upi://pay?pa=${encodeURIComponent(storeUpiId)}&pn=${encodeURIComponent(
          storeUpiName || brandName
        )}&am=${khataDue.toFixed(2)}&cu=INR&tn=${encodeURIComponent(
          `Khata Payment - ${customer.name}`
        )}`
      : null;

  const handleSaveSizes = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setProfileSavedMsg(null);
    const updated: Customer = {
      ...customer,
      email: emailInput.trim() || undefined,
      profile: {
        ...(customer.profile || {}),
        alternatePhone: alternatePhone.replace(/\D/g, '').slice(0, 10) || undefined,
        preferredShirtSize: shirtSize.trim() || undefined,
        preferredTrouserWaist: trouserWaist.trim() || undefined,
        preferredFit: preferredFit.trim() || undefined,
        birthday: birthday || undefined,
        anniversary: anniversary || undefined,
        address: address.trim() || undefined,
        city: city.trim() || undefined,
        pincode: pincode.replace(/\D/g, '').slice(0, 6) || undefined,
        preferredStyles: preferredStyles.length > 0 ? preferredStyles : undefined,
        preferredColors: preferredColors.length > 0 ? preferredColors : undefined,
        specialInstructions: specialInstructions.trim() || undefined,
      },
    };
    const ok = await updateCustomerProfileFromPortal(updated, storeUserId);
    setIsSavingProfile(false);
    if (ok) {
      onCustomerUpdated(updated);
      setIsEditingProfile(false);
      setProfileSavedMsg('Your profile, celebrations & preferences have been saved!');
      setTimeout(() => setProfileSavedMsg(null), 3000);
    }
  };

  const handleAddFamilyMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!famName.trim()) return;
    setIsSavingProfile(true);
    const newMember: FamilyMember = {
      id: `fam_${Date.now()}`,
      name: famName.trim(),
      relation: famRelation,
      phone: famPhone.replace(/\D/g, '').slice(0, 10) || undefined,
      birthday: famBirthday || undefined,
      preferredShirtSize: famShirt.trim() || undefined,
      preferredTrouserWaist: famWaist.trim() || undefined,
    };
    const updated: Customer = {
      ...customer,
      profile: {
        ...(customer.profile || {}),
        familyMembers: [...(customer.profile?.familyMembers || []), newMember],
      },
    };
    const ok = await updateCustomerProfileFromPortal(updated, storeUserId);
    setIsSavingProfile(false);
    if (ok) {
      onCustomerUpdated(updated);
      setFamName('');
      setFamPhone('');
      setFamBirthday('');
      setFamShirt('');
      setFamWaist('');
      setShowAddFamily(false);
    }
  };

  const totalWalletCredit =
    creditNotes.reduce((s, c) => s + (c.remainingAmount || 0), 0) +
    giftVouchers.reduce((s, v) => s + (v.currentBalance || 0), 0);

  return (
    <div className="space-y-5">
      {/* 1. Store Wallet: Credit Notes, Gift Vouchers & Khata + UPI Pay */}
      {(sectionFilter === 'all' || sectionFilter === 'bills') &&
        showWallet &&
        (khataDue > 0 || creditNotes.length > 0 || giftVouchers.length > 0) && (
        <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-emerald-500" />
              <h2 className={`text-sm font-extrabold ${headingTxt}`}>Store Wallet & Khata</h2>
            </div>
            {totalWalletCredit > 0 && (
              <span
                className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                  isDark
                    ? 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30'
                    : 'text-emerald-800 bg-emerald-100 border-emerald-300'
                }`}
              >
                ₹{totalWalletCredit.toLocaleString('en-IN')} Available
              </span>
            )}
          </div>

          {khataDue > 0 && (
            <div
              className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                isDark
                  ? 'bg-rose-500/10 border-rose-400/30'
                  : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div>
                <div className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-rose-300' : 'text-rose-700'}`}>
                  Pending Khata / Udhaar Due
                </div>
                <div className={`text-xl font-black font-mono ${headingTxt} mt-0.5`}>
                  ₹{khataDue.toLocaleString('en-IN')}
                </div>
              </div>
              {upiPayLink ? (
                <a
                  href={upiPayLink}
                  className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold rounded-xl flex items-center gap-1.5 shadow-sm"
                >
                  <IndianRupee className="w-3.5 h-3.5" />
                  <span>Pay via UPI</span>
                </a>
              ) : (
                whatsappPhone && (
                  <a
                    href={`https://wa.me/91${whatsappPhone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                      `Hi ${brandName}, I want to clear my Khata balance of Rs. ${khataDue}. Please share UPI details.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Request UPI to Pay</span>
                  </a>
                )
              )}
            </div>
          )}

          {creditNotes.map((cn) => (
            <div
              key={cn.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${subSurface}`}
            >
              <div className="flex items-center gap-2.5">
                <Ticket className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-amber-600'}`} />
                <div>
                  <div className={`font-mono font-bold ${headingTxt}`}>{cn.code}</div>
                  <div className={`text-[10px] ${mutedTxt}`}>
                    Store Credit Note · Valid till {cn.expiryDate}
                  </div>
                </div>
              </div>
              <div className={`text-right font-mono font-extrabold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                ₹{cn.remainingAmount.toLocaleString('en-IN')}
              </div>
            </div>
          ))}

          {giftVouchers.map((gv) => (
            <div
              key={gv.id}
              className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                isDark
                  ? 'bg-gradient-to-r from-indigo-950/80 to-slate-900 border-amber-400/25'
                  : 'bg-amber-50 border-amber-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Gift className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-amber-600'}`} />
                <div>
                  <div className={`font-mono font-bold ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>{gv.code}</div>
                  <div className={`text-[10px] ${mutedTxt}`}>
                    Gift Voucher · Valid till {gv.expiryDate}
                  </div>
                </div>
              </div>
              <div className={`text-right font-mono font-extrabold ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                ₹{gv.currentBalance.toLocaleString('en-IN')}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 2. Live Alteration & Tailoring Tracker */}
      {(sectionFilter === 'all' || sectionFilter === 'bills') && showAlterations && alterations.length > 0 && (
        <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-purple-500" />
            <h2 className={`text-sm font-extrabold ${headingTxt}`}>Alteration & Tailoring Status</h2>
          </div>
          <div className="space-y-2">
            {alterations.map((alt) => (
              <div
                key={alt.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${subSurface}`}
              >
                <div>
                  <div className={`font-bold ${headingTxt}`}>
                    {alt.garmentName} ({alt.size})
                  </div>
                  <div className={`text-[10px] ${mutedTxt} mt-0.5`}>
                    {alt.alterationNotes} · Due: {alt.promisedDate}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 border ${
                    alt.status === 'Ready for Pickup'
                      ? isDark
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                        : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : alt.status === 'Delivered'
                      ? isDark
                        ? 'bg-slate-700 text-slate-300 border-slate-600'
                        : 'bg-slate-200 text-slate-700 border-slate-300'
                      : isDark
                      ? 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}
                >
                  {alt.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Previous Bills & Digital Receipts */}
      {(sectionFilter === 'all' || sectionFilter === 'bills') && showPastBills && (
        <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4" style={{ color: accentColor }} />
              <h2 className={`text-sm font-extrabold ${headingTxt}`}>Previous Bills & Receipts</h2>
            </div>
            <span className={`text-[11px] font-bold ${mutedTxt}`}>{sales.length} Bill(s)</span>
          </div>

          {sales.length === 0 ? (
            <p className={`text-xs ${mutedTxt}`}>No past bills found linked to this number yet.</p>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {sales.map((bill) => (
                <button
                  key={bill.id}
                  type="button"
                  onClick={() => setSelectedBill(bill)}
                  className={`w-full text-left p-3 rounded-xl ${subSurface} border transition-colors flex items-center justify-between gap-3 cursor-pointer`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-xs" style={{ color: accentColor }}>
                        {bill.invoiceNumber}
                      </span>
                      <span className={`text-[10px] ${mutedTxt}`}>
                        {new Date(bill.date).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className={`text-[11px] truncate mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                      {bill.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className={`font-mono font-extrabold text-sm ${headingTxt}`}>
                      ₹{bill.grandTotal.toLocaleString('en-IN')}
                    </div>
                    <div className="text-[10px] font-semibold" style={{ color: accentColor }}>View Bill →</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* 4. My Sizes, Dates & Family Profile */}
      {(sectionFilter === 'all' || sectionFilter === 'card') && (
      <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ruler className="w-4 h-4 text-pink-500" />
            <h2 className={`text-sm font-extrabold ${headingTxt}`}>My Profile, Sizes & Celebrations</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsEditingProfile((p) => !p)}
            className={`text-[11px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg ${subSurface} border cursor-pointer`}
            style={{ color: accentColor }}
          >
            <Edit2 className="w-3 h-3" />
            <span>{isEditingProfile ? 'Cancel' : 'Edit Profile'}</span>
          </button>
        </div>

        {isEditingProfile ? (
          <form onSubmit={handleSaveSizes} className="space-y-3 text-xs">
            <p className={`text-[11px] ${mutedTxt}`}>
              All fields below are optional — add what you like to receive birthday/anniversary discounts & tailored new arrival picks!
            </p>

            {/* Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>Email (Optional)</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl`}
                />
              </div>
              <div>
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>Alternate / Family Phone (Optional)</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={alternatePhone}
                  onChange={(e) => setAlternatePhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit number"
                  className={`w-full px-2.5 py-2 font-mono ${inputSurface} border rounded-xl`}
                />
              </div>
            </div>

            {/* Celebration Dates */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>Birthday (Optional)</label>
                <input
                  type="date"
                  value={birthday}
                  onChange={(e) => setBirthday(e.target.value)}
                  className={`w-full px-2.5 py-1.5 ${inputSurface} border rounded-xl`}
                />
              </div>
              <div>
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>Anniversary (Optional)</label>
                <input
                  type="date"
                  value={anniversary}
                  onChange={(e) => setAnniversary(e.target.value)}
                  className={`w-full px-2.5 py-1.5 ${inputSurface} border rounded-xl`}
                />
              </div>
            </div>

            {/* Sizes & Fit */}
            <div>
              <label className={`block text-[10px] ${mutedTxt} mb-1`}>Sizes & Fit (Optional)</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={shirtSize}
                  onChange={(e) => setShirtSize(e.target.value)}
                  placeholder="Shirt / Top (e.g. M, 40)"
                  className={`px-2.5 py-2 ${inputSurface} border rounded-xl`}
                />
                <input
                  type="text"
                  value={trouserWaist}
                  onChange={(e) => setTrouserWaist(e.target.value)}
                  placeholder="Waist / Bottom (e.g. 32)"
                  className={`px-2.5 py-2 ${inputSurface} border rounded-xl`}
                />
                <input
                  type="text"
                  value={preferredFit}
                  onChange={(e) => setPreferredFit(e.target.value)}
                  placeholder="Fit (Slim / Regular)"
                  className={`px-2.5 py-2 ${inputSurface} border rounded-xl`}
                />
              </div>
            </div>

            {/* Address / City / Pincode */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-3">
                <label className={`block text-[10px] ${mutedTxt} mb-1`}>Area / Street Address (Optional)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / Sector / Locality"
                  className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl`}
                />
              </div>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className={`sm:col-span-2 px-2.5 py-2 ${inputSurface} border rounded-xl`}
              />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Pincode"
                className={`px-2.5 py-2 font-mono ${inputSurface} border rounded-xl`}
              />
            </div>

            {/* Preferred Styles */}
            <div>
              <label className={`block text-[10px] ${mutedTxt} mb-1.5`}>Favorite Categories / Styles (Optional)</label>
              <div className="flex flex-wrap gap-1.5">
                {STYLE_OPTIONS.map((style) => {
                  const active = preferredStyles.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleChip(preferredStyles, setPreferredStyles, style)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'text-white border-transparent'
                          : `${subSurface} ${mutedTxt}`
                      }`}
                      style={active ? { backgroundColor: accentColor } : undefined}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Favorite Colors */}
            <div>
              <label className={`block text-[10px] ${mutedTxt} mb-1.5`}>Favorite Colors (Optional)</label>
              <div className="flex flex-wrap gap-1.5">
                {COLOR_OPTIONS.map((color) => {
                  const active = preferredColors.includes(color);
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => toggleChip(preferredColors, setPreferredColors, color)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'text-white border-transparent'
                          : `${subSurface} ${mutedTxt}`
                      }`}
                      style={active ? { backgroundColor: accentColor } : undefined}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shopping Notes */}
            <div>
              <label className={`block text-[10px] ${mutedTxt} mb-1`}>Fabric / Shopping Preferences (Optional)</label>
              <input
                type="text"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Pure cotton only, prefer pastel shades, gift wrap..."
                className={`w-full px-2.5 py-2 ${inputSurface} border rounded-xl`}
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="w-full py-2.5 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-95 transition-opacity"
              style={{ backgroundColor: accentColor }}
            >
              {isSavingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Profile & Preferences</span>
            </button>
          </form>
        ) : (
          <div className="space-y-2.5">
            {(!customer.profile?.birthday || !customer.profile?.anniversary) && (
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className={`w-full text-left p-2.5 rounded-xl border text-[11px] flex items-center justify-between gap-2 cursor-pointer ${subSurface}`}
              >
                <span className={mutedTxt}>
                  Add your <strong className={headingTxt}>Birthday & Anniversary</strong> for special surprise discounts & wishes!
                </span>
                <span className="font-bold shrink-0" style={{ color: accentColor }}>Add →</span>
              </button>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className={`p-2.5 rounded-xl ${subSurface} border`}>
                <div className={mutedTxt}>Shirt / Top</div>
                <div className={`font-bold mt-0.5 ${headingTxt}`}>
                  {customer.profile?.preferredShirtSize || 'Not set'}
                </div>
              </div>
              <div className={`p-2.5 rounded-xl ${subSurface} border`}>
                <div className={mutedTxt}>Waist / Bottom</div>
                <div className={`font-bold mt-0.5 ${headingTxt}`}>
                  {customer.profile?.preferredTrouserWaist || 'Not set'}
                </div>
              </div>
              <div className={`p-2.5 rounded-xl ${subSurface} border`}>
                <div className={mutedTxt}>Preferred Fit</div>
                <div className={`font-bold mt-0.5 ${headingTxt}`}>
                  {customer.profile?.preferredFit || 'Not set'}
                </div>
              </div>
            </div>

            {(customer.profile?.birthday || customer.profile?.anniversary || customer.email || customer.profile?.city) && (
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                {customer.profile?.birthday && (
                  <div className={`p-2 rounded-xl ${subSurface} border`}>
                    <div className={mutedTxt}>Birthday</div>
                    <div className={`font-bold mt-0.5 ${headingTxt}`}>{customer.profile.birthday}</div>
                  </div>
                )}
                {customer.profile?.anniversary && (
                  <div className={`p-2 rounded-xl ${subSurface} border`}>
                    <div className={mutedTxt}>Anniversary</div>
                    <div className={`font-bold mt-0.5 ${headingTxt}`}>{customer.profile.anniversary}</div>
                  </div>
                )}
                {customer.email && (
                  <div className={`p-2 rounded-xl ${subSurface} border`}>
                    <div className={mutedTxt}>Email</div>
                    <div className={`font-bold mt-0.5 truncate ${headingTxt}`}>{customer.email}</div>
                  </div>
                )}
                {customer.profile?.city && (
                  <div className={`p-2 rounded-xl ${subSurface} border`}>
                    <div className={mutedTxt}>City</div>
                    <div className={`font-bold mt-0.5 ${headingTxt}`}>{customer.profile.city}</div>
                  </div>
                )}
              </div>
            )}

            {((customer.profile?.preferredStyles?.length || 0) > 0 || (customer.profile?.preferredColors?.length || 0) > 0) && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {[...(customer.profile?.preferredStyles || []), ...(customer.profile?.preferredColors || [])].map((tag) => (
                  <span
                    key={tag}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${subSurface} ${headingTxt}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {profileSavedMsg && (
          <div className={`text-[11px] font-semibold flex items-center gap-1.5 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{profileSavedMsg}</span>
          </div>
        )}

        {/* Family Members List + Quick Add */}
        <div className={`pt-2 border-t space-y-2 ${isDark ? 'border-white/10' : 'border-slate-900/10'}`}>
          <div className="flex items-center justify-between text-xs">
            <span className={`font-bold flex items-center gap-1.5 ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              <Users className="w-3.5 h-3.5 text-pink-500" />
              <span>Family Sizes ({customer.profile?.familyMembers?.length || 0})</span>
            </span>
            <button
              type="button"
              onClick={() => setShowAddFamily((p) => !p)}
              className={`text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                isDark ? 'text-pink-300 hover:text-pink-200' : 'text-pink-600 hover:text-pink-700'
              }`}
            >
              <Plus className="w-3 h-3" />
              <span>Add Family</span>
            </button>
          </div>

          {showAddFamily && (
            <form onSubmit={handleAddFamilyMember} className={`grid grid-cols-2 gap-2 text-xs p-2.5 rounded-xl border ${subSurface}`}>
              <input
                type="text"
                required
                value={famName}
                onChange={(e) => setFamName(e.target.value)}
                placeholder="Member Name *"
                className={`px-2.5 py-1.5 ${inputSurface} border rounded-lg`}
              />
              <select
                value={famRelation}
                onChange={(e) => setFamRelation(e.target.value)}
                className={`px-2.5 py-1.5 ${inputSurface} border rounded-lg`}
              >
                <option value="Spouse">Spouse</option>
                <option value="Child">Child</option>
                <option value="Parent">Parent</option>
                <option value="Sibling">Sibling</option>
              </select>
              <input
                type="text"
                value={famShirt}
                onChange={(e) => setFamShirt(e.target.value)}
                placeholder="Top Size (Optional)"
                className={`px-2.5 py-1.5 ${inputSurface} border rounded-lg`}
              />
              <input
                type="text"
                value={famWaist}
                onChange={(e) => setFamWaist(e.target.value)}
                placeholder="Bottom Size (Optional)"
                className={`px-2.5 py-1.5 ${inputSurface} border rounded-lg`}
              />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={famPhone}
                onChange={(e) => setFamPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="Phone (Optional)"
                className={`px-2.5 py-1.5 font-mono ${inputSurface} border rounded-lg`}
              />
              <input
                type="date"
                value={famBirthday}
                onChange={(e) => setFamBirthday(e.target.value)}
                title="Family Member Birthday (Optional)"
                className={`px-2.5 py-1.5 ${inputSurface} border rounded-lg`}
              />
              <button
                type="submit"
                disabled={isSavingProfile}
                className="col-span-2 py-1.5 bg-pink-600 hover:bg-pink-500 text-white font-bold rounded-lg cursor-pointer"
              >
                Save Family Member
              </button>
            </form>
          )}

          {(customer.profile?.familyMembers || []).length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customer.profile!.familyMembers!.map((fm) => (
                <div
                  key={fm.id}
                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] ${subSurface}`}
                >
                  <span className={`font-bold ${headingTxt}`}>{fm.name}</span>
                  <span className={`${mutedTxt} ml-1`}>({fm.relation})</span>
                  {(fm.preferredShirtSize || fm.preferredTrouserWaist) && (
                    <span className="font-mono font-bold ml-1.5" style={{ color: accentColor }}>
                      {[fm.preferredShirtSize, fm.preferredTrouserWaist].filter(Boolean).join(' / ')}
                    </span>
                  )}
                  {fm.birthday && (
                    <span className={`${mutedTxt} ml-1.5`}>· 🎂 {fm.birthday}</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      )}

      {/* Digital Bill Modal */}
      {selectedBill && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-5 shadow-2xl space-y-3 max-h-[88vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-bold uppercase text-indigo-600">
                  {selectedBill.companyName || brandName}
                </div>
                <h3 className="text-base font-extrabold font-mono">{selectedBill.invoiceNumber}</h3>
                <div className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span>{new Date(selectedBill.date).toLocaleString('en-IN')}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBill(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {selectedBill.items.map((item, idx) => (
                <div key={idx} className="py-2 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-slate-900">{item.name}</div>
                    <div className="text-[11px] text-slate-500">
                      Size: {item.size} · {item.qty} × ₹{item.unitPrice.toFixed(2)}
                    </div>
                  </div>
                  <div className="font-mono font-bold text-slate-900">
                    ₹{item.total.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Payment Mode</span>
                <span className="font-bold text-slate-900">{selectedBill.paymentMode}</span>
              </div>
              {selectedBill.taxTotal > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>GST Included</span>
                  <span className="font-mono">₹{selectedBill.taxTotal.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-900 pt-1">
                <span>Grand Total</span>
                <span className="font-mono">₹{selectedBill.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {selectedBill.companyReturnPolicy && (
              <p className="text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                {selectedBill.companyReturnPolicy}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface PortalPublicGrowthSectionsProps {
  brandName: string;
  whatsappPhone?: string;
  googleReviewUrl?: string;
  newArrivals: Product[];
  showNewArrivals?: boolean;
  showReferral?: boolean;
  isDark?: boolean;
  accentColor?: string;
}

export const PortalPublicGrowthSections: React.FC<PortalPublicGrowthSectionsProps> = ({
  brandName,
  whatsappPhone,
  googleReviewUrl,
  newArrivals,
  showNewArrivals = true,
  showReferral = true,
  isDark = true,
  accentColor = '#f59e0b',
}) => {
  const cardSurface = isDark
    ? 'bg-slate-900/85 border-white/10 text-slate-100'
    : 'bg-white/90 border-slate-900/10 text-slate-900 shadow-sm';
  const subSurface = isDark
    ? 'bg-white/5 border-white/10'
    : 'bg-slate-900/5 border-slate-900/10';
  const headingTxt = isDark ? 'text-white' : 'text-slate-900';
  const mutedTxt = isDark ? 'text-slate-300' : 'text-slate-600';
  const cleanWa = whatsappPhone ? whatsappPhone.replace(/\D/g, '').slice(-10) : '';
  const safeReviewUrl = (() => {
    if (!googleReviewUrl) return undefined;
    try {
      const p = new URL(googleReviewUrl.trim(), window.location.origin);
      return p.protocol === 'http:' || p.protocol === 'https:' ? p.href : undefined;
    } catch {
      return undefined;
    }
  })();

  const handleReferFriend = () => {
    const shareUrl = window.location.href;
    const text = `Check out ${brandName}! Visit with me or check their collection & Fantasy Check-in Card here: ${shareUrl}`;
    if (navigator.share) {
      navigator.share({ title: brandName, text, url: shareUrl }).catch(() => {});
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="space-y-5">
      {/* 5. New Arrivals Showcase / Mini Lookbook */}
      {showNewArrivals && newArrivals.length > 0 && (
        <section className={`w-full max-w-full overflow-hidden ${cardSurface} border rounded-2xl p-4 shadow-lg space-y-3`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" style={{ color: accentColor }} />
              <h2 className={`text-sm font-extrabold ${headingTxt}`}>In-Store New Arrivals</h2>
            </div>
            <span className="text-[10px] font-bold uppercase" style={{ color: accentColor }}>Fresh Stock</span>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {newArrivals.map((prod) => (
              <div
                key={prod.id}
                className={`min-w-[165px] max-w-[175px] p-3 rounded-xl ${subSurface} border flex flex-col justify-between gap-2 shrink-0`}
              >
                <div>
                  {prod.imageUrl && (
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-full h-28 object-cover rounded-lg mb-2 border border-black/10"
                    />
                  )}
                  <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
                    {prod.category}
                  </span>
                  <div className={`text-xs font-extrabold line-clamp-2 mt-0.5 ${headingTxt}`}>
                    {prod.name}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${mutedTxt}`}>
                    Size: {prod.size} · {prod.color}
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <div className="text-sm font-mono font-black" style={{ color: accentColor }}>
                    ₹{prod.sellingPrice.toLocaleString('en-IN')}
                  </div>
                  {cleanWa && (
                    <a
                      href={`https://wa.me/91${cleanWa}?text=${encodeURIComponent(
                        `Hi ${brandName}, I saw "${prod.name}" (Size ${prod.size}, ₹${prod.sellingPrice}) on your Customer App. Is it available?`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold rounded-lg flex items-center justify-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>Ask / Reserve</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Refer a Friend (+1 Stamp) & 7. Google Review Card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {showReferral && (
          <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg flex flex-col justify-between gap-3`}>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accentColor }}>
                Loyalty Bonus
              </div>
              <h3 className={`text-sm font-extrabold mt-0.5 ${headingTxt}`}>
                Bring a Friend (+1 Stamp!)
              </h3>
              <p className={`text-[11px] mt-1 ${mutedTxt}`}>
                Invite friends to shop with you & earn an extra stamp on your Fantasy Check-in Card.
              </p>
            </div>
            <button
              type="button"
              onClick={handleReferFriend}
              style={{ backgroundColor: accentColor }}
              className="w-full py-2 text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer hover:opacity-90"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Refer a Friend</span>
            </button>
          </section>
        )}

        {safeReviewUrl && (
          <section className={`${cardSurface} border rounded-2xl p-4 shadow-lg flex flex-col justify-between gap-3`}>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1" style={{ color: accentColor }}>
                <Star className="w-3 h-3 fill-current" />
                <span>Rate Your Experience</span>
              </div>
              <h3 className={`text-sm font-extrabold mt-0.5 ${headingTxt}`}>
                Love {brandName}?
              </h3>
              <p className={`text-[11px] mt-1 ${mutedTxt}`}>
                Tap below to leave us a quick 5★ review on Google!
              </p>
            </div>
            <a
              href={safeReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full py-2 text-xs font-extrabold rounded-xl flex items-center justify-center gap-1.5 ${
                isDark ? 'bg-white text-slate-950 hover:bg-slate-100' : 'bg-slate-900 text-white hover:bg-slate-800'
              }`}
            >
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>Rate Us 5★ on Google</span>
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          </section>
        )}
      </div>
    </div>
  );
};
