import { useState } from 'react';
import { Check, Copy, MapPin, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  OrderLineItem,
  SHOP_LOCATION,
  buildWhatsAppHref,
  formatWhatsAppOrderMessage,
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
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCups = items.reduce((sum, item) => sum + item.quantity, 0);
  const message = formatWhatsAppOrderMessage({
    items,
    customerName,
    note,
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
          <div>
            <h2 id="order-drawer-title" className="font-display text-lg font-bold text-slate-900">
              Confirm Your Order
            </h2>
            <p className="text-xs text-slate-500">
              {totalCups} {totalCups === 1 ? 'cup' : 'cups'} · {SHOP_LOCATION}
            </p>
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
                Choose your flavours first — Plain (R15) or With Extras (R20 Sweets or Fruit) — then
                come back here to confirm and send on WhatsApp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Choose Flavours
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <ul className="divide-y divide-slate-200">
                {items.map((item) => (
                  <li key={item.key} className="flex items-start justify-between gap-4 py-4 first:pt-0">
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {item.flavourName} Slushy
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {item.style === 'extras'
                          ? `With Extras (${item.extraChoice === 'fruit' ? 'Fruit' : 'Sweets'})`
                          : 'Plain'}
                        {' · '}
                        <span className="tabular-nums">R{item.unitPrice} each</span>
                      </p>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.key, -1)}
                            aria-label={`Decrease quantity of ${item.flavourName}`}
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
                            aria-label={`Increase quantity of ${item.flavourName}`}
                            className="inline-flex h-8 w-8 items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-r-lg cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.key)}
                          aria-label={`Remove ${item.flavourName}`}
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
                ))}
              </ul>

              <div className="space-y-3 border-t border-slate-200 pt-4">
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

                <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                  <span>
                    Pickup at <strong className="font-semibold text-slate-900">{SHOP_LOCATION}</strong> ·
                    Sends to Ndweli&apos;s WhatsApp (+27 84 260 8773).
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-5 py-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">Order Total</span>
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

              <button
                type="button"
                onClick={onClearBag}
                className="inline-flex min-h-[38px] items-center text-xs font-medium text-slate-500 hover:text-rose-700 cursor-pointer"
              >
                Clear bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
