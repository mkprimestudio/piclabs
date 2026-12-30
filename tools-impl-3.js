/* piclabs tools - batch 3: PDF tools. Libraries load from cdnjs the first time a tool runs. */
(()=>{
const{E,mk,vals,ui,N}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s),S=(k,l,v,o)=>({k,l,v,o});
const _MSGAR={"Type a password first.":"اكتب كلمة المرور الأول.","No embedded images found in this file.":"مفيش صور مدمجة في الملف ده."};
const _ar=(en,ar)=>{try{return document.documentElement.lang==="ar"?ar:en}catch(e){return en}};
const _msg=s=>_ar(s,_MSGAR[s]||s);
const load=(u,k)=>window[k]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(Error("Could not load the PDF library. Check your connection."));document.head.append(s)});
const LIB=async()=>{await load("https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js","PDFLib");return PDFLib};
const JS=async()=>{await load("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","pdfjsLib");
 if(!pdfjsLib.GlobalWorkerOptions.workerSrc.startsWith("blob"))pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([await(await fetch("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js")).text()],{type:"text/javascript"}));return pdfjsLib};
const nm=(f,s)=>f.name.replace(/\.[^.]+$/,"")+s,open=async(L,f)=>L.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true}),sv=async(d,n)=>({name:n,bytes:await d.save()});
const sub=async(L,src,idx)=>{const d=await L.PDFDocument.create();(await d.copyPages(src,idx)).forEach(p=>d.addPage(p));return d};
const pg=(s,n)=>{if(!s||/^all$/i.test(s.trim()))return[...Array(n).keys()];const o=[];for(const p of s.split(",")){const[a,b]=p.trim().split("-").map(Number);for(let i=a;i<=(b||a);i++)if(i>=1&&i<=n)o.push(i-1)}return o};
const tool=o=>el=>{ui(el,`<label>${o.multi?"Choose files":"Choose a file"}<input type="file" id="f" accept="${o.accept||".pdf,application/pdf"}" ${o.multi?"multiple":""} ${o.append?"data-pl-append":""}></label><div class="grid" id="fl"></div>${o.note?`<p class="msg" style="color:var(--mute)">${o.note}</p>`:""}<button id="go">${o.btn||"Run"}</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 const box=$("#fl",el),out=$("#out",el),res=$("#res",el);mk(box,o.fs||[]);
 let revision=0;const picker=$("#f",el);
 if(o.append){const clear=()=>{revision++;for(const a of out.querySelectorAll('a[download]'))URL.revokeObjectURL(a.href);out.replaceChildren();res.replaceChildren()};picker.addEventListener("change",clear);picker.addEventListener("pl-selection-change",clear);}
 $("#go",el).onclick=async()=>{res.innerHTML="";const fl=[...picker.files],rev=++revision;if(o.append&&fl.length<2)return out.textContent=_ar("Select at least two PDFs.","اختر ملفي PDF على الأقل.");if(!fl.length)return out.textContent=_ar("Pick a file first.","اختار ملف الأول.");out.textContent=_ar("Working…","بشتغل…");
  try{const r=await o.run(fl,vals(box,o.fs||[]));if(rev!==revision)return;out.innerHTML="";for(const x of r){if(x.rows)res.innerHTML+=x.rows.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");else{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([x.bytes],{type:x.type||"application/pdf"}));a.download=x.name;a.textContent=PLT("Download ","تحميل ")+`${x.name} (${Math.round((x.bytes.length??x.bytes.size)/1024)} KB)`;out.append(a)}}}catch(e){if(rev===revision)out.textContent=PLE(e)}}};
const P=(fs,fn,x={})=>tool({fs,...x,run:async(fl,v)=>fn(await LIB(),fl,v)});
const PG=S("p","Pages (e.g. 1-3,5 or all)","all");
const keep=(name,pick)=>P([PG],async(L,[f],v)=>{const s=await open(L,f),n=s.getPageCount();return[await sv(await sub(L,s,pick(pg(v.p,n),n)),nm(f,name))]});
const draw=(fn)=>async(L,[f],v)=>{const d=await open(L,f),ft=await d.embedFont(L.StandardFonts.Helvetica),ps=d.getPages();let af=null;try{const vals=Object.values(v||{}).filter(x=>typeof x=="string").join(" ");if(window.AR&&AR.has(vals)&&window.ensureArFont)af=await window.ensureArFont(d)}catch(_){}ps.forEach((p,i)=>fn(L,p,ft,v,i,ps.length,af));return[await sv(d,nm(f,"-edited.pdf"))]};
const raster=(fixed)=>tool({fs:[N("s","Scale (2 = sharp)",2),...(fixed?[]:[S("t","Format","png",["png","jpeg"])])],run:async(fl,v)=>{const J=await JS(),t=fixed||v.t,mime="image/"+t,ext=t=="jpeg"?"jpg":"png",o=[];
 for(const f of fl){const d=await J.getDocument({data:await f.arrayBuffer()}).promise;for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),vp=p.getViewport({scale:v.s}),c=document.createElement("canvas"),x=c.getContext("2d");c.width=vp.width;c.height=vp.height;x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:vp}).promise;o.push({name:`${nm(f,"")}-p${i}.${ext}`,bytes:await new Promise(r=>c.toBlob(r,mime,.92)),type:mime})}}return o}});
const txt=async f=>{const J=await JS(),d=await J.getDocument({data:await f.arrayBuffer()}).promise,o=[];for(let i=1;i<=d.numPages;i++)o.push((await(await d.getPage(i)).getTextContent()).items.map(x=>x.str).join(" "));return o};
window.H.tool=tool;
Object.assign(I,{
"pdf-merge":(el=>{el.className="stage live";
 el.innerHTML=`<label>Choose PDFs<input type="file" id="f" accept=".pdf,application/pdf" multiple></label><div class="grid"><label>Pages from each file<input id="pg" value="all" placeholder="all or 1-3,5"></label></div><div id="ord" class="pl-ord"></div><button id="go" disabled>Merge PDFs & Download</button><div class="outs" id="out"></div><dl id="res"></dl>`;
 const inp=$("#f",el),ord=$("#ord",el),go=$("#go",el),out=$("#out",el),res=$("#res",el);
 let files=[];
 const render=()=>{ord.innerHTML=files.length?files.map((f,i)=>`<div class="pl-ord-row"><span class="pl-ord-nm">${E(f.name)}</span><span class="pl-ord-btns"><button type="button" data-up="${i}" ${i===0?"disabled":""} aria-label="Move up">↑</button><button type="button" data-dn="${i}" ${i===files.length-1?"disabled":""} aria-label="Move down">↓</button></span></div>`).join(""):"";
  go.disabled=!files.length};
 inp.addEventListener("change",()=>{files=[...inp.files];render()});
 ord.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const up=b.dataset.up!==undefined,i=+(up?b.dataset.up:b.dataset.dn),j=up?i-1:i+1;if(j<0||j>=files.length)return;[files[i],files[j]]=[files[j],files[i]];render()});
 go.onclick=async()=>{out.textContent=PLT("Working…","بشتغل…");res.innerHTML="";
  try{const Lb=await LIB(),d=await Lb.PDFDocument.create(),range=$("#pg",el).value.trim();
   for(const f of files){const s=await open(Lb,f);const idx=(range&&range.toLowerCase()!="all")?pg(range,s.getPageCount()):s.getPageIndices();(await d.copyPages(s,idx)).forEach(p=>d.addPage(p))}
   const item=await sv(d,"merged.pdf"),bytes=item.bytes||item;out.innerHTML="";
   const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));a.download=item.name||"merged.pdf";
   a.textContent=PLT("Download ","تحميل ")+`${a.download} (${Math.round((bytes.length||bytes.size||0)/1024)} KB)`;out.append(a);
   res.innerHTML=`<dt>Files</dt><dd>${files.length}</dd><dt>Pages</dt><dd>${d.getPageCount()}</dd>`;
  }catch(e){out.textContent=PLE(e)}};
}),
"pdf-split":P([S("m","Mode","ranges",["ranges","every page"]),S("r","Ranges (e.g. 1-3,5)","1-2,3")],async(L,[f],v)=>{const s=await open(L,f),n=s.getPageCount(),g=v.m=="ranges"?v.r.split(","):[...Array(n).keys()].map(i=>String(i+1)),o=[];for(const r of g)o.push(await sv(await sub(L,s,pg(r,n)),nm(f,`-${r.trim()}.pdf`)));return o}),
"pdf-extract":keep("-extract.pdf",(a)=>a),"pdf-delete-pages":keep("-trimmed.pdf",(a,n)=>[...Array(n).keys()].filter(i=>!a.includes(i))),"pdf-delete-blank":keep("-trimmed.pdf",(a,n)=>[...Array(n).keys()].filter(i=>!a.includes(i))),
"pdf-reverse":keep("-reversed.pdf",(a,n)=>[...Array(n).keys()].reverse()),"pdf-reorder":keep("-reordered.pdf",(a)=>a),"pdf-duplicate":keep("-duplicated.pdf",(a,n)=>[...Array(n).keys()].flatMap(i=>a.includes(i)?[i,i]:[i])),
"pdf-extract-odd-even":P([S("w","Keep","odd",["odd","even"])],async(L,[f],v)=>{const s=await open(L,f);return[await sv(await sub(L,s,s.getPageIndices().filter(i=>(i%2==0)==(v.w=="odd"))),nm(f,"-"+v.w+".pdf"))]}),
"pdf-rotate":P([PG,S("a","Rotate by",90,[90,180,270])],async(L,[f],v)=>{const d=await open(L,f),ps=d.getPages();pg(v.p,ps.length).forEach(i=>ps[i].setRotation(L.degrees((ps[i].getRotation().angle+ +v.a)%360)));return[await sv(d,nm(f,"-rotated.pdf"))]}),
"pdf-watermark":P([S("t","Text","CONFIDENTIAL"),N("z","Size",60),N("o","Opacity %",25)],async(L,[f],v)=>{const d=await open(L,f),ft=await d.embedFont(L.StandardFonts.Helvetica),c=Math.SQRT1_2;
 const arabic=!!(window.AR&&AR.has(v.t)&&window.ensureArFont);
 const af=arabic?await window.ensureArFont(d):null;
 for(const p of d.getPages()){const{width:w,height:h}=p.getSize();
  if(arabic){AR.drawPdf(p,{text:v.t,x:40,y:h/2+v.z*0.55,size:v.z,af:af,lf:ft,color:L.rgb(.5,.5,.5),align:"center",boxW:Math.max(60,w-80),opacity:v.o/100,LB:L})}
  else{const tw=ft.widthOfTextAtSize(v.t,v.z)/2;p.drawText(v.t,{x:w/2-tw*c,y:h/2-tw*c,size:v.z,font:ft,rotate:L.degrees(45),color:L.rgb(.5,.5,.5),opacity:v.o/100})}}
 return[await sv(d,nm(f,"-watermarked.pdf"))]}),
"pdf-unlock":P([],async(L,[f])=>[await sv(await sub(L,await open(L,f),(await open(L,f)).getPageIndices()),nm(f,"-unlocked.pdf"))],{note:"Removes restrictions on copying and printing. It cannot guess a password that is needed to open the file."}),
"pdf-remove-metadata":P([],async(L,[f])=>{const d=await open(L,f);d.setTitle("");d.setAuthor("");d.setSubject("");d.setKeywords([]);d.setCreator("");d.setProducer("");return[await sv(d,nm(f,"-clean.pdf"))]}),
"pdf-inspector":P([S("t","New title",""),S("a","New author",""),S("s","New subject","")],async(L,[f],v)=>{const d=await open(L,f),r=[{rows:[["Title",d.getTitle()||"-"],["Author",d.getAuthor()||"-"],["Subject",d.getSubject()||"-"],["Pages",d.getPageCount()]]}];if(v.t||v.a||v.s){v.t&&d.setTitle(v.t);v.a&&d.setAuthor(v.a);v.s&&d.setSubject(v.s);r.push(await sv(d,nm(f,"-meta.pdf")))}return r}),
"pdf-page-counter":P([],async(L,[f])=>{const d=await open(L,f),{width:w,height:h}=d.getPage(0).getSize();return[{rows:[["Pages",d.getPageCount()],["First page size",`${Math.round(w)} × ${Math.round(h)} pt`]]}]}),
"pdf-page-dimensions":P([],async(L,[f])=>{const d=await open(L,f);return[{rows:d.getPages().slice(0,50).map((p,i)=>["Page "+(i+1),`${Math.round(p.getWidth())} × ${Math.round(p.getHeight())} pt, rotation ${p.getRotation().angle}°`])}]}),
"pdf-interleave":P([],async(L,[a,b])=>{if(!b)throw Error("Select two PDFs: fronts first, then backs.");const x=await open(L,a),y=await open(L,b),d=await L.PDFDocument.create(),n=Math.max(x.getPageCount(),y.getPageCount());for(let i=0;i<n;i++)for(const s of[x,y])if(i<s.getPageCount())d.addPage((await d.copyPages(s,[i]))[0]);return[await sv(d,"interleaved.pdf")]},{multi:1,note:"Select two PDFs: fronts first, then backs."}),
"images-to-pdf":P([],async(L,fl)=>{const d=await L.PDFDocument.create();for(const f of fl){let b=new Uint8Array(await f.arrayBuffer()),im;if(f.type=="image/jpeg")im=await d.embedJpg(b);else if(f.type=="image/png")im=await d.embedPng(b);else{const bm=await createImageBitmap(f),c=document.createElement("canvas");c.width=bm.width;c.height=bm.height;c.getContext("2d").drawImage(bm,0,0);im=await d.embedPng(new Uint8Array(await(await new Promise(r=>c.toBlob(r))).arrayBuffer()))}d.addPage([im.width,im.height]).drawImage(im,{x:0,y:0,width:im.width,height:im.height})}return[await sv(d,"images.pdf")]},{multi:1,accept:"image/*"}),
"pdf-to-images":raster(),"pdf-to-png":raster("png"),"pdf-to-jpg":raster("jpeg"),
"pdf-to-text":tool({run:async fl=>(await Promise.all(fl.map(async f=>({name:nm(f,".txt"),bytes:new Blob([(await txt(f)).join("\n\n")]),type:"text/plain"}))))}),
"pdf-word-counter":tool({run:async([f])=>{const t=await txt(f),w=t.join(" ").split(/\s+/).filter(Boolean).length;return[{rows:[[_ar("Pages","الصفحات"),t.length],[_ar("Words","الكلمات"),w],[_ar("Characters","الحروف"),t.join("").length]]}]}}),
"file-hash":tool({accept:"*/*",run:async([f])=>{const b=await f.arrayBuffer(),h=async a=>[...new Uint8Array(await crypto.subtle.digest(a,b))].map(x=>x.toString(16).padStart(2,"0")).join("");return[{rows:[["File",`${f.name} (${f.size} bytes)`],...await Promise.all(["SHA-1","SHA-256","SHA-512"].map(async a=>[a,await h(a)]))]}]}}),
"image-to-base64":tool({accept:"image/*",run:async([f])=>[{name:nm(f,"-base64.txt"),type:"text/plain",bytes:new Blob([await new Promise(r=>{const x=new FileReader();x.onload=()=>r(x.result);x.readAsDataURL(f)})])}]})});
})();
