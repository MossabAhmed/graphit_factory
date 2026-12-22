/* ما قبل التطبيق: التحقق من الحساب، والدخول، وشاشات التعذر. */
(function () {
  "use strict";
  window.FactoryApp = window.FactoryApp || {};

  /** بطاقة في وسط الشاشة لرسائل التعذر. */
  window.FactoryApp.screens = ({ React }) => {
    const h = React.createElement;
    const CenteredCard = ({ title, children }) =>
      h(
        "div",
        {
          dir: "rtl",
          className: "min-h-screen flex items-center justify-center p-4",
          style: { background: "var(--bg)", fontFamily: "'Cairo', sans-serif" },
        },
        h(
          "div",
          {
            className: "w-full max-w-lg rounded-2xl border p-5 flex flex-col gap-3",
            style: { background: "var(--card-bg)", borderColor: "var(--card-border)" },
          },
          h("h1", { className: "text-lg font-bold", style: { color: "var(--text-strong)" } }, title),
          children,
        ),
      );
    return { CenteredCard };
  };

  window.FactoryApp.root = ({
    React,
    CenteredCard,
    CompanyApp,
    LoginPage,
    PrimaryButton,
    feedback,
    cloudConfigured,
    cloudReady,
    useAuth,
  }) => {
    const h = React.createElement;

    const Notice = ({ color, padded, children }) =>
      h(
        "div",
        {
          dir: "rtl",
          className: "min-h-screen flex items-center justify-center " + (padded ? "p-4 " : "") + "text-sm",
          style: { background: "var(--bg)", color, fontFamily: "'Cairo', sans-serif" },
        },
        children,
      );

    const LibraryMissing = () =>
      h(
        CenteredCard,
        { title: "تعذر الاتصال بخدمة البيانات" },
        h(
          "p",
          { className: "text-sm", style: { color: "var(--text-body)" } },
          "لم يتم تحميل مكتبة الاتصال بالسحابة (غالبًا بسبب ضعف الإنترنت). أوقفنا التطبيق عمدًا حتى لا تُحفظ بياناتك في هذا المتصفح فقط بدل الحفظ في السحابة. تحقق من الاتصال ثم أعد تحميل الصفحة.",
        ),
        h("div", { className: "flex gap-2" }, h(PrimaryButton, { onClick: () => window.location.reload() }, "إعادة تحميل الصفحة")),
      );

    const screenOf = (auth) => {
      if (cloudConfigured && !cloudReady) return h(LibraryMissing);
      /* لم يُضبط مشروع Supabase: تخزين محلي في هذا المتصفح */
      if (!cloudReady) return h(CompanyApp);
      if (auth.loading) return h(Notice, { color: "var(--text-muted)" }, "جارٍ التحقق من الحساب...");
      if (!auth.session) return h(LoginPage, { auth });
      if (auth.error || !auth.organization)
        return h(Notice, { color: "var(--danger)", padded: true }, "تعذر تجهيز مساحة الشركة: ", auth.error || "لم يتم العثور على المنظمة");
      return h(CompanyApp, {
        organizationId: auth.organization.organization_id || auth.organization.id,
        organizationCode: auth.organization.invite_code,
        email: auth.session.user.email,
        onSignOut: auth.signOut,
      });
    };

    function Root() {
      const auth = useAuth();
      return h(React.Fragment, null, h(feedback.Toasts), screenOf(auth));
    }

    return { Root };
  };
})();
