/* زر «استيراد من Excel» مع نافذته. */
(function () {
  "use strict";
  window.FactoryParts = window.FactoryParts || {};
  window.FactoryParts.importButton = ({ React, Icon, ImportDialog, SecondaryButton }) => {
    const { useState } = React;
    const h = React.createElement;

    /* زر «استيراد من Excel» مع نافذته. save تكتب السجلات في عملية واحدة وترجع نجاحها. */
    function ImportButton({ kind, existing, transact }) {
      const [open, setOpen] = useState(false);
      return h(
        React.Fragment,
        null,
        h(SecondaryButton, { onClick: () => setOpen(true) }, h(Icon, { name: "upload", size: 15 }), " استيراد Excel"),
        open &&
          h(ImportDialog, {
            kind,
            existing,
            onClose: () => setOpen(false),
            save: (recs) =>
              transact(
                { upserts: recs.map((record) => ({ collection: kind, record })) },
                { retry: false, silent: true, undo: "أُضيف " + recs.length + " سجل" },
              ),
          }),
      );
    }

    return { ImportButton };
  };
})();
