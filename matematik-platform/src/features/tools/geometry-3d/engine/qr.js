// Yerel QR kod üreticisi (tamamen istemci/offline tarafında çalışır; sıfır dış ağ isteği).
import QRCode from 'qrcode';

export const PUBLIC_LAB_ORIGIN = 'https://ugurhoca.com';
export const PUBLIC_LAB_PATH = '/araclar/3b-geometri-laboratuvari';

export function buildPublicLabUrl(hashParams) {
  const base =
    typeof location !== 'undefined' && /^https?:$/i.test(location.protocol)
      ? `${location.origin}${location.pathname}`
      : `${PUBLIC_LAB_ORIGIN}${PUBLIC_LAB_PATH}`;
  return `${base}#${hashParams}`;
}

export function qrMatrix(text) {
  const qr = QRCode.create(String(text), { errorCorrectionLevel: 'M' });
  return { size: qr.modules.size, data: qr.modules.data };
}

// Canvas 2D üzerine santimetre veya piksel koordinatlarında keskin QR çizimi
export function drawQrCanvas(ctx, text, x, y, size, fg = '#1c1b1a', bg = '#ffffff') {
  const { size: n, data } = qrMatrix(text);
  const pad = 2;
  const cell = size / (n + pad * 2);
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, size, size);
  ctx.fillStyle = fg;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (data[r * n + c]) {
        ctx.fillRect(x + (c + pad) * cell, y + (r + pad) * cell, cell + 0.002, cell + 0.002);
      }
    }
  }
  ctx.restore();
}

export function makeQrFigure(text, px = 112) {
  const c = document.createElement('canvas');
  const dpr = Math.max(2, Math.min(3, (typeof devicePixelRatio !== 'undefined' && devicePixelRatio) || 1));
  c.width = Math.round(px * dpr);
  c.height = Math.round(px * dpr);
  c.style.width = `${px}px`;
  c.style.height = `${px}px`;
  c.className = 'g3d-qr';
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  drawQrCanvas(ctx, text, 0, 0, px);
  return c;
}
