import { EZ_CASH_NUMBER, Order } from '../types/store';
import { formatLkr } from './storage';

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
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function renderReceiptToDataUrl(order: Order): string {
  const width = 900;
  const extraCodeHeight = Math.max(0, order.redeemCodes.length - 1) * 44;
  const height = 1080 + extraCodeHeight;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Base dark background
  ctx.fillStyle = '#07090E';
  ctx.fillRect(0, 0, width, height);

  // Subtle top radial glow
  const glow = ctx.createRadialGradient(width * 0.5, 80, 20, width * 0.5, 80, 520);
  glow.addColorStop(0, 'rgba(59, 130, 246, 0.20)');
  glow.addColorStop(0.55, 'rgba(139, 92, 246, 0.10)');
  glow.addColorStop(1, 'rgba(7, 9, 14, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, 560);

  // Outer card frame
  const pad = 44;
  const cardX = pad;
  const cardY = pad;
  const cardW = width - pad * 2;
  const cardH = height - pad * 2;

  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.fillStyle = '#0F1420';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.35)';
  ctx.stroke();

  // Top accent bar inside card
  const barGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY);
  barGrad.addColorStop(0, '#3B82F6');
  barGrad.addColorStop(0.5, '#6366F1');
  barGrad.addColorStop(1, '#8B5CF6');
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
  ctx.clip();
  ctx.fillStyle = barGrad;
  ctx.fillRect(cardX, cardY, cardW, 8);
  ctx.restore();

  const innerX = cardX + 48;
  const innerW = cardW - 96;
  let y = cardY + 64;

  // Brand header
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 34px "Outfit", system-ui, sans-serif';
  ctx.fillText('REDEEM HUB LANKA', innerX, y);

  // Status chip on right
  const statusText = 'REDEEM SUCCESS';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  const statusMetrics = ctx.measureText(statusText);
  const chipW = statusMetrics.width + 32;
  const chipH = 34;
  const chipX = innerX + innerW - chipW;
  const chipY = y - 24;
  drawRoundedRect(ctx, chipX, chipY, chipW, chipH, 10);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.stroke();
  ctx.fillStyle = '#34D399';
  ctx.fillText(statusText, chipX + 16, chipY + 22);

  y += 28;
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Official Digital Voucher & Gift Card Receipt · Sri Lanka', innerX, y);

  y += 32;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(innerX, y);
  ctx.lineTo(innerX + innerW, y);
  ctx.stroke();

  // Package & Region Summary
  y += 44;
  ctx.fillStyle = '#60A5FA';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  const catLabel =
    order.category === 'freefire'
      ? `GARENA FREE FIRE · REGION: ${order.region.toUpperCase()}`
      : `GOOGLE PLAY STORE · REGION: ${order.region.toUpperCase()}`;
  ctx.fillText(catLabel, innerX, y);

  y += 36;
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 30px "Outfit", system-ui, sans-serif';
  ctx.fillText(order.productTitle, innerX, y);

  // Redeem Code Highlight Box
  y += 30;
  const codeBoxH = 128 + extraCodeHeight;
  drawRoundedRect(ctx, innerX, y, innerW, codeBoxH, 16);
  const codeBg = ctx.createLinearGradient(innerX, y, innerX + innerW, y + codeBoxH);
  codeBg.addColorStop(0, 'rgba(37, 99, 235, 0.14)');
  codeBg.addColorStop(1, 'rgba(139, 92, 246, 0.14)');
  ctx.fillStyle = codeBg;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
  ctx.stroke();

  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    order.redeemCodes.length > 1 ? 'ISSUED REDEEM CODES' : 'ISSUED REDEEM CODE',
    innerX + 24,
    y + 34
  );

  const codesToRender = order.redeemCodes.length > 0 ? order.redeemCodes : ['PENDING-CODE'];
  codesToRender.forEach((code, idx) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.fillText(code, innerX + 24, y + 78 + idx * 44);
  });

  y += codeBoxH + 38;

  // Detail Rows
  const targetLabel = order.category === 'freefire' ? 'Game ID (UID)' : 'Email Address';
  const targetValue =
    order.category === 'freefire'
      ? order.playerUid || 'N/A'
      : order.recipientEmail || order.buyerEmail;

  const rows: Array<{ label: string; value: string; highlight?: boolean }> = [
    { label: targetLabel, value: targetValue, highlight: true },
    { label: 'Order Price (LKR)', value: formatLkr(order.totalPriceLkr), highlight: true },
    { label: 'Order Count / Quantity', value: `Qty: ${order.quantity}` },
    { label: 'Order ID', value: order.id },
    { label: 'Payment Method', value: `eZ Cash (${EZ_CASH_NUMBER})` },
    { label: 'eZ Cash Reference', value: order.ezCashRef },
    { label: 'Buyer Name', value: order.buyerName },
    { label: 'WhatsApp Number', value: order.whatsappNumber },
    {
      label: 'Issued Timestamp',
      value: new Date(order.updatedAt || order.createdAt).toLocaleString('en-LK', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    },
  ];

  rows.forEach((row, index) => {
    const rowY = y + index * 46;
    ctx.fillStyle = '#94A3B8';
    ctx.font = '500 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(row.label, innerX, rowY);

    ctx.fillStyle = row.highlight ? '#F8FAFC' : '#CBD5E1';
    ctx.font = row.highlight
      ? '700 18px "JetBrains Mono", monospace'
      : '600 17px "JetBrains Mono", monospace';
    const valMetrics = ctx.measureText(row.value);
    ctx.fillText(row.value, innerX + innerW - valMetrics.width, rowY);

    if (index < rows.length - 1) {
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(innerX, rowY + 16);
      ctx.lineTo(innerX + innerW, rowY + 16);
      ctx.stroke();
    }
  });

  // Footer instructions
  const footerY = cardY + cardH - 76;
  drawRoundedRect(ctx, innerX, footerY - 22, innerW, 56, 12);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.stroke();

  const portalUrl =
    order.category === 'freefire'
      ? 'Redeem at: https://reward.ff.garena.com/'
      : 'Redeem at: https://play.google.com/redeem';
  ctx.fillStyle = '#A5B4FC';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText(portalUrl, innerX + 20, footerY + 11);

  return canvas.toDataURL('image/png');
}

export function downloadReceiptImage(order: Order): boolean {
  const dataUrl = renderReceiptToDataUrl(order);
  if (!dataUrl) return false;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `RedeemHubLanka-${order.id}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
