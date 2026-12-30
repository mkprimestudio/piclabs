(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const svgNS = "http://www.w3.org/2000/svg";
  const STORAGE_KEY = "draw-pro-project-v1";
  const CANVAS = { width: 2000, height: 1200 };
  const toolNames = {
    select: "تحديد وتحريك", pen: "قلم حر", line: "خط مستقيم", arrow: "سهم",
    rect: "مستطيل", ellipse: "دائرة / بيضاوي", diamond: "معيّن", text: "نص",
    eraser: "ممحاة", hand: "تحريك اللوحة"
  };
  const shapeTools = new Set(["line", "arrow", "rect", "ellipse", "diamond"]);

  const els = {
    svg: $("#drawingCanvas"), scene: $("#sceneLayer"), selection: $("#selectionLayer"),
    grid: $("#gridLayer"), emptyHint: $("#emptyHint"), workspace: $("#workspace"),
    saveStatus: $("#saveStatus"), saveDot: $("#saveStatusDot"), toolLabel: $("#activeToolLabel"),
    strokeColor: $("#strokeColor"), strokeColorValue: $("#strokeColorValue"), strokeWidth: $("#strokeWidth"),
    fillToggle: $("#fillToggle"), opacityRange: $("#opacityRange"), opacityValue: $("#opacityValue"),
    fontSize: $("#fontSize"), fontFamily: $("#fontFamily"), zoomValue: $("#zoomValue"),
    undo: $("#undoBtn"), redo: $("#redoBtn"), objectCount: $("#objectCount"),
    selectionCard: $("#selectionCard"), selectionTitle: $("#selectionTitle"), selectionSubtitle: $("#selectionSubtitle"),
    selectedProperties: $("#selectedProperties"), toast: $("#toast"), toastMessage: $("#toastMessage"),
    inspector: $("#inspector"), jsonInput: $("#jsonFileInput"),
    zoomBadge: $("#zoomBadge"),
    fillColor: $("#fillColor"), fillSwatch: $("#fillSwatch")
  };

  const state = {
    tool: "select", stroke: "#1f2937", strokeWidth: 2, fill: null, opacity: 1,
    fontSize: 28, fontFamily: "Cairo", zoom: 1, panX: 0, panY: 0, grid: false,
    elements: [], selectedId: null, drawing: null, drag: null, resizing: null, panning: null,
    history: [], historyIndex: -1, toastTimer: null, saveTimer: null, space: false
  };

  function uid() {
    return window.crypto?.randomUUID?.() || `el-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function snapshot() {
    return JSON.stringify(state.elements);
  }

  function commitHistory() {
    const next = snapshot();
    if (state.history[state.historyIndex] === next) return;
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(next);
    if (state.history.length > 60) state.history.shift();
    state.historyIndex = state.history.length - 1;
    updateHistoryButtons();
    scheduleSave();
  }

  function restoreSnapshot(serialized) {
    try {
      const parsed = JSON.parse(serialized);
      if (!Array.isArray(parsed)) return;
      state.elements = parsed;
      state.selectedId = null;
      renderAll();
      updateHistoryButtons();
      scheduleSave();
    } catch (_) { showToast("تعذر استعادة الخطوة"); }
  }

  function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex -= 1;
    restoreSnapshot(state.history[state.historyIndex]);
    showToast("تم التراجع");
  }

  function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex += 1;
    restoreSnapshot(state.history[state.historyIndex]);
    showToast("تمت الإعادة");
  }

  function updateHistoryButtons() {
    els.undo.disabled = state.historyIndex <= 0;
    els.redo.disabled = state.historyIndex >= state.history.length - 1;
  }

  function makeBase(type) {
    return { id: uid(), type, color: state.stroke, strokeWidth: state.strokeWidth, opacity: state.opacity, fill: state.fill };
  }

  function boundsFromPoints(points) {
    const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, width: Math.max(1, Math.max(...xs) - x), height: Math.max(1, Math.max(...ys) - y) };
  }

  function makeElement(tool, start, end) {
    const x = Math.min(start.x, end.x), y = Math.min(start.y, end.y);
    const width = Math.abs(end.x - start.x), height = Math.abs(end.y - start.y);
    const base = makeBase(tool);
    if (tool === "pen") return { ...base, points: [{ x: start.x, y: start.y }] };
    if (tool === "line" || tool === "arrow") return { ...base, x1: start.x, y1: start.y, x2: end.x, y2: end.y };
    return { ...base, x, y, width: Math.max(width, 1), height: Math.max(height, 1) };
  }

  function setAttrs(node, attrs) {
    Object.entries(attrs).forEach(([key, value]) => {
      if (value !== undefined && value !== null) node.setAttribute(key, String(value));
    });
  }

  function styleAttrs(element) {
    // k156: an open path has no inside, so fill never applies to pen, line or arrow
    const openPath = element.type === "pen" || element.type === "line" || element.type === "arrow";
    return { stroke: element.color || "#1f2937", "stroke-width": element.strokeWidth || 2, opacity: element.opacity ?? 1, fill: openPath ? "none" : (element.fill || "none"), "stroke-linecap": "round", "stroke-linejoin": "round" };
  }

  function renderElement(element) {
    let node;
    const common = styleAttrs(element);
    if (element.type === "pen") {
      node = document.createElementNS(svgNS, "path");
      const d = element.points.map((point, index) => `${index ? "L" : "M"}${point.x} ${point.y}`).join(" ");
      setAttrs(node, { d, ...common });
    } else if (element.type === "line" || element.type === "arrow") {
      node = document.createElementNS(svgNS, "line");
      setAttrs(node, { x1: element.x1, y1: element.y1, x2: element.x2, y2: element.y2, ...common });
      if (element.type === "arrow") node.setAttribute("marker-end", "url(#arrowHead)");
    } else if (element.type === "rect") {
      node = document.createElementNS(svgNS, "rect");
      setAttrs(node, { x: element.x, y: element.y, width: element.width, height: element.height, rx: 9, ...common });
    } else if (element.type === "ellipse") {
      node = document.createElementNS(svgNS, "ellipse");
      setAttrs(node, { cx: element.x + element.width / 2, cy: element.y + element.height / 2, rx: Math.max(1, element.width / 2), ry: Math.max(1, element.height / 2), ...common });
    } else if (element.type === "diamond") {
      node = document.createElementNS(svgNS, "polygon");
      const points = `${element.x + element.width / 2},${element.y} ${element.x + element.width},${element.y + element.height / 2} ${element.x + element.width / 2},${element.y + element.height} ${element.x},${element.y + element.height / 2}`;
      setAttrs(node, { points, ...common });
    } else if (element.type === "text") {
      node = document.createElementNS(svgNS, "text");
      setAttrs(node, { x: element.x, y: element.y, fill: element.color || "#1f2937", "font-size": element.fontSize || 28, "font-family": element.fontFamily || "Cairo", "font-weight": "600", "dominant-baseline": "middle", direction: "rtl", "unicode-bidi": "plaintext", opacity: element.opacity ?? 1 });
      node.textContent = element.text || "نص";
    }
    if (!node) return null;
    node.classList.add("drawing-element");
    node.dataset.id = element.id;
    node.setAttribute("vector-effect", "non-scaling-stroke");
    if (element.id === state.selectedId) node.classList.add("is-selected");
    return node;
  }

  function elementBounds(element) {
    if (!element) return null;
    if (element.type === "pen") return boundsFromPoints(element.points);
    if (element.type === "line" || element.type === "arrow") {
      return { x: Math.min(element.x1, element.x2), y: Math.min(element.y1, element.y2), width: Math.max(4, Math.abs(element.x2 - element.x1)), height: Math.max(4, Math.abs(element.y2 - element.y1)) };
    }
    if (element.type === "text") return { x: element.x, y: element.y - (element.fontSize || 28) / 2, width: Math.max(48, (element.text || "نص").length * (element.fontSize || 28) * .55), height: (element.fontSize || 28) * 1.3 };
    return { x: element.x, y: element.y, width: Math.max(4, element.width), height: Math.max(4, element.height) };
  }

  function renderSelection() {
    els.selection.replaceChildren();
    const element = state.elements.find((item) => item.id === state.selectedId);
    if (!element) return;
    const b = elementBounds(element);
    const unit = (CANVAS.width / state.zoom) / Math.max(1, els.svg.clientWidth);
    const pad = 8 * unit;
    const box = document.createElementNS(svgNS, "rect");
    box.classList.add("selection-box");
    setAttrs(box, { x: b.x - pad, y: b.y - pad, width: b.width + pad * 2, height: b.height + pad * 2, rx: 4 });
    els.selection.appendChild(box);
    if (element.type === "pen") return;
    const handles = [
      ["nw", b.x - pad, b.y - pad], ["n", b.x + b.width / 2, b.y - pad], ["ne", b.x + b.width + pad, b.y - pad],
      ["e", b.x + b.width + pad, b.y + b.height / 2],
      ["se", b.x + b.width + pad, b.y + b.height + pad], ["s", b.x + b.width / 2, b.y + b.height + pad],
      ["sw", b.x - pad, b.y + b.height + pad], ["w", b.x - pad, b.y + b.height / 2]
    ];
    handles.forEach(([name, x, y]) => {
      const hit = document.createElementNS(svgNS, "circle");
      hit.classList.add("selection-handle-hit", `handle-${name}`);
      setAttrs(hit, { cx: x, cy: y, r: 24 * unit, fill: "#fffdf8", "fill-opacity": "0", stroke: "none", "pointer-events": "all" });
      hit.dataset.handle = name;
      hit.dataset.id = element.id;
      hit.addEventListener("pointerdown", beginResize);
      els.selection.appendChild(hit);
      const handle = document.createElementNS(svgNS, "circle");
      handle.classList.add("selection-handle", `handle-${name}`);
      setAttrs(handle, { cx: x, cy: y, r: 7.5 * unit, "pointer-events": "none" });
      els.selection.appendChild(handle);
    });
  }

  function renderAll() {
    els.scene.replaceChildren();
    const visibleElements = state.drawing ? [...state.elements, state.drawing] : state.elements;
    visibleElements.forEach((element) => {
      const node = renderElement(element);
      if (node) els.scene.appendChild(node);
    });
    renderSelection();
    applyViewport();
    els.grid.setAttribute("visibility", state.grid ? "visible" : "hidden");
    els.emptyHint.classList.toggle("hidden", state.elements.length > 0 || Boolean(state.drawing));
    els.objectCount.textContent = `${state.elements.length} ${state.elements.length === 1 ? "عنصر" : "عناصر"}`;
    els.selectionCard.classList.toggle("has-selection", Boolean(state.selectedId));
    const selected = state.elements.find((item) => item.id === state.selectedId);
    els.selectionTitle.textContent = selected ? (toolNames[selected.type] || "عنصر") : "لا يوجد تحديد";
    els.selectionSubtitle.textContent = selected ? "اسحب العنصر أو غيّر خصائصه" : "حدد عنصرًا لتعديل خصائصه";
    els.selectedProperties.hidden = !selected;
  }

  function applyViewport() {
    const elementWidth = Math.max(1, els.svg.clientWidth), elementHeight = Math.max(1, els.svg.clientHeight);
    // k158: 100% means "the whole sheet fits the screen"; zoom multiplies that fit scale, so fit is
    // always available and the paper is never cropped at 100% on a phone.
    const fit = Math.min(elementWidth / CANVAS.width, elementHeight / CANVAS.height);
    const scale = Math.max(0.00001, fit * state.zoom);
    const width = elementWidth / scale;
    const height = elementHeight / scale;
    const offsetX = Math.max(0, (width - CANVAS.width) / 2);
    const offsetY = Math.max(0, (height - CANVAS.height) / 2);
    els.svg.setAttribute("viewBox", `${state.panX - offsetX} ${state.panY - offsetY} ${width} ${height}`);
    els.zoomValue.textContent = `${Math.round(state.zoom * 100)}%`;
    if (els.zoomBadge) els.zoomBadge.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function setZoom(next) {
    state.zoom = Math.min(6, Math.max(.5, next));
    applyViewport();
  }

  function fitCanvas() {
    state.zoom = 1;
    state.panX = 0;
    state.panY = 0;
    applyViewport();
    showToast("تمت ملاءمة اللوحة");
  }

  function svgPoint(event) {
    const point = els.svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const mapped = point.matrixTransform(els.svg.getScreenCTM().inverse());
    return { x: mapped.x, y: mapped.y };
  }

  function findElementId(target) {
    const node = target?.closest?.(".drawing-element");
    return node?.dataset?.id || null;
  }

  function updateDraft(point) {
    if (!state.drawing) return;
    const draft = state.drawing;
    if (draft.type === "pen") draft.points.push({ x: point.x, y: point.y });
    else if (draft.type === "line" || draft.type === "arrow") { draft.x2 = point.x; draft.y2 = point.y; }
    else { draft.x = Math.min(state.drawingStart.x, point.x); draft.y = Math.min(state.drawingStart.y, point.y); draft.width = Math.max(1, Math.abs(point.x - state.drawingStart.x)); draft.height = Math.max(1, Math.abs(point.y - state.drawingStart.y)); }
    renderAll();
  }

  function hasMeaningfulSize(element) {
    if (!element) return false;
    if (element.type === "pen") return element.points.length > 2;
    if (element.type === "line" || element.type === "arrow") return Math.hypot(element.x2 - element.x1, element.y2 - element.y1) > 5;
    return element.width > 7 || element.height > 7;
  }

  function startDrawing(point) {
    state.drawingStart = point;
    state.drawing = makeElement(state.tool, point, point);
    renderAll();
  }

  function finishDrawing() {
    const finished = state.drawing;
    state.drawing = null;
    if (!hasMeaningfulSize(finished)) { renderAll(); return; }
    state.elements.push(finished);
    state.selectedId = finished.id;
    commitHistory();
    renderAll();
  }

  function selectElement(id) {
    state.selectedId = id;
    renderAll();
  }

  function moveElement(element, dx, dy) {
    if (element.type === "pen") element.points.forEach((point) => { point.x += dx; point.y += dy; });
    else if (element.type === "line" || element.type === "arrow") { element.x1 += dx; element.y1 += dy; element.x2 += dx; element.y2 += dy; }
    else { element.x += dx; element.y += dy; }
  }

  function capturePointer(event) {
    try { capturePointer(event); } catch (_) {}
  }

  function beginResize(event) {
    event.preventDefault();
    event.stopPropagation();
    const element = state.elements.find((item) => item.id === event.currentTarget.dataset.id);
    if (!element) return;
    state.resizing = { id: element.id, handle: event.currentTarget.dataset.handle, start: elementBounds(element), original: JSON.parse(JSON.stringify(element)), startPoint: svgPoint(event) };
    capturePointer(event);
  }

  function resizeElement(point) {
    const operation = state.resizing;
    const element = state.elements.find((item) => item.id === operation?.id);
    if (!element || !operation) return;
    const b = { ...operation.start };
    const min = 12;
    if (operation.handle.includes("w")) { const right = operation.start.x + operation.start.width; b.x = Math.min(point.x, right - min); b.width = right - b.x; }
    if (operation.handle.includes("e")) { b.width = Math.max(min, point.x - operation.start.x); }
    if (operation.handle.includes("n")) { const bottom = operation.start.y + operation.start.height; b.y = Math.min(point.y, bottom - min); b.height = bottom - b.y; }
    if (operation.handle.includes("s")) { b.height = Math.max(min, point.y - operation.start.y); }
    if (element.type === "text") { element.x = b.x; element.y = b.y + b.height / 2; }
    else if (element.type === "line" || element.type === "arrow") { element.x1 = b.x; element.y1 = b.y; element.x2 = b.x + b.width; element.y2 = b.y + b.height; }
    else Object.assign(element, { x: b.x, y: b.y, width: b.width, height: b.height });
    renderAll();
  }

  function beginPan(event) {
    const point = svgPoint(event);
    state.panning = { startClientX: event.clientX, startClientY: event.clientY, startX: state.panX, startY: state.panY, startPoint: point };
    capturePointer(event);
  }

  function panCanvas(event) {
    const operation = state.panning;
    if (!operation) return;
    const width = CANVAS.width / state.zoom, height = CANVAS.height / state.zoom;
    const dx = (event.clientX - operation.startClientX) * width / Math.max(1, els.svg.clientWidth);
    const dy = (event.clientY - operation.startClientY) * height / Math.max(1, els.svg.clientHeight);
    state.panX = operation.startX - dx;
    state.panY = operation.startY - dy;
    applyViewport();
  }

  function moveLayer(mode) {
    const index = state.elements.findIndex((item) => item.id === state.selectedId);
    if (index < 0) { showToast("حدد عنصرًا أولًا"); return; }
    const rest = state.elements.slice();
    const [item] = rest.splice(index, 1);
    let target = index;
    if (mode === "front") target = rest.length;
    else if (mode === "back") target = 0;
    else if (mode === "forward") target = Math.min(rest.length, index + 1);
    else if (mode === "backward") target = Math.max(0, index - 1);
    rest.splice(target, 0, item);
    state.elements = rest;
    commitHistory(); renderAll();
    showToast(mode === "front" ? "تم إحضار العنصر إلى الأمام" : mode === "back" ? "تم إرسال العنصر إلى الخلف" : mode === "forward" ? "تم تقديم العنصر" : "تم تأخير العنصر");
  }

  function deleteSelected() {
    if (!state.selectedId) return;
    const before = state.elements.length;
    state.elements = state.elements.filter((item) => item.id !== state.selectedId);
    state.selectedId = null;
    if (state.elements.length !== before) { commitHistory(); renderAll(); showToast("تم حذف العنصر"); }
  }

  function duplicateSelected() {
    const source = state.elements.find((item) => item.id === state.selectedId);
    if (!source) { showToast("حدد عنصرًا أولًا"); return; }
    const copy = JSON.parse(JSON.stringify(source));
    copy.id = uid();
    const offset = 24;
    if (copy.type === "pen") copy.points = copy.points.map((point) => ({ x: point.x + offset, y: point.y + offset }));
    else if (copy.type === "line" || copy.type === "arrow") { copy.x1 += offset; copy.y1 += offset; copy.x2 += offset; copy.y2 += offset; }
    else { copy.x += offset; copy.y += offset; }
    state.elements.push(copy); state.selectedId = copy.id; commitHistory(); renderAll(); showToast("تم تكرار العنصر");
  }

  let clipboard = null;

  function shiftElement(element, dx, dy) {
    if (element.type === "pen") element.points = element.points.map((point) => ({ x: point.x + dx, y: point.y + dy }));
    else if (element.type === "line" || element.type === "arrow") { element.x1 += dx; element.y1 += dy; element.x2 += dx; element.y2 += dy; }
    else { element.x += dx; element.y += dy; }
  }

  function copySelected() {
    const selected = state.elements.find((item) => item.id === state.selectedId);
    if (!selected) { showToast("حدد عنصرًا أولًا"); return; }
    clipboard = JSON.parse(JSON.stringify(selected));
    showToast("تم النسخ");
  }

  function cutSelected() {
    const selected = state.elements.find((item) => item.id === state.selectedId);
    if (!selected) { showToast("حدد عنصرًا أولًا"); return; }
    clipboard = JSON.parse(JSON.stringify(selected));
    state.elements = state.elements.filter((item) => item.id !== selected.id);
    state.selectedId = null;
    commitHistory(); renderAll(); showToast("تم القص");
  }

  function pasteClipboard() {
    if (!clipboard) { showToast("لا يوجد شيء منسوخ"); return; }
    const copy = JSON.parse(JSON.stringify(clipboard));
    copy.id = uid();
    shiftElement(copy, 30, 30);
    state.elements.push(copy);
    state.selectedId = copy.id;
    commitHistory(); renderAll(); showToast("تم اللصق");
  }

  function handleAt(point) {
    const element = state.elements.find((item) => item.id === state.selectedId);
    if (!element || element.type === "pen") return null;
    const unit = (CANVAS.width / state.zoom) / Math.max(1, els.svg.clientWidth);
    const b = elementBounds(element);
    const pad = 8 * unit;
    const positions = {
      nw: { x: b.x - pad, y: b.y - pad }, n: { x: b.x + b.width / 2, y: b.y - pad }, ne: { x: b.x + b.width + pad, y: b.y - pad },
      e: { x: b.x + b.width + pad, y: b.y + b.height / 2 }, se: { x: b.x + b.width + pad, y: b.y + b.height + pad },
      s: { x: b.x + b.width / 2, y: b.y + b.height + pad }, sw: { x: b.x - pad, y: b.y + b.height + pad }, w: { x: b.x - pad, y: b.y + b.height / 2 }
    };
    const tolerance = 26 * unit;
    let best = null; let bestDistance = tolerance;
    Object.entries(positions).forEach(([name, position]) => {
      const distance = Math.hypot(position.x - point.x, position.y - point.y);
      if (distance <= bestDistance) { bestDistance = distance; best = name; }
    });
    return best;
  }

  function startResizeAt(handle) {
    const element = state.elements.find((item) => item.id === state.selectedId);
    if (!element) return;
    state.resizing = { id: element.id, handle, start: elementBounds(element), original: JSON.parse(JSON.stringify(element)), startPoint: null };
  }

  const pointers = new Map();
  let pinch = null;

  function beginPinch() {
    // a second finger always means "gesture", never "draw": drop whatever the first finger started
    if (state.drawing) { state.drawing = null; state.drawingStart = null; }
    if (state.resizing) state.resizing = null;
    if (state.drag) state.drag = null;
    if (state.panning) state.panning = null;
    const pts = [...pointers.values()];
    const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    pinch = {
      distance: Math.max(4, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)),
      zoom: state.zoom,
      anchor: svgPoint({ clientX: mid.x, clientY: mid.y })
    };
    renderAll();
  }

  function movePinch() {
    if (!pinch || pointers.size < 2) return;
    const pts = [...pointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    const factor = dist / pinch.distance;
    state.zoom = Math.min(6, Math.max(.5, pinch.zoom * factor));
    const rect = els.svg.getBoundingClientRect();
    const fit = Math.min(rect.width / CANVAS.width, rect.height / CANVAS.height);
    const scale = Math.max(0.00001, fit * state.zoom);
    const width = rect.width / scale, height = rect.height / scale;
    const offsetX = Math.max(0, (width - CANVAS.width) / 2);
    const offsetY = Math.max(0, (height - CANVAS.height) / 2);
    // keep the canvas point that started under the fingers under the moving midpoint
    state.panX = pinch.anchor.x - (mid.x - rect.left) * (width / rect.width) + offsetX;
    state.panY = pinch.anchor.y - (mid.y - rect.top) * (height / rect.height) + offsetY;
    applyViewport();
  }

  function beginPointer(event) {
    if (event.button !== undefined && event.button !== 0) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 2) { beginPinch(); return; }
    if (pointers.size > 2) return;
    const point = svgPoint(event);
    const id = findElementId(event.target);
    const temporaryHand = state.space;
    if (state.tool === "select" && !temporaryHand) {
      const grab = handleAt(point);
      if (grab) { startResizeAt(grab); return; }
    }
    if (temporaryHand || state.tool === "hand") { beginPan(event); return; }
    if (state.tool === "select") {
      if (id) {
        selectElement(id);
        state.drag = { id, startPoint: point, moved: false, original: snapshot() };
        capturePointer(event);
      } else { state.selectedId = null; renderAll(); }
      return;
    }
    if (state.tool === "eraser") { if (id) { state.selectedId = id; deleteSelected(); } return; }
    if (state.tool === "text") {
      const text = window.prompt("اكتب النص على اللوحة:", "فكرة جديدة");
      if (!text?.trim()) return;
      const element = { ...makeBase("text"), x: point.x, y: point.y, text: text.trim(), fontSize: state.fontSize, fontFamily: state.fontFamily };
      state.elements.push(element); state.selectedId = element.id; commitHistory(); renderAll(); return;
    }
    if (shapeTools.has(state.tool) || state.tool === "pen") { capturePointer(event); startDrawing(point); }
  }

  function movePointer(event) {
    if (pointers.has(event.pointerId)) pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pinch) { movePinch(); return; }
    if (state.resizing) { resizeElement(svgPoint(event)); return; }
    if (state.panning) { panCanvas(event); return; }
    if (state.drag) {
      const point = svgPoint(event); const dx = point.x - state.drag.startPoint.x; const dy = point.y - state.drag.startPoint.y;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) state.drag.moved = true;
      const element = state.elements.find((item) => item.id === state.drag.id);
      if (element) { const original = JSON.parse(state.drag.original).find((item) => item.id === state.drag.id); state.elements = JSON.parse(state.drag.original); const current = state.elements.find((item) => item.id === state.drag.id); moveElement(current, dx, dy); renderAll(); }
      return;
    }
    if (state.drawing) updateDraft(svgPoint(event));
  }

  function endPointer(event) {
    if (event && event.pointerId !== undefined) pointers.delete(event.pointerId);
    if (pinch) { if (pointers.size < 2) pinch = null; return; }
    if (state.resizing) { state.resizing = null; commitHistory(); renderAll(); return; }
    if (state.panning) { state.panning = null; return; }
    if (state.drag) { if (state.drag.moved) { commitHistory(); showToast("تم تحريك العنصر"); } state.drag = null; renderAll(); return; }
    if (state.drawing) finishDrawing();
  }

  function syncFillVisibility() {
    // k159: fill does not apply to open paths, so the chip disappears instead of looking disabled
    const selected = state.elements.find((item) => item.id === state.selectedId);
    const openTool = ["pen", "line", "arrow"].includes(state.tool);
    const openSelected = selected && ["pen", "line", "arrow"].includes(selected.type);
    const chip = els.fillToggle?.closest(".fill-chip");
    if (chip) chip.hidden = Boolean(openTool || openSelected);
  }

  function updateCursor() {
    els.svg.classList.toggle("select-cursor", state.tool === "select");
    els.svg.classList.toggle("hand-cursor", state.tool === "hand" || state.space);
  }

  function setTool(tool) {
    state.tool = tool;
    els.toolLabel.textContent = toolNames[tool] || tool;
    $$("[data-tool]").forEach((button) => button.classList.toggle("active", button.dataset.tool === tool));
    updateCursor();
    const textVisible = tool === "text" || state.elements.find((item) => item.id === state.selectedId)?.type === "text";
    $$(".text-control").forEach((item) => item.classList.toggle("visible", textVisible));
    syncFillVisibility();
  }

  function updateSelectedProperties() {
    const selected = state.elements.find((item) => item.id === state.selectedId);
    if (!selected) return;
    selected.color = state.stroke;
    selected.strokeWidth = state.strokeWidth;
    selected.opacity = state.opacity;
    if (selected.type !== "text") selected.fill = state.fill;
    if (selected.type === "text") { selected.fontSize = state.fontSize; selected.fontFamily = state.fontFamily; }
    commitHistory(); renderAll();
  }

  function syncControls() {
    els.strokeColor.value = state.stroke;
    els.strokeColorValue.textContent = state.stroke.toUpperCase();
    els.strokeWidth.value = String(state.strokeWidth);
    els.opacityRange.value = String(Math.round(state.opacity * 100));
    els.opacityValue.textContent = `${Math.round(state.opacity * 100)}%`;
    els.fontSize.value = String(state.fontSize);
    els.fontFamily.value = state.fontFamily;
    els.fillToggle.setAttribute("aria-checked", String(Boolean(state.fill)));
    if (els.fillColor && state.fill) els.fillColor.value = state.fill;
    if (els.fillSwatch) {
      els.fillSwatch.style.background = state.fill || "transparent";
      els.fillSwatch.classList.toggle("is-empty", !state.fill);
    }
    syncFillVisibility();
  }

  function scheduleSave() {
    clearTimeout(state.saveTimer);
    els.saveStatus.textContent = "يحفظ...";
    els.saveDot.classList.add("saving");
    state.saveTimer = setTimeout(() => {
      const payload = { version: 1, canvas: CANVAS, elements: state.elements, settings: { stroke: state.stroke, strokeWidth: state.strokeWidth, opacity: state.opacity, fill: state.fill, fontSize: state.fontSize, fontFamily: state.fontFamily, grid: state.grid } };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(payload)); els.saveStatus.textContent = "محفوظ على جهازك"; els.saveDot.classList.remove("saving"); }
      catch (_) { els.saveStatus.textContent = "جلسة مؤقتة"; els.saveDot.classList.remove("saving"); }
    }, 420);
  }

  function loadLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!saved || !Array.isArray(saved.elements)) return;
      state.elements = saved.elements;
      Object.assign(state, saved.settings || {});
      state.selectedId = null;
      showToast("تم استعادة آخر رسم");
    } catch (_) { localStorage.removeItem(STORAGE_KEY); }
  }

  function showToast(message) {
    els.toastMessage.textContent = message;
    els.toast.classList.add("visible");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => els.toast.classList.remove("visible"), 2400);
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportPayload() {
    return { version: 1, app: "Draw Pro", canvas: CANVAS, exportedAt: new Date().toISOString(), elements: state.elements, settings: { stroke: state.stroke, strokeWidth: state.strokeWidth, opacity: state.opacity, fill: state.fill, fontSize: state.fontSize, fontFamily: state.fontFamily, grid: state.grid } };
  }

  function saveJson() {
    download(new Blob([JSON.stringify(exportPayload(), null, 2)], { type: "application/json" }), `draw-pro-${dateStamp()}.json`);
    showToast("تم حفظ المشروع كملف JSON");
  }

  function dateStamp() { return new Date().toISOString().slice(0, 10); }

  function getExportSvg() {
    const clone = els.svg.cloneNode(true);
    clone.querySelector("#selectionLayer")?.remove();
    clone.querySelector("#gridLayer")?.remove();
    clone.setAttribute("xmlns", svgNS);
    clone.setAttribute("width", String(CANVAS.width)); clone.setAttribute("height", String(CANVAS.height)); clone.setAttribute("viewBox", `0 0 ${CANVAS.width} ${CANVAS.height}`); clone.setAttribute("preserveAspectRatio", "xMidYMid meet");
    return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`;
  }

  function exportSvg() {
    download(new Blob([getExportSvg()], { type: "image/svg+xml;charset=utf-8" }), `draw-pro-${dateStamp()}.svg`);
    showToast("تم تصدير اللوحة بصيغة SVG");
  }

  function exportPng() {
    const svgBlob = new Blob([getExportSvg()], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob); const image = new Image();
    image.onload = () => { const canvas = document.createElement("canvas"); canvas.width = CANVAS.width; canvas.height = CANVAS.height; const context = canvas.getContext("2d"); context.fillStyle = "#fffdf8"; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(image, 0, 0); canvas.toBlob((blob) => { if (blob) download(blob, `draw-pro-${dateStamp()}.png`); showToast("تم تصدير اللوحة بصيغة PNG"); URL.revokeObjectURL(url); }); };
    image.onerror = () => { URL.revokeObjectURL(url); showToast("تعذر تصدير PNG"); }; image.src = url;
  }

  function openJsonFile(event) {
    const file = event.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const payload = JSON.parse(reader.result);
        if (!Array.isArray(payload.elements)) throw new Error("invalid");
        state.elements = payload.elements; state.selectedId = null;
        if (payload.settings) Object.assign(state, payload.settings);
        state.history = [snapshot()]; state.historyIndex = 0; syncControls(); renderAll(); scheduleSave(); showToast("تم فتح المشروع بنجاح");
      } catch (_) { showToast("ملف المشروع غير صالح"); }
      event.target.value = "";
    };
    reader.readAsText(file);
  }

  function clearDrawing() {
    if (!state.elements.length) return;
    state.elements = []; state.selectedId = null; commitHistory(); renderAll(); showToast("بدأ رسم جديد");
  }

  function openModal(id) { const modal = document.getElementById(id); if (modal) modal.hidden = false; }
  function closeModal(id) { const modal = document.getElementById(id); if (modal) modal.hidden = true; }

  function bindEvents() {
    $$("[data-tool]").forEach((button) => button.addEventListener("click", () => setTool(button.dataset.tool)));
    els.svg.addEventListener("pointerdown", beginPointer);
    els.svg.addEventListener("pointermove", movePointer);
    els.svg.addEventListener("pointerup", endPointer);
    els.svg.addEventListener("pointercancel", endPointer);
    els.svg.addEventListener("wheel", (event) => { event.preventDefault(); setZoom(state.zoom * (event.deltaY < 0 ? 1.1 : .9)); }, { passive: false });
    els.strokeColor.addEventListener("input", (event) => { state.stroke = event.target.value; els.strokeColorValue.textContent = state.stroke.toUpperCase(); });
    els.strokeColor.addEventListener("change", updateSelectedProperties);
    els.strokeWidth.addEventListener("change", (event) => { state.strokeWidth = Number(event.target.value); updateSelectedProperties(); });
    els.opacityRange.addEventListener("input", (event) => { state.opacity = Number(event.target.value) / 100; els.opacityValue.textContent = `${event.target.value}%`; });
    els.opacityRange.addEventListener("change", updateSelectedProperties);
    els.fillToggle.addEventListener("click", () => { state.fill = state.fill ? null : (els.fillColor?.value || "#f7e2d8"); syncControls(); updateSelectedProperties(); });
    $("#copyBtn")?.addEventListener("click", copySelected); $("#cutBtn")?.addEventListener("click", cutSelected); $("#pasteBtn")?.addEventListener("click", pasteClipboard);
    $("#copySelectedBtn")?.addEventListener("click", copySelected); $("#cutSelectedBtn")?.addEventListener("click", cutSelected); $("#pasteSelectedBtn")?.addEventListener("click", pasteClipboard);
    els.fillColor?.addEventListener("input", (event) => { state.fill = event.target.value; syncControls(); updateSelectedProperties(); });
    els.fontSize.addEventListener("change", (event) => { state.fontSize = Number(event.target.value); updateSelectedProperties(); });
    els.fontFamily.addEventListener("change", (event) => { state.fontFamily = event.target.value; updateSelectedProperties(); });
    els.undo.addEventListener("click", undo); els.redo.addEventListener("click", redo);
    $("#zoomInBtn").addEventListener("click", () => setZoom(state.zoom * 1.25)); $("#zoomOutBtn").addEventListener("click", () => setZoom(state.zoom / 1.25)); $("#fitBtn").addEventListener("click", fitCanvas); $("#fitZoomBtn")?.addEventListener("click", fitCanvas); $("#zoomBadge")?.addEventListener("click", fitCanvas);
    $("#gridBtn").addEventListener("click", () => { state.grid = !state.grid; els.grid.setAttribute("visibility", state.grid ? "visible" : "hidden"); showToast(state.grid ? "تم إظهار الشبكة" : "تم إخفاء الشبكة"); scheduleSave(); });
    $("#deleteSelectedBtn").addEventListener("click", deleteSelected);
    $("#duplicateBtn")?.addEventListener("click", duplicateSelected);
    $("#layerFrontBtn")?.addEventListener("click", () => moveLayer("front"));
    $("#layerForwardBtn")?.addEventListener("click", () => moveLayer("forward"));
    $("#layerBackwardBtn")?.addEventListener("click", () => moveLayer("backward"));
    $("#layerBackBtn")?.addEventListener("click", () => moveLayer("back"));
    $("#saveJsonBtn").addEventListener("click", saveJson); $("#openJsonBtn").addEventListener("click", () => els.jsonInput.click()); els.jsonInput.addEventListener("change", openJsonFile);
    $("#exportSvgBtn").addEventListener("click", exportSvg); $("#exportPngBtn").addEventListener("click", exportPng);
    $("#newBtn").addEventListener("click", () => state.elements.length ? openModal("confirmModal") : clearDrawing()); $("#cancelNewBtn").addEventListener("click", () => closeModal("confirmModal")); $("#confirmNewBtn").addEventListener("click", () => { closeModal("confirmModal"); clearDrawing(); });
    $("#helpBtn").addEventListener("click", () => openModal("shortcutsModal")); $$("[data-close-modal]").forEach((button) => button.addEventListener("click", () => closeModal(button.dataset.closeModal)));
    $("#toggleInspectorBtn")?.addEventListener("click", () => els.inspector.classList.toggle("open")); $("#closeInspectorBtn")?.addEventListener("click", () => els.inspector.classList.remove("open"));
    document.addEventListener("keydown", (event) => {
      const target = event.target; const editing = target.matches?.("input, textarea, select");
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") { event.preventDefault(); event.shiftKey ? redo() : undo(); return; }
      if (editing) return;
      if (event.key === "Delete" || event.key === "Backspace") { event.preventDefault(); deleteSelected(); return; }
      if (event.code === "Space") { event.preventDefault(); state.space = true; updateCursor(); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") { event.preventDefault(); duplicateSelected(); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "c") { event.preventDefault(); copySelected(); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "x") { event.preventDefault(); cutSelected(); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "v") { event.preventDefault(); pasteClipboard(); return; }
      const keyTools = { v: "select", p: "pen", l: "line", a: "arrow", r: "rect", o: "ellipse", d: "diamond", t: "text", e: "eraser", h: "hand" };
      const tool = keyTools[event.key.toLowerCase()]; if (tool) setTool(tool);
      if (event.key === "Escape") { state.selectedId = null; renderAll(); closeModal("confirmModal"); closeModal("shortcutsModal"); }
    });
    document.addEventListener("keyup", (event) => { if (event.code === "Space") { state.space = false; updateCursor(); } });
    document.addEventListener("click", (event) => { if (event.target.classList.contains("modal-backdrop")) event.target.hidden = true; });
  }

  /* k224: on a phone the sheet fills the screen when the editor opens (cover, centred),
     so the canvas is not a small card floating on a desk. Fit still shows the whole sheet. */
  function phoneCoverView() {
    if (!window.matchMedia || !window.matchMedia("(max-width: 760px)").matches) return;
    if (state.zoom !== 1 || state.panX || state.panY) return;
    const elW = Math.max(1, els.svg.clientWidth), elH = Math.max(1, els.svg.clientHeight);
    const fit = Math.min(elW / CANVAS.width, elH / CANVAS.height);
    const cover = Math.max(elW / CANVAS.width, elH / CANVAS.height);
    if (!(fit > 0)) return;
    state.zoom = Math.min(6, Math.max(1, cover / fit));
    const scale = fit * state.zoom;
    state.panX = (CANVAS.width - elW / scale) / 2;
    state.panY = (CANVAS.height - elH / scale) / 2;
  }

  function init() {
    loadLocal();
    state.history = [snapshot()]; state.historyIndex = 0;
    phoneCoverView();
    syncControls(); bindEvents(); setTool(state.tool); renderAll(); updateHistoryButtons();
    if (state.elements.length) els.saveStatus.textContent = "تمت استعادة الرسم";
  }

  init();
})();
