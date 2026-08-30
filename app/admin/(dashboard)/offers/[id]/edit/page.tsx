import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import OfferForm from '@/components/admin/OfferForm';

export const dynamic = 'force-dynamic';

export default async function EditOfferPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const { data: offer } = await supabase
    .from('offers')
    .select('*, offer_images(*)')
    .eq('id', params.id)
    .maybeSingle();

  if (!offer) notFound();

  return (
    <div>
      <h1 className="mb-6 text-xl font-extrabold text-white md:text-2xl">تعديل العرض</h1>
      <div className="card-base max-w-2xl p-4 md:p-8">
        <OfferForm offer={offer as any} />
      </div>
    </div>
  );
}
