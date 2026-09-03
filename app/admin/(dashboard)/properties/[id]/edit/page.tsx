import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import PropertyForm from '@/components/admin/PropertyForm';

export const dynamic = 'force-dynamic';

export default async function EditPropertyPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data: property } = await supabase
    .from('properties')
    .select('*, property_images(*), property_internal_info(*), property_videos(*)')
    .eq('id', params.id)
    .maybeSingle();

  if (!property) notFound();

  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-white md:text-2xl">تعديل العقار</h1>
      <div className="max-w-4xl">
        <PropertyForm property={property as any} />
      </div>
    </div>
  );
}
