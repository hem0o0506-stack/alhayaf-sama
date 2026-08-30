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

export function slugify(text: string) {
  return text
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, '');
}
