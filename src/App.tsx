import { useState } from 'react';
import { CupSoda, MapPin, MessageCircle, ShoppingBag } from 'lucide-react';
import { FlavourCard } from './components/FlavourCard';
import { MixFlavourCard } from './components/MixFlavourCard';
import { Navbar } from './components/Navbar';
import { OrderDrawer } from './components/OrderDrawer';
import {
  DEFAULT_WHATSAPP_PHONE,
  EXTRAS_PRICE,
  ExtraChoice,
  FLAVOURS,
  FlavourItem,
  HERO_IMAGE,
  MIX_PRICE,
  OrderLineItem,
  PLAIN_PRICE,
  SHOP_LOCATION,
  SlushyCategory,
  SlushyStyle,
  buildMixOrderKey,
  buildOrderKey,
  getUnitPrice,
} from './data/menu';

type FilterValue = 'all' | SlushyCategory | 'mix';

export default function App() {
  const [filter, setFilter] = useState<FilterValue>('all');
  const [bagItems, setBagItems] = useState<OrderLineItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const whatsappPhone = DEFAULT_WHATSAPP_PHONE;

  const handleAddToBag = (
    flavour: FlavourItem,
    style: SlushyStyle,
    extraChoice?: ExtraChoice
  ) => {
    const key = buildOrderKey(flavour.id, style, extraChoice);
    const unitPrice = getUnitPrice(style);

    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          flavourId: flavour.id,
          flavourName: flavour.name,
          style,
          extraChoice,
          quantity: 1,
          unitPrice,
        },
      ];
    });
  };

  const handleAddMixToBag = (
    flavourIds: string[],
    flavourNames: string[],
    style: SlushyStyle,
    extraChoice?: ExtraChoice
  ) => {
    const key = buildMixOrderKey(flavourIds, style, extraChoice);
    const unitPrice = style === 'plain' ? MIX_PRICE : getUnitPrice(style);

    setBagItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          flavourId: 'mix',
          flavourName: `Mix (${flavourNames.join(' + ')})`,
          isMix: true,
          mixedFlavours: flavourNames,
          style,
          extraChoice,
          quantity: 1,
          unitPrice,
        },
      ];
    });
  };

  const handleUpdateQuantity = (key: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setBagItems((prev) => prev.filter((item) => item.key !== key));
  };

  const handleClearBag = () => {
    setBagItems([]);
  };

  const filteredFlavours =
    filter === 'all'
      ? FLAVOURS
      : filter === 'mix'
        ? []
        : FLAVOURS.filter((flavour) => flavour.category === filter);

  const showMixCard = filter === 'all' || filter === 'mix';

  const totalCups = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = bagItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const bagCountForMix = bagItems
    .filter((item) => item.isMix)
    .reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div id="top" className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar
        totalCups={totalCups}
        totalPrice={totalPrice}
        onOpenBag={() => setIsDrawerOpen(true)}
      />

      <main>
        {/* Hero Section */}
        <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                  <span>{SHOP_LOCATION}</span>
                </div>

                <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl leading-[1.08] text-balance">
                  Ice-cold slushies blended fresh to order
                </h1>

                <p className="mt-4 text-base leading-relaxed text-slate-600">
                  Five favourite flavours — Raspberry, Blueberry, Naartjie, Pineapple, and
                  Cream Soda — single or mixed. Pick your flavours below, then open your Order Bag
                  to choose Cash or Card, save your proof receipt, and send straight to Ndweli&apos;s WhatsApp.
                </p>
              </div>

              <div className="mt-8 space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#flavours"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Choose Your Slushies</span>
                  </a>

                  {totalCups > 0 && (
                    <button
                      type="button"
                      onClick={() => setIsDrawerOpen(true)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                    >
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span className="tabular-nums">
                        Confirm Order ({totalCups} · R{totalPrice})
                      </span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-5">
                  <div>
                    <p className="text-xs text-slate-500">Plain</p>
                    <p className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums">
                      R{PLAIN_PRICE}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Mix Flavours</p>
                    <p className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums">
                      R{MIX_PRICE}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">With Extras</p>
                    <p className="mt-0.5 font-display text-xl font-bold text-slate-900 tabular-nums">
                      R{EXTRAS_PRICE}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-7">
              {!heroImageFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Five ice-cold slushies in Raspberry, Blueberry, Naartjie, Pineapple, and Cream Soda lined up in sunlight"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImageFailed(true)}
                  className="aspect-[16/9] w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex aspect-[16/9] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-100 to-slate-200 p-8 text-center lg:h-full">
                  <CupSoda className="h-12 w-12 text-slate-700" aria-hidden="true" />
                  <p className="font-display text-xl font-bold text-slate-900">
                    Ndweli&apos;s Slushies Lineup
                  </p>
                  <p className="text-sm text-slate-600">
                    Raspberry · Blueberry · Naartjie · Pineapple · Cream Soda
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Single Unified Flavour & Mix Selection */}
        <section id="flavours" className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6 sm:pb-20">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Step 1 · Pick or Mix Flavours · Step 2 · Confirm &amp; Pay Cash or Card in Order Bag
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
                Choose Your Flavours
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter slushy flavours"
              className="flex flex-wrap items-center gap-1 self-start rounded-lg bg-slate-200/70 p-1 sm:self-auto"
            >
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === 'all'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All (6)
              </button>
              <button
                type="button"
                onClick={() => setFilter('berry-citrus')}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === 'berry-citrus'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Berry &amp; Citrus (3)
              </button>
              <button
                type="button"
                onClick={() => setFilter('tropical-classic')}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === 'tropical-classic'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tropical &amp; Classic (2)
              </button>
              <button
                type="button"
                onClick={() => setFilter('mix')}
                className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filter === 'mix'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mix Flavours (R{MIX_PRICE})
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFlavours.map((flavour) => {
              const bagCountForFlavour = bagItems
                .filter((item) => !item.isMix && item.flavourId === flavour.id)
                .reduce((sum, item) => sum + item.quantity, 0);

              return (
                <FlavourCard
                  key={flavour.id}
                  flavour={flavour}
                  bagCountForFlavour={bagCountForFlavour}
                  onAddToBag={handleAddToBag}
                />
              );
            })}

            {showMixCard && (
              <MixFlavourCard
                bagCountForMix={bagCountForMix}
                onAddMixToBag={handleAddMixToBag}
              />
            )}
          </div>

          {/* Inline Order Confirmation Bar */}
          <div className="mt-10 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h3 className="font-display text-lg font-bold text-slate-900">
                {totalCups > 0
                  ? `${totalCups} ${totalCups === 1 ? 'slushy' : 'slushies'} ready to confirm · R${totalPrice}`
                  : 'Ready to send your order?'}
              </h3>
              <p className="mt-0.5 text-sm text-slate-600">
                {totalCups > 0
                  ? 'Open your Order Bag to review your cups, choose Cash or Card, save your proof receipt, and send on WhatsApp.'
                  : 'Add one or more flavours above, then open your Order Bag to confirm and order on WhatsApp.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>
                {totalCups > 0
                  ? `Confirm Order in Bag (${totalCups})`
                  : 'Open Order Bag'}
              </span>
            </button>
          </div>
        </section>

        {/* Simple Pricing & Pickup Location */}
        <section className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-2">
            <div id="pricing" className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <p className="text-xs font-medium text-slate-500">Simple Menu Pricing</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900">
                Plain, Mixed, or With Extras
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Available across all five flavours: Raspberry, Blueberry, Naartjie, Pineapple, and
                Cream Soda.
              </p>

              <dl className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                <div className="flex items-baseline justify-between gap-4 py-4">
                  <div>
                    <dt className="text-sm font-semibold text-slate-900">Plain Slushy</dt>
                    <dd className="mt-0.5 text-xs text-slate-600">
                      Pure crushed ice with your single favourite flavour.
                    </dd>
                  </div>
                  <dd className="font-display text-lg font-bold text-slate-900 tabular-nums shrink-0">
                    R{PLAIN_PRICE}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-4">
                  <div>
                    <dt className="text-sm font-semibold text-slate-900">Mix Flavours</dt>
                    <dd className="mt-0.5 text-xs text-slate-600">
                      Swirl two or more flavours together in one cup.
                    </dd>
                  </div>
                  <dd className="font-display text-lg font-bold text-slate-900 tabular-nums shrink-0">
                    R{MIX_PRICE}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-4">
                  <div>
                    <dt className="text-sm font-semibold text-slate-900">
                      With Extras — Sweets or Fruit
                    </dt>
                    <dd className="mt-0.5 text-xs text-slate-600">
                      Topped with your choice of sweets or fresh fruit pieces.
                    </dd>
                  </div>
                  <dd className="font-display text-lg font-bold text-slate-900 tabular-nums shrink-0">
                    R{EXTRAS_PRICE}
                  </dd>
                </div>
              </dl>
            </div>

            <div id="location" className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-3.5 w-3.5 text-slate-700 shrink-0" aria-hidden="true" />
                  <span>Pickup Location</span>
                </div>
                <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900">
                  {SHOP_LOCATION}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Freshly blended in Gaba Kanganama (Maheleheleni). Pick or mix your slushies
                  above, open your Order Bag to choose Cash or Card, save your proof receipt, and
                  tap Order Now on WhatsApp. Thank you for shopping at Ndweli&apos;s Slushies!
                </p>
              </div>

              <div className="mt-6 border-t border-slate-200 pt-5">
                <p className="text-xs font-medium text-slate-500">WhatsApp Orders</p>
                <p className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums">
                  +27 84 260 8773
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="font-display text-base font-bold text-slate-900">
              Ndweli&apos;s Slushies
            </p>
            <p className="mt-0.5 text-xs text-slate-600">
              {SHOP_LOCATION} · Plain R{PLAIN_PRICE} · Mix R{MIX_PRICE} · With Extras (Sweets or Fruit) R{EXTRAS_PRICE}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600">
            <a href="#flavours" className="hover:text-slate-900 hover:underline underline-offset-4">
              Choose Flavours
            </a>
            <a href="#pricing" className="hover:text-slate-900 hover:underline underline-offset-4">
              Pricing
            </a>
            <a href="#location" className="hover:text-slate-900 hover:underline underline-offset-4">
              Location
            </a>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              className="hover:text-slate-900 hover:underline underline-offset-4 cursor-pointer"
            >
              Order Bag ({totalCups})
            </button>
          </div>
        </div>
      </footer>

      <OrderDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        items={bagItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
        whatsappPhone={whatsappPhone}
      />
    </div>
  );
}
