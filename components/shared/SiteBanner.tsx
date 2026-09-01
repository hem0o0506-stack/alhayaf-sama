import { createClient } from '@/lib/supabase/server';
import { isContentBlockVisibleNow } from '@/lib/contentSchedule';

export default async function SiteBanner() {
  const supabase = createClient();
  const { data: candidates } = await supabase
    .from('content_blocks')
    .select('*')
    .in('placement', ['banner', 'announcement'])
    .eq('is_active', true)
    .order('sort_order');

  const banners = (candidates ?? []).filter(isContentBlockVisibleNow);
  if (banners.length === 0) return null;

  return (
    <div>
      {banners.map((banner) => {
        const text = [banner.title, banner.body].filter(Boolean).join(' — ');
        return (
          <div
            key={banner.id}
            className="overflow-hidden bg-brand-gold text-brand-black"
          >
            {banner.is_animated ? (
              // شريط متحرك: نص يتكرر مرتين وينزلق أفقياً بحركة مستمرة وناعمة
              <div className="flex whitespace-nowrap py-2 text-sm font-semibold [animation:marquee_18s_linear_infinite]">
                <span className="px-8">
                  {text}
                  {banner.link_url && (
                    <a href={banner.link_url} className="mr-2 underline">
                      التفاصيل
                    </a>
                  )}
                </span>
                <span className="px-8" aria-hidden>
                  {text}
                  {banner.link_url && (
                    <a href={banner.link_url} className="mr-2 underline">
                      التفاصيل
                    </a>
                  )}
                </span>
              </div>
            ) : (
              <div className="px-4 py-2 text-center text-sm font-semibold">
                {text}
                {banner.link_url && (
                  <a href={banner.link_url} className="mr-2 underline">
                    التفاصيل
                  </a>
                )}
              </div>
            )}
          </div>
        );
      })}

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
