import { createClient } from '@/lib/supabase/server';

export default async function SiteBanner() {
  const supabase = createClient();
  const { data: banners } = await supabase
    .from('content_blocks')
    .select('*')
    .in('placement', ['banner', 'announcement'])
    .eq('is_active', true)
    .order('sort_order');

  if (!banners || banners.length === 0) return null;

  return (
    <div>
      {banners.map((banner) => (
        <div
          key={banner.id}
          className="bg-brand-gold px-4 py-2 text-center text-sm font-semibold text-brand-black"
        >
          {banner.title && <span className="font-bold">{banner.title}</span>}
          {banner.title && banner.body && ' — '}
          {banner.body}
          {banner.link_url && (
            <a href={banner.link_url} className="mr-2 underline">
              التفاصيل
            </a>
          )}
        </div>
      ))}
    </div>
  );
}
