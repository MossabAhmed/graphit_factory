-- =====================================================================
-- تحديث قاعدة البيانات — ديسمبر 2026
-- آمن على بياناتك الحالية: لا يحذف ولا يعدّل أي سجل، ويمكن تشغيله أكثر من مرة.
-- شغّله مرة واحدة من Supabase: SQL Editor ← New query ← الصق الملف ← Run.
-- الموقع يعمل قبل تشغيله وبعده؛ بعد تشغيله يصبح كل حفظ عملية واحدة ذرّية.
-- =====================================================================
begin;

-- 1) حفظ ذرّي: الإضافة/التعديل والحذف في عملية واحدة (إما تنجح كلها أو لا يتغير شيء).
--    security invoker: سياسات RLS الحالية تبقى مطبّقة كما هي.
create or replace function public.apply_app_records(
  p_org uuid,
  p_upserts jsonb default '[]'::jsonb,
  p_deletes jsonb default '[]'::jsonb
)
returns void
language plpgsql
security invoker
set search_path = public
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.organization_members m
    where m.organization_id = p_org and m.user_id = (select auth.uid())
  ) then
    raise exception 'Not a member of this organization' using errcode = '42501';
  end if;

  insert into public.app_records (organization_id, collection, id, payload)
  select p_org, r->>'collection', r->>'id', coalesce(r->'payload', '{}'::jsonb)
  from jsonb_array_elements(coalesce(p_upserts, '[]'::jsonb)) as r
  where coalesce(r->>'collection', '') <> '' and coalesce(r->>'id', '') <> ''
  on conflict (organization_id, collection, id)
  do update set payload = excluded.payload;

  delete from public.app_records a
  using jsonb_array_elements(coalesce(p_deletes, '[]'::jsonb)) as d
  where a.organization_id = p_org
    and a.collection = d->>'collection'
    and a.id = d->>'id';
end;
$$;

revoke all on function public.apply_app_records(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.apply_app_records(uuid, jsonb, jsonb) to authenticated;

-- 2) تثبيت search_path لدالة updated_at (تحذير أمني يظهر في Supabase Advisor).
alter function public.set_app_record_updated_at() set search_path = public;

-- 3) فهرس لعضوية المستخدم (تُستعمل في كل سياسة RLS وفي دالة المنظمة).
create index if not exists organization_members_user_id_idx
  on public.organization_members (user_id);

-- 4) سياسات RLS نفسها لكن بـ (select auth.uid()) حتى تُحسب مرة واحدة لكل طلب بدل كل صف.
drop policy if exists "members can view their organizations" on public.organizations;
create policy "members can view their organizations" on public.organizations
  for select to authenticated using (
    exists (select 1 from public.organization_members m
            where m.organization_id = organizations.id and m.user_id = (select auth.uid())));

drop policy if exists "members can view membership" on public.organization_members;
create policy "members can view membership" on public.organization_members
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists "members can read records" on public.app_records;
create policy "members can read records" on public.app_records
  for select to authenticated using (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid())));

drop policy if exists "members can insert records" on public.app_records;
create policy "members can insert records" on public.app_records
  for insert to authenticated with check (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid())));

drop policy if exists "members can update records" on public.app_records;
create policy "members can update records" on public.app_records
  for update to authenticated
  using (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid())))
  with check (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid())));

drop policy if exists "members can delete records" on public.app_records;
create policy "members can delete records" on public.app_records
  for delete to authenticated using (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid())));

commit;
