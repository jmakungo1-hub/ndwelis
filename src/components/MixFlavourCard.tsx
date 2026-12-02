import { useState } from 'react';
import { Check, CupSoda, Plus } from 'lucide-react';
import {
  EXTRAS_PRICE,
  ExtraChoice,
  FLAVOURS,
  MIX_IMAGE,
  MIX_PRICE,
  SlushyStyle,
  getUnitPrice,
} from '../data/menu';

interface MixFlavourCardProps {
  bagCountForMix: number;
  onAddMixToBag: (
    flavourIds: string[],
    flavourNames: string[],
    style: SlushyStyle,
    extraChoice?: ExtraChoice
  ) => void;
}

export function MixFlavourCard({
  bagCountForMix,
  onAddMixToBag,
}: MixFlavourCardProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(['raspberry', 'cream-soda']);
  const [style, setStyle] = useState<SlushyStyle>('plain');
  const [extraChoice, setExtraChoice] = useState<ExtraChoice>('sweets');
  const [imageFailed, setImageFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const unitPrice = style === 'plain' ? MIX_PRICE : getUnitPrice(style);
  const canAdd = selectedIds.length >= 2;

  const toggleFlavour = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAdd = () => {
    if (!canAdd) return;
    const names = FLAVOURS.filter((f) => selectedIds.includes(f.id)).map((f) => f.name);
    onAddMixToBag(selectedIds, names, style, style === 'extras' ? extraChoice : undefined);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-sm">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {!imageFailed ? (
          <img
            src={MIX_IMAGE}
            alt="Half raspberry and half cream soda slushy topped with sweets alongside half blueberry and half naartjie topped with fruit"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-rose-100 via-amber-100 to-emerald-100 p-6 text-center text-slate-900">
            <CupSoda className="h-10 w-10 opacity-80" aria-hidden="true" />
            <span className="font-display text-lg font-semibold">Half &amp; Half Mix</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span>Half &amp; Half Blend</span>
              <span aria-hidden="true">·</span>
              <span>Crushed Ice</span>
            </div>
            {bagCountForMix > 0 && (
              <span className="font-semibold text-emerald-700 tabular-nums">
                {bagCountForMix} in bag
              </span>
            )}
          </div>

          <div className="mt-1.5 flex items-baseline justify-between gap-3">
            <h3 className="font-display text-xl font-bold text-slate-900">
              Mix Flavours
            </h3>
            <span className="text-base font-semibold text-slate-900 tabular-nums shrink-0">
              R{unitPrice}
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Mix 2 or more flavours — like half Raspberry &amp; half Cream Soda, or half Blueberry
            &amp; half Naartjie.
          </p>

          <div className="mt-3">
            <div
              role="group"
              aria-label="Choose flavours to mix"
              className="flex flex-wrap gap-1.5"
            >
              {FLAVOURS.map((flavour) => {
                const selected = selectedIds.includes(flavour.id);
                return (
                  <button
                    key={flavour.id}
                    type="button"
                    onClick={() => toggleFlavour(flavour.id)}
                    aria-pressed={selected}
                    className={`min-h-[32px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      selected
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    {flavour.name}
                  </button>
                );
              })}
            </div>
            {!canAdd && (
              <p className="mt-1.5 text-xs font-medium text-rose-700">
                Select at least 2 flavours to mix.
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
          <div
            role="group"
            aria-label="Mixed slushy style choice"
            className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1"
          >
            <button
              type="button"
              onClick={() => setStyle('plain')}
              className={`min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                style === 'plain'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mixed Plain · R{MIX_PRICE}
            </button>
            <button
              type="button"
              onClick={() => setStyle('extras')}
              className={`min-h-[38px] rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                style === 'extras'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With Extras · R{EXTRAS_PRICE}
            </button>
          </div>

          {style === 'extras' && (
            <div
              role="group"
              aria-label="Mixed slushy extra topping"
              className="grid grid-cols-3 gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1"
            >
              <button
                type="button"
                onClick={() => setExtraChoice('sweets')}
                className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  extraChoice === 'sweets'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sweets
              </button>
              <button
                type="button"
                onClick={() => setExtraChoice('fruit')}
                className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  extraChoice === 'fruit'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fruit
              </button>
              <button
                type="button"
                onClick={() => setExtraChoice('both')}
                className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  extraChoice === 'both'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Both
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={!canAdd}
            onClick={handleAdd}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 whitespace-nowrap cursor-pointer"
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span>Added Mix to Order Bag</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Mix to Order · R{unitPrice}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
