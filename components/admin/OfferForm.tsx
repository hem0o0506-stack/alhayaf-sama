'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import OfferGalleryUploader from '@/components/admin/OfferGalleryUploader';
import { createOffer, updateOffer } from '@/app/admin/(dashboard)/offers/actions';
import type { OfferWithImages } from '@/types/database.types';

export default function OfferForm({ offer }: { offer?: OfferWithImages }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = offer
        ? await updateOffer(offer.id, formData)
        : await createOffer(formData);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.push('/admin/offers');
      router.refresh();
    });
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-brand-black px-4 py-2.5 text-sm outline-none focus:border-brand-gold';
  const labelClass = 'mb-1.5 block text-sm font-medium text-white/80';

  return (
    <form action={handleSubmit} className="space-y-5">
      <div>
        <label className={labelClass}>عنوان العرض</label>
        <input
          name="title"
          required
          defaultValue={offer?.title}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>الوصف</label>
        <textarea
          name="description"
          rows={4}
          defaultValue={offer?.description ?? ''}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>السعر (اختياري)</label>
        <input
          name="price"
          type="number"
          placeholder="اتركه فارغاً إن لم يكن للعرض سعر محدد"
          defaultValue={offer?.price ?? ''}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>الصورة الرئيسية (تظهر في البطاقات)</label>
          <input type="file" name="image" accept="image/*" className={inputClass} />
          {offer?.image_url && (
            <p className="mt-1 truncate text-xs text-white/40">
              الصورة الحالية محفوظة — اختر صورة جديدة فقط لاستبدالها
            </p>
          )}
        </div>
        <div>
          <label className={labelClass}>فيديو العرض (اختياري)</label>
          <input type="file" name="video" accept="video/*" className={inputClass} />
        </div>
      </div>

      <OfferGalleryUploader existingImages={offer?.offer_images ?? []} />

      <div>
        <label className={labelClass}>رابط خارجي (اختياري)</label>
        <input
          name="external_url"
          defaultValue={offer?.external_url ?? ''}
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>تاريخ البداية</label>
          <input
            type="date"
            name="start_date"
            defaultValue={offer?.start_date ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>تاريخ النهاية</label>
          <input
            type="date"
            name="end_date"
            defaultValue={offer?.end_date ?? ''}
            className={inputClass}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-white/80">
        <input
          type="checkbox"
          name="is_active"
          defaultChecked={offer?.is_active ?? true}
          className="h-4 w-4 accent-brand-gold"
        />
        عرض فعّال (ظاهر للزوار)
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" loading={isPending}>
        {offer ? 'حفظ التعديلات' : 'إضافة العرض'}
      </Button>
    </form>
  );
}
