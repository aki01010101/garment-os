import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Sparkles,
  Camera,
  Upload,
  X,
  Heart,
  RotateCcw,
  ShoppingBag,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Trash2,
  Send,
  Lock,
  User,
  Ruler,
  Eye,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import { Product, Customer, StorePortalConfig } from '../../types';
import { compressImageFileToDataUrl } from '../../utils/imageCompress';
import { submitCustomerRequirement } from '../../services/supabase';
import { CameraPhotoModal } from '../common/CameraPhotoModal';

interface VirtualTryOnTabProps {
  portalConfig: StorePortalConfig;
  products: Product[];
  signedInCustomer: Customer | null;
  storeUserId?: string;
  isDark: boolean;
  accentColor: string;
}

type TryOnGender = 'Men' | 'Women' | 'Boys' | 'Girls';

interface TryOnBagItem {
  product: Product;
  selectedSize: string;
  qty: number;
}

const SIZES_BY_GENDER: Record<TryOnGender, string[]> = {
  Men: ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36'],
  Women: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32'],
  Boys: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', 'S', 'M'],
  Girls: ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y', 'S', 'M'],
};

const LOADING_STAGES = [
  'Detecting pose & lighting...',
  'Mapping your fit...',
  'Draping garment fabric...',
  'Finalizing studio look...',
];

export const VirtualTryOnTab: React.FC<VirtualTryOnTabProps> = ({
  portalConfig,
  products,
  signedInCustomer,
  storeUserId,
  isDark,
  accentColor,
}) => {
  const [step, setStep] = useState<'fit' | 'photos' | 'swipe'>(() => {
    try {
      const savedFace = localStorage.getItem('garment_os_tryon_face');
      const savedBody = localStorage.getItem('garment_os_tryon_body');
      if (savedFace && savedBody) return 'swipe';
    } catch {}
    return 'fit';
  });

  // Step 1: Fit & Gender
  const [gender, setGender] = useState<TryOnGender>('Men');
  const [usualSize, setUsualSize] = useState<string>('L');
  const [heightText, setHeightText] = useState<string>('');
  const [fitPreference, setFitPreference] = useState<'Slim' | 'Regular' | 'Relaxed'>('Regular');

  // Step 2: 2 Photos
  const [facePhoto, setFacePhoto] = useState<string>(() => {
    try {
      return localStorage.getItem('garment_os_tryon_face') || '';
    } catch {
      return '';
    }
  });
  const [cameraTarget, setCameraTarget] = useState<'face' | 'body' | null>(null);
  const [bodyPhoto, setBodyPhoto] = useState<string>(() => {
    try {
      return localStorage.getItem('garment_os_tryon_body') || '';
    } catch {
      return '';
    }
  });
  const [photoError, setPhotoError] = useState<string | null>(null);

  // Step 3: Swipe Deck & AI Cache
  const [deckIndex, setDeckIndex] = useState(0);
  const [swipeHistory, setSwipeHistory] = useState<{ index: number; action: 'like' | 'skip'; productId: string }[]>([]);
  const [bag, setBag] = useState<TryOnBagItem[]>([]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [showOriginalGarment, setShowOriginalGarment] = useState(false);
  const [generatedMap, setGeneratedMap] = useState<Record<string, string>>({});
  const [generatingIds, setGeneratingIds] = useState<Record<string, boolean>>({});
  const [generationErrors, setGenerationErrors] = useState<Record<string, string>>({});
  const [loadingStageIdx, setLoadingStageIdx] = useState(0);

  // Drag / Swipe Gesture state
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartXRef = useRef<number | null>(null);

  // Bag Order Submission
  const [orderType, setOrderType] = useState<'reserve' | 'delivery'>('reserve');
  const [customerName, setCustomerName] = useState(signedInCustomer?.name || '');
  const [customerPhone, setCustomerPhone] = useState(signedInCustomer?.phone || '');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState<string | null>(null);

  // Daily Rate Limit (Testing guardrails)
  const dailyLimit = portalConfig.virtualTryOnDailyLimit ?? 10;
  const todayKey = `garment_os_tryon_count_${new Date().toISOString().split('T')[0]}`;
  const [dailyUsed, setDailyUsed] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem(todayKey) || '0', 10) || 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (signedInCustomer) {
      if (!customerName) setCustomerName(signedInCustomer.name || '');
      if (!customerPhone) setCustomerPhone(signedInCustomer.phone || '');
    }
  }, [signedInCustomer]);

  // Rotate loading stage message
  useEffect(() => {
    const timer = window.setInterval(() => {
      setLoadingStageIdx((prev) => (prev + 1) % LOADING_STAGES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  // Filter inventory for Try-On deck
  const deckProducts = useMemo(() => {
    const allowedCategories = portalConfig.virtualTryOnCategories ?? ['Men', 'Women', 'Kids'];
    const targetCat = gender === 'Boys' || gender === 'Girls' ? 'Kids' : gender;

    const withImages = products.filter((p) => p.stock > 0 && Boolean(p.imageUrl));
    const catMatched = withImages.filter(
      (p) => p.category === targetCat && allowedCategories.includes(p.category)
    );
    return catMatched.length > 0 ? catMatched : withImages;
  }, [products, gender, portalConfig.virtualTryOnCategories]);

  const currentProduct = deckProducts[deckIndex];

  // Trigger AI Try-On generation for current card + 2 lookahead cards
  useEffect(() => {
    if (step !== 'swipe' || !bodyPhoto || deckProducts.length === 0) return;

    const targets = [deckProducts[deckIndex], deckProducts[deckIndex + 1], deckProducts[deckIndex + 2]].filter(
      Boolean
    ) as Product[];

    targets.forEach((prod) => {
      if (generatedMap[prod.id] || generatingIds[prod.id] || generationErrors[prod.id]) return;
      if (dailyUsed >= dailyLimit) return;

      setGeneratingIds((prev) => ({ ...prev, [prod.id]: true }));
      fetch('/api/virtual-tryon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          faceImage: facePhoto || undefined,
          bodyImage: bodyPhoto,
          garmentImage: prod.imageUrl,
          garmentName: prod.name,
          category: prod.category,
          gender,
          size: usualSize,
          fitPreference,
          height: heightText,
        }),
      })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data?.error || 'Try-on generation failed');
          if (data?.imageUrl) {
            setGeneratedMap((prev) => ({ ...prev, [prod.id]: data.imageUrl }));
            setDailyUsed((prev) => {
              const next = prev + 1;
              try {
                localStorage.setItem(todayKey, String(next));
              } catch {}
              return next;
            });
          }
        })
        .catch((err: any) => {
          setGenerationErrors((prev) => ({
            ...prev,
            [prod.id]: err?.message || 'Could not generate preview',
          }));
        })
        .finally(() => {
          setGeneratingIds((prev) => {
            const copy = { ...prev };
            delete copy[prod.id];
            return copy;
          });
        });
    });
  }, [step, deckIndex, deckProducts, bodyPhoto, facePhoto, gender, usualSize, fitPreference, heightText, dailyUsed, dailyLimit]);

  const handleUploadPhoto = async (
    file: File | undefined,
    target: 'face' | 'body'
  ) => {
    if (!file) return;
    setPhotoError(null);
    try {
      const compressed = await compressImageFileToDataUrl(file, 768, 0.82);
      if (target === 'face') {
        setFacePhoto(compressed);
        try {
          localStorage.setItem('garment_os_tryon_face', compressed);
        } catch {}
      } else {
        setBodyPhoto(compressed);
        try {
          localStorage.setItem('garment_os_tryon_body', compressed);
        } catch {}
      }
    } catch {
      setPhotoError('Could not process photo. Please choose a JPG/PNG image.');
    }
  };

  const handleSwipe = (action: 'like' | 'skip') => {
    if (!currentProduct) return;
    if (action === 'like') {
      setBag((prev) => {
        const existing = prev.find((b) => b.product.id === currentProduct.id);
        if (existing) {
          return prev.map((b) =>
            b.product.id === currentProduct.id ? { ...b, qty: b.qty + 1 } : b
          );
        }
        return [
          ...prev,
          {
            product: currentProduct,
            selectedSize: usualSize || currentProduct.size || 'Free Size',
            qty: 1,
          },
        ];
      });
    }
    setSwipeHistory((prev) => [
      ...prev,
      { index: deckIndex, action, productId: currentProduct.id },
    ]);
    setShowOriginalGarment(false);
    setDragX(0);
    setDeckIndex((prev) => prev + 1);
  };

  const handleUndo = () => {
    if (swipeHistory.length === 0) return;
    const last = swipeHistory[swipeHistory.length - 1];
    setSwipeHistory((prev) => prev.slice(0, -1));
    if (last.action === 'like') {
      setBag((prev) => prev.filter((b) => b.product.id !== last.productId));
    }
    setShowOriginalGarment(false);
    setDragX(0);
    setDeckIndex(last.index);
  };

  const handleSubmitBagOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bag.length === 0) return;
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(0, 10);
    if (!customerName.trim() || cleanPhone.length < 10) {
      alert('Please enter your name and 10-digit mobile number to place the order.');
      return;
    }

    setIsSubmittingOrder(true);
    const total = bag.reduce((sum, item) => sum + item.product.sellingPrice * item.qty, 0);
    const summaryLines = bag
      .map(
        (b) =>
          `${b.qty}x ${b.product.name} (Size: ${b.selectedSize}) - ₹${(
            b.product.sellingPrice * b.qty
          ).toLocaleString('en-IN')}`
      )
      .join('\n');

    const res = await submitCustomerRequirement({
      userId: storeUserId || portalConfig.userId,
      customerId: signedInCustomer?.id,
      customerName: customerName.trim(),
      customerPhone: cleanPhone,
      requirementTitle: `[AI TRY-ON ${orderType === 'reserve' ? 'PICKUP' : 'DELIVERY'}] ${bag.length} Item(s) · ₹${total.toLocaleString('en-IN')}`,
      category: gender,
      preferredSize: usualSize,
      budget: `₹${total.toLocaleString('en-IN')}`,
      notes: `${orderType === 'reserve' ? 'Reserve at Store for Pickup' : 'Request Home Delivery'}\n${summaryLines}`,
    });

    setIsSubmittingOrder(false);
    if (res.success) {
      setOrderSuccessMsg(
        `Order request sent to ${portalConfig.brandName}! Total: ₹${total.toLocaleString('en-IN')}`
      );
    } else {
      alert(res.error || 'Failed to submit order request.');
    }
  };

  const bagTotal = bag.reduce((s, i) => s + i.product.sellingPrice * i.qty, 0);
  const bagCount = bag.reduce((s, i) => s + i.qty, 0);

  const cardSurface = isDark
    ? 'bg-slate-900/90 border-white/10 text-white'
    : 'bg-white border-slate-200 text-slate-900';
  const mutedText = isDark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className="space-y-4">
      {/* Top Studio Header */}
      <div className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${cardSurface}`}>
        <div className="flex items-center gap-2 min-w-0">
          {step !== 'fit' && (
            <button
              type="button"
              onClick={() => setStep(step === 'swipe' ? 'photos' : 'fit')}
              className={`p-1.5 rounded-lg border cursor-pointer ${
                isDark ? 'border-white/15 hover:bg-white/10' : 'border-slate-200 hover:bg-slate-100'
              }`}
              title="Back"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
              <h2 className="font-extrabold text-sm truncate">AI Try-On Studio</h2>
              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-500 border border-amber-500/30">
                Beta
              </span>
            </div>
            <p className={`text-[11px] truncate ${mutedText}`}>
              {step === 'fit'
                ? 'Step 1 of 3 · Your Gender & Fit'
                : step === 'photos'
                ? 'Step 2 of 3 · Upload Face & Full Body'
                : `${gender} · Size ${usualSize} · ${dailyUsed}/${dailyLimit} previews today`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsBagOpen(true)}
          className="px-3 py-1.5 rounded-xl font-bold text-xs text-white flex items-center gap-1.5 shrink-0 shadow-sm cursor-pointer"
          style={{ backgroundColor: accentColor }}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>Bag ({bagCount})</span>
        </button>
      </div>

      {/* STEP 1: GENDER & FIT PROFILE */}
      {step === 'fit' && (
        <div className={`p-4 rounded-2xl border space-y-4 ${cardSurface}`}>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-2">
              Who are you shopping for?
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(['Men', 'Women', 'Boys', 'Girls'] as TryOnGender[]).map((g) => {
                const active = gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGender(g);
                      setUsualSize(SIZES_BY_GENDER[g][2] || SIZES_BY_GENDER[g][0]);
                    }}
                    className={`p-3 rounded-xl border text-left font-bold text-sm flex items-center justify-between cursor-pointer transition-all ${
                      active
                        ? 'text-white shadow-sm'
                        : isDark
                        ? 'bg-slate-800/70 border-white/10 text-slate-200'
                        : 'bg-slate-50 border-slate-200 text-slate-800'
                    }`}
                    style={active ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
                  >
                    <span>{g}</span>
                    {active && <Check className="w-4 h-4" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold uppercase tracking-wider block mb-2">
              Usual Size
            </label>
            <div className="flex flex-wrap gap-2">
              {SIZES_BY_GENDER[gender].map((sz) => {
                const active = usualSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setUsualSize(sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                      active
                        ? 'text-white'
                        : isDark
                        ? 'bg-slate-800 border-white/10 text-slate-300'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                    style={active ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={`text-[11px] font-semibold block mb-1 ${mutedText}`}>
                Height (Optional)
              </label>
              <input
                type="text"
                value={heightText}
                onChange={(e) => setHeightText(e.target.value)}
                placeholder="e.g. 5'8&quot; / 173cm"
                className={`w-full px-3 py-2 rounded-xl border text-xs ${
                  isDark
                    ? 'bg-slate-800 border-white/10 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              />
            </div>
            <div>
              <label className={`text-[11px] font-semibold block mb-1 ${mutedText}`}>
                Fit Preference
              </label>
              <select
                value={fitPreference}
                onChange={(e) => setFitPreference(e.target.value as any)}
                className={`w-full px-3 py-2 rounded-xl border text-xs font-semibold ${
                  isDark
                    ? 'bg-slate-800 border-white/10 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-900'
                }`}
              >
                <option value="Slim">Slim Fit</option>
                <option value="Regular">Regular Fit</option>
                <option value="Relaxed">Relaxed / Loose</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep('photos')}
            className="w-full py-3 rounded-xl font-bold text-sm text-white shadow-md flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            <span>Continue to Photos</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: 2-PHOTO UPLOAD STUDIO */}
      {step === 'photos' && (
        <div className={`p-4 rounded-2xl border space-y-4 ${cardSurface}`}>
          {photoError && (
            <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{photoError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Close-up Face Photo */}
            <div
              className={`p-3 rounded-2xl border-2 border-dashed flex flex-col items-center text-center gap-2 ${
                isDark ? 'border-white/15 bg-slate-800/40' : 'border-slate-300 bg-slate-50'
              }`}
            >
              {facePhoto ? (
                <div className="relative w-full aspect-square rounded-xl overflow-hidden">
                  <img src={facePhoto} alt="Face preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFacePhoto('')}
                    className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Retake
                  </button>
                </div>
              ) : (
                <div className="py-5 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/15 text-indigo-400 flex items-center justify-center mx-auto">
                    <User className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-xs">1. Close-Up Face Photo</div>
                  <p className={`text-[11px] ${mutedText}`}>Good lighting · Look straight · No sunglasses</p>
                </div>
              )}

              <div className="w-full grid grid-cols-2 gap-2">
                <label
                  className="py-2 px-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{facePhoto ? 'Upload' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadPhoto(e.target.files?.[0], 'face')}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setCameraTarget('face')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera</span>
                </button>
              </div>
            </div>

            {/* Full Body Photo */}
            <div
              className={`p-3 rounded-2xl border-2 border-dashed flex flex-col items-center text-center gap-2 ${
                isDark ? 'border-white/15 bg-slate-800/40' : 'border-slate-300 bg-slate-50'
              }`}
            >
              {bodyPhoto ? (
                <div className="relative w-full aspect-square rounded-xl overflow-hidden">
                  <img src={bodyPhoto} alt="Body preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setBodyPhoto('')}
                    className="absolute top-2 right-2 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Retake
                  </button>
                </div>
              ) : (
                <div className="py-5 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-xs">2. Full-Body Shot</div>
                  <p className={`text-[11px] ${mutedText}`}>Head-to-toe · Stand straight · Clear background</p>
                </div>
              )}

              <div className="w-full grid grid-cols-2 gap-2">
                <label
                  className="py-2 px-2.5 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{bodyPhoto ? 'Upload' : 'Upload Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUploadPhoto(e.target.files?.[0], 'body')}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setCameraTarget('body')}
                  className="py-2 px-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera</span>
                </button>
              </div>
            </div>
          </div>

          <CameraPhotoModal
            isOpen={cameraTarget !== null}
            onClose={() => setCameraTarget(null)}
            preferredFacingMode={cameraTarget === 'face' ? 'user' : 'environment'}
            title={cameraTarget === 'face' ? 'Take Close-Up Selfie' : 'Take Full-Body Photo'}
            onCapture={(file) => {
              if (cameraTarget) {
                handleUploadPhoto(file, cameraTarget);
              }
            }}
          />

          <div className={`flex items-center gap-2 text-[11px] ${mutedText}`}>
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>Private: Your photos are used only to generate your virtual try-on preview.</span>
          </div>

          <button
            type="button"
            disabled={!facePhoto || !bodyPhoto}
            onClick={() => {
              setDeckIndex(0);
              setStep('swipe');
            }}
            className="w-full py-3 rounded-xl font-bold text-sm text-white shadow-md disabled:opacity-40 flex items-center justify-center gap-2 cursor-pointer"
            style={{ backgroundColor: accentColor }}
          >
            <Sparkles className="w-4 h-4" />
            <span>Start Trying On ({deckProducts.length} Looks)</span>
          </button>
        </div>
      )}

      {/* STEP 3: TINDER-STYLE SWIPE DECK */}
      {step === 'swipe' && (
        <div className="space-y-3">
          {deckProducts.length === 0 ? (
            <div className={`p-8 rounded-2xl border text-center space-y-2 ${cardSurface}`}>
              <Sparkles className="w-8 h-8 mx-auto opacity-50" />
              <div className="font-bold text-sm">No Garment Photos Available Yet</div>
              <p className={`text-xs ${mutedText}`}>
                Ask the store to upload photos for inventory items to enable Virtual Try-On.
              </p>
            </div>
          ) : !currentProduct ? (
            <div className={`p-8 rounded-2xl border text-center space-y-3 ${cardSurface}`}>
              <Check className="w-10 h-10 mx-auto text-emerald-500" />
              <div className="font-extrabold text-base">You&apos;ve Seen Every Look!</div>
              <p className={`text-xs ${mutedText}`}>
                {bagCount > 0
                  ? `You have ${bagCount} item(s) in your Try-On Bag ready to order.`
                  : 'Restart the deck or switch gender/size to explore more styles.'}
              </p>
              <div className="flex gap-2 justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setDeckIndex(0)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  Restart Deck
                </button>
                {bagCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsBagOpen(true)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                    style={{ backgroundColor: accentColor }}
                  >
                    View Bag ({bagCount})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Swipe Card */}
              <div
                onPointerDown={(e) => {
                  dragStartXRef.current = e.clientX;
                  setIsDragging(true);
                }}
                onPointerMove={(e) => {
                  if (!isDragging || dragStartXRef.current === null) return;
                  setDragX(e.clientX - dragStartXRef.current);
                }}
                onPointerUp={() => {
                  if (!isDragging) return;
                  setIsDragging(false);
                  dragStartXRef.current = null;
                  if (dragX > 90) {
                    handleSwipe('like');
                  } else if (dragX < -90) {
                    handleSwipe('skip');
                  } else {
                    setDragX(0);
                  }
                }}
                onPointerCancel={() => {
                  setIsDragging(false);
                  dragStartXRef.current = null;
                  setDragX(0);
                }}
                style={{
                  transform: `translateX(${dragX}px) rotate(${dragX * 0.04}deg)`,
                  transition: isDragging ? 'none' : 'transform 200ms ease-out',
                  touchAction: 'pan-y',
                }}
                className="relative w-full aspect-[3/4] max-h-[64vh] rounded-3xl overflow-hidden border border-white/15 shadow-xl bg-slate-900 select-none cursor-grab active:cursor-grabbing"
              >
                {/* Main Image: AI Try-On if ready, otherwise immediate garment photo */}
                <img
                  src={
                    !showOriginalGarment && generatedMap[currentProduct.id]
                      ? generatedMap[currentProduct.id]
                      : currentProduct.imageUrl
                  }
                  alt={currentProduct.name}
                  className="w-full h-full object-cover pointer-events-none"
                />

                {/* Swipe Stamps */}
                {dragX > 35 && (
                  <div className="absolute top-6 left-5 px-3 py-1 rounded-xl border-4 border-emerald-400 text-emerald-400 font-black text-lg tracking-wider -rotate-12 bg-black/40">
                    ADD TO BAG
                  </div>
                )}
                {dragX < -35 && (
                  <div className="absolute top-6 right-5 px-3 py-1 rounded-xl border-4 border-rose-400 text-rose-400 font-black text-lg tracking-wider rotate-12 bg-black/40">
                    SKIP
                  </div>
                )}

                {/* Top Controls: Status Pill & Before/After Toggle */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                  {generatingIds[currentProduct.id] ? (
                    <div className="px-3 py-1.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[11px] font-bold flex items-center gap-1.5 border border-white/15">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                      <span>{LOADING_STAGES[loadingStageIdx]}</span>
                    </div>
                  ) : generatedMap[currentProduct.id] ? (
                    <div className="px-2.5 py-1 rounded-full bg-emerald-600/90 text-white text-[10px] font-bold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>AI Fitted</span>
                    </div>
                  ) : (
                    <div className="px-2.5 py-1 rounded-full bg-black/60 text-white text-[10px] font-semibold">
                      {dailyUsed >= dailyLimit ? 'Daily AI limit reached' : 'Store Photo'}
                    </div>
                  )}

                  {generatedMap[currentProduct.id] && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowOriginalGarment((prev) => !prev);
                      }}
                      className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-bold border border-white/20 flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3 h-3" />
                      <span>{showOriginalGarment ? 'View On You' : 'View Garment'}</span>
                    </button>
                  )}
                </div>

                {/* Bottom Gradient Info Scrim */}
                <div
                  onClick={() => setIsDetailOpen(true)}
                  className="absolute bottom-0 left-0 right-0 p-4 pt-12 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent text-white cursor-pointer"
                >
                  <div className="flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-amber-300 uppercase tracking-wider">
                        {currentProduct.category} · Best Fit: {usualSize}
                      </div>
                      <h3 className="font-extrabold text-base truncate">{currentProduct.name}</h3>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-200">
                        <span className="font-mono font-black text-base text-white">
                          ₹{currentProduct.sellingPrice.toLocaleString('en-IN')}
                        </span>
                        <span>·</span>
                        <span className="text-emerald-300 font-semibold">
                          {currentProduct.stock} in stock
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsDetailOpen(true);
                      }}
                      className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white shrink-0"
                      title="Item details"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Tinder Action Bar */}
              <div className="flex items-center justify-center gap-5 pt-1">
                <button
                  type="button"
                  onClick={() => handleSwipe('skip')}
                  className="w-14 h-14 rounded-full bg-white border border-rose-200 text-rose-500 shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  title="Skip"
                >
                  <X className="w-7 h-7 stroke-[2.5]" />
                </button>

                <button
                  type="button"
                  disabled={swipeHistory.length === 0}
                  onClick={handleUndo}
                  className="w-11 h-11 rounded-full bg-white border border-slate-200 text-amber-500 shadow-sm disabled:opacity-40 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                  title="Undo last swipe"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => handleSwipe('like')}
                  className="w-14 h-14 rounded-full text-white shadow-md flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer bg-emerald-500"
                  title="Add to Bag"
                >
                  <Heart className="w-7 h-7 fill-white" />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Item Details Bottom Sheet */}
      {isDetailOpen && currentProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setIsDetailOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl border p-5 space-y-3 ${cardSurface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm">{currentProduct.name}</h3>
              <button type="button" onClick={() => setIsDetailOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs space-y-1">
              <div>
                Price: <strong className="font-mono">₹{currentProduct.sellingPrice.toLocaleString('en-IN')}</strong>
              </div>
              <div>
                Category: <strong>{currentProduct.category} / {currentProduct.subCategory}</strong>
              </div>
              <div>
                Selected Size:
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {SIZES_BY_GENDER[gender].slice(0, 6).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setUsualSize(sz)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border cursor-pointer ${
                        usualSize === sz
                          ? 'text-white'
                          : isDark
                          ? 'bg-slate-800 border-white/10 text-slate-300'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                      style={
                        usualSize === sz
                          ? { backgroundColor: accentColor, borderColor: accentColor }
                          : undefined
                      }
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
              {generationErrors[currentProduct.id] && (
                <div className="text-[11px] text-amber-500 pt-1">
                  Note: {generationErrors[currentProduct.id]}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setIsDetailOpen(false);
                handleSwipe('like');
              }}
              className="w-full py-2.5 rounded-xl font-bold text-xs text-white cursor-pointer"
              style={{ backgroundColor: accentColor }}
            >
              Add to Try-On Bag
            </button>
          </div>
        </div>
      )}

      {/* Try-On Bag & Order Sheet */}
      {isBagOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setIsBagOpen(false)}
        >
          <div
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border p-5 space-y-4 ${cardSurface}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200/20 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4" style={{ color: accentColor }} />
                <h3 className="font-extrabold text-sm">Your Try-On Bag ({bagCount})</h3>
              </div>
              <button type="button" onClick={() => setIsBagOpen(false)} className="p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {orderSuccessMsg ? (
              <div className="py-6 text-center space-y-3">
                <Check className="w-10 h-10 text-emerald-500 mx-auto" />
                <div className="font-bold text-sm">{orderSuccessMsg}</div>
                <div className="flex flex-wrap gap-2 justify-center pt-1">
                  {(portalConfig.whatsappPhone || portalConfig.callPhone) && (
                    <a
                      href={`https://wa.me/91${(portalConfig.whatsappPhone || portalConfig.callPhone || '').replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(
                        `Hi ${portalConfig.brandName}! I just submitted my AI Try-On ${orderType === 'reserve' ? 'Store Pickup' : 'Delivery'} order (${bag.map((b) => `${b.qty}x ${b.product.name} [${b.selectedSize}]`).join(', ')}) for ₹${bagTotal.toLocaleString('en-IN')}. Name: ${customerName}, Phone: ${customerPhone}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 inline-flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Confirm on WhatsApp</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setOrderSuccessMsg(null);
                      setBag([]);
                      setIsBagOpen(false);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                    style={{ backgroundColor: accentColor }}
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : bag.length === 0 ? (
              <p className={`text-xs text-center py-6 ${mutedText}`}>
                Swipe right on garments you love to add them to your Try-On Bag.
              </p>
            ) : (
              <form onSubmit={handleSubmitBagOrder} className="space-y-3">
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {bag.map((item) => (
                    <div
                      key={item.product.id}
                      className={`p-2.5 rounded-xl border flex items-center gap-2.5 ${
                        isDark ? 'bg-slate-800/70 border-white/10' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      {item.product.imageUrl && (
                        <img
                          src={generatedMap[item.product.id] || item.product.imageUrl}
                          alt={item.product.name}
                          className="w-12 h-14 rounded-lg object-cover shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-xs truncate">{item.product.name}</div>
                        <div className="text-[11px] font-mono">
                          Size {item.selectedSize} · ₹{item.product.sellingPrice.toLocaleString('en-IN')}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setBag((prev) =>
                              prev
                                .map((b) =>
                                  b.product.id === item.product.id ? { ...b, qty: b.qty - 1 } : b
                                )
                                .filter((b) => b.qty > 0)
                            )
                          }
                          className="w-6 h-6 rounded bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-5 text-center text-xs font-mono font-bold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setBag((prev) =>
                              prev.map((b) =>
                                b.product.id === item.product.id ? { ...b, qty: b.qty + 1 } : b
                              )
                            )
                          }
                          className="w-6 h-6 rounded bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setBag((prev) => prev.filter((b) => b.product.id !== item.product.id))
                          }
                          className="p-1 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs font-bold pt-2 border-t border-slate-200/20">
                  <span>Estimated Total</span>
                  <span className="font-mono text-base">₹{bagTotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setOrderType('reserve')}
                    className={`py-2 rounded-xl border font-bold cursor-pointer ${
                      orderType === 'reserve'
                        ? 'text-white'
                        : isDark
                        ? 'border-white/10 text-slate-300'
                        : 'border-slate-200 text-slate-700'
                    }`}
                    style={
                      orderType === 'reserve'
                        ? { backgroundColor: accentColor, borderColor: accentColor }
                        : undefined
                    }
                  >
                    Reserve at Store
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderType('delivery')}
                    className={`py-2 rounded-xl border font-bold cursor-pointer ${
                      orderType === 'delivery'
                        ? 'text-white'
                        : isDark
                        ? 'border-white/10 text-slate-300'
                        : 'border-slate-200 text-slate-700'
                    }`}
                    style={
                      orderType === 'delivery'
                        ? { backgroundColor: accentColor, borderColor: accentColor }
                        : undefined
                    }
                  >
                    Request Delivery
                  </button>
                </div>

                {!signedInCustomer && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your Name"
                      className={`px-3 py-2 rounded-xl border text-xs ${
                        isDark
                          ? 'bg-slate-800 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={customerPhone}
                      onChange={(e) =>
                        setCustomerPhone(e.target.value.replace(/\D/g, '').slice(0, 10))
                      }
                      placeholder="10-digit Mobile"
                      className={`px-3 py-2 rounded-xl border text-xs font-mono ${
                        isDark
                          ? 'bg-slate-800 border-white/10 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-900'
                      }`}
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingOrder}
                  className="w-full py-3 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 cursor-pointer"
                  style={{ backgroundColor: accentColor }}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {isSubmittingOrder ? 'Sending Order...' : 'Place Order / Reserve Now'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
