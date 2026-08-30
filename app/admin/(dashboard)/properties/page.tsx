import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Plus } from 'lucide-react';
import { formatPriceDisplay } from '@/lib/utils';
import { STATUS_CONFIG } from '@/components/properties/StatusOverlay';
import PropertyRowActions from '@/components/admin/PropertyRowActions';

export const dynamic = 'force-dynamic';

export default async function AdminPropertiesPage() {
  const supabase = createClient();
  const { data: properties } = await supabase
    .from('properties')
    .select('*, property_images(*)')
    .order('created_at', { ascending: false });

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-white md:text-2xl">
          إدارة العقارات
        </h1>
        <Link href="/admin/properties/new" className="btn-gold text-sm">
          <Plus size={18} />
          إضافة عقار
        </Link>
      </div>

      {/* عرض الجوال: بطاقات */}
      <div className="space-y-3 md:hidden">
        {(properties ?? []).map((property) => {
          const { main: price } = formatPriceDisplay(property);
          return (
            <div key={property.id} className="card-base p-4">
              <p className="font-bold text-white">{property.title}</p>
              {(property.district || property.city) && (
                <p className="mt-1 text-xs text-white/50">
                  {[property.district, property.city].filter(Boolean).join('، ')}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                {price && (
                  <span className="font-bold text-brand-gold">{price}</span>
                )}
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-white/70">
                  {STATUS_CONFIG[property.status]?.label ?? property.status}
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                <div className="flex items-center gap-4 text-xs text-white/60">
                  <span className="flex items-center gap-1.5">
                    مميز
                    <PropertyRowActions property={property as any} field="is_featured" />
                  </span>
                  <span className="flex items-center gap-1.5">
                    منشور
                    <PropertyRowActions property={property as any} field="is_published" />
                  </span>
                </div>
                <PropertyRowActions property={property as any} field="row_actions" />
              </div>
            </div>
          );
        })}
        {(!properties || properties.length === 0) && (
          <p className="py-8 text-center text-sm text-white/40">لا توجد عقارات بعد.</p>
        )}
      </div>

      {/* عرض سطح المكتب: جدول */}
      <div className="card-base hidden overflow-x-auto md:block">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-white/10 text-white/50">
            <tr>
              <th className="p-4">العقار</th>
              <th className="p-4">الموقع</th>
              <th className="p-4">السعر</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">مميز</th>
              <th className="p-4">منشور</th>
              <th className="p-4">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {(properties ?? []).map((property) => {
              const { main: price } = formatPriceDisplay(property);
              return (
                <tr key={property.id} className="border-b border-white/5">
                  <td className="p-4 font-medium text-white">{property.title}</td>
                  <td className="p-4 text-white/60">
                    {[property.district, property.city].filter(Boolean).join('، ') || '—'}
                  </td>
                  <td className="p-4 text-brand-gold">{price ?? '—'}</td>
                  <td className="p-4 text-white/60">
                    {STATUS_CONFIG[property.status]?.label ?? property.status}
                  </td>
                  <td className="p-4">
                    <PropertyRowActions property={property as any} field="is_featured" />
                  </td>
                  <td className="p-4">
                    <PropertyRowActions property={property as any} field="is_published" />
                  </td>
                  <td className="p-4">
                    <PropertyRowActions property={property as any} field="row_actions" />
                  </td>
                </tr>
              );
            })}
            {(!properties || properties.length === 0) && (
              <tr>
                <td colSpan={7} className="p-8 text-center text-white/40">
                  لا توجد عقارات بعد.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
