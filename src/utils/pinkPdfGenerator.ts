import { jsPDF } from 'jspdf';
import { PRODUCTS, RITUAL_STEPS } from '../data/products';

export interface ReceiptItemSnapshot {
  name: string;
  variantLabel: string;
  swatchHex?: string;
  price: number;
  qty: number;
}

export interface ReceiptSnapshot {
  isConfirmedOrder: boolean;
  orderNumber: string;
  dateLabel: string;
  customerName?: string;
  customerContact?: string;
  customerAddress?: string;
  customerPostal?: string;
  paymentMethod?: 'card' | 'cod';
  promoApplied: boolean;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: ReceiptItemSnapshot[];
}

const COLORS = {
  canvas: '#FFF9FB',
  veil: '#FFF1F5',
  card: '#FDEBF1',
  sakura: '#FAD1E1',
  ink: '#2D121D',
  muted: '#704255',
  berry: '#D63B74',
  border: '#E8B8CA',
  white: '#FFFFFF',
};

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function setFill(doc: jsPDF, hex: string) {
  const [r, g, b] = hexToRgb(hex);
  doc.setFillColor(r, g, b);
}

function setDraw(doc: jsPDF, hex: string) {
  const [r, g, b] = hexToRgb(hex);
  doc.setDrawColor(r, g, b);
}

function setText(doc: jsPDF, hex: string) {
  const [r, g, b] = hexToRgb(hex);
  doc.setTextColor(r, g, b);
}

async function loadImageAsJpegDataUrl(src: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxWidth = 1000;
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.fillStyle = '#FDEAF0';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawPageBackdrop(doc: jsPDF, pageNum: number, totalPages: number) {
  setFill(doc, COLORS.canvas);
  doc.rect(0, 0, 210, 297, 'F');

  // Delicate outer rose frame
  setDraw(doc, COLORS.border);
  doc.setLineWidth(0.35);
  doc.roundedRect(10, 10, 190, 277, 4, 4, 'S');

  // Quiet editorial footer
  setDraw(doc, COLORS.border);
  doc.line(18, 276, 192, 276);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, COLORS.muted);
  doc.text('Beauty of Joseon  ·  Seoul Pink Atelier Lookbook', 18, 282);
  doc.text(
    `Page ${String(pageNum).padStart(2, '0')} / ${String(totalPages).padStart(2, '0')}`,
    192,
    282,
    { align: 'right' }
  );
}

export async function exportLookbookPdf(): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const heroSrc = '/src/assets/images/hero_pink_kbeauty_1796673616405.jpg';
  const uniqueUrls = Array.from(
    new Set([heroSrc, ...PRODUCTS.map((p) => p.image)])
  );
  const loadedEntries = await Promise.all(
    uniqueUrls.map(async (url) => [url, await loadImageAsJpegDataUrl(url)] as const)
  );
  const imageMap = new Map<string, string | null>(loadedEntries);

  // ------------------------------------------------------------------
  // PAGE 1: EDITORIAL COVER
  // ------------------------------------------------------------------
  drawPageBackdrop(doc, 1, 4);

  // Soft blush top ribbon band
  setFill(doc, COLORS.veil);
  doc.roundedRect(16, 16, 178, 42, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  setText(doc, COLORS.berry);
  doc.text('SEOUL PINK ATELIER  ·  HANBANG BOTANICALS', 105, 27, {
    align: 'center',
  });

  doc.setFont('times', 'bold');
  doc.setFontSize(28);
  setText(doc, COLORS.ink);
  doc.text('Beauty of Joseon', 105, 40, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(14);
  setText(doc, COLORS.muted);
  doc.text('Soft glass skin, bottled in blush.', 105, 49, {
    align: 'center',
  });

  // Hero 4:3 Image Frame (166 x 124.5 mm)
  const heroData = imageMap.get(heroSrc);
  setFill(doc, COLORS.card);
  setDraw(doc, COLORS.border);
  doc.roundedRect(22, 66, 166, 124.5, 4, 4, 'FD');
  if (heroData) {
    doc.addImage(heroData, 'JPEG', 23.5, 67.5, 163, 121.5);
  }

  // Editorial intro copy
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  setText(doc, COLORS.ink);
  doc.text('The Pink Edit · 2026 Collection', 22, 204);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  setText(doc, COLORS.muted);
  const introLines = doc.splitTextToSize(
    'Cushiony Korean skincare and dewy strawberry-milk cosmetics crafted with 68% fermented rice water, cherry blossom extract, and barrier-loving ceramides. Every formula is dermatologist tested for sensitive skin and layered for weightless radiance.',
    166
  );
  doc.text(introLines, 22, 212);

  // 3 Highlight Summary Cards
  const highlights = [
    { label: '01 · SKINCARE', title: 'Rice & Berry Hydration', sub: 'Serum & Cloud Cream' },
    { label: '02 · COLOR & BASE', title: 'Dewy Shades & SPF', sub: 'Lip Glaze, Cushion, Sun Milk' },
    { label: '03 · GIFTING', title: '4-Piece Atelier Box', sub: 'Use code PINK10 for 10% off' },
  ];
  highlights.forEach((h, i) => {
    const x = 22 + i * 57;
    setFill(doc, COLORS.veil);
    setDraw(doc, COLORS.border);
    doc.roundedRect(x, 236, 52, 28, 3, 3, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setText(doc, COLORS.berry);
    doc.text(h.label, x + 4, 243);
    doc.setFont('times', 'bold');
    doc.setFontSize(10.5);
    setText(doc, COLORS.ink);
    doc.text(h.title, x + 4, 251);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    setText(doc, COLORS.muted);
    doc.text(h.sub, x + 4, 258);
  });

  // ------------------------------------------------------------------
  // PAGE 2: SKINCARE & HYDRATION SPOTLIGHT
  // ------------------------------------------------------------------
  doc.addPage();
  drawPageBackdrop(doc, 2, 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, COLORS.berry);
  doc.text('CHAPTER 01  ·  SKINCARE & BARRIER CARE', 18, 22);

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  setText(doc, COLORS.ink);
  doc.text('Fermented Hydration Icons', 18, 31);

  const skincareProducts = PRODUCTS.filter((p) => p.category === 'Skincare');
  skincareProducts.forEach((prod, idx) => {
    const yTop = 42 + idx * 114;
    setFill(doc, COLORS.veil);
    setDraw(doc, COLORS.border);
    doc.roundedRect(18, yTop, 174, 104, 4, 4, 'FD');

    const imgData = imageMap.get(prod.image);
    setFill(doc, COLORS.card);
    doc.roundedRect(24, yTop + 8, 76, 57, 3, 3, 'F');
    if (imgData) {
      doc.addImage(imgData, 'JPEG', 25, yTop + 9, 74, 55);
    }

    // Right column details
    const rx = 107;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, COLORS.berry);
    doc.text(`${prod.category.toUpperCase()}  ·  ${prod.volumeLabel}`, rx, yTop + 13);

    doc.setFont('times', 'bold');
    doc.setFontSize(15);
    setText(doc, COLORS.ink);
    doc.text(prod.name, rx, yTop + 21);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    setText(doc, COLORS.berry);
    doc.text(`$${prod.variants[0].price.toFixed(2)}`, rx, yTop + 29);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    setText(doc, COLORS.muted);
    const descLines = doc.splitTextToSize(prod.description, 78);
    doc.text(descLines, rx, yTop + 37);

    // Botanicals & Variants strip at bottom of card
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, COLORS.ink);
    doc.text(
      `Key Botanicals: ${prod.keyBotanicals.join(' · ')}`,
      24,
      yTop + 76
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    setText(doc, COLORS.muted);
    const variantSummary = prod.variants
      .map((v) => `${v.label} ($${v.price})`)
      .join('   |   ');
    doc.text(`Available Sizes: ${variantSummary}`, 24, yTop + 84);
    doc.text(
      `Suitability: ${prod.skinTypes}  ·  Rated ${prod.rating.toFixed(1)}/5 (${prod.reviewCount} reviews)`,
      24,
      yTop + 92
    );
  });

  // ------------------------------------------------------------------
  // PAGE 3: COLOR, BASE, SPF & GIFT SET (2x2 GRID)
  // ------------------------------------------------------------------
  doc.addPage();
  drawPageBackdrop(doc, 3, 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, COLORS.berry);
  doc.text('CHAPTER 02  ·  COLOR, UV & GIFTING', 18, 22);

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  setText(doc, COLORS.ink);
  doc.text('Lip Glaze, Cushions & Gift Box', 18, 31);

  const page3Products = PRODUCTS.filter((p) => p.category !== 'Skincare');
  page3Products.forEach((prod, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 18 + col * 90;
    const y = 40 + row * 115;
    const w = 84;
    const h = 108;

    setFill(doc, COLORS.veil);
    setDraw(doc, COLORS.border);
    doc.roundedRect(x, y, w, h, 3.5, 3.5, 'FD');

    const imgData = imageMap.get(prod.image);
    setFill(doc, COLORS.card);
    doc.roundedRect(x + 5, y + 5, w - 10, 52, 2.5, 2.5, 'F');
    if (imgData) {
      doc.addImage(imgData, 'JPEG', x + 6, y + 6, w - 12, 50);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    setText(doc, COLORS.berry);
    doc.text(`${prod.category.toUpperCase()} · ${prod.volumeLabel}`, x + 5, y + 64);

    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    setText(doc, COLORS.ink);
    doc.text(prod.name, x + 5, y + 71);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    setText(doc, COLORS.berry);
    doc.text(`$${prod.variants[0].price.toFixed(2)}`, x + w - 5, y + 71, {
      align: 'right',
    });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    setText(doc, COLORS.muted);
    const tagLines = doc.splitTextToSize(prod.tagline, w - 10);
    doc.text(tagLines, x + 5, y + 77);

    // Shade Swatches or Option Summary
    const hasSwatches = prod.variants.some((v) => Boolean(v.swatchHex));
    if (hasSwatches) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      setText(doc, COLORS.ink);
      doc.text('Shades:', x + 5, y + 92);

      prod.variants.slice(0, 4).forEach((v, sIdx) => {
        const sx = x + 20 + sIdx * 15;
        if (v.swatchHex) {
          setFill(doc, v.swatchHex);
          setDraw(doc, COLORS.ink);
          doc.setLineWidth(0.2);
          doc.circle(sx, y + 91, 2.4, 'FD');
        }
      });

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.2);
      setText(doc, COLORS.muted);
      const shadeNames = prod.variants.map((v) => v.label).join(' · ');
      const shadeLines = doc.splitTextToSize(shadeNames, w - 10);
      doc.text(shadeLines, x + 5, y + 98);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      setText(doc, COLORS.ink);
      const optNames = prod.variants
        .map((v) => `${v.label} ($${v.price})`)
        .join(' · ');
      const optLines = doc.splitTextToSize(`Options: ${optNames}`, w - 10);
      doc.text(optLines, x + 5, y + 92);
    }
  });

  // ------------------------------------------------------------------
  // PAGE 4: 4-STEP GLASS SKIN RITUAL & PROMO OFFER
  // ------------------------------------------------------------------
  doc.addPage();
  drawPageBackdrop(doc, 4, 4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, COLORS.berry);
  doc.text('CHAPTER 03  ·  MORNING & EVENING GUIDE', 18, 22);

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  setText(doc, COLORS.ink);
  doc.text('The 4-Step Pink Glass-Skin Ritual', 18, 31);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, COLORS.muted);
  doc.text(
    'Korean skincare focuses on gentle, weightless layers that cushion moisture without heaviness.',
    18,
    38
  );

  RITUAL_STEPS.forEach((step, idx) => {
    const prod = PRODUCTS.find((p) => p.id === step.productId) ?? PRODUCTS[0];
    const y = 47 + idx * 45;

    setFill(doc, COLORS.veil);
    setDraw(doc, COLORS.border);
    doc.roundedRect(18, y, 174, 39, 3.5, 3.5, 'FD');

    // Step number badge
    setFill(doc, COLORS.sakura);
    doc.roundedRect(24, y + 7, 14, 14, 2.5, 2.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    setText(doc, COLORS.berry);
    doc.text(step.stepNumber, 31, y + 16, { align: 'center' });

    doc.setFont('times', 'bold');
    doc.setFontSize(13.5);
    setText(doc, COLORS.ink);
    doc.text(step.stepTitle, 44, y + 12);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, COLORS.berry);
    doc.text(
      `${step.timing}  ·  ${prod.name} ($${prod.variants[0].price})`,
      44,
      y + 18
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    setText(doc, COLORS.muted);
    const techLines = doc.splitTextToSize(step.technique, 140);
    doc.text(techLines, 44, y + 25);

    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    setText(doc, COLORS.ink);
    doc.text(`Texture: ${step.textureNote}`, 44, y + 34.5);
  });

  // Bottom Promo & Shipping Callout Box
  setFill(doc, COLORS.card);
  setDraw(doc, COLORS.berry);
  doc.setLineWidth(0.5);
  doc.roundedRect(18, 232, 174, 34, 4, 4, 'FD');

  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  setText(doc, COLORS.ink);
  doc.text('Seoul Atelier Offer · Code PINK10', 26, 244);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, COLORS.muted);
  doc.text(
    'Enjoy 10% off your first Seoul Pink Atelier order with code PINK10, plus complimentary',
    26,
    252
  );
  doc.text(
    'express shipping and a quilted pink silk vanity pouch on all orders over $45.',
    26,
    258
  );

  doc.save('Beauty-of-Joseon-Pink-Lookbook.pdf');
}

export async function exportReceiptPdf(receipt: ReceiptSnapshot): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Full Blush Canvas & Border
  setFill(doc, COLORS.canvas);
  doc.rect(0, 0, 210, 297, 'F');
  setDraw(doc, COLORS.border);
  doc.setLineWidth(0.35);
  doc.roundedRect(12, 12, 186, 273, 4, 4, 'S');

  // Header Band
  setFill(doc, COLORS.veil);
  doc.roundedRect(18, 18, 174, 34, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, COLORS.berry);
  doc.text(
    receipt.isConfirmedOrder
      ? 'OFFICIAL ORDER RECEIPT'
      : 'PINK ATELIER WISHLIST & PRICE QUOTE',
    26,
    28
  );

  doc.setFont('times', 'bold');
  doc.setFontSize(22);
  setText(doc, COLORS.ink);
  doc.text('Beauty of Joseon', 26, 39);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  setText(doc, COLORS.muted);
  doc.text('Seoul Pink Atelier', 26, 46);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  setText(doc, COLORS.ink);
  doc.text(
    receipt.isConfirmedOrder ? `Order #${receipt.orderNumber}` : 'Quote Preview',
    184,
    33,
    { align: 'right' }
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  setText(doc, COLORS.muted);
  doc.text(receipt.dateLabel, 184, 40, { align: 'right' });

  // Customer / Shipping Info Box (when available)
  let tableStartY = 62;
  if (receipt.isConfirmedOrder) {
    setFill(doc, COLORS.card);
    setDraw(doc, COLORS.border);
    doc.roundedRect(18, 58, 174, 28, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    setText(doc, COLORS.berry);
    doc.text('SHIPPING & PAYMENT SUMMARY', 24, 65);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    setText(doc, COLORS.ink);
    doc.text(`Recipient: ${receipt.customerName || 'Guest'}`, 24, 72);
    doc.text(
      `Address: ${receipt.customerAddress || 'Seoul Express'}, ${receipt.customerPostal || ''}`,
      24,
      78
    );

    doc.text(
      `Contact: ${receipt.customerContact || '—'}`,
      120,
      72
    );
    doc.text(
      `Payment: ${receipt.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Express Card'}`,
      120,
      78
    );
    tableStartY = 94;
  }

  // Table Header
  setFill(doc, COLORS.sakura);
  doc.roundedRect(18, tableStartY, 174, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  setText(doc, COLORS.ink);
  doc.text('ITEM & SHADE / EDITION', 24, tableStartY + 6.5);
  doc.text('QTY', 132, tableStartY + 6.5, { align: 'center' });
  doc.text('UNIT', 156, tableStartY + 6.5, { align: 'right' });
  doc.text('TOTAL', 186, tableStartY + 6.5, { align: 'right' });

  let y = tableStartY + 18;
  receipt.items.forEach((item) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    setText(doc, COLORS.ink);
    doc.text(item.name, 24, y);

    if (item.swatchHex) {
      setFill(doc, item.swatchHex);
      setDraw(doc, COLORS.ink);
      doc.setLineWidth(0.18);
      doc.circle(26, y + 4.3, 1.8, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      setText(doc, COLORS.muted);
      doc.text(item.variantLabel, 30, y + 5.5);
    } else {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      setText(doc, COLORS.muted);
      doc.text(item.variantLabel, 24, y + 5.5);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    setText(doc, COLORS.ink);
    doc.text(String(item.qty), 132, y + 2, { align: 'center' });
    doc.text(`$${item.price.toFixed(2)}`, 156, y + 2, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(`$${(item.price * item.qty).toFixed(2)}`, 186, y + 2, {
      align: 'right',
    });

    setDraw(doc, COLORS.border);
    doc.setLineWidth(0.2);
    doc.line(18, y + 9.5, 192, y + 9.5);
    y += 15;
  });

  // Totals Card
  const totalsY = Math.min(230, y + 6);
  setFill(doc, COLORS.veil);
  setDraw(doc, COLORS.border);
  doc.roundedRect(108, totalsY, 84, receipt.promoApplied ? 40 : 33, 3, 3, 'FD');

  let ty = totalsY + 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  setText(doc, COLORS.muted);
  doc.text('Subtotal', 114, ty);
  setText(doc, COLORS.ink);
  doc.text(`$${receipt.subtotal.toFixed(2)}`, 186, ty, { align: 'right' });

  if (receipt.promoApplied) {
    ty += 7;
    setText(doc, COLORS.berry);
    doc.text('Promo (PINK10 · 10% off)', 114, ty);
    doc.text(`-$${receipt.discount.toFixed(2)}`, 186, ty, { align: 'right' });
  }

  ty += 7;
  setText(doc, COLORS.muted);
  doc.text('Seoul Express Shipping', 114, ty);
  setText(doc, COLORS.ink);
  doc.text(
    receipt.shippingFee === 0 ? 'Free' : `$${receipt.shippingFee.toFixed(2)}`,
    186,
    ty,
    { align: 'right' }
  );

  ty += 4;
  setDraw(doc, COLORS.border);
  doc.line(114, ty, 186, ty);

  ty += 7;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  setText(doc, COLORS.berry);
  doc.text(receipt.isConfirmedOrder ? 'Total Paid' : 'Estimated Total', 114, ty);
  doc.text(`$${receipt.total.toFixed(2)}`, 186, ty, { align: 'right' });

  // Footer Thank You Note
  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  setText(doc, COLORS.muted);
  doc.text(
    'Thank you for choosing Beauty of Joseon · Wrapped with love in Seoul.',
    105,
    276,
    { align: 'center' }
  );

  const fileName = receipt.isConfirmedOrder
    ? `Order-${receipt.orderNumber}-Receipt.pdf`
    : 'Beauty-of-Joseon-Pink-Quote.pdf';
  doc.save(fileName);
}
