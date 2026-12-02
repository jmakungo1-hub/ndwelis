import heroSlushiesImg from '../assets/images/hero_slushies_lineup_1796137469261.jpg';
import raspberryImg from '../assets/images/slushy_raspberry_1796137469850.jpg';
import blueberryImg from '../assets/images/slushy_blueberry_1796137470090.jpg';
import naartjieImg from '../assets/images/slushy_naartjie_1796137470398.jpg';
import pineappleImg from '../assets/images/slushy_pineapple_1796137472113.jpg';
import creamSodaImg from '../assets/images/slushy_cream_soda_1796137470481.jpg';
import halfAndHalfMixImg from '../assets/images/slushy_half_and_half_mix_1796193759886.jpg';

export type SlushyCategory = 'berry-citrus' | 'tropical-classic';
export type SlushyStyle = 'plain' | 'extras';
export type ExtraChoice = 'sweets' | 'fruit' | 'both';
export type PaymentMethod = 'cash' | 'card';

export interface FlavourItem {
  id: string;
  name: string;
  category: SlushyCategory;
  categoryLabel: string;
  description: string;
  image: string;
  accentHex: string;
  fallbackGradient: string;
}

export interface OrderLineItem {
  key: string;
  flavourId: string;
  flavourName: string;
  isMix?: boolean;
  mixedFlavours?: string[];
  style: SlushyStyle;
  extraChoice?: ExtraChoice;
  quantity: number;
  unitPrice: number;
}

export const PLAIN_PRICE = 15;
export const MIX_PRICE = 15;
export const EXTRAS_PRICE = 20;
export const SHOP_LOCATION = 'Gaba Kanganama (Maheleheleni)';
export const DEFAULT_WHATSAPP_PHONE = '27842608773';
export const HERO_IMAGE = heroSlushiesImg;
export const MIX_IMAGE = halfAndHalfMixImg;

export const FLAVOURS: FlavourItem[] = [
  {
    id: 'raspberry',
    name: 'Raspberry',
    category: 'berry-citrus',
    categoryLabel: 'Berry Crush',
    description: 'Bright ruby-red raspberry blended into fine, frosty ice with a tangy berry finish.',
    image: raspberryImg,
    accentHex: '#be123c',
    fallbackGradient: 'from-rose-100 to-rose-200 text-rose-900',
  },
  {
    id: 'blueberry',
    name: 'Blueberry',
    category: 'berry-citrus',
    categoryLabel: 'Berry Crush',
    description: 'Deep indigo blueberry chill with smooth sweetness and crisp crushed ice.',
    image: blueberryImg,
    accentHex: '#1d4ed8',
    fallbackGradient: 'from-blue-100 to-indigo-200 text-indigo-900',
  },
  {
    id: 'naartjie',
    name: 'Naartjie',
    category: 'berry-citrus',
    categoryLabel: 'Citrus Crush',
    description: 'Zesty South African naartjie burst made cold and refreshing for sunny afternoons.',
    image: naartjieImg,
    accentHex: '#c2410c',
    fallbackGradient: 'from-orange-100 to-amber-200 text-orange-900',
  },
  {
    id: 'pineapple',
    name: 'Pineapple',
    category: 'tropical-classic',
    categoryLabel: 'Tropical Chill',
    description: 'Golden tropical pineapple crushed with ice for a sweet, crisp island taste.',
    image: pineappleImg,
    accentHex: '#b45309',
    fallbackGradient: 'from-yellow-100 to-amber-200 text-amber-900',
  },
  {
    id: 'cream-soda',
    name: 'Cream Soda',
    category: 'tropical-classic',
    categoryLabel: 'Classic Favourite',
    description: 'Beloved emerald green cream soda spun into smooth, frosty slush.',
    image: creamSodaImg,
    accentHex: '#15803d',
    fallbackGradient: 'from-emerald-100 to-green-200 text-emerald-900',
  },
];

export function getUnitPrice(style: SlushyStyle): number {
  return style === 'extras' ? EXTRAS_PRICE : PLAIN_PRICE;
}

export function formatExtraLabel(extraChoice?: ExtraChoice): string {
  if (extraChoice === 'fruit') return 'Fruit';
  if (extraChoice === 'both') return 'Sweets & Fruit';
  return 'Sweets';
}

export function formatMixFlavoursLabel(mixedFlavours: string[]): string {
  if (mixedFlavours.length === 2) {
    return `Half ${mixedFlavours[0]} + Half ${mixedFlavours[1]}`;
  }
  return mixedFlavours.join(' + ');
}

export function buildOrderKey(
  flavourId: string,
  style: SlushyStyle,
  extraChoice?: ExtraChoice
): string {
  return style === 'extras'
    ? `${flavourId}__extras__${extraChoice ?? 'sweets'}`
    : `${flavourId}__plain`;
}

export function buildMixOrderKey(
  flavourIds: string[],
  style: SlushyStyle,
  extraChoice?: ExtraChoice
): string {
  const sortedIds = [...flavourIds].sort().join('-');
  return style === 'extras'
    ? `mix__${sortedIds}__extras__${extraChoice ?? 'sweets'}`
    : `mix__${sortedIds}__plain`;
}

export function generateOrderRef(): string {
  const code = Math.floor(1000 + Math.random() * 9000);
  return `NS-${code}`;
}

/**
 * Normalizes a phone number into international digits suitable for wa.me links.
 * Converts local South African numbers starting with 0 (e.g. 072 123 4567) to 27721234567.
 */
export function normalizeWhatsAppDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0') && digits.length === 10) {
    return `27${digits.slice(1)}`;
  }
  if (digits.startsWith('27')) {
    return digits;
  }
  return digits;
}

export interface WhatsAppMessageInput {
  items: OrderLineItem[];
  customerName?: string;
  note?: string;
  paymentMethod?: PaymentMethod;
  includeReceipt?: boolean;
  orderRef?: string;
}

export function formatWhatsAppOrderMessage({
  items,
  customerName,
  note,
  paymentMethod = 'cash',
  includeReceipt = true,
  orderRef,
}: WhatsAppMessageInput): string {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const lines: string[] = [
    "Hi Ndweli! I'd like to place a slushy order:",
    '',
  ];

  items.forEach((item, index) => {
    const styleText =
      item.style === 'extras'
        ? `With Extras (${formatExtraLabel(item.extraChoice)})`
        : 'Plain';
    const label =
      item.isMix && item.mixedFlavours?.length
        ? `Mixed Slushy (${formatMixFlavoursLabel(item.mixedFlavours)})`
        : `${item.flavourName} Slushy`;
    const lineTotal = item.unitPrice * item.quantity;
    lines.push(
      `${index + 1}. ${item.quantity}x ${label} — ${styleText} (R${item.unitPrice} each) = R${lineTotal}`
    );
  });

  lines.push('');
  lines.push(`Total: R${total}`);
  lines.push(`Payment: ${paymentMethod === 'card' ? 'Card' : 'Cash'}`);
  lines.push(`Location: ${SHOP_LOCATION}`);

  if (customerName && customerName.trim()) {
    lines.push(`Name: ${customerName.trim()}`);
  }
  if (note && note.trim()) {
    lines.push(`Note: ${note.trim()}`);
  }
  if (includeReceipt && orderRef) {
    lines.push(`Order Proof / Receipt Ref: #${orderRef}`);
  }

  lines.push('');
  lines.push("Thank you for shopping at Ndweli's Slushies!");

  return lines.join('\n');
}

export function buildWhatsAppHref(phoneRaw: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phoneRaw);
  const encoded = encodeURIComponent(message);
  if (digits.length >= 9) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export function createReceiptCanvasDataUrl(params: {
  items: OrderLineItem[];
  orderRef: string;
  paymentMethod: PaymentMethod;
  customerName?: string;
  note?: string;
  timestampLabel: string;
}): string | null {
  const { items, orderRef, paymentMethod, customerName, note, timestampLabel } = params;
  const width = 680;
  const lineHeight = 32;
  const itemLinesCount = items.reduce((acc, item) => {
    return acc + (item.isMix && item.mixedFlavours && item.mixedFlavours.length > 2 ? 3 : 2);
  }, 0);
  const extraMetaLines = 1 + (customerName?.trim() ? 1 : 0) + (note?.trim() ? 1 : 0);
  const height = 400 + itemLinesCount * 28 + extraMetaLines * 28;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  let y = 72;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText("NDWELI'S SLUSHIES", 48, y);

  y += 28;
  ctx.fillStyle = '#475569';
  ctx.font = '16px sans-serif';
  ctx.fillText(SHOP_LOCATION, 48, y);

  y += 24;
  ctx.fillText('WhatsApp: +27 84 260 8773', 48, y);

  y += 24;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, y);
  ctx.lineTo(width - 48, y);
  ctx.stroke();

  y += 30;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`Customer Proof · Receipt #${orderRef}`, 48, y);

  ctx.fillStyle = '#64748b';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(timestampLabel, width - 48, y);
  ctx.textAlign = 'left';

  y += 26;
  ctx.fillStyle = '#334155';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Payment Method: ${paymentMethod === 'card' ? 'Card' : 'Cash'}`, 48, y);

  if (customerName?.trim()) {
    y += 26;
    ctx.fillStyle = '#334155';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Customer: ${customerName.trim()}`, 48, y);
  }

  if (note?.trim()) {
    y += 26;
    ctx.fillStyle = '#334155';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Note: ${note.trim().slice(0, 52)}`, 48, y);
  }

  y += 22;
  ctx.strokeStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(48, y);
  ctx.lineTo(width - 48, y);
  ctx.stroke();

  y += 32;
  items.forEach((item) => {
    const title =
      item.isMix && item.mixedFlavours?.length
        ? `${item.quantity}x Mix (${formatMixFlavoursLabel(item.mixedFlavours)})`
        : `${item.quantity}x ${item.flavourName} Slushy`;
    const styleLabel =
      item.style === 'extras'
        ? `With Extras (${formatExtraLabel(item.extraChoice)}) · R${item.unitPrice} each`
        : `Plain · R${item.unitPrice} each`;
    const rowTotal = `R${item.unitPrice * item.quantity}`;

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(title.slice(0, 44), 48, y);

    ctx.textAlign = 'right';
    ctx.fillText(rowTotal, width - 48, y);
    ctx.textAlign = 'left';

    y += 22;
    ctx.fillStyle = '#64748b';
    ctx.font = '14px sans-serif';
    ctx.fillText(styleLabel, 48, y);

    y += lineHeight;
  });

  y += 6;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, y);
  ctx.lineTo(width - 48, y);
  ctx.stroke();

  const grandTotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  y += 36;
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('TOTAL', 48, y);
  ctx.textAlign = 'right';
  ctx.fillText(`R${grandTotal}`, width - 48, y);
  ctx.textAlign = 'left';

  y += 34;
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText("Thank you for shopping at Ndweli's Slushies!", 48, y);

  return canvas.toDataURL('image/png');
}
