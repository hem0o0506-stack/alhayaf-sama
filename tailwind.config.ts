import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // إعادة تعريف "الأبيض" الأساسي في Tailwind ليكون لون النص التكيّفي
        // (--color-ink) بدل قيمة ثابتة — بهذا كل استخدام حالي لـ text-white /
        // border-white/10 / bg-white/5 في المكوّنات يتكيّف تلقائياً مع الوضع
        // الفاتح والداكن دون الحاجة لتعديل كل ملف على حدة.
        white: 'rgb(var(--color-ink) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--color-surface) / <alpha-value>)',
          light: 'rgb(var(--color-surface-light) / <alpha-value>)',
        },
        'gold-accent': 'rgb(var(--color-gold-text) / <alpha-value>)',
        'gold-mid': 'rgb(var(--color-gold-mid) / <alpha-value>)',
        brand: {
          black: '#0F1B2D',
          'black-light': '#16283F',
          gold: '#D4AF37',
          'gold-dark': '#A8842A',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        arabic: ['var(--font-arabic)', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 25px rgba(212, 175, 55, 0.35)',
        'glow-lg': '0 0 60px rgba(212, 175, 55, 0.25)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 3s linear infinite',
        floatSlow: 'floatSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
