import { useState } from 'react';
import { Check, Eye, Plus } from 'lucide-react';
import { Product, ProductVariant } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onAddToBag: (product: Product, variant: ProductVariant) => void;
  onQuickView: (product: Product, initialVariantId: string) => void;
}

export function ProductCard({
  product,
  onAddToBag,
  onQuickView,
}: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0].id
  );
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const handleAdd = () => {
    onAddToBag(product, selectedVariant);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[#FFF4F7] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:shadow-[0_14px_34px_rgba(164,53,94,0.08)]">
      {/* 4:3 Image Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#FDEAF0]">
        <button
          type="button"
          onClick={() => onQuickView(product, selectedVariant.id)}
          className="block h-full w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D63B74]"
          aria-label={`View details for ${product.name}`}
        >
          <ResilientImage
            src={product.image}
            alt={product.imageAlt}
            fallbackTitle={product.name}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onQuickView(product, selectedVariant.id)}
          className="absolute right-3 bottom-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-[rgba(154,48,88,0.16)] bg-[#FFF9FB]/90 px-3 text-xs font-medium text-[#2D121D] opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#D63B74]"
        >
          <Eye className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
          <span className="whitespace-nowrap">Quick View</span>
        </button>
      </div>

      {/* Card Body — Identical Field Order Across All Cards */}
      <div className="mt-4 flex flex-1 flex-col">
        {/* Clean Unboxed Metadata (Zero Pills) */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#704255]">
          <span className="truncate uppercase tracking-wider font-medium">
            {product.category}
            {product.noteTag ? ` · ${product.noteTag}` : ''}
          </span>
          <span className="font-mono-num shrink-0">
            ★ {product.rating.toFixed(1)} ({product.reviewCount})
          </span>
        </div>

        {/* Title + Tabular Price */}
        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <button
            type="button"
            onClick={() => onQuickView(product, selectedVariant.id)}
            className="text-left text-base font-semibold leading-snug text-[#2D121D] transition-colors hover:text-[#D63B74] focus-visible:outline-2 focus-visible:outline-[#D63B74]"
          >
            {product.name}
          </button>
          <span className="font-mono-num shrink-0 text-[15px] font-semibold text-[#2D121D]">
            ${selectedVariant.price.toFixed(2)}
          </span>
        </div>

        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#704255]">
          {product.tagline}
        </p>

        {/* Interactive Shade or Edition Selector */}
        <div className="mt-4 pt-3 border-t border-[var(--border-hairline)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[#704255] truncate">
              {selectedVariant.label}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {product.variants.map((variant) => {
                const isActive = variant.id === selectedVariant.id;
                if (variant.swatchHex) {
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      title={variant.label}
                      aria-label={`Select shade ${variant.label}`}
                      aria-pressed={isActive}
                      className={`h-5 w-5 rounded-full border transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D63B74] ${
                        isActive
                          ? 'scale-110 border-[#2D121D] ring-2 ring-[#D63B74]/35'
                          : 'border-[#9A3058]/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: variant.swatchHex }}
                    />
                  );
                }
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    aria-pressed={isActive}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74] ${
                      isActive
                        ? 'bg-[#FAD1E1] text-[#2D121D]'
                        : 'bg-[#FFF9FB] text-[#704255] hover:text-[#2D121D]'
                    }`}
                  >
                    {variant.label.split(' ')[0]}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`mt-3 flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D63B74] ${
              justAdded
                ? 'bg-[#2D121D] text-[#FFF9FB]'
                : 'bg-[#D63B74] text-[#FFF9FB] hover:bg-[#BD2C61]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">Added to Bag</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  Add to Bag · ${selectedVariant.price}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
