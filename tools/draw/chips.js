/* Draw Pro: on a phone the toolbar keeps only what drawing needs (zoom, colour, fill);
   stroke width, opacity, text size and font live in this small sheet instead. */
(function () {
  "use strict";
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var bar = document.querySelector(".context-toolbar");
    if (!bar) return;
    var sheet = document.createElement("div");
    sheet.className = "chips-sheet";
    sheet.id = "chipsSheet";
    sheet.hidden = true;
    sheet.innerHTML = '<div class="chips-backdrop" data-close-chips></div>' +
      '<div class="chips-panel" role="dialog" aria-label="خيارات الرسم">' +
        '<div class="chips-head"><strong>خيارات الرسم</strong><button type="button" class="chips-close" data-close-chips aria-label="إغلاق">✕</button></div>' +
        '<div class="chips-body"></div>' +
      '</div>';
    document.body.appendChild(sheet);

    var button = document.createElement("button");
    button.type = "button";
    button.id = "chipsBtn";
    button.className = "chips-btn";
    button.title = "خيارات الرسم";
    button.setAttribute("aria-label", "خيارات الرسم");
    button.innerHTML = "<span>⋯</span>";
    bar.appendChild(button);

    var body = sheet.querySelector(".chips-body");
    function open() { sheet.hidden = false; }
    function close() { sheet.hidden = true; }
    button.addEventListener("click", function () { sheet.hidden ? open() : close(); });
    sheet.addEventListener("click", function (event) { if (event.target.closest("[data-close-chips]")) close(); });

    if (window.matchMedia("(max-width: 560px)").matches) {
      Array.prototype.forEach.call(bar.querySelectorAll(".extra-chip"), function (chip) {
        body.appendChild(chip);
      });
    } else {
      button.hidden = true;
    }
  });
})();
