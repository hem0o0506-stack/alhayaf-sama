'use client';

import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
}

const sizes = {
  sm: 'h-10',
  md: 'h-16',
  lg: 'h-32 md:h-44',
};

/**
 * الشعار الرسمي لـ "الهياف سما للعقارات".
 * الشعار نفسه ثابت تماماً (لا تشويه ولا تغيير للهوية) — التأثيرات حوله فقط:
 * عمق 3D خفيف، إضاءة وظل، انعكاس ناعم، وميل يتبع الماوس (Parallax).
 * كل التأثيرات بـ CSS/Framer Motion فقط — خفيفة وسريعة على الجوال.
 */
export default function Logo({ size = 'md', interactive = false }: LogoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-50, 50], [8, -8]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-50, 50], [-8, 8]), {
    stiffness: 150,
    damping: 20,
  });
  // حركة الوهج تتبع الميل لإعطاء إحساس بمصدر ضوء حقيقي
  const glowX = useTransform(mouseX, [-50, 50], [-12, 12]);
  const glowY = useTransform(mouseY, [-50, 50], [-12, 12]);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - rect.width / 2);
    mouseY.set(e.clientY - rect.top - rect.height / 2);
  }

  function handleMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{ perspective: 900 }}
      className="relative inline-block"
    >
      {/* توهج ذهبي خلفي يتحرك مع الميل */}
      <motion.div
        aria-hidden
        style={interactive ? { x: glowX, y: glowY } : undefined}
        className="absolute inset-0 -z-10 rounded-full bg-brand-gold/30 blur-2xl"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: hovered ? 0.75 : 0.35, scale: hovered ? 1.18 : 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />

      <motion.div
        style={
          interactive
            ? { rotateX, rotateY, transformStyle: 'preserve-3d' }
            : undefined
        }
        initial={{ opacity: 0, y: 24, scale: 0.92, rotateX: -12 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        {/* طبقة عمق خلفية تعطي إحساس 3D بدون تعديل الشعار نفسه */}
        {interactive && (
          <div
            aria-hidden
            className="absolute inset-0 opacity-40 blur-[2px]"
            style={{ transform: 'translateZ(-14px) translateY(5px)' }}
          >
            <Image
              src="/logo.png"
              alt=""
              width={400}
              height={160}
              className={`${sizes[size]} w-auto select-none object-contain brightness-0`}
            />
          </div>
        )}

        <Image
          src="/logo.png"
          alt="شعار الهياف سما للعقارات"
          width={400}
          height={160}
          priority
          className={`${sizes[size]} relative w-auto select-none object-contain drop-shadow-[0_4px_20px_rgba(212,175,55,0.3)]`}
        />

        {/* انعكاس خفيف أسفل الشعار */}
        {interactive && size === 'lg' && (
          <div
            aria-hidden
            className="pointer-events-none absolute left-0 right-0 top-full overflow-hidden opacity-20"
            style={{
              maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)',
              WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.5), transparent)',
            }}
          >
            <Image
              src="/logo.png"
              alt=""
              width={400}
              height={160}
              className={`${sizes[size]} w-auto -scale-y-100 select-none object-contain`}
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
