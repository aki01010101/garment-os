import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { BarcodeSvg } from '../common/BarcodeSvg';
import { SearchableSelect } from '../common/SearchableSelect';
import { printPriceTagsHtml, PriceTagFormat } from '../../utils/printReceipt';
import { CodePrintType } from '../../types';
import {
  formatPriceTagsToEscPos,
  printViaWebUsb,
  printViaWebBluetooth,
  printViaWebSerial,
  detectLocalPrinters,
  PriceTagItem,
} from '../../utils/escpos';
import {
  Tag,
  Printer,
  Plus,
  Minus,
  Search,
  Check,
  Layers,
  Sliders,
  QrCode,
  Phone,
  RotateCcw,
  Bluetooth,
  Usb,
  Cable,
  Loader2,
  CheckCircle,
  AlertCircle,
  X,
} from 'lucide-react';

export const PriceTagGenerator: React.FC = () => {
  const { products, activeCompany, codePrintType, setCodePrintType, hasModuleAction } = useApp();
  const canExportTags = hasModuleAction('tags', 'export');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  // Map of productId -> quantity of tags to print
  const [tagQuantities, setTagQuantities] = useState<Record<string, number>>({
    prod_1: 4,
    prod_8: 2,
  });

  // Default brand name: Fantasy, and contact number: +919416109928
  const [brandTitle, setBrandTitle] = useState('Fantasy');
  const [contactNumber, setContactNumber] = useState('+919416109928');
  const [tagCodeType, setTagCodeType] = useState<CodePrintType>('qr');
  const [layoutMode, setLayoutMode] = useState<'roll' | 'sheet'>('roll');
  const [saleOfferPercentage, setSaleOfferPercentage] = useState<number>(0);

  // Tag & Sticker Dimensions (Defaults to 50x25mm roll)
  const [rollSize, setRollSize] = useState<PriceTagFormat>(() => {
    return (localStorage.getItem('tag_roll_size') as PriceTagFormat) || '50x25';
  });

  // Print Orientation (Defaults to Portrait to prevent Chrome from auto-switching to Landscape)
  const [printOrientation, setPrintOrientation] = useState<'portrait' | 'landscape'>(() => {
    return (localStorage.getItem('tag_print_orientation') as any) || 'portrait';
  });

  // Printing mode & hardware detection state
  const [printMethod, setPrintMethod] = useState<'usb' | 'bluetooth' | 'serial' | 'browser'>(() => {
    return (localStorage.getItem('tag_print_method') as any) || 'usb';
  });
  const [printStatus, setPrintStatus] = useState<string | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [detectedHardware, setDetectedHardware] = useState<{ printers: any[]; ports: any[] }>({
    printers: [],
    ports: [],
  });

  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    detectLocalPrinters().then((hw) => {
      setDetectedHardware(hw);
    });
  }, []);

  const setAndSavePrintMethod = (method: 'usb' | 'bluetooth' | 'serial' | 'browser') => {
    setPrintMethod(method);
    localStorage.setItem('tag_print_method', method);
  };

  const setAndSaveRollSize = (size: PriceTagFormat) => {
    setRollSize(size);
    localStorage.setItem('tag_roll_size', size);
    if (size.startsWith('a4-') || size === 'hang-tag') {
      setAndSavePrintMethod('browser');
    }
  };

  const setAndSaveOrientation = (orient: 'portrait' | 'landscape') => {
    setPrintOrientation(orient);
    localStorage.setItem('tag_print_orientation', orient);
  };

  const filteredProducts = products.filter((p) => {
    const matchQuery =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery);
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchQuery && matchCat;
  });

  const handleQtyChange = (productId: string, delta: number) => {
    setTagQuantities((prev) => {
      const current = prev[productId] || 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[productId];
        return copy;
      }
      return { ...prev, [productId]: next };
    });
  };

  const handleSetAllFiltered = (count: number) => {
    setTagQuantities((prev) => {
      const next = { ...prev };
      filteredProducts.forEach((p) => {
        if (count === 0) {
          delete next[p.id];
        } else {
          next[p.id] = count;
        }
      });
      return next;
    });
  };

  // Compile list of tags to print
  const tagsToPrint: { product: (typeof products)[0]; index: number }[] = [];
  Object.entries(tagQuantities).forEach(([prodId, qty]) => {
    const product = products.find((p) => p.id === prodId);
    if (product && qty > 0) {
      for (let i = 0; i < qty; i++) {
        tagsToPrint.push({ product, index: i });
      }
    }
  });

  const handlePrintTags = async () => {
    if (tagsToPrint.length === 0) return;

    if (printMethod === 'browser') {
      if (printRef.current) {
        printPriceTagsHtml(printRef.current.innerHTML, {
          rollSize,
          orientation: printOrientation,
        });
      } else {
        window.focus();
        window.print();
      }
      return;
    }

    setIsPrinting(true);
    setPrintStatus(
      printMethod === 'usb'
        ? 'Connecting to USB Thermal Printer (203 DPI Dark)...'
        : printMethod === 'bluetooth'
        ? 'Connecting to Bluetooth Printer (BLE)...'
        : printMethod === 'serial'
        ? 'Connecting to Bluetooth Serial Port (SPP)...'
        : 'Preparing System Print...'
    );

    try {
      const tagItems: PriceTagItem[] = tagsToPrint.map(({ product }) => ({
        product,
        brandTitle,
        contactNumber: '',
        codeType: tagCodeType,
        saleOfferPercentage,
        rollSize: rollSize === '50x32' ? '50x32' : '50x25',
      }));

      const payload = formatPriceTagsToEscPos(tagItems, { columns: 32, rollSize: rollSize === '50x32' ? '50x32' : '50x25' });

      if (printMethod === 'usb') {
        const targetPrinter = detectedHardware.printers[0]?.Name || 'Everycom-58-Series';
        const res = await printViaWebUsb(payload, (status) => setPrintStatus(status), targetPrinter);
        if (res.success) {
          setPrintStatus(`✅ Printed ${tagsToPrint.length} tag(s) via USB (${targetPrinter})!`);
        } else {
          setPrintStatus(`❌ USB Print Error: ${res.error}`);
        }
      } else if (printMethod === 'bluetooth') {
        const targetPort = detectedHardware.ports[0]?.DeviceID;
        const res = await printViaWebBluetooth(payload, (status) => setPrintStatus(status), targetPort);
        if (res.success) {
          setPrintStatus(`✅ Printed ${tagsToPrint.length} tag(s) via Bluetooth (${targetPort || 'BLE'})!`);
        } else {
          setPrintStatus(`❌ Bluetooth Print Error: ${res.error}`);
        }
      } else if (printMethod === 'serial') {
        const res = await printViaWebSerial(payload, (status) => setPrintStatus(status));
        if (res.success) {
          setPrintStatus(`✅ Printed ${tagsToPrint.length} tag(s) via Serial (${res.deviceName || 'COM Port'})!`);
        } else {
          setPrintStatus(`❌ Serial Print Error: ${res.error}`);
        }
      }
    } catch (err: any) {
      setPrintStatus(`❌ ${err.message || 'Printing failed'}`);
    } finally {
      setIsPrinting(false);
    }
  };

  const resetToBrandDefaults = () => {
    setBrandTitle('Fantasy');
    setContactNumber('');
    setTagCodeType('qr');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Tag className="w-5 h-5 text-indigo-600" />
            Clothing Price Tag & QR Code Generator
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Generate and batch-print thermal apparel tags with &ldquo;Fantasy&rdquo; branding, contact number, QR code, size, category, and selling price.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-xs text-slate-600 font-medium">
            <span className="font-bold text-indigo-600 font-mono text-sm">{tagsToPrint.length}</span> labels queued
          </div>
          <button
            onClick={handlePrintTags}
            disabled={!canExportTags || tagsToPrint.length === 0 || isPrinting}
            className={`px-4 py-2 text-xs font-semibold text-white rounded-lg flex items-center gap-2 shadow-sm transition-colors cursor-pointer ${
              printMethod === 'usb'
                ? 'bg-cyan-700 hover:bg-cyan-800 disabled:bg-slate-300'
                : printMethod === 'bluetooth'
                ? 'bg-indigo-700 hover:bg-indigo-800 disabled:bg-slate-300'
                : printMethod === 'serial'
                ? 'bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300'
                : 'bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300'
            }`}
          >
            {isPrinting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : printMethod === 'usb' ? (
              <Usb className="w-4 h-4" />
            ) : printMethod === 'bluetooth' ? (
              <Bluetooth className="w-4 h-4" />
            ) : printMethod === 'serial' ? (
              <Cable className="w-4 h-4" />
            ) : (
              <Printer className="w-4 h-4" />
            )}
            <span>
              {isPrinting
                ? 'Printing...'
                : `Print ${tagsToPrint.length} Tags (${printMethod === 'usb' ? 'USB 203 DPI' : printMethod === 'bluetooth' ? 'Bluetooth' : printMethod === 'serial' ? 'BT Serial' : 'System'})`}
            </span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Columns: Product Selection & Batch Counts */}
        <div className="lg:col-span-7 space-y-4">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search clothing by name, SKU, or barcode..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Category Segmented Tabs */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
                {['All', 'Men', 'Women', 'Kids', 'Accessories'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Action buttons */}
            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <span>Showing {filteredProducts.length} items</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleSetAllFiltered(1)}
                  className="px-2 py-0.5 text-[11px] font-medium text-indigo-600 hover:bg-indigo-50 rounded border border-indigo-200 cursor-pointer"
                >
                  +1 to All Filtered
                </button>
                <button
                  onClick={() => handleSetAllFiltered(0)}
                  className="px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 rounded border border-slate-200 cursor-pointer"
                >
                  Clear Selection
                </button>
              </div>
            </div>
          </div>

          {/* Product Items Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100">
              {filteredProducts.map((product) => {
                const count = tagQuantities[product.id] || 0;
                return (
                  <div
                    key={product.id}
                    className={`p-3 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors ${
                      count > 0 ? 'bg-indigo-50/40' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-slate-900 truncate">
                          {product.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 bg-slate-100 text-slate-800 rounded font-mono">
                          {product.size}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span className="font-mono text-slate-600">{product.sku}</span>
                        <span>·</span>
                        <span>{product.category}</span>
                        <span>·</span>
                        <span>{product.color}</span>
                        <span>·</span>
                        <span className="font-semibold text-slate-900">₹{product.sellingPrice}</span>
                        <span>·</span>
                        <span className="text-slate-400">Stock: {product.stock}</span>
                      </div>
                    </div>

                    {/* Tag Quantity Counter */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleQtyChange(product.id, -1)}
                        className="w-7 h-7 flex items-center justify-center rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="number"
                        min="0"
                        value={count}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 0;
                          setTagQuantities((prev) => ({
                            ...prev,
                            [product.id]: Math.max(0, val),
                          }));
                        }}
                        className="w-12 py-1 text-center font-mono text-xs font-bold border border-slate-200 rounded-md bg-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        onClick={() => handleQtyChange(product.id, 1)}
                        className="w-7 h-7 flex items-center justify-center rounded-md border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Tag Format Settings & Live Print Preview */}
        <div className="lg:col-span-5 space-y-4">
          {/* Format Settings Card */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-600" />
                Tag Print Specifications
              </h3>
              <button
                type="button"
                onClick={resetToBrandDefaults}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset to Fantasy</span>
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">
                  Brand Name on Tag (Centered)
                </label>
                <input
                  type="text"
                  value={brandTitle}
                  onChange={(e) => setBrandTitle(e.target.value)}
                  placeholder="e.g. Fantasy"
                  className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-indigo-500 uppercase text-center"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <label className="block text-slate-600 font-medium mb-1">
                    Tag & Label Format
                  </label>
                  <SearchableSelect
                    value={rollSize}
                    onChange={(val) => setAndSaveRollSize(val as PriceTagFormat)}
                    searchPlaceholder="Search format..."
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                    options={[
                      { value: '50x25', label: '50mm x 25mm (2"x1" Roll)', sublabel: 'Thermal Roll Printer' },
                      { value: '50x32', label: '50mm x 32mm (2"x1.25" Roll)', sublabel: 'Thermal Roll Printer' },
                      { value: 'hang-tag', label: 'Cardboard Hang-Tag (48x82mm)', sublabel: 'Boutique Luxury Tag' },
                      { value: 'a4-24', label: 'A4 Sheet 24-Up (70x37mm)', sublabel: 'A4 Laser Sticker Sheet' },
                      { value: 'a4-40', label: 'A4 Sheet 40-Up (48.5x25.4mm)', sublabel: 'A4 Laser Sticker Sheet' },
                      { value: 'a4-65', label: 'A4 Sheet 65-Up (38x21.2mm)', sublabel: 'A4 Laser Sticker Sheet' },
                    ]}
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-medium mb-1">
                    Promotional Tag (%)
                  </label>
                  <SearchableSelect
                    value={String(saleOfferPercentage)}
                    onChange={(val) => setSaleOfferPercentage(Number(val))}
                    searchPlaceholder="Search offer %..."
                    className="w-full px-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                    options={[
                      { value: '0', label: 'Standard Price' },
                      { value: '10', label: '10% Sale Offer' },
                      { value: '20', label: '20% Sale Offer' },
                      { value: '30', label: '30% Season Sale' },
                      { value: '50', label: '50% Flat Clearance' },
                    ]}
                  />
                </div>
              </div>

              {/* Print Orientation Selection */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-slate-600 font-semibold text-xs">
                    Print Orientation:
                  </label>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 font-medium">
                    No sideways rotation
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAndSaveOrientation('portrait')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      printOrientation === 'portrait'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>Portrait (Standard Roll)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAndSaveOrientation('landscape')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      printOrientation === 'landscape'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>Landscape (Rotated 90°)</span>
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                  Locked to <strong>Portrait</strong> so Chrome prints upright across the 50mm roll rather than forcing landscape rotation.
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <label className="block text-slate-600 font-semibold mb-1">
                  Tag Scannable Code Format:
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setTagCodeType('qr');
                      setCodePrintType('qr');
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      tagCodeType === 'qr'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>2D QR Code</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTagCodeType('barcode');
                      setCodePrintType('barcode');
                    }}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      tagCodeType === 'barcode'
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>1D Barcode</span>
                  </button>
                </div>
              </div>

              {/* Printer Output Mode: USB Direct, Bluetooth, Browser */}
              <div className="pt-2.5 border-t border-slate-100 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-slate-700 font-bold flex items-center gap-1 text-xs">
                    <Printer className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Printer Connection:</span>
                  </label>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {rollSize === '50x25' ? '50x25mm Roll' : '50x32mm Roll'} · {printOrientation === 'portrait' ? 'Portrait' : 'Landscape'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAndSavePrintMethod('usb')}
                    className={`p-2 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      printMethod === 'usb'
                        ? 'border-cyan-600 bg-cyan-50/80 ring-1 ring-cyan-500 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Usb className={`w-3.5 h-3.5 ${printMethod === 'usb' ? 'text-cyan-600' : 'text-slate-500'}`} />
                      <span className="text-[8.5px] font-bold px-1 rounded bg-cyan-100 text-cyan-800">
                        203 DPI
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="text-[11px] font-bold text-slate-900 leading-tight">USB Direct</div>
                      <div className="text-[9px] text-slate-500">Everycom Dark</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAndSavePrintMethod('bluetooth')}
                    className={`p-2 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      printMethod === 'bluetooth'
                        ? 'border-indigo-600 bg-indigo-50/80 ring-1 ring-indigo-500 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Bluetooth className={`w-3.5 h-3.5 ${printMethod === 'bluetooth' ? 'text-indigo-600' : 'text-slate-500'}`} />
                      <span className="text-[8.5px] font-bold px-1 rounded bg-indigo-100 text-indigo-800">
                        BLE
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="text-[11px] font-bold text-slate-900 leading-tight">Bluetooth</div>
                      <div className="text-[9px] text-slate-500">Direct Wireless</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAndSavePrintMethod('serial')}
                    className={`p-2 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      printMethod === 'serial'
                        ? 'border-emerald-600 bg-emerald-50/80 ring-1 ring-emerald-500 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Cable className={`w-3.5 h-3.5 ${printMethod === 'serial' ? 'text-emerald-600' : 'text-slate-500'}`} />
                      <span className="text-[8.5px] font-bold px-1 rounded bg-emerald-100 text-emerald-800">
                        COM / SPP
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="text-[11px] font-bold text-slate-900 leading-tight">BT Serial</div>
                      <div className="text-[9px] text-slate-500">Classic SPP Port</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAndSavePrintMethod('browser')}
                    className={`p-2 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      printMethod === 'browser'
                        ? 'border-slate-800 bg-slate-100 ring-1 ring-slate-800 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Printer className={`w-3.5 h-3.5 ${printMethod === 'browser' ? 'text-slate-900' : 'text-slate-500'}`} />
                      <span className="text-[8.5px] font-bold px-1 rounded bg-slate-200 text-slate-700">
                        Dialog
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="text-[11px] font-bold text-slate-900 leading-tight">Browser</div>
                      <div className="text-[9px] text-slate-500">System Print</div>
                    </div>
                  </button>
                </div>

                {/* Detected Hardware Auto-Discovery Bar */}
                {(detectedHardware.printers.length > 0 || detectedHardware.ports.length > 0) && (
                  <div className="flex flex-wrap items-center gap-1.5 p-2 rounded-lg bg-emerald-50/80 border border-emerald-200 text-[10px] text-emerald-900">
                    <span className="font-bold flex items-center gap-1 text-emerald-800 shrink-0">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      Ready Hardware:
                    </span>
                    {detectedHardware.printers.map((p, idx) => (
                      <span key={idx} className="bg-white px-1.5 py-0.2 rounded border border-emerald-200 font-mono text-[9px] font-bold text-emerald-950">
                        🖨️ USB: {p.Name}
                      </span>
                    ))}
                    {detectedHardware.ports.map((port, idx) => (
                      <span key={idx} className="bg-white px-1.5 py-0.2 rounded border border-emerald-200 font-mono text-[9px] font-bold text-indigo-950">
                        📶 BT: {port.DeviceID}
                      </span>
                    ))}
                  </div>
                )}

                {/* Print Feedback Banner */}
                {printStatus && (
                  <div className={`p-2 rounded-lg border text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    printStatus.startsWith('✅')
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 font-semibold'
                      : printStatus.startsWith('❌')
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-indigo-50 border-indigo-200 text-indigo-900 animate-pulse'
                  }`}>
                    <span className="flex items-center gap-1.5 truncate">
                      {printStatus.startsWith('✅') ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      ) : printStatus.startsWith('❌') ? (
                        <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                      ) : (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600 shrink-0" />
                      )}
                      <span className="truncate">{printStatus}</span>
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {printStatus.startsWith('❌') && printMethod !== 'usb' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAndSavePrintMethod('usb');
                            setPrintStatus(null);
                          }}
                          className="px-2 py-0.5 rounded bg-cyan-700 hover:bg-cyan-800 text-white font-semibold text-[10px] cursor-pointer"
                        >
                          Switch to USB Direct
                        </button>
                      )}
                      {printStatus.startsWith('❌') && printMethod === 'bluetooth' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAndSavePrintMethod('serial');
                            setPrintStatus(null);
                          }}
                          className="px-2 py-0.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[10px] cursor-pointer"
                        >
                          Try BT Serial
                        </button>
                      )}
                      <button
                        onClick={() => setPrintStatus(null)}
                        className="p-0.5 hover:bg-black/5 rounded text-slate-400 hover:text-slate-600 cursor-pointer shrink-0"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Live Preview Container */}
          <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 shadow-inner">
            <div className="flex items-center justify-between mb-3 text-xs text-slate-600">
              <span className="font-medium flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                Live Print Preview ({rollSize === '50x25' ? '50mm x 25mm' : '50mm x 32mm'} · {printOrientation === 'portrait' ? 'Upright Portrait' : 'Landscape'})
              </span>
              <span className="text-[11px] text-slate-500 font-mono">
                {tagsToPrint.length} tags queued
              </span>
            </div>

            {tagsToPrint.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-300 rounded-lg bg-white">
                Select items from the catalog on the left to preview generated price tags.
              </div>
            ) : (
              <div className="overflow-y-auto max-h-[420px] p-2 flex flex-col items-center gap-3">
                <div ref={printRef} className="space-y-3">
                  {tagsToPrint.map(({ product, index }) => {
                    const discountedPrice =
                      saleOfferPercentage > 0
                        ? Math.round(product.sellingPrice * (1 - saleOfferPercentage / 100))
                        : product.sellingPrice;

                    if (rollSize === 'hang-tag') {
                      return (
                        <div
                          key={`${product.id}-${index}`}
                          className="thermal-tag-roll border border-slate-300 shadow-md bg-white rounded-lg p-2 relative"
                          style={{
                            width: '48mm',
                            height: '82mm',
                            boxSizing: 'border-box',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            padding: '3mm',
                            background: '#ffffff',
                            overflow: 'hidden',
                            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                          }}
                        >
                          {/* Hang Tag String Hole Marker */}
                          <div style={{ textAlign: 'center', marginBottom: '1px' }}>
                            <div
                              style={{
                                width: '4.5mm',
                                height: '4.5mm',
                                borderRadius: '50%',
                                border: '1.2px dashed #64748b',
                                margin: '0 auto',
                                background: '#f8fafc',
                              }}
                            />
                          </div>

                          {/* Brand & Subtitle */}
                          <div style={{ textAlign: 'center', borderBottom: '1.2px solid #000', paddingBottom: '2px' }}>
                            <div style={{ fontWeight: 900, fontSize: '11px', letterSpacing: '1px', textTransform: 'uppercase', color: '#000' }}>
                              {brandTitle || 'FANTASY'}
                            </div>
                            <div style={{ fontSize: '6px', color: '#64748b', letterSpacing: '0.8px', textTransform: 'uppercase', marginTop: '1px' }}>
                              PREMIUM APPAREL & BOUTIQUE
                            </div>
                          </div>

                          {/* Garment Title, Category & Color */}
                          <div style={{ margin: '2px 0', textAlign: 'center' }}>
                            <div style={{ fontWeight: 800, fontSize: '9px', color: '#000', lineHeight: '1.2' }}>
                              {product.name}
                            </div>
                            <div style={{ fontSize: '7px', color: '#475569', marginTop: '1px' }}>
                              {product.category} {product.subCategory ? `· ${product.subCategory}` : ''} · {product.color}
                            </div>
                          </div>

                          {/* Size Badge */}
                          <div style={{ display: 'flex', justifyContent: 'center', margin: '1px 0' }}>
                            <div style={{ border: '1.2px solid #000', padding: '1px 8px', borderRadius: '4px', fontSize: '9px', fontWeight: 900 }}>
                              SIZE: {product.size}
                            </div>
                          </div>

                          {/* Care Guide */}
                          <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', fontSize: '6.5px', color: '#64748b' }}>
                            <span>🧺 30°C Hand Wash</span>
                            <span>🚫 No Bleach</span>
                            <span>♨️ Low Iron</span>
                          </div>

                          {/* QR Code / Barcode */}
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '2px 0' }}>
                            <BarcodeSvg
                              value={product.barcode || product.sku}
                              type={tagCodeType}
                              qrSize={52}
                              height={20}
                              width={90}
                              showText={tagCodeType === 'barcode'}
                            />
                            {tagCodeType === 'qr' && (
                              <span style={{ fontSize: '7px', fontFamily: 'monospace', fontWeight: 700, color: '#000', marginTop: '1px' }}>
                                {product.barcode || product.sku}
                              </span>
                            )}
                          </div>

                          {/* Price Box */}
                          <div style={{ borderTop: '1.2px solid #000', paddingTop: '2px', textAlign: 'center' }}>
                            <div style={{ fontSize: '6.5px', fontWeight: 800, color: '#000', textTransform: 'uppercase' }}>
                              MAXIMUM RETAIL PRICE
                            </div>
                            <div style={{ fontSize: '18px', fontWeight: 900, color: '#000', fontFamily: 'monospace', lineHeight: '1.1' }}>
                              ₹{discountedPrice}
                            </div>
                            <div style={{ fontSize: '6px', color: '#000', fontWeight: 700 }}>
                              (INCLUSIVE OF ALL TAXES)
                            </div>
                          </div>
                        </div>
                      );
                    }

                    const is25mm = rollSize === '50x25' || rollSize === 'a4-40' || rollSize === 'a4-65';
                    const customWidth =
                      rollSize === 'a4-24'
                        ? '66mm'
                        : rollSize === 'a4-40'
                        ? '48.5mm'
                        : rollSize === 'a4-65'
                        ? '38mm'
                        : '50mm';
                    const customHeight =
                      rollSize === 'a4-24'
                        ? '34mm'
                        : rollSize === 'a4-40'
                        ? '25.4mm'
                        : rollSize === 'a4-65'
                        ? '21.2mm'
                        : is25mm
                        ? '25mm'
                        : '32mm';

                    return (
                      <div
                        key={`${product.id}-${index}`}
                        className="thermal-tag-roll border border-slate-300 shadow-sm bg-white rounded-xs p-1"
                        style={{
                          width: customWidth,
                          height: customHeight,
                          boxSizing: 'border-box',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          padding: is25mm ? '1.2mm 1.5mm' : '1.5mm',
                          background: '#ffffff',
                          overflow: 'hidden',
                          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        }}
                      >
                        {/* 1. Top Header: Brand Name Centered (Contact Number Removed) */}
                        <div
                          className="text-center border-b border-black pb-0.5"
                          style={{
                            textAlign: 'center',
                            borderBottom: '1px solid #000000',
                            paddingBottom: is25mm ? '0.5px' : '1px',
                            lineHeight: '1',
                          }}
                        >
                          <span
                            className="font-black tracking-wider uppercase text-black"
                            style={{
                              fontWeight: 900,
                              fontSize: is25mm ? '11px' : '12.5px',
                              textTransform: 'uppercase',
                              color: '#000000',
                              letterSpacing: '0.8px',
                              display: 'inline-block',
                            }}
                          >
                            {brandTitle || 'FANTASY'}
                          </span>
                        </div>

                        {/* 2. Article / Garment Name & Category */}
                        <div
                          className="my-0.5 leading-tight"
                          style={{ margin: is25mm ? '0.5px 0' : '1px 0', lineHeight: '1.15' }}
                        >
                          <div
                            className="font-extrabold text-black truncate"
                            style={{ fontWeight: 800, fontSize: is25mm ? '9px' : '10px', color: '#000000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                            title={product.name}
                          >
                            {product.name}
                          </div>
                          <div
                            className="font-bold flex items-center justify-between mt-0.5"
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: is25mm ? '7.5px' : '8px', color: '#000000', marginTop: is25mm ? '0.5px' : '1px' }}
                          >
                            <span style={{ textTransform: 'uppercase' }}>
                              {product.category}
                              {product.subCategory && product.subCategory !== 'General' ? ` · ${product.subCategory}` : ''}
                            </span>
                            {product.color && (
                              <span style={{ fontFamily: 'monospace', color: '#000000', fontWeight: 700 }}>
                                {product.color}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 3. Bottom Row: 3 Columns -> QR Code (Left) | Price (Center) | Size (Right) */}
                        <div
                          className="pt-0.5 border-t border-black flex items-center justify-between"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            borderTop: '1px solid #000000',
                            paddingTop: is25mm ? '1px' : '1.5px',
                            marginTop: 'auto',
                            gap: '2px',
                          }}
                        >
                          {/* Column 1: QR Code / Barcode (Left - Enlarged) */}
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-start',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <BarcodeSvg
                              value={product.barcode || product.sku}
                              type={tagCodeType}
                              qrSize={is25mm ? 52 : 62}
                              height={is25mm ? 18 : 22}
                              width={is25mm ? 75 : 90}
                              showText={tagCodeType === 'barcode'}
                              className="origin-left"
                            />
                            {tagCodeType === 'qr' && (
                              <span
                                style={{
                                  fontSize: is25mm ? '6.5px' : '7.5px',
                                  fontFamily: 'monospace',
                                  fontWeight: 800,
                                  color: '#000000',
                                  marginTop: '0.5px',
                                  lineHeight: '1',
                                  letterSpacing: '-0.2px',
                                }}
                              >
                                {product.barcode || product.sku}
                              </span>
                            )}
                          </div>

                          {/* Column 2: Selling Price (Center - Enlarged) */}
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              textAlign: 'center',
                              flex: 1,
                              padding: '0 2px',
                            }}
                          >
                            <div
                              style={{
                                fontSize: is25mm ? '6.5px' : '7.5px',
                                fontWeight: 800,
                                color: '#000000',
                                textTransform: 'uppercase',
                                lineHeight: '1',
                              }}
                            >
                              PRICE
                            </div>
                            <div
                              style={{
                                fontSize: is25mm ? '17px' : '20px',
                                fontWeight: 900,
                                fontFamily: 'monospace',
                                color: '#000000',
                                lineHeight: '1.05',
                              }}
                            >
                              {saleOfferPercentage > 0 ? (
                                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '2px' }}>
                                  <span style={{ fontSize: is25mm ? '8.5px' : '9.5px', textDecoration: 'line-through', color: '#000000' }}>
                                    ₹{product.sellingPrice}
                                  </span>
                                  <span style={{ fontSize: is25mm ? '17px' : '20px', fontWeight: 900, color: '#000000' }}>
                                    ₹{discountedPrice}
                                  </span>
                                </div>
                              ) : (
                                <span>₹{product.sellingPrice}</span>
                              )}
                            </div>
                            <div
                              style={{
                                fontSize: is25mm ? '5.5px' : '6px',
                                color: '#000000',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                lineHeight: '1',
                                marginTop: '0.5px',
                              }}
                            >
                              (INCL. TAXES)
                            </div>
                          </div>

                          {/* Column 3: Garment Size (Right - Enlarged) */}
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'flex-end',
                              justifyContent: 'center',
                              textAlign: 'right',
                              flexShrink: 0,
                              minWidth: is25mm ? '32px' : '38px',
                            }}
                          >
                            <div
                              style={{
                                fontSize: is25mm ? '6.5px' : '7.5px',
                                fontWeight: 800,
                                color: '#000000',
                                textTransform: 'uppercase',
                                lineHeight: '1',
                              }}
                            >
                              SIZE
                            </div>
                            <div
                              style={{
                                fontSize: (product.size || '').length > 4 ? (is25mm ? '11px' : '13px') : (is25mm ? '17px' : '20px'),
                                fontWeight: 900,
                                fontFamily: 'monospace',
                                color: '#000000',
                                lineHeight: '1.05',
                              }}
                            >
                              {product.size || 'FREE'}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
