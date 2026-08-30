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
 * الشعار نفسه ثابت تماماً (لا تشويه ولا تغيير شكل) — فقط تأثيرات حوله:
 * ظهور تدريجي، توهج ذهبي، وميل خفيف جداً يتبع حركة الماوس (Parallax).
 */
export default function Logo({ size = 'md', interactive = false }: LogoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-40, 40], [4, -4]), {
    stiffness: 150,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mouseX, [-40, 40], [-4, 4]), {
    stiffness: 150,
    damping: 20,
  });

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
      style={{ perspective: 800 }}
      className="relative inline-block"
    >
      {/* توهج ذهبي خلف الشعار */}
      <motion.div
        aria-hidden
        className="absolute inset-0 -z-10 rounded-full bg-brand-gold/30 blur-2xl"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{
          opacity: hovered ? 0.7 : 0.35,
          scale: hovered ? 1.15 : 1,
        }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />

      <motion.div
        style={interactive ? { rotateX, rotateY } : undefined}
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative"
      >
        <Image
          src="/logo.png"
          alt="شعار الهياف سما للعقارات"
          width={400}
          height={160}
          priority
          className={`${sizes[size]} w-auto select-none object-contain drop-shadow-[0_0_18px_rgba(255,215,0,0.25)]`}
        />
      </motion.div>
    </motion.div>
  );
}
