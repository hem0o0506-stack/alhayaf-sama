import type { Metadata } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import SiteBanner from '@/components/shared/SiteBanner';
import ThemeProvider from '@/components/shared/ThemeProvider';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  variable: '--font-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'الهياف سما للعقارات',
  description:
    'الهياف سما للعقارات — بيع وإيجار العقارات في المملكة العربية السعودية. تصفح أحدث العقارات والعروض.',
  openGraph: {
    title: 'الهياف سما للعقارات',
    description: 'بيع وإيجار العقارات — عروض حصرية وخدمة موثوقة.',
    locale: 'ar_SA',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <body className="font-arabic bg-surface text-white antialiased">
        <ThemeProvider>
          <SiteBanner />
          <Header />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
