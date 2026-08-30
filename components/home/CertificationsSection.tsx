import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';

export default async function CertificationsSection() {
  const supabase = createClient();
  const { data: items } = await supabase
    .from('certifications')
    .select('*')
    .eq('is_visible', true)
    .order('sort_order');

  // لا يظهر القسم إطلاقاً إن لم تكن هناك اعتمادات
  if (!items || items.length === 0) return null;

  return (
    <section className="section-padding mx-auto max-w-5xl">
      <AnimatedSection className="mb-8 text-center">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          <span className="gold-text-gradient">اعتماداتنا</span> وتراخيصنا
        </h2>
      </AnimatedSection>

      <div className="grid grid-cols-3 gap-4 md:grid-cols-5">
        {items.map((item, i) => (
          <AnimatedSection key={item.id} delay={i * 0.06}>
            <div className="card-base group relative aspect-square overflow-hidden p-3 transition-all hover:border-brand-gold/40 hover:shadow-glow">
              <Image
                src={item.image_url}
                alt={item.title ?? 'اعتماد'}
                fill
                sizes="(max-width: 768px) 33vw, 20vw"
                className="object-contain p-2 transition-transform duration-300 group-hover:scale-110"
              />
            </div>
            {item.title && (
              <p className="mt-2 text-center text-xs text-white/50">{item.title}</p>
            )}
          </AnimatedSection>
        ))}
      </div>
    </section>
  );
}
