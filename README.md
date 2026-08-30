# الهياف سما للعقارات — دليل التشغيل والنشر

مشروع Next.js 14 + TypeScript + Tailwind + Framer Motion + Supabase.
موقع عقارات ديناميكي بالكامل مع لوحة تحكم إدارية.

## 1) المتطلبات
- Node.js 18.18 أو أحدث
- حساب على [Supabase](https://supabase.com) (مجاني للبداية)
- حساب على [Vercel](https://vercel.com) للنشر (مجاني للبداية)

## 2) إعداد Supabase

1. أنشئ مشروعاً جديداً في Supabase.
2. اذهب إلى **SQL Editor** ونفّذ الملفات التالية **بالترتيب**:
   - `supabase/schema.sql`
   - `supabase/rls-policies.sql`
   - `supabase/storage-buckets.sql`
3. من **Authentication → Users**: أنشئ مستخدماً جديداً (بريدك الإلكتروني وكلمة مرور) — هذا سيكون حساب الأدمن.
4. نفّذ هذا الأمر في SQL Editor لربط هذا المستخدم كأدمن (استبدل القيم):
   ```sql
   insert into admin_profiles (id, full_name, email)
   values ('USER_ID_FROM_AUTH_USERS', 'اسمك', 'بريدك@example.com');
   ```
   (تجد USER_ID من صفحة Authentication → Users بعد إنشاء الحساب)
5. من **Project Settings → API**: انسخ `Project URL` و `anon public key`.

## 3) إعداد المشروع محلياً

```bash
npm install
cp .env.local.example .env.local
```

افتح `.env.local` وضع القيم التي نسختها من Supabase:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxxx...
```

ضع ملف الشعار باسم `logo.png` داخل مجلد `public/`.

```bash
npm run dev
```

افتح `http://localhost:3000` للموقع، و `http://localhost:3000/admin/login` للوحة التحكم.

## 4) إضافة أول محتوى
سجّل دخول للوحة التحكم ثم:
1. **الإعدادات** → عدّل اسم الموقع، رقم الواتساب، عنوان Hero.
2. **إدارة المحتوى** → أضف عنصراً بمكان "الصفحة الرئيسية" لقسم "نبذة عن المكتب".
3. **العقارات** → أضف عقارك الأول مع الصور.
4. **العروض** → أضف عرضاً إن وجد.
5. **روابط التواصل** → أضف واتساب / انستقرام / سناب شات وغيرها.

## 5) النشر على Vercel

```bash
npm i -g vercel
vercel
```

أو من واجهة Vercel: اربط المستودع، وأضف متغيرات البيئة نفسها الموجودة في `.env.local` من إعدادات المشروع في Vercel (Environment Variables)، ثم Deploy.

## 6) بنية المشروع
راجع `01-PROJECT-PLAN.md` للتفاصيل الكاملة حول البنية المعمارية ومخطط قاعدة البيانات.

## 7) ملاحظات مهمة
- كل المحتوى (عقارات، عروض، روابط، نصوص) ديناميكي بالكامل من لوحة التحكم — لا حاجة لتعديل الكود لتحديث أي بيانات.
- الصفحات العامة تُحدَّث تلقائياً (Incremental Static Regeneration) كل 30-60 ثانية، وصفحات لوحة التحكم فورية دائماً.
- لإضافة أنواع أيقونات جديدة لروابط التواصل، استخدم أي اسم من [Lucide Icons](https://lucide.dev/icons) في خانة "الأيقونة".
- الأمان: RLS مفعّل على كل الجداول — الزوار لا يستطيعون الكتابة، فقط القراءة للمحتوى المنشور.

## 8) التطوير المستقبلي المقترح
- توليد أنواع TypeScript تلقائياً من Supabase: `npx supabase gen types typescript --project-id YOUR_ID > types/database.types.ts`
- إضافة صفحة "نسيت كلمة المرور" لحساب الأدمن.
- إضافة دعم متعدد اللغات (العربية/الإنجليزية) — البنية جاهزة لذلك (RTL منفصل في layout.tsx).
- ربط خرائط تفاعلية مباشرة بدل روابط Google Maps الخارجية فقط.
