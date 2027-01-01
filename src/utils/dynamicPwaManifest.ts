/**
 * Dynamically updates the PWA Web App Manifest, favicon, apple-touch-icon,
 * and mobile web app title so installing the Customer App shows the store's
 * own brand name and store logo instead of generic defaults.
 */

export interface DynamicManifestOptions {
  storeName: string;
  storeParam?: string;
  description?: string;
  logoUrl?: string;
  themeColor?: string;
  backgroundColor?: string;
  startUrl?: string;
}

const FALLBACK_ICON_192 = '/icon-192.png';
const FALLBACK_ICON_512 = '/icon-512.png';

function toAbsoluteUrl(url: string): string {
  try {
    return new URL(url, window.location.origin).href;
  } catch {
    return url;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function renderSquarePngIcon(
  img: HTMLImageElement,
  size: number,
  bgColor = '#ffffff'
): string | null {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Clean solid background so transparent/rectangular logos look crisp on home screens
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, size, size);

    const iw = img.naturalWidth || img.width || size;
    const ih = img.naturalHeight || img.height || size;
    if (iw <= 0 || ih <= 0) return null;

    // Leave ~10% safe padding around the logo (also works well for maskable icons)
    const pad = Math.round(size * 0.1);
    const maxDim = size - pad * 2;
    const scale = Math.min(maxDim / iw, maxDim / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = (size - drawW) / 2;
    const dy = (size - drawH) / 2;

    ctx.drawImage(img, dx, dy, drawW, drawH);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function upsertLinkTag(rel: string, href: string, type?: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.rel = rel;
    document.head.appendChild(el);
  }
  if (type) el.type = type;
  el.href = href;
}

function upsertMetaTag(name: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.name = name;
    document.head.appendChild(el);
  }
  el.content = content;
}

let activeManifestBlobUrl: string | null = null;

export async function applyDynamicStoreManifest(
  options: DynamicManifestOptions
): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const cleanName = (options.storeName || '').trim() || 'Store Loyalty & Customer App';
  const themeColor = options.themeColor || '#0f172a';
  const backgroundColor = options.backgroundColor || themeColor;
  const startUrl = options.startUrl || window.location.href.split('#')[0];
  const scopeUrl = `${window.location.origin}/`;

  let icon192 = toAbsoluteUrl(FALLBACK_ICON_192);
  let icon512 = toAbsoluteUrl(FALLBACK_ICON_512);

  if (options.logoUrl && options.logoUrl.trim()) {
    try {
      const img = await loadImage(options.logoUrl.trim());
      const png192 = renderSquarePngIcon(img, 192, '#ffffff');
      const png512 = renderSquarePngIcon(img, 512, '#ffffff');
      if (png192) icon192 = png192;
      if (png512) icon512 = png512;
    } catch {
      // Fallback if external logo URL blocks CORS canvas export
      const absLogo = toAbsoluteUrl(options.logoUrl.trim());
      icon192 = absLogo;
      icon512 = absLogo;
    }
  }

  // Update page icons & iOS install metadata
  const querySuffix = options.storeParam
    ? `?store=${encodeURIComponent(options.storeParam)}`
    : '';
  const serverIconHref = options.logoUrl ? `/api/store-icon${querySuffix}` : icon192;
  upsertLinkTag('icon', options.storeParam ? serverIconHref : icon192, 'image/png');
  upsertLinkTag('apple-touch-icon', options.storeParam ? serverIconHref : icon192);
  upsertMetaTag('apple-mobile-web-app-title', cleanName);
  upsertMetaTag('theme-color', themeColor);

  // On HTTP(S) with a store identifier, point <link rel="manifest"> to our server-side
  // /api/manifest endpoint (required for iOS Safari, which ignores blob: manifests)
  if (options.storeParam && window.location.protocol.startsWith('http')) {
    const oldLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    const newLink = document.createElement('link');
    newLink.rel = 'manifest';
    newLink.href = `/api/manifest${querySuffix}`;
    if (oldLink && oldLink.parentNode) {
      oldLink.parentNode.replaceChild(newLink, oldLink);
    } else {
      document.head.appendChild(newLink);
    }
    return;
  }

  const manifestObj = {
    id: `${window.location.pathname}${window.location.search}`,
    name: cleanName,
    short_name: cleanName,
    description:
      options.description ||
      `${cleanName} — View your loyalty card, bills, and store updates.`,
    start_url: startUrl,
    scope: scopeUrl,
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    background_color: backgroundColor,
    theme_color: themeColor,
    icons: [
      {
        src: icon192,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: icon192,
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: icon512,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: icon512,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  };

  try {
    const blob = new Blob([JSON.stringify(manifestObj)], {
      type: 'application/manifest+json',
    });
    const newBlobUrl = URL.createObjectURL(blob);

    // Replace existing <link rel="manifest"> so browsers re-evaluate the manifest
    const oldLink = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    const newLink = document.createElement('link');
    newLink.rel = 'manifest';
    newLink.href = newBlobUrl;
    if (oldLink && oldLink.parentNode) {
      oldLink.parentNode.replaceChild(newLink, oldLink);
    } else {
      document.head.appendChild(newLink);
    }

    if (activeManifestBlobUrl) {
      URL.revokeObjectURL(activeManifestBlobUrl);
    }
    activeManifestBlobUrl = newBlobUrl;
  } catch {
    // Ignore if Blob URLs are unsupported
  }
}
