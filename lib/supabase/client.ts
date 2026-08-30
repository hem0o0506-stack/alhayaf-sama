import { createBrowserClient } from '@supabase/ssr';

// ملاحظة: لا نمرر نوع Database كـ generic هنا عمداً — الأنواع المكتوبة يدوياً
// في types/database.types.ts تُستخدم كأنواع تطبيقية (Property, Offer...) في كل
// مكان بالمشروع، لكنها ليست بصيغة GenericSchema الدقيقة التي يتطلبها التوليد
// التلقائي لـ supabase-js. للحصول على تحقق أنواع صارم بالكامل من قاعدة
// البيانات، شغّل: npx supabase gen types typescript --project-id YOUR_ID
// ثم مرّر <Database> إلى createBrowserClient/createServerClient.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
