/* piclabs tools — batch 15: scanned PDF to text (page by page, same PP-OCR engine as the image OCR tool) */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const PDFJSU="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJSW="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const J=()=>window.pdfjsLib?Promise.resolve(window.pdfjsLib):new Promise((res,rej)=>{
 const s=document.createElement("script");s.src=PDFJSU;
 s.onload=()=>{const p=window.pdfjsLib;try{p.GlobalWorkerOptions.workerSrc=PDFJSW}catch(e){};res(p)};
 s.onerror=()=>rej(Error("Could not load the PDF reader. Check your internet connection."));
 document.head.append(s);
});
const ensurePP=()=>window.PPOCR?Promise.resolve(window.PPOCR):new Promise((res,rej)=>{
 const s=document.createElement("script");s.src="/tools-impl-13.js";
 s.onload=()=>window.PPOCR?res(window.PPOCR):rej(Error("OCR engine failed to initialize"));
 s.onerror=()=>rej(Error("Could not load the OCR engine. Check your internet connection."));
 document.head.append(s);
});
const parsePages=(spec,total)=>{
 if(!spec.trim())return Array.from({length:total},(_,i)=>i+1);
 const out=new Set();
 for(const part of spec.split(",")){
  const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if(!m)throw Error("Page range: use numbers like 1-5,8.");
  const a=+m[1],b=+(m[2]||m[1]);
  if(a<1||b<a||b>total)throw Error(`Page range must be between 1 and ${total}.`);
  for(let n=a;n<=b;n++)out.add(n);
 }
 return [...out].sort((x,y)=>x-y);
};
I["pdf-ocr"]=el=>{
 el.className="stage live";
 el.innerHTML=`
 <div class="pdfo" style="display:grid;gap:16px">
  <div style="padding:18px;border:1px solid var(--line,#ddd);border-radius:14px;background:var(--panel,#fff)">
   <h2 style="margin:0 0 8px">Scanned PDF to Text</h2>
   <label style="display:block;font-weight:600;margin-bottom:7px">Choose a PDF</label>
   <input id="f" type="file" accept=".pdf,application/pdf" style="max-width:100%">
   <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;align-items:end">
    <label style="display:grid;gap:6px;font-weight:600">Language
     <select id="lang" style="padding:10px;border:1px solid var(--line,#ccc);border-radius:8px">
      <option value="ara+eng" selected>Arabic + English</option><option value="ara">Arabic</option><option value="eng">English</option>
     </select>
    </label>
    <label style="display:grid;gap:6px;font-weight:600">Pages
     <input id="range" dir="ltr" placeholder="All pages or e.g. 1-5,8" style="padding:10px;border:1px solid var(--line,#ccc);border-radius:8px;width:180px;max-width:100%">
    </label>
   </div>
   <button id="run" type="button" style="margin-top:16px">Read the PDF</button>
   <div id="status" role="status" aria-live="polite" style="margin-top:12px;color:var(--mute,#666)">Choose a PDF to begin.</div>
   <div style="height:8px;background:var(--line,#e5e5e5);border-radius:20px;overflow:hidden;margin-top:10px"><div id="bar" style="height:100%;width:0;background:var(--brand,#315efb);transition:width .2s"></div></div>
  </div>
  <div style="padding:16px;border:1px solid var(--line,#ddd);border-radius:14px;background:var(--panel,#fff);display:grid;gap:10px">
   <div style="display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap">
    <strong>Extracted text</strong><span id="count" style="color:var(--mute,#666)"></span>
   </div>
   <span id="aitoggle" class="ai-toggle" style="margin-bottom:8px"></span>
   <textarea id="out" rows="12" data-noi18n placeholder="The text of each page appears here when the reading is done." style="width:100%;box-sizing:border-box;padding:11px;border:1px solid var(--line,#ccc);border-radius:8px;line-height:1.9;white-space:pre-wrap;font-family:var(--font-ar,'Segoe UI',Tahoma,'Noto Naskh Arabic',sans-serif)"></textarea>
   <div style="display:flex;gap:8px;flex-wrap:wrap">
    <button id="copy" type="button">Copy text</button>
    <button id="save" type="button">Download TXT</button>
    <button id="ai" type="button" hidden>Fix with AI</button>
    <span id="ainote" class="ai-note"></span>
    <span id="aiprivacy" class="ai-privacy" style="flex-basis:100%"></span>
   </div>
  </div>
 </div>`;
 const warm=()=>{try{ensurePP().then(PP=>PP.warm&&PP.warm($("#lang",el).value)).catch(()=>{})}catch(e){}};
 if("requestIdleCallback" in window)requestIdleCallback(warm,{timeout:1200});else setTimeout(warm,400);
 const file=$("#f",el),lang=$("#lang",el),range=$("#range",el),run=$("#run",el),status=$("#status",el),bar=$("#bar",el),out=$("#out",el),count=$("#count",el);
 let busy=false;
 const say=s=>status.textContent=s;
 $("#copy",el).addEventListener("click",async()=>{
  if(!out.value.trim()){say("Read a PDF first.");return}
  try{await navigator.clipboard.writeText(out.value);say("Text copied.")}catch(e){out.select();document.execCommand("copy");say("Text selected, copy it now.")}
 });
 /* "Fix with AI" — the recognised text only (never the file) goes to the reviewer */
 (()=>{
  const ai=$("#ai",el),note=$("#ainote",el),toggle=$("#aitoggle",el),privacy=$("#aiprivacy",el);
  if(!(window.PLAICLEAN&&window.PLAICLEAN.available()))return;
  ai.textContent=(document.documentElement.lang==="ar")?"صحّح بالذكاء الاصطناعي":"Fix with AI";
  window.PLAICLEAN.wire({area:out,ai,note,toggle,privacy});
 })();
 $("#save",el).addEventListener("click",()=>{
  if(!out.value.trim()){say("Read a PDF first.");return}
  const name=(file.files&&file.files[0]?file.files[0].name.replace(/\.[^.]+$/,""):"pdf")+".txt";
  const u=URL.createObjectURL(new Blob([out.value],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");
  a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);
 });
 run.addEventListener("click",async()=>{
  if(busy)return;
  const f=file.files&&file.files[0];
  if(!f){say("Choose a PDF first.");file.click();return}
  busy=true;run.disabled=true;out.value="";count.textContent="";bar.style.width="0%";
  let engine=null;
  try{
   say("Loading the PDF reader…");
   const PJ=await J(),PP=await ensurePP();
   const pdf=await PJ.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;
   const pages=parsePages(range.value,pdf.numPages);
   say("Loading the OCR models…");
   engine=await PP.open(lang.value,p=>{const raw=p&&p.total?Math.round(p.loaded/p.total*100):0;const pc=Math.max(0,Math.min(100,raw));bar.style.width=Math.min(40,Math.max(4,pc*0.4))+"%";say(`Downloading OCR models… ${pc}%`)});
   const chunks=[];
   for(let i=0;i<pages.length;i++){
    const n=pages[i];
    say(`Reading page ${n} of ${pdf.numPages} (${i+1} of ${pages.length})…`);
    const page=await pdf.getPage(n),vp=page.getViewport({scale:2.2});
    const c=document.createElement("canvas");c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
    const ctx=c.getContext("2d",{willReadFrequently:true});
    ctx.fillStyle="#fff";ctx.fillRect(0,0,c.width,c.height);
    await page.render({canvasContext:ctx,viewport:vp}).promise;
    const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
    for(let k=0;k<d.length;k+=4){const y=.299*d[k]+.587*d[k+1]+.114*d[k+2];const v=Math.max(0,Math.min(255,(y-128)*1.22+128));d[k]=d[k+1]=d[k+2]=v}
    ctx.putImageData(im,0,0);
    const r=await engine.recognize(c);
    chunks.push(`--- ${document.documentElement.lang==="ar"?"صفحة":"Page"} ${n} ---\n${(r.text||"").trim()}`);
    c.width=c.height=1;
    bar.style.width=Math.round(40+(i+1)/pages.length*60)+"%";
    out.value=chunks.join("\n\n");out.dispatchEvent(new Event("input"));
   }
   const total=chunks.join("\n\n");
   out.dir=/[\u0600-\u06FF]/.test(total)?"rtl":"auto";
   count.textContent=`${pages.length} page${pages.length===1?"":"s"} read`;
   say("Done. Check the text before you use it: handwriting and faint scans are read less reliably than printed pages.");
  }catch(err){say("Could not read that PDF: "+(err&&err.message?err.message:"Unknown error"))}
  finally{busy=false;run.disabled=false}   /* the engine stays warm for the next PDF */
 });
};
})();
