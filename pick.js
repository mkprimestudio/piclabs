/* piclabs tools - the file picker, everywhere.
   The native <input type=file> prints the browser's own "Choose Files / No file chosen"
   inside an Arabic page and looks nothing like the rest of a tool on desktop. This layer
   keeps the real input (so every tool's own code still works) and only dresses it: one
   pill per picker, the chosen file named back, and the promise that the file never leaves
   the device printed at the moment someone is about to pick one.
   Pure presentation: no tool implementation is touched. */
(()=>{
"use strict";
if(window.PLPICK)return;
const T=(en,ar)=>typeof PLTL==="function"?PLTL(en,ar):en;
const stage=()=>document.getElementById("stage");
const kb=n=>n<1024?n+" B":n<1024*1024?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";

/* the accept attribute says what a tool takes: say it back in the user's words */
const WORDS={"image/*":"JPG · PNG · WebP · GIF · AVIF","image/jpeg":"JPG","image/png":"PNG","image/svg+xml":"SVG",
 "application/pdf":"PDF","application/zip":"ZIP","application/json":"JSON","text/csv":"CSV","text/plain":"TXT",
 ".pdf":"PDF",".zip":"ZIP",".csv":"CSV",".tsv":"TSV",".txt":"TXT",".json":"JSON",".md":"MD",".markdown":"MD",
 ".svg":"SVG",".ttf":"TTF",".otf":"OTF",".woff":"WOFF",".woff2":"WOFF2",".enc":"ENC",".gif":"GIF",
 ".docx":"DOCX",".doc":"DOC",".pptx":"PPTX",".ppt":"PPT",".xlsx":"XLSX",".xls":"XLS",".rtf":"RTF",
 "application/vnd.openxmlformats-officedocument.wordprocessingml.document":"DOCX",
 "application/vnd.openxmlformats-officedocument.presentationml.presentation":"PPTX",
 "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":"XLSX",
 "application/msword":"DOC","application/vnd.ms-powerpoint":"PPT","application/vnd.ms-excel":"XLS"};
const formats=inp=>{
 const a=(inp.getAttribute("accept")||"").trim();
 if(!a)return"";
 const out=[];
 for(const raw of a.split(",")){
  const t=raw.trim().toLowerCase();
  if(!t)continue;
  let w=WORDS[t]||WORDS[t.replace(/^\./,"")];
  if(!w){
   if(/^image\//.test(t))w=t.slice(6).toUpperCase();
   else if(/^[a-z]+\/[a-z0-9.+-]+$/.test(t))w=t.split("/")[1].toUpperCase();
   else if(/^\.[a-z0-9]{1,5}$/.test(t))w=t.slice(1).toUpperCase();
   else continue;
  }
  if(!out.includes(w))out.push(w);
 }
 return out.slice(0,6).join(" · ");
};

/* what to call the button when the tool gave us no label of its own to borrow */
const kindOf=inp=>{
 const a=(inp.getAttribute("accept")||"").toLowerCase();
 if(/image/.test(a))return"img";
 if(/pdf/.test(a))return"pdf";
 if(/zip/.test(a))return"zip";
 return"file";
};
const caption=k=>k==="img"?T("Choose an image","اختار صورة"):k==="pdf"?T("Choose a PDF","اختار ملف PDF"):k==="zip"?T("Choose a ZIP","اختار ملف ZIP"):T("Choose a file","اختار ملف");

const noteFor=inp=>{
 const note=document.createElement("div");
 note.className="pl-pick-note";note.setAttribute("data-noi18n","");
 const b=document.createElement("b");
 b.textContent=T("Stays on your device. Nothing is uploaded.","بيتم على جهازك. مفيش رفع لأي سيرفر.");
 note.append(b);
 const f=formats(inp);
 if(f){const i=document.createElement("i");i.textContent=" · "+T("Formats: ","الصيغ: ")+f;note.append(i)}
 return note;
};

const say=lab=>{
 const inp=lab.querySelector('input[type="file"]');
 const out=lab.querySelector(".pl-pick-file");
 if(!inp||!out)return;
 const fs=inp.files?[...inp.files]:[];
 if(!fs.length){lab.removeAttribute("data-has");out.textContent="";lab.removeAttribute("title");return}
 const total=fs.reduce((n,f)=>n+(f.size||0),0);
 out.textContent=fs.length>1?(T(fs.length+" files","عدد الملفات: "+fs.length)+" · "+kb(total)):fs[0].name;
 lab.setAttribute("data-has","1");
 lab.setAttribute("title",fs.map(f=>f.name).join("\n"));
};

const nameSpan=()=>{const s=document.createElement("span");s.className="pl-pick-file";s.setAttribute("data-noi18n","");return s};

/* the promise and the formats go next to the picker, except inside a settings grid where
   an extra block would break the column layout */
const wantsNote=lab=>{const p=lab.parentElement;return !(p&&(p.matches(".grid,.io")||p.closest(".grid,.io")))};

const dress=lab=>{
 if(!lab||lab.dataset.plp)return;
 const inp=lab.querySelector('input[type="file"]');
 if(!inp)return;
 lab.dataset.plp="1";lab.classList.add("pl-pick");
 lab.append(nameSpan());
 if(wantsNote(lab))lab.insertAdjacentElement("afterend",noteFor(inp));
 inp.addEventListener("change",()=>say(lab));
 say(lab);
};

/* a tool that prints its own heading and then drops a bare input under it (the OCR tool
   does exactly this) gets a real pill too: the heading becomes the button's words */
const dressBare=inp=>{
 if(!inp||inp.dataset.plp)return;
 const host=inp.parentElement;
 if(!host)return;
 const prev=inp.previousElementSibling;
 let cap=null;
 if(prev&&prev.tagName==="LABEL"&&prev.textContent.trim()&&!prev.querySelector("input,select,textarea")){
  cap=prev.textContent.trim();prev.style.display="none";
 }
 const lab=document.createElement("label");
 lab.className="pl-pick";lab.dataset.plp="1";
 const capEl=document.createElement("span");
 capEl.className="pl-pick-cap";capEl.setAttribute("data-noi18n","");
 const k=kindOf(inp);
 lab.dataset.cap=k;
 capEl.textContent=cap||caption(k);
 /* the tool's own block may align its contents in more than one way; a row keeps the pill
    and the line under it on the same edge */
 const row=document.createElement("div");
 row.className="pl-pick-row";
 host.insertBefore(row,inp);
 row.append(lab);
 lab.append(capEl,inp,nameSpan());
 if(wantsNote(lab))row.append(noteFor(inp));
 inp.addEventListener("change",()=>say(lab));
 say(lab);
};

/* the words a bare picker borrows come from the tool's own heading, which is translated a
   moment later than we run: keep them in step instead of freezing the English copy */
const headingOf=lab=>{
 const ok=e=>e&&e.tagName==="LABEL"&&!e.querySelector("input,select,textarea")&&e.textContent.trim();
 const direct=ok(lab.previousElementSibling);
 if(direct)return direct.textContent.trim();
 const row=lab.parentElement;
 if(row&&row.classList.contains("pl-pick-row")){const up=ok(row.previousElementSibling);if(up)return up.textContent.trim()}
 return null;
};
const refreshCaps=()=>{
 const s=stage();if(!s)return;
 s.querySelectorAll(".pl-pick[data-cap]").forEach(lab=>{
  const capEl=lab.querySelector(".pl-pick-cap");if(!capEl)return;
  const want=caption(lab.dataset.cap);
  if(capEl.textContent!==want)capEl.textContent=want;
 });
};
const enhance=()=>{
 const s=stage();if(!s)return;
 refreshCaps();
 s.querySelectorAll('input[type="file"]').forEach(inp=>{
  if(inp.dataset.plp)return;
  if(inp.dataset.noPick)return;
  if(inp.multiple&&inp.hasAttribute("data-pl-append"))stickyMulti(inp);
  const lab=inp.closest("label");
  /* the add-text editors already have a designed picker of their own */
  if(lab&&lab.classList.contains("ts-pick"))return;
  if(lab)dress(lab);else dressBare(inp);
 });
};

let t=null;
const kick=()=>{clearTimeout(t);t=setTimeout(enhance,60)};

const start=()=>{
 const s=stage();
 if(s){
  enhance();
  new MutationObserver(kick).observe(s,{childList:true,subtree:true,characterData:true});
 }
 /* the language switch rewrites the page: put our own words back in the new language */
 new MutationObserver(()=>{
  const s2=stage();if(!s2)return;
  s2.querySelectorAll(".pl-pick").forEach(lab=>{
   const inp=lab.querySelector('input[type="file"]');
   if(!inp)return;
   const capEl=lab.querySelector(".pl-pick-cap");
   if(capEl&&lab.dataset.cap)capEl.textContent=caption(lab.dataset.cap);
   const n=lab.nextElementSibling;
   if(n&&n.classList.contains("pl-pick-note"))n.replaceWith(noteFor(inp));
   say(lab);
  });
 }).observe(document.documentElement,{attributes:true,attributeFilter:["lang","dir"]});
};


/* ---------- multi-file pickers: a second pick adds, it does not replace ----------
   The browser hands a fresh FileList to every selection, so a tool that reads
   input.files at Run time only ever saw the last pick. Keep every pick in a
   DataTransfer, show the list, and let each file be taken back out. */
const stickyMulti=inp=>{
 if(inp.dataset.plpm)return;
 inp.dataset.plpm="1";
 try{new DataTransfer()}catch(e){return}
 let acc=[];
 const lab=inp.closest(".pl-pick")||inp.closest("label");
 const host=(lab&&lab.parentElement)||inp.parentElement;
 let box=null;
 const paint=()=>{
  if(!box){
   box=document.createElement("div");
   box.className="pl-multi";
   box.setAttribute("data-noi18n","");
   box.style.cssText="margin:8px 0 0;display:grid;gap:6px;font:600 12.5px/1.3 var(--font-ui,system-ui,sans-serif)";
   if(host&&lab)host.insertBefore(box,lab.nextSibling);
   else if(inp.parentElement)inp.parentElement.append(box);
  }
  box.innerHTML="";
  acc.forEach((f,i)=>{
   const row=document.createElement("div");
   row.style.cssText="display:flex;align-items:center;gap:8px;background:#0000000d;border:1px solid #00000014;border-radius:10px;padding:6px 10px";
   const n=document.createElement("span");
   n.style.cssText="overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
   n.textContent=(i+1)+". "+f.name;
   const sz=document.createElement("em");
   sz.style.cssText="font-style:normal;opacity:.65;flex:none";
   sz.textContent=kb(f.size||0);
   const b=document.createElement("button");
   b.type="button";
   b.textContent="×";
   b.title=T("Remove this file","شيل الملف ده");
   b.setAttribute("aria-label",T("Remove "+f.name,"شيل "+f.name));
   b.style.cssText="margin-inline-start:auto;border:0;background:transparent;cursor:pointer;font-size:16px;line-height:1;color:#b42318;padding:2px 4px";
   b.onclick=()=>{acc.splice(i,1);sync();inp.dispatchEvent(new Event("pl-selection-change"));(box.querySelectorAll("button")[i]||box.querySelector("button")||inp).focus();};
   row.append(n,sz,b);
   box.append(row);
  });
  box.hidden=acc.length===0;
 };
 const sync=()=>{
  try{
   const dt=new DataTransfer();
   acc.forEach(f=>dt.items.add(f));
   inp.files=dt.files;
  }catch(e){}
  paint();
  if(lab)say(lab);
 };
 inp.addEventListener("change",()=>{
  const add=inp.files?[...inp.files]:[];
  if(!add.length)return;
  acc.push(...add);
  sync();
  inp.dispatchEvent(new Event("pl-selection-change"));
 },true);
};

if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
else start();
window.PLPICK={enhance};
})();
