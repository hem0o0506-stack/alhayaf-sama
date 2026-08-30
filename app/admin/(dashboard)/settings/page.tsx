import { createClient } from '@/lib/supabase/server';
import SettingsForm from '@/components/admin/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const supabase = createClient();
  const { data: rows } = await supabase.from('site_settings').select('*');
  const settings = Object.fromEntries(
    (rows ?? []).map((r) => [r.key, r.value ?? ''])
  );

  return (
    <div>
      <h1 className="mb-8 text-2xl font-extrabold text-white">إعدادات الموقع</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
