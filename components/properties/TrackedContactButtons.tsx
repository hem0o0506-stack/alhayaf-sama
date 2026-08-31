'use client';

import { MessageCircle, Phone } from 'lucide-react';
import { recordInteraction } from '@/lib/analytics';

export default function TrackedContactButtons({
  propertyId,
  whatsappLink,
  phoneNumber,
  isUnavailable,
}: {
  propertyId: string;
  whatsappLink: string | null;
  phoneNumber?: string;
  isUnavailable: boolean;
}) {
  if (!whatsappLink && !phoneNumber) return null;

  return (
    <>
      {/* أزرار عادية ضمن سياق الصفحة (سطح المكتب والجوال) */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordInteraction('whatsapp_click', propertyId)}
            className="btn-gold flex-1"
          >
            <MessageCircle size={18} />
            {isUnavailable ? 'استفسر عن عقارات مشابهة' : 'تواصل عبر واتساب'}
          </a>
        )}
        {phoneNumber && (
          <a
            href={`tel:${phoneNumber.replace(/[^0-9+]/g, '')}`}
            onClick={() => recordInteraction('call_click', propertyId)}
            className="btn-outline flex-1"
          >
            <Phone size={18} />
            اتصال
          </a>
        )}
      </div>

      {/* شريط ثابت أسفل الشاشة على الجوال فقط — لا يغطي المحتوى لأنه خارج التدفق الطبيعي فقط بارتفاع صغير */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-white/10 bg-surface/95 p-3 backdrop-blur-md sm:hidden">
        {whatsappLink && (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => recordInteraction('whatsapp_click', propertyId)}
            className="btn-gold flex-1 text-sm"
          >
            <MessageCircle size={16} />
            واتساب
          </a>
        )}
        {phoneNumber && (
          <a
            href={`tel:${phoneNumber.replace(/[^0-9+]/g, '')}`}
            onClick={() => recordInteraction('call_click', propertyId)}
            className="btn-outline flex-1 text-sm"
          >
            <Phone size={16} />
            اتصال
          </a>
        )}
      </div>
      {/* حشوة سفلية على الجوال حتى لا يغطي الشريط الثابت آخر المحتوى */}
      <div className="h-16 sm:hidden" />
    </>
  );
}
