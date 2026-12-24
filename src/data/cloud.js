/* الاتصال بـSupabase: العنوان والمفتاح العام، والدخول، وقراءة السجلات وكتابتها.
   إن غيّرت المشروع هنا فغيّر رابطه في netlify.toml أيضًا (مرتين) وإلا توقف الدخول. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.cloud = ({ React, FD }) => {
    const { useState, useEffect, useRef } = React;

    const { SYNCED_COLLECTIONS } = FD.lists;

    const SUPABASE_URL = "https://vztrttetazdswwtroude.supabase.co";

    const SUPABASE_KEY = "sb_publishable_llWBFoeSd2chUVvsqCkInA_8zMmyIZC";

    const cloudConfigured = SUPABASE_URL.startsWith("https://") && !SUPABASE_KEY.startsWith("YOUR_");

    const cloudReady = SUPABASE_URL.startsWith("https://") && !SUPABASE_KEY.startsWith("YOUR_") && !!window.supabase?.createClient;

    const supabase = cloudReady && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

    /*
     * يحفظ السجلات ويحذف المحذوفة.
     * المسار الأول: دالة apply_app_records في قاعدة البيانات (عملية واحدة: إما تنجح كلها أو لا يُحفظ شيء).
     * إن لم تكن الدالة مُنشأة بعد في Supabase نرجع للطريقة القديمة (حفظ ثم حذف في طلبين).
     */
    let rpcMissing = false;

    const isMissingFunction = (error) =>
      !!error &&
      (error.code === "PGRST202" ||
        error.code === "42883" ||
        /could not find the function|does not exist/i.test(String(error.message || "")));

    async function applyRecordsLegacy(client, org, rows, dels) {
      if (rows.length) {
        const saved = await client.from("app_records").upsert(rows, { onConflict: "organization_id,collection,id" });
        if (saved.error) return { error: saved.error };
      }
      if (dels.length) {
        const quote = (text) => `"${String(text).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
        /* دفعات صغيرة حتى لا يطول عنوان الطلب عند حذف سجلات كثيرة */
        for (let i = 0; i < dels.length; i += 40) {
          const condition = dels
            .slice(i, i + 40)
            .map(({ collection, id }) => `and(collection.eq.${quote(collection)},id.eq.${quote(id)})`)
            .join(",");
          const removed = await client.from("app_records").delete().eq("organization_id", org).or(condition);
          if (removed.error) return { error: removed.error };
        }
      }
      return { error: null };
    }

    async function applyRecords(client, org, rows, dels) {
      if (!rows.length && !dels.length) return { error: null };
      if (!rpcMissing && client && typeof client.rpc === "function") {
        const result = await client.rpc("apply_app_records", {
          p_org: org,
          p_upserts: rows.map(({ collection, id, payload }) => ({ collection, id: String(id), payload })),
          p_deletes: dels.map(({ collection, id }) => ({ collection, id: String(id) })),
        });
        if (!result.error) return { error: null };
        if (!isMissingFunction(result.error)) return { error: result.error };
        rpcMissing = true;
      }
      return applyRecordsLegacy(client, org, rows, dels);
    }

    function canonical(value) {
      if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
      if (value && typeof value === "object")
        return (
          "{" +
          Object.keys(value)
            .sort()
            .filter((item) => value[item] !== undefined)
            .map((item) => JSON.stringify(item) + ":" + canonical(value[item]))
            .join(",") +
          "}"
        );
      const text = JSON.stringify(value);
      return text === undefined ? "null" : text;
    }

    function signature(value) {
      const text = canonical(value);
      let h1 = 0xdeadbeef,
        h2 = 0x41c6ce57;
      for (let i = 0; i < text.length; i++) {
        const code = text.charCodeAt(i);
        h1 = Math.imul(h1 ^ code, 2654435761);
        h2 = Math.imul(h2 ^ code, 1597334677);
      }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return text.length + ":" + (h2 >>> 0).toString(36) + (h1 >>> 0).toString(36);
    }

    /* رسائل الشبكة تأتي بالإنجليزية من المتصفح */
    const errorText = (error) => {
      const text = String((error && error.message) || error || "");
      return /failed to fetch|networkerror|load failed|network request failed|timeout/i.test(text)
        ? "لا يوجد اتصال بالإنترنت"
        : /row-level security|permission denied/i.test(text)
          ? "ليست لديك صلاحية"
          : text;
    };

    /* أحدث نسخة محفوظة في السحابة للسجلات المطلوبة: خريطة "collection\0id" ← السجل. */
    async function fetchLatest(client, org, keys) {
      const idsByCollection = new Map();
      keys.forEach(({ collection, id }) => idsByCollection.set(collection, (idsByCollection.get(collection) || []).concat([String(id)])));
      const out = new Map();
      for (const [col, ids] of idsByCollection)
        for (let i = 0; i < ids.length; i += 50) {
          const result = await client
            .from("app_records")
            .select("id,payload")
            .eq("organization_id", org)
            .eq("collection", col)
            .in("id", ids.slice(i, i + 50));
          if (result.error) throw result.error;
          (result.data || []).forEach((item) => out.set(col + "\0" + item.id, { id: item.id, ...(item.payload || {}) }));
        }
      return out;
    }

    /* تحميل كل مجموعة على حدة وبالتوازي (بدل التحميل المتتابع لكل السجلات). */
    async function fetchAllRecords(client, organizationId) {
      const one = async (col) => {
        const records = [];
        for (let i = 0; ; i += 500) {
          const { data, error } = await client
            .from("app_records")
            .select("collection,id,payload")
            .eq("organization_id", organizationId)
            .eq("collection", col)
            .order("id", { ascending: true })
            .range(i, i + 500 - 1);
          if (error) throw error;
          records.push(...(data || []));
          if (!data || data.length < 500) return records;
        }
      };
      return (await Promise.all(SYNCED_COLLECTIONS.map(one))).flat();
    }

    /* التحقق من النسخة الاحتياطية في src/domain/backup.js؛ تُرجع أول خطأ أو نصًا فارغًا. */

    /* الشركة تُطلب مرة واحدة لكل مستخدم. المكتبة تعيد إعلان الدخول عند كل رجوع إلى الصفحة وعند تجديد الجلسة؛
       لو طُلبت حينها والإنترنت مقطوع لاختفى الموقع بما كُتب فيه. */
    function useAuth() {
      const [session, setSession] = useState(null),
        [organization, setOrganization] = useState(null),
        [loading, setLoading] = useState(cloudReady),
        [error, setError] = useState(""),
        loadedUser = useRef(null),
        pendingUser = useRef(null),
        loadOrganization = async (nextSession) => {
          if (!nextSession) {
            loadedUser.current = pendingUser.current = null;
            setSession(null);
            setOrganization(null);
            setError("");
            setLoading(false);
            return;
          }
          const user = nextSession.user.id || nextSession.user.email;
          setSession(nextSession);
          if (loadedUser.current === user || pendingUser.current === user) return;
          pendingUser.current = user;
          const name = nextSession.user.user_metadata?.organization_name || FD.company.DEFAULT_NAME,
            code = nextSession.user.user_metadata?.organization_code || "";
          let result;
          try {
            result = await supabase.rpc("get_or_create_my_organization", { p_name: name, p_code: code });
          } catch (failure) {
            result = { error: failure };
          }
          /* خرج المستخدم أو تبدّل أثناء الانتظار */
          if (pendingUser.current !== user) return;
          pendingUser.current = null;
          if (result.error) setError(errorText(result.error));
          else {
            loadedUser.current = user;
            setOrganization(Array.isArray(result.data) ? result.data[0] : result.data);
            setError("");
          }
          setLoading(false);
        };
      useEffect(() => {
        if (!cloudReady) return;
        supabase.auth.getSession().then(({ data }) => loadOrganization(data.session));
        const { data } = supabase.auth.onAuthStateChange((eventName, nextSession) => {
          loadOrganization(nextSession);
        });
        return () => data.subscription.unsubscribe();
      }, []);
      return {
        session,
        organization,
        loading,
        error,
        retry: () => loadOrganization(session),
        signIn: (email, password) => supabase.auth.signInWithPassword({ email, password }),
        signOut: () => supabase.auth.signOut(),
      };
    }

    return { cloudConfigured, cloudReady, supabase, applyRecords, signature, errorText, fetchLatest, fetchAllRecords, useAuth };
  };
})();
