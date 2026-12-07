import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Printer,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { PRODUCTS, RITUAL_STEPS } from '../data/products';
import { ResilientImage } from './ResilientImage';
import {
  ReceiptSnapshot,
  exportLookbookPdf,
  exportReceiptPdf,
} from '../utils/pinkPdfGenerator';

interface PdfPreviewModalProps {
  mode: 'lookbook' | 'receipt' | null;
  receiptSnapshot: ReceiptSnapshot | null;
  onClose: () => void;
}

export function PdfPreviewModal({
  mode,
  receiptSnapshot,
  onClose,
}: PdfPreviewModalProps) {
  const [page, setPage] = useState<number>(1);
  const [zoomFull, setZoomFull] = useState<boolean>(false);
  const [exportState, setExportState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const totalPages = mode === 'lookbook' ? 4 : 1;

  useEffect(() => {
    if (mode) {
      setPage(1);
      setExportState('idle');
    }
  }, [mode]);

  useEffect(() => {
    if (!mode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (mode === 'lookbook') {
        if (e.key === 'ArrowRight') setPage((p) => Math.min(4, p + 1));
        if (e.key === 'ArrowLeft') setPage((p) => Math.max(1, p - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, onClose]);

  if (!mode) return null;

  const handleDownload = async () => {
    setExportState('loading');
    try {
      if (mode === 'lookbook') {
        await exportLookbookPdf();
      } else if (receiptSnapshot) {
        await exportReceiptPdf(receiptSnapshot);
      }
      setExportState('done');
      window.setTimeout(() => setExportState('idle'), 2000);
    } catch {
      setExportState('error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const skincareProducts = PRODUCTS.filter((p) => p.category === 'Skincare');
  const page3Products = PRODUCTS.filter((p) => p.category !== 'Skincare');

  return (
    <div
      className="pdf-modal-root fixed inset-0 z-50 flex flex-col bg-[#2D121D]/65 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'lookbook' ? 'Pink Lookbook PDF Preview' : 'Order Receipt PDF Preview'}
    >
      {/* Top Studio Toolbar (hidden during window.print) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[#FFF9FB] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display text-lg font-semibold text-[#2D121D] whitespace-nowrap">
            {mode === 'lookbook'
              ? 'Pink Lookbook PDF'
              : receiptSnapshot?.isConfirmedOrder
              ? `Order #${receiptSnapshot.orderNumber} Receipt`
              : 'Pink Quote PDF'}
          </span>
          <span className="font-mono-num text-xs text-[#704255] whitespace-nowrap">
            Page {page} of {totalPages}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'lookbook' && (
            <div className="flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[#FFF1F5] p-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                aria-label="Previous PDF page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2D121D] disabled:opacity-35 hover:bg-[#FFF9FB] cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              {[1, 2, 3, 4].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`font-mono-num h-8 w-8 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    page === p
                      ? 'bg-[#D63B74] text-[#FFF9FB]'
                      : 'text-[#704255] hover:bg-[#FFF9FB] hover:text-[#2D121D]'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(4, p + 1))}
                disabled={page === 4}
                aria-label="Next PDF page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#2D121D] disabled:opacity-35 hover:bg-[#FFF9FB] cursor-pointer disabled:cursor-default"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setZoomFull((z) => !z)}
            aria-label={zoomFull ? 'Fit page to screen' : 'Zoom to full size'}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-hairline)] bg-[#FFF1F5] px-3 text-xs font-medium text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer whitespace-nowrap"
          >
            {zoomFull ? (
              <>
                <ZoomOut className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                <span>Fit</span>
              </>
            ) : (
              <>
                <ZoomIn className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                <span>100%</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-3.5 text-xs font-medium text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={exportState === 'loading'}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#D63B74] px-4 text-xs font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {exportState === 'done' ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saved PDF</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {exportState === 'loading' ? 'Creating PDF...' : 'Download PDF'}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close PDF preview"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[#FFF9FB] text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {exportState === 'error' && (
        <div className="no-print bg-[#FDEBF1] px-6 py-2 text-center text-xs font-medium text-[#D63B74]">
          Could not generate the downloadable PDF file—please use the Print button to save as PDF.
        </div>
      )}

      {/* Paginated A4 Sheet Viewport */}
      <div className="print-sheet-scroll flex-1 overflow-y-auto p-4 sm:p-8">
        <div
          className={`mx-auto transition-all duration-200 ${
            zoomFull ? 'max-w-[820px]' : 'max-w-[660px]'
          }`}
        >
          {mode === 'lookbook' ? (
            <div className="print-pages space-y-8">
              {/* PAGE 1: COVER */}
              <article
                className={`print-page rounded-2xl border border-[#E8B8CA] bg-[#FFF9FB] p-6 sm:p-10 shadow-[0_24px_64px_rgba(45,18,29,0.3)] ${
                  page === 1 ? 'block' : 'hidden print:block'
                }`}
              >
                <div className="rounded-xl border border-[#E8B8CA] p-5 sm:p-8 flex flex-col justify-between min-h-[780px]">
                  <div className="rounded-xl bg-[#FFF1F5] px-6 py-6 text-center">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D63B74]">
                      Seoul Pink Atelier · Hanbang Botanicals
                    </p>
                    <h2 className="font-display mt-2 text-4xl font-semibold text-[#2D121D]">
                      Beauty of Joseon
                    </h2>
                    <p className="font-display mt-1 text-lg italic text-[#704255]">
                      Soft glass skin, bottled in blush.
                    </p>
                  </div>

                  <div className="my-6 aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#E8B8CA] bg-[#FDEBF1]">
                    <ResilientImage
                      src="/src/assets/images/hero_pink_kbeauty_1796673616405.jpg"
                      alt="Beauty of Joseon Seoul Pink Atelier Collection"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-semibold text-[#2D121D]">
                      The Pink Edit · 2026 Catalog
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#704255]">
                      Cushiony Korean skincare and dewy strawberry-milk cosmetics crafted with 68% fermented rice water, cherry blossom extract, and barrier-loving ceramides.
                    </p>

                    <div className="mt-5 grid grid-cols-3 gap-3">
                      <div className="rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#D63B74]">
                          01 · Skincare
                        </p>
                        <p className="font-display mt-1 text-sm font-semibold text-[#2D121D]">
                          Rice &amp; Berry Glow
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#D63B74]">
                          02 · Color &amp; UV
                        </p>
                        <p className="font-display mt-1 text-sm font-semibold text-[#2D121D]">
                          Lip &amp; Pearl Base
                        </p>
                      </div>
                      <div className="rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-3">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#D63B74]">
                          03 · Gift Set
                        </p>
                        <p className="font-display mt-1 text-sm font-semibold text-[#2D121D]">
                          Code PINK10 (10%)
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E8B8CA] pt-3 text-xs text-[#704255]">
                    <span>Beauty of Joseon · Seoul Pink Atelier</span>
                    <span className="font-mono-num">Page 01 / 04</span>
                  </div>
                </div>
              </article>

              {/* PAGE 2: SKINCARE SPOTLIGHT */}
              <article
                className={`print-page rounded-2xl border border-[#E8B8CA] bg-[#FFF9FB] p-6 sm:p-10 shadow-[0_24px_64px_rgba(45,18,29,0.3)] ${
                  page === 2 ? 'block' : 'hidden print:block'
                }`}
              >
                <div className="rounded-xl border border-[#E8B8CA] p-5 sm:p-8 flex flex-col justify-between min-h-[780px]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D63B74]">
                      Chapter 01 · Skincare &amp; Barrier Care
                    </p>
                    <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#2D121D]">
                      Fermented Hydration Icons
                    </h2>

                    <div className="mt-6 space-y-5">
                      {skincareProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-4 sm:p-5"
                        >
                          <div className="grid gap-5 sm:grid-cols-12 sm:items-center">
                            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#FDEBF1] sm:col-span-5">
                              <ResilientImage
                                src={prod.image}
                                alt={prod.imageAlt}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="sm:col-span-7">
                              <p className="text-[11px] font-medium uppercase tracking-wider text-[#D63B74]">
                                {prod.category} · {prod.koreanName} · {prod.volumeLabel}
                              </p>
                              <div className="mt-1 flex items-baseline justify-between gap-2">
                                <h3 className="font-display text-xl font-semibold text-[#2D121D]">
                                  {prod.name}
                                </h3>
                                <span className="font-mono-num text-base font-semibold text-[#D63B74]">
                                  ${prod.variants[0].price.toFixed(2)}
                                </span>
                              </div>
                              <p className="mt-2 text-xs leading-relaxed text-[#704255]">
                                {prod.description}
                              </p>
                              <p className="mt-3 text-xs font-medium text-[#2D121D]">
                                Botanicals: {prod.keyBotanicals.join(' · ')}
                              </p>
                              <p className="mt-1 text-xs text-[#704255]">
                                Sizes: {prod.variants.map((v) => `${v.label} ($${v.price})`).join(' | ')}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E8B8CA] pt-3 text-xs text-[#704255]">
                    <span>Beauty of Joseon · Seoul Pink Atelier</span>
                    <span className="font-mono-num">Page 02 / 04</span>
                  </div>
                </div>
              </article>

              {/* PAGE 3: COLOR, BASE, SPF & GIFT SET */}
              <article
                className={`print-page rounded-2xl border border-[#E8B8CA] bg-[#FFF9FB] p-6 sm:p-10 shadow-[0_24px_64px_rgba(45,18,29,0.3)] ${
                  page === 3 ? 'block' : 'hidden print:block'
                }`}
              >
                <div className="rounded-xl border border-[#E8B8CA] p-5 sm:p-8 flex flex-col justify-between min-h-[780px]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D63B74]">
                      Chapter 02 · Color, UV &amp; Gifting
                    </p>
                    <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#2D121D]">
                      Lip Glaze, Cushions &amp; Gift Box
                    </h2>

                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {page3Products.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex flex-col justify-between rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-3.5"
                        >
                          <div>
                            <div className="aspect-[4/3] overflow-hidden rounded-lg bg-[#FDEBF1]">
                              <ResilientImage
                                src={prod.image}
                                alt={prod.imageAlt}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <p className="mt-3 text-[10px] font-semibold uppercase tracking-wider text-[#D63B74]">
                              {prod.category} · {prod.volumeLabel}
                            </p>
                            <div className="mt-0.5 flex items-baseline justify-between gap-2">
                              <h3 className="font-display text-base font-semibold text-[#2D121D]">
                                {prod.name}
                              </h3>
                              <span className="font-mono-num text-sm font-semibold text-[#D63B74]">
                                ${prod.variants[0].price.toFixed(2)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#704255]">
                              {prod.tagline}
                            </p>
                          </div>

                          <div className="mt-3 border-t border-[#E8B8CA] pt-2.5">
                            {prod.variants.some((v) => v.swatchHex) ? (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {prod.variants.map((v) => (
                                  <span
                                    key={v.id}
                                    className="inline-flex items-center gap-1 text-[10px] text-[#2D121D]"
                                  >
                                    {v.swatchHex && (
                                      <span
                                        className="inline-block h-2.5 w-2.5 rounded-full border border-[#2D121D]/25"
                                        style={{ backgroundColor: v.swatchHex }}
                                      />
                                    )}
                                    <span>{v.label}</span>
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-[11px] text-[#704255]">
                                {prod.variants.map((v) => `${v.label} ($${v.price})`).join(' · ')}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E8B8CA] pt-3 text-xs text-[#704255]">
                    <span>Beauty of Joseon · Seoul Pink Atelier</span>
                    <span className="font-mono-num">Page 03 / 04</span>
                  </div>
                </div>
              </article>

              {/* PAGE 4: 4-STEP RITUAL */}
              <article
                className={`print-page rounded-2xl border border-[#E8B8CA] bg-[#FFF9FB] p-6 sm:p-10 shadow-[0_24px_64px_rgba(45,18,29,0.3)] ${
                  page === 4 ? 'block' : 'hidden print:block'
                }`}
              >
                <div className="rounded-xl border border-[#E8B8CA] p-5 sm:p-8 flex flex-col justify-between min-h-[780px]">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D63B74]">
                      Chapter 03 · Morning &amp; Evening Guide
                    </p>
                    <h2 className="font-display mt-1.5 text-3xl font-semibold text-[#2D121D]">
                      The 4-Step Pink Glass-Skin Ritual
                    </h2>
                    <p className="mt-2 text-sm text-[#704255]">
                      Gentle, weightless layers designed to cushion moisture without heaviness.
                    </p>

                    <div className="mt-6 space-y-3.5">
                      {RITUAL_STEPS.map((step) => {
                        const prod =
                          PRODUCTS.find((p) => p.id === step.productId) ??
                          PRODUCTS[0];
                        return (
                          <div
                            key={step.stepNumber}
                            className="flex gap-4 rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-4"
                          >
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FAD1E1] font-mono-num text-sm font-bold text-[#D63B74]">
                              {step.stepNumber}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h3 className="font-display text-lg font-semibold text-[#2D121D]">
                                  {step.stepTitle}
                                </h3>
                                <span className="text-xs font-medium text-[#D63B74]">
                                  {prod.name} · ${prod.variants[0].price}
                                </span>
                              </div>
                              <p className="mt-1 text-xs leading-relaxed text-[#704255]">
                                {step.technique}
                              </p>
                              <p className="mt-1.5 text-[11px] italic text-[#2D121D]">
                                Texture: {step.textureNote}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-6 rounded-xl border border-[#D63B74] bg-[#FDEBF1] p-5">
                      <p className="font-display text-lg font-semibold text-[#2D121D]">
                        Seoul Atelier Offer · Code PINK10
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#704255]">
                        Enjoy 10% off your first Seoul Pink Atelier order with code{' '}
                        <strong className="text-[#2D121D]">PINK10</strong>, plus complimentary express shipping and a quilted pink silk vanity pouch on all orders over $45.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E8B8CA] pt-3 text-xs text-[#704255]">
                    <span>Beauty of Joseon · Seoul Pink Atelier</span>
                    <span className="font-mono-num">Page 04 / 04</span>
                  </div>
                </div>
              </article>
            </div>
          ) : (
            receiptSnapshot && (
              <article className="print-page rounded-2xl border border-[#E8B8CA] bg-[#FFF9FB] p-6 sm:p-10 shadow-[0_24px_64px_rgba(45,18,29,0.3)]">
                <div className="rounded-xl border border-[#E8B8CA] p-5 sm:p-8 flex flex-col justify-between min-h-[760px]">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-[#FFF1F5] p-5">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D63B74]">
                          {receiptSnapshot.isConfirmedOrder
                            ? 'Official Order Receipt'
                            : 'Pink Atelier Wishlist & Quote'}
                        </p>
                        <h2 className="font-display mt-1 text-3xl font-semibold text-[#2D121D]">
                          Beauty of Joseon
                        </h2>
                        <p className="text-xs text-[#704255]">Seoul Pink Atelier</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono-num text-sm font-semibold text-[#2D121D]">
                          {receiptSnapshot.isConfirmedOrder
                            ? `Order #${receiptSnapshot.orderNumber}`
                            : 'Quote Preview'}
                        </p>
                        <p className="mt-0.5 text-xs text-[#704255]">
                          {receiptSnapshot.dateLabel}
                        </p>
                      </div>
                    </div>

                    {receiptSnapshot.isConfirmedOrder && (
                      <div className="mt-5 grid gap-3 rounded-xl border border-[#E8B8CA] bg-[#FDEBF1] p-4 text-xs sm:grid-cols-2">
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-[#D63B74]">
                            Recipient
                          </p>
                          <p className="mt-1 font-medium text-[#2D121D]">
                            {receiptSnapshot.customerName || 'Guest'}
                          </p>
                          <p className="text-[#704255]">
                            {receiptSnapshot.customerAddress}, {receiptSnapshot.customerPostal}
                          </p>
                        </div>
                        <div>
                          <p className="font-semibold uppercase tracking-wider text-[#D63B74]">
                            Contact &amp; Payment
                          </p>
                          <p className="mt-1 text-[#2D121D]">
                            {receiptSnapshot.customerContact}
                          </p>
                          <p className="text-[#704255]">
                            {receiptSnapshot.paymentMethod === 'cod'
                              ? 'Cash on Delivery'
                              : 'Express Card'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Itemized Table */}
                    <div className="mt-6">
                      <div className="grid grid-cols-12 rounded-lg bg-[#FAD1E1] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#2D121D]">
                        <span className="col-span-6">Product &amp; Shade</span>
                        <span className="col-span-2 text-center">Qty</span>
                        <span className="col-span-2 text-right">Unit</span>
                        <span className="col-span-2 text-right">Total</span>
                      </div>

                      <div className="divide-y divide-[#E8B8CA]">
                        {receiptSnapshot.items.map((item, i) => (
                          <div
                            key={`${item.name}-${i}`}
                            className="grid grid-cols-12 items-center px-4 py-3.5 text-sm"
                          >
                            <div className="col-span-6 pr-2">
                              <p className="font-semibold text-[#2D121D]">
                                {item.name}
                              </p>
                              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#704255]">
                                {item.swatchHex && (
                                  <span
                                    className="inline-block h-2.5 w-2.5 rounded-full border border-[#2D121D]/25"
                                    style={{ backgroundColor: item.swatchHex }}
                                  />
                                )}
                                <span>{item.variantLabel}</span>
                              </p>
                            </div>
                            <span className="font-mono-num col-span-2 text-center text-xs text-[#2D121D]">
                              {item.qty}
                            </span>
                            <span className="font-mono-num col-span-2 text-right text-xs text-[#704255]">
                              ${item.price.toFixed(2)}
                            </span>
                            <span className="font-mono-num col-span-2 text-right font-semibold text-[#2D121D]">
                              ${(item.price * item.qty).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Totals Box */}
                    <div className="mt-6 flex justify-end">
                      <div className="w-full max-w-xs space-y-2 rounded-xl border border-[#E8B8CA] bg-[#FFF1F5] p-4 text-sm">
                        <div className="flex justify-between text-[#704255]">
                          <span>Subtotal</span>
                          <span className="font-mono-num text-[#2D121D]">
                            ${receiptSnapshot.subtotal.toFixed(2)}
                          </span>
                        </div>
                        {receiptSnapshot.promoApplied && (
                          <div className="flex justify-between text-[#D63B74]">
                            <span>Promo (PINK10)</span>
                            <span className="font-mono-num">
                              -${receiptSnapshot.discount.toFixed(2)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between text-[#704255]">
                          <span>Seoul Express Shipping</span>
                          <span className="font-mono-num text-[#2D121D]">
                            {receiptSnapshot.shippingFee === 0
                              ? 'Free'
                              : `$${receiptSnapshot.shippingFee.toFixed(2)}`}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-[#E8B8CA] pt-2.5 text-base font-semibold text-[#D63B74]">
                          <span>
                            {receiptSnapshot.isConfirmedOrder
                              ? 'Total Paid'
                              : 'Estimated Total'}
                          </span>
                          <span className="font-mono-num">
                            ${receiptSnapshot.total.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="font-display mt-8 border-t border-[#E8B8CA] pt-4 text-center text-sm italic text-[#704255]">
                    Thank you for choosing Beauty of Joseon · Wrapped with love in Seoul.
                  </p>
                </div>
              </article>
            )
          )}
        </div>
      </div>
    </div>
  );
}
