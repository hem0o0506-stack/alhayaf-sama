import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          black: '#0A0A0A',
          'black-light': '#141414',
          gold: '#FFD700',
          'gold-dark': '#C9A400',
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        arabic: ['var(--font-arabic)', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 25px rgba(255, 215, 0, 0.35)',
        'glow-lg': '0 0 60px rgba(255, 215, 0, 0.25)',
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
