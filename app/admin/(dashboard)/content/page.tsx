import { createClient } from '@/lib/supabase/server';
import ContentBlocksManager from '@/components/admin/ContentBlocksManager';

export const dynamic = 'force-dynamic';

export default async function AdminContentPage() {
  const supabase = createClient();
  const { data: blocks } = await supabase
    .from('content_blocks')
    .select('*')
    .order('sort_order');

  return <ContentBlocksManager initialBlocks={blocks ?? []} />;
}
