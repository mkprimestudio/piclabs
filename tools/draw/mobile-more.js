/* Draw Pro: mobile "More tools" sheet */
(function () {
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else fn(); }
  ready(function () {
    var btn = document.getElementById("moreToolsBtn");
    var sheet = document.getElementById("moreToolsSheet");
    if (!btn || !sheet) return;
    function open() { sheet.hidden = false; btn.classList.add("active"); }
    function close() { sheet.hidden = true; btn.classList.remove("active"); }
    btn.addEventListener("click", function () { sheet.hidden ? open() : close(); });
    sheet.addEventListener("click", function (event) {
      var closer = event.target.closest("[data-close-sheet]");
      if (closer) { close(); return; }
      var layer = event.target.closest("[data-layer-action]");
      if (layer) {
        var ids = { front: "layerFrontBtn", forward: "layerForwardBtn", backward: "layerBackwardBtn", back: "layerBackBtn" };
        var button = document.getElementById(ids[layer.dataset.layerAction]);
        if (button) button.click();
        return;
      }
      var action = event.target.closest("[data-sheet-action]");
      if (action) {
        var target = document.getElementById(action.dataset.sheetAction);
        if (target) target.click();
        close();
        return;
      }
      var tool = event.target.closest("[data-tool]");
      if (tool) close();
    });
  });
})();
