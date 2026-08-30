import { createClient } from '@/lib/supabase/server';
import CertificationsManager from '@/components/admin/CertificationsManager';

export const dynamic = 'force-dynamic';

export default async function AdminCertificationsPage() {
  const supabase = createClient();
  const { data } = await supabase
    .from('certifications')
    .select('*')
    .order('sort_order');

  return <CertificationsManager initialItems={data ?? []} />;
}
