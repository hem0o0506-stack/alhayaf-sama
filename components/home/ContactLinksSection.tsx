import { resolveSocialIcon } from '@/lib/socialIcons';
import AnimatedSection from '@/components/ui/AnimatedSection';
import type { SocialLink } from '@/types/database.types';

export default function ContactLinksSection({
  links,
}: {
  links: SocialLink[];
}) {
  if (!links || links.length === 0) return null;

  return (
    <section className="section-padding mx-auto max-w-7xl">
      <AnimatedSection className="mb-10 text-center">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          طرق <span className="gold-text-gradient">التواصل</span>
        </h2>
      </AnimatedSection>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {links.map((link, i) => {
          const IconComp = resolveSocialIcon(link.icon_key);
          return (
            <AnimatedSection key={link.id} delay={i * 0.06}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-base flex flex-col items-center gap-3 p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-glow"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                  <IconComp size={22} />
                </span>
                <span className="text-sm font-semibold text-white/90">
                  {link.label}
                </span>
              </a>
            </AnimatedSection>
          );
        })}
      </div>
    </section>
  );
}
