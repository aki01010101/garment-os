import { resolveStoreMeta } from './_storeMeta.js';

export default async function handler(req: any, res: any) {
  const storeParam = (req.query?.store || req.query?.u || '') as string;
  const meta = await resolveStoreMeta(storeParam || undefined);

  if (!meta.logoUrl) {
    res.redirect(302, '/icon-192.png');
    return;
  }

  const dataMatch = meta.logoUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataMatch) {
    const mimeType = dataMatch[1];
    const buffer = Buffer.from(dataMatch[2], 'base64');
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
    res.status(200).send(buffer);
    return;
  }

  if (meta.logoUrl.startsWith('http://') || meta.logoUrl.startsWith('https://')) {
    try {
      const upstream = await fetch(meta.logoUrl);
      if (upstream.ok) {
        const contentType = upstream.headers.get('content-type') || 'image/png';
        const arrayBuf = await upstream.arrayBuffer();
        res.setHeader('Content-Type', contentType);
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
        res.status(200).send(Buffer.from(arrayBuf));
        return;
      }
    } catch {
      // Fallback below
    }
  }

  res.redirect(302, '/icon-192.png');
}
