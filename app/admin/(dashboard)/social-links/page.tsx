import { createClient } from '@/lib/supabase/server';
import SocialLinksManager from '@/components/admin/SocialLinksManager';

export const dynamic = 'force-dynamic';

export default async function AdminSocialLinksPage() {
  const supabase = createClient();
  const { data: links } = await supabase
    .from('social_links')
    .select('*')
    .order('sort_order');

  return <SocialLinksManager initialLinks={links ?? []} />;
}
