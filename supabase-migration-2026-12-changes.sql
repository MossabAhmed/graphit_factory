-- =====================================================================
-- سجل التغييرات + مستخدم للمشاهدة فقط — ديسمبر 2026
-- آمن على بياناتك: لا يقرأ ولا يعدّل ولا يحذف أي سجل موجود. يضيف جدولًا جديدًا منفصلًا فقط،
-- ويضيف شرطًا على صلاحية الكتابة يخص دور المشاهدة الجديد. يمكن تشغيله أكثر من مرة.
-- قبل التشغيل: نزّل نسخة احتياطية من الموقع.
-- التشغيل: Supabase ← SQL Editor ← New query ← الصق الملف كاملًا ← Run.
-- الموقع يعمل قبل تشغيله وبعده؛ السجل يبدأ من لحظة التشغيل ولا يعرف ما سبقها.
-- للتراجع الكامل: الأوامر في آخر الملف.
-- =====================================================================
begin;

-- 1) جدول السجل: صف لكل إضافة أو تعديل أو حذف. منفصل عن بياناتك ولا يرتبط بها بأي قيد.
create table if not exists public.record_changes (
  id bigint generated always as identity primary key,
  organization_id uuid not null,
  changed_at timestamptz not null default now(),
  tx bigint not null default txid_current(),
  user_id uuid,
  user_email text,
  action text not null check (action in ('add', 'edit', 'delete')),
  collection text not null,
  record_id text not null,
  label text not null default '',
  before jsonb,
  after jsonb
);

create index if not exists record_changes_org_time_idx
  on public.record_changes (organization_id, id desc);

alter table public.record_changes enable row level security;

-- القراءة لأعضاء الشركة فقط. لا أحد يضيف أو يعدّل أو يحذف من الموقع: الكتابة للمشغّل وحده.
revoke all on public.record_changes from public, anon, authenticated;
grant select on public.record_changes to authenticated;

drop policy if exists "members can read changes" on public.record_changes;
create policy "members can read changes" on public.record_changes
  for select to authenticated using (
    exists (select 1 from public.organization_members m
            where m.organization_id = record_changes.organization_id and m.user_id = (select auth.uid())));

-- 2) المشغّل: يسجل تلقائيًا مع كل حفظ. التعديل يُخزَّن منه ما تغيّر فقط، والشعار لا يُخزَّن لكبر حجمه.
--    لو تعذّر التسجيل لأي سبب فالحفظ نفسه لا يتوقف.
create or replace function public.log_record_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  o jsonb := '{}'::jsonb;
  n jsonb := '{}'::jsonb;
  b jsonb;
  a jsonb;
  p jsonb;
  act text;
  org uuid;
  col text;
  rid text;
begin
  if tg_op <> 'INSERT' then
    o := coalesce(old.payload, '{}'::jsonb) - 'logo';
    org := old.organization_id; col := old.collection; rid := old.id;
  end if;
  if tg_op <> 'DELETE' then
    n := coalesce(new.payload, '{}'::jsonb) - 'logo';
    org := new.organization_id; col := new.collection; rid := new.id;
  end if;

  -- عدّاد أرقام الفواتير داخلي ولا يهم المتابعة
  if col = 'meta' and rid = 'invoice-counter' then return null; end if;

  if tg_op = 'INSERT' then
    act := 'add'; a := n; p := n;
  elsif tg_op = 'DELETE' then
    act := 'delete'; b := o; p := o;
  else
    if o = n and (old.payload -> 'logo') is not distinct from (new.payload -> 'logo') then return null; end if;
    act := 'edit'; p := n;
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into b
      from jsonb_each(o) e where (n -> e.key) is distinct from e.value;
    select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb) into a
      from jsonb_each(n) e where (o -> e.key) is distinct from e.value;
    if (old.payload -> 'logo') is distinct from (new.payload -> 'logo') then
      a := a || '{"logoChanged": true}'::jsonb;
    end if;
  end if;

  insert into public.record_changes
    (organization_id, user_id, user_email, action, collection, record_id, label, before, after)
  values (
    org, auth.uid(), auth.jwt() ->> 'email', act, col, rid,
    left(coalesce(nullif(p ->> 'customerName', ''), nullif(p ->> 'supplierName', ''), nullif(p ->> 'name', ''),
                  nullif(p ->> 'workerName', ''), nullif(p ->> 'description', ''), nullif(p ->> 'type', ''), ''), 200),
    b, a);
  return null;
exception when others then
  raise warning 'record_changes: %', sqlerrm;
  return null;
end;
$$;

revoke all on function public.log_record_change() from public, anon, authenticated;

drop trigger if exists app_records_log_change on public.app_records;
create trigger app_records_log_change
after insert or update or delete on public.app_records
for each row execute function public.log_record_change();

-- 3) دور «مشاهدة فقط». أدوار المستخدمين الحاليين (owner / member) لا تتغير وتبقى لهم كل صلاحياتهم.
alter table public.organization_members drop constraint if exists organization_members_role_check;
alter table public.organization_members add constraint organization_members_role_check
  check (role in ('owner', 'member', 'viewer'));

drop policy if exists "members can insert records" on public.app_records;
create policy "members can insert records" on public.app_records
  for insert to authenticated with check (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'));

drop policy if exists "members can update records" on public.app_records;
create policy "members can update records" on public.app_records
  for update to authenticated
  using (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'))
  with check (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'));

drop policy if exists "members can delete records" on public.app_records;
create policy "members can delete records" on public.app_records
  for delete to authenticated using (
    exists (select 1 from public.organization_members m
            where m.organization_id = app_records.organization_id and m.user_id = (select auth.uid()) and m.role <> 'viewer'));

commit;

-- ليتعرّف الموقع على الجدول الجديد فورًا
notify pgrst, 'reload schema';

-- =====================================================================
-- إضافة مستخدم للمشاهدة فقط (عند الحاجة، لا تُشغّله الآن):
--   1) Supabase ← Authentication ← Users ← Add user: البريد وكلمة المرور، وفعّل Auto Confirm User.
--   2) قبل أن يدخل إلى الموقع شغّل ما يلي بعد استبدال البريدين (بريد المشاهد ثم بريدك أنت):
--
--   insert into public.organization_members (organization_id, user_id, role)
--   select m.organization_id, v.id, 'viewer'
--   from auth.users v, auth.users me
--   join public.organization_members m on m.user_id = me.id
--   where v.email = 'viewer@example.com' and me.email = 'owner@example.com'
--     and not exists (select 1 from public.organization_members x where x.user_id = v.id);
--
--   النتيجة الصحيحة: INSERT 0 1. لإلغائه احذف المستخدم من صفحة Users.
--
-- =====================================================================
-- التراجع الكامل (يحذف السجل نفسه ولا يمس بياناتك):
--   drop trigger if exists app_records_log_change on public.app_records;
--   drop function if exists public.log_record_change();
--   drop table if exists public.record_changes;
--   شرط المشاهدة يمكن تركه؛ لا أثر له ما لم يوجد مستخدم بدور viewer.
-- =====================================================================
