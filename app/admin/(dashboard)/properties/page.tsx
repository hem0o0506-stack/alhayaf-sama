import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { Plus } from 'lucide-react';
import { formatPrice, statusLabel } from '@/lib/utils';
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
      <div className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">إدارة العقارات</h1>
        <Link href="/admin/properties/new" className="btn-gold">
          <Plus size={18} />
          إضافة عقار
        </Link>
      </div>

      <div className="card-base overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="border-b border-white/10 text-white/50">
            <tr>
              <th className="p-4">العقار</th>
              <th className="p-4">المدينة / الحي</th>
              <th className="p-4">السعر</th>
              <th className="p-4">الحالة</th>
              <th className="p-4">مميز</th>
              <th className="p-4">منشور</th>
              <th className="p-4">إجراءات</th>
            </tr>
          </thead>
          <tbody>
            {(properties ?? []).map((property) => (
              <tr key={property.id} className="border-b border-white/5">
                <td className="p-4 font-medium text-white">{property.title}</td>
                <td className="p-4 text-white/60">
                  {property.district}، {property.city}
                </td>
                <td className="p-4 text-brand-gold">
                  {formatPrice(property.price)}
                </td>
                <td className="p-4 text-white/60">
                  {statusLabel(property.status)}
                </td>
                <td className="p-4">
                  <PropertyRowActions
                    property={property as any}
                    field="is_featured"
                  />
                </td>
                <td className="p-4">
                  <PropertyRowActions
                    property={property as any}
                    field="is_published"
                  />
                </td>
                <td className="p-4">
                  <PropertyRowActions
                    property={property as any}
                    field="row_actions"
                  />
                </td>
              </tr>
            ))}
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
