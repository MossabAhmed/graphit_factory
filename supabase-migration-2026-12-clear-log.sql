-- =====================================================================
-- زر «مسح السجل القديم» في صفحة سجل التغييرات — ديسمبر 2026
-- آمن على بياناتك: يضيف دالة واحدة لا تلمس إلا جدول السجل record_changes، ويمكن تشغيله أكثر من مرة.
-- شغّله بعد supabase-migration-2026-12-changes.sql: Supabase ← SQL Editor ← New query ← الصق ← Run.
-- =====================================================================
begin;

-- تمسح حركات السجل الأقدم من p_before، أو كلها إن كان فارغًا، وترجع عدد ما مُسح.
-- المسح نفسه يُسجَّل سطرًا واحدًا باسم من فعله، فلا يختفي السجل بلا أثر.
create or replace function public.clear_record_changes(p_before timestamptz default null)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  org uuid;
  n bigint;
begin
  select m.organization_id into org from public.organization_members m
  where m.user_id = (select auth.uid()) and m.role <> 'viewer' limit 1;
  if org is null then
    raise exception 'ليست لديك صلاحية مسح السجل' using errcode = '42501';
  end if;

  if p_before is null and not exists (select 1 from public.record_changes c where c.organization_id <> org) then
    -- مسح الكل: TRUNCATE يعيد المساحة إلى القاعدة فورًا، بخلاف DELETE الذي يتركها لإعادة الاستعمال
    select count(*) into n from public.record_changes;
    truncate table public.record_changes;
  else
    delete from public.record_changes c
    where c.organization_id = org and (p_before is null or c.changed_at < p_before);
    get diagnostics n = row_count;
  end if;

  if n > 0 then
    insert into public.record_changes (organization_id, user_id, user_email, action, collection, record_id, label, before)
    values (org, auth.uid(), auth.jwt() ->> 'email', 'delete', 'meta', 'changes-log', 'سجل التغييرات',
      jsonb_build_object('description', 'مُسحت ' || n || ' حركة' ||
        case when p_before is null then '' else ' أقدم من ' || to_char(p_before at time zone 'Africa/Tripoli', 'DD/MM/YYYY') end));
  end if;
  return n;
end;
$$;

revoke all on function public.clear_record_changes(timestamptz) from public, anon;
grant execute on function public.clear_record_changes(timestamptz) to authenticated;

commit;
notify pgrst, 'reload schema';

-- التراجع: drop function if exists public.clear_record_changes(timestamptz);
