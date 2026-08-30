import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat('ar-SA', {
    style: 'currency',
    currency: 'SAR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function statusLabel(status: string) {
  const map: Record<string, string> = {
    for_sale: 'للبيع',
    for_rent: 'للإيجار',
    sold: 'مباع',
    rented: 'مؤجر',
  };
  return map[status] ?? status;
}

export function buildWhatsAppLink(phone: string, propertyTitle?: string) {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const message = propertyTitle
    ? `مرحباً، أرغب بالاستفسار عن العقار: ${propertyTitle}`
    : 'مرحباً، أرغب بالاستفسار';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

interface OfferMessageInput {
  title: string;
  description?: string | null;
  price?: number | null;
}

export function buildOfferWhatsAppLink(
  phone: string,
  offer: OfferMessageInput,
  offerUrl?: string
) {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const lines = [
    'السلام عليكم، أرغب بالاستفسار عن العرض التالي:',
    `اسم العرض: ${offer.title}`,
  ];
  if (offer.price) {
    lines.push(`السعر: ${formatPrice(offer.price)}`);
  }
  if (offer.description) {
    const shortDesc =
      offer.description.length > 200
        ? offer.description.slice(0, 200) + '...'
        : offer.description;
    lines.push(`التفاصيل: ${shortDesc}`);
  }
  if (offerUrl) {
    lines.push(`رابط العرض: ${offerUrl}`);
  }
  const message = lines.join('\n');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

interface PropertyMessageInput {
  title: string;
  price?: number | null;
  location?: string | null;
}

export function buildPropertyWhatsAppLink(
  phone: string,
  property: PropertyMessageInput,
  propertyUrl?: string,
  isUnavailable = false
) {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const lines = isUnavailable
    ? ['السلام عليكم، رأيت هذا العقار وأرغب بالاستفسار عن عقارات مشابهة:']
    : ['السلام عليكم، أرغب بالاستفسار عن العقار:'];

  lines.push(`اسم العقار: ${property.title}`);
  // لا تُضاف أي معلومة غير موجودة إلى الرسالة
  if (property.price) lines.push(`السعر: ${formatPrice(property.price)}`);
  if (property.location) lines.push(`الموقع: ${property.location}`);
  if (propertyUrl) lines.push(`رابط العقار: ${propertyUrl}`);

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * يبني نص السعر حسب النوع المختار من لوحة الأدمن.
 * يُرجع null إذا لم يكن هناك سعر — وعندها لا يُعرض قسم السعر إطلاقاً.
 */
export function formatPriceDisplay(property: {
  price_type?: string | null;
  price?: number | null;
  price_min?: number | null;
  price_max?: number | null;
  current_bid?: number | null;
}): { main: string | null; bid: string | null } {
  const type = property.price_type ?? 'fixed';
  let main: string | null = null;

  if (type === 'none') {
    main = null;
  } else if (type === 'on_request') {
    main = 'السعر عند التواصل';
  } else if (type === 'range' && property.price_min && property.price_max) {
    main = `من ${formatPrice(property.price_min)} إلى ${formatPrice(property.price_max)}`;
  } else if (type === 'min' && property.price_min) {
    main = `الحد الأدنى: ${formatPrice(property.price_min)}`;
  } else if (type === 'max' && property.price_max) {
    main = `الحد الأعلى: ${formatPrice(property.price_max)}`;
  } else if (property.price) {
    main = formatPrice(property.price);
  }

  const bid = property.current_bid
    ? `السوم الحالي: ${formatPrice(property.current_bid)}`
    : null;

  return { main, bid };
}

export function slugify(text: string) {
  return text
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, '');
}
