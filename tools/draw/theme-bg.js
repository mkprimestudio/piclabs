/* Draw Pro: themes (app chrome) + canvas backgrounds (exported with PNG/SVG) */
(function () {
  "use strict";
  var THEME_KEY = "drawpro:theme";
  var BG_KEY = "drawpro:background";
  var SVGNS = "http://www.w3.org/2000/svg";

  var THEMES = [
    { id: "paper", label: "ورق دافئ", meta: "#f4ede1" },
    { id: "light", label: "فاتح", meta: "#eef1f5" },
    { id: "dark", label: "داكن", meta: "#11151c" }
  ];

  var BACKGROUNDS = [
    { id: "paper", group: "ألوان", label: "ورق", base: "#fffdf8" },
    { id: "cream", group: "ألوان", label: "كريمي", base: "#f7f1e6" },
    { id: "sand", group: "ألوان", label: "رملي", base: "#efe6d6" },
    { id: "kraft", group: "ألوان", label: "كرافت", base: "#d9c2a4" },
    { id: "grey", group: "ألوان", label: "رمادي", base: "#f0f1f3" },
    { id: "sage", group: "ألوان", label: "أخضر باهت", base: "#e7efe7" },
    { id: "blue", group: "ألوان", label: "أزرق باهت", base: "#e5edf5" },
    { id: "ink", group: "ألوان", label: "داكن", base: "#1c2230" },
    { id: "grid", group: "أنماط", label: "شبكة", base: "#fffdf8", pattern: "grid" },
    { id: "dots", group: "أنماط", label: "نقاط", base: "#fbf7ef", pattern: "dots" },
    { id: "lined", group: "أنماط", label: "مسطر", base: "#fffdf8", pattern: "lined" },
    { id: "graph", group: "أنماط", label: "مربعات", base: "#f8faf7", pattern: "graph" },
    { id: "diag", group: "أنماط", label: "مائل", base: "#f7f1e6", pattern: "diag" },
    { id: "girih", group: "أنماط", label: "زخرفة إسلامية", base: "#f7f1e6", pattern: "girih" },
    { id: "girihSand", group: "أنماط", label: "زخرفة رملية", base: "#efe6d6", pattern: "girih" },
    { id: "grain", group: "أنماط", label: "ورق كرافت", base: "#d9c2a4", pattern: "grain" },
    { id: "inkGrid", group: "داكنة", label: "داكن + شبكة", base: "#1c2230", pattern: "grid" },
    { id: "inkDots", group: "داكنة", label: "داكن + نقاط", base: "#161b26", pattern: "dots" },
    { id: "inkLined", group: "داكنة", label: "داكن + مسطر", base: "#12171f", pattern: "lined" },
    { id: "inkGirih", group: "داكنة", label: "داكن + زخرفة", base: "#1c2230", pattern: "girih" }
  ];

  var currentBg = "paper";
  var currentTheme = "paper";

  function toneFor(hex) {
    var n = parseInt(String(hex).replace("#", ""), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.55 ? "dark" : "light";
  }

  function grainDots() {
    var seeds = [[6, 9, .9], [19, 3, .7], [31, 14, 1.1], [47, 7, .6], [54, 22, .9], [11, 27, .7], [25, 33, 1], [40, 29, .6], [57, 41, .8], [4, 45, .6], [17, 52, 1], [33, 47, .7], [49, 55, .9], [27, 18, .5], [43, 18, .5]];
    var out = [];
    for (var i = 0; i < seeds.length; i++) {
      out.push('<circle cx="' + seeds[i][0] + '" cy="' + seeds[i][1] + '" r="' + seeds[i][2] + '"/>');
    }
    return '<g fill="#6f5a44" fill-opacity="0.18">' + out.join("") + '</g>';
  }

  function patternSpec(kind, tone) {
    var dark = tone === "dark";
    var stroke = dark
      ? 'fill="none" stroke="#ffffff" stroke-opacity="0.16"'
      : 'fill="none" stroke="#8c7a63" stroke-opacity="0.32"';
    var dot = dark ? 'fill="#ffffff" fill-opacity="0.24"' : 'fill="#8c7a63" fill-opacity="0.4"';
    if (kind === "grid") return { size: 24, body: '<path d="M24 0H0V24" ' + stroke + ' stroke-width="0.8"/>' };
    if (kind === "dots") return { size: 22, body: '<circle cx="11" cy="11" r="1.5" ' + dot + '/>' };
    if (kind === "lined") return { size: 40, body: '<path d="M0 39.5H40" ' + stroke + ' stroke-width="0.9"/>' };
    if (kind === "graph") {
      return {
        size: 100,
        body: '<path d="M20 0V100M40 0V100M60 0V100M80 0V100M0 20H100M0 40H100M0 60H100M0 80H100" ' + stroke + ' stroke-width="0.45"/>' +
              '<path d="M100 0H0V100" ' + stroke + ' stroke-width="0.9"/>'
      };
    }
    if (kind === "diag") return { size: 16, body: '<path d="M-4 4L4 -4M0 16L16 0M12 20L20 12" ' + stroke + ' stroke-width="0.7"/>' };
    if (kind === "girih") {
      return {
        size: 96,
        body: '<path d="M48 4L92 48L48 92L4 48Z" ' + stroke + ' stroke-width="1"/>' +
              '<rect x="17" y="17" width="62" height="62" ' + stroke + ' stroke-width="1"/>' +
              '<circle cx="48" cy="48" r="6.5" ' + stroke + ' stroke-width="1"/>'
      };
    }
    if (kind === "grain") return { size: 60, body: grainDots() };
    return null;
  }

  function ensurePattern(kind, tone) {
    var id = "bgpat-" + kind + "-" + tone;
    if (document.getElementById(id)) return id;
    var defs = document.querySelector("#drawingCanvas defs");
    var spec = patternSpec(kind, tone);
    if (!defs || !spec) return null;
    var pattern = document.createElementNS(SVGNS, "pattern");
    pattern.setAttribute("id", id);
    pattern.setAttribute("width", String(spec.size));
    pattern.setAttribute("height", String(spec.size));
    pattern.setAttribute("patternUnits", "userSpaceOnUse");
    pattern.innerHTML = spec.body;
    defs.appendChild(pattern);
    return id;
  }

  function byId(id) {
    for (var i = 0; i < BACKGROUNDS.length; i++) if (BACKGROUNDS[i].id === id) return BACKGROUNDS[i];
    return null;
  }

  function applyBackground(id, quiet) {
    var bg = byId(id) || BACKGROUNDS[0];
    var base = document.getElementById("canvasBackground");
    var rect = document.getElementById("bgPatternRect");
    if (base) base.setAttribute("fill", bg.base);
    if (rect) {
      if (bg.pattern) {
        var pid = ensurePattern(bg.pattern, toneFor(bg.base));
        rect.setAttribute("fill", pid ? "url(#" + pid + ")" : "none");
        rect.setAttribute("visibility", "visible");
      } else {
        rect.setAttribute("fill", "none");
        rect.setAttribute("visibility", "hidden");
      }
    }
    currentBg = bg.id;
    try { localStorage.setItem(BG_KEY, bg.id); } catch (_) {}
    markActive();
    if (!quiet) toast("تم تغيير الخلفية");
  }

  function applyTheme(name, quiet) {
    var found = false;
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === name) found = true;
    if (!found) name = "paper";
    currentTheme = name;
    document.documentElement.setAttribute("data-theme", name);
    try { localStorage.setItem(THEME_KEY, name); } catch (_) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    for (var j = 0; j < THEMES.length; j++) if (THEMES[j].id === name && meta) meta.setAttribute("content", THEMES[j].meta);
    markActive();
    if (!quiet) toast("تم تغيير المظهر");
  }

  function toast(message) {
    var box = document.getElementById("toast");
    var text = document.getElementById("toastMessage");
    if (!box || !text) return;
    text.textContent = message;
    box.classList.add("visible");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { box.classList.remove("visible"); }, 2200);
  }

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn();
  }

  var sheet = null;

  function markActive() {
    if (!sheet) return;
    Array.prototype.forEach.call(sheet.querySelectorAll("[data-bg-id]"), function (tile) {
      tile.classList.toggle("is-active", tile.dataset.bgId === currentBg);
    });
    Array.prototype.forEach.call(sheet.querySelectorAll("[data-theme-id]"), function (tile) {
      tile.classList.toggle("is-active", tile.dataset.themeId === currentTheme);
    });
  }

  function thumb(bg) {
    var pid = bg.pattern ? ensurePattern(bg.pattern, toneFor(bg.base)) : null;
    var fill = pid ? '<rect width="96" height="64" fill="url(#' + pid + ')"/>' : "";
    return '<span class="bg-thumb"><svg viewBox="0 0 96 64" preserveAspectRatio="none" aria-hidden="true">' +
      '<rect width="96" height="64" fill="' + bg.base + '"/>' + fill + '</svg></span>';
  }

  function buildSheet() {
    var opener = document.getElementById("bgBtn");
    if (!opener || sheet) return;

    sheet = document.createElement("div");
    sheet.className = "bg-sheet";
    sheet.id = "bgSheet";
    sheet.hidden = true;

    var html = '<div class="bg-backdrop" data-close-bg></div>' +
      '<div class="bg-panel" role="dialog" aria-label="الخلفية والمظهر">' +
        '<div class="bg-head"><strong>الخلفية والمظهر</strong><button type="button" class="bg-close" data-close-bg aria-label="إغلاق">✕</button></div>' +
        '<div class="bg-section"><span class="bg-label">المظهر</span><div class="theme-row">';
    THEMES.forEach(function (theme) {
      html += '<button type="button" class="theme-tile" data-theme-id="' + theme.id + '">' +
        '<span class="theme-dot theme-' + theme.id + '"></span><small>' + theme.label + '</small></button>';
    });
    html += '</div></div>';

    var groups = [];
    BACKGROUNDS.forEach(function (bg) { if (groups.indexOf(bg.group) < 0) groups.push(bg.group); });
    groups.forEach(function (group) {
      html += '<div class="bg-section"><span class="bg-label">' + group + '</span><div class="bg-grid">';
      BACKGROUNDS.filter(function (bg) { return bg.group === group; }).forEach(function (bg) {
        html += '<button type="button" class="bg-tile" data-bg-id="' + bg.id + '" title="' + bg.label + '" aria-label="' + bg.label + '">' +
          thumb(bg) + '<small>' + bg.label + '</small></button>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    sheet.innerHTML = html;
    document.body.appendChild(sheet);

    sheet.addEventListener("click", function (event) {
      if (event.target.closest("[data-close-bg]")) { close(); return; }
      var tile = event.target.closest("[data-bg-id]");
      if (tile) { applyBackground(tile.dataset.bgId); return; }
      var theme = event.target.closest("[data-theme-id]");
      if (theme) { applyTheme(theme.dataset.themeId); }
    });

    function close() { sheet.hidden = true; opener.classList.remove("active"); }
    sheet.close = close;
    opener.addEventListener("click", function () {
      if (sheet.hidden) { sheet.hidden = false; opener.classList.add("active"); markActive(); }
      else close();
    });
  }

  ready(function () {
    var savedTheme = null, savedBg = null;
    try {
      savedTheme = localStorage.getItem(THEME_KEY);
      savedBg = localStorage.getItem(BG_KEY);
    } catch (_) {}
    applyTheme(savedTheme || "paper", true);
    applyBackground(savedBg || "paper", true);
    buildSheet();
    markActive();
  });
})();
