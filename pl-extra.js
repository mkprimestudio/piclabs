/* piclabs tools - recently used, favourites and per-tool feedback.
   Everything is kept in this browser: no account, no server, and nothing is sent
   anywhere until the person presses send in their own mail app. */
(() => {
"use strict";
if (window.__PLX) return; window.__PLX = 1;

const AR = () => { try { return document.documentElement.lang === "ar"; } catch (e) { return false; } };
const L = (en, ar) => (AR() ? ar : en);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const KR = "pl_recent", KF = "pl_favs", MAXR = 12;
const read = k => { try { const v = JSON.parse(localStorage.getItem(k) || "[]"); return Array.isArray(v) ? v.filter(x => typeof x === "string") : []; } catch (e) { return []; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
/* tools.js may land after this file: read the tool list when it is needed, not at load */
const TOOLS = () => (window.TOOLS || []);
const find = s => { const l = TOOLS(); for (let i = 0; i < l.length; i++) if (l[i].s === s) return l[i]; return null; };
const page = () => { try { return (document.body && document.body.dataset && document.body.dataset.page) || ""; } catch (e) { return ""; } };
const BUILD = () => { try { return (window.PLSET && window.PLSET.build) || ""; } catch (e) { return ""; } };

/* app.js defines these in the page scope; use them when the page has them */
const A = {};
try {
  if (typeof href === "function") {
    A.href = href; A.tn = tn; A.pbadge = pbadge; A.icon = icon; A.catOf = catOf; A.catName = catName;
  }
} catch (e) {}
const COL = { PDF: "#df2026", Office: "#1a4fa0", Images: "#2b4eff", Media: "#8e4ec6", Data: "#0e8073", Design: "#e0004f", Files: "#c14d07", Security: "#268055", Privacy: "#0a6474", Text: "#0074cc", Business: "#a66100", Social: "#cc2c91", Utilities: "#5c6b7a", Conversion: "#0f7d74", Developer: "#3e63dd", Prompts: "#6d28d9" };
const nm = t => { try { if (A.tn) return A.tn(t); } catch (e) {} return (window.PL_AR && PL_AR[t.n]) || t.n; };
const lk = t => { try { if (A.href) return A.href(t); } catch (e) {} return (AR() ? "/ar/tools/" : "/tools/") + t.s + "/"; };
const badge = t => { try { return A.pbadge ? A.pbadge(t) : ""; } catch (e) { return ""; } };
const ic = t => { try { return A.icon ? A.icon(t.c) : ""; } catch (e) { return ""; } };
const ccol = t => { try { const c = A.catOf && A.catOf(t.c); if (c && c.color) return c.color; } catch (e) {} return COL[t.c] || "#2b4eff"; };
const cname = t => {
  try {
    const c = A.catOf && A.catOf(t.c);
    if (c) return A.catName ? A.catName(c) : c.label;
  } catch (e) {}
  return t.c || "";
};

function addCss(done) {
  const old = document.querySelector("link[data-plx]");
  if (old) return done();
  const l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = "/pl-extra.css" + (BUILD() ? "?v=" + encodeURIComponent(BUILD()) : "");
  l.setAttribute("data-plx", "1");
  l.addEventListener("load", done);
  l.addEventListener("error", done);
  document.head.appendChild(l);
}

/* ---------- home: recently used + favourites ---------- */
const row = (t, i, removable) => `<li><a href="${lk(t)}"><span class="num">${removable ? "&#9733;" : String(i + 1).padStart(2, "0")}</span><span class="mic" style="--cat:${ccol(t)}">${ic(t)}</span><span class="mname">${esc(nm(t))}<small>${esc(cname(t))}</small></span>${badge(t)}</a>${removable ? `<button type="button" class="pl-x" data-slug="${esc(t.s)}" aria-label="${esc(L("Remove from favourites", "شيلها من المفضلة"))}" title="${esc(L("Remove from favourites", "شيلها من المفضلة"))}">&#10005;</button>` : ""}</li>`;
const sec = (id, title, lead, list, removable) => `<section class="block pl-sec" id="${id}" data-noi18n><div class="wrap"><h2>${esc(title)}${removable ? "" : `<button type="button" class="pl-clear" id="pl-clear-rec">${esc(L("Clear", "امسح"))}</button>`}</h2><p class="lead">${esc(lead)}</p><ol class="mulist pl-list">${list.map((t, i) => row(t, i, removable)).join("")}</ol></div></section>`;

function homeSections() {
  const used = document.getElementById("used");
  if (!used || !used.parentNode) return false;
  document.querySelectorAll("#pl-rec-sec,#pl-fav-sec").forEach(n => n.remove());
  const rec = read(KR).map(find).filter(Boolean).slice(0, 8);
  const fav = read(KF).map(find).filter(Boolean);
  let html = "";
  if (rec.length) html += sec("pl-rec-sec", L("Recently used", "اللي استخدمته قريب"), L("Tools you opened on this device. Saved in this browser only.", "أدوات فتحتها على الجهاز ده. محفوظة في المتصفح بس."), rec, false);
  if (fav.length) html += sec("pl-fav-sec", L("Favourites", "المفضلة"), L("Tools you starred. Saved in this browser only.", "أدوات عملتها نجمة. محفوظة في المتصفح بس."), fav, true);
  if (!html) return false;
  used.insertAdjacentHTML("afterend", html);
  const cl = document.getElementById("pl-clear-rec");
  if (cl) cl.addEventListener("click", () => { write(KR, []); homeSections(); });
  document.querySelectorAll("#pl-fav-sec .pl-x").forEach(b => b.addEventListener("click", () => {
    write(KF, read(KF).filter(s => s !== b.dataset.slug));
    homeSections();
  }));
  return true;
}

/* ---------- tool pages: record the visit, star, feedback ---------- */
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/></svg>';

function star(t) {
  const head = document.querySelector(".pagehead");
  if (!head || head.querySelector(".pl-star")) return;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "pl-star";
  b.setAttribute("data-noi18n", "");
  const paint = on => {
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.innerHTML = STAR + `<span>${esc(on ? L("In favourites", "في المفضلة") : L("Add to favourites", "أضف للمفضلة"))}</span>`;
    b.title = on ? L("Saved in this browser", "محفوظة في المتصفح") : L("Saved in this browser", "محفوظة في المتصفح");
  };
  paint(read(KF).indexOf(t.s) >= 0);
  b.addEventListener("click", () => {
    const cur = read(KF), on = cur.indexOf(t.s) < 0;
    write(KF, on ? [t.s].concat(cur.filter(s => s !== t.s)) : cur.filter(s => s !== t.s));
    paint(on);
  });
  let row = head.querySelector(".prow");
  if (!row) { row = document.createElement("div"); row.className = "prow"; head.appendChild(row); }
  row.appendChild(b);
}

function feedback(t) {
  const stage = document.getElementById("stage");
  if (!stage || document.getElementById("pl-fb")) return;
  const box = document.createElement("div");
  box.className = "pl-fb";
  box.setAttribute("data-noi18n", "");
  box.id = "pl-fb";
  box.innerHTML = `<div class="pl-fb-in"><span>${esc(L("Did this tool do the job?", "الأداة عملت اللي إنت عايزه؟"))}</span><button type="button" class="pl-fb-b" id="pl-fb-open">${esc(L("Send feedback", "ابعت ملاحظة"))}</button></div>`;
  stage.insertAdjacentElement("afterend", box);
  box.querySelector("#pl-fb-open").addEventListener("click", () => openDlg(t));
}

function openDlg(t) {
  let d = document.getElementById("pl-dlg");
  if (!d) { d = document.createElement("dialog"); d.id = "pl-dlg"; d.className = "pl-dlg";
    d.setAttribute("data-noi18n", ""); document.body.appendChild(d); }
  d.innerHTML = `<div class="pl-dlg-in">
  <h2>${esc(L("Feedback on " + nm(t), "ملاحظة على " + nm(t)))}</h2>
  <p>${esc(L("Say what went wrong, or what you expected to happen.", "قول إيه اللي مظبطش، أو كنت متوقع إيه."))}</p>
  <textarea id="pl-fb-text" maxlength="1200" placeholder="${esc(L("e.g. the download button did nothing on my phone", "مثلًا: زرار التحميل مش بيعمل حاجة على الموبايل"))}"></textarea>
  <div class="pl-dlg-actions">
    <button type="button" class="pl-btn ghost" id="pl-fb-cancel">${esc(L("Cancel", "إلغاء"))}</button>
    <button type="button" class="pl-btn ghost" id="pl-fb-copy">${esc(L("Copy", "انسخ"))}</button>
    <button type="button" class="pl-btn primary" id="pl-fb-send">${esc(L("Open email", "افتح الإيميل"))}</button>
  </div>
  <p class="pl-note">${esc(L("This opens your own mail app with the note ready to send. Nothing is sent until you press send, and nothing is stored on a server.", "هيفتح تطبيق الإيميل عندك والملاحظة جاهزة. مفيش حاجة بتتبعت غير لما تضغط إرسال، ومفيش حاجة بتتخزن على سيرفر."))}</p>
  </div>`;
  const ta = d.querySelector("#pl-fb-text");
  const text = () => ta.value.trim() + "\n\n---\n" + L("Tool", "الأداة") + ": " + nm(t) + " (" + t.s + ")\n" + L("Page", "الصفحة") + ": " + location.href + "\n" + L("Language", "اللغة") + ": " + (AR() ? "ar" : "en");
  d.querySelector("#pl-fb-cancel").addEventListener("click", () => d.close());
  const cp = d.querySelector("#pl-fb-copy");
  cp.addEventListener("click", () => {
    const txt = text();
    const ok = () => { cp.textContent = L("Copied", "اتنسخت"); setTimeout(() => { cp.textContent = L("Copy", "انسخ"); }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => {});
    else { ta.select(); try { document.execCommand("copy"); ok(); } catch (e) {} }
  });
  d.querySelector("#pl-fb-send").addEventListener("click", () => {
    location.href = "mailto:hello@piclabs.app?subject=" + encodeURIComponent("[Piclabs] " + L("Feedback", "ملاحظة") + ": " + nm(t) + " (" + t.s + ")") + "&body=" + encodeURIComponent(text());
    d.close();
  });
  if (!d.open) d.showModal();
  try { ta.focus(); } catch (e) {}
}

function toolExtras() {
  const slug = ((document.querySelector('meta[name="pl-tool"]') || {}).content) || new URLSearchParams(location.search).get("t") || "";
  const t = find(slug);
  if (!t) return;
  const r = read(KR).filter(s => s !== slug);
  r.unshift(slug);
  write(KR, r.slice(0, MAXR));
  star(t);
  feedback(t);
}

/* app.js renders the page after this file is queued, so wait for its output */
const ready = () => {
  const p = page();
  if (p === "home") return !!(TOOLS().length && document.getElementById("mostused") && document.getElementById("mostused").children.length);
  if (p === "tool") return !!(TOOLS().length && (document.querySelector(".prow") || (document.getElementById("related") && document.getElementById("related").children.length)));
  return true;
};
const go = () => {
  const p = page();
  if (p === "home") { if (homeSections()) addCss(() => {}); }
  else if (p === "tool") { addCss(() => { toolExtras(); }); }
};
let n = 0;
const w = setInterval(() => {
  if (ready() || ++n > 60) { clearInterval(w); go(); }
}, 80);
})();
