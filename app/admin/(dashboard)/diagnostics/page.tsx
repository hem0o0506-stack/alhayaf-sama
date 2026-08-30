import { createClient } from '@/lib/supabase/server';
import { CheckCircle2, XCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function DiagnosticsPage() {
  const supabase = createClient();
  const checks: { label: string; ok: boolean; detail: string }[] = [];

  // 1) هل المستخدم مسجل دخول؟
  const {
    data: { user },
  } = await supabase.auth.getUser();

  checks.push({
    label: 'تسجيل الدخول',
    ok: !!user,
    detail: user ? `مسجل دخول بالبريد: ${user.email}` : 'غير مسجل دخول',
  });

  // 2) الفحص الأهم: هل هذا الحساب مربوط في جدول admin_profiles؟
  // بدون هذا الربط ترفض Supabase كل رفع للصور بينما يستمر حفظ النصوص.
  let adminLinked = false;
  if (user) {
    const { data: profile } = await supabase
      .from('admin_profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();
    adminLinked = !!profile;
  }
  checks.push({
    label: 'ربط الحساب كمدير (admin_profiles)',
    ok: adminLinked,
    detail: adminLinked
      ? 'الحساب مربوط بشكل صحيح — رفع الصور مسموح'
      : `الحساب غير مربوط! هذا يمنع رفع الصور. شغّل هذا في Supabase SQL Editor:\n\ninsert into admin_profiles (id, full_name, email)\nvalues ('${user?.id ?? 'USER_ID'}', 'اسمك', '${user?.email ?? 'بريدك'}');`,
  });

  // 3) هل جدول صور المعرض للعروض موجود؟
  const { error: offerImagesError } = await supabase
    .from('offer_images')
    .select('id')
    .limit(1);
  checks.push({
    label: 'جدول صور معرض العروض (offer_images)',
    ok: !offerImagesError,
    detail: offerImagesError
      ? `غير موجود — شغّل ملف supabase/06-offers-enhancements.sql. التفاصيل: ${offerImagesError.message}`
      : 'موجود ويعمل',
  });

  // 4) اختبار رفع فعلي صغير جداً للتأكد من صلاحيات التخزين
  let uploadOk = false;
  let uploadDetail = '';
  if (user) {
    const testPath = `diagnostics/test-${Date.now()}.txt`;
    const { error: upErr } = await supabase.storage
      .from('properties')
      .upload(testPath, new Blob(['test'], { type: 'text/plain' }));
    if (upErr) {
      uploadDetail = `فشل الرفع التجريبي: ${upErr.message}`;
    } else {
      uploadOk = true;
      uploadDetail = 'نجح الرفع التجريبي — صلاحيات التخزين سليمة';
      await supabase.storage.from('properties').remove([testPath]);
    }
  }
  checks.push({
    label: 'اختبار رفع فعلي إلى التخزين',
    ok: uploadOk,
    detail: uploadDetail || 'لم يتم الاختبار (غير مسجل دخول)',
  });

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-white">تشخيص النظام</h1>
      <p className="mb-8 text-sm text-white/50">
        هذه الصفحة تفحص أسباب مشاكل رفع الصور. راجع أي بند عليه علامة حمراء.
      </p>

      <div className="space-y-4">
        {checks.map((check) => (
          <div key={check.label} className="card-base p-5">
            <div className="flex items-center gap-3">
              {check.ok ? (
                <CheckCircle2 className="shrink-0 text-green-400" size={22} />
              ) : (
                <XCircle className="shrink-0 text-red-400" size={22} />
              )}
              <h2 className="font-bold text-white">{check.label}</h2>
            </div>
            <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-brand-black p-3 text-xs text-white/70">
              {check.detail}
            </pre>
          </div>
        ))}
      </div>
    </div>
  );
}
