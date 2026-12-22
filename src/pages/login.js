/* شاشة الدخول. */
(function () {
  "use strict";
  window.FactoryPages = window.FactoryPages || {};
  window.FactoryPages.login = ({ React, BrandLogo, FieldLabel, PrimaryButton, TextInput, brandStore, submitOnEnter }) => {
    const { useState } = React;
    const h = React.createElement;

    function LoginPage({ auth }) {
      const [email, setEmail] = useState(""),
        [password, setPassword] = useState(""),
        [error, setError] = useState(""),
        [busy, setBusy] = useState(false);
      return h(
        "div",
        {
          dir: "rtl",
          className: "min-h-screen flex items-center justify-center p-4",
          style: { background: "var(--bg)", fontFamily: "'Cairo', sans-serif" },
        },
        h(
          "div",
          {
            className: "w-full max-w-md rounded-2xl border p-6 shadow-sm",
            style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
          },
          h(
            "div",
            { className: "flex items-center gap-3 mb-3" },
            h(BrandLogo, { logo: brandStore.current.logo, size: 52 }),
            h(
              "div",
              { className: "min-w-0" },
              h(
                "h1",
                { className: "text-xl font-bold", style: { fontFamily: "'El Messiri', sans-serif", color: "var(--text-strong)" } },
                brandStore.current.name,
              ),
              brandStore.current.desc && h("div", { className: "text-sm", style: { color: "var(--text-muted)" } }, brandStore.current.desc),
            ),
          ),
          h("p", { className: "text-sm mb-5", style: { color: "var(--text-muted)" } }, "سجّل الدخول للوصول إلى بيانات الشركة"),
          h(
            "div",
            { className: "flex flex-col gap-3", onKeyDown: (ev) => submitOnEnter(ev, "login") },
            h(
              "div",
              null,
              h(FieldLabel, null, "البريد الإلكتروني"),
              h(TextInput, { type: "email", value: email, onChange: (ev) => setEmail(ev.target.value) }),
            ),
            h(
              "div",
              null,
              h(FieldLabel, null, "كلمة المرور"),
              h(TextInput, { type: "password", value: password, onChange: (ev) => setPassword(ev.target.value) }),
            ),
            h(
              PrimaryButton,
              {
                onClick: async () => {
                  if (!email.trim() || password.length < 6) return;
                  setBusy(true);
                  setError("");
                  const result = await auth.signIn(email.trim(), password);
                  setBusy(false);
                  if (result.error) {
                    setError(/invalid login/i.test(result.error.message) ? "البريد أو كلمة المرور غير صحيحة." : result.error.message);
                  }
                },
                full: true,
                enter: "login",
                disabled: busy || !email.trim() || password.length < 6,
              },
              busy ? "جارٍ التنفيذ..." : "تسجيل الدخول",
            ),
            error &&
              h("div", { className: "text-xs rounded-lg p-2", style: { background: "var(--warn-bg)", color: "var(--danger)" } }, error),
          ),
        ),
      );
    }

    return { LoginPage };
  };
})();
