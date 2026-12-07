import { useMemo, useState } from 'react';
import { ArrowDownRight, FileText, Search, ShoppingBag, X } from 'lucide-react';
import { CategoryFilter, PRODUCTS, Product, ProductVariant } from './data/products';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { RitualSection } from './components/RitualSection';
import { BagDrawer, BagItem } from './components/BagDrawer';
import { ResilientImage } from './components/ResilientImage';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { ReceiptSnapshot } from './utils/pinkPdfGenerator';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Skincare',
  'Lip & Cheek',
  'Base & SPF',
  'Gift Sets',
];

const PROMISES = [
  {
    num: '01.',
    title: 'Fermented Hanbang',
    desc: '68% rice bran water & sakura extract for gentle glow',
  },
  {
    num: '02.',
    title: 'Sensitive Skin Safe',
    desc: 'Dermatologist tested · Zero artificial fragrance',
  },
  {
    num: '03.',
    title: 'Buildable Pink Shades',
    desc: 'Cushions & lip glazes calibrated for soft skin radiance',
  },
  {
    num: '04.',
    title: 'Seoul Express Care',
    desc: 'Free shipping & silk vanity pouch on orders over $45',
  },
];

export default function App() {
  const [showPromoBar, setShowPromoBar] = useState(true);
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [quickViewState, setQuickViewState] = useState<{
    product: Product | null;
    variantId?: string;
  }>({ product: null });
  const [pdfMode, setPdfMode] = useState<'lookbook' | 'receipt' | null>(null);
  const [receiptSnapshot, setReceiptSnapshot] = useState<ReceiptSnapshot | null>(
    null
  );

  const totalBagCount = bag.reduce((sum, item) => sum + item.qty, 0);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = PRODUCTS.filter((p) => {
      const matchesCategory = category === 'All' || p.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.keyBotanicals.some((b) => b.toLowerCase().includes(q))
      );
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.variants[0].price - b.variants[0].price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.variants[0].price - a.variants[0].price);
    }
    if (sortBy === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [category, searchQuery, sortBy]);

  const handleAddToBag = (
    product: Product,
    variant: ProductVariant,
    qty: number = 1
  ) => {
    const key = `${product.id}__${variant.id}`;
    setBag((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          variantLabel: variant.label,
          swatchHex: variant.swatchHex,
          price: variant.price,
          image: product.image,
          qty,
        },
      ];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  };

  const jumpToCategory = (nextCat: CategoryFilter) => {
    setCategory(nextCat);
    const shopEl = document.getElementById('shop');
    if (shopEl) {
      shopEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openLookbookPdf = () => {
    setPdfMode('lookbook');
  };

  const handleOpenReceiptPdf = (snapshot: ReceiptSnapshot) => {
    setReceiptSnapshot(snapshot);
    setBagOpen(false);
    setPdfMode('receipt');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <div className={pdfMode ? 'no-print' : ''}>
        {/* Slim Dismissible Promo Banner (<= 36px) */}
        {showPromoBar && (
          <div className="flex h-9 items-center justify-center bg-[#FAD1E1] px-10 text-xs font-medium text-[#2D121D] relative">
            <p className="truncate text-center">
              Free Seoul Express Shipping &amp; Pink Ribbon Pouch on orders $45+ · Code{' '}
              <span className="font-mono-num font-semibold">PINK10</span> for 10% off
            </p>
            <button
              type="button"
              onClick={() => setShowPromoBar(false)}
              aria-label="Dismiss announcement"
              className="absolute right-3 inline-flex h-7 w-7 items-center justify-center rounded-md text-[#2D121D] hover:bg-[#FFF9FB]/50 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Top Navigation Bar — Strict 3-Zone Contract */}
        <header className="sticky top-0 z-40 h-16 border-b border-[var(--border-hairline)] bg-[#FFF9FB]/90 backdrop-blur-md">
          <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
            {/* Zone 1: Single-line Brand Wordmark */}
            <a
              href="#"
              className="font-display text-xl font-semibold tracking-tight text-[#2D121D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D63B74]"
            >
              Beauty of Joseon
            </a>

            {/* Zone 2: 4 Clean Single-Line Nav Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-7 text-sm font-medium text-[#704255]"
            >
              <a
                href="#shop"
                onClick={(e) => {
                  e.preventDefault();
                  jumpToCategory('All');
                }}
                className="whitespace-nowrap shrink-0 underline-offset-4 hover:text-[#2D121D] hover:underline"
              >
                Shop All
              </a>
              <a
                href="#shop"
                onClick={(e) => {
                  e.preventDefault();
                  jumpToCategory('Skincare');
                }}
                className="whitespace-nowrap shrink-0 underline-offset-4 hover:text-[#2D121D] hover:underline"
              >
                Skincare
              </a>
              <a
                href="#shop"
                onClick={(e) => {
                  e.preventDefault();
                  jumpToCategory('Lip & Cheek');
                }}
                className="whitespace-nowrap shrink-0 underline-offset-4 hover:text-[#2D121D] hover:underline"
              >
                Lip &amp; Cheek
              </a>
              <a
                href="#ritual"
                className="whitespace-nowrap shrink-0 underline-offset-4 hover:text-[#2D121D] hover:underline"
              >
                Pink Ritual
              </a>
            </nav>

            {/* Zone 3: 1 Primary Action */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#D63B74] px-4 text-xs font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D63B74]"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-mono-num whitespace-nowrap">
                  Bag ({totalBagCount})
                </span>
              </button>
            </div>
          </div>
        </header>

        <main>
          {/* SECTION 1: Storefront Hero Split + 4-Column Benefit Strip */}
          <section className="pt-10 pb-14 lg:pt-14 lg:pb-20">
            <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
              <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
                {/* Hero Copy */}
                <div className="flex flex-col justify-center lg:col-span-6">
                  <p className="text-xs font-medium uppercase tracking-widest text-[#704255]">
                    Seoul Pink Atelier · Hanbang Botanicals
                  </p>

                  <h1 className="font-display mt-4 text-[clamp(2.5rem,4.4vw,3.75rem)] font-semibold leading-[1.06] tracking-tight text-[#2D121D] text-balance">
                    Soft glass skin,{' '}
                    <em className="italic font-normal text-[#D63B74]">
                      bottled in blush.
                    </em>
                  </h1>

                  <p className="mt-5 max-w-lg text-base leading-relaxed text-[#704255]">
                    Cushiony Korean skincare and dewy strawberry-milk cosmetics crafted with fermented rice water, sakura extract, and barrier-loving ceramides.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <a
                      href="#shop"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#D63B74] px-6 py-3 text-sm font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      <span>Shop Pink Collection</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={openLookbookPdf}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-5 py-3 text-sm font-medium text-[#2D121D] transition-colors hover:bg-[#FDEBF1] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="h-4 w-4 text-[#D63B74]" aria-hidden="true" />
                      <span>Lookbook PDF</span>
                    </button>
                  </div>
                </div>

                {/* Hero Visual (4:3, stretched cleanly to match left column) */}
                <div className="lg:col-span-6">
                  <div className="relative h-full min-h-[280px] aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#FDEAF0]">
                    <ResilientImage
                      src="/src/assets/images/hero_pink_kbeauty_1796673616405.jpg"
                      alt="Beauty of Joseon Seoul Pink Atelier skincare and cosmetic bottles on blush travertine with cherry blossoms"
                      fallbackTitle="Seoul Pink Atelier Collection"
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2D121D]/65 via-[#2D121D]/20 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-[#FFF9FB]">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-[#FAD1E1]">
                          Limited Seoul Edition
                        </p>
                        <p className="font-display text-lg font-medium">
                          Pink Atelier 4-Piece Gift Box
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const kit = PRODUCTS.find(
                            (p) => p.id === 'seoul-pink-atelier-set'
                          );
                          if (kit) {
                            setQuickViewState({
                              product: kit,
                              variantId: kit.variants[0].id,
                            });
                          }
                        }}
                        className="pointer-events-auto shrink-0 rounded-lg bg-[#FFF9FB]/95 px-3.5 py-2 text-xs font-medium text-[#2D121D] transition-colors hover:bg-[#FFF9FB] cursor-pointer whitespace-nowrap"
                      >
                        Inspect Set · $78
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Full-Width 4-Column Benefit Strip Below Hero Split */}
              <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[var(--border-hairline)] pt-8 sm:grid-cols-2 lg:grid-cols-4">
                {PROMISES.map((item) => (
                  <div key={item.num} className="space-y-1">
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-num text-xs font-semibold text-[#D63B74]">
                        {item.num}
                      </span>
                      <h2 className="text-sm font-semibold text-[#2D121D]">
                        {item.title}
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-[#704255]">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 2: Featured Collection Grid */}
          <section
            id="shop"
            className="border-t border-[var(--border-hairline)] py-16 lg:py-20"
          >
            <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest text-[#704255]">
                    Curated K-Beauty Catalog
                  </p>
                  <h2 className="font-display mt-2 text-3xl font-semibold tracking-tight text-[#2D121D] sm:text-4xl">
                    Pink Atelier Bestsellers
                  </h2>
                </div>

                {/* Search, Sort & PDF Lookbook Controls */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 sm:w-60 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#704255]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search serums, lip tints..."
                      aria-label="Search cosmetics and skincare"
                      className="h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] pr-3 pl-9 text-sm text-[#2D121D] placeholder:text-[#704255]/70 focus:border-[#D63B74] focus:outline-none"
                    />
                  </div>

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Sort products"
                    className="h-10 rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-3 text-sm font-medium text-[#2D121D] focus:border-[#D63B74] focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    <option value="rating">Top Rated</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>

                  <button
                    type="button"
                    onClick={openLookbookPdf}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-3.5 text-xs font-medium text-[#2D121D] transition-colors hover:bg-[#FDEBF1] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                    <span>Catalog PDF</span>
                  </button>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div
                className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#FFF1F5] p-1.5 w-fit border border-[var(--border-hairline)]"
                role="tablist"
                aria-label="Filter by product category"
              >
                {CATEGORIES.map((cat) => {
                  const isActive = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74] ${
                        isActive
                          ? 'bg-[#FFF9FB] text-[#2D121D] shadow-xs'
                          : 'text-[#704255] hover:text-[#2D121D]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {/* 3-Column Product Grid */}
              {filteredProducts.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToBag={(prod, variant) => handleAddToBag(prod, variant, 1)}
                      onQuickView={(prod, variantId) =>
                        setQuickViewState({ product: prod, variantId })
                      }
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-6 py-16 text-center">
                  <p className="font-display text-xl font-semibold text-[#2D121D]">
                    No formulas matched &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="mt-1.5 text-sm text-[#704255]">
                    Try clearing your search or switching back to all pink essentials.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setCategory('All');
                    }}
                    className="mt-5 min-h-[40px] rounded-xl bg-[#D63B74] px-4 py-2 text-xs font-medium text-[#FFF9FB] hover:bg-[#BD2C61] cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 3: The 4-Step Pink Glass Skin Ritual */}
          <RitualSection
            onAddToBag={(prod, variant) => handleAddToBag(prod, variant, 1)}
            onQuickView={(prod, variantId) =>
              setQuickViewState({ product: prod, variantId })
            }
          />
        </main>

        {/* SECTION 4: Minimal Editorial Footer */}
        <footer className="border-t border-[var(--border-hairline)] bg-[#FFF9FB] py-10">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-5 text-xs text-[#704255] sm:flex-row sm:px-8">
            <div className="flex items-center gap-3">
              <span className="font-display text-base font-semibold text-[#2D121D]">
                Beauty of Joseon
              </span>
              <span aria-hidden="true">·</span>
              <span>Seoul Pink Atelier</span>
            </div>

            <div className="flex items-center gap-6">
              <a href="#shop" className="hover:text-[#2D121D]">
                Catalog
              </a>
              <a href="#ritual" className="hover:text-[#2D121D]">
                4-Step Ritual
              </a>
              <button
                type="button"
                onClick={openLookbookPdf}
                className="hover:text-[#2D121D] cursor-pointer"
              >
                Lookbook PDF
              </button>
              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="hover:text-[#2D121D] cursor-pointer"
              >
                Shopping Bag
              </button>
            </div>

            <p>© 2026 Beauty of Joseon · Formulated in Seoul</p>
          </div>
        </footer>

        {/* Quick View Modal */}
        <QuickViewModal
          product={quickViewState.product}
          initialVariantId={quickViewState.variantId}
          onClose={() => setQuickViewState({ product: null })}
          onAddToBag={handleAddToBag}
        />

        {/* Slide-Over Shopping Bag & Checkout Drawer */}
        <BagDrawer
          open={bagOpen}
          items={bag}
          onClose={() => setBagOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearBag={() => setBag([])}
          onPreviewReceipt={handleOpenReceiptPdf}
        />
      </div>

      {/* Interactive PDF Studio Preview & Download Modal */}
      <PdfPreviewModal
        mode={pdfMode}
        receiptSnapshot={receiptSnapshot}
        onClose={() => setPdfMode(null)}
      />
    </div>
  );
}
