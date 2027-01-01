import { resolveStoreMeta } from './_storeMeta.js';

export default async function handler(req: any, res: any) {
  const storeParam = (req.query?.store || req.query?.u || '') as string;
  const meta = await resolveStoreMeta(storeParam || undefined);

  const querySuffix = meta.storeParam ? `?store=${encodeURIComponent(meta.storeParam)}` : '';
  const startUrl = `/store${querySuffix}`;
  const icon192 = meta.logoUrl ? `/api/store-icon${querySuffix}` : '/icon-192.png';
  const icon512 = meta.logoUrl ? `/api/store-icon${querySuffix}` : '/icon-512.png';

  let detectedMime = 'image/png';
  if (meta.logoUrl) {
    const m = meta.logoUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,/);
    if (m) {
      detectedMime = m[1];
    } else if (/\.jpe?g(\?|$)/i.test(meta.logoUrl)) {
      detectedMime = 'image/jpeg';
    } else if (/\.webp(\?|$)/i.test(meta.logoUrl)) {
      detectedMime = 'image/webp';
    } else if (/\.svg(\?|$)/i.test(meta.logoUrl)) {
      detectedMime = 'image/svg+xml';
    }
  }
  const isSvg = detectedMime === 'image/svg+xml';

  const manifest = {
    id: startUrl,
    name: meta.brandName,
    short_name: meta.brandName,
    description: meta.tagline,
    start_url: startUrl,
    scope: '/',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    prefer_related_applications: false,
    background_color: meta.backgroundColor,
    theme_color: meta.themeColor,
    icons: isSvg
      ? [
          {
            src: icon192,
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
        ]
      : [
          {
            src: icon192,
            sizes: '192x192',
            type: detectedMime,
            purpose: 'any',
          },
          {
            src: icon192,
            sizes: '192x192',
            type: detectedMime,
            purpose: 'maskable',
          },
          {
            src: icon512,
            sizes: '512x512',
            type: detectedMime,
            purpose: 'any',
          },
          {
            src: icon512,
            sizes: '512x512',
            type: detectedMime,
            purpose: 'maskable',
          },
        ],
  };

  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
  res.status(200).send(JSON.stringify(manifest));
}
