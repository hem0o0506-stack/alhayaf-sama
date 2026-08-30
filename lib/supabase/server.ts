import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { cookies } from 'next/headers';

// ملاحظة: انظر التعليق في lib/supabase/client.ts بخصوص عدم تمرير <Database>
// كـ generic حالياً. للتحقق الصارم من الأنواع، ولّد الأنواع تلقائياً عبر
// Supabase CLI ثم فعّل التمرير هنا.
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // يحدث عند الاستدعاء من Server Component بدون كتابة - يتم تجاهله
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: '', ...options });
          } catch {
            // نفس الملاحظة أعلاه
          }
        },
      },
    }
  );
}
