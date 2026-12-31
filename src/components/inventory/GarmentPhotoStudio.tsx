import React, { useState } from 'react';
import {
  Camera,
  Check,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { compressImageFileToDataUrl } from '../../utils/imageCompress';
import { CameraPhotoModal } from '../common/CameraPhotoModal';

export interface GarmentPhotoStudioProps {
  category: string;
  subCategory: string;
  productName?: string;
  color?: string;
  primaryImageUrl: string;
  galleryImages: string[];
  onChange: (primaryImageUrl: string, galleryImages: string[]) => void;
}

function compressDataUrlIfNeeded(dataUrl: string, maxDim = 960, quality = 0.84): Promise<string> {
  return new Promise((resolve) => {
    if (!dataUrl.startsWith('data:image/')) {
      resolve(dataUrl);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || img.width;
      const h = img.naturalHeight || img.height;
      const scale = Math.min(1, maxDim / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function getPersonaBadgeText(category: string, subCategory: string): string {
  const cat = (category || '').toLowerCase();
  const sub = (subCategory || '').toLowerCase();
  if (cat.includes('women')) return 'Women Model';
  if (cat.includes('men')) return 'Men Model';
  if (cat.includes('kid')) {
    if (sub.includes('dress') || sub.includes('gown') || sub.includes('skirt') || sub.includes('top')) {
      return 'Girl Model';
    }
    return 'Boy Model';
  }
  return 'Editorial Model';
}

export const GarmentPhotoStudio: React.FC<GarmentPhotoStudioProps> = ({
  category,
  subCategory,
  productName,
  color,
  primaryImageUrl,
  galleryImages,
  onChange,
}) => {
  const [frontImage, setFrontImage] = useState<string>('');
  const [backImage, setBackImage] = useState<string>('');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [includeDetailShot, setIncludeDetailShot] = useState<boolean>(true);
  const [urlInput, setUrlInput] = useState<string>('');
  const [cameraTarget, setCameraTarget] = useState<'front' | 'back' | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genStatus, setGenStatus] = useState<string | null>(null);
  const [genError, setGenError] = useState<string | null>(null);

  const normalizedGallery = galleryImages.length > 0
    ? galleryImages
    : primaryImageUrl
    ? [primaryImageUrl]
    : [];

  const pushImages = (newUrls: string[], setFirstAsPrimary = false) => {
    const clean = newUrls.filter(Boolean);
    if (clean.length === 0) return;

    const merged = Array.from(
      new Set(
        setFirstAsPrimary
          ? [...clean, ...normalizedGallery]
          : [...normalizedGallery, ...clean]
      )
    );
    const nextPrimary = setFirstAsPrimary ? clean[0] : primaryImageUrl || merged[0] || '';
    onChange(nextPrimary, merged);
  };

  const handleSlotFile = async (file: File | undefined, slot: 'front' | 'back') => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      if (slot === 'front') {
        setFrontImage(dataUrl);
        pushImages([dataUrl], !primaryImageUrl);
      } else {
        setBackImage(dataUrl);
        pushImages([dataUrl], false);
      }
    } catch {
      setGenError('Could not read image file.');
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!frontImage) setFrontImage(trimmed);
    pushImages([trimmed], !primaryImageUrl);
    setUrlInput('');
  };

  const handleSetPrimary = (src: string) => {
    const reordered = [src, ...normalizedGallery.filter((x) => x !== src)];
    onChange(src, reordered);
  };

  const handleRemoveGalleryImage = (src: string) => {
    const next = normalizedGallery.filter((x) => x !== src);
    const nextPrimary = primaryImageUrl === src ? next[0] || '' : primaryImageUrl;
    if (frontImage === src) setFrontImage('');
    if (backImage === src) setBackImage('');
    onChange(nextPrimary, next);
  };

  const handleGenerateAiModels = async () => {
    setGenError(null);
    setGenStatus('Generating AI model lookbook & angles...');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/catalog-model-gen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frontImage: frontImage || undefined,
          backImage: backImage || undefined,
          category,
          subCategory,
          productName,
          color,
          customPrompt: customPrompt.trim() || undefined,
          generateCreativeDetail: includeDetailShot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || `Generation failed (HTTP ${res.status})`);
      }

      const shots: { kind: string; label: string; imageUrl: string }[] = Array.isArray(data?.shots)
        ? data.shots
        : [];
      if (shots.length === 0) {
        throw new Error('No images returned from AI model generator.');
      }

      const compressedShots = await Promise.all(
        shots.map((s) => compressDataUrlIfNeeded(s.imageUrl))
      );

      // Put AI generated model shots first so the primary AI model image becomes primaryImageUrl
      const existingRefs = [frontImage, backImage].filter(Boolean);
      const merged = Array.from(
        new Set([...compressedShots, ...normalizedGallery, ...existingRefs])
      );
      const nextPrimary = compressedShots[0];
      onChange(nextPrimary, merged);
      setGenStatus(
        `Added ${compressedShots.length} AI model ${compressedShots.length === 1 ? 'image' : 'images'} (${data.modelPersona || getPersonaBadgeText(category, subCategory)}) & set Primary!`
      );
    } catch (err: any) {
      setGenError(err?.message || 'AI image generation failed.');
      setGenStatus(null);
    } finally {
      setIsGenerating(false);
    }
  };

  const personaLabel = getPersonaBadgeText(category, subCategory);
  const expectedCount =
    frontImage && backImage
      ? includeDetailShot
        ? '4 AI shots (Front Model + Back Model + 3/4 Angle + Close-Up)'
        : '3 AI shots (Front Model + Back Model + 3/4 Angle)'
      : frontImage || backImage
      ? includeDetailShot
        ? '3 AI shots (Model + 3/4 Angle + Close-Up)'
        : '2 AI shots (Model + 3/4 Angle)'
      : includeDetailShot
      ? '2 AI shots (Model Front + 3/4 Angle)'
      : '1 AI shot (Model Front)';

  return (
    <div className="space-y-3 p-3 rounded-xl bg-slate-50/90 border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-indigo-600" />
          <span className="text-xs font-bold text-slate-800">
            Product Photos (Front &amp; Back Optional)
          </span>
        </div>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
          {category || 'Apparel'}
          {subCategory ? ` · ${subCategory}` : ''} → {personaLabel}
        </span>
      </div>

      {/* Front & Back Optional Upload Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Front Slot */}
        <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">Front Image (Optional)</span>
            {frontImage && (
              <button
                type="button"
                onClick={() => setFrontImage('')}
                className="text-[10px] font-semibold text-rose-600 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          {frontImage ? (
            <div className="relative h-24 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <img src={frontImage} alt="Front upload" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="h-16 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-[11px] text-slate-400">
              No front photo
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <label className="py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer">
              <Upload className="w-3 h-3" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleSlotFile(e.target.files?.[0], 'front');
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setCameraTarget('front')}
              className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Camera className="w-3 h-3" />
              <span>Camera</span>
            </button>
          </div>
        </div>

        {/* Back Slot */}
        <div className="p-2.5 rounded-xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">Back Image (Optional)</span>
            {backImage && (
              <button
                type="button"
                onClick={() => setBackImage('')}
                className="text-[10px] font-semibold text-rose-600 hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          {backImage ? (
            <div className="relative h-24 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <img src={backImage} alt="Back upload" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="h-16 rounded-lg border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-[11px] text-slate-400">
              No back photo
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            <label className="py-1.5 px-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer">
              <Upload className="w-3 h-3" />
              <span>Upload</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  handleSlotFile(e.target.files?.[0], 'back');
                  e.target.value = '';
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setCameraTarget('back')}
              className="py-1.5 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
            >
              <Camera className="w-3 h-3" />
              <span>Camera</span>
            </button>
          </div>
        </div>
      </div>

      {/* AI Model Studio Controls */}
      <div className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-50/90 to-purple-50/90 border border-indigo-200/80 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] text-indigo-950 font-semibold">
            AI Catalog Model Shoot: <span className="font-bold">{expectedCount}</span>
          </div>
          <label className="flex items-center gap-1.5 text-[11px] font-medium text-indigo-900 cursor-pointer">
            <input
              type="checkbox"
              checked={includeDetailShot}
              onChange={(e) => setIncludeDetailShot(e.target.checked)}
              className="rounded border-indigo-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>Include Close-Up Detail</span>
          </label>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder="Optional styling note (e.g. urban street, festive lighting)..."
            className="flex-1 px-2.5 py-1.5 bg-white border border-indigo-200 rounded-lg text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <button
            type="button"
            disabled={isGenerating}
            onClick={handleGenerateAiModels}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer shrink-0"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Generate AI Model Images</span>
              </>
            )}
          </button>
        </div>

        {genStatus && (
          <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <Check className="w-3.5 h-3.5 shrink-0" />
            <span>{genStatus}</span>
          </p>
        )}
        {genError && <p className="text-[11px] text-rose-600 font-semibold">{genError}</p>}
      </div>

      {/* URL Paste Fallback */}
      <div className="flex items-center gap-1.5">
        <input
          type="text"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddUrl();
            }
          }}
          placeholder="Or paste image URL..."
          className="flex-1 px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-[11px] focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
        {urlInput.trim() && (
          <button
            type="button"
            onClick={handleAddUrl}
            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[11px] font-bold cursor-pointer shrink-0"
          >
            Add URL
          </button>
        )}
      </div>

      {/* Catalog Gallery Strip */}
      {normalizedGallery.length > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500">
            <span>Catalog Gallery ({normalizedGallery.length})</span>
            <span>Click a photo to set as Primary</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {normalizedGallery.map((src, idx) => {
              const isPrimary = (primaryImageUrl || normalizedGallery[0]) === src;
              return (
                <div
                  key={`${src.slice(0, 32)}_${idx}`}
                  onClick={() => handleSetPrimary(src)}
                  className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 cursor-pointer transition-all group ${
                    isPrimary
                      ? 'border-indigo-600 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <img src={src} alt={`Catalog ${idx + 1}`} className="w-full h-full object-cover" />
                  {isPrimary && (
                    <span className="absolute bottom-0 inset-x-0 bg-indigo-600/95 text-white text-[8px] font-extrabold text-center py-0.5 flex items-center justify-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-current" /> PRIMARY
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveGalleryImage(src);
                    }}
                    className="absolute top-0.5 right-0.5 p-0.5 bg-slate-900/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Remove photo"
                  >
                    <Trash2 className="w-2.5 h-2.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <CameraPhotoModal
        isOpen={cameraTarget !== null}
        onClose={() => setCameraTarget(null)}
        title={cameraTarget === 'back' ? 'Capture Garment Back Photo' : 'Capture Garment Front Photo'}
        onCapture={(file) => {
          if (cameraTarget) {
            handleSlotFile(file, cameraTarget);
          }
        }}
      />
    </div>
  );
};
