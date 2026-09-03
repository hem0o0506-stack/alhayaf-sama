'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@/components/ui/Button';
import ImageUploader from '@/components/admin/ImageUploader';
import FormSection from '@/components/admin/FormSection';
import StreetsEditor from '@/components/admin/StreetsEditor';
import PropertyLinksEditor from '@/components/admin/PropertyLinksEditor';
import CustomTagsEditor from '@/components/admin/CustomTagsEditor';
import LocationPicker from '@/components/admin/LocationPickerLoader';
import InternalInfoSection from '@/components/admin/InternalInfoSection';
import PropertyVideosManager from '@/components/admin/PropertyVideosManager';
import { createProperty, updateProperty } from '@/app/admin/(dashboard)/properties/actions';
import {
  PROPERTY_TYPES,
  PROPERTY_CATEGORIES,
  PURPOSES,
  PROPERTY_FEATURES,
  FACADES,
  PRICE_TYPES,
  PROPERTY_STATUSES,
} from '@/lib/constants';
import type { PropertyWithImages } from '@/types/database.types';

const inputClass =
  'w-full rounded-lg border border-white/10 bg-surface-light px-4 py-2.5 text-sm outline-none focus:border-brand-gold';
const labelClass = 'mb-1.5 block text-sm font-medium text-white/80';

export default function PropertyForm({ property }: { property?: PropertyWithImages }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [priceType, setPriceType] = useState(property?.price_type ?? 'fixed');
  const cityRef = useRef<HTMLInputElement>(null);
  const districtRef = useRef<HTMLInputElement>(null);

  // يُستدعى عند تحديد الموقع من الخريطة — يعبّئ المدينة والحي تلقائياً
  // مع إبقائهما قابلين للتعديل اليدوي الكامل بعد ذلك
  function handleLocationResolved(city: string, district: string) {
    if (city && cityRef.current) cityRef.current.value = city;
    if (district && districtRef.current) districtRef.current.value = district;
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = property
        ? await updateProperty(property.id, formData)
        : await createProperty(formData);
      if (result?.error) {
        setError(result.error);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      router.push('/admin/properties');
      router.refresh();
    });
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-400/40 bg-red-400/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <p className="rounded-lg bg-brand-gold/10 p-3 text-xs text-gold-accent">
        جميع الحقول اختيارية — أي حقل تتركه فارغاً لن يظهر للمستخدم إطلاقاً.
      </p>

      {/* 1. المعلومات الأساسية */}
      <FormSection title="1. المعلومات الأساسية" defaultOpen>
        <div>
          <label className={labelClass}>اسم أو عنوان العقار</label>
          <input name="title" defaultValue={property?.title ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>وصف العقار</label>
          <textarea
            name="description"
            rows={4}
            defaultValue={property?.description ?? ''}
            className={inputClass}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>نوع العقار</label>
            <select
              name="property_type"
              defaultValue={property?.property_type ?? ''}
              className={inputClass}
            >
              <option value="">— اختر —</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>تصنيف العقار</label>
            <select
              name="category"
              defaultValue={property?.category ?? 'residential'}
              className={inputClass}
            >
              {PROPERTY_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>الغرض</label>
            <select
              name="purpose_text"
              defaultValue={property?.purpose_text ?? ''}
              className={inputClass}
            >
              <option value="">— اختر —</option>
              {PURPOSES.map((p) => (
                <option key={p.value} value={p.label}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </FormSection>

      {/* 2. السعر والسوم */}
      <FormSection title="2. السعر والسوم">
        <div>
          <label className={labelClass}>طريقة عرض السعر</label>
          <select
            name="price_type"
            value={priceType}
            onChange={(e) => setPriceType(e.target.value as any)}
            className={inputClass}
          >
            {PRICE_TYPES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        {priceType === 'fixed' && (
          <div>
            <label className={labelClass}>السعر (ريال)</label>
            <input
              name="price"
              type="number"
              defaultValue={property?.price ?? ''}
              className={inputClass}
            />
          </div>
        )}

        {(priceType === 'min' || priceType === 'range') && (
          <div>
            <label className={labelClass}>الحد الأدنى (ريال)</label>
            <input
              name="price_min"
              type="number"
              defaultValue={property?.price_min ?? ''}
              className={inputClass}
            />
          </div>
        )}

        {(priceType === 'max' || priceType === 'range') && (
          <div>
            <label className={labelClass}>الحد الأعلى (ريال)</label>
            <input
              name="price_max"
              type="number"
              defaultValue={property?.price_max ?? ''}
              className={inputClass}
            />
          </div>
        )}

        <div>
          <label className={labelClass}>السوم الحالي (اختياري)</label>
          <input
            name="current_bid"
            type="number"
            defaultValue={property?.current_bid ?? ''}
            placeholder="مثال: 600000"
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* 3. الموقع */}
      <FormSection title="3. الموقع">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <div>
            <label className={labelClass}>المدينة</label>
            <input
              ref={cityRef}
              name="city"
              defaultValue={property?.city ?? ''}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>المنطقة</label>
            <input name="region" defaultValue={property?.region ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>الحي</label>
            <input
              ref={districtRef}
              name="district"
              defaultValue={property?.district ?? ''}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>الموقع التفصيلي</label>
          <input
            name="detailed_location"
            defaultValue={property?.detailed_location ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>رابط Google Maps (اختياري)</label>
          <input name="map_url" defaultValue={property?.map_url ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>
            موقع العقار على الخريطة (اختياري — لإظهاره في خريطة الموقع)
          </label>
          <LocationPicker
            initialLat={property?.latitude}
            initialLng={property?.longitude}
            onResolved={handleLocationResolved}
          />
        </div>
      </FormSection>

      {/* 4. المساحات والأبعاد */}
      <FormSection title="4. المساحات والأبعاد">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <div>
            <label className={labelClass}>مساحة الأرض (م²)</label>
            <input name="land_area" type="number" step="0.01" defaultValue={property?.land_area ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>مسطح البناء (م²)</label>
            <input name="building_area" type="number" step="0.01" defaultValue={property?.building_area ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>مساحة العقار (م²)</label>
            <input name="area_sqm" type="number" step="0.01" defaultValue={property?.area_sqm ?? ''} className={inputClass} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          <div>
            <label className={labelClass}>الطول (م)</label>
            <input name="land_length" type="number" step="0.01" defaultValue={property?.land_length ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>العرض (م)</label>
            <input name="land_width" type="number" step="0.01" defaultValue={property?.land_width ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>العمق (م)</label>
            <input name="land_depth" type="number" step="0.01" defaultValue={property?.land_depth ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>طول الواجهة (م)</label>
            <input name="frontage_length" type="number" step="0.01" defaultValue={property?.frontage_length ?? ''} className={inputClass} />
          </div>
        </div>
        <div>
          <label className={labelClass}>أبعاد إضافية</label>
          <input name="extra_dimensions" defaultValue={property?.extra_dimensions ?? ''} className={inputClass} />
        </div>
      </FormSection>

      {/* 5. تفاصيل المبنى */}
      <FormSection title="5. تفاصيل المبنى">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          <div>
            <label className={labelClass}>عدد الغرف</label>
            <input name="rooms" type="number" defaultValue={property?.rooms ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>غرف النوم</label>
            <input name="bedrooms" type="number" defaultValue={property?.bedrooms ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>الحمامات</label>
            <input name="bathrooms" type="number" defaultValue={property?.bathrooms ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>الصالات</label>
            <input name="living_rooms" type="number" defaultValue={property?.living_rooms ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>المجالس</label>
            <input name="majlis_count" type="number" defaultValue={property?.majlis_count ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>المطابخ</label>
            <input name="kitchens" type="number" defaultValue={property?.kitchens ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>مواقف السيارات</label>
            <input name="parking_spots" type="number" defaultValue={property?.parking_spots ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>عدد الطوابق</label>
            <input name="floors" type="number" defaultValue={property?.floors ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>عمر العقار (سنة)</label>
            <input name="property_age" type="number" defaultValue={property?.property_age ?? ''} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>سنة البناء</label>
            <input name="build_year" type="number" defaultValue={property?.build_year ?? ''} className={inputClass} />
          </div>
        </div>
      </FormSection>

      {/* 6. الشوارع والواجهات */}
      <FormSection title="6. الشوارع والواجهات">
        <div>
          <label className={labelClass}>الشوارع المحيطة</label>
          <StreetsEditor initialStreets={property?.streets ?? []} />
        </div>
        <div className="mt-4">
          <label className={labelClass}>واجهات العقار (يمكن اختيار أكثر من واجهة)</label>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            {FACADES.map((facade) => (
              <label key={facade} className="flex items-center gap-2 text-sm text-white/70">
                <input
                  type="checkbox"
                  name="facades"
                  value={facade}
                  defaultChecked={property?.facades?.includes(facade)}
                  className="h-4 w-4 accent-brand-gold"
                />
                {facade}
              </label>
            ))}
          </div>
        </div>
      </FormSection>

      {/* 7. المميزات والخدمات */}
      <FormSection title="7. المميزات والخدمات">
        <p className="mb-1 text-xs text-white/40">
          اختر من القائمة الجاهزة، أو أضف أي ميزة أو خدمة غير موجودة.
        </p>
        <CustomTagsEditor
          fieldName="features"
          presetOptions={PROPERTY_FEATURES}
          initialSelected={property?.features ?? []}
        />
      </FormSection>

      {/* 8. الصور والفيديوهات */}
      <FormSection title="8. الصور والفيديوهات" defaultOpen>
        <ImageUploader name="images" existingImages={property?.property_images ?? []} />
        <div className="mt-4">
          <label className={labelClass}>فيديوهات العقار (يمكن إضافة أكثر من فيديو)</label>
          <PropertyVideosManager
            propertyId={property?.id}
            legacyVideoUrl={property?.video_url}
            existingVideos={property?.property_videos ?? []}
          />
        </div>
      </FormSection>

      {/* 9. الروابط */}
      <FormSection title="9. الروابط المخصصة">
        <PropertyLinksEditor initialLinks={property?.property_links ?? []} />
      </FormSection>

      {/* 10. تاريخ العرض */}
      <FormSection title="10. تاريخ العرض">
        <div>
          <label className={labelClass}>تاريخ نشر العرض</label>
          <input
            type="date"
            name="published_at"
            defaultValue={
              property?.published_at
                ? property.published_at.slice(0, 10)
                : new Date().toISOString().slice(0, 10)
            }
            className={inputClass}
          />
          <p className="mt-1 text-xs text-white/40">
            اتركه فارغاً إن لم ترغب بإظهار تاريخ النشر للمستخدم.
          </p>
        </div>
      </FormSection>

      {/* 11. حالة العقار */}
      <FormSection title="11. حالة العقار" defaultOpen>
        <div>
          <label className={labelClass}>الحالة</label>
          <select name="status" defaultValue={property?.status ?? 'available'} className={inputClass}>
            {PROPERTY_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 text-sm text-white/80">
            <input
              type="checkbox"
              name="is_featured"
              defaultChecked={property?.is_featured}
              className="h-4 w-4 accent-brand-gold"
            />
            عرض مميز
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
      </FormSection>

      {/* 12. معلومات إضافية */}
      <FormSection title="12. معلومات إضافية">
        <div>
          <label className={labelClass}>ملاحظات / شروط / تفاصيل أخرى</label>
          <textarea
            name="additional_info"
            rows={4}
            defaultValue={property?.additional_info ?? ''}
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* 13. معلومات داخلية خاصة بالإدارة — لا تظهر للزوار إطلاقاً */}
      <FormSection title="13. معلومات داخلية خاصة بالإدارة 🔒">
        <InternalInfoSection info={property?.property_internal_info} />
      </FormSection>

      <div className="sticky bottom-0 border-t border-white/10 bg-surface py-4">
        <Button type="submit" loading={isPending} className="w-full md:w-auto">
          {property ? 'حفظ التعديلات' : 'إضافة العقار'}
        </Button>
      </div>
    </form>
  );
}
