'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import Logo from '@/components/layout/Logo';

interface HeroProps {
  title: string;
  subtitle: string;
}

export default function Hero({ title, subtitle }: HeroProps) {
  return (
    <section className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden px-5 text-center">
      {/* خلفية تفاعلية: شبكة خطوط ذهبية خفيفة + توهجات متحركة */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(212,175,55,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-1/4 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl animate-floatSlow"
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-brand-gold/10 blur-3xl animate-floatSlow"
        style={{ animationDelay: '2s' }}
      />

      <Logo size="lg" interactive />

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.7 }}
        className="mt-8 text-3xl font-extrabold md:text-5xl"
      >
        <span className="gold-text-gradient">{title}</span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55, duration: 0.7 }}
        className="mt-4 max-w-xl text-base text-white/70 md:text-lg"
      >
        {subtitle}
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7, duration: 0.7 }}
        className="mt-8 flex flex-wrap justify-center gap-4"
      >
        <Link href="/properties" className="btn-gold">
          استكشف العقارات
        </Link>
        <Link href="/contact" className="btn-outline">
          تواصل معنا
        </Link>
      </motion.div>
    </section>
  );
}
