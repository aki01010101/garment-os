import { resolveStoreMeta } from './_storeMeta.js';

export default async function handler(req: any, res: any) {
  const storeParam = (req.query?.store || req.query?.u || '') as string;
  const meta = await resolveStoreMeta(storeParam || undefined);

  const querySuffix = meta.storeParam ? `?store=${encodeURIComponent(meta.storeParam)}` : '';
  const startUrl = `/store${querySuffix}`;
  const icon192 = meta.logoUrl ? `/api/store-icon${querySuffix}` : '/icon-192.png';
  const icon512 = meta.logoUrl ? `/api/store-icon${querySuffix}` : '/icon-512.png';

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
    background_color: meta.backgroundColor,
    theme_color: meta.themeColor,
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

  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=60');
  res.status(200).send(JSON.stringify(manifest));
}
