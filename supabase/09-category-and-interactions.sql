-- ============================================================
-- تحديث: تصنيف العقار + تتبع تفاعلات الزوار (واتساب/اتصال/مشاركة)
-- شغّل هذا في Supabase SQL Editor
-- ============================================================

-- تصنيف العقار: سكني / تجاري / استثماري
alter table properties add column if not exists category text default 'residential';
-- القيم: residential | commercial | investment

-- جدول أحداث التفاعل (نقرات واتساب، اتصال، مشاركة، نسخ رابط)
create table if not exists interaction_events (
  id uuid primary key default uuid_generate_v4(),
  event_type text not null, -- whatsapp_click | call_click | share_click | copy_link_click
  property_id uuid references properties(id) on delete set null,
  visitor_hash text,
  created_at timestamptz not null default now(),
  event_date date not null default current_date
);

create index if not exists idx_interaction_events_type_date on interaction_events(event_type, event_date);
create index if not exists idx_interaction_events_property on interaction_events(property_id);

alter table interaction_events enable row level security;

drop policy if exists "Anyone can insert interaction events" on interaction_events;
create policy "Anyone can insert interaction events"
  on interaction_events for insert with check (true);

drop policy if exists "Admins can read interaction events" on interaction_events;
create policy "Admins can read interaction events"
  on interaction_events for select using (is_admin());
