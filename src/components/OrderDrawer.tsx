import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileText,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import {
  OrderLineItem,
  PaymentMethod,
  SHOP_LOCATION,
  buildWhatsAppHref,
  createReceiptCanvasDataUrl,
  formatExtraLabel,
  formatMixFlavoursLabel,
  formatWhatsAppOrderMessage,
  generateOrderRef,
} from '../data/menu';

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: OrderLineItem[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
  whatsappPhone: string;
}

export function OrderDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
  whatsappPhone,
}: OrderDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [includeReceipt, setIncludeReceipt] = useState(true);
  const [showReceiptView, setShowReceiptView] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloadedReceipt, setDownloadedReceipt] = useState(false);

  const orderRef = useMemo(() => generateOrderRef(), [items.length === 0]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCups = items.reduce((sum, item) => sum + item.quantity, 0);
  const timestampLabel = new Date().toLocaleString('en-ZA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const message = formatWhatsAppOrderMessage({
    items,
    customerName,
    note,
    paymentMethod,
    includeReceipt,
    orderRef,
  });
  const waHref = buildWhatsAppHref(whatsappPhone, message);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored if blocked by browser permissions
    }
  };

  const handleDownloadReceipt = () => {
    const dataUrl = createReceiptCanvasDataUrl({
      items,
      orderRef,
      paymentMethod,
      customerName,
      note,
      timestampLabel,
    });
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `ndwelis-slushies-receipt-${orderRef.toLowerCase()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setDownloadedReceipt(true);
    window.setTimeout(() => setDownloadedReceipt(false), 2000);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {showReceiptView && items.length > 0 && (
              <button
                type="button"
                onClick={() => setShowReceiptView(false)}
                aria-label="Back to order details"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
            <div>
              <h2 id="order-drawer-title" className="font-display text-lg font-bold text-slate-900">
                {showReceiptView && items.length > 0 ? 'Customer Proof Receipt' : 'Confirm Your Order'}
              </h2>
              <p className="text-xs text-slate-500">
                {totalCups} {totalCups === 1 ? 'cup' : 'cups'} · {SHOP_LOCATION}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order confirmation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
              <p className="font-display text-base font-semibold text-slate-900">
                No slushies chosen yet
              </p>
              <p className="mt-1.5 text-sm text-slate-600">
                Choose your flavours or mix flavours (R15 Plain, R20 With Extras) — then come back
                here to pick Cash or Card, save your proof receipt, and send on WhatsApp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Choose Flavours
              </button>
            </div>
          ) : showReceiptView ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="border-b border-dashed border-slate-300 pb-4">
                  <p className="font-display text-lg font-bold text-slate-900">
                    Ndweli&apos;s Slushies
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">{SHOP_LOCATION}</p>
                  <p className="text-xs text-slate-600 tabular-nums">WhatsApp: +27 84 260 8773</p>
                </div>

                <div className="flex items-center justify-between border-b border-dashed border-slate-300 py-3 text-xs text-slate-600">
                  <span className="font-semibold text-slate-900 tabular-nums">
                    Proof Receipt #{orderRef}
                  </span>
                  <span className="tabular-nums">{timestampLabel}</span>
                </div>

                <div className="space-y-1 border-b border-dashed border-slate-300 py-3 text-xs text-slate-700">
                  <p>
                    <span className="font-medium text-slate-500">Payment:</span>{' '}
                    <span className="font-semibold text-slate-900">
                      {paymentMethod === 'card' ? 'Card' : 'Cash'}
                    </span>
                  </p>
                  {customerName.trim() && (
                    <p>
                      <span className="font-medium text-slate-500">Customer:</span>{' '}
                      {customerName.trim()}
                    </p>
                  )}
                  {note.trim() && (
                    <p>
                      <span className="font-medium text-slate-500">Note:</span> {note.trim()}
                    </p>
                  )}
                </div>

                <ul className="divide-y divide-slate-100 py-2">
                  {items.map((item) => {
                    const label =
                      item.isMix && item.mixedFlavours?.length
                        ? `Mix (${formatMixFlavoursLabel(item.mixedFlavours)})`
                        : `${item.flavourName} Slushy`;
                    const styleText =
                      item.style === 'extras'
                        ? `With Extras (${formatExtraLabel(item.extraChoice)})`
                        : 'Plain';

                    return (
                      <li key={item.key} className="flex items-start justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900">
                            {item.quantity}x {label}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {styleText} · R{item.unitPrice} each
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-slate-900 tabular-nums shrink-0">
                          R{item.unitPrice * item.quantity}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="flex items-center justify-between border-t border-slate-900 pt-3">
                  <span className="text-sm font-bold text-slate-900">Total</span>
                  <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                    R{subtotal}
                  </span>
                </div>

                <p className="mt-4 border-t border-dashed border-slate-200 pt-3 text-center text-xs font-semibold text-slate-800">
                  Thank you for shopping at Ndweli&apos;s Slushies!
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
                >
                  {downloadedReceipt ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                      <span>Saved Image</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" aria-hidden="true" />
                      <span>Save Receipt</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrintReceipt}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Print / PDF</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-slate-200">
                {items.map((item) => {
                  const title =
                    item.isMix && item.mixedFlavours?.length
                      ? `Mixed Slushy (${formatMixFlavoursLabel(item.mixedFlavours)})`
                      : `${item.flavourName} Slushy`;

                  return (
                    <li key={item.key} className="flex items-start justify-between gap-4 py-4 first:pt-0">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-slate-900">
                          {title}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {item.style === 'extras'
                            ? `With Extras (${formatExtraLabel(item.extraChoice)})`
                            : 'Plain'}
                          {' · '}
                          <span className="tabular-nums">R{item.unitPrice} each</span>
                        </p>

                        <div className="mt-3 flex items-center gap-3">
                          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, -1)}
                              aria-label={`Decrease quantity of ${title}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-l-lg cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-slate-900 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(item.key, 1)}
                              aria-label={`Increase quantity of ${title}`}
                              className="inline-flex h-8 w-8 items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-r-lg cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.key)}
                            aria-label={`Remove ${title}`}
                            className="inline-flex h-8 items-center gap-1 text-xs text-slate-500 hover:text-rose-700 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <span className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                        R{item.unitPrice * item.quantity}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <div className="space-y-4 border-t border-slate-200 pt-4">
                <div>
                  <span className="block text-xs font-medium text-slate-700">
                    How would you like to pay?
                  </span>
                  <div
                    role="group"
                    aria-label="Payment method"
                    className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        paymentMethod === 'cash'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Cash
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`min-h-[40px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        paymentMethod === 'card'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Card
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="bag-customer-name" className="block text-xs font-medium text-slate-700">
                    Your Name (optional)
                  </label>
                  <input
                    id="bag-customer-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ronewa"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="bag-customer-note" className="block text-xs font-medium text-slate-700">
                    Pickup Note (optional)
                  </label>
                  <input
                    id="bag-customer-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Collecting in 15 mins at Maheleheleni"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                  <label
                    htmlFor="bag-include-receipt"
                    className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-800"
                  >
                    <input
                      id="bag-include-receipt"
                      type="checkbox"
                      checked={includeReceipt}
                      onChange={(e) => setIncludeReceipt(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 accent-emerald-700 cursor-pointer"
                    />
                    <span>Include proof receipt (#{orderRef})</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowReceiptView(true)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View Receipt</span>
                  </button>
                </div>

                <div className="space-y-1 rounded-lg bg-slate-50 p-3.5 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                    <span>
                      Pickup at <strong className="font-semibold text-slate-900">{SHOP_LOCATION}</strong> ·
                      Sends to Ndweli&apos;s WhatsApp (+27 84 260 8773).
                    </span>
                  </div>
                  <p className="pl-5.5 font-semibold text-slate-900">
                    Thank you for shopping at Ndweli&apos;s Slushies!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                Order Total · {paymentMethod === 'card' ? 'Card' : 'Cash'}
              </span>
              <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                R{subtotal}
              </span>
            </div>

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Order Now on WhatsApp</span>
            </a>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Order text copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy order message</span>
                  </>
                )}
              </button>

              {!showReceiptView ? (
                <button
                  type="button"
                  onClick={onClearBag}
                  className="inline-flex min-h-[38px] items-center text-xs font-medium text-slate-500 hover:text-rose-700 cursor-pointer"
                >
                  Clear bag
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowReceiptView(false)}
                  className="inline-flex min-h-[38px] items-center text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                >
                  Back to order
                </button>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
