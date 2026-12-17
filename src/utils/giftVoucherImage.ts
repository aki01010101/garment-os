import QRCode from 'qrcode';
import { GiftVoucher } from '../types';

export interface GeneratedVoucherImage {
  dataUrl: string;
  blob: Blob;
  file: File;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export async function generateGiftVoucherImage(
  voucher: GiftVoucher,
  companyName: string,
  companyLogoUrl?: string
): Promise<GeneratedVoucherImage> {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize canvas 2D context');
  }

  // 1. Luxury dark slate-indigo background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#0f172a');
  bgGrad.addColorStop(0.5, '#1e1b4b');
  bgGrad.addColorStop(1, '#090d16');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative radial glows
  const glow1 = ctx.createRadialGradient(200, 120, 20, 200, 120, 380);
  glow1.addColorStop(0, 'rgba(245, 158, 11, 0.16)');
  glow1.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  const glow2 = ctx.createRadialGradient(1020, 560, 20, 1020, 560, 400);
  glow2.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
  glow2.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, width, height);

  // 2. Outer gold frame
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 28, 28, width - 56, height - 56, 28);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 42, 42, width - 84, height - 84, 20);
  ctx.stroke();

  // 3. Header: Optional Logo + Store Name + Badge
  let textStartX = 80;
  if (companyLogoUrl) {
    const logoImg = await loadImage(companyLogoUrl);
    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, 80, 68, 72, 72, 14);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(80, 68, 72, 72);
      ctx.drawImage(logoImg, 84, 72, 64, 64);
      ctx.restore();
      textStartX = 172;
    }
  }

  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 16px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('OFFICIAL DIGITAL GIFT CARD', textStartX, 92);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText((companyName || 'VERVE CLOTHING').toUpperCase(), textStartX, 134);

  // Top-right Balance Pill
  const amountText = `₹${voucher.currentBalance.toLocaleString('en-IN')}`;
  ctx.font = 'bold 48px ui-monospace, SFMono-Regular, Menlo, monospace';
  const amtWidth = ctx.measureText(amountText).width;
  const pillW = Math.max(230, amtWidth + 64);
  const pillX = width - 80 - pillW;
  const pillY = 66;

  const goldGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY + 96);
  goldGrad.addColorStop(0, '#f59e0b');
  goldGrad.addColorStop(1, '#d97706');
  ctx.fillStyle = goldGrad;
  drawRoundedRect(ctx, pillX, pillY, pillW, 96, 18);
  ctx.fill();

  ctx.fillStyle = '#451a03';
  ctx.font = 'bold 13px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GIFT VOUCHER VALUE', pillX + pillW / 2, pillY + 28);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(amountText, pillX + pillW / 2, pillY + 76);
  ctx.textAlign = 'left';

  // Divider line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(80, 186);
  ctx.lineTo(width - 80, 186);
  ctx.stroke();

  // 4. Recipient & Greeting Section (Left Side)
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 15px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('PRESENTED TO', 80, 232);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 40px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText(voucher.issuedToName, 80, 280);

  let nextY = 320;
  if (voucher.senderName) {
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 20px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.fillText(`With warm wishes from ${voucher.senderName}`, 80, nextY);
    nextY += 42;
  }

  if (voucher.message) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    drawRoundedRect(ctx, 80, nextY, 700, 108, 14);
    ctx.fill();

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(80, nextY, 5, 108);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'italic 20px system-ui, -apple-system, Segoe UI, sans-serif';
    const msgLines = wrapText(ctx, `"${voucher.message}"`, 650).slice(0, 3);
    msgLines.forEach((line, idx) => {
      ctx.fillText(line, 104, nextY + 38 + idx * 28);
    });
  }

  // 5. QR Code Box (Right Side)
  const qrDataUrl = await QRCode.toDataURL(voucher.code, {
    width: 220,
    margin: 1,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
  const qrImg = await loadImage(qrDataUrl);
  const qrBoxX = width - 80 - 240;
  const qrBoxY = 218;

  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, qrBoxX, qrBoxY, 240, 260, 18);
  ctx.fill();

  if (qrImg) {
    ctx.drawImage(qrImg, qrBoxX + 20, qrBoxY + 16, 200, 200);
  }

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 13px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SCAN AT BILLING COUNTER', qrBoxX + 120, qrBoxY + 240);
  ctx.textAlign = 'left';

  // 6. Footer Bar: Voucher Code, Expiry, Terms
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  drawRoundedRect(ctx, 80, 514, width - 160, 96, 16);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('VOUCHER CODE', 108, 544);

  ctx.fillStyle = '#fcd34d';
  ctx.font = 'bold 28px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(voucher.code, 108, 584);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('VALID UNTIL', 600, 544);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(voucher.expiryDate, 600, 584);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 13px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('REDEEMABLE ON', 850, 544);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px system-ui, -apple-system, Segoe UI, sans-serif';
  ctx.fillText('All Garments & Apparel', 850, 582);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error('Failed to export voucher PNG blob'));
    }, 'image/png');
  });

  const file = new File([blob], `${voucher.code}.png`, { type: 'image/png' });
  return { dataUrl, blob, file };
}
