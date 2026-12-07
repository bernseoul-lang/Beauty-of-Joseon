import { useState } from 'react';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { PRODUCTS, Product, ProductVariant, RITUAL_STEPS } from '../data/products';
import { ResilientImage } from './ResilientImage';

interface RitualSectionProps {
  onAddToBag: (product: Product, variant: ProductVariant) => void;
  onQuickView: (product: Product, variantId: string) => void;
}

export function RitualSection({
  onAddToBag,
  onQuickView,
}: RitualSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [addedBundle, setAddedBundle] = useState<boolean>(false);

  const activeStep = RITUAL_STEPS[activeIndex];
  const pairedProduct =
    PRODUCTS.find((p) => p.id === activeStep.productId) ?? PRODUCTS[0];
  const bundleProduct =
    PRODUCTS.find((p) => p.id === 'seoul-pink-atelier-set') ?? PRODUCTS[5];

  const handleAddStep = () => {
    onAddToBag(pairedProduct, pairedProduct.variants[0]);
  };

  const handleAddBundle = () => {
    onAddToBag(bundleProduct, bundleProduct.variants[0]);
    setAddedBundle(true);
    window.setTimeout(() => setAddedBundle(false), 1500);
  };

  return (
    <section
      id="ritual"
      className="border-t border-[var(--border-hairline)] bg-[#FFF1F5] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left Column: Editorial Lead + 4 Interactive Steps */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-[#704255]">
                Seoul Glass-Skin Layering
              </p>
              <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#2D121D] sm:text-4xl text-balance">
                The 4-step <em className="italic font-normal text-[#D63B74]">pink</em> morning ritual.
              </h2>
              <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[#704255]">
                Korean skincare works through gentle, weightless layers rather than heavy creams. Select a step to inspect its texture, active botanicals, and application technique.
              </p>
            </div>

            <div className="mt-8 space-y-2.5" role="tablist" aria-label="4-step skincare ritual">
              {RITUAL_STEPS.map((step, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={step.stepNumber}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74] ${
                      isSelected
                        ? 'border-[#D63B74] bg-[#FFF9FB] shadow-[0_6px_20px_rgba(164,53,94,0.08)]'
                        : 'border-[var(--border-hairline)] bg-[#FFF9FB]/55 hover:bg-[#FFF9FB] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span
                        className={`font-mono-num text-xs font-semibold ${
                          isSelected ? 'text-[#D63B74]' : 'text-[#704255]'
                        }`}
                      >
                        {step.stepNumber}.
                      </span>
                      <span className="truncate text-[15px] font-semibold text-[#2D121D]">
                        {step.stepTitle}
                      </span>
                    </div>
                    <span className="text-xs text-[#704255] whitespace-nowrap shrink-0">
                      {step.timing}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Active Step Detail Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[#FFF9FB] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#FDEAF0]">
                <ResilientImage
                  src={pairedProduct.image}
                  alt={pairedProduct.imageAlt}
                  fallbackTitle={pairedProduct.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 text-xs text-[#704255]">
                <span className="uppercase tracking-wider font-medium">
                  Step {activeStep.stepNumber} · {pairedProduct.name}
                </span>
                <span className="font-mono-num font-semibold text-[#2D121D]">
                  ${pairedProduct.variants[0].price.toFixed(2)}
                </span>
              </div>

              <h3 className="font-display mt-2 text-2xl font-semibold text-[#2D121D]">
                {activeStep.stepTitle}
              </h3>

              <p className="mt-2 text-[15px] leading-relaxed text-[#704255]">
                {activeStep.technique}
              </p>

              <p className="mt-3 text-xs font-medium text-[#D63B74]">
                Texture: {activeStep.textureNote}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-5">
              <button
                type="button"
                onClick={handleAddStep}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D63B74] px-4 py-2.5 text-sm font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="whitespace-nowrap">
                  Add Step · ${pairedProduct.variants[0].price}
                </span>
              </button>

              <button
                type="button"
                onClick={handleAddBundle}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-4 py-2.5 text-sm font-medium text-[#2D121D] transition-colors hover:bg-[#FDEBF1] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
              >
                {addedBundle ? (
                  <>
                    <Check className="h-4 w-4 text-[#D63B74]" aria-hidden="true" />
                    <span className="whitespace-nowrap">Full Set Added</span>
                  </>
                ) : (
                  <>
                    <span className="whitespace-nowrap">
                      Add 4-Piece Set ($78)
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  onQuickView(pairedProduct, pairedProduct.variants[0].id)
                }
                className="ml-auto text-xs font-medium text-[#704255] underline underline-offset-4 hover:text-[#2D121D] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
              >
                Ingredients
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
