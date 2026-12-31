import React, { useState, useEffect, useRef } from 'react';
import { ClothingCategory, ClothingSize } from '../../types';
import { compressImageFileToDataUrl } from '../../utils/imageCompress';
import { CameraPhotoModal } from '../common/CameraPhotoModal';
import {
  X,
  PlusCircle,
  Check,
  Plus,
  Minus,
  Upload,
  Camera,
  Image as ImageIcon,
} from 'lucide-react';

export interface CustomItemPayload {
  name: string;
  salePrice: number;
  quantity: number;
  category: ClothingCategory;
  size: ClothingSize;
  saveToCatalog?: boolean;
  imageUrl?: string;
  images?: string[];
}

interface CustomItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName?: string;
  onAddCustomItem: (item: CustomItemPayload) => void;
}

type SectionKey = 'men' | 'women' | 'girls' | 'boys' | 'accessories' | 'others';

interface ArticlePreset {
  id: string;
  label: string;
  fullName: string;
  sizeGroup?: 'standard' | 'waist' | 'kids' | 'free';
  defaultPrice?: number;
}

interface SectionConfig {
  key: SectionKey;
  label: string;
  category: ClothingCategory;
  defaultSizeGroup: 'standard' | 'waist' | 'kids' | 'free';
  articles: ArticlePreset[];
}

const SECTIONS: SectionConfig[] = [
  {
    key: 'men',
    label: 'Men',
    category: 'Men',
    defaultSizeGroup: 'standard',
    articles: [
      { id: 'men_shirt', label: 'Shirt', fullName: 'Men Shirt' },
      { id: 'men_tshirt', label: 'T-Shirt', fullName: 'Men T-Shirt' },
      { id: 'men_jeans', label: 'Jeans', fullName: 'Men Jeans', sizeGroup: 'waist' },
      { id: 'men_pant', label: 'Pant', fullName: 'Men Pant', sizeGroup: 'waist' },
      { id: 'men_sweatshirt', label: 'Sweatshirt', fullName: 'Men Sweatshirt' },
      { id: 'men_jacket', label: 'Jacket', fullName: 'Men Jacket' },
      { id: 'men_lower', label: 'Lower', fullName: 'Men Lower' },
      { id: 'men_bermuda', label: 'Bermuda', fullName: 'Men Bermuda' },
      { id: 'men_tracksuit', label: 'Track Suit', fullName: 'Men Track Suit' },
      { id: 'men_socks', label: 'Socks', fullName: 'Men Socks', sizeGroup: 'free' },
      { id: 'men_vest', label: 'Vest', fullName: 'Men Vest' },
      { id: 'men_uw', label: 'UW', fullName: 'Men UW' },
      { id: 'men_thermal', label: 'Thermal', fullName: 'Men Thermal' },
    ],
  },
  {
    key: 'women',
    label: 'Women',
    category: 'Women',
    defaultSizeGroup: 'standard',
    articles: [
      { id: 'women_tshirt_top', label: 'T-Shirt / Top', fullName: 'Women T-Shirt / Top' },
      { id: 'women_kurti_cordset', label: 'Kurti / Cordset', fullName: 'Women Kurti / Cordset' },
      { id: 'women_nightsuit', label: 'Night Suit', fullName: 'Women Night Suit' },
      { id: 'women_jeans', label: 'Jeans', fullName: 'Women Jeans', sizeGroup: 'waist' },
      { id: 'women_pant', label: 'Pant', fullName: 'Women Pant', sizeGroup: 'waist' },
      { id: 'women_sweatshirt', label: 'Sweatshirt', fullName: 'Women Sweatshirt' },
      { id: 'women_cardigan', label: 'Cardigan', fullName: 'Women Cardigan' },
      { id: 'women_jacket', label: 'Jacket', fullName: 'Women Jacket' },
      { id: 'women_lower', label: 'Lower', fullName: 'Women Lower' },
      { id: 'women_tracksuit', label: 'Track Suit', fullName: 'Women Track Suit' },
      { id: 'women_socks', label: 'Socks', fullName: 'Women Socks', sizeGroup: 'free' },
      { id: 'women_thermal', label: 'Thermal', fullName: 'Women Thermal' },
    ],
  },
  {
    key: 'girls',
    label: 'Girls',
    category: 'Kids',
    defaultSizeGroup: 'kids',
    articles: [
      { id: 'girls_tshirt_top', label: 'T-Shirt / Top', fullName: 'Girls T-Shirt / Top' },
      { id: 'girls_jeans', label: 'Jeans', fullName: 'Girls Jeans' },
      { id: 'girls_pant', label: 'Pant', fullName: 'Girls Pant' },
      { id: 'girls_dress', label: 'Dress', fullName: 'Girls Dress' },
      { id: 'girls_sweatshirt', label: 'Sweatshirt', fullName: 'Girls Sweatshirt' },
      { id: 'girls_jacket', label: 'Jacket', fullName: 'Girls Jacket' },
      { id: 'girls_lower', label: 'Lower', fullName: 'Girls Lower' },
      { id: 'girls_tracksuit', label: 'Track Suit', fullName: 'Girls Track Suit' },
      { id: 'girls_socks', label: 'Socks', fullName: 'Girls Socks', sizeGroup: 'free' },
      { id: 'girls_vest', label: 'Vest', fullName: 'Girls Vest' },
      { id: 'girls_uw', label: 'UW', fullName: 'Girls UW' },
      { id: 'girls_thermal', label: 'Thermal', fullName: 'Girls Thermal' },
    ],
  },
  {
    key: 'boys',
    label: 'Boys',
    category: 'Kids',
    defaultSizeGroup: 'kids',
    articles: [
      { id: 'boys_shirt', label: 'Shirt', fullName: 'Boys Shirt' },
      { id: 'boys_tshirt', label: 'T-Shirt', fullName: 'Boys T-Shirt' },
      { id: 'boys_jeans_pant', label: 'Jeans / Pant', fullName: 'Boys Jeans / Pant' },
      { id: 'boys_suit', label: 'Suit', fullName: 'Boys Suit' },
      { id: 'boys_sweatshirt', label: 'Sweatshirt', fullName: 'Boys Sweatshirt' },
      { id: 'boys_jacket', label: 'Jacket', fullName: 'Boys Jacket' },
      { id: 'boys_lower', label: 'Lower', fullName: 'Boys Lower' },
      { id: 'boys_nicker', label: 'Nicker', fullName: 'Boys Nicker' },
      { id: 'boys_tracksuit', label: 'Track Suit', fullName: 'Boys Track Suit' },
      { id: 'boys_socks', label: 'Socks', fullName: 'Boys Socks', sizeGroup: 'free' },
      { id: 'boys_vest', label: 'Vest', fullName: 'Boys Vest' },
      { id: 'boys_uw', label: 'UW', fullName: 'Boys UW' },
      { id: 'boys_thermal', label: 'Thermal', fullName: 'Boys Thermal' },
    ],
  },
  {
    key: 'accessories',
    label: 'Accessories',
    category: 'Accessories',
    defaultSizeGroup: 'free',
    articles: [
      { id: 'acc_belt', label: 'Belt', fullName: 'Belt' },
      { id: 'acc_wallet', label: 'Wallet', fullName: 'Wallet' },
      { id: 'acc_handbag', label: 'Handbag / Clutch / Purse', fullName: 'Handbag / Clutch / Purse' },
      { id: 'acc_cap', label: 'Cap / Hat', fullName: 'Cap / Hat' },
      { id: 'acc_socks', label: 'Socks', fullName: 'Socks' },
      { id: 'acc_hanky', label: 'Handkerchief', fullName: 'Handkerchief' },
      { id: 'acc_scarf', label: 'Scarf / Stole', fullName: 'Scarf / Stole' },
      { id: 'acc_tie', label: 'Tie / Bow', fullName: 'Tie / Bow' },
      { id: 'acc_suspenders', label: 'Suspenders', fullName: 'Suspenders' },
      { id: 'acc_hair', label: 'Hair Clips / Scrunchie', fullName: 'Hair Clips / Scrunchie' },
      { id: 'acc_sunglasses', label: 'Sunglasses', fullName: 'Sunglasses' },
      { id: 'acc_gloves', label: 'Gloves / Muffler', fullName: 'Gloves / Muffler' },
      { id: 'acc_mask', label: 'Mask', fullName: 'Mask' },
    ],
  },
  {
    key: 'others',
    label: 'Others (Stitching / Packing)',
    category: 'Accessories',
    defaultSizeGroup: 'free',
    articles: [
      { id: 'oth_alt', label: 'Alteration (₹150)', fullName: 'Alteration Charge', defaultPrice: 150 },
      { id: 'oth_pant_alt', label: 'Pant / Jeans Length (₹80)', fullName: 'Pant / Jeans Length Alteration', defaultPrice: 80 },
      { id: 'oth_stitch', label: 'Stitching (₹350)', fullName: 'Stitching Fee', defaultPrice: 350 },
      { id: 'oth_urgent', label: 'Urgent Tailoring (₹200)', fullName: 'Urgent / Express Tailoring', defaultPrice: 200 },
      { id: 'oth_iron', label: 'Steam Iron / Press (₹50)', fullName: 'Steam Iron / Press', defaultPrice: 50 },
      { id: 'oth_gift', label: 'Gift Packing (₹50)', fullName: 'Gift Box / Packing', defaultPrice: 50 },
      { id: 'oth_bag', label: 'Carry Bag (₹20)', fullName: 'Carry Bag', defaultPrice: 20 },
      { id: 'oth_courier', label: 'Courier / Delivery (₹100)', fullName: 'Courier / Delivery Charge', defaultPrice: 100 },
      { id: 'oth_custom', label: 'Custom Item', fullName: '' },
    ],
  },
];

const SIZE_GROUPS: Record<'standard' | 'waist' | 'kids' | 'free', ClothingSize[]> = {
  standard: ['Free Size', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'],
  waist: ['28', '30', '32', '34', '36', '38', '40', '42', 'Free Size'],
  kids: ['16', '18', '20', '22', '24', '26', '28', 'S', 'M', 'L', 'Free Size'],
  free: ['Free Size'],
};

const GARMENT_PRICE_CHIPS = [299, 499, 599, 799, 999, 1299, 1499, 1999];
const SERVICE_PRICE_CHIPS = [20, 50, 100, 150, 200, 350, 500, 750];

export const CustomItemModal: React.FC<CustomItemModalProps> = ({
  isOpen,
  onClose,
  initialName = '',
  onAddCustomItem,
}) => {
  const [selectedSection, setSelectedSection] = useState<SectionKey>('men');
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');
  const [name, setName] = useState(initialName);
  const [salePrice, setSalePrice] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [category, setCategory] = useState<ClothingCategory>('Men');
  const [size, setSize] = useState<ClothingSize>('Free Size');
  const [saveToCatalog, setSaveToCatalog] = useState(true);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const priceInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedSection(initialName.trim() ? 'others' : 'men');
      setSelectedArticleId('');
      setName(initialName);
      setSalePrice('');
      setQuantity(1);
      setCategory(initialName.trim() ? 'Accessories' : 'Men');
      setSize('Free Size');
      setSaveToCatalog(true);
      setImages([]);
      setImageUrlInput('');
      setIsUploadingImage(false);

      setTimeout(() => {
        if (initialName.trim()) {
          priceInputRef.current?.focus();
          priceInputRef.current?.select();
        }
      }, 50);
    }
  }, [isOpen, initialName]);

  if (!isOpen) return null;

  const activeSection = SECTIONS.find((s) => s.key === selectedSection) || SECTIONS[0];
  const activeArticle = activeSection.articles.find((a) => a.id === selectedArticleId);
  const sizeGroupKey = activeArticle?.sizeGroup || activeSection.defaultSizeGroup;
  const availableSizes = SIZE_GROUPS[sizeGroupKey];
  const priceChips = selectedSection === 'others' ? SERVICE_PRICE_CHIPS : GARMENT_PRICE_CHIPS;

  const parsedPrice = parseFloat(salePrice) || 0;
  const isValid = name.trim().length > 0 && parsedPrice > 0;

  const handleSelectSection = (sec: SectionConfig) => {
    setSelectedSection(sec.key);
    setSelectedArticleId('');
    setCategory(sec.category);
    const nextSizes = SIZE_GROUPS[sec.defaultSizeGroup];
    if (!nextSizes.includes(size)) {
      setSize(nextSizes[0]);
    }
  };

  const handleSelectArticle = (article: ArticlePreset) => {
    setSelectedArticleId(article.id);
    setCategory(activeSection.category);
    if (article.fullName) {
      setName(article.fullName);
    } else {
      setName('');
    }
    if (article.defaultPrice) {
      setSalePrice(String(article.defaultPrice));
    }
    const nextSizes = SIZE_GROUPS[article.sizeGroup || activeSection.defaultSizeGroup];
    if (!nextSizes.includes(size)) {
      setSize(nextSizes[0]);
    }
    setTimeout(() => {
      if (article.fullName) {
        priceInputRef.current?.focus();
        priceInputRef.current?.select();
      } else {
        nameInputRef.current?.focus();
      }
    }, 30);
  };

  const handleUploadImages = async (fileList: FileList | File[] | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsUploadingImage(true);
    try {
      const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
      const compressed = await Promise.all(files.map((f) => compressImageFileToDataUrl(f)));
      if (compressed.length > 0) {
        setImages((prev) => [...prev, ...compressed]);
      }
    } catch {
      // Ignore invalid image files
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setImageUrlInput('');
  };

  const handleSetPrimaryImage = (idx: number) => {
    if (idx === 0) return;
    setImages((prev) => {
      const target = prev[idx];
      if (!target) return prev;
      return [target, ...prev.filter((_, i) => i !== idx)];
    });
  };

  const handleRemoveImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (andAnother = false) => {
    if (!isValid) return;

    const pendingUrl = imageUrlInput.trim();
    const finalImages = pendingUrl && !images.includes(pendingUrl) ? [...images, pendingUrl] : images;

    onAddCustomItem({
      name: name.trim(),
      salePrice: parsedPrice,
      quantity: Math.max(1, quantity),
      category,
      size,
      saveToCatalog,
      imageUrl: finalImages[0] || undefined,
      images: finalImages.length > 0 ? finalImages : undefined,
    });

    if (andAnother) {
      setSelectedArticleId('');
      setName('');
      setSalePrice('');
      setQuantity(1);
      setImages([]);
      setImageUrlInput('');
    } else {
      onClose();
    }
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (name.trim()) {
        priceInputRef.current?.focus();
      }
    }
  };

  const handlePriceKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isValid) {
        handleSubmit(false);
      }
    }
  };

  const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-slate-200 animate-scale-in max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 px-4 py-3.5 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-md">
              <PlusCircle className="w-5 h-5 text-indigo-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base leading-tight">Add Custom Item</h3>
                <span className="text-[10px] font-mono bg-white/20 text-white font-bold px-1.5 py-0.5 rounded">
                  F7
                </span>
              </div>
              <p className="text-[11px] text-indigo-100/90 mt-0.5">
                Tap Section → Article → Size → Enter Price &amp; Press Enter
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto">
          {/* STEP 1: Section */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
              1. Select Section
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {SECTIONS.map((sec) => {
                const active = selectedSection === sec.key;
                const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                  <button
                    key={sec.key}
                    type="button"
                    onClick={() => handleSelectSection(sec)}
                    className={`px-2.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer text-center ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {sec.key === 'others' ? 'Others' : sec.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: Article Presets for Selected Section */}
          <div>
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
              2. Select {activeSection.key === 'others' ? 'Service / Item' : `${activeSection.label} Article`}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {activeSection.articles.map((article) => {
                const active = selectedArticleId === article.id;
                const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                  <button
                    key={article.id}
                    type="button"
                    onClick={() => handleSelectArticle(article)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-400 ring-1 ring-indigo-400 font-bold'
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                    }`}
                  >
                    {article.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 3: Size Buttons */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                3. Select Size
              </label>
              <span className="text-[11px] font-semibold text-indigo-600">
                Category: {category}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableSizes.map((sz) => {
                const active = size === sz;
                const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSize(sz)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 4: Item Name, Price & Qty */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
              {/* Item Name */}
              <div className="sm:col-span-5">
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Item Name <span className="text-rose-500">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={handleNameKeyDown}
                  placeholder="e.g. Men Cotton Shirt..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                />
              </div>

              {/* Sale Price */}
              <div className="sm:col-span-4">
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Sale Price (₹) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                    ₹
                  </span>
                  <input
                    ref={priceInputRef}
                    type="number"
                    min="1"
                    step="any"
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    onKeyDown={handlePriceKeyDown}
                    placeholder="0"
                    className="w-full pl-7 pr-3 py-2 text-base font-mono font-bold border border-slate-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Quantity */}
              <div className="sm:col-span-3">
                <label className="text-xs font-bold text-slate-800 block mb-1">
                  Qty
                </label>
                <div className="flex items-center border border-slate-300 rounded-xl bg-slate-50 overflow-hidden h-[42px]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-full flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-center font-mono font-bold text-sm bg-transparent focus:outline-hidden"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-9 h-full flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="text-[10px] text-right font-mono text-slate-500 mt-1">
                  Total: ₹{(parsedPrice * quantity).toFixed(2)}
                </div>
              </div>
            </div>

            {/* Quick Price Chips */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase mr-1">Quick ₹:</span>
              {priceChips.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setSalePrice(amt.toString());
                    priceInputRef.current?.focus();
                  }}
                  className={`px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg border transition-colors cursor-pointer ${
                    Number(salePrice) === amt
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                >
                  ₹{amt}
                </button>
              ))}
            </div>

            {/* Optional Photos */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Photos (Optional)</span>
                </label>
                {images.length > 0 && (
                  <span className="text-[10px] font-medium text-slate-400">
                    {images.length} added · Click photo to set primary
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingImage ? 'Adding...' : 'Upload Image(s)'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleUploadImages(e.target.files);
                      e.target.value = '';
                    }}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setIsCameraOpen(true)}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera</span>
                </button>
                <CameraPhotoModal
                  isOpen={isCameraOpen}
                  onClose={() => setIsCameraOpen(false)}
                  title="Capture Garment Photo"
                  onCapture={(file) => handleUploadImages([file])}
                />

                <div className="flex items-center gap-1 flex-1 min-w-[160px]">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    placeholder="Or paste image URL..."
                    className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  {imageUrlInput.trim() && (
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>

              {images.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {images.map((src, idx) => (
                    <div
                      key={`${idx}-${src.slice(-16)}`}
                      onClick={() => handleSetPrimaryImage(idx)}
                      title={idx === 0 ? 'Primary photo' : 'Click to set as primary'}
                      className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 cursor-pointer bg-slate-50 transition-all ${
                        idx === 0 ? 'border-indigo-500 shadow-sm' : 'border-slate-200 hover:border-indigo-300'
                      }`}
                    >
                      <img src={src} alt={`Item photo ${idx + 1}`} className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute bottom-0 inset-x-0 bg-indigo-600/90 text-white text-[8px] font-bold text-center py-0.5 uppercase tracking-wider">
                          Primary
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveImage(idx);
                        }}
                        className="absolute top-0.5 right-0.5 p-0.5 bg-slate-900/80 hover:bg-rose-600 text-white rounded-full cursor-pointer"
                        title="Remove photo"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Save to Inventory Checkbox */}
            <label className="flex items-center gap-2 cursor-pointer pt-1 text-xs">
              <input
                type="checkbox"
                checked={saveToCatalog}
                onChange={(e) => setSaveToCatalog(e.target.checked)}
                className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
              />
              <span className="text-slate-700 font-medium">
                Also save this item to Product Catalog for future barcodes / scans
              </span>
            </label>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/70 rounded-xl transition-colors cursor-pointer"
          >
            Cancel (Esc)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!isValid}
              onClick={() => handleSubmit(true)}
              className="px-3.5 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Add &amp; Another
            </button>
            <button
              type="button"
              disabled={!isValid}
              onClick={() => handleSubmit(false)}
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-xl transition-all shadow-md shadow-indigo-600/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>Add to Cart (Enter)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
