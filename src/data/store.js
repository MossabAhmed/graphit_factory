/* بيانات الشركة في الذاكرة: التحميل، والمزامنة مع الأجهزة الأخرى، والحفظ والتراجع، واستيراد النسخة.
   كل حفظ يمر من write. لا تكتب في قاعدة البيانات من مكان آخر. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.store = ({
    React,
    FD,
    SAVE,
    applyRecords,
    downloadBackup,
    errorText,
    fetchAllRecords,
    fetchLatest,
    signature,
    supabase,
    toast,
  }) => {
    const { useState, useEffect, useRef } = React;

    const { today } = FD.dates;
    const { COLLECTIONS, SYNCED_COLLECTIONS } = FD.lists;

    const LOCAL_PREFIX = "factory_app_";

    const LOCAL_KEY = LOCAL_PREFIX + "__all__";

    function useStore(organizationId) {
      const [downloadsNs, setDownloadsNs] = useState(null),
        [reloadCount, setReloadCount] = useState(0),
        [ready, setReady] = useState(false),
        [usingLocal, setUsingLocal] = useState(false),
        [dataLoaded, setDataLoaded] = useState(false),
        [loadError, setLoadError] = useState(""),
        empty = Object.fromEntries(SYNCED_COLLECTIONS.map((name) => [name, []])),
        [data, setData] = useState(empty),
        dataRef = useRef(empty),
        ownWrites = useRef(new Map()),
        /* اكتمل تحميل هذه الشركة مرة: فشل المزامنة بعدها يظهر تنبيهًا، ولا يغلق ما هو مفتوح */
        loadedOrg = useRef(null),
        [viewer, setViewer] = useState(false),
        viewerRef = useRef(false),
        rememberOwnWrite = (collection, record) => {
          try {
            const writes = ownWrites.current,
              key = collection + "\0" + record.id,
              now = Date.now();
            const arr = (writes.get(key) || []).filter((item) => now - item.t < 120000);
            arr.push({ s: signature(record), t: now });
            writes.set(key, arr.slice(-6));
          } catch (_) {}
        },
        queue = useRef(Promise.resolve()),
        enqueue = (task) => {
          const run = queue.current.then(task, task);
          queue.current = run.catch(() => {});
          return run;
        },
        commit = (next) => {
          const value = typeof next == "function" ? next(dataRef.current) : next;
          dataRef.current = value;
          setData(value);
          return value;
        };
      useEffect(() => {
        let stopped = false,
          loading = false,
          reloadNeeded = false;
        const loadLocal = () => {
            setUsingLocal(true);
            const unreadable = [];
            let local = null,
              stored = false;
            try {
              const raw = localStorage.getItem(LOCAL_KEY);
              if (raw) {
                const parsed = JSON.parse(raw);
                if (!parsed || typeof parsed != "object" || COLLECTIONS.some((name) => !Array.isArray(parsed[name])))
                  throw new Error("Invalid combined local data");
                local = Object.fromEntries(SYNCED_COLLECTIONS.map((name) => [name, Array.isArray(parsed[name]) ? parsed[name] : []]));
                stored = true;
              }
            } catch {
              unreadable.push("الحزمة الموحدة");
            }
            if (!local) {
              local = {};
              COLLECTIONS.forEach((name) => {
                try {
                  const list = JSON.parse(localStorage.getItem(LOCAL_PREFIX + name) || "[]");
                  if (!Array.isArray(list)) throw new Error("Expected a collection array");
                  local[name] = list;
                } catch {
                  unreadable.push(name);
                  local[name] = [];
                }
              });
              try {
                localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
                stored = true;
              } catch (error) {
                console.error("Local data migration failed:", error);
              }
            }
            if (stored) {
              COLLECTIONS.forEach((name) => {
                try {
                  localStorage.removeItem(LOCAL_PREFIX + name);
                } catch {}
              });
            }
            commit(local);
            setLoadError(unreadable.length ? "تعذرت قراءة بعض بيانات التخزين المحلي: " + unreadable.join(", ") : "");
            setDataLoaded(unreadable.length === 0);
            setReady(true);
          },
          loadCloud = async () => {
            if (loading) {
              reloadNeeded = true;
              return;
            }
            loading = true;
            if (loadedOrg.current !== organizationId) setDataLoaded(false);
            do {
              reloadNeeded = false;
              try {
                const records = await fetchAllRecords(supabase, organizationId);
                if (stopped) break;
                const byCollection = Object.fromEntries(SYNCED_COLLECTIONS.map((name) => [name, []]));
                (records || []).forEach((item) => {
                  if (byCollection[item.collection] && !item.payload?.__deleted) {
                    byCollection[item.collection].push({ id: item.id, ...(item.payload || {}) });
                  }
                });
                commit(byCollection);
                loadedOrg.current = organizationId;
                setLoadError("");
                setDataLoaded(true);
                setReady(true);
              } catch (error) {
                if (!stopped) {
                  setLoadError(errorText(error));
                  setReady(true);
                }
                break;
              }
            } while (reloadNeeded && !stopped);
            loading = false;
          };
        if (!supabase || !organizationId) {
          loadLocal();
          return () => {
            stopped = true;
          };
        }
        const onCloudEvent = (ev) => {
          if (stopped) return;
          if (loading) {
            reloadNeeded = true;
            return;
          }
          const eventType = ev && ev.eventType,
            oldRow = (ev && ev.old) || {},
            newRow = (ev && ev.new) || {};
          const drop = (col, id) => commit((cur) => ({ ...cur, [col]: (cur[col] || []).filter((item) => item.id !== id) }));
          if (eventType === "DELETE") {
            if (!oldRow.collection || oldRow.id == null || !SYNCED_COLLECTIONS.includes(oldRow.collection)) return loadCloud();
            if (oldRow.organization_id && oldRow.organization_id !== organizationId) return;
            return drop(oldRow.collection, oldRow.id);
          }
          if (
            (eventType !== "INSERT" && eventType !== "UPDATE") ||
            ev.errors ||
            !newRow.payload ||
            typeof newRow.payload != "object" ||
            !SYNCED_COLLECTIONS.includes(newRow.collection) ||
            newRow.organization_id !== organizationId
          )
            return loadCloud();
          if (newRow.payload.__deleted) return drop(newRow.collection, newRow.id);
          const rec = { id: newRow.id, ...newRow.payload },
            mine = ownWrites.current.get(newRow.collection + "\0" + newRow.id),
            recordSignature = signature(rec);
          if (mine && mine.some((item) => item.s === recordSignature)) return;
          commit((cur) => {
            const list = cur[newRow.collection] || [];
            return {
              ...cur,
              [newRow.collection]: list.some((item) => item.id === rec.id)
                ? list.map((item) => (item.id === rec.id ? rec : item))
                : [rec, ...list],
            };
          });
        };
        let subscribedBefore = false,
          hiddenAt = 0;
        const channel = supabase
            .channel("factory-records-" + organizationId)
            .on(
              "postgres_changes",
              { event: "*", schema: "public", table: "app_records", filter: "organization_id=eq." + organizationId },
              onCloudEvent,
            )
            .subscribe((status) => {
              if (status === "SUBSCRIBED") {
                if (subscribedBefore) loadCloud();
                subscribedBefore = true;
              }
            }),
          onVisibility = () => {
            if (document.hidden) hiddenAt = Date.now();
            else if (hiddenAt && Date.now() - hiddenAt > 300000) {
              hiddenAt = 0;
              loadCloud();
            }
          };
        document.addEventListener("visibilitychange", onVisibility);
        window.addEventListener("online", loadCloud);
        loadCloud();
        return () => {
          stopped = true;
          document.removeEventListener("visibilitychange", onVisibility);
          window.removeEventListener("online", loadCloud);
          supabase.removeChannel(channel);
        };
      }, [organizationId, reloadCount]);
      /* دور المستخدم: «viewer» للمشاهدة فقط. المنع الحقيقي في قاعدة البيانات، وهنا للتوضيح فقط. */
      useEffect(() => {
        if (!supabase || !organizationId) return undefined;
        let alive = true;
        (async () => {
          try {
            const { data } = await supabase.from("organization_members").select("role").eq("organization_id", organizationId);
            const isViewer = !!(data && data[0] && data[0].role === "viewer");
            if (alive && isViewer) {
              viewerRef.current = true;
              setViewer(true);
            }
          } catch {}
        })();
        return () => {
          alive = false;
        };
      }, [organizationId]);
      const applyLocally = (current, operations) =>
          operations.reduce((sum, { collection, record }) => {
            const list = sum[collection] || [];
            if (record.__deleted) return { ...sum, [collection]: list.filter((item) => item.id !== record.id) };
            const index = list.findIndex((item) => item.id === record.id);
            return { ...sum, [collection]: index === -1 ? [record, ...list] : list.map((item) => (item.id === record.id ? record : item)) };
          }, current),
        /* يكتب العمليات بالترتيب. كل تعديل يُدمج على أحدث نسخة محفوظة (src/domain/merge.js) فلا يمسح جهازٌ عمل جهاز آخر.
       يرجع { ok, error, gone, snap } وsnap = ما قبل كل سجل وما بعده (للتراجع). */
        write = (operations, value = {}) => {
          const byKey = new Map();
          operations
            .filter((item) => item && SYNCED_COLLECTIONS.includes(item.collection) && item.record && item.record.id)
            .forEach((item) => byKey.set(`${item.collection}\0${item.record.id}`, item));
          const queued = Array.from(byKey.values());
          if (!queued.length) return Promise.resolve({ ok: true, snap: [] });
          return enqueue(async () => {
            try {
              const key = (operation) => operation.collection + "\0" + operation.record.id,
                find = (operation) => (dataRef.current[operation.collection] || []).find((item) => item.id === operation.record.id),
                edits = queued.filter((item) => !item.record.__deleted && find(item)),
                latest =
                  supabase && organizationId && !value.skipCheck && edits.length
                    ? await fetchLatest(
                        supabase,
                        organizationId,
                        edits.map((item) => ({ collection: item.collection, id: item.record.id })),
                      )
                    : null,
                snap = [];
              for (const operation of queued) {
                const cur = find(operation);
                if (operation.record.__deleted) {
                  snap.push({ collection: operation.collection, id: operation.record.id, before: cur || null, after: null });
                  continue;
                }
                if (!cur) {
                  if (typeof operation.record.__update === "function" || operation.record.__base) return { ok: false, gone: true };
                  snap.push({ collection: operation.collection, id: operation.record.id, before: null, after: operation.record });
                  continue;
                }
                const now = latest ? latest.get(key(operation)) : cur;
                if (!now || now.__deleted) {
                  commit((current) => ({
                    ...current,
                    [operation.collection]: (current[operation.collection] || []).filter((item) => item.id !== operation.record.id),
                  }));
                  return { ok: false, gone: true };
                }
                let next;
                if (typeof operation.record.__update === "function") next = { ...operation.record.__update(now), id: cur.id };
                else {
                  const { __base, ...mine } = operation.record;
                  next = FD.merge.merge(__base || cur, mine, now);
                }
                /* عدّاد الفواتير لا ينزل حتى لو سبقنا جهاز آخر */
                if (operation.collection === "meta" && Number(now.lastSerial) > Number(next.lastSerial)) next = now;
                snap.push({ collection: operation.collection, id: cur.id, before: now, after: next });
              }
              const writes = snap.map(({ collection, id, after }) => ({ collection, record: after || { id, __deleted: true } }));
              if (supabase && organizationId) {
                const rows = writes
                  .filter(({ record }) => !record.__deleted)
                  .map(({ collection, record }) => ({ organization_id: organizationId, collection, id: record.id, payload: record }));
                rows.forEach(({ collection, payload }) => rememberOwnWrite(collection, payload));
                const deletes = writes
                    .filter(({ record }) => record.__deleted)
                    .map(({ collection, record }) => ({ collection, id: record.id })),
                  { error } = await applyRecords(supabase, organizationId, rows, deletes);
                if (error) return { ok: false, error: errorText(error) };
              } else localStorage.setItem(LOCAL_KEY, JSON.stringify(applyLocally(dataRef.current, writes)));
              commit((current) => applyLocally(current, writes));
              return { ok: true, snap };
            } catch (error) {
              return { ok: false, error: errorText(error) };
            }
          });
        },
        undoWrite = async (snap) => {
          const ops = snap
            .map(({ collection, id, before, after }) =>
              !before
                ? { collection, record: { id, __deleted: true } }
                : { collection, record: after ? { ...before, __base: after } : before },
            )
            .filter(
              ({ collection, record }) =>
                record.__deleted || record.__base || !(dataRef.current[collection] || []).some((item) => item.id === record.id),
            );
          if (await save(ops, { undo: false })) toast("تم التراجع.", "success");
        },
        /* خيارات: undo = نص إشعار التراجع، أو false لمنعه. retry:false = المستدعي يُبقي النموذج مفتوحًا عند الفشل.
       silent = المستدعي يعرض رسالة الفشل بنفسه. throwOnError + skipCheck = الاستيراد. */
        save = async (operations, isViewer = {}) => {
          if (viewerRef.current) {
            toast("حسابك للمشاهدة فقط، ولا يمكنه التعديل.");
            return false;
          }
          SAVE.begin();
          const result = await write(operations, isViewer);
          SAVE.end(result.ok);
          if (result.ok) {
            const dels = result.snap.filter((item) => !item.after),
              label =
                isViewer.undo != null
                  ? isViewer.undo
                  : dels.length
                    ? "تم حذف " + (FD.changes.SECTIONS[dels[0].collection] || { one: "السجل" }).one
                    : false;
            if (label) {
              toast(label, "success", { action: { label: "تراجع", run: () => undoWrite(result.snap) } });
            }
            return true;
          }
          if (isViewer.throwOnError) throw new Error(result.error || "السجل لم يعد موجودًا");
          /* السبب إن كان مفهومًا، مثل منع قاعدة البيانات */
          if (result.gone) toast("لم يُحفظ التعديل: هذا السجل حُذف من جهاز آخر.");
          else if (isViewer.retry !== false) SAVE.fail({ ops: operations, opts: isViewer, error: result.error });
          else if (!isViewer.silent) {
            toast(
              /[\u0600-\u06FF]/.test(result.error || "")
                ? "لم يُحفظ: " + result.error + "."
                : "تعذر الحفظ. تحقق من الاتصال ثم أعد المحاولة.",
            );
          }
          return false;
        },
        retryFailed = async () => {
          for (const failedItem of SAVE.takeFailed()) await save(failedItem.ops, failedItem.opts);
        },
        upsert = (collection, record, options = {}) => save([{ collection, record }], options),
        transact = ({ upserts = [], deletes = [] }, options = {}) =>
          save([...upserts, ...deletes.map(({ collection, id }) => ({ collection, record: { id, __deleted: true } }))], options),
        removeMany = (records, options = {}) =>
          save(
            records.map(({ collection, id }) => ({ collection, record: { id, __deleted: true } })),
            options,
          ),
        remove = (collection, id, options) => removeMany([{ collection, id }], options),
        reload = () => setReloadCount((count) => count + 1);
      return {
        ready,
        viewer,
        retryFailed,
        /* سجل التغييرات: قراءة فقط من جدول record_changes، الأحدث أولًا */
        /* كل من له حركة في السجل. PostgREST لا يدعم distinct، فنقفز من بريد إلى الذي يليه: طلب واحد لكل مستخدم */
        fetchChangeUsers: async () => {
          const emails = [];
          if (!supabase || !organizationId) return emails;
          try {
            while (emails.length < 50) {
              const { data, error } = await supabase
                .from("record_changes")
                .select("user_email")
                .eq("organization_id", organizationId)
                .gt("user_email", emails[emails.length - 1] || "")
                .order("user_email", { ascending: true })
                .limit(1);
              if (error || !data || !data.length || emails.includes(data[0].user_email)) break;
              emails.push(data[0].user_email);
            }
          } catch {}
          return emails;
        },
        fetchChanges: async ({ action, user, collection, recordId, q, from, to, offset = 0, limit }) => {
          if (!supabase || !organizationId) return { rows: [], total: 0, error: "السجل يعمل مع السحابة فقط" };
          try {
            let query = supabase.from("record_changes").select("*", { count: "exact" }).eq("organization_id", organizationId);
            if (action) query = query.eq("action", action);
            if (user) query = query.eq("user_email", user);
            if (collection) query = query.eq("collection", collection);
            if (recordId) query = query.eq("record_id", recordId);
            if (q) query = query.ilike("label", "%" + q.replace(/[%_\\]/g, "\\$&") + "%");
            if (from) query = query.gte("changed_at", from + "T00:00:00+02:00");
            if (to) query = query.lte("changed_at", to + "T23:59:59.999+02:00");
            const { data, error, count } = await query.order("id", { ascending: false }).range(offset, offset + limit - 1);
            /* صفحة بعد آخر السجل (تغيّرت التصفية أو العدد): فارغة لا خطأ */
            if (error && error.code === "PGRST103") return { rows: [], total: offset ? null : 0 };
            if (error)
              return {
                rows: [],
                total: 0,
                error: error.message || String(error),
                missing:
                  error.code === "PGRST205" ||
                  error.code === "42P01" ||
                  /could not find the table|does not exist/i.test(String(error.message || "")),
              };
            return { rows: data || [], total: count == null ? (data || []).length + offset : count };
          } catch (error) {
            return { rows: [], total: 0, error: error.message || String(error) };
          }
        },
        /** يمسح سجل التغييرات الأقدم من before (أو كله). الدالة في قاعدة البيانات، وتسجّل المسح نفسه سطرًا واحدًا. */
        clearChanges: async (before) => {
          if (!supabase || !organizationId) return { error: "السجل يعمل مع السحابة فقط" };
          try {
            const { data, error } = await supabase.rpc("clear_record_changes", { p_before: before || null });
            if (!error) return { count: Number(data || 0) };
            return { error: errorText(error), missing: error.code === "PGRST202" || error.code === "42883" };
          } catch (error) {
            return { error: errorText(error) };
          }
        },
        dataLoaded,
        usingLocal,
        data,
        upsert,
        upsertMany: save,
        transact,
        remove,
        removeMany,
        downloadsNs,
        error: loadError,
        reload,
        importBackup: async (backup, opts = {}) => {
          const validation = FD.backup.validateBackup(backup, COLLECTIONS);
          if (validation.errors.length) throw new Error(validation.errors[0]);
          const plan = FD.backup.planImport(backup, data, COLLECTIONS);
          /* تُستعاد هوية الشركة من النسخة فقط إن لم تكن محددة حاليًا، فلا تستبدل نسخةٌ قديمة شعارًا أحدث. */
          if (backup.company && typeof backup.company === "object" && !FD.company.findRecord(data.meta)) {
            plan.changes.push({ collection: "meta", record: FD.company.companyRecord(backup.company) });
            plan.added++;
          }
          if (backup.types && typeof backup.types === "object" && !FD.types.findRecord(data.meta)) {
            plan.changes.push({ collection: "meta", record: { ...backup.types, id: FD.types.TYPES_ID } });
            plan.added++;
          }
          if (!plan.changes.length) return { added: 0, updated: 0, unchanged: plan.unchanged, chunks: 0 };
          if (opts.confirm && !(await opts.confirm({ ...plan, warnings: validation.warnings })))
            return { cancelled: true, added: 0, updated: 0, unchanged: plan.unchanged, chunks: 0 };
          downloadBackup(data, "نسخة-احتياطية-كاملة-المصنع-" + today() + "-قبل-الاستيراد.json");
          /* دفعات من 200 سجل مع إعادة المحاولة؛ الكتابة بالمعرّف فإعادة الاستيراد آمنة ولا تنشئ نسخًا مكررة. */
          const parts = FD.backup.chunk(plan.changes, 200);
          for (let i = 0; i < parts.length; i++) {
            let ok = false,
              last = null;
            for (let attempt = 0; attempt < 3 && !ok; attempt++) {
              try {
                await save(parts[i], { throwOnError: true, skipCheck: true, undo: false });
                ok = true;
              } catch (err) {
                last = err;
                await new Promise((res) => setTimeout(res, 600 * (attempt + 1)));
              }
            }
            if (!ok)
              throw new Error(
                "نجحت " +
                  i +
                  " من " +
                  parts.length +
                  " دفعات قبل التوقف (" +
                  ((last && last.message) || last) +
                  "). أعد استيراد الملف نفسه لإكمال الباقي؛ التكرار آمن.",
              );
            if (opts.onProgress) {
              opts.onProgress(i + 1, parts.length);
            }
          }
          reload();
          return { added: plan.added, updated: plan.updated, unchanged: plan.unchanged, chunks: parts.length };
        },
      };
    }

    return { useStore };
  };
})();
