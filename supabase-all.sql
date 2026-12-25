-- =====================================================================
-- قاعدة بيانات نظام شركة الشرق الكبرى — ملف واحد كامل (ديسمبر 2026)
--
-- يجمع كل ملفات SQL السابقة بالترتيب الصحيح:
--   1) المخطط الأساسي (الجداول والدخول وسياسات الوصول والمزامنة)
--   2) الحفظ الذرّي وتحسينات سياسات الوصول
--   3) سجل التغييرات
--   4) حماية روابط السجلات
--   5) زر مسح سجل التغييرات
--   6) إزالة دور «المشاهدة فقط» (الموقع لمستخدم واحد ومدير بحساب عادي)
--
-- آمن على بياناتك: لا يحذف ولا يعدّل أي سجل من سجلاتك، ويمكن تشغيله أكثر من مرة،
-- سواء على مشروع Supabase جديد أو على مشروعك الحالي الذي شُغّلت فيه بعض الملفات القديمة أو كلها.
-- كله عملية واحدة: إن فشل أي جزء لا يتغير شيء.
--
-- التشغيل: نزّل نسخة احتياطية من الموقع أولًا، ثم
--          Supabase ← SQL Editor ← New query ← الصق الملف كاملًا ← Run.
-- النتيجة الصحيحة: Success. No rows returned
-- =====================================================================
begin;

-- =====================================================================
-- 1) المخطط الأساسي
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.organizations (
    id uuid primary key default gen_random_uuid (),
    name text not null,
    invite_code text not null unique default upper(
        substr(
            encode (gen_random_bytes (6), 'hex'),
            1,
            8
        )
    ),
    created_at timestamptz not null default now()
);

create table if not exists public.organization_members (
    organization_id uuid not null references public.organizations (id) on delete cascade,
    user_id uuid not null references auth.users (id) on delete cascade,
    role text not null default 'member' check (role in ('owner', 'member')),
    created_at timestamptz not null default now(),
    primary key (organization_id, user_id)
);

create table if not exists public.app_records (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  collection text not null,
  id text not null,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (organization_id, collection, id)
);

create or replace function public.set_app_record_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists app_records_updated_at on public.app_records;

create trigger app_records_updated_at
before update on public.app_records
for each row execute function public.set_app_record_updated_at();

create or replace function public.get_or_create_my_organization(p_name text, p_code text default '')
returns table (id uuid, organization_id uuid, name text, invite_code text)
language plpgsql
security definer
set search_path = public
as $$
declare
  target_id uuid;
  target_name text;
  target_code text;
  existing_member uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select om.organization_id into existing_member
  from public.organization_members om
  where om.user_id = auth.uid()
  limit 1;

  if existing_member is not null then
    select o.id, o.name, o.invite_code into target_id, target_name, target_code
    from public.organizations o where o.id = existing_member;
  elsif nullif(trim(p_code), '') is not null then
    select o.id, o.name, o.invite_code into target_id, target_name, target_code
    from public.organizations o where upper(o.invite_code) = upper(trim(p_code));
    if target_id is null then
      raise exception 'Invalid organization code';
    end if;
    insert into public.organization_members (organization_id, user_id, role)
    values (target_id, auth.uid(), 'member')
    on conflict do nothing;
  else
    insert into public.organizations (name)
    values (coalesce(nullif(trim(p_name), ''), 'Factory'))
    returning organizations.id, organizations.name, organizations.invite_code
    into target_id, target_name, target_code;
    insert into public.organization_members (organization_id, user_id, role)
    values (target_id, auth.uid(), 'owner');
  end if;

  return query select target_id, target_id, target_name, target_code;
end;
$$;

grant
execute on function public.get_or_create_my_organization (text, text) to authenticated;

alter table public.organizations enable row level security;

alter table public.organization_members enable row level security;

alter table public.app_records enable row level security;

drop policy if exists "members can view their organizations" on public.organizations;

create policy "members can view their organizations" on public.organizations for
select to authenticated using (
        exists (
            select 1
            from public.organization_members m
            where
                m.organization_id = organizations.id
                and m.user_id = auth.uid ()
        )
    );

drop policy if exists "members can view membership" on public.organization_members;

create policy "members can view membership" on public.organization_members for
select to authenticated using (user_id = auth.uid ());

drop policy if exists "members can read records" on public.app_records;

create policy "members can read records" on public.app_records for
select to authenticated using (
        exists (
            select 1
            from public.organization_members m
            where
                m.organization_id = app_records.organization_id
                and m.user_id = auth.uid ()
        )
    );

drop policy if exists "members can insert records" on public.app_records;

create policy "members can insert records" on public.app_records for
insert
    to authenticated
with
    check (
        exists (
            select 1
            from public.organization_members m
            where
                m.organization_id = app_records.organization_id
                and m.user_id = auth.uid ()
        )
    );

drop policy if exists "members can update records" on public.app_records;

create policy "members can update records" on public.app_records for
update to authenticated using (
    exists (
        select 1
        from public.organization_members m
        where
            m.organization_id = app_records.organization_id
            and m.user_id = auth.uid ()
    )
)
with
    check (
        exists (
            select 1
            from public.organization_members m
            where
                m.organization_id = app_records.organization_id
                and m.user_id = auth.uid ()
        )
    );

drop policy if exists "members can delete records" on public.app_records;

create policy "members can delete records" on public.app_records for delete to authenticated using (
    exists (
        select 1
        from public.organization_members m
        where
            m.organization_id = app_records.organization_id
            and m.user_id = auth.uid ()
    )
);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'app_records'
  ) then
    alter publication supabase_realtime add table public.app_records;
  end if;
end;
$$;

-- =====================================================================
-- 2) الحفظ الذرّي وتحسينات سياسات الوصول
-- =====================================================================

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

-- =====================================================================
-- 3) سجل التغييرات
-- =====================================================================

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

-- =====================================================================
-- 4) حماية روابط السجلات
-- =====================================================================

-- 1) لا يُحذف عميل له مشاريع أو واردات، ولا مورد له فواتير، ولا مشروع له واردات.
--    الموقع يمنع ذلك في الواجهة؛ هذا يمنعه أيضًا لو حُذف من جهاز آخر لم تصله آخر البيانات.
--    الفحص مؤجَّل إلى نهاية العملية، فحذف المشروع مع وارداته دفعة واحدة يبقى ممكنًا.
create or replace function public.guard_record_links()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  key text;
  cols text[];
begin
  if old.collection = 'customers' then key := 'customerId'; cols := array['projects', 'income'];
  elsif old.collection = 'suppliers' then key := 'supplierId'; cols := array['invoices'];
  elsif old.collection = 'projects' then key := 'projectId'; cols := array['income'];
  else return null;
  end if;
  -- أُعيد السجل نفسه في العملية ذاتها
  if exists (select 1 from public.app_records r
             where r.organization_id = old.organization_id and r.collection = old.collection and r.id = old.id) then
    return null;
  end if;
  if exists (select 1 from public.app_records r
             where r.organization_id = old.organization_id and r.collection = any (cols) and r.payload ->> key = old.id) then
    raise exception 'لا يمكن الحذف: توجد سجلات مرتبطة به' using errcode = '23503';
  end if;
  return null;
end;
$$;
revoke all on function public.guard_record_links() from public, anon, authenticated;

drop trigger if exists app_records_guard_links on public.app_records;
create constraint trigger app_records_guard_links
after delete on public.app_records
deferrable initially deferred
for each row execute function public.guard_record_links();

-- 2) فهرس لتبويب «السجل» داخل المشروع (يبحث عن سجل واحد في جدول يكبر مع الوقت).
create index if not exists record_changes_record_idx
  on public.record_changes (organization_id, collection, record_id, id desc);

-- 3) دالة المنظمة للمستخدمين المسجلين فقط (كانت ترفض الزائر من داخلها، وهذا يمنعه قبل الوصول إليها).
revoke all on function public.get_or_create_my_organization(text, text) from public, anon;
grant execute on function public.get_or_create_my_organization(text, text) to authenticated;

-- =====================================================================
-- 5) زر مسح سجل التغييرات
-- =====================================================================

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
  where m.user_id = (select auth.uid()) limit 1;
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

-- =====================================================================
-- 6) إزالة دور «المشاهدة فقط»: الأدوار owner وmember فقط.
--    NOT VALID: لا يُفحص به أي صف قديم، فلا يفشل التشغيل أبدًا. سياسات الكتابة أعلاه بلا شرط المشاهدة.
-- =====================================================================
alter table public.organization_members drop constraint if exists organization_members_role_check;
alter table public.organization_members add constraint organization_members_role_check
  check (role in ('owner', 'member')) not valid;

commit;

-- ليتعرّف الموقع على الجداول والدوال الجديدة فورًا
notify pgrst, 'reload schema';

-- =====================================================================
-- فحص للقراءة فقط (اختياري): مشاريع معرّف عميلها فارغ أو غير موجود.
--   select p.id, p.payload ->> 'customerName' as name, p.payload ->> 'location' as location
--   from public.app_records p
--   where p.collection = 'projects' and not exists (
--     select 1 from public.app_records c
--     where c.organization_id = p.organization_id and c.collection = 'customers' and c.id = p.payload ->> 'customerId');
--
-- التراجع عن الإضافات (لا يمس بياناتك):
--   drop function if exists public.clear_record_changes(timestamptz);
--   drop trigger if exists app_records_guard_links on public.app_records;
--   drop function if exists public.guard_record_links();
--   drop trigger if exists app_records_log_change on public.app_records;
--   drop function if exists public.log_record_change();
--   drop table if exists public.record_changes;
-- =====================================================================
