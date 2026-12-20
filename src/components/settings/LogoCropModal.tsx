import React, { useState, useRef, useEffect } from 'react';
import { Crop, ZoomIn, ZoomOut, RotateCcw, Check, X } from 'lucide-react';

export type LogoCropShape = 'auto' | 'square' | 'wide' | 'banner' | 'circle';

interface LogoCropModalProps {
  imageSrc: string;
  initialShape?: LogoCropShape;
  onCancel: () => void;
  onApply: (croppedDataUrl: string, shape: LogoCropShape) => void;
}

const SHAPE_OPTIONS: { id: LogoCropShape; label: string; ratio?: number }[] = [
  { id: 'auto', label: 'Original' },
  { id: 'square', label: 'Square (1:1)', ratio: 1 },
  { id: 'wide', label: 'Wide (16:9)', ratio: 16 / 9 },
  { id: 'banner', label: 'Banner (3:1)', ratio: 3 },
  { id: 'circle', label: 'Circle', ratio: 1 },
];

export const LogoCropModal: React.FC<LogoCropModalProps> = ({
  imageSrc,
  initialShape = 'auto',
  onCancel,
  onApply,
}) => {
  const [shape, setShape] = useState<LogoCropShape>(initialShape);
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [bgFill, setBgFill] = useState<'transparent' | '#ffffff'>('transparent');
  const [imgSize, setImgSize] = useState<{ w: number; h: number }>({ w: 400, h: 400 });
  const [loadError, setLoadError] = useState(false);

  const dragRef = useRef<{ dragging: boolean; startX: number; startY: number; origX: number; origY: number }>({
    dragging: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setLoadError(false);
  }, [imageSrc]);

  const activeOption = SHAPE_OPTIONS.find((s) => s.id === shape) || SHAPE_OPTIONS[0];
  const naturalRatio = imgSize.w && imgSize.h ? imgSize.w / imgSize.h : 1;
  const cropRatio = activeOption.ratio ?? naturalRatio;

  // Viewport frame dimensions in px inside modal
  const frameWidth = 320;
  const frameHeight = Math.max(96, Math.min(320, Math.round(frameWidth / cropRatio)));

  // Base fit scale so image covers/fits nicely inside frame at zoom=1
  const fitScale = Math.min(frameWidth / (imgSize.w || 1), frameHeight / (imgSize.h || 1));

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging) return;
    setOffset({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const handleExport = () => {
    const img = imgRef.current;
    if (!img || loadError) return;

    const outputWidth = 480;
    const outputHeight = Math.max(120, Math.round(outputWidth / cropRatio));
    const canvas = document.createElement('canvas');
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (bgFill !== 'transparent') {
      ctx.fillStyle = bgFill;
      ctx.fillRect(0, 0, outputWidth, outputHeight);
    }

    if (shape === 'circle') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(outputWidth / 2, outputHeight / 2, Math.min(outputWidth, outputHeight) / 2, 0, Math.PI * 2);
      ctx.clip();
    }

    const scaleRatio = outputWidth / frameWidth;
    const drawW = imgSize.w * fitScale * zoom * scaleRatio;
    const drawH = imgSize.h * fitScale * zoom * scaleRatio;
    const centerX = outputWidth / 2 + offset.x * scaleRatio;
    const centerY = outputHeight / 2 + offset.y * scaleRatio;

    ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);

    if (shape === 'circle') {
      ctx.restore();
    }

    try {
      const webpUrl = canvas.toDataURL('image/webp', 0.88);
      const dataUrl = webpUrl.startsWith('data:image/webp')
        ? webpUrl
        : canvas.toDataURL('image/png');
      onApply(dataUrl, shape);
    } catch {
      alert('Unable to crop this external URL due to browser CORS rules. Please upload the image file from your device to crop.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-extrabold text-slate-900">Crop & Resize Logo</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Shape / Aspect Ratio Selector */}
        <div className="flex flex-wrap gap-1.5">
          {SHAPE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setShape(opt.id);
                setOffset({ x: 0, y: 0 });
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition-colors ${
                shape === opt.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Interactive Crop Box */}
        <div className="flex flex-col items-center justify-center bg-slate-100 rounded-xl p-4 border border-slate-200">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              width: frameWidth,
              height: frameHeight,
              backgroundColor: bgFill === 'transparent' ? undefined : bgFill,
              backgroundImage:
                bgFill === 'transparent'
                  ? 'linear-gradient(45deg, #e2e8f0 25%, transparent 25%), linear-gradient(-45deg, #e2e8f0 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e2e8f0 75%), linear-gradient(-45deg, transparent 75%, #e2e8f0 75%)'
                  : undefined,
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
            }}
            className={`relative overflow-hidden border-2 border-indigo-500 shadow-inner select-none touch-none cursor-grab active:cursor-grabbing ${
              shape === 'circle' ? 'rounded-full' : 'rounded-xl'
            }`}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop Preview"
              crossOrigin="anonymous"
              draggable={false}
              onLoad={(e) => {
                const el = e.currentTarget;
                setImgSize({ w: el.naturalWidth || 400, h: el.naturalHeight || 400 });
              }}
              onError={() => setLoadError(true)}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: imgSize.w * fitScale * zoom,
                height: imgSize.h * fitScale * zoom,
                maxWidth: 'none',
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Drag image to position · Use slider below to zoom
          </p>
        </div>

        {/* Zoom & Background Controls */}
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center gap-2">
            <ZoomOut className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="flex-1 accent-indigo-600 cursor-pointer"
            />
            <ZoomIn className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="font-mono text-[11px] font-bold text-slate-600 w-10 text-right">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-600">Background:</span>
              <button
                type="button"
                onClick={() => setBgFill('transparent')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                  bgFill === 'transparent'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Transparent
              </button>
              <button
                type="button"
                onClick={() => setBgFill('#ffffff')}
                className={`px-2 py-0.5 rounded text-[11px] font-bold border cursor-pointer ${
                  bgFill === '#ffffff'
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                White
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className="text-[11px] font-semibold text-slate-500 hover:text-indigo-600 flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Apply Cropped Logo</span>
          </button>
        </div>
      </div>
    </div>
  );
};
