# الهياف سما للعقارات — خطة المشروع والبنية المعمارية

## 1. نظرة عامة
موقع عقارات ديناميكي بالكامل (Next.js 14 App Router + TypeScript + Supabase) مع لوحة تحكم إدارية كاملة. كل محتوى (عقارات، عروض، روابط تواصل، نصوص الصفحة الرئيسية) يُدار من قاعدة البيانات — لا يوجد أي محتوى Hardcoded.

## 2. الحزم التقنية (Tech Stack)
- **Framework**: Next.js 14 (App Router, Server Components + Server Actions)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (RTL support)
- **Animation**: Framer Motion (انتقالات وحركات React) + GSAP (تأثيرات متقدمة/Scroll-triggered)
- **Backend/DB**: Supabase (Postgres + Auth + Storage + RLS)
- **Forms**: React Hook Form + Zod
- **Icons**: Lucide React
- **Deployment**: Vercel (موصى به لدعم Next.js الكامل) أو Cloudflare Pages

## 3. هيكل المجلدات (Folder Structure)

```
alhayaf-sama/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                    # الصفحة الرئيسية
│   │   ├── properties/
│   │   │   ├── page.tsx                # كل العقارات + فلاتر
│   │   │   └── [id]/page.tsx           # تفاصيل عقار
│   │   ├── offers/page.tsx             # العروض
│   │   └── contact/page.tsx            # تواصل معنا
│   ├── admin/
│   │   ├── login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── properties/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── offers/page.tsx
│   │   ├── social-links/page.tsx
│   │   ├── content/page.tsx
│   │   └── settings/page.tsx
│   ├── layout.tsx                      # RTL + Fonts + Providers
│   └── globals.css
├── components/
│   ├── ui/                             # أزرار، كروت، إنبوتس... (Reusable)
│   ├── layout/                         # Header, Footer, Logo
│   ├── home/                           # HeroSection, FeaturedProperties, OffersSection...
│   ├── properties/                     # PropertyCard, PropertyFilters, PropertyGallery
│   ├── admin/                          # DashboardStats, DataTable, ImageUploader
│   └── shared/                         # AnimatedSection, ParallaxWrapper
├── lib/
│   ├── supabase/
│   │   ├── client.ts                   # Browser client
│   │   ├── server.ts                   # Server client
│   │   └── middleware.ts               # Session refresh
│   ├── validations/                    # Zod schemas
│   └── utils.ts
├── types/
│   └── database.types.ts               # أنواع مولّدة من Supabase
├── middleware.ts                       # حماية /admin
├── supabase/
│   ├── schema.sql
│   ├── rls-policies.sql
│   └── storage-buckets.sql
├── public/
│   └── logo.png
├── .env.local.example
├── tailwind.config.ts
├── next.config.js
└── package.json
```

## 4. مخطط قاعدة البيانات (منطقي)

| الجدول | الوصف | يرتبط بـ |
|---|---|---|
| `admin_profiles` | حسابات المدراء | `auth.users` |
| `properties` | العقارات | — |
| `property_images` | صور/فيديو العقار | `properties` |
| `offers` | العروض | — |
| `social_links` | روابط التواصل (مرنة بالكامل) | — |
| `site_settings` | إعدادات عامة (اسم الموقع، الشعار، Hero text...) | — |
| `content_blocks` | نظام CMS بسيط (عناوين/نصوص/صور حسب المكان) | — |

## 5. مراحل التنفيذ
1. **[هذه المرحلة]** التحليل + Schema + SQL + Folder structure ✅
2. إعداد مشروع Next.js + Supabase clients + Middleware + Auth
3. الواجهة العامة: Header/Footer/Hero + الصفحة الرئيسية بكل أقسامها
4. صفحة العقارات + الفلاتر + صفحة التفاصيل + Gallery
5. صفحة العروض + صفحة التواصل
6. لوحة التحكم: تسجيل الدخول + Dashboard Overview
7. CRUD العقارات (مع رفع صور متعددة إلى Storage)
8. CRUD العروض
9. إدارة الروابط الاجتماعية (نظام ديناميكي بالكامل)
10. إدارة المحتوى + الإعدادات العامة
11. SEO + الأداء (Lazy loading, image optimization)
12. اختبار شامل + تجهيز للنشر

## 6. ملاحظة مهمة حول بيئة التنفيذ
كتابة وتشغيل مشروع Next.js كامل (عشرات الملفات، `npm install`، خادم تطوير، ربط حقيقي بمشروع Supabase على حسابك) يحتاج بيئة تطوير فعلية على جهازك. الأنسب لإكمال هذا المشروع خطوة بخطوة هو **Claude Code** — حيث يمكن إنشاء المشروع، تثبيت الحزم، تشغيله، وربطه بـ Supabase مباشرة والتحقق من كل خطوة تشغيلياً.

في هذه المحادثة يمكنني الاستمرار بكتابة أي ملفات كود تحتاجها (schema.sql جاهز، مكونات React منفردة، صفحات...) وستحصل عليها كملفات جاهزة للنسخ إلى مشروعك.
