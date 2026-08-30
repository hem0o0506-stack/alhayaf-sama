import Link from 'next/link';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import { Plus } from 'lucide-react';
import OfferRowActions from '@/components/admin/OfferRowActions';

export const dynamic = 'force-dynamic';

export default async function AdminOffersPage() {
  const supabase = createClient();
  const { data: offers } = await supabase
    .from('offers')
    .select('*')
    .order('sort_order');

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-white md:text-2xl">إدارة العروض</h1>
        <Link href="/admin/offers/new" className="btn-gold">
          <Plus size={18} />
          إضافة عرض
        </Link>
      </div>

      <div className="space-y-3">
        {(offers ?? []).map((offer) => (
          <div
            key={offer.id}
            className="card-base flex flex-wrap items-center gap-4 p-4"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-brand-black">
              {offer.image_url && (
                <Image src={offer.image_url} alt="" fill className="object-cover" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-white">{offer.title}</p>
              <p className="line-clamp-1 text-sm text-white/50">
                {offer.description}
              </p>
            </div>
            <OfferRowActions offer={offer} />
          </div>
        ))}
        {(!offers || offers.length === 0) && (
          <p className="p-8 text-center text-white/40">لا توجد عروض بعد.</p>
        )}
      </div>
    </div>
  );
}
