/* piclabs tools - batch 45: text-level PDF comparison.
   pdf.js 3.11.174 (Apache-2.0) for text extraction and jsdiff 5.2.0 (BSD-3-Clause) for the word diff,
   both served from this site under /vendor. Nothing is fetched from a third party at runtime. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const field=(label,inner)=>`<label style="display:grid;gap:6px;font-size:.9rem;color:var(--mute)">${label}${inner}</label>`;
const dl=(name,blob)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const loadOnce=(src)=>new Promise((res,rej)=>{
  const done=document.querySelector('script[data-pl="'+src+'"]');
  if(done){if(done.dataset.ok==="1")return res();done.addEventListener("load",()=>res());done.addEventListener("error",()=>rej(new Error(src)));return}
  const s=document.createElement("script");
  s.src=src;s.dataset.pl=src;
  s.onload=()=>{s.dataset.ok="1";res()};
  s.onerror=()=>rej(new Error(T("مش قادر أحمّل "+src,"Could not load "+src)));
  document.head.append(s);
});

I["pdf-text-diff"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  let busy=false,pages=[];
  const noteHtml=T("بيستخرج النص من الملفين ويقارنه كلمة بكلمة: المضاف بالأخضر، والمحذوف بالأحمر ومشطوط، والباقي زي ما هو. ده مقارنة نص، مش مقارنة شكل — لو عايز تشوف الفرق في التنسيق أو الصور استخدم أداة المقارنة البصرية ","This pulls the text out of both files and compares it word by word: added text in green, removed text in red and struck through, everything else as it is. This is a text comparison, not a visual one. If you need the layout or the images compared, use the visual compare tool ")+'<a href="/tools/pdf-compare/" style="color:var(--brand, #2b4eff)">'+T("مقارنة PDF البصرية","Compare PDFs")+'</a>'+T(". الملفين بيتقروا على جهازك ومفيش أي رفع."," . Both files are read on your device and nothing is uploaded.");
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">
      ${field(T("الملف القديم","The old PDF"),`<input id="pd-a" type="file" accept=".pdf,application/pdf">`)}
      ${field(T("الملف الجديد","The new PDF"),`<input id="pd-b" type="file" accept=".pdf,application/pdf">`)}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button type="button" id="pd-go">${T("قارن","Compare")}</button>
      <button type="button" id="pd-report" disabled>${T("نزّل التقرير","Download the report")}</button>
      <label style="display:flex;gap:6px;align-items:center;font-size:.85rem;color:var(--mute)"><input type="checkbox" id="pd-only" style="width:auto">${T("الصفحات اللي فيها فروق بس","Only pages with changes")}</label>
    </div>
    <div id="pd-msg" style="display:grid;gap:6px"></div>
  `)}
  <div id="pd-sum" style="display:grid;gap:2px"></div>
  <div id="pd-out" style="display:grid;gap:14px"></div>
  ${note(noteHtml)}
  </div>`;
  const msg=(t,kind)=>{g("pd-msg").innerHTML=t?`<p style="margin:0;font-size:.85rem;color:${kind==="ok"?"var(--ok, #1b7f3b)":"var(--err, #b00020)"}">${E(t)}</p>`:""};
  const pdfjs=async()=>{
    if(!window.pdfjsLib){
      await loadOnce("/vendor/pdfjs/pdf.min.js");
      if(!window.pdfjsLib)throw new Error(T("مكتبة PDF مش موجودة","The PDF library is not available"));
      window.pdfjsLib.GlobalWorkerOptions.workerSrc="/vendor/pdfjs/pdf.worker.min.js";
    }
    return window.pdfjsLib;
  };
  const textOf=async(doc,i)=>{
    const p=await doc.getPage(i);
    const tc=await p.getTextContent();
    let out="",lastY=null;
    for(const it of tc.items){
      if(it.str===undefined)continue;
      const y=it.transform?it.transform[5]:null;
      if(lastY!==null&&y!==null&&Math.abs(y-lastY)>2&&!out.endsWith("\n"))out+="\n";
      out+=it.str;
      out+=it.hasEOL?"\n":" ";
      if(y!==null)lastY=y;
    }
    return out.replace(/[ \t]+/g," ").replace(/ *\n */g,"\n").trim();
  };
  const renderDiff=(parts)=>parts.map(p=>{
    if(p.added)return `<ins style="background:#d7f5dd;text-decoration:none;border-radius:3px;padding:0 2px">${E(p.value)}</ins>`;
    if(p.removed)return `<del style="background:#ffd9dc;border-radius:3px;padding:0 2px">${E(p.value)}</del>`;
    return E(p.value);
  }).join("");
  const run=async()=>{
    if(busy)return;
    const fa=g("pd-a").files[0],fb=g("pd-b").files[0];
    if(!fa||!fb){msg(T("اختار الملفين الأول.","Choose both files first."));return}
    busy=true;g("pd-go").disabled=true;
    msg(T("بقرا الملفين…","Reading both files…"));
    try{
      const lib=await pdfjs();
      await loadOnce("/vendor/jsdiff/jsdiff.min.js");
      if(!window.Diff)throw new Error(T("مكتبة المقارنة مش موجودة","The diff library is not available"));
      const [da,db]=await Promise.all([
        lib.getDocument({data:new Uint8Array(await fa.arrayBuffer())}).promise,
        lib.getDocument({data:new Uint8Array(await fb.arrayBuffer())}).promise
      ]);
      const n=Math.max(da.numPages,db.numPages);
      pages=[];
      for(let i=1;i<=n;i++){
        const ta=i<=da.numPages?await textOf(da,i):null;
        const tb=i<=db.numPages?await textOf(db,i):null;
        let parts=[],added=0,removed=0,status="same";
        const wc=x=>x&&x.trim()?x.trim().split(/\s+/).length:0;
        if(ta===null){status="onlyNew";parts=[{added:true,value:tb||""}];added=wc(tb)}
        else if(tb===null){status="onlyOld";parts=[{removed:true,value:ta}];removed=wc(ta)}
        else if(ta===tb){status="same";parts=[{value:ta}]}
        else{
          status="changed";
          parts=window.Diff.diffWords(ta,tb);
          for(const p of parts){
            const w=p.value.trim()?p.value.trim().split(/\s+/).length:0;
            if(p.added)added+=w;
            if(p.removed)removed+=w;
          }
        }
        pages.push({i,status,parts,added,removed,ta,tb});
      }
      draw();
      const changed=pages.filter(p=>p.status!=="same").length;
      msg(changed?T(`خلصت: ${changed} صفحة فيها فروق من ${pages.length}.`,`Done: ${changed} page${changed>1?"s":""} with changes out of ${pages.length}.`):T("الملفين نصهم متطابق.","The two files have identical text."),true);
      g("pd-report").disabled=false;
    }catch(e){
      msg(T("مش قادر أقارن الملفين: ","Could not compare the files: ")+(e.message||e));
    }
    busy=false;g("pd-go").disabled=false;
  };
  const draw=()=>{
    const only=g("pd-only").checked;
    const totA=pages.reduce((s,p)=>s+p.added,0),totR=pages.reduce((s,p)=>s+p.removed,0);
    const changed=pages.filter(p=>p.status!=="same").length;
    g("pd-sum").innerHTML=`<div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
      ${[[T("صفحات","Pages"),pages.length],[T("صفحات فيها فروق","Pages changed"),changed],[T("كلمات مضافة","Words added"),totA],[T("كلمات محذوفة","Words removed"),totR]].map(([k,v])=>`<div style="padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel)"><div style="color:var(--mute);font-size:.78rem">${E(k)}</div><b style="font-size:1.15rem">${v}</b></div>`).join("")}
    </div>`;
    const list=pages.filter(p=>!only||p.status!=="same");
    if(!list.length){g("pd-out").innerHTML=`<p style="margin:0;color:var(--mute);font-size:.9rem">${T("مفيش صفحات فيها فروق.","No pages have changes.")}</p>`;return}
    g("pd-out").innerHTML=list.map(p=>{
      const badge=p.status==="same"?T("مطابقة","same"):(p.status==="changed"?T("فيها فروق","changed"):(p.status==="onlyNew"?T("في الجديد بس","new only"):T("في القديم بس","old only")));
      const color=p.status==="same"?"var(--mute)":(p.status==="changed"?"#a15c00":"#b00020");
      return `<div style="border:1px solid var(--line);border-radius:14px;background:var(--panel);overflow:hidden">
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-bottom:1px solid var(--line)">
          <b>${T("صفحة","Page")} ${p.i}</b>
          <span style="color:${color};font-size:.8rem">${badge}</span>
          ${p.status==="changed"?`<span style="font-size:.8rem;color:var(--mute)">+${p.added} / −${p.removed}</span>`:""}
        </div>
        <div dir="auto" style="padding:14px;line-height:1.9;font-size:.92rem;white-space:pre-wrap;word-break:break-word;max-height:420px;overflow:auto">${renderDiff(p.parts)}</div>
      </div>`;
    }).join("");
  };
  g("pd-go").onclick=run;
  g("pd-only").onchange=()=>{if(pages.length)draw()};
  g("pd-report").onclick=()=>{
    if(!pages.length)return;
    const rows=pages.map(p=>{
      const badge=p.status==="same"?"same":p.status;
      const body=p.status==="same"?E(p.ta||""):renderDiff(p.parts);
      return `<h3 style="margin:22px 0 6px">Page ${p.i} — ${badge}${p.status==="changed"?` (+${p.added} / -${p.removed})`:""}</h3><div style="line-height:1.8;white-space:pre-wrap">${body}</div>`;
    }).join("");
    const html=`<!doctype html><html lang="${isAr()?"ar":"en"}" dir="${isAr()?"rtl":"ltr"}"><meta charset="utf-8"><title>PDF text comparison</title><body style="font-family:system-ui,sans-serif;max-width:900px;margin:30px auto;padding:0 16px">
      <h1 style="font-size:1.4rem">${T("تقرير مقارنة نص PDF","PDF text comparison report")}</h1>
      <p style="color:#666;font-size:.9rem">${new Date().toISOString().slice(0,10)} · ${pages.length} ${T("صفحة","pages")} · ${pages.filter(p=>p.status!=="same").length} ${T("فيها فروق","changed")}</p>
      ${rows}</body></html>`;
    dl("pdf-text-comparison.html",new Blob([html],{type:"text/html;charset=utf-8"}));
  };
};
})();
