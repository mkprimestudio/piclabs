/* Draw Pro language layer: Arabic (default) and English, remembered locally. */
(function () {
  var MAP = {
  "خيارات الرسم": "Drawing options",
  "نسخ": "Copy",
  "قص": "Cut",
  "لصق": "Paste",
  "تم النسخ": "Copied",
  "تم القص": "Cut",
  "تم اللصق": "Pasted",
  "لا يوجد شيء منسوخ": "Nothing copied yet",
  "تعبئة": "Fill",
  "تصغير": "Zoom out",
  "تكبير": "Zoom in",
  "الورقة كلها": "Fit sheet",
  "لون التعبئة": "Fill color",
  "تفعيل التعبئة": "Toggle fill",
  "الخلفية والمظهر": "Background & theme",
  "الخلفية": "Background",
  "المظهر": "Theme",
  "ورق دافئ": "Warm paper",
  "فاتح": "Light",
  "داكن": "Dark",
  "ألوان": "Colors",
  "أنماط": "Patterns",
  "داكنة": "Dark",
  "ورق": "Paper",
  "كريمي": "Cream",
  "رملي": "Sand",
  "كرافت": "Kraft",
  "رمادي": "Grey",
  "أخضر باهت": "Sage",
  "أزرق باهت": "Blue",
  "نقاط": "Dots",
  "مسطر": "Lined",
  "مربعات": "Graph",
  "مائل": "Diagonal",
  "زخرفة إسلامية": "Arabic pattern",
  "زخرفة رملية": "Arabic pattern, sand",
  "ورق كرافت": "Kraft paper",
  "داكن + شبكة": "Dark + grid",
  "داكن + نقاط": "Dark + dots",
  "داكن + مسطر": "Dark + lined",
  "داكن + زخرفة": "Dark + pattern",
  "تم تغيير الخلفية": "Background changed",
  "تم تغيير المظهر": "Theme changed",
  "الأدوات": "Tools",
  "المزيد": "More",
  "الترتيب": "Order",
  "العرض": "Width",
  "الارتفاع": "Height",
  "لوحة الألوان": "Color palette",
  "المزيد من الألوان": "More colors",
  "محايد": "Neutral",
  "دافئ": "Warm",
  "حاد": "Bright",
  "الأخيرة": "Recent",
  "لون مخصص": "Custom color",
  "تطبيق": "Apply",
  "الأمام": "Front",
  "الخلف": "Back",
  "تقديم": "Forward",
  "تأخير": "Backward",
  "إحضار إلى الأمام": "Bring to front",
  "إرسال إلى الخلف": "Send to back",
  "تقديم خطوة": "Move forward one",
  "تأخير خطوة": "Move backward one",
  "تم إحضار العنصر إلى الأمام": "Moved to front",
  "تم إرسال العنصر إلى الخلف": "Moved to back",
  "تم تقديم العنصر": "Moved forward",
  "تم تأخير العنصر": "Moved backward",
  "أدوات إضافية": "More tools",
  "تكرار": "Duplicate",
  "تم تكرار العنصر": "Element duplicated",
  "حدد عنصرًا أولًا": "Select an element first",
  "أدوات الرسم": "Drawing tools",
  "أدوات سريعة على الموبايل": "Quick tools",
  "الأداة": "Tool",
  "تحديد": "Select",
  "تحديد وتحريك": "Select & move",
  "تحديد وتحريك (V)": "Select & move (V)",
  "قلم": "Pen",
  "قلم حر": "Freehand",
  "قلم حر (P)": "Freehand (P)",
  "خط": "Line",
  "خط مستقيم": "Straight line",
  "خط مستقيم (L)": "Straight line (L)",
  "سهم": "Arrow",
  "سهم (A)": "Arrow (A)",
  "مستطيل": "Rectangle",
  "مستطيل (R)": "Rectangle (R)",
  "دائرة": "Circle",
  "دائرة / بيضاوي": "Circle / ellipse",
  "دائرة / بيضاوي (O)": "Circle / ellipse (O)",
  "دائرة أو بيضاوي": "Circle or ellipse",
  "معيّن": "Diamond",
  "معيّن (D)": "Diamond (D)",
  "نص": "Text",
  "نص (T)": "Text (T)",
  "ممحاة": "Eraser",
  "ممحاة (E)": "Eraser (E)",
  "تحريك": "Pan",
  "تحريك اللوحة": "Pan canvas",
  "تحريك اللوحة (H / Space)": "Pan canvas (H / Space)",
  "شكل": "Shape",
  "المزيد": "More",
  "شبكة": "Grid",
  "ملاءمة": "Fit",
  "ملاءمة اللوحة": "Fit canvas",
  "مساعدة": "Help",
  "المساعدة": "Help",
  "اللون": "Color",
  "لون الخط": "Stroke color",
  "السمك": "Width",
  "سمك الخط": "Stroke width",
  "التعبئة": "Fill",
  "تعبئة الأشكال": "Shape fill",
  "الشفافية": "Opacity",
  "شفافية العنصر": "Element opacity",
  "حجم النص": "Text size",
  "الخط": "Font",
  "خط النص": "Text font",
  "رفيع": "Thin",
  "متوسط": "Medium",
  "عريض": "Bold",
  "ماركر": "Marker",
  "ثقيل": "Heavy",
  "بدون": "None",
  "مفعلة": "On",
  "تفعيل تعبئة الشكل": "Turn on shape fill",
  "التحكم بالتكبير": "Zoom controls",
  "تصغير": "Zoom out",
  "تكبير": "Zoom in",
  "رسم جديد": "New drawing",
  "تراجع": "Undo",
  "تراجع (Ctrl/⌘ + Z)": "Undo (Ctrl/⌘ + Z)",
  "إعادة": "Redo",
  "إعادة (Ctrl/⌘ + Shift + Z)": "Redo (Ctrl/⌘ + Shift + Z)",
  "جاهز للرسم": "Ready to draw",
  "محفوظ على جهازك": "Saved on your device",
  "جلسة مؤقتة": "Temporary session",
  "يحفظ...": "Saving…",
  "ورشة الأفكار": "Idea workshop",
  "الخصائص": "Properties",
  "لوحة التحكم": "Control panel",
  "لوحة الخصائص": "Properties panel",
  "فتح الخصائص": "Open properties",
  "إغلاق الخصائص": "Close properties",
  "لا يوجد تحديد": "Nothing selected",
  "حدد عنصرًا لتعديل خصائصه": "Select an element to edit it",
  "اسحب العنصر أو غيّر خصائصه": "Drag it or change its properties",
  "المشروع": "Project",
  "حفظ المشروع": "Save project",
  "ملف JSON قابل للتعديل": "Editable JSON file",
  "فتح مشروع": "Open project",
  "استيراد ملف JSON": "Import a JSON file",
  "التصدير": "Export",
  "صورة PNG": "PNG image",
  "للمشاركة": "For sharing",
  "ملف SVG": "SVG file",
  "للطباعة": "For print",
  "العنصر المحدد": "Selected element",
  "حذف العنصر المحدد": "Delete selected element",
  "حذف المحدد": "Delete selection",
  "نصيحة سريعة": "Quick tip",
  "اضغط على أي عنصر ثم اسحبه. استخدم عجلة الماوس للتكبير.": "Click any element, then drag it. Use the mouse wheel to zoom.",
  "ملفاتك لا تغادر جهازك": "Your files never leave your device",
  "ارسم الفكرة كما تراها": "Draw the idea as you see it",
  "اختر أداة من الجانب وابدأ على الورقة": "Pick a tool from the side and start on the paper",
  "محفوظ محليًا": "Saved locally",
  "مساحة الرسم": "Drawing area",
  "عنصر": "item",
  "عناصر": "items",
  "للتحريك": "to pan",
  "للتراجع": "to undo",
  "0 عنصر": "0 items",
  "دليل سريع": "Quick guide",
  "اختصارات Draw Pro": "Draw Pro shortcuts",
  "اختصارات لوحة المفاتيح": "Keyboard shortcuts",
  "مستطيل / دائرة": "Rectangle / circle",
  "تراجع / إعادة": "Undo / redo",
  "حذف المحدد ": "Delete selection ",
  "تحريك اللوحة ": "Pan canvas ",
  "Space + سحب": "Space + drag",
  "فهمت": "Got it",
  "بدء رسم جديد؟": "Start a new drawing?",
  "سيتم حذف الرسم الحالي من اللوحة. يمكنك التراجع عن ذلك مباشرة.": "The current drawing will be cleared from the board. You can undo that right away.",
  "إلغاء": "Cancel",
  "بدء جديد": "Start new",
  "تم": "Done",
  "تم حفظ المشروع كملف JSON": "Project saved as a JSON file",
  "تم تصدير اللوحة بصيغة SVG": "Board exported as SVG",
  "تم تصدير اللوحة بصيغة PNG": "Board exported as PNG",
  "تعذر تصدير PNG": "PNG export failed",
  "تم فتح المشروع بنجاح": "Project opened",
  "ملف المشروع غير صالح": "That project file is not valid",
  "بدأ رسم جديد": "New drawing started",
  "تمت استعادة الرسم": "Drawing restored",
  "تم التراجع": "Undone",
  "تمت الإعادة": "Redone",
  "تم استعادة آخر رسم": "Last drawing restored",
  "تعذر استعادة الخطوة": "Could not restore that step",
  "تم حذف العنصر": "Element deleted",
  "تم تحريك العنصر": "Element moved",
  "تمت ملاءمة اللوحة": "Canvas fitted",
  "تم إظهار الشبكة": "Grid shown",
  "تم إخفاء الشبكة": "Grid hidden",
  "اكتب النص على اللوحة:": "Type the text on the board:",
  "فكرة جديدة": "New idea",
  "Draw Pro — سبورة الرسم الاحترافية": "Draw Pro — the professional drawing board",
  "Draw Pro — سبورة بيضاء ورسم احترافي يعمل محليًا على الموبايل واللاب.": "Draw Pro — a whiteboard and professional drawing app that runs locally on phone and laptop."
};

  var PATTERNS = [
    [/^(\d+)\s*عناصر$/, "$1 items"],
    [/^(\d+)\s*عنصر$/, "$1 item"]
  ];
  var KEY = "drawpro:lang";
  var lang = "ar";
  try {
    var saved = localStorage.getItem(KEY);
    if (saved === "en" || saved === "ar") { lang = saved; }
    else {
      var siteAr = /^\/ar(\/|$)/.test(location.pathname) || localStorage.getItem("pl_lang") === "ar";
      lang = siteAr ? "ar" : "en";
    }
  } catch (_) {}

  var textOrig = new WeakMap();
  var ATTRS = ["title", "aria-label", "placeholder", "alt"];
  var applying = false;

  function en(s) {
    var t = s.trim();
    if (!t) return null;
    if (Object.prototype.hasOwnProperty.call(MAP, t)) return MAP[t];
    for (var i = 0; i < PATTERNS.length; i++) {
      if (PATTERNS[i][0].test(t)) return t.replace(PATTERNS[i][0], PATTERNS[i][1]);
    }
    return null;
  }

  function walkText(node) {
    var s = node.nodeValue;
    if (!s || !/[\u0600-\u06FF]/.test(s)) return;
    if (!textOrig.has(node)) textOrig.set(node, s);
    var hit = en(s);
    if (hit !== null) {
      var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
      node.nodeValue = lead + hit + trail;
    }
  }

  function walkAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i];
      var v = el.getAttribute && el.getAttribute(a);
      if (!v || !/[\u0600-\u06FF]/.test(v)) continue;
      var store = "data-ar-" + a;
      if (!el.hasAttribute(store)) el.setAttribute(store, v);
      var hit = en(v);
      if (hit !== null) el.setAttribute(a, hit);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { walkText(root); return; }
    if (root.nodeType !== 1) return;
    walkAttrs(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) walkText(n);
      else walkAttrs(n);
    }
  }

  function restore(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    var n;
    if (root.nodeType === 3) { restoreText(root); return; }
    restoreText && 0;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) restoreText(n);
      else {
        for (var i = 0; i < ATTRS.length; i++) {
          var store = "data-ar-" + ATTRS[i];
          if (n.hasAttribute && n.hasAttribute(store)) {
            n.setAttribute(ATTRS[i], n.getAttribute(store));
            n.removeAttribute(store);
          }
        }
      }
    }
  }

  function restoreText(node) {
    if (textOrig.has(node)) {
      var orig = textOrig.get(node);
      if (node.nodeValue !== orig) node.nodeValue = orig;
    }
  }

  var TITLE_AR = document.title;
  var DESC = document.querySelector('meta[name="description"]');
  var DESC_AR = DESC ? DESC.getAttribute("content") : "";

  function paint() {
    applying = true;
    try {
      var html = document.documentElement;
      html.setAttribute("lang", lang === "en" ? "en" : "ar");
      var bh = document.getElementById("brandHome");
      if (bh) { bh.setAttribute("href", lang === "en" ? "/" : "/ar/"); }
      var bb = document.getElementById("backHome");
      if (bb) {
        bb.setAttribute("href", lang === "en" ? "/" : "/ar/");
        bb.setAttribute("title", lang === "en" ? "Back to piclabs tools" : "رجوع إلى أدوات بيك لابس");
        bb.setAttribute("aria-label", lang === "en" ? "Back to piclabs tools" : "رجوع إلى أدوات بيك لابس");
      }
      html.setAttribute("dir", lang === "en" ? "ltr" : "rtl");
      if (lang === "en") {
        walk(document.body);
        document.title = MAP[TITLE_AR] || TITLE_AR;
        if (DESC) DESC.setAttribute("content", MAP[DESC_AR] || DESC_AR);
      } else {
        restore(document.body);
        document.title = TITLE_AR;
        if (DESC) DESC.setAttribute("content", DESC_AR);
      }
      var btn = document.getElementById("langToggle");
      if (btn) {
        btn.textContent = lang === "en" ? "AR" : "EN";
        btn.setAttribute("aria-label", lang === "en" ? "التبديل إلى العربية" : "Switch to English");
        btn.title = lang === "en" ? "التبديل إلى العربية" : "Switch to English";
      }
    } finally {
      applying = false;
    }
  }

  function mount() {
    var bar = document.querySelector(".top-actions");
    if (!bar || document.getElementById("langToggle")) return;
    var b = document.createElement("button");
    b.type = "button";
    b.id = "langToggle";
    b.className = "icon-button lang-toggle";
    b.addEventListener("click", function () {
      lang = lang === "en" ? "ar" : "en";
      try { localStorage.setItem(KEY, lang); } catch (_) {}
      paint();
    });
    bar.insertBefore(b, bar.firstChild);
  }

  var queued = false;
  function schedule() {
    if (queued || applying || lang !== "en") return;
    queued = true;
    requestAnimationFrame(function () { queued = false; paint(); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    mount();
    paint();
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["title", "aria-label"] });
  });
  if (document.readyState !== "loading") { mount(); paint(); }
})();
