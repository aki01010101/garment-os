import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { compressImageFileToDataUrl } from '../../utils/imageCompress';
import { SearchableSelect } from '../common/SearchableSelect';
import { CameraPhotoModal } from '../common/CameraPhotoModal';
import {
  Product,
  ClothingCategory,
  ClothingSize,
  Season,
  CLOTHING_SIZE_GROUPS,
  SUBCATEGORIES_BY_CATEGORY,
} from '../../types';
import {
  Package,
  Search,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  ArrowUpDown,
  Tag,
  CheckCircle,
  Filter,
  Layers,
  Camera,
  FileSpreadsheet,
  PackageCheck,
  DollarSign,
  CheckSquare,
  Bell,
  Sliders,
  AlertOctagon,
  Grid,
  ClipboardCheck,
  Truck,
  Flame,
  TrendingUp,
  BookOpen,
  Upload,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { CameraBarcodeScannerModal } from '../common/CameraBarcodeScannerModal';
import { BulkUpdateModal } from './BulkUpdateModal';
import { BulkCsvImportModal } from './BulkCsvImportModal';
import { MatrixProductModal } from './MatrixProductModal';
import { StockAuditModal } from './StockAuditModal';
import { StockTransferModal } from './StockTransferModal';
import { DeadStockLiquidatorModal } from './DeadStockLiquidatorModal';
import { SmartRestockPredictorModal } from './SmartRestockPredictorModal';
import { WhatsAppLookbookModal } from '../crm/WhatsAppLookbookModal';
import { BulkProductUpdate, BulkCsvImportRow } from '../../types';

interface InventoryManagerProps {
  onNavigateToTags?: () => void;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({ onNavigateToTags }) => {
  const {
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    bulkDeleteProducts,
    adjustStock,
    bulkUpdateProducts,
    bulkImportProducts,
    globalLowStockThreshold,
    setGlobalLowStockThreshold,
    currentUser,
    addMatrixProducts,
    saveStockAudit,
    applyStockAuditReconciliation,
    hasModuleAction,
  } = useApp();

  const canAddInventory = hasModuleAction('inventory.catalog', 'add');
  const canEditInventory = hasModuleAction('inventory.catalog', 'edit');
  const canDeleteInventory = hasModuleAction('inventory.catalog', 'delete');
  const canStockAudit = hasModuleAction('inventory.stock_audit', 'view');
  const canMatrixGen = hasModuleAction('inventory.matrix', 'add');
  const canTransfers = hasModuleAction('inventory.transfers', 'view');
  const canDeadStock = hasModuleAction('inventory.dead_stock', 'view');
  const canCsvAndLookbook = hasModuleAction('inventory.csv_import', 'view');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [stockStatusFilter, setStockStatusFilter] = useState<'all' | 'low' | 'out'>('all');
  const [sizeFilter, setSizeFilter] = useState<string>('all');
  const [scannerTarget, setScannerTarget] = useState<'search' | 'form' | null>(null);

  // Variant Matrix, Stock Audit & Branch Transfers Modals
  const [isMatrixModalOpen, setIsMatrixModalOpen] = useState(false);
  const [isStockAuditOpen, setIsStockAuditOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isDeadStockModalOpen, setIsDeadStockModalOpen] = useState(false);
  const [isRestockPredictorOpen, setIsRestockPredictorOpen] = useState(false);
  const [isLookbookModalOpen, setIsLookbookModalOpen] = useState(false);

  // Bulk Selection States
  const [selectedProductIds, setSelectedProductIds] = useState<Set<string>>(new Set());
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkModalTab, setBulkModalTab] = useState<'stock' | 'price' | 'season'>('stock');
  const [isCsvModalOpen, setIsCsvModalOpen] = useState(false);
  const [bulkFeedbackMsg, setBulkFeedbackMsg] = useState<string | null>(null);

  // Edit / Add Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPhotoCameraOpen, setIsPhotoCameraOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCustomSizeInput, setIsCustomSizeInput] = useState(false);

  // Quick Stock Adjust Modal
  const [adjustingProduct, setAdjustingProduct] = useState<Product | null>(null);
  const [stockDelta, setStockDelta] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<string>('Stock Audit');

  // Form State
  const [formData, setFormData] = useState<Omit<Product, 'id'>>({
    sku: '',
    barcode: '',
    name: '',
    category: 'Men',
    subCategory: 'Shirts',
    size: 'M',
    color: 'Navy Blue',
    season: 'All-Season',
    costPrice: 500,
    sellingPrice: 1299,
    stock: 10,
    minStockAlert: 4,
    taxRate: 5,
    taxInclusive: true,
    purchaseSource: 'billed',
    description: '',
    imageUrl: '',
  });

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setIsCustomSizeInput(false);
    setFormData({
      sku: `VT-GAR-${Date.now().toString().slice(-4)}`,
      barcode: `890${Math.floor(100000000 + Math.random() * 900000000)}`,
      name: '',
      category: 'Men',
      subCategory: 'Shirts',
      size: 'M',
      color: 'Black',
      season: 'Summer',
      costPrice: 500,
      sellingPrice: 1299,
      stock: 15,
      minStockAlert: 4,
      taxRate: 5,
      taxInclusive: true,
      purchaseSource: 'billed',
      description: '',
      imageUrl: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    const isPreset = CLOTHING_SIZE_GROUPS.some((g) =>
      g.options.some((o) => o.value.toLowerCase() === (product.size || '').toLowerCase())
    );
    setIsCustomSizeInput(!isPreset && Boolean(product.size));
    setFormData({ ...product, taxInclusive: product.taxInclusive !== false });
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.sku.trim()) return;

    if (editingProduct) {
      updateProduct({ ...formData, id: editingProduct.id });
    } else {
      addProduct(formData);
    }
    setIsModalOpen(false);
  };

  const handleConfirmStockAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingProduct || stockDelta === 0) return;
    adjustStock(adjustingProduct.id, stockDelta, adjustReason);
    setAdjustingProduct(null);
    setStockDelta(0);
  };

  const handleInventoryScan = (code: string) => {
    if (scannerTarget === 'form') {
      setFormData((prev) => ({ ...prev, barcode: code }));
      setScannerTarget(null);
    } else {
      setSearchQuery(code);
      setScannerTarget(null);
    }
  };

  const sampleProductCodes = products.slice(0, 6).map((p) => ({
    label: `${p.name} (${p.size})`,
    code: p.barcode,
    type: 'EAN-13',
  }));

  // Bulk Selection Handlers
  const handleToggleSelectAll = () => {
    if (filteredProducts.length === 0) return;
    const allSelected = filteredProducts.every((p) => selectedProductIds.has(p.id));
    if (allSelected) {
      setSelectedProductIds((prev) => {
        const next = new Set(prev);
        filteredProducts.forEach((p) => next.delete(p.id));
        return next;
      });
    } else {
      setSelectedProductIds((prev) => {
        const next = new Set(prev);
        filteredProducts.forEach((p) => next.add(p.id));
        return next;
      });
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedProductIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleClearSelection = () => {
    setSelectedProductIds(new Set());
  };

  const selectedProductsList = useMemo(() => {
    return products.filter((p) => selectedProductIds.has(p.id));
  }, [products, selectedProductIds]);

  const handleOpenBulkModal = (tab: 'stock' | 'price' | 'season') => {
    setBulkModalTab(tab);
    setIsBulkModalOpen(true);
  };

  const handleApplyBulkUpdates = (updates: BulkProductUpdate[]) => {
    bulkUpdateProducts(updates);
    setBulkFeedbackMsg(`Successfully updated ${updates.length} garments!`);
    setTimeout(() => setBulkFeedbackMsg(null), 3000);
    setSelectedProductIds(new Set());
  };

  const handleBulkDelete = () => {
    if (selectedProductIds.size === 0) return;
    if (
      confirm(
        `Are you sure you want to permanently delete ${selectedProductIds.size} selected garments from catalog?`
      )
    ) {
      bulkDeleteProducts(Array.from(selectedProductIds));
      setSelectedProductIds(new Set());
      setBulkFeedbackMsg('Selected garments removed from catalog.');
      setTimeout(() => setBulkFeedbackMsg(null), 3000);
    }
  };

  const handleCsvImportCommit = (rows: BulkCsvImportRow[]) => {
    const result = bulkImportProducts(rows);
    const addedText = result.createdCount ? `, ${result.createdCount} new items added` : '';
    setBulkFeedbackMsg(`CSV Import: ${result.updatedCount} garments updated${addedText}!`);
    setTimeout(() => setBulkFeedbackMsg(null), 3500);
    return result;
  };

  // Distinct sorted clothing sizes currently available in catalog
  const uniqueSizesInCatalog = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.size) set.add(p.size);
    });
    return Array.from(set).sort((a, b) => {
      const numA = parseFloat(a);
      const numB = parseFloat(b);
      if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
      if (!isNaN(numA)) return -1;
      if (!isNaN(numB)) return 1;
      return a.localeCompare(b);
    });
  }, [products]);

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery) ||
      p.color.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.size && p.size.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;

    let matchStock = true;
    if (stockStatusFilter === 'low') {
      matchStock = p.stock > 0 && p.stock <= globalLowStockThreshold;
    } else if (stockStatusFilter === 'out') {
      matchStock = p.stock === 0;
    }

    const matchSize = sizeFilter === 'all' || (p.size && p.size.toLowerCase() === sizeFilter.toLowerCase());

    return matchSearch && matchCat && matchStock && matchSize;
  });

  // KPI calculations
  const totalUnits = products.reduce((acc, p) => acc + p.stock, 0);
  const totalCostValuation = products.reduce((acc, p) => acc + p.stock * p.costPrice, 0);
  const totalRetailValuation = products.reduce((acc, p) => acc + p.stock * p.sellingPrice, 0);
  const lowStockCount = products.filter(
    (p) => p.stock > 0 && p.stock <= globalLowStockThreshold
  ).length;
  const outOfStockCount = products.filter((p) => p.stock === 0).length;
  const totalAlertCount = lowStockCount + outOfStockCount;

  const overallMargin =
    totalRetailValuation > 0
      ? (((totalRetailValuation - totalCostValuation) / totalRetailValuation) * 100).toFixed(1)
      : '0.0';

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-indigo-600" />
            Clothing Catalog & Stock Management
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time stock auditing, barcode cataloging, sizing attributes, and inventory valuation.
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 md:flex-wrap md:overflow-visible [&>*]:shrink-0">
          {/* Global Low Stock Threshold Stepper */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50/80 border border-amber-300 rounded-lg text-xs font-semibold text-amber-950 shadow-xs">
            <Sliders className="w-3.5 h-3.5 text-amber-600" />
            <span className="text-[11px] font-bold">Alert Threshold:</span>
            <input
              type="number"
              min={1}
              max={999}
              value={globalLowStockThreshold}
              onChange={(e) => setGlobalLowStockThreshold(parseInt(e.target.value, 10) || 1)}
              className="w-12 text-center py-0.5 px-1 bg-white border border-amber-300 rounded font-bold font-mono text-amber-950 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs"
              title="Global low stock alert threshold for all apparel"
            />
            <span className="text-[11px] text-amber-700 font-mono">pcs</span>
          </div>

          {/* Stock Audit / Physical Count Button */}
          {canStockAudit && (
            <button
              onClick={() => setIsStockAuditOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Perform barcode-based physical inventory count and reconcile variance"
            >
              <ClipboardCheck className="w-3.5 h-3.5 text-purple-600" />
              <span>Stock Audit</span>
            </button>
          )}

          {/* Matrix Variant Generator */}
          {canMatrixGen && (
            <button
              onClick={() => setIsMatrixModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Batch generate size and color variant matrix with automated SKUs and barcodes"
            >
              <Grid className="w-3.5 h-3.5 text-indigo-600" />
              <span>Matrix Variants</span>
            </button>
          )}

          {/* Multi-Branch Stock Transfers (STO) */}
          {canTransfers && (
            <button
              onClick={() => setIsTransferModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Transfer stock between branches, dispatch consignments & track in-transit items"
            >
              <Truck className="w-3.5 h-3.5 text-teal-600" />
              <span>Branch Transfers (STO)</span>
            </button>
          )}

          {/* Dead Stock Liquidator & Bundler */}
          {canDeadStock && (
            <button
              onClick={() => setIsDeadStockModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Liquidate stagnant apparel styles by generating high-margin promotional bundles"
            >
              <Flame className="w-3.5 h-3.5 text-rose-600" />
              <span>Dead Stock Bundler</span>
            </button>
          )}

          {/* Smart Restock Predictor */}
          {canDeadStock && (
            <button
              onClick={() => setIsRestockPredictorOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
              title="AI run-rate reorder forecasting and automated supplier purchase orders"
            >
              <TrendingUp className="w-3.5 h-3.5 text-amber-600" />
              <span>Restock Predictor</span>
            </button>
          )}

          {/* WhatsApp Digital Lookbook */}
          {canCsvAndLookbook && (
            <button
              onClick={() => setIsLookbookModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-emerald-900 bg-emerald-100/70 hover:bg-emerald-200/80 border border-emerald-300 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              title="Curate new arrival catalog and broadcast via WhatsApp"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
              <span>WhatsApp Lookbook</span>
            </button>
          )}

          {canAddInventory && canCsvAndLookbook && (
            <button
              onClick={() => setIsCsvModalOpen(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Bulk CSV Import</span>
            </button>
          )}

          {onNavigateToTags && (
            <button
              onClick={onNavigateToTags}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Tag className="w-3.5 h-3.5 text-slate-500" />
              <span>Print Price Tags</span>
            </button>
          )}
          {canAddInventory && (
            <button
              onClick={handleOpenAdd}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Garment</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Total Apparel SKUs
          </span>
          <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 mt-1 truncate">{products.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Variants & sizes</div>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Units in Stock
          </span>
          <div className="text-lg sm:text-xl font-bold font-mono text-slate-900 mt-1 truncate">{totalUnits} pcs</div>
          <div className="text-[10px] text-slate-400 mt-0.5">On floor & backroom</div>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Stock Valuation (Cost)
          </span>
          <div className="text-lg sm:text-xl font-bold font-mono text-indigo-600 mt-1 truncate">
            ₹{totalCostValuation.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Wholesale outlay</div>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Retail Value
          </span>
          <div className="text-lg sm:text-xl font-bold font-mono text-emerald-600 mt-1 truncate">
            ₹{totalRetailValuation.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">{overallMargin}% gross margin</div>
        </div>

        <div className="bg-white p-3 sm:p-3.5 rounded-xl border border-slate-200 shadow-xs col-span-2 lg:col-span-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Low Stock Alerts
          </span>
          <div
            className={`text-lg sm:text-xl font-bold font-mono mt-1 truncate ${
              totalAlertCount > 0 ? 'text-amber-600' : 'text-slate-900'
            }`}
          >
            {totalAlertCount} items
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {outOfStockCount > 0 ? `${outOfStockCount} out of stock` : `Threshold ≤ ${globalLowStockThreshold}`}
          </div>
        </div>
      </div>


      {/* Feedback Toast */}
      {bulkFeedbackMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center justify-between gap-2 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{bulkFeedbackMsg}</span>
          </div>
          <button
            onClick={() => setBulkFeedbackMsg(null)}
            className="text-emerald-700 hover:text-emerald-950 text-[11px]"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Floating / Sticky Bulk Actions Bar */}
      {selectedProductIds.size > 0 && (
        <div className="bg-slate-900 text-white p-3 sm:p-3.5 rounded-xl shadow-xl border border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 font-bold text-xs text-white">
              <span className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center font-mono text-xs text-white">
                {selectedProductIds.size}
              </span>
              <span>items selected for bulk action</span>
            </div>
            <button
              type="button"
              onClick={handleClearSelection}
              className="text-slate-400 hover:text-white text-xs underline cursor-pointer"
            >
              Deselect all
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 md:flex-wrap md:overflow-visible [&>*]:shrink-0">
            <button
              type="button"
              onClick={() => handleOpenBulkModal('stock')}
              className="px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 hover:bg-indigo-50 hover:text-indigo-900 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <PackageCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Adjust Stock</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenBulkModal('price')}
              className="px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 hover:bg-emerald-50 hover:text-emerald-900 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Update Prices</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenBulkModal('season')}
              className="px-3 py-1.5 text-xs font-semibold bg-white text-slate-900 hover:bg-indigo-50 hover:text-indigo-900 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>Season Tag</span>
            </button>

            <button
              type="button"
              onClick={handleBulkDelete}
              className="px-3 py-1.5 text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        </div>
      )}

      {/* Visual Low Stock Alert Notification Banner */}
      {totalAlertCount > 0 && (
        <div className="bg-gradient-to-r from-amber-50 via-amber-50/70 to-orange-50 border border-amber-300 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs animate-in fade-in">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-xs text-amber-950 flex items-center gap-2">
                <span>Low Stock Alert Notification</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-900 border border-amber-300">
                  {totalAlertCount} garments affected
                </span>
              </div>
              <p className="text-[11px] text-amber-800 mt-0.5">
                {outOfStockCount > 0 && (
                  <span className="font-bold text-rose-700">{outOfStockCount} out of stock! </span>
                )}
                {lowStockCount > 0 && (
                  <span>
                    {lowStockCount} garments are at or below your store alert threshold of{' '}
                    <strong className="font-mono">{globalLowStockThreshold} pcs</strong>.
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStockStatusFilter(stockStatusFilter === 'low' ? 'all' : 'low')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 ${
                stockStatusFilter === 'low'
                  ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                  : 'bg-white text-amber-900 border-amber-300 hover:bg-amber-100/70'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              <span>
                {stockStatusFilter === 'low'
                  ? 'Clear Filter (Show All)'
                  : `Filter Low Stock (${lowStockCount})`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">

        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by apparel name, SKU, color, or barcode..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setScannerTarget('search')}
            title="Scan garment price tag to look up inventory"
            className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 rounded-lg flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Scan Tag</span>
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 md:flex-wrap md:overflow-visible [&>*]:shrink-0">
          {/* Category Tabs */}
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            {['All', 'Men', 'Women', 'Kids', 'Accessories'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  selectedCategory === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Stock Status Filter */}
          <SearchableSelect
            value={stockStatusFilter}
            onChange={(val) => setStockStatusFilter(val as any)}
            searchPlaceholder="Filter stock..."
            className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium min-w-[140px]"
            options={[
              { value: 'all', label: 'All Stock Levels' },
              { value: 'low', label: 'Low Stock (≤ Alert)' },
              { value: 'out', label: 'Out of Stock (0)' },
            ]}
          />

          {/* Size Filter */}
          <SearchableSelect
            value={sizeFilter}
            onChange={setSizeFilter}
            searchPlaceholder="Search size..."
            className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-700 font-medium font-mono min-w-[120px]"
            options={[
              { value: 'all', label: 'All Sizes' },
              ...uniqueSizesInCatalog.map((sz) => ({
                value: sz,
                label: `Size: ${sz}`,
                keywords: sz,
              })),
            ]}
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
            <tr>
              <th className="py-3 pl-4 pr-1 w-8">
                <input
                  type="checkbox"
                  checked={
                    filteredProducts.length > 0 &&
                    filteredProducts.every((p) => selectedProductIds.has(p.id))
                  }
                  onChange={handleToggleSelectAll}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                  title="Select all visible garments"
                />
              </th>
              <th className="py-3 px-3">Garment SKU & Name</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Size & Color</th>
              <th className="py-3 px-3 text-right">Cost (₹)</th>
              <th className="py-3 px-3 text-right">Price (₹)</th>
              <th className="py-3 px-3 text-right">Tax (%)</th>
              <th className="py-3 px-3 text-right">Stock</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredProducts.map((p) => {
              const isLow = p.stock > 0 && p.stock <= globalLowStockThreshold;
              const isOut = p.stock === 0;
              const isSelected = selectedProductIds.has(p.id);

              return (
                <tr
                  key={p.id}
                  className={`transition-colors ${
                    isOut
                      ? 'bg-rose-50/40 hover:bg-rose-50/60'
                      : isLow
                      ? 'bg-amber-50/40 hover:bg-amber-50/60'
                      : isSelected
                      ? 'bg-indigo-50/70'
                      : 'hover:bg-slate-50/70'
                  }`}
                >
                  <td className="py-3 pl-4 pr-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelectOne(p.id)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4"
                    />
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2.5">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-50"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-xs">{p.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5 mt-0.5">
                          <span className="font-semibold text-slate-700">{p.sku}</span>
                          <span>·</span>
                          <span className="text-[10px] text-slate-400">Barcode: {p.barcode}</span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-3">
                    <span className="font-medium text-slate-800">{p.category}</span>
                    <div className="text-[10px] text-slate-400">{p.subCategory}</div>
                  </td>

                  <td className="py-3 px-3">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold font-mono text-[11px] px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded">
                        {p.size}
                      </span>
                      <span className="text-slate-600">{p.color}</span>
                    </div>
                    <div className="text-[10px] text-slate-400">{p.season}</div>
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-slate-600">
                    ₹{p.costPrice.toFixed(2)}
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                    ₹{p.sellingPrice.toFixed(2)}
                  </td>

                  <td className="py-3 px-3 text-right font-mono text-slate-600">
                    <div>{p.taxRate}%</div>
                    <span className={`text-[9px] px-1 py-0.2 rounded font-semibold ${
                      p.taxInclusive === false
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}>
                      {p.taxInclusive === false ? '+GST' : 'Incl'}
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex flex-col items-end gap-1">
                      {isOut ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
                          <AlertOctagon className="w-3 h-3 text-rose-600" />
                          <span>Out of Stock</span>
                        </span>
                      ) : isLow ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-xs">
                          <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                          <span>Low: {p.stock} left</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {p.stock} in stock
                        </span>
                      )}
                      <div className="text-[10px] text-slate-400 font-mono">
                        Alert: ≤{globalLowStockThreshold} pcs
                      </div>
                    </div>
                  </td>


                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      {canEditInventory && (
                        <>
                          <button
                            onClick={() => {
                              setAdjustingProduct(p);
                              setStockDelta(0);
                            }}
                            title="Stock Audit / Adjustment"
                            className="p-1.5 text-slate-500 hover:text-indigo-600 rounded hover:bg-slate-100"
                          >
                            <ArrowUpDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(p)}
                            title="Edit Product"
                            className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      {canDeleteInventory && (
                        <button
                          onClick={() => {
                            if (confirm(`Delete garment variant "${p.name} (${p.size})"?`)) {
                              deleteProduct(p.id);
                            }
                          }}
                          title="Delete Product"
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-slate-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>

        {/* Mobile Product Cards (< md screens) */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredProducts.map((p) => {
            const isLow = p.stock > 0 && p.stock <= globalLowStockThreshold;
            const isOut = p.stock === 0;
            const isSelected = selectedProductIds.has(p.id);

            return (
              <div
                key={p.id}
                className={`p-3.5 space-y-2.5 transition-colors ${
                  isOut
                    ? 'bg-rose-50/30'
                    : isLow
                    ? 'bg-amber-50/30'
                    : isSelected
                    ? 'bg-indigo-50/50'
                    : ''
                }`}
              >
                {/* Top: Selection, Name, and Status */}
                <div className="flex items-start gap-2.5 justify-between">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelectOne(p.id)}
                      className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer w-4 h-4 mt-0.5"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 text-xs">{p.name}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        {p.sku} · Barcode: {p.barcode}
                      </div>
                    </div>
                  </div>

                  {/* Stock Pill */}
                  <div className="shrink-0">
                    {isOut ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-300">
                        <AlertOctagon className="w-3 h-3 text-rose-600" />
                        <span>Out of Stock</span>
                      </span>
                    ) : isLow ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-xs">
                        <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                        <span>Low: {p.stock} left</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {p.stock} in stock
                      </span>
                    )}
                  </div>
                </div>

                {/* Attributes & Category */}
                <div className="flex items-center gap-1.5 flex-wrap text-xs">
                  <span className="font-bold font-mono text-[10px] px-2 py-0.5 bg-slate-100 text-slate-800 rounded">
                    {p.size}
                  </span>
                  <span className="text-slate-600 font-medium text-[11px]">{p.color}</span>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-500 text-[11px]">{p.category} ({p.subCategory})</span>
                </div>

                {/* Price & Tax */}
                <div className="flex items-center justify-between text-xs bg-slate-50 p-2 rounded-lg border border-slate-100 font-mono">
                  <div>
                    <span className="text-slate-400 text-[10px]">Cost: </span>
                    <span className="text-slate-700">₹{p.costPrice.toFixed(0)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px]">Price: </span>
                    <span className="font-bold text-slate-900">₹{p.sellingPrice.toFixed(0)}</span>
                    <span className="text-[10px] text-slate-400 font-sans ml-1">
                      ({p.taxRate}% {p.taxInclusive === false ? '+GST' : 'inc'})
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-1.5 pt-1 border-t border-slate-100">
                  {canEditInventory && (
                    <>
                      <button
                        onClick={() => {
                          setAdjustingProduct(p);
                          setStockDelta(0);
                        }}
                        className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        <span>Adjust Stock</span>
                      </button>

                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="px-2.5 py-1.5 min-h-[36px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    </>
                  )}

                  {canDeleteInventory && (
                    <button
                      onClick={() => {
                        if (confirm(`Delete garment variant "${p.name} (${p.size})"?`)) {
                          deleteProduct(p.id);
                        }
                      }}
                      className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-5 border border-slate-200 space-y-4 my-6">
            <h3 className="text-sm font-bold text-slate-900">
              {editingProduct ? 'Edit Garment Variant' : 'Add New Apparel Item'}
            </h3>

            <form onSubmit={handleSaveProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Garment Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Slim-Fit Linen Casual Shirt"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono uppercase"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-semibold text-slate-700">Barcode *</label>
                    <button
                      type="button"
                      onClick={() => setScannerTarget('form')}
                      className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Camera className="w-3 h-3" />
                      <span>Scan with Camera</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as ClothingCategory })
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-slate-700">Size *</label>
                    <button
                      type="button"
                      onClick={() => setIsCustomSizeInput(!isCustomSizeInput)}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer"
                    >
                      {isCustomSizeInput ? '← Presets' : '+ Custom'}
                    </button>
                  </div>

                  {isCustomSizeInput ? (
                    <input
                      type="text"
                      required
                      value={formData.size}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      placeholder="e.g. 38, 32/34, Free Size"
                      className="w-full px-2.5 py-1.5 bg-slate-50 border border-indigo-400 rounded-lg font-mono font-bold text-xs"
                      autoFocus
                    />
                  ) : (
                    <select
                      value={formData.size}
                      onChange={(e) => {
                        if (e.target.value === '__custom__') {
                          setIsCustomSizeInput(true);
                        } else {
                          setFormData({ ...formData, size: e.target.value as ClothingSize });
                        }
                      }}
                      className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs font-semibold text-slate-800"
                    >
                      {CLOTHING_SIZE_GROUPS.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                          {group.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                      <optgroup label="Custom Sizing">
                        <option value="__custom__">+ Enter Custom Size...</option>
                      </optgroup>
                    </select>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Color</label>
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    placeholder="e.g. Navy Blue"
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Quick Numeric & Alpha Size Shortcuts */}
              <div className="p-2 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="font-bold text-slate-600 uppercase tracking-wider">
                    Quick Size Tap:
                  </span>
                  <span className="font-mono font-bold text-indigo-700">
                    Active: {formData.size || 'None'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[9px] font-bold text-slate-400 self-center mr-0.5">Waist:</span>
                  {['28', '30', '32', '34', '36', '38', '40', '42'].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setIsCustomSizeInput(false);
                        setFormData({ ...formData, size: sz });
                      }}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold transition-all cursor-pointer ${
                        formData.size === sz
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}

                  <span className="text-[9px] font-bold text-slate-400 self-center mx-0.5">Shirt:</span>
                  {['38', '39', '40', '42', '44'].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setIsCustomSizeInput(false);
                        setFormData({ ...formData, size: sz });
                      }}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold transition-all cursor-pointer ${
                        formData.size === sz
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}

                  <span className="text-[9px] font-bold text-slate-400 self-center mx-0.5">Alpha:</span>
                  {['S', 'M', 'L', 'XL', 'XXL', '3XL'].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setIsCustomSizeInput(false);
                        setFormData({ ...formData, size: sz });
                      }}
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold transition-all cursor-pointer ${
                        formData.size === sz
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-indigo-50 hover:border-indigo-300'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setIsCustomSizeInput(false);
                      setFormData({ ...formData, size: 'Free Size' });
                    }}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${
                      formData.size === 'Free Size'
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-indigo-50'
                    }`}
                  >
                    Free Size
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Sub-Category</label>
                  <SearchableSelect
                    value={formData.subCategory}
                    onChange={(val) => setFormData({ ...formData, subCategory: val })}
                    searchPlaceholder="Search or type sub-category..."
                    placeholder="Select sub-category..."
                    createNewLabel="Use custom sub-category"
                    onCreateNew={(q) => setFormData({ ...formData, subCategory: q })}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    options={Array.from(
                      new Set([
                        ...(SUBCATEGORIES_BY_CATEGORY[formData.category] || []),
                        ...(formData.subCategory ? [formData.subCategory] : []),
                      ])
                    ).map((sub) => ({
                      value: sub,
                      label: sub,
                      keywords: sub === 'Bermuda' ? 'bermuda bemuda shorts' : sub,
                    }))}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Season</label>
                  <select
                    value={formData.season}
                    onChange={(e) =>
                      setFormData({ ...formData, season: e.target.value as Season })
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Summer">Summer</option>
                    <option value="Winter">Winter</option>
                    <option value="Festive / Autumn">Festive / Autumn</option>
                    <option value="All-Season">All-Season</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Cost Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.costPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-right"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Selling Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.sellingPrice}
                    onChange={(e) =>
                      setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-right font-bold"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">GST Rate (%)</label>
                  <select
                    value={formData.taxRate}
                    onChange={(e) =>
                      setFormData({ ...formData, taxRate: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  >
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={0}>0%</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Price Tax Mode</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, taxInclusive: true })}
                    className={`py-2 px-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      formData.taxInclusive !== false
                        ? 'border-emerald-500 bg-emerald-50/50 text-emerald-950 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${formData.taxInclusive !== false ? 'bg-emerald-600' : 'bg-slate-300'}`} />
                    <div>
                      <div className="text-xs font-bold">GST Included in Price</div>
                      <div className="text-[10px] text-slate-500 font-normal">Customer pays selling price; tax extracted</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, taxInclusive: false })}
                    className={`py-2 px-3 rounded-lg border text-left flex items-start gap-2 cursor-pointer transition-colors ${
                      formData.taxInclusive === false
                        ? 'border-indigo-500 bg-indigo-50/50 text-indigo-950 font-semibold'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${formData.taxInclusive === false ? 'bg-indigo-600' : 'bg-slate-300'}`} />
                    <div>
                      <div className="text-xs font-bold">GST Added Separately</div>
                      <div className="text-[10px] text-slate-500 font-normal">Tax added on top of selling price at billing</div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Stock (Pcs)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.stock}
                    onChange={(e) =>
                      setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Low Stock Alert Level</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.minStockAlert}
                    onChange={(e) =>
                      setFormData({ ...formData, minStockAlert: parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block font-semibold text-slate-700">Article Photo (Shown on POS, Customer Screen & App)</label>
                <div className="flex items-center gap-3">
                  {formData.imageUrl ? (
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-50">
                      <img src={formData.imageUrl} alt="Article" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, imageUrl: '' })}
                        className="absolute top-0.5 right-0.5 p-0.5 bg-slate-900/80 text-white rounded-full cursor-pointer"
                        title="Remove photo"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              const dataUrl = await compressImageFileToDataUrl(f);
                              setFormData((prev) => ({ ...prev, imageUrl: dataUrl }));
                            } catch {}
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsPhotoCameraOpen(true)}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Camera</span>
                      </button>
                    </div>
                    <CameraPhotoModal
                      isOpen={isPhotoCameraOpen}
                      onClose={() => setIsPhotoCameraOpen(false)}
                      title="Capture Garment Photo"
                      onCapture={async (file) => {
                        try {
                          const dataUrl = await compressImageFileToDataUrl(file);
                          setFormData((prev) => ({ ...prev, imageUrl: dataUrl }));
                        } catch {}
                      }}
                    />
                    <input
                      type="text"
                      value={formData.imageUrl || ''}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      placeholder="Or paste image URL..."
                      className="w-full px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px]"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Stock Audit / Adjustment Modal */}
      {adjustingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 border border-slate-200 space-y-4">
            <h3 className="text-sm font-bold text-slate-900">
              Audit Stock: {adjustingProduct.name} ({adjustingProduct.size})
            </h3>
            <div className="text-xs text-slate-500">
              Current recorded stock: <strong className="font-mono text-slate-800">{adjustingProduct.stock} pcs</strong>
            </div>

            <form onSubmit={handleConfirmStockAdjust} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Stock Adjustment (+ / - pcs)
                </label>
                <input
                  type="number"
                  required
                  value={stockDelta}
                  onChange={(e) => setStockDelta(parseInt(e.target.value) || 0)}
                  placeholder="e.g. +5 or -2"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg font-mono font-bold text-sm"
                />
                <span className="text-[10px] text-slate-400">
                  New Resulting Stock: {Math.max(0, adjustingProduct.stock + stockDelta)} pcs
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reason / Note</label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="Stock Audit">Physical Stock Audit</option>
                  <option value="Damaged / Stained Piece">Damaged / Stained Piece</option>
                  <option value="Returned to Manufacturer">Returned to Manufacturer</option>
                  <option value="Sample Taken">Display / Floor Sample</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setAdjustingProduct(null)}
                  className="px-3 py-1.5 font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={stockDelta === 0}
                  className="px-4 py-1.5 font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 rounded-lg"
                >
                  Apply Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Update Modal for Selected Items */}
      <BulkUpdateModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        selectedProducts={selectedProductsList}
        initialTab={bulkModalTab}
        onApply={handleApplyBulkUpdates}
      />

      {/* Bulk CSV / Spreadsheet Import Modal */}
      <BulkCsvImportModal
        isOpen={isCsvModalOpen}
        onClose={() => setIsCsvModalOpen(false)}
        products={products}
        onImport={handleCsvImportCommit}
      />

      {/* Camera Barcode Scanner Modal */}
      <CameraBarcodeScannerModal
        isOpen={scannerTarget !== null}
        onClose={() => setScannerTarget(null)}
        onScan={handleInventoryScan}
        title={scannerTarget === 'form' ? 'Scan Apparel Barcode for Product Form' : 'Inventory Barcode Stock Lookup'}
        subtitle={
          scannerTarget === 'form'
            ? 'Point camera at garment manufacturer tag or price tag to fill barcode'
            : 'Point camera at any clothing tag to instantly filter stock'
        }
        allowContinuous={false}
        defaultContinuous={false}
        sampleCodes={sampleProductCodes}
      />

      {/* Variant Size x Color Matrix Batch Generator Modal */}
      <MatrixProductModal
        isOpen={isMatrixModalOpen}
        onClose={() => setIsMatrixModalOpen(false)}
        onGenerate={(matrix) => {
          const generated = addMatrixProducts(matrix);
          setBulkFeedbackMsg(`Generated ${generated.length} variant SKUs across sizes & colors!`);
          setTimeout(() => setBulkFeedbackMsg(null), 3500);
          return generated;
        }}
        onNavigateToTags={onNavigateToTags}
      />

      {/* Physical Stock Take Barcode Audit Modal */}
      <StockAuditModal
        isOpen={isStockAuditOpen}
        onClose={() => setIsStockAuditOpen(false)}
        products={products}
        currentUserName={currentUser?.fullName || 'Store Manager'}
        onSaveAudit={(audit) => {
          saveStockAudit(audit);
          setBulkFeedbackMsg(`Stock Audit "${audit.auditNumber}" saved successfully.`);
          setTimeout(() => setBulkFeedbackMsg(null), 3500);
        }}
        onApplyReconciliation={(auditId) => {
          const result = applyStockAuditReconciliation(auditId);
          setBulkFeedbackMsg(result.message);
          setTimeout(() => setBulkFeedbackMsg(null), 4000);
          return result;
        }}
      />

      {/* Multi-Branch Stock Transfer (STO) Modal */}
      <StockTransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
        products={products}
        currentUserName={currentUser?.fullName || 'Store Manager'}
      />

      {/* Dead Stock Liquidator & Smart Combo Suggester Modal */}
      <DeadStockLiquidatorModal
        isOpen={isDeadStockModalOpen}
        onClose={() => setIsDeadStockModalOpen(false)}
        onNavigateToTags={onNavigateToTags}
      />

      {/* Smart Restock Prediction Engine Modal */}
      <SmartRestockPredictorModal
        isOpen={isRestockPredictorOpen}
        onClose={() => setIsRestockPredictorOpen(false)}
      />

      {/* WhatsApp Lookbook / Digital Showcase Modal */}
      <WhatsAppLookbookModal
        isOpen={isLookbookModalOpen}
        onClose={() => setIsLookbookModalOpen(false)}
      />
    </div>
  );
};
