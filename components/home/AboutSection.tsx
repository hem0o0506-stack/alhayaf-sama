import Image from 'next/image';
import AnimatedSection from '@/components/ui/AnimatedSection';
import type { ContentBlock } from '@/types/database.types';

export default function AboutSection({ block }: { block: ContentBlock | null }) {
  if (!block) return null;

  return (
    <section className="section-padding mx-auto max-w-7xl">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <AnimatedSection direction="right">
          {block.image_url && (
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-brand-gold/20 shadow-glow">
              <Image
                src={block.image_url}
                alt={block.title ?? 'نبذة عن المكتب'}
                fill
                className="object-cover"
              />
            </div>
          )}
        </AnimatedSection>

        <AnimatedSection direction="left" delay={0.15}>
          <h2 className="text-2xl font-extrabold md:text-3xl">
            <span className="gold-text-gradient">{block.title}</span>
          </h2>
          <p className="mt-4 whitespace-pre-line leading-8 text-white/70">
            {block.body}
          </p>
        </AnimatedSection>
      </div>
    </section>
  );
}
