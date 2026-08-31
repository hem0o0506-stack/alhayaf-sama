import Image from 'next/image';
import AnimatedSection from '@/components/ui/AnimatedSection';
import type { ContentBlock } from '@/types/database.types';

export default function SpecialPromoSection({ block }: { block: ContentBlock | null }) {
  if (!block) return null;

  return (
    <section className="section-padding mx-auto max-w-5xl">
      <AnimatedSection>
        <div className="card-base flex flex-col items-center gap-6 border-brand-gold/30 p-8 text-center shadow-glow md:flex-row md:text-right">
          {block.image_url && (
            <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-xl md:w-56">
              <Image
                src={block.image_url}
                alt={block.title ?? 'قسم خاص'}
                fill
                className="object-cover"
              />
            </div>
          )}
          <div>
            {block.title && (
              <h3 className="text-xl font-extrabold text-gold-accent">{block.title}</h3>
            )}
            {block.body && (
              <p className="mt-2 whitespace-pre-line text-white/70">{block.body}</p>
            )}
            {block.link_url && (
              <a
                href={block.link_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline mt-4 inline-flex"
              >
                المزيد
              </a>
            )}
          </div>
        </div>
      </AnimatedSection>
    </section>
  );
}
