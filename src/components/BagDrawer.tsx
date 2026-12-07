import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { ReceiptSnapshot, exportReceiptPdf } from '../utils/pinkPdfGenerator';

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  variantLabel: string;
  swatchHex?: string;
  price: number;
  image: string;
  qty: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  onPreviewReceipt: (snapshot: ReceiptSnapshot) => void;
}

const FREE_SHIPPING_THRESHOLD = 45;

export function BagDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
  onPreviewReceipt,
}: BagDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoMessage, setPromoMessage] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerPostal, setCustomerPostal] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [orderNumber, setOrderNumber] = useState('BJ-2048');
  const [confirmedTotal, setConfirmedTotal] = useState(0);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [lastReceipt, setLastReceipt] = useState<ReceiptSnapshot | null>(null);
  const [downloadingReceipt, setDownloadingReceipt] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && items.length > 0 && step === 'confirmed') {
      setStep('bag');
    }
  }, [open, items.length, step]);

  if (!open) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promoApplied ? subtotal * 0.1 : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shippingFee =
    discountedSubtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : 6;
  const total = discountedSubtotal + shippingFee;
  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);
  const amountRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - discountedSubtotal);
  const progressPct = Math.min(
    100,
    (discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100
  );

  const buildSnapshot = (confirmed: boolean, ordId: string): ReceiptSnapshot => ({
    isConfirmedOrder: confirmed,
    orderNumber: ordId,
    dateLabel: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    customerName: customerName.trim() || 'Guest',
    customerContact: customerPhone.trim() || undefined,
    customerAddress: customerAddress.trim() || undefined,
    customerPostal: customerPostal.trim() || undefined,
    paymentMethod,
    promoApplied,
    subtotal,
    discount,
    shippingFee,
    total,
    items: items.map((item) => ({
      name: item.name,
      variantLabel: item.variantLabel,
      swatchHex: item.swatchHex,
      price: item.price,
      qty: item.qty,
    })),
  });

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'PINK10') {
      setPromoApplied(true);
      setPromoMessage('PINK10 applied — 10% off your Seoul beauty order.');
    } else if (!code) {
      setPromoMessage('Enter code PINK10 for 10% off.');
    } else {
      setPromoApplied(false);
      setPromoMessage('Invalid code. Try PINK10 for 10% off.');
    }
  };

  const handlePlaceOrder = (e: FormEvent) => {
    e.preventDefault();
    const generatedId = `BJ-${Math.floor(1000 + Math.random() * 8999)}`;
    setOrderNumber(generatedId);
    setConfirmedTotal(total);
    setConfirmedCount(totalCount);
    setLastReceipt(buildSnapshot(true, generatedId));
    setStep('confirmed');
    onClearBag();
  };

  const handleDownloadConfirmedReceipt = async () => {
    if (!lastReceipt) return;
    setDownloadingReceipt(true);
    try {
      await exportReceiptPdf(lastReceipt);
    } finally {
      setDownloadingReceipt(false);
    }
  };

  const handleResetAndClose = () => {
    setStep('bag');
    setPromoApplied(false);
    setPromoInput('');
    setPromoMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-[#2D121D]/45 backdrop-blur-xs"
        onClick={handleResetAndClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[var(--border-hairline)] bg-[#FFF9FB] shadow-[-16px_0_48px_rgba(45,18,29,0.16)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-hairline)] text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <h2 className="font-display text-xl font-semibold text-[#2D121D]">
              {step === 'bag' && `Your Pink Bag (${totalCount})`}
              {step === 'checkout' && 'Seoul Express Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close shopping bag"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-hairline)] text-[#2D121D] transition-colors hover:bg-[#FDEBF1] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#D63B74]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Free Shipping + Pink Pouch Progress */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="border-b border-[var(--border-hairline)] bg-[#FFF1F5] px-6 py-3.5">
            <p className="text-xs font-medium text-[#2D121D]">
              {amountRemaining > 0 ? (
                <>
                  Add{' '}
                  <span className="font-mono-num font-semibold text-[#D63B74]">
                    ${amountRemaining.toFixed(2)}
                  </span>{' '}
                  more for Free Express Shipping &amp; Pink Silk Pouch
                </>
              ) : (
                'Unlocked: Free Express Shipping & Complimentary Pink Silk Pouch'
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#FAD1E1]">
              <div
                className="h-full rounded-full bg-[#D63B74] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {step === 'confirmed' ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDEBF1] text-[#D63B74]">
                <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="font-display mt-5 text-2xl font-semibold text-[#2D121D]">
                Order #{orderNumber} Confirmed
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#704255]">
                Preparing your Seoul Pink Atelier shipment for{' '}
                <span className="font-medium text-[#2D121D]">
                  {customerName || 'you'}
                </span>
                .
              </p>

              <div className="mt-6 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] p-4 text-left text-sm space-y-2">
                <div className="flex justify-between text-[#704255]">
                  <span>Items Packed</span>
                  <span className="font-mono-num font-medium text-[#2D121D]">
                    {confirmedCount}
                  </span>
                </div>
                <div className="flex justify-between text-[#704255]">
                  <span>Payment Method</span>
                  <span className="font-medium text-[#2D121D]">
                    {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Express Card'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2 font-semibold text-[#2D121D]">
                  <span>Total Paid</span>
                  <span className="font-mono-num">${confirmedTotal.toFixed(2)}</span>
                </div>
              </div>

              {lastReceipt && (
                <div className="mt-5 grid w-full grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onPreviewReceipt(lastReceipt)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-3 py-2 text-xs font-medium text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer whitespace-nowrap"
                  >
                    <FileText className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                    <span>Preview PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadConfirmedReceipt}
                    disabled={downloadingReceipt}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-3 py-2 text-xs font-medium text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    <Download className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                    <span>{downloadingReceipt ? 'Saving...' : 'Download PDF'}</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleResetAndClose}
                className="mt-3 w-full min-h-[44px] rounded-xl bg-[#D63B74] px-5 py-3 text-sm font-medium text-[#FFF9FB] hover:bg-[#BD2C61] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FDEBF1] text-[#D63B74]">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="font-display mt-4 text-xl font-semibold text-[#2D121D]">
                Your pink bag is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#704255]">
                Add our fermented rice serum, dewy cherry lip glaze, or pearl cushion to begin your ritual.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 min-h-[42px] rounded-xl bg-[#D63B74] px-5 py-2.5 text-sm font-medium text-[#FFF9FB] hover:bg-[#BD2C61] cursor-pointer"
              >
                Browse K-Beauty Icons
              </button>
            </div>
          ) : step === 'bag' ? (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex gap-4 border-b border-[var(--border-hairline)] pb-4"
                >
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[#FDEAF0]">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-[#2D121D]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#704255]">
                          {item.swatchHex && (
                            <span
                              className="inline-block h-2.5 w-2.5 rounded-full border border-[#2D121D]/20"
                              style={{ backgroundColor: item.swatchHex }}
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate">{item.variantLabel}</span>
                        </p>
                      </div>
                      <span className="font-mono-num shrink-0 text-sm font-semibold text-[#2D121D]">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex h-8 items-center rounded-lg border border-[var(--border-hairline)] bg-[#FFF4F7]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex h-full w-8 items-center justify-center text-[#2D121D] hover:bg-[#FDEBF1] rounded-l-lg cursor-pointer"
                        >
                          <Minus className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <span className="font-mono-num w-7 text-center text-xs font-medium text-[#2D121D]">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex h-full w-8 items-center justify-center text-[#2D121D] hover:bg-[#FDEBF1] rounded-r-lg cursor-pointer"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#704255] transition-colors hover:bg-[#FDEBF1] hover:text-[#D63B74] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="pt-2">
                <label
                  htmlFor="promo-code"
                  className="block text-xs font-medium text-[#704255]"
                >
                  Promo Code (try PINK10)
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="promo-code"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="PINK10"
                    className="h-10 flex-1 rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-3 text-sm text-[#2D121D] placeholder:text-[#704255]/60 focus:border-[#D63B74] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-10 rounded-xl border border-[var(--border-strong)] bg-[#FFF1F5] px-4 text-xs font-medium text-[#2D121D] hover:bg-[#FDEBF1] cursor-pointer whitespace-nowrap"
                  >
                    Apply
                  </button>
                </div>
                {promoMessage && (
                  <p className="mt-1.5 text-xs text-[#D63B74]">{promoMessage}</p>
                )}
              </form>
            </div>
          ) : (
            <form
              id="checkout-form"
              onSubmit={handlePlaceOrder}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-medium text-[#704255]"
                >
                  Full Name
                </label>
                <input
                  id="co-name"
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Minji Park"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-3 text-sm text-[#2D121D] focus:border-[#D63B74] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-xs font-medium text-[#704255]"
                >
                  Phone or Email for Delivery Updates
                </label>
                <input
                  id="co-phone"
                  required
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="minji@seoulmail.kr"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-3 text-sm text-[#2D121D] focus:border-[#D63B74] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block text-xs font-medium text-[#704255]"
                >
                  Shipping Street Address
                </label>
                <input
                  id="co-address"
                  required
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="48 Garosu-gil, Gangnam-gu"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-3 text-sm text-[#2D121D] focus:border-[#D63B74] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="co-postal"
                  className="block text-xs font-medium text-[#704255]"
                >
                  Postal Code
                </label>
                <input
                  id="co-postal"
                  required
                  type="text"
                  value={customerPostal}
                  onChange={(e) => setCustomerPostal(e.target.value)}
                  placeholder="06035"
                  className="mt-1.5 h-10 w-full rounded-xl border border-[var(--border-hairline)] bg-[#FFF4F7] px-3 text-sm text-[#2D121D] focus:border-[#D63B74] focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <span className="block text-xs font-medium text-[#704255]">
                  Payment Method
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    aria-pressed={paymentMethod === 'card'}
                    className={`h-10 rounded-xl border text-xs font-medium cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'border-[#D63B74] bg-[#FDEBF1] text-[#2D121D]'
                        : 'border-[var(--border-hairline)] bg-[#FFF4F7] text-[#704255]'
                    }`}
                  >
                    Express Card
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    aria-pressed={paymentMethod === 'cod'}
                    className={`h-10 rounded-xl border text-xs font-medium cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#D63B74] bg-[#FDEBF1] text-[#2D121D]'
                        : 'border-[var(--border-hairline)] bg-[#FFF4F7] text-[#704255]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer */}
        {step !== 'confirmed' && items.length > 0 && (
          <div className="border-t border-[var(--border-hairline)] bg-[#FFF1F5] px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#704255]">
                <span>Subtotal</span>
                <span className="font-mono-num text-[#2D121D]">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-[#D63B74]">
                  <span>Promo (PINK10)</span>
                  <span className="font-mono-num">-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#704255]">
                <span>Shipping</span>
                <span className="font-mono-num text-[#2D121D]">
                  {shippingFee === 0 ? 'Free' : `$${shippingFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2.5 text-base font-semibold text-[#2D121D]">
                <span>Total</span>
                <span className="font-mono-num">${total.toFixed(2)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="flex w-full min-h-[46px] items-center justify-center rounded-xl bg-[#D63B74] px-5 py-3 text-sm font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] active:scale-[0.98] cursor-pointer"
                >
                  <span className="whitespace-nowrap">
                    Proceed to Checkout · ${total.toFixed(2)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewReceipt(buildSnapshot(false, 'QUOTE'))}
                  className="flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[#FFF9FB] px-4 py-2 text-xs font-medium text-[#2D121D] transition-colors hover:bg-[#FDEBF1] cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5 text-[#D63B74]" aria-hidden="true" />
                  <span className="whitespace-nowrap">Preview / Save Quote PDF</span>
                </button>
              </div>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="mt-4 flex w-full min-h-[46px] items-center justify-center rounded-xl bg-[#D63B74] px-5 py-3 text-sm font-medium text-[#FFF9FB] transition-colors hover:bg-[#BD2C61] active:scale-[0.98] cursor-pointer"
              >
                <span className="whitespace-nowrap">
                  Complete Order · ${total.toFixed(2)}
                </span>
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
