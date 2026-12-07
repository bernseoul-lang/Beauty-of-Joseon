import { useEffect, useState } from 'react';
import { ChevronDown, Minus, Plus, X } from 'lucide-react';
import { Product, ProductVariant } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface QuickViewModalProps {
  product: Product | null;
  initialVariantId?: string;
  onClose: () => void;
  onAddToBag: (product: Product, variant: ProductVariant, qty: number) => void;
}

export function QuickViewModal({
  product,
  initialVariantId,
  onClose,
  onAddToBag,
}: QuickViewModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [showIngredients, setShowIngredients] = useState<boolean>(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(initialVariantId || product.variants[0].id);
      setQty(1);
      setShowIngredients(false);
    }
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const handleConfirmAdd = () => {
    onAddToBag(product, selectedVariant, qty);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
    >
      <div
        className="fixed inset-0 bg-[#2D121D]/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 grid w-full max-w-4xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[#FFF9FB] shadow-[0_28px_72px_rgba(45,18,29,0.22)] md:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[#FFF9FB]/90 text-[#2D121D] transition-colors hover:bg-[#FDEBF1] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left Column: 4:3 Studio Visual + Botanical Notes */}
        <div className="flex flex-col justify-between bg-[#FFF1F5] p-6 sm:p-8">
          <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[#FDEAF0]">
            <ResilientImage
              src={product.image}
              alt={product.imageAlt}
              fallbackTitle={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="mt-6 space-y-3 border-t border-[var(--border-hairline)] pt-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#704255]">
              Key Korean Botanicals
            </p>
            <p className="text-sm font-medium text-[#2D121D]">
              {product.keyBotanicals.join(' · ')}
            </p>
            <p className="text-xs text-[#704255]">
              {product.skinTypes} · {product.volumeLabel}
            </p>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#704255]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.koreanName}</span>
            </div>

            <h2
              id="quick-view-title"
              className="font-display mt-2 text-2xl font-semibold tracking-tight text-[#2D121D] sm:text-3xl text-balance"
            >
              {product.name}
            </h2>

            <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
              <span className="font-mono-num text-2xl font-semibold text-[#2D121D]">
                ${selectedVariant.price.toFixed(2)}
              </span>
              <span className="font-mono-num text-sm text-[#704255]">
                ★ {product.rating.toFixed(1)} · {product.reviewCount} reviews
              </span>
            </div>

            <p className="mt-4 text-[15px] leading-relaxed text-[#704255]">
              {product.description}
            </p>

            {/* Variant / Shade Selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-medium text-[#704255]">
                <span>Select Shade / Size</span>
                <span className="text-[#2D121D]">{selectedVariant.label}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const isActive = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      aria-pressed={isActive}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74] ${
                        isActive
                          ? 'border-[#D63B74] bg-[#FDEBF1] text-[#2D121D]'
                          : 'border-[var(--border-hairline)] bg-[#FFF9FB] text-[#704255] hover:border-[var(--border-strong)] hover:text-[#2D121D]'
                      }`}
                    >
                      {variant.swatchHex && (
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-[#2D121D]/20 shrink-0"
                          style={{ backgroundColor: variant.swatchHex }}
                          aria-hidden="true"
                        />
                      )}
                      <span className="whitespace-nowrap">{variant.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Full Ingredients Accordion */}
            <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
              <button
                type="button"
                onClick={() => setShowIngredients((prev) => !prev)}
                className="flex w-full items-center justify-between text-left text-sm font-medium text-[#2D121D] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
                aria-expanded={showIngredients}
              >
                <span>Full Ingredient List</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#704255] transition-transform duration-200 ${
                    showIngredients ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {showIngredients && (
                <p className="mt-2.5 text-xs leading-relaxed text-[#704255]">
                  {product.ingredients}
                </p>
              )}
            </div>
          </div>

          {/* Purchase Bar */}
          <div className="mt-6 flex items-center gap-3 pt-4 border-t border-[var(--border-hairline)]">
            <div className="inline-flex h-11 items-center rounded-xl border border-[var(--border-strong)] bg-[#FFF4F7]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-full w-10 items-center justify-center text-[#2D121D] hover:bg-[#FDEBF1] rounded-l-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono-num w-8 text-center text-sm font-medium text-[#2D121D]">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-full w-10 items-center justify-center text-[#2D121D] hover:bg-[#FDEBF1] rounded-r-xl cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="flex h-11 flex-1 items-center justify-center rounded-xl bg-[#D63B74] px-5 text-sm font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D63B74]"
            >
              <span className="whitespace-nowrap">
                Add to Bag · ${(selectedVariant.price * qty).toFixed(2)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
