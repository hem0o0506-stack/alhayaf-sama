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
    .select('*, property_images(*)')
    .eq('id', params.id)
    .maybeSingle();

  if (!property) notFound();

  return (
    <div>
      <h1 className="mb-8 text-2xl font-extrabold text-white">تعديل العقار</h1>
      <div className="card-base max-w-4xl p-6 md:p-8">
        <PropertyForm property={property as any} />
      </div>
    </div>
  );
}
