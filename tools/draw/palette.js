/* Draw Pro: colour palette sheet - the only colour picker in the editor.
   Every colour entry point (stroke colour, fill colour, and any future one) opens this sheet
   instead of the browser's native colour dialog. */
(function () {
  "use strict";
  var NEUTRAL = ["#000000", "#1f2937", "#374151", "#6b7280", "#9ca3af", "#d1d5db", "#e5e7eb", "#f5f5f4"];
  var WARM = ["#7c2d12", "#9a3412", "#b45309", "#d97706", "#a16207", "#4d7c0f"];
  var BRIGHT = ["#dc2626", "#ea580c", "#ca8a04", "#16a34a", "#0891b2", "#2563eb", "#7c3aed", "#db2777"];
  var KEY = "drawpro:recentColors";
  var FALLBACK = "#1f2937";

  var activeInput = null;
  var sheet = null;

  function recents() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) { return []; } }
  function pushRecent(color) {
    var list = recents().filter(function (item) { return String(item).toLowerCase() !== color.toLowerCase(); });
    list.unshift(color);
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 8))); } catch (_) {}
  }
  function target() { return activeInput || document.getElementById("strokeColor"); }
  function currentColor() { var input = target(); return input && /^#[0-9a-fA-F]{6}$/.test(input.value) ? input.value : FALLBACK; }

  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }

  ready(function () {
    var input = document.getElementById("strokeColor");
    if (!input) return;

    sheet = document.createElement("div");
    sheet.className = "palette-sheet";
    sheet.id = "paletteSheet";
    sheet.hidden = true;
    sheet.innerHTML = '<div class="palette-backdrop" data-close-palette></div>' +
      '<div class="palette-panel" role="dialog" aria-label="لوحة الألوان">' +
        '<div class="palette-head"><strong>لوحة الألوان</strong><button type="button" class="palette-close" data-close-palette aria-label="إغلاق">✕</button></div>' +
        '<div class="palette-current"><span class="palette-preview" id="palettePreview"></span><span id="paletteHexLabel">#1F2937</span></div>' +
        '<div class="palette-group"><span class="palette-label">الأخيرة</span><div class="palette-row" id="paletteRecent"></div></div>' +
        '<div class="palette-group"><span class="palette-label">محايد</span><div class="palette-row" id="paletteNeutral"></div></div>' +
        '<div class="palette-group"><span class="palette-label">دافئ</span><div class="palette-row" id="paletteWarm"></div></div>' +
        '<div class="palette-group"><span class="palette-label">حاد</span><div class="palette-row" id="paletteBright"></div></div>' +
        '<div class="palette-custom"><span class="palette-label">لون مخصص</span><div class="palette-custom-row"><input id="paletteHex" type="text" maxlength="7" placeholder="#1F2937" aria-label="لون مخصص"><button type="button" id="paletteApply">تطبيق</button></div></div>' +
      '</div>';
    document.body.appendChild(sheet);

    function swatch(color) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "palette-swatch";
      button.style.background = color;
      button.dataset.color = color;
      button.title = color.toUpperCase();
      button.setAttribute("aria-label", color.toUpperCase());
      button.addEventListener("click", function () { apply(color); });
      return button;
    }
    function fill(id, colors) {
      var row = sheet.querySelector(id);
      row.replaceChildren();
      colors.forEach(function (color) { row.appendChild(swatch(color)); });
    }
    function apply(color) {
      if (!/^#[0-9a-fA-F]{6}$/.test(color)) return;
      var input = target();
      if (!input) return;
      input.value = color;
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      pushRecent(color);
      renderRecents();
      syncCurrent();
    }
    function renderRecents() {
      var list = recents();
      fill("#paletteRecent", list.length ? list : [currentColor()]);
      sheet.querySelector(".palette-group").classList.toggle("is-empty", list.length === 0);
    }
    function syncCurrent() {
      var color = currentColor();
      sheet.querySelector("#palettePreview").style.background = color;
      sheet.querySelector("#paletteHexLabel").textContent = color.toUpperCase();
      sheet.querySelector("#paletteHex").value = color.toUpperCase();
    }
    function open(input) {
      activeInput = input || document.getElementById("strokeColor");
      renderRecents(); syncCurrent();
      fill("#paletteNeutral", NEUTRAL); fill("#paletteWarm", WARM); fill("#paletteBright", BRIGHT);
      sheet.hidden = false;
    }
    function close() { sheet.hidden = true; }

    sheet.addEventListener("click", function (event) {
      if (event.target.closest("[data-close-palette]")) close();
    });
    sheet.querySelector("#paletteApply").addEventListener("click", function () {
      var value = sheet.querySelector("#paletteHex").value.trim();
      if (value.charAt(0) !== "#") value = "#" + value;
      apply(value);
    });

    // Intercept every colour entry point before the browser can open its native picker.
    document.addEventListener("click", function (event) {
      var opener = event.target.closest ? event.target.closest("[data-palette-for]") : null;
      if (opener) {
        event.preventDefault();
        event.stopPropagation();
        open(document.getElementById(opener.dataset.paletteFor));
        return;
      }
      var colorInput = event.target.closest ? event.target.closest('input[type="color"]') : null;
      if (!colorInput) {
        var label = event.target.closest ? event.target.closest("label") : null;
        // a switch or other button inside the chip keeps its own behaviour
        if (label && !(event.target.closest && event.target.closest("button"))) {
          colorInput = label.querySelector('input[type="color"]');
        }
      }
      if (colorInput) {
        event.preventDefault();
        event.stopPropagation();
        open(colorInput);
      }
    }, true);

    ["strokeColor", "fillColor"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", syncCurrent);
    });

    fill("#paletteNeutral", NEUTRAL); fill("#paletteWarm", WARM); fill("#paletteBright", BRIGHT);
    renderRecents(); syncCurrent();
  });
})();
