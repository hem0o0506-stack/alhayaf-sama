'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import ImageUploader from '@/components/admin/ImageUploader';
import { createProperty, updateProperty } from '@/app/admin/(dashboard)/properties/actions';
import type { PropertyWithImages } from '@/types/database.types';

export default function PropertyForm({
  property,
}: {
  property?: PropertyWithImages;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = property
        ? await updateProperty(property.id, formData)
        : await createProperty(formData);

      if (result?.error) {
        setError(result.error);
        return;
      }
      router.push('/admin/properties');
      router.refresh();
    });
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-brand-black px-4 py-2.5 text-sm outline-none focus:border-brand-gold';
  const labelClass = 'mb-1.5 block text-sm font-medium text-white/80';

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>اسم العقار</label>
          <input
            name="title"
            required
            defaultValue={property?.title}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>نوع العقار (اختياري)</label>
          <input
            name="property_type"
            placeholder="شقة، فيلا، أرض..."
            defaultValue={property?.property_type ?? ''}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>الغرض</label>
          <select
            name="purpose"
            defaultValue={property?.purpose ?? 'sale'}
            className={inputClass}
          >
            <option value="sale">للبيع</option>
            <option value="rent">للإيجار</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>الحالة</label>
          <select
            name="status"
            defaultValue={property?.status ?? 'for_sale'}
            className={inputClass}
          >
            <option value="for_sale">للبيع</option>
            <option value="for_rent">للإيجار</option>
            <option value="available">متاح</option>
            <option value="reserved">محجوز ⏳</option>
            <option value="rented">مؤجر ✓</option>
            <option value="sold">مباع ✓</option>
            <option value="unavailable">غير متاح</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>السعر (اتركه فارغاً = "السعر عند التواصل")</label>
          <input
            name="price"
            type="number"
            defaultValue={property?.price ?? ''}
            placeholder="اتركه فارغاً إن لم يكن هناك سعر معلن"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>المساحة (م²)</label>
          <input
            name="area_sqm"
            type="number"
            defaultValue={property?.area_sqm ?? ''}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>المدينة (اختياري)</label>
          <input
            name="city"
            defaultValue={property?.city ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>الحي (اختياري)</label>
          <input
            name="district"
            defaultValue={property?.district ?? ''}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>عدد الغرف</label>
          <input
            name="bedrooms"
            type="number"
            defaultValue={property?.bedrooms ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>عدد الحمامات</label>
          <input
            name="bathrooms"
            type="number"
            defaultValue={property?.bathrooms ?? ''}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>رابط الفيديو (اختياري)</label>
          <input
            name="video_url"
            defaultValue={property?.video_url ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>رابط Google Maps (اختياري)</label>
          <input
            name="map_url"
            defaultValue={property?.map_url ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>رابط خارجي (اختياري)</label>
          <input
            name="external_url"
            defaultValue={property?.external_url ?? ''}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>الوصف</label>
        <textarea
          name="description"
          rows={5}
          defaultValue={property?.description ?? ''}
          className={inputClass}
        />
      </div>

      <ImageUploader name="images" existingImages={property?.property_images ?? []} />

      <div className="flex gap-6">
        <label className="flex items-center gap-2 text-sm text-white/80">
          <input
            type="checkbox"
            name="is_featured"
            defaultChecked={property?.is_featured}
            className="h-4 w-4 accent-brand-gold"
          />
          عقار مميز
        </label>
        <label className="flex items-center gap-2 text-sm text-white/80">
          <input
            type="checkbox"
            name="is_published"
            defaultChecked={property?.is_published ?? true}
            className="h-4 w-4 accent-brand-gold"
          />
          منشور (ظاهر للزوار)
        </label>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" loading={isPending}>
        {property ? 'حفظ التعديلات' : 'إضافة العقار'}
      </Button>
    </form>
  );
}
