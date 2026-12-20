-- =====================================================================
-- حماية روابط السجلات — ديسمبر 2026 (اختياري، والموقع يعمل بدونه)
-- آمن على بياناتك: لا يعدّل ولا يحذف أي سجل، ويمكن تشغيله أكثر من مرة.
-- شغّله بعد الملفين السابقين: Supabase ← SQL Editor ← New query ← الصق ← Run. نزّل نسخة احتياطية قبله.
-- =====================================================================
begin;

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

commit;

-- =====================================================================
-- فحص للقراءة فقط: مشاريع معرّف عميلها فارغ أو غير موجود (الموقع يعرضها أيضًا في «الحسابات والديون»).
--   select p.id, p.payload ->> 'customerName' as name, p.payload ->> 'location' as location
--   from public.app_records p
--   where p.collection = 'projects' and not exists (
--     select 1 from public.app_records c
--     where c.organization_id = p.organization_id and c.collection = 'customers' and c.id = p.payload ->> 'customerId');
--
-- التراجع:
--   drop trigger if exists app_records_guard_links on public.app_records;
--   drop function if exists public.guard_record_links();
-- =====================================================================
