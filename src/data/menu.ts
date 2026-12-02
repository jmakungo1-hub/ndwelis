import heroSlushiesImg from '../assets/images/hero_slushies_lineup_1796137469261.jpg';
import raspberryImg from '../assets/images/slushy_raspberry_1796137469850.jpg';
import blueberryImg from '../assets/images/slushy_blueberry_1796137470090.jpg';
import naartjieImg from '../assets/images/slushy_naartjie_1796137470398.jpg';
import pineappleImg from '../assets/images/slushy_pineapple_1796137472113.jpg';
import creamSodaImg from '../assets/images/slushy_cream_soda_1796137470481.jpg';

export type SlushyCategory = 'berry-citrus' | 'tropical-classic';
export type SlushyStyle = 'plain' | 'extras';
export type ExtraChoice = 'sweets' | 'fruit';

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
  style: SlushyStyle;
  extraChoice?: ExtraChoice;
  quantity: number;
  unitPrice: number;
}

export const PLAIN_PRICE = 15;
export const EXTRAS_PRICE = 20;
export const SHOP_LOCATION = 'Gaba Kanganama (Maheleheleni)';
export const DEFAULT_WHATSAPP_PHONE = '27842608773';
export const HERO_IMAGE = heroSlushiesImg;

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

export function buildOrderKey(
  flavourId: string,
  style: SlushyStyle,
  extraChoice?: ExtraChoice
): string {
  return style === 'extras'
    ? `${flavourId}__extras__${extraChoice ?? 'sweets'}`
    : `${flavourId}__plain`;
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
}

export function formatWhatsAppOrderMessage({
  items,
  customerName,
  note,
}: WhatsAppMessageInput): string {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const lines: string[] = [
    "Hi Ndweli! I'd like to place a slushy order:",
    '',
  ];

  items.forEach((item, index) => {
    const styleText =
      item.style === 'extras'
        ? `With Extras (${item.extraChoice === 'fruit' ? 'Fruit' : 'Sweets'})`
        : 'Plain';
    const lineTotal = item.unitPrice * item.quantity;
    lines.push(
      `${index + 1}. ${item.quantity}x ${item.flavourName} Slushy — ${styleText} (R${item.unitPrice} each) = R${lineTotal}`
    );
  });

  lines.push('');
  lines.push(`Total: R${total}`);
  lines.push(`Location: ${SHOP_LOCATION}`);

  if (customerName && customerName.trim()) {
    lines.push(`Name: ${customerName.trim()}`);
  }
  if (note && note.trim()) {
    lines.push(`Note: ${note.trim()}`);
  }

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
