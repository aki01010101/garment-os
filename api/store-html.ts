import { resolveStoreMeta } from './_storeMeta.js';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req: any, res: any) {
  const storeParam = (req.query?.store || req.query?.u || '') as string;
  const meta = await resolveStoreMeta(storeParam || undefined);

  const proto = (req.headers['x-forwarded-proto'] as string) || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host;

  let html = '';
  try {
    const baseResp = await fetch(`${proto}://${host}/index.html`);
    if (baseResp.ok) {
      html = await baseResp.text();
    }
  } catch {
    // Handled below
  }

  if (!html) {
    res.redirect(302, '/index.html');
    return;
  }

  const querySuffix = meta.storeParam ? `?store=${encodeURIComponent(meta.storeParam)}` : '';
  const safeName = escapeHtml(meta.brandName);
  const safeDesc = escapeHtml(meta.tagline);
  const iconHref = meta.logoUrl ? `/api/store-icon${querySuffix}` : '/icon-192.png';
  const manifestHref = `/api/manifest${querySuffix}`;

  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeName}</title>`)
    .replace(
      /<link\s+rel="apple-touch-icon"[^>]*>/i,
      `<link rel="apple-touch-icon" href="${iconHref}" />`
    )
    .replace(
      /<link\s+rel="icon"[^>]*>/i,
      `<link rel="icon" type="image/png" href="${iconHref}" />`
    )
    .replace(
      /<link\s+rel="manifest"[^>]*>/i,
      `<link rel="manifest" href="${manifestHref}" />`
    )
    .replace(
      /<meta\s+name="theme-color"[^>]*>/i,
      `<meta name="theme-color" content="${escapeHtml(meta.themeColor)}" />\n    <meta name="apple-mobile-web-app-title" content="${safeName}" />`
    )
    .replace(
      /<meta\s+property="og:title"[^>]*>/i,
      `<meta property="og:title" content="${safeName}" />`
    )
    .replace(
      /<meta\s+property="og:description"[^>]*>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    );

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=30');
  res.status(200).send(html);
}
