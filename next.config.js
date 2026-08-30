/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
  experimental: {
    // رفع الحد الافتراضي (1 ميجابايت) لأن صور العقارات والعروض من الجوال
    // عادة أكبر من ذلك بكثير. بدون هذا، ترفض الصور بصمت بدون رسالة خطأ واضحة.
    serverActions: {
      bodySizeLimit: '15mb',
    },
  },
};

module.exports = nextConfig;
