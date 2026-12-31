import React, { useState, useMemo } from 'react';
import { ClothingCategory, ClothingSize, Season, MatrixBatchProductInput, Product, SUBCATEGORIES_BY_CATEGORY } from '../../types';
import { SearchableSelect } from '../common/SearchableSelect';
import { compressImageFileToDataUrl } from '../../utils/imageCompress';
import { CameraPhotoModal } from '../common/CameraPhotoModal';
import {
  Grid,
  X,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  ArrowRight,
  Check,
  CheckCircle2,
  Tag,
  DollarSign,
  Package,
  Upload,
  Camera,
  Image as ImageIcon,
} from 'lucide-react';

interface MatrixProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (input: MatrixBatchProductInput) => Product[];
  onNavigateToTags?: () => void;
}

const PRESET_SIZE_GROUPS: { label: string; sizes: string[] }[] = [
  { label: 'Standard Adult (S - 3XL)', sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'] },
  { label: 'Adult Plus (3XL - 6XL)', sizes: ['3XL', '4XL', '5XL', '6XL'] },
  { label: 'Waist / Trouser (28 - 40)', sizes: ['28', '30', '32', '34', '36', '38', '40'] },
  { label: 'Waist Plus (42 - 50)', sizes: ['42', '44', '46', '48', '50'] },
  { label: 'Shirt / Collar (38 - 44)', sizes: ['38', '39', '40', '42', '44'] },
  { label: 'Kids Numeric (16 - 32)', sizes: ['16', '18', '20', '22', '24', '26', '28', '30', '32'] },
  { label: 'Kids Age Groups', sizes: ['0-3M', '3-6M', '6-12M', '1-2Y', '2-3Y', '3-4Y', '4-5Y', '6-7Y', '8-9Y', '10-11Y'] },
  { label: 'Footwear (UK 6 - 11)', sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'] },
  { label: 'One Size', sizes: ['Free Size'] },
];

const PRESET_SALE_PRICES = [
  499, 599, 699, 799, 899, 999, 1199, 1299, 1499, 1799, 1999, 2499, 2999,
];

export const MatrixProductModal: React.FC<MatrixProductModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  onNavigateToTags,
}) => {
  const [styleName, setStyleName] = useState('');
  const [skuPrefix, setSkuPrefix] = useState('');
  const [category, setCategory] = useState<ClothingCategory>('Men');
  const [subCategory, setSubCategory] = useState('Shirts');
  const [isCustomSubCategory, setIsCustomSubCategory] = useState(false);
  const [season, setSeason] = useState<Season>('All-Season');
  const [costPrice, setCostPrice] = useState('');
  const [defaultColor, setDefaultColor] = useState('Standard');
  const [taxRate, setTaxRate] = useState<number>(5);
  const [taxInclusive, setTaxInclusive] = useState<boolean>(true);
  const [purchaseSource, setPurchaseSource] = useState<'billed' | 'cash' | 'mixed'>('billed');
  const [minStockAlert, setMinStockAlert] = useState('4');
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Selected Variants (Sale Prices x Sizes)
  const [selectedPrices, setSelectedPrices] = useState<number[]>([799, 999, 1299]);
  const [customPriceInput, setCustomPriceInput] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['M', 'L', 'XL', 'XXL']);
  const [customSizeInput, setCustomSizeInput] = useState('');

  // 2D Grid: key is `${price}__${size}`, value is quantity
  const [grid, setGrid] = useState<Record<string, number>>({});
  const [quickFillQty, setQuickFillQty] = useState('10');
  const [generatedProducts, setGeneratedProducts] = useState<Product[] | null>(null);

  // Auto-generate SKU prefix when style name changes
  const handleStyleNameChange = (val: string) => {
    setStyleName(val);
    if (!skuPrefix || skuPrefix.startsWith('VT-')) {
      const initials = val
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 4)
        .toUpperCase();
      if (initials) {
        setSkuPrefix(`VT-${initials}`);
      }
    }
  };

  const togglePrice = (price: number) => {
    setSelectedPrices((prev) =>
      prev.includes(price) ? prev.filter((p) => p !== price) : [...prev, price].sort((a, b) => a - b)
    );
  };

  const addCustomPrice = () => {
    const num = Math.round(parseFloat(customPriceInput));
    if (!isNaN(num) && num > 0 && !selectedPrices.includes(num)) {
      setSelectedPrices((prev) => [...prev, num].sort((a, b) => a - b));
      setCustomPriceInput('');
    }
  };

  const applySizePreset = (sizes: string[]) => {
    setSelectedSizes(sizes);
  };

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const addCustomSize = () => {
    const trimmed = customSizeInput.trim().toUpperCase();
    if (trimmed && !selectedSizes.includes(trimmed)) {
      setSelectedSizes((prev) => [...prev, trimmed]);
      setCustomSizeInput('');
    }
  };

  const handleCellChange = (price: number, size: string, qty: number) => {
    const key = `${price}__${size}`;
    setGrid((prev) => ({
      ...prev,
      [key]: Math.max(0, qty),
    }));
  };

  const handleQuickFillAll = () => {
    const qty = parseInt(quickFillQty) || 0;
    const newGrid: Record<string, number> = {};
    selectedPrices.forEach((price) => {
      selectedSizes.forEach((size) => {
        newGrid[`${price}__${size}`] = qty;
      });
    });
    setGrid(newGrid);
  };

  const handleQuickFillPriceRow = (price: number, qty: number) => {
    setGrid((prev) => {
      const copy = { ...prev };
      selectedSizes.forEach((size) => {
        copy[`${price}__${size}`] = qty;
      });
      return copy;
    });
  };

  // Matrix Stats Computations
  const stats = useMemo(() => {
    const totalVariants = selectedPrices.length * selectedSizes.length;
    let totalPieces = 0;
    let totalRetailValue = 0;
    selectedPrices.forEach((price) => {
      selectedSizes.forEach((size) => {
        const qty = grid[`${price}__${size}`] ?? 0;
        totalPieces += qty;
        totalRetailValue += qty * price;
      });
    });

    const unitCost = parseFloat(costPrice) || 0;
    const totalCostValue = totalPieces * unitCost;

    return {
      totalVariants,
      totalPieces,
      totalCostValue,
      totalRetailValue,
    };
  }, [selectedPrices, selectedSizes, grid, costPrice]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!styleName.trim() || !skuPrefix.trim()) return;
    if (selectedPrices.length === 0 || selectedSizes.length === 0) return;

    const pendingUrl = imageUrlInput.trim();
    const finalImages = pendingUrl && !images.includes(pendingUrl) ? [...images, pendingUrl] : images;

    const input: MatrixBatchProductInput = {
      styleName: styleName.trim(),
      skuPrefix: skuPrefix.trim().toUpperCase(),
      category,
      subCategory: subCategory.trim(),
      season,
      costPrice: parseFloat(costPrice) || 0,
      sellingPrice: selectedPrices[0] || 0,
      taxRate,
      taxInclusive,
      purchaseSource,
      minStockAlert: parseInt(minStockAlert) || 4,
      imageUrl: finalImages[0] || undefined,
      images: finalImages.length > 0 ? finalImages : undefined,
      color: defaultColor.trim() || 'Standard',
      salePrices: selectedPrices,
      colors: [defaultColor.trim() || 'Standard'],
      sizes: selectedSizes,
      grid,
    };

    const created = onGenerate(input);
    setGeneratedProducts(created);
  };

  if (!isOpen) return null;

  const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-6 max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-indigo-600 rounded-lg text-white">
              <Grid className="w-5 h-5" />
            </span>
            <div>
              <h3 className="font-bold text-sm tracking-tight">Apparel Size × Sale Price Matrix Generator</h3>
              <p className="text-[11px] text-slate-400">
                Batch generate SKU & barcode variants across multiple sale prices and sizes in seconds
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        {generatedProducts ? (
          /* Success Screen */
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1">
              <h4 className="text-lg font-bold text-slate-900">
                Successfully Generated {generatedProducts.length} Garment SKUs!
              </h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                All color and size combinations have been cataloged with unique barcodes, initial inventory stock, and pricing.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl max-w-lg mx-auto text-left text-xs font-mono space-y-1">
              <div className="flex justify-between text-slate-600">
                <span>Master Style:</span>
                <strong className="text-slate-900">{styleName}</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Pieces Added:</span>
                <strong className="text-indigo-700">{stats.totalPieces} Units</strong>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Sale Prices &amp; Sizes:</span>
                <span>{selectedPrices.length} Sale Prices × {selectedSizes.length} Sizes</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Retail Valuation:</span>
                <strong className="text-emerald-700">₹{stats.totalRetailValue.toLocaleString('en-IN')}</strong>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              {onNavigateToTags && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToTags();
                  }}
                  className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Tag className="w-4 h-4" />
                  <span>Print Barcode Price Tags (58mm) →</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Close & View Inventory
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* 1. Master Style Metadata */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <Package className="w-4 h-4 text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  1. Master Style Information
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Garment / Style Master Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pure Linen Mandarin Collar Shirt"
                    value={styleName}
                    onChange={(e) => handleStyleNameChange(e.target.value)}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Base SKU Prefix *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. VT-PLN-SHR"
                    value={skuPrefix}
                    onChange={(e) => setSkuPrefix(e.target.value.toUpperCase())}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-xs uppercase font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Category</label>
                  <SearchableSelect
                    value={category}
                    onChange={(val) => {
                      const nextCat = val as ClothingCategory;
                      setCategory(nextCat);
                      const list = SUBCATEGORIES_BY_CATEGORY[nextCat] || [];
                      if (!list.includes(subCategory)) {
                        setSubCategory(list[0] || '');
                      }
                    }}
                    searchPlaceholder="Search category..."
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                    options={[
                      { value: 'Men', label: 'Men' },
                      { value: 'Women', label: 'Women' },
                      { value: 'Kids', label: 'Kids' },
                      { value: 'Accessories', label: 'Accessories' },
                    ]}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-slate-700">Sub-Category</label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomSubCategory((prev) => !prev);
                        if (!isCustomSubCategory) setSubCategory('');
                      }}
                      className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                    >
                      {isCustomSubCategory ? 'Choose from List' : '+ Type New'}
                    </button>
                  </div>
                  {isCustomSubCategory ? (
                    <input
                      type="text"
                      autoFocus
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      placeholder={`Type new ${category} sub-category...`}
                      className="w-full px-2.5 py-1.5 bg-white border border-indigo-400 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  ) : (
                    <SearchableSelect
                      value={subCategory}
                      onChange={setSubCategory}
                      placeholder="Select sub-category..."
                      searchPlaceholder={`Search ${category} sub-categories...`}
                      createNewLabel="+ Add New Sub-Category"
                      onCreateNew={(typed) => {
                        if (typed.trim()) {
                          setSubCategory(typed.trim());
                        } else {
                          setSubCategory('');
                          setIsCustomSubCategory(true);
                        }
                      }}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                      options={Array.from(
                        new Set([
                          ...(SUBCATEGORIES_BY_CATEGORY[category] || []),
                          ...(subCategory ? [subCategory] : []),
                        ])
                      ).map((sub) => ({ value: sub, label: sub }))}
                    />
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Season</label>
                  <SearchableSelect
                    value={season}
                    onChange={(val) => setSeason(val as Season)}
                    searchPlaceholder="Search season..."
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800"
                    options={[
                      { value: 'Summer', label: 'Summer' },
                      { value: 'Winter', label: 'Winter' },
                      { value: 'Festive / Autumn', label: 'Festive / Autumn' },
                      { value: 'All-Season', label: 'All-Season' },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Stock Alert</label>
                  <input
                    type="number"
                    min="1"
                    value={minStockAlert}
                    onChange={(e) => setMinStockAlert(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                  />
                </div>
              </div>

              {/* Financials */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Cost Price (Optional ₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    placeholder="Optional (0)"
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono font-semibold text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Color (Optional)
                  </label>
                  <input
                    type="text"
                    value={defaultColor}
                    onChange={(e) => setDefaultColor(e.target.value)}
                    placeholder="Standard"
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-medium text-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">GST Tax Rate</label>
                  <select
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-xs"
                  >
                    <option value={5}>5% (Garments ≤ ₹2,500)</option>
                    <option value={18}>18% (Garments &gt; ₹2,500 &amp; Accessories)</option>
                    <option value={12}>12% (Legacy / Other)</option>
                    <option value={0}>0% (Exempt)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Rate Tax Mode</label>
                  <select
                    value={taxInclusive ? 'inclusive' : 'exclusive'}
                    onChange={(e) => setTaxInclusive(e.target.value === 'inclusive')}
                    className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold"
                  >
                    <option value="inclusive">GST Included in Price</option>
                    <option value="exclusive">GST Added Separately</option>
                  </select>
                </div>
              </div>

              {/* Optional Style Photos */}
              <div className="pt-2 border-t border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-slate-700 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Style Photos (Optional — applied to generated variants)</span>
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
                    title="Capture Style Photo"
                    onCapture={(file) => handleUploadImages([file])}
                  />

                  <div className="flex items-center gap-1 flex-1 min-w-[180px]">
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
                      className="flex-1 px-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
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
                        title={idx === 0 ? 'Primary photo (applied to all variants)' : 'Click to set as primary'}
                        className={`relative w-14 h-14 rounded-xl overflow-hidden border-2 cursor-pointer bg-white transition-all ${
                          idx === 0 ? 'border-indigo-500 shadow-sm' : 'border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <img src={src} alt={`Style photo ${idx + 1}`} className="w-full h-full object-cover" />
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
            </div>

            {/* 2. Sale Price Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  2. Select Sale Prices ({selectedPrices.length} chosen)
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    placeholder="Custom ₹..."
                    value={customPriceInput}
                    onChange={(e) => setCustomPriceInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomPrice();
                      }
                    }}
                    className="px-2 py-1 text-xs border border-slate-300 rounded-md w-28 font-mono"
                  />
                  <button
                    type="button"
                    onClick={addCustomPrice}
                    className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    + Add ₹
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Array.from(new Set([...PRESET_SALE_PRICES, ...selectedPrices]))
                  .sort((a, b) => a - b)
                  .map((price) => {
                    const isSelected = selectedPrices.includes(price);
                    const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                      <button
                        key={price}
                        type="button"
                        onClick={() => togglePrice(price)}
                        className={`px-2.5 py-1 rounded-full text-xs font-mono font-semibold border transition-colors cursor-pointer flex items-center gap-1.5 ${isSelected
                            ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                      >
                        {isSelected && <Check className="w-3 h-3" />}
                        <span>₹{price}</span>
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* 3. Size Selection */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  3. Select Sizes ({selectedSizes.length} chosen)
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    placeholder="Custom size..."
                    value={customSizeInput}
                    onChange={(e) => setCustomSizeInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomSize();
                      }
                    }}
                    className="px-2 py-1 text-xs border border-slate-300 rounded-md w-28 uppercase"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    className="px-2 py-1 text-xs font-semibold bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Preset Size Presets */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span className="text-[10px] font-bold uppercase">Presets:</span>
                {PRESET_SIZE_GROUPS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applySizePreset(preset.sizes)}
                    className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-[11px] font-medium text-slate-700 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedSizes.map((size) => (
                  <span
                    key={size}
                    className="px-2.5 py-1 bg-indigo-50 text-indigo-900 border border-indigo-200 rounded-md text-xs font-bold font-mono flex items-center gap-1.5"
                  >
                    <span>{size}</span>
                    <button
                      type="button"
                      onClick={() => toggleSize(size)}
                      className="text-indigo-400 hover:text-indigo-900 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* 4. Interactive 2D Matrix Grid */}
            {selectedPrices.length > 0 && selectedSizes.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                      4. Stock Quantity Matrix ({selectedPrices.length} Sale Prices × {selectedSizes.length} Sizes = {stats.totalVariants} SKUs)
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Enter quantity per sale price &amp; size variant or use Quick Fill to pre-populate quantities.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 font-medium">Quick Fill:</span>
                    <input
                      type="number"
                      min="0"
                      value={quickFillQty}
                      onChange={(e) => setQuickFillQty(e.target.value)}
                      className="w-16 px-2 py-1 text-xs border border-slate-300 rounded font-mono text-center"
                    />
                    <button
                      type="button"
                      onClick={handleQuickFillAll}
                      className="px-2.5 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded cursor-pointer"
                    >
                      Fill All Cells
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-xl shadow-2xs">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 uppercase text-[10px] font-bold">
                      <tr>
                        <th className="py-2.5 px-3 w-36">Sale Price (₹)</th>
                        {selectedSizes.map((size) => (
                          <th key={size} className="py-2.5 px-2 text-center font-mono">
                            {size}
                          </th>
                        ))}
                        <th className="py-2.5 px-3 text-right">Row Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-sans">
                      {selectedPrices.map((price) => {
                        let priceRowTotal = 0;
                        selectedSizes.forEach((size) => {
                          priceRowTotal += grid[`${price}__${size}`] ?? 0;
                        });

                        const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                          <tr key={price} className="hover:bg-slate-50/50">
                            <td className="py-2 px-3">
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-slate-900">₹{price}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleQuickFillPriceRow(price, parseInt(quickFillQty) || 0)
                                  }
                                  className="text-[10px] text-indigo-600 hover:underline cursor-pointer"
                                  title={`Fill entire ₹${price} row with ${quickFillQty}`}
                                >
                                  Fill Row
                                </button>
                              </div>
                            </td>
                            {selectedSizes.map((size) => {
                              const key = `${price}__${size}`;
                              const val = grid[key] !== undefined ? grid[key] : '';
                              const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                                <td key={size} className="py-2 px-1 text-center">
                                  <input
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={val}
                                    onChange={(e) =>
                                      handleCellChange(
                                        price,
                                        size,
                                        parseInt(e.target.value) || 0
                                      )
                                    }
                                    className="w-16 px-1.5 py-1 text-center font-mono text-xs border border-slate-300 rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                                  />
                                </td>
                              );
                            })}
                            <td className="py-2 px-3 text-right font-mono font-bold text-slate-800">
                              {priceRowTotal}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot className="bg-slate-50 font-bold border-t border-slate-200 text-xs">
                      <tr>
                        <td className="py-2.5 px-3 text-slate-700">Column Totals:</td>
                        {selectedSizes.map((size) => {
                          let colTotal = 0;
                          selectedPrices.forEach((price) => {
                            colTotal += grid[`${price}__${size}`] ?? 0;
                          });
                          const [isCameraOpen, setIsCameraOpen] = useState(false);

  return (
                            <td key={size} className="py-2.5 px-1 text-center font-mono text-slate-900">
                              {colTotal}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-right font-mono font-extrabold text-indigo-700">
                          {stats.totalPieces} Pcs
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            )}

            {/* Footer Summary Strip & Actions */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">New SKUs:</span>
                  <strong className="text-slate-900 text-sm font-mono">{stats.totalVariants}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Total Units:</span>
                  <strong className="text-indigo-700 text-sm font-mono">{stats.totalPieces}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Cost Value:</span>
                  <strong className="text-slate-900 text-sm font-mono">
                    ₹{stats.totalCostValue.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Retail Value:</span>
                  <strong className="text-emerald-700 text-sm font-mono">
                    ₹{stats.totalRetailValue.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!styleName.trim() || stats.totalVariants === 0}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Generate & Save {stats.totalVariants} Variants</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

