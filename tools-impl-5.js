/* piclabs tools - batch 5: PDF tools (pdf-lib + pdf.js from CDN) */
(()=>{
const{E,mk,vals,ui,N}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s),S=(k,l,v,o)=>({k,l,v,o});
const _MSGAR={"Type a password first.":"اكتب كلمة المرور الأول.","No embedded images found in this file.":"مفيش صور مدمجة في الملف ده.","Pick a file or paste some text.":"الصق نصًا أو اختار ملف.","Pick an HTML file or paste some HTML.":"الصق HTML أو اختار ملف.","Pick a Markdown file or paste some text.":"الصق Markdown أو اختار ملف."};
const _ar=(en,ar)=>{try{return document.documentElement.lang==="ar"?ar:en}catch(e){return en}};
const _msg=s=>_ar(s,_MSGAR[s]||s);
if(!window.Buffer){class Buf extends Uint8Array{copy(t,o=0){t.set(this.subarray(0,Math.min(this.length,t.length)),o);return t}slice(a,b){return new Buf(this.subarray(a,b))}toString(e){return e=="hex"?[...this].map(b=>b.toString(16).padStart(2,"0")).join(""):new TextDecoder().decode(this)}}
 window.Buffer={alloc:n=>new Buf(n),from:(x,e)=>typeof x=="string"?new TextEncoder().encode(x):new Buf(x instanceof ArrayBuffer?new Uint8Array(x):x),concat:a=>{const t=new Buf(a.reduce((n,c)=>n+c.length,0));let o=0;for(const c of a){t.set(c,o);o+=c.length}return t},isBuffer:x=>x instanceof Buf}}
const load=(u,k)=>window[k]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(Error("Could not load the PDF engine. Check your connection and try again."));document.head.append(s)});
const LIBU="https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js";
const JSU="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",JSW="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const L=async()=>{await load(LIBU,"PDFLib");return PDFLib};
const J=async()=>{await load(JSU,"pdfjsLib");if(!pdfjsLib.GlobalWorkerOptions.workerSrc||!pdfjsLib.GlobalWorkerOptions.workerSrc.startsWith("blob"))pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([await(await fetch(JSW)).text()],{type:"text/javascript"}));return pdfjsLib};
const open=async(f,opts={})=>{const d=await L();return d.PDFDocument.load(await f.arrayBuffer(),Object.assign({ignoreEncryption:true},opts))};
const sv=async(d,n,type="application/pdf")=>({name:n,bytes:await d.save(),type});
const nm=(f,s)=>f.name.replace(/\.[^.]+$/,"")+s;
const BLOCK_SZ={h1:22,h2:17,h3:14,h4:12.5,h5:11.5,h6:11,p:11,li:11,blockquote:11,pre:9.5,td:10};
const blocksToPdf=async(L,blocks,opt={})=>{
 const d=await L.PDFDocument.create(),ft=await d.embedFont(L.StandardFonts.Helvetica),fb=await d.embedFont(L.StandardFonts.HelveticaBold);
 const [W,H]=opt.size=="Letter"?[612,792]:[595.28,841.89],m=54,cw=W-2*m;
 const anyAr=!!(window.AR&&blocks.some(b=>AR.has(b.text)));
 const af=anyAr?await window.ensureArFont(d):null;
 const measure=(t,s,k)=>{const f=k==="ar"?af:ft;try{return f.widthOfTextAtSize(t,s)}catch(e){return t.length*s*.5}};
 let page=d.addPage([W,H]),y=H-m;
 const fresh=()=>{page=d.addPage([W,H]);y=H-m};
 for(const b of blocks){
  const tag=String(b.tag||"p").toLowerCase(),size=BLOCK_SZ[tag]||11,bold=b.bold||/^h[1-6]$/.test(tag),font=bold?fb:ft;
  const gapAfter=/^h[1-6]$/.test(tag)?size*0.45:size*0.34;
  const txt=(tag==="li"&&!/^[\u2022\-\u2013]/.test(b.text))?"\u2022 "+b.text:b.text;
  if(af){
   const lines=AR.wrap(txt,size,measure,cw),need=lines.length*size*1.34;
   if(y-need<m)fresh();
   y-=AR.drawPdf(page,{text:txt,x:m,y:y,size:size,af:af,lf:font,color:L.rgb(.09,.09,.11),align:"auto",boxW:cw,LB:L});
  }else{
   const words=String(txt).split(/\s+/);let line="";
   const emit=t=>{if(y-size<m)fresh();page.drawText(win(t),{x:m,y:y-size,size:size,font:font,color:L.rgb(.09,.09,.11)});y-=size*1.34};
   for(const w of words){const cand=line?line+" "+w:w;if(font.widthOfTextAtSize(win(cand),size)>cw&&line){emit(line);line=w}else line=cand}
   if(line)emit(line);
  }
  y-=gapAfter;
 }
 return d;
};
const mdBlocks=md=>{const out=[];let buf=[];const flush=()=>{if(buf.length){out.push({tag:"p",text:buf.join(" ")});buf=[]}};
 for(const raw of String(md).replace(/\r/g,"").split("\n")){const l=raw.trim();
  if(!l){flush();continue}
  const h=l.match(/^(#{1,6})\s+(.*)$/);
  if(h){flush();out.push({tag:"h"+Math.min(6,h[1].length),text:h[2]});continue}
  if(/^([-*+]|\d+[.)])\s+/.test(l)){flush();out.push({tag:"li",text:l.replace(/^([-*+]|\d+[.)])\s+/,"")});continue}
  if(/^```/.test(l)){flush();continue}
  buf.push(l.replace(/[*_`>]/g,""))}
 flush();return out};

const pg=(s,n)=>{if(!s||/^all$/i.test(String(s).trim()))return[...Array(n).keys()];const o=[];for(const p of String(s).split(",")){const[a,b]=p.trim().split("-").map(Number);for(let i=a;i<=(b||a);i++)if(i>=1&&i<=n)o.push(i-1)}return[...new Set(o)]};
const pgs=s=>{if(!s||/^all$/i.test(String(s).trim()))return null;const o=[];for(const p of String(s).split(",")){const[a,b]=p.trim().split("-").map(Number);for(let i=a;i<=(b||a);i++)o.push(i-1)}return[...new Set(o)]};
const win=s=>String(s).replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2013\u2014]/g,"-").replace(/[^\x00-\xFF]/g,"?");
const hasNonLatin=s=>/[^\x00-\xFF]/.test(String(s));
const blob=c=>new Promise(r=>c.toBlob(r,"image/png"));
const cv=(w,h)=>Object.assign(document.createElement("canvas"),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
const fmtKB=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/pdf"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${fmtKB(b.size)})`;out.append(a);return a};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
/* generic single/multi file tool: pick files, fill fields, press Run */
const tool=o=>el=>{stage(el,`<label>${o.multi?"Choose files":"Choose a file"}<input type="file" id="f" accept="${o.accept||".pdf,application/pdf"}" ${o.multi?"multiple":""}></label><div class="grid" id="fl"></div>${o.html||""}${o.note?`<p class="msg" style="color:var(--mute)">${o.note}</p>`:""}<button id="go">${o.btn||"Run"}</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 const box=$("#fl",el),out=$("#out",el),res=$("#res",el);mk(box,o.fs||[]);
 /* a field can carry its own Arabic label and option texts, so nothing generic leaks */
 if(document.documentElement.lang==="ar"){(o.fs||[]).forEach(f=>{if(!f.arl&&!f.arO)return;const i=box.querySelector(`[data-k="${f.k}"]`);if(!i)return;const l=i.closest("label");
  if(f.arl&&l){for(const n of l.childNodes){if(n.nodeType===3){n.textContent=f.arl+" ";break}}}
  if(f.arO&&i.tagName==="SELECT"){[...i.options].forEach(op=>{if(f.arO[op.value])op.textContent=f.arO[op.value]})}})}
 /* fields that only matter in some modes stay out of the way otherwise */
 if(o.when){const upd=()=>{const hide=o.when(vals(box,o.fs||[]))||{};(o.fs||[]).forEach(f=>{const i=box.querySelector(`[data-k="${f.k}"]`);if(!i)return;const l=i.closest("label");if(l)l.style.display=hide[f.k]?"none":""})};["input","change"].forEach(ev=>box.addEventListener(ev,upd));upd()}
 $("#go",el).onclick=async()=>{res.innerHTML="";out.innerHTML="";const fl=[...$("#f",el).files];if(!fl.length&&!$("#ta",el))return out.textContent=_ar("Pick a file first.","اختار ملف الأول.");out.textContent=_ar("Working…","بشتغل…");
  try{const r=await o.run(fl,vals(box,o.fs||[]),el);out.innerHTML="";for(const x of r){if(x.bytes)link(out,x);if(x.rows)rows(res,x.rows);else if(x.text!==undefined)rows(res,[["Result",x.text]])}}catch(e){out.textContent=PLE(e);console.warn("PICLABS "+(e.stack||e))}};
};
const P=(fs,fn,x={})=>tool({fs,...x,run:async(fl,v,el)=>fn(await L(),fl,v,el)});
const PG=S("p","Pages (e.g. 1-3,5 or all)","all");
const drawOn=(fn)=>async(L,[f],v)=>{const d=await open(f),ft=await d.embedFont(L.StandardFonts.Helvetica),ps=d.getPages();let af=null;try{const vals=Object.values(v||{}).filter(x=>typeof x=="string").join(" ");if(window.AR&&AR.has(vals)&&window.ensureArFont)af=await window.ensureArFont(d)}catch(_){}ps.forEach((p,i)=>fn(L,p,ft,v,i,ps.length,af));return[await sv(d,nm(f,"-stamped.pdf"))]};
const raster=(ext,mime)=>async(fl,v)=>{const Js=await J(),o=[];
 for(const f of fl){const d=await Js.getDocument({data:await f.arrayBuffer()}).promise;const idx=pgs(v.p)||[...Array(d.numPages).keys()];
  for(const i of idx){if(i<0||i>=d.numPages)continue;const p=await d.getPage(i+1),vp=p.getViewport({scale:v.s=="high"?2:v.s=="small"?1.1:1.5}),c=cv(vp.width,vp.height),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:vp}).promise;
   o.push({name:`${nm(f,"")}-p${i+1}.${ext}`,bytes:await new Promise(r=>c.toBlob(r,mime,.92)),type:mime})}}
 return o};
const textOf=async(f,password)=>{const Js=await J();const d=await Js.getDocument({data:await f.arrayBuffer(),password}).promise,o=[];
 for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),t=await p.getTextContent();o.push({items:t.items,text:t.items.map(x=>x.str).join(" "),width:p.view[2],height:p.view[3]})}return{d,o}};
const thumb=async(pdfPage,max)=>{const vp=pdfPage.getViewport({scale:1}),s=Math.min(max/vp.width,max/vp.height),v=pdfPage.getViewport({scale:s}),c=cv(v.width,v.height);await pdfPage.render({canvasContext:c.getContext("2d"),viewport:v}).promise;return c};
const fontsOf=d=>{const LB=PDFLib.PDFName,out=[];const seen=new Set();
 for(const p of d.getPages()){const res=p.node.Resources();if(!res)continue;const fd=res.lookup(LB.of("Font"));if(!fd||!fd.entries)continue;
  for(const[k,v]of fd.entries()){const f=d.context.lookup(v);if(!f||!f.get)continue;const bf=f.get(LB.of("BaseFont"));const name=bf?.asString?bf.asString():bf?.toString?.()||k.asString?.()||String(k);const desc=f.get(LB.of("FontDescriptor"));let emb=false;if(desc){for(const n of["FontFile","FontFile2","FontFile3"])if(desc.get(LB.of(n)))emb=true}
   const key=name;if(seen.has(key))continue;seen.add(key);out.push({name:name.replace(/^\//,""),embedded:emb,subtype:f.get(LB.of("Subtype"))?.asString?.()||"?"})}}
 return out};
const stampPos=(pos,w,h,size,tw,pad=24)=>({x:pos.includes("left")?pad:pos.includes("right")?w-pad-tw:(w-tw)/2,y:pos.startsWith("top")?h-pad-size:pad});
Object.assign(I,{
"pdf-add-date":P([S("t","Text to stamp",""),S("pos","Position","bottom-right",["top-left","top-center","top-right","bottom-left","bottom-center","bottom-right"]),N("z","Font size",12)],drawOn((L,p,ft,v,i,n,af)=>{const d=new Date(),t=v.t||`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`,{width:w,height:h}=p.getSize();if(af&&window.AR&&AR.has(t)){const measure=(x,s,k)=>{const f=k==="ar"?af:ft;try{return f.widthOfTextAtSize(x,s)}catch(e){return x.length*s*.5}};const lay=AR.layout(t,v.z,measure),pos=stampPos(v.pos,w,h,v.z,lay.width);for(const r of lay.runs){if(!r.text)continue;p.drawText(r.text,{x:pos.x+r.x,y:pos.y,size:v.z,font:r.kind==="ar"?af:ft,color:L.rgb(.35,.35,.35)})}return}const s=win(t),pos=stampPos(v.pos,w,h,v.z,ft.widthOfTextAtSize(s,v.z));p.drawText(s,{x:pos.x,y:pos.y,size:v.z,font:ft,color:L.rgb(.35,.35,.35)})})),
"pdf-margins":P([N("m","Margin (points, 72 = 1 inch)",36),S("k","Keep page size","no",["no","yes"])],async(L,[f],v)=>{const d=await open(f),m=Math.max(0,v.m);d.getPages().forEach(p=>{const{width:w,height:h}=p.getSize();if(v.k=="yes"){const s=Math.min((w-2*m)/w,(h-2*m)/h);p.scaleContent(s,s);p.translateContent((w-w*s)/2,(h-h*s)/2)}else{p.setSize(w+2*m,h+2*m);p.translateContent(m,m)}});return[await sv(d,nm(f,"-margins.pdf"))]}),
"pdf-bates":P([S("p","Prefix","ACME-"),N("s","Start number",1),N("d","Digits",6),S("pos","Position","bottom-right",["top-left","top-center","top-right","bottom-left","bottom-center","bottom-right"])],drawOn((L,p,ft,v,i)=>{const t=win(v.p+String(+v.s+i).padStart(v.d,"0")),{width:w,height:h}=p.getSize(),pos=stampPos(v.pos,w,h,9,ft.widthOfTextAtSize(t,9));p.drawText(t,{x:pos.x,y:pos.y,size:9,font:ft})})),
"pdf-header-footer":P([S("h","Header (left | center | right)",""),S("f","Footer (left | center | right)","{file} | | Page {page} of {pages}"),N("z","Font size",9)],async(L,[f],v)=>{const d=await open(f),ft=await d.embedFont(L.StandardFonts.Helvetica),ps=d.getPages(),today=new Date().toISOString().slice(0,10);
 const af=(window.AR&&AR.has([v.h,v.f].join(" ")))?await window.ensureArFont(d):null;
 const fill=s=>s.replace(/\{file\}/g,f.name).replace(/\{date\}/g,today);
 ps.forEach((p,i)=>{const{width:w,height:h}=p.getSize();[[v.h,h-24-+v.z],[v.f,20]].forEach(([line,y])=>{if(!line)return;const parts=line.split("|").map(x=>fill(x.trim()));const tw=parts.map(t=>ft.widthOfTextAtSize(t,+v.z));
  parts.forEach((t,k)=>{if(!t)return;
   const txt=t.replace(/\{page\}/g,i+1).replace(/\{pages\}/g,ps.length),sz=+v.z;
   if(af&&window.AR&&AR.has(txt)){
    const measure=(x,ss,kk)=>{const f=kk==="ar"?af:ft;try{return f.widthOfTextAtSize(x,ss)}catch(e){return x.length*ss*.5}};
    const lay=AR.layout(txt,sz,measure);
    const lx=k===0?40:k===1?(w-lay.width)/2:w-40-lay.width;
    for(const r of lay.runs){if(!r.text)continue;p.drawText(r.text,{x:lx+r.x,y:y,size:sz,font:r.kind==="ar"?af:ft,color:L.rgb(.25,.25,.25)})}
    return}
   const x=k==0?40:k==1?(w-tw[1])/2:w-40-tw[2];
   p.drawText(win(txt),{x,y,size:sz,font:ft,color:L.rgb(.25,.25,.25)})})})});
 return[await sv(d,nm(f,"-headers.pdf"))]}),
"pdf-resize":P([S("t","Page size","A4",["A4","Letter","A3","A5","Legal"]),S("m","Fit","contain",["contain","stretch"])],async(L,[f],v)=>{const SZ={A4:[595.28,841.89],Letter:[612,792],A3:[841.89,1190.55],A5:[419.53,595.28],Legal:[612,1008]},[tw,th]=SZ[v.t],s=await open(f),d=await L.PDFDocument.create();
 for(const p of s.getPages()){const e=await d.embedPage(p),{width:w,height:h}=p.getSize(),k=v.m=="stretch"?1:Math.min(tw/w,th/h),dw=v.m=="stretch"?tw:w*k,dh=v.m=="stretch"?th:h*k,np=d.addPage([tw,th]);np.drawPage(e,{x:(tw-dw)/2,y:(th-dh)/2,width:dw,height:dh})}
 return[await sv(d,nm(f,`-${v.t}.pdf`))]}),
"pdf-crop":P([N("m","Trim from each edge (points)",18),S("auto","Auto-detect white margins","no",["no","yes"])],async(L,[f],v)=>{const d=await open(f),Js=await J(),src=await Js.getDocument({data:await f.arrayBuffer()}).promise;
 for(let i=0;i<d.getPageCount();i++){const p=d.getPage(i),{width:w,height:h}=p.getSize();let box={x:0,y:0,w,h};
  if(v.auto=="yes"){const pp=await src.getPage(i+1),vp=pp.getViewport({scale:.6}),c=cv(vp.width,vp.height),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await pp.render({canvasContext:x,viewport:vp}).promise;const px=x.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
   for(let yy=0;yy<c.height;yy++)for(let xx=0;xx<c.width;xx++){const o=(yy*c.width+xx)*4;if(px[o]<246||px[o+1]<246||px[o+2]<246){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy}}
   if(x1>x0&&y1>y0){const k=1/.6;box={x:x0*k,y:h-y1*k,w:(x1-x0)*k,h:(y1-y0)*k}}}
  const m=Math.max(0,+v.m),nx=Math.min(box.x+m,w),ny=Math.min(box.y+m,h),nw=Math.max(20,box.w-2*m),nh=Math.max(20,box.h-2*m);
  p.setCropBox(nx,ny,nw,nh);p.setMediaBox(nx,ny,nw,nh)}
 return[await sv(d,nm(f,"-cropped.pdf"))]}),
"pdf-flatten":P([],async(L,[f])=>{const d=await open(f),n=d.getForm().getFields().length;d.getForm().flatten();return[await sv(d,nm(f,"-flat.pdf")),{rows:[["Form fields flattened",n],["Pages",d.getPageCount()]]}]}),
"pdf-n-up":P([S("n","Pages per sheet",4,[2,4,6,9,16]),S("o","Order","row",["row","column"]),S("b","Add page borders","yes",["yes","no"])],async(L,[f],v)=>{const n=+v.n,cols=n==2?2:n==6?2:n==9?3:n==16?4:2,rowsN=Math.ceil(n/cols),s=await open(f),d=await L.PDFDocument.create(),ft=await d.embedFont(L.StandardFonts.Helvetica);
 const src=s.getPages(),[W,H]=[595.28,841.89],cw=W/cols,ch=H/rowsN;
 for(let i=0;i<src.length;i+=n){const sheet=d.addPage([W,H]);for(let k=0;k<n&&i+k<src.length;k++){const c=k%cols,r=(k/cols|0),e=await d.embedPage(src[i+k]),{width:w,height:h}=src[i+k].getSize(),sc=Math.min((cw-8)/w,(ch-8)/h),dw=w*sc,dh=h*sc;
  sheet.drawPage(e,{x:c*cw+(cw-dw)/2,y:H-(r+1)*ch+(ch-dh)/2,width:dw,height:dh});if(v.b=="yes")sheet.drawRectangle({x:c*cw+1,y:H-(r+1)*ch+1,width:cw-2,height:ch-2,borderWidth:.5,borderColor:L.rgb(.8,.8,.8)})}}
 return[await sv(d,nm(f,`-${n}up.pdf`))]}),
"pdf-booklet":P([S("m","Binding","long edge",["long edge","short edge"]),S("s","Sheet size","A4 landscape",["A4 landscape","Letter landscape"])],async(L,[f],v)=>{const s=await open(f),d=await L.PDFDocument.create(),[W,H]=v.s=="A4 landscape"?[841.89,595.28]:[792,612];
 let idx=s.getPageIndices();const pad=idx.length+(4-idx.length%4)%4;while(idx.length<pad)idx.push(null);
 const order=[];for(let i=0;i<idx.length/2;i++){order.push([idx[idx.length-1-i],idx[i]])}
 for(let i=0;i<order.length;i+=2){const sheet=d.addPage([W,H]);const front=[order[i][0],order[i][1]],back=[order[i+1]?order[i+1][1]:null,order[i+1]?order[i+1][0]:null];
  const put=(page,side)=>{if(page===null||page===undefined)return;const x=side?W/2:0;const w=W/2-6,h=H-12;const e=Promise.resolve()};
  const place=async(page,side)=>{if(page===null||page===undefined)return;const e=await d.embedPage(s.getPage(page)),{width:w,height:h}=s.getPage(page).getSize(),sc=Math.min((W/2-16)/w,(H-16)/h),dw=w*sc,dh=h*sc;sheet.drawPage(e,{x:side*(W/2)+(W/2-dw)/2,y:(H-dh)/2,width:dw,height:dh})};
  await place(front[0],0);await place(front[1],1);
  const bk=d.addPage([W,H]);const put2=async(page,side)=>{if(page===null||page===undefined)return;const e=await d.embedPage(s.getPage(page)),{width:w,height:h}=s.getPage(page).getSize(),sc=Math.min((W/2-16)/w,(H-16)/h),dw=w*sc,dh=h*sc;bk.drawPage(e,{x:side*(W/2)+(W/2-dw)/2,y:(H-dh)/2,width:dw,height:dh})};
  await put2(back[0],0);await put2(back[1],1)}
 return[await sv(d,nm(f,"-booklet.pdf"))]}),
"pdf-to-webp":tool({fs:[PG,N("s","Scale (2 = sharp)",2)],multi:1,run:raster("webp","image/webp")}),
"pdf-to-html":tool({run:async([f])=>{const{text,o}=await textOf(f);const body=o.map((p,i)=>`<section><h2>Page ${i+1}</h2>`+p.items.reduce((acc,it)=>{const sz=it.transform?Math.abs(it.transform[3]):10;const tag=sz>18?"h3":sz>13?"h4":"p";return acc+`<${tag}>${E(it.str)}</${tag}>`},"")+"</section>").join("\n");
 const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${E(f.name)}</title><style>body{font:16px/1.6 Georgia,serif;max-width:44rem;margin:2rem auto;padding:0 1rem;color:var(--ink)}h2{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);border-top:1px solid #d9d6cd;padding-top:1rem}h3,h4,p{margin:.2rem 0}</style></head><body>${body}</body></html>`;
 return[{name:nm(f,".html"),bytes:new Blob([html],{type:"text/html"}),type:"text/html"}]}}),
"pdf-images":tool({run:async(fl)=>{const Js=await J(),o=[];
 for(const f of fl){const d=await Js.getDocument({data:await f.arrayBuffer()}).promise;
  for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),ops=await p.getOperatorList();const seen=new Set();
   for(let k=0;k<ops.fnArray.length;k++){const fn=ops.fnArray[k];if(fn!==Js.OPS.paintImageXObject&&fn!==Js.OPS.paintInlineImageXObject&&fn!==Js.OPS.paintJpegXObject)continue;const id=ops.argsArray[k][0];if(typeof id!=="string"||seen.has(id))continue;seen.add(id);
    let img=null;try{img=p.objs.get(id)}catch(e){}
    if(!img||!img.width)continue;const c=cv(img.width,img.height),x=c.getContext("2d");
    if(img.data){const dd=img.data;const src=new Uint8ClampedArray(dd.length);if(img.kind===3||dd.length===img.width*img.height*4)src.set(dd);else if(img.kind===2||dd.length===img.width*img.height*3){for(let q=0,j=0;q<dd.length;q+=3,j+=4){src[j]=dd[q];src[j+1]=dd[q+1];src[j+2]=dd[q+2];src[j+3]=255}}else{for(let j=0;j<dd.length;j+=4){src[j]=dd[j];src[j+1]=dd[j+1];src[j+2]=dd[j+2];src[j+3]=255}}
     x.putImageData(new ImageData(src,img.width,img.height),0,0)}else if(img.bitmap){x.drawImage(img.bitmap,0,0)}else continue;
    o.push({name:`${nm(f,"")}-p${i}-img${o.length+1}.png`,bytes:await blob(c),type:"image/png"})}}}
 if(!o.length)throw Error("No embedded images found in this file.");return o}}),
"pdf-version":P([],async(L,[f])=>{const b=new Uint8Array(await f.arrayBuffer()),s=new TextDecoder("latin1").decode(b);
 const v=(s.match(/%PDF-(\d\.\d)/)||[])[1]||"unknown";
 return[{rows:[["PDF version",v],["Encrypted",/\/Encrypt\s/.test(s)?"Yes":"No"],["Tagged (accessible)",/\/MarkInfo[\s\S]{0,80}\/Marked\s+true/.test(s)?"Yes":"No"],["Linearized (fast web view)",/^[\s\S]{0,1024}\/Linearized/.test(s)?"Yes":"No"],["Object streams",/\/Type\s*\/ObjStm/.test(s)?"Yes":"No"],["File size",fmtKB(b.length)]]}]}),
"pdf-fonts":P([],async(L,[f])=>{const d=await open(f),fl=fontsOf(d),emb=fl.filter(x=>x.embedded).length;
 return[{rows:[["Fonts found",fl.length],["Embedded",emb],["Not embedded (substituted by the viewer)",fl.length-emb],...fl.slice(0,40).map((x,i)=>[`Font ${i+1}`,x.name+" · "+x.subtype.replace("/","")+(x.embedded?" · embedded":" · not embedded")])]}]}),
"pdf-color-space":P([],async(L,[f])=>{const b=new Uint8Array(await f.arrayBuffer()),s=new TextDecoder("latin1").decode(b);
 const cnt=k=>(s.match(new RegExp("/"+k+"\\b","g"))||[]).length;
 const anns=[...s.matchAll(/\/Subtype\s*\/(Widget|Highlight|Underline|StrikeOut|Text|FreeText|Square|Circle|Line|Ink|Link|Stamp|Popup|Squiggly|Caret|Polygon|PolyLine|FileAttachment|Sound|Movie|Screen|Redact)/g)].map(x=>x[1]);
 const ac={};anns.forEach(a=>ac[a]=(ac[a]||0)+1);
 return[{rows:[["DeviceRGB images",cnt("DeviceRGB")],["DeviceCMYK images",cnt("DeviceCMYK")],["DeviceGray images",cnt("DeviceGray")],["Indexed palettes",cnt("Indexed")],["ICCBased profiles",cnt("ICCBased")],["Separation/DeviceN",cnt("Separation")+cnt("DeviceN")],["Annotations",anns.length],...Object.entries(ac).map(([k,v])=>["Annotation: "+k,v])]}]}),
"pdf-structure":P([],async(L,[f])=>{const d=await open(f),b=new Uint8Array(await f.arrayBuffer()),s=new TextDecoder("latin1").decode(b),objs=d.context.enumerateIndirectObjects().length;
 const fonts=new Set(fontsOf(d).map(x=>x.name));
 const anns=(s.match(/\/Type\s*\/Annot\b/g)||[]).length,imgs=(s.match(/\/Subtype\s*\/Image\b/g)||[]).length;
 return[{rows:[["Version",(s.match(/%PDF-(\d\.\d)/)||[])[1]||"?"],["Pages",d.getPageCount()],["Indirect objects",objs],["Images",imgs],["Fonts",fonts.size],["Annotations",anns],["Attachments",/\/EmbeddedFiles/.test(s)?"yes":"none"],["Encrypted",/\/Encrypt\s/.test(s)?"Yes":"No"],["Tagged",/\/MarkInfo[\s\S]{0,80}\/Marked\s+true/.test(s)?"Yes":"No"],["File size",fmtKB(b.length)]]}]}),
"pdf-size-analyzer":P([],async(L,[f])=>{const d=await open(f),b=new Uint8Array(await f.arrayBuffer());const Lb=PDFLib.PDFName,buckets={Images:0,Fonts:0,"Page content":0,Other:0};let n=0;
 for(const[ref,obj]of d.context.enumerateIndirectObjects()){n++;const t=obj?.dict?.get?.(Lb.of("Subtype"))?.asString?.()||"";const ty=obj?.dict?.get?.(Lb.of("Type"))?.asString?.()||"";const len=obj?.contents?.length||0;
  if(t==="/Image")buckets.Images+=len;else if(ty==="/Font"||t==="/Type1C"||t==="/CIDFontType0C"||t==="/OpenType")buckets.Fonts+=len;else if(ty==="/Page"||t==="/Form")buckets["Page content"]+=len;else buckets.Other+=len}
 const total=Object.values(buckets).reduce((a,c)=>a+c,0)||1;
 return[{rows:[["File size",fmtKB(b.length)],["Objects",n],...Object.entries(buckets).map(([k,v])=>[k,fmtKB(v)+` (${Math.round(v/total*100)}%)`])]}]}),
"pdf-compress":P([{k:"m",l:"Mode",v:"balanced",o:["balanced","strong (images become JPEG)"],arl:"الوضع",arO:{balanced:"متوازن","strong (images become JPEG)":"قوي (تتحول الصور إلى JPEG)"}},{k:"q",l:"JPEG quality (strong mode)",v:72,arl:"جودة JPEG (الوضع القوي)"},{k:"s",l:"Image quality level (strong mode)",v:"standard",o:["high","standard","small"],arl:"جودة الصور في الوضع القوي",arO:{high:"عالية",standard:"متوسطة",small:"صغيرة"}}],async(L,fl,v)=>{
 const outs=[],rowsOut=[];
 for(const f of fl){const before=(await f.arrayBuffer()).byteLength;
  const sizeTag=(was,now)=>{const pct=Math.round(Math.abs(1-now/was)*100);return now<=was?_ar(pct+"% smaller",pct+"% أصغر"):_ar(pct+"% bigger",pct+"% أكبر")};
  if(v.m=="balanced"){const d=await open(f);const out=await d.save({useObjectStreams:true,addDefaultPage:false});
   outs.push({name:nm(f,"-compressed.pdf"),bytes:out,type:"application/pdf"});rowsOut.push([f.name,`${fmtKB(before)} → ${fmtKB(out.length)} (${sizeTag(before,out.length)})`]);continue}
  const Js=await J(),src=await Js.getDocument({data:await f.arrayBuffer()}).promise,d=await L.PDFDocument.create();
  for(let i=1;i<=src.numPages;i++){const p=await src.getPage(i),vp=p.getViewport({scale:v.s=="high"?2:v.s=="small"?1.1:1.5}),c=cv(vp.width,vp.height),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:vp}).promise;
   const jpg=new Uint8Array(await(await new Promise(r=>c.toBlob(r,"image/jpeg",+v.q/100))).arrayBuffer());const im=await d.embedJpg(jpg);const pg0=d.addPage([vp.width,vp.height]);pg0.drawImage(im,{x:0,y:0,width:vp.width,height:vp.height})}
  const out=await d.save();outs.push({name:nm(f,"-small.pdf"),bytes:out,type:"application/pdf"});
  rowsOut.push([f.name,`${fmtKB(before)} → ${fmtKB(out.length)} (${sizeTag(before,out.length)})`])}
 if(v.m!="balanced")rowsOut.push([document.documentElement.lang==="ar"?"ملاحظة":"Note",document.documentElement.lang==="ar"?"الوضع القوي بيحوّل الصفحات لصور، فالنص مش هيتحدد بعد كده.":"Strong mode turns pages into images, so text is no longer selectable."]);
 return[...outs,{rows:rowsOut}]},{multi:1,when:v=>({q:v.m=="balanced",s:v.m=="balanced"})}),
"pdf-attachments":P([],async(L,[f])=>{const Js=await J(),d=await Js.getDocument({data:await f.arrayBuffer()}).promise;const at=await d.getAttachments();const o=[];const list=[];
 for(const[k,v]of Object.entries(at||{})){const bytes=v.content;o.push({name:v.filename||k,bytes:new Blob([bytes]),type:"application/octet-stream"});list.push([v.filename||k,fmtKB(bytes.length)])}
 if(!o.length)throw Error("This PDF has no embedded files.");return[...o,{rows:list}]}),
"pdf-compare":tool({html:`<div class="grid"><label>First PDF<input type="file" id="f" accept=".pdf,application/pdf"></label><label>Second PDF<input type="file" id="f2" accept=".pdf,application/pdf"></label></div><div class="grid" id="fl"></div>`,fs:[N("s","Render scale",1)],btn:"Compare",run:async(fl,v,el)=>{const a=$("#f",el).files[0],b=$("#f2",el).files[0];if(!a||!b)throw Error("Pick both PDFs first.");
 const Js=await J(),d1=await Js.getDocument({data:await a.arrayBuffer()}).promise,d2=await Js.getDocument({data:await b.arrayBuffer()}).promise;
 const n=Math.max(d1.numPages,d2.numPages),scores=[],outs=[];
 for(let i=1;i<=n;i++){const rp=async d=>{if(i>d.numPages)return null;const p=await d.getPage(i),vp=p.getViewport({scale:v.s=="high"?2:v.s=="small"?1.1:1.5}),c=cv(vp.width,vp.height),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:vp}).promise;return c};
  const c1=await rp(d1),c2=await rp(d2);if(!c1||!c2){scores.push([`Page ${i}`,c1?"only in first":"only in second"]);continue}
  const W=Math.min(c1.width,c2.width),H=Math.min(c1.height,c2.height),g1=cv(W,H).getContext("2d"),g2=cv(W,H).getContext("2d");g1.drawImage(c1,0,0);g2.drawImage(c2,0,0);
  const a1=g1.getImageData(0,0,W,H).data,a2=g2.getImageData(0,0,W,H).data,diff=cv(W,H),dx=diff.getContext("2d"),out=dx.createImageData(W,H);let ch=0;
  for(let q=0;q<a1.length;q+=4){const d=Math.abs(a1[q]-a2[q])+Math.abs(a1[q+1]-a2[q+1])+Math.abs(a1[q+2]-a2[q+2]);if(d>30){ch++;out.data[q]=255;out.data[q+1]=40;out.data[q+2]=120;out.data[q+3]=255}else{const g=(a1[q]+a1[q+1]+a1[q+2])/3;out.data[q]=out.data[q+1]=out.data[q+2]=g*.35+150;out.data[q+3]=255}}
  dx.putImageData(out,0,0);const pct=Math.round(ch/(W*H)*1000)/10;scores.push([`Page ${i}`,pct+"% changed"]);if(pct>0)outs.push({name:`diff-page-${i}.png`,bytes:await blob(diff),type:"image/png"})}
 return[...outs,{rows:scores}]}}),
"pdf-protect":P([S("p","Open password",""),S("o","Owner password (optional)",""),S("pr","Allow printing","yes",["yes","no"]),S("cp","Allow copying","no",["no","yes"])],async(L,[f],v)=>{if(!v.p&&!v.o)throw Error("Type a password first.");const d=await open(f);
 d.encrypt({userPassword:v.p||undefined,ownerPassword:v.o||v.p,permissions:{printing:v.pr=="yes"?"highResolution":undefined,modifying:false,copying:v.cp=="yes",annotating:false,fillForms:false}});
 const out=await d.save();return[{name:nm(f,"-protected.pdf"),bytes:out,type:"application/pdf",rows:[["Protection","AES encrypted"],["Opens with",v.p?"your password":"no password (owner password only)"],["Copying",v.cp],["Printing",v.pr]]}]}),
"pdf-restrict":P([S("o","Owner password",""),S("pr","Allow printing","no",["no","yes"]),S("cp","Allow copying","no",["no","yes"]),S("ed","Allow editing","no",["no","yes"])],async(L,[f],v)=>{const d=await open(f);
 d.encrypt({ownerPassword:v.o||"piclabs",permissions:{printing:v.pr=="yes"?"highResolution":undefined,modifying:v.ed=="yes",copying:v.cp=="yes",annotating:v.ed=="yes",fillForms:v.ed=="yes"}});
 return[{name:nm(f,"-restricted.pdf"),bytes:await d.save(),type:"application/pdf",rows:[["Opens without a password","yes"],["Printing",v.pr],["Copying",v.cp],["Editing",v.ed],["Note","Restrictions stop casual copying in viewer apps. They are not encryption of the content."]]}]}),
"pdf-change-password":P([S("old","Current password (if locked)",""),S("p","New password",""),S("o","New owner password (optional)","")],async(L,[f],v)=>{const b=await f.arrayBuffer();let d;try{d=await L.PDFDocument.load(b,{password:v.old||undefined,ignoreEncryption:!v.old})}catch(e){throw Error("Could not open it. If the file has a password, type it in the first field.")}
 if(!v.p&&!v.o)throw Error("Type a new password first.");d.encrypt({userPassword:v.p||undefined,ownerPassword:v.o||v.p,permissions:{printing:"highResolution",modifying:true,copying:true,annotating:true,fillForms:true}});
 return[{name:nm(f,"-new-password.pdf"),bytes:await d.save(),type:"application/pdf",rows:[["New password",v.p?"set":"none (owner only)"]]}]}),
"pdf-redact":tool({html:`<p class="msg" style="color:var(--mute)">Everything you black out is removed for good: each page is re-rendered and the text layer is dropped, so nothing can be copied out from under the boxes.</p>`,fs:[S("q","Find text to black out (optional)",""),S("b","Black out by search","yes",["yes","no"])],btn:"Redact & flatten",run:async(fl,v)=>{const Js=await J(),Lb=await L(),d=await Lb.PDFDocument.create();let hits=0;
 for(const f of fl){const src=await Js.getDocument({data:await f.arrayBuffer()}).promise;
  for(let i=1;i<=src.numPages;i++){const p=await src.getPage(i),vp=p.getViewport({scale:2}),c=cv(vp.width,vp.height),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);await p.render({canvasContext:x,viewport:vp}).promise;
   if(v.b=="yes"&&v.q.trim()){const t=await p.getTextContent(),q=v.q.trim().toLowerCase();const boxes=[];let line="",items=[];
    const flush=()=>{const s=line.toLowerCase();let idx=s.indexOf(q);while(idx>=0){let pos=0;for(const it of items){const w=it.width||0;const start=pos,end=pos+it.str.length;if(end>idx&&start<idx+q.length)boxes.push(it);pos=end}idx=s.indexOf(q,idx+q.length)}line="";items=[]};
    for(const it of t.items){if(it.hasEOL){line+=it.str;items.push(it);flush()}else{line+=it.str;items.push(it)}}flush();
    for(const it of boxes){const tr=Js.Util.transform(vp.transform,it.transform),h=Math.hypot(tr[2],tr[3]),w=it.width*vp.scale;x.fillStyle="#000";x.fillRect(tr[4]-1,tr[5]-h-1,w+2,h+3);hits++}}
   const jpg=new Uint8Array(await(await new Promise(r=>c.toBlob(r,"image/jpeg",.9))).arrayBuffer()),im=await d.embedJpg(jpg),np=d.addPage([vp.width,vp.height]);np.drawImage(im,{x:0,y:0,width:vp.width,height:vp.height})}}
 return[{name:"redacted.pdf",bytes:await d.save(),type:"application/pdf",rows:[["Pages",d.getPageCount()],["Text hits blacked out",hits],["Text layer","removed (image only)"]]}]}}),
"text-to-pdf":tool({accept:".txt,.md,text/plain",html:`<div class="grid" id="fl"></div><label style="display:block;margin:10px 0">Or paste text<textarea id="ta" rows="6" spellcheck="false" placeholder="Paste text here…"></textarea></label>`,fs:[N("z","Font size",11),S("t","Page size","A4",["A4","Letter"]),N("m","Margin (points)",54)],btn:"Make PDF",run:async(fl,v,el)=>{const pasted=$("#ta",el).value;let text=fl.length?await fl[0].text():pasted;if(!text.trim())throw Error("Pick a file or paste some text.");
 const Lb=await L(),d=await Lb.PDFDocument.create(),ft=await d.embedFont(Lb.StandardFonts.Helvetica),[W,H]=v.t=="A4"?[595.28,841.89]:[612,792],m=+v.m,z=+v.z,lh=z*1.5;
 const af=(window.AR&&AR.has(text))?await window.ensureArFont(d):null;
 let page=d.addPage([W,H]),y=H-m;
 const emit=(t)=>{if(y<m+z){page=d.addPage([W,H]);y=H-m}
  if(af)AR.drawPdf(page,{text:t,x:m,y:y,size:z,af:af,lf:ft,color:Lb.rgb(.07,.07,.07),align:"auto",boxW:W-2*m,LB:Lb});
  else page.drawText(win(t),{x:m,y:y-z,size:z,font:ft});
  y-=lh};
 if(af){
  const measure=(t,s,k)=>{const f=k==="ar"?af:ft;try{return f.widthOfTextAtSize(t,s)}catch(e){return t.length*s*.5}};
  for(const para of text.replace(/\r/g,"").split("\n")){for(const line of AR.wrap(para,z,measure,W-2*m))emit(line)}
 }else{
 for(const raw of text.replace(/\r/g,"").split("\n")){const words=raw.split(/\s+/);let line="";
  if(!words[0]){emit("");continue}
  for(const w of words){const cand=line?line+" "+w:w;if(ft.widthOfTextAtSize(win(cand),z)>W-2*m&&line){emit(line);line=w}else line=cand}
  if(line)emit(line)}}
 return[await sv(d,(fl[0]?nm(fl[0],""):"text")+".pdf")]}}),
"html-to-pdf":tool({accept:".html,.htm,text/html",html:`<label style="display:block;margin:10px 0">Or paste HTML<textarea id="ta" rows="6" spellcheck="false" placeholder="<h1>Hello</h1>"></textarea></label>`,btn:"Open print view",run:async(fl,v,el)=>{let html=fl.length?await fl[0].text():$("#ta",el).value;if(!html.trim())throw Error("Pick an HTML file or paste some HTML.");
 const doc=new DOMParser().parseFromString(html,"text/html");doc.querySelectorAll("script,iframe,object,embed,link,meta[http-equiv],form").forEach(n=>n.remove());doc.querySelectorAll("*").forEach(n=>{[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/javascript:/i.test(a.value))n.removeAttribute(a.name)})});
 printDoc(doc.title||"Document",doc.body.innerHTML);return[{rows:[["Output","Opened the print dialog"],["Scripts","removed"],["Next","Choose Save as PDF in the print dialog."]]}]}}),
"markdown-to-pdf":tool({accept:".md,.markdown,text/plain",html:`<label style="display:block;margin:10px 0">Or paste Markdown<textarea id="ta" rows="6" spellcheck="false"></textarea></label>`,btn:"Make PDF",run:async(fl,v,el)=>{const md=fl.length?await fl[0].text():$("#ta",el).value;if(!md.trim())throw Error("Pick a Markdown file or paste some text.");
 const Lb=await L();
 return[await sv(await blocksToPdf(Lb,mdBlocks(md),{}),(fl[0]?nm(fl[0],""):"markdown")+".pdf")]}}),
"docx-to-pdf":P([S("t","Page size","A4",["A4","Letter"])],async(L,[f],v)=>{await load("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js","mammoth");
 const {value:html}=await mammoth.convertToHtml({arrayBuffer:await f.arrayBuffer()});
 const doc=new DOMParser().parseFromString(html,"text/html");
 const blocks=[...doc.body.children].map(n=>({tag:n.tagName.toLowerCase(),text:n.textContent.trim()})).filter(b=>b.text);
 return[await sv(await blocksToPdf(L,blocks,{size:v.t}),nm(f,".pdf"))]},{accept:".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"}),
"pptx-to-pdf":P([],async(L,[f])=>{await load("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","JSZip");
 const zip=await JSZip.loadAsync(await f.arrayBuffer());const names=Object.keys(zip.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>(+a.match(/\d+/)[0])-(+b.match(/\d+/)[0]));
 if(!names.length)throw Error("No slides found. Is this a .pptx file?");
 const d=await L.PDFDocument.create(),reg=await d.embedFont(L.StandardFonts.Helvetica),bold=await d.embedFont(L.StandardFonts.HelveticaBold);
 for(const n of names){const xml=await zip.file(n).async("string");const doc=new DOMParser().parseFromString(xml,"application/xml");
  const paras=[...doc.getElementsByTagName("a:p")].map(p=>({text:[...p.getElementsByTagName("a:t")].map(t=>t.textContent).join(""),size:+( [...p.getElementsByTagName("a:rPr")][0]?.getAttribute("sz")||2000)/100})).filter(p=>p.text.trim());
  const page=d.addPage([720,405]);
  let y=340;paras.forEach((p,i)=>{const sz=Math.min(34,Math.max(10,p.size*.6))*(i===0?1.5:1);const words=win(p.text).split(/\s+/);let line="";const emit=t=>{page.drawText(t,{x:44,y:y-sz,size:sz,font:i===0?bold:reg});y-=sz*1.3};
   for(const w of words){const c=line?line+" "+w:w;if((i===0?bold:reg).widthOfTextAtSize(c,sz)>632&&line){emit(line);line=w}else line=c}if(line)emit(line);y-=8})}
 return[await sv(d,nm(f,".pdf"))]},{accept:".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"}),
"pdf-viewer":tool({run:async([f],v,el)=>{const Js=await J(),doc=await Js.getDocument({data:await f.arrayBuffer()}).promise;
 el.className="stage live";el.innerHTML=`<div class="edbar" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px"><button id="prev">‹</button><span id="pgno">1 / ${doc.numPages}</span><button id="next">›</button><button id="zo">−</button><span id="zl">100%</span><button id="zi">+</button><input id="q" placeholder="Search text…" style="max-width:220px"><span id="hits" class="msg" style="margin:0"></span></div><div id="pages"></div>`;
 let z=1.2,cur=1;const wrap=$("#pages",el),hits=$("#hits",el);
 const render=async()=>{wrap.innerHTML="";for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i),vp=p.getViewport({scale:z}),c=cv(vp.width,vp.height);c.style.display="block";c.style.margin="0 auto 12px";c.dataset.pg=i;await p.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;wrap.append(c)}scrollToPage(cur)};
 const scrollToPage=n=>{const c=wrap.querySelector(`canvas[data-pg="${n}"]`);if(c)c.scrollIntoView({block:"start"});$("#pgno",el).textContent=`${n} / ${doc.numPages}`};
 const go=n=>{cur=Math.min(doc.numPages,Math.max(1,n));scrollToPage(cur)};
 $("#prev",el).onclick=()=>go(cur-1);$("#next",el).onclick=()=>go(cur+1);
 $("#zi",el).onclick=()=>{z=Math.min(4,z+.2);$("#zl",el).textContent=Math.round(z/1.2*100)+"%";render()};
 $("#zo",el).onclick=()=>{z=Math.max(.4,z-.2);$("#zl",el).textContent=Math.round(z/1.2*100)+"%";render()};
 $("#q",el).oninput=async e=>{const q=e.target.value.trim().toLowerCase();if(q.length<2){hits.textContent="";return}
  const found=[];for(let i=1;i<=doc.numPages;i++){const t=await(await doc.getPage(i)).getTextContent();const s=t.items.map(x=>x.str).join(" ").toLowerCase();const c=s.split(q).length-1;if(c)found.push(`page ${i}: ${c}`)}
  hits.textContent=found.length?found.join(", "):"no matches"};
 await render();return[]}}),
"pdf-organizer":tool({run:async([f],v,el)=>{const Js=await J(),doc=await Js.getDocument({data:await f.arrayBuffer()}).promise;const pages=[...Array(doc.numPages).keys()].map(i=>({i,rot:0}));
 el.className="stage live";el.innerHTML=`<div class="edbar" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><button data-a="left">Rotate left</button><button data-a="right">Rotate right</button><button data-a="del">Delete</button><button data-a="dup">Duplicate</button><button data-a="up">Move earlier</button><button data-a="down">Move later</button><span class="msg" id="sel" style="margin:0"></span></div><div id="grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px"></div><div class="outs" id="out" style="margin-top:10px"></div>`;
 let sel=new Set();const grid=$("#grid",el);
 const drawGrid=async()=>{grid.innerHTML="";for(const [k,p] of pages.entries()){const pp=await doc.getPage(p.i+1),t=await thumb(pp,150),box=document.createElement("div");box.style.cssText="border:2px solid "+(sel.has(k)?"var(--brand)":"var(--line)")+";border-radius:8px;padding:6px;cursor:pointer;background:var(--panel)";
   t.style.cssText="width:100%;display:block;transform:rotate("+p.rot+"deg)";box.append(t);const lab=document.createElement("div");lab.textContent=`Page ${p.i+1}${p.rot?" · "+p.rot+"°":""}`;lab.style.cssText="font-size:.75rem;text-align:center;color:var(--mute)";box.append(lab);
   box.onclick=()=>{sel.has(k)?sel.delete(k):sel.add(k);$("#sel",el).textContent=sel.size+" selected";drawGrid()};grid.append(box)}};
 const act=async a=>{const idx=[...sel].sort((x,y)=>x-y);if(!idx.length)return $("#sel",el).textContent=PLTXT("Select pages first");
  if(a=="del"){pages.splice(0,pages.length,...pages.filter((p,k)=>!sel.has(k)))}else if(a=="dup"){const add=idx.map(k=>pages[k]);pages.push(...add.map(p=>({...p})))}else if(a=="left"){idx.forEach(k=>pages[k].rot=(pages[k].rot+270)%360)}else if(a=="right"){idx.forEach(k=>pages[k].rot=(pages[k].rot+90)%360)}
  else if(a=="up"||a=="down"){const d=a=="up"?-1:1;const order=a=="up"?idx:[...idx].reverse();for(const k of order){const t=k+d;if(t<0||t>=pages.length)continue;[pages[k],pages[t]]=[pages[t],pages[k]]}}
  sel=new Set();$("#sel",el).textContent="";await drawGrid()};
 el.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>act(b.dataset.a));
 await drawGrid();
 const out=$("#out",el);const btn=document.createElement("button");btn.textContent=PLTXT("Save PDF");btn.onclick=async()=>{try{const Lb=await L(),src=await Lb.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true}),d=await Lb.PDFDocument.create();
   for(const p of pages){const[cp]=await d.copyPages(src,[p.i]);if(p.rot)cp.setRotation(Lb.degrees((cp.getRotation().angle+p.rot)%360));d.addPage(cp)}
   out.innerHTML="";link(out,{name:nm(f,"-organized.pdf"),bytes:await d.save()})}catch(e){out.textContent=PLE(e)}};
 el.append(btn);return[]}}),
"pdf-presentation":tool({run:async([f],v,el)=>{const Js=await J(),doc=await Js.getDocument({data:await f.arrayBuffer()}).promise;
 el.className="stage live";el.innerHTML=`<div id="pwrap" style="position:relative;background:#111;border-radius:10px;overflow:hidden;text-align:center"><canvas id="pc" style="max-width:100%;height:auto"></canvas><div id="pn" style="position:absolute;right:10px;bottom:8px;color:#fff;font:14px monospace;opacity:.8"></div></div><p class="msg" style="color:var(--mute)">Arrow keys or click to move. F for full screen, Esc to leave.</p>`;
 let n=1;const c=$("#pc",el);
 const show=async()=>{const p=await doc.getPage(n),vp=p.getViewport({scale:1.6});c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;$("#pn",el).textContent=`${n} / ${doc.numPages}`};
 const step=d=>{n=Math.min(doc.numPages,Math.max(1,n+d));show()};
 c.onclick=()=>step(1);const key=e=>{if(e.key=="ArrowRight"||e.key==" "||e.key=="PageDown"){step(1);e.preventDefault()}if(e.key=="ArrowLeft"||e.key=="PageUp")step(-1);if(e.key.toLowerCase()=="f"){const w=$("#pwrap",el);(w.requestFullscreen||w.webkitRequestFullscreen)?.call(w)}};
 document.addEventListener("keydown",key);el._cleanup=()=>document.removeEventListener("keydown",key);
 await show();return[]}}),
"pdf-screenshot":tool({fs:[N("s","Render scale (3 = crisp)",3)],run:async([f],v,el)=>{const Js=await J(),doc=await Js.getDocument({data:await f.arrayBuffer()}).promise;
 el.className="stage live";el.innerHTML=`<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px"><button id="prev">‹</button><span id="pgno">1 / ${doc.numPages}</span><button id="next">›</button><span class="msg" style="margin:0">Drag a box on the page to capture it.</span></div><div style="position:relative;display:inline-block"><canvas id="pc"></canvas><div id="selbox" style="position:absolute;border:2px dashed #ff3d81;display:none;pointer-events:none"></div></div><div class="outs" id="out" style="margin-top:8px"></div>`;
 let n=1;const c=$("#pc",el),selbox=$("#selbox",el),out=$("#out",el);
 const show=async()=>{const p=await doc.getPage(n),vp=p.getViewport({scale:v.s=="high"?2:v.s=="small"?1.1:1.5});c.width=vp.width;c.height=vp.height;c.style.maxWidth="100%";await p.render({canvasContext:c.getContext("2d"),viewport:vp}).promise;$("#pgno",el).textContent=`${n} / ${doc.numPages}`};
 $("#prev",el).onclick=()=>{n=Math.max(1,n-1);show()};$("#next",el).onclick=()=>{n=Math.min(doc.numPages,n+1);show()};
 let sx=0,sy=0,drag=false;
 c.onmousedown=e=>{drag=true;const r=c.getBoundingClientRect();sx=(e.clientX-r.left)*c.width/r.width;sy=(e.clientY-r.top)*c.height/r.height;selbox.style.display="block"};
 c.onmousemove=e=>{if(!drag)return;const r=c.getBoundingClientRect(),x=(e.clientX-r.left)*c.width/r.width,y=(e.clientY-r.top)*c.height/r.height;selbox.style.left=Math.min(sx,x)*r.width/c.width+"px";selbox.style.top=Math.min(sy,y)*r.height/c.height+"px";selbox.style.width=Math.abs(x-sx)*r.width/c.width+"px";selbox.style.height=Math.abs(y-sy)*r.height/c.height+"px";selbox.dataset.x=Math.min(sx,x);selbox.dataset.y=Math.min(sy,y);selbox.dataset.w=Math.abs(x-sx);selbox.dataset.h=Math.abs(y-sy)};
 c.onmouseup=async()=>{drag=false;const d=selbox.dataset;if(!d.w||+d.w<5)return;const x=+d.x,y=+d.y,w=+d.w,h=+d.h,cc=cv(w,h);cc.getContext("2d").drawImage(c,x,y,w,h,0,0,w,h);
  out.innerHTML="";link(out,{name:`page-${n}-crop.png`,bytes:await blob(cc),type:"image/png"})};
 await show();return[]}}),
"pdf-sign":tool({html:`<p class="msg" style="color:var(--mute)">Draw your signature below, then click on the page to place it. Drag the placed signature to move it.</p><canvas id="pad" width="600" height="180" style="border:1px dashed var(--line);border-radius:8px;background:var(--panel);max-width:100%;touch-action:none"></canvas><div style="margin:8px 0"><button id="clr">Clear pad</button></div><div class="grid" id="fl"></div>`,fs:[N("z","Signature width (points)",160),S("pg","Page","1")],btn:"Load PDF",run:async(fl,v,el)=>{const f=fl[0];if(!f)throw Error("Pick a PDF first.");
 const pad=$("#pad",el),px=pad.getContext("2d");px.lineWidth=3;px.lineCap="round";px.strokeStyle="#101a4d";let drawing=false,ink=false;
 const pos=e=>{const r=pad.getBoundingClientRect();return[(e.clientX-r.left)*pad.width/r.width,(e.clientY-r.top)*pad.height/r.height]};
 pad.onpointerdown=e=>{drawing=true;ink=true;const[a,b]=pos(e);px.beginPath();px.moveTo(a,b)};
 pad.onpointermove=e=>{if(!drawing)return;const[a,b]=pos(e);px.lineTo(a,b);px.stroke()};
 pad.onpointerup=()=>drawing=false;$("#clr",el).onclick=()=>{px.clearRect(0,0,pad.width,pad.height);ink=false};
 const Js=await J(),doc=await Js.getDocument({data:await f.arrayBuffer()}).promise;const pn=Math.min(doc.numPages,Math.max(1,+v.pg||1));const page=await doc.getPage(pn),vp=page.getViewport({scale:1.4});
 const holder=document.createElement("div");holder.style.cssText="position:relative;display:inline-block;margin-top:10px";
 holder.innerHTML=`<canvas id="sc" width="${vp.width}" height="${vp.height}" style="display:block;border:1px solid var(--line);border-radius:6px;max-width:100%"></canvas>`;
 const sc=$("#sc",holder);await page.render({canvasContext:sc.getContext("2d"),viewport:vp}).promise;el.append(holder);
 const out=document.createElement("div");out.className="outs";el.append(out);
 let placed=null;const paint=()=>{const ctx=sc.getContext("2d");page.render({canvasContext:ctx,viewport:vp}).then(()=>{if(placed){ctx.drawImage(placed.img,placed.x,placed.y,placed.w,placed.h)}})};
 sc.onclick=async e=>{if(!ink)return alert(PLTXT("Draw your signature first."));const r=sc.getBoundingClientRect(),x=(e.clientX-r.left)*sc.width/r.width,y=(e.clientY-r.top)*sc.height/r.height,w=+v.z*vp.scale,h=w*pad.height/pad.width;placed={x:x-w/2,y:y-h/2,w,h,img:pad};paint()};
 const saveBtn=document.createElement("button");saveBtn.textContent=PLTXT("Save signed PDF");saveBtn.style.marginTop="10px";
 saveBtn.onclick=async()=>{if(!placed)return alert(PLTXT("Click on the page to place the signature first."));const Lb=await L(),d=await Lb.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true});const p=d.getPage(pn-1),{height:H}=p.getSize();
  const png=new Uint8Array(await(await new Promise(r=>pad.toBlob(r,"image/png"))).arrayBuffer());const im=await d.embedPng(png);
  p.drawImage(im,{x:placed.x/vp.scale,y:H-placed.y/vp.scale-placed.h/vp.scale,width:placed.w/vp.scale,height:placed.h/vp.scale});
  out.innerHTML="";link(out,{name:nm(f,"-signed.pdf"),bytes:await d.save()})};
 el.append(saveBtn);
 return[]}}),
});
const mdToHtml=md=>{const esc2=s=>E(s);const inline=s=>esc2(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g,"$1<em>$2</em>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2">$1</a>');
 const out=[];let inCode=false,list=null;
 for(const line of md.replace(/\r/g,"").split("\n")){
  if(/^```/.test(line)){if(inCode){out.push("</pre>");inCode=false}else{out.push("<pre>");inCode=true}continue}
  if(inCode){out.push(esc2(line));continue}
  const h=line.match(/^(#{1,6})\s+(.*)$/);const li=line.match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
  if(list&&!li){out.push(list=="ol"?"</ol>":"</ul>");list=null}
  if(h)out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`);
  else if(li){const t=/^\d/.test(li[1])?"ol":"ul";if(list!=t){if(list)out.push(list=="ol"?"</ol>":"</ul>");out.push("<"+t+">");list=t}out.push(`<li>${inline(li[2])}</li>`)}
  else if(/^>\s?/.test(line))out.push(`<blockquote>${inline(line.replace(/^>\s?/,""))}</blockquote>`);
  else if(/^(-{3,}|\*{3,})$/.test(line.trim()))out.push("<hr>");
  else if(!line.trim())out.push("");
  else out.push(`<p>${inline(line)}</p>`)}
 if(list)out.push(list=="ol"?"</ol>":"</ul>");if(inCode)out.push("</pre>");
 return out.join("\n")};
const printDoc=(title,html)=>{const rtl=(()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}})();const css=`@page{margin:18mm}body{font:11.5pt/1.65 Georgia,'Times New Roman',serif;color:#111;max-width:46rem;margin:0 auto}h1,h2,h3{font-family:'Bricolage Grotesque',Helvetica,Arial,sans-serif;line-height:1.2;margin:1.2em 0 .4em}h1{font-size:1.9em}h2{font-size:1.4em}h3{font-size:1.15em}pre{background:#f3f4f6;padding:10px;border-radius:6px;white-space:pre-wrap;font-size:.9em}code{background:#f3f4f6;padding:1px 4px;border-radius:4px}blockquote{border-left:3px solid #d9d6cd;margin:1em 0;padding-left:1em;color:#555}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px}img{max-width:100%}`;
 const w=window.open("","_blank");
 if(w){w.document.write(`<!doctype html><html dir="${rtl?"rtl":"ltr"}" lang="${rtl?"ar":"en"}"><head><meta charset="utf-8"><title>${E(title)}</title><style>${css}</style></head><body>${html}</body></html>`);w.document.close();w.focus();setTimeout(()=>{try{w.print()}catch(e){}},350);return}
 const fr=document.createElement("iframe");fr.style.cssText="position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99;background:var(--panel)";document.body.append(fr);
 const d=fr.contentDocument;d.open();d.write(`<!doctype html><html dir="${rtl?"rtl":"ltr"}" lang="${rtl?"ar":"en"}"><head><meta charset="utf-8"><title>${E(title)}</title><style>${css}</style></head><body>${html}</body></html>`);d.close();setTimeout(()=>{try{fr.contentWindow.print()}catch(e){}},350)};
const editor=flags=>el=>{
 stage(el,`<label>Choose a PDF<input type="file" id="f" accept=".pdf,application/pdf"></label><div id="ed" hidden>
 <div class="edbar" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:10px 0"><button data-m="text">Text</button><button data-m="hl">Highlight</button><button data-m="ul">Underline</button><button data-m="draw">Draw</button><button data-m="box">Redact box</button><button data-m="sign">Sign</button><button data-m="img">Image</button><button id="undo">Undo</button><span style="margin-left:8px">Colour <input type="color" id="col" value="#ffd400" style="width:38px;height:28px;padding:0"></span><span>Size <input type="number" id="sz" value="14" min="6" max="120" style="width:64px"></span><span id="mode" class="msg" style="margin:0;color:var(--brand)">text</span></div>
 <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
  <div id="wrap" style="position:relative;display:inline-block;max-width:100%"><canvas id="bg" style="display:block;border:1px solid var(--line);border-radius:6px;max-width:100%"></canvas><canvas id="ov" style="position:absolute;left:0;top:0;touch-action:none"></canvas></div>
  <div style="min-width:220px;flex:1"><div class="grid" id="fl"></div>${flags.watermark?'<label>Watermark text<input id="wm" value="CONFIDENTIAL"></label>':''}<label>Signature or image file<input type="file" id="sigf" accept="image/*"></label><label>Text to place<input id="txt" value="Approved"></label><button id="save">Save PDF</button><div class="outs" id="out"></div><dl id="res"></dl></div>
 </div></div>`);
 const box=$("#fl",el);mk(box,[{k:"pg",l:"Page",v:1}]);
 const JsP=async()=>{const f=$("#f",el).files[0];if(!f)throw Error("Pick a PDF first.");const Js=await J();return{f,doc:await Js.getDocument({data:await f.arrayBuffer()}).promise}};
 let doc=null,file=null,page=1,scale=1.3,mode="text",anns={},sigImg=null,drawing=null;
 const bg=$("#bg",el),ov=$("#ov",el),ox=ov.getContext("2d");
 const show=async()=>{const p=await doc.getPage(page),vp=p.getViewport({scale});bg.width=vp.width;bg.height=vp.height;ov.width=vp.width;ov.height=vp.height;await p.render({canvasContext:bg.getContext("2d"),viewport:vp}).promise;repaint()};
 const repaint=()=>{ox.clearRect(0,0,ov.width,ov.height);for(const a of anns[page]||[]){paintAnn(a)}};
 const paintAnn=a=>{ox.save();if(a.t=="hl"){ox.globalAlpha=.4;ox.fillStyle=a.c;ox.fillRect(a.x*scale,a.y*scale,a.w*scale,a.h*scale)}
  else if(a.t=="box"){ox.fillStyle="#000";ox.fillRect(a.x*scale,a.y*scale,a.w*scale,a.h*scale)}
  else if(a.t=="ul"){ox.strokeStyle=a.c;ox.lineWidth=2;ox.beginPath();ox.moveTo(a.x*scale,(a.y+a.h)*scale);ox.lineTo((a.x+a.w)*scale,(a.y+a.h)*scale);ox.stroke()}
  else if(a.t=="draw"){ox.strokeStyle=a.c;ox.lineWidth=a.s;ox.beginPath();a.pts.forEach(([x,y],i)=>i?ox.lineTo(x*scale,y*scale):ox.moveTo(x*scale,y*scale));ox.stroke()}
  else if(a.t=="text"||a.t=="sign"){ox.fillStyle=a.c;ox.font=`${a.t=="sign"?"italic ":""}${a.s}px ${a.t=="sign"?"Georgia,serif":"Helvetica,Arial,sans-serif"}`;ox.fillText(a.text,a.x*scale,(a.y+a.s)*scale)}
  else if(a.t=="img"&&a.img){ox.drawImage(a.img,a.x*scale,a.y*scale,a.w*scale,a.h*scale)}ox.restore()};
 const pt=e=>{const r=ov.getBoundingClientRect();return[(e.clientX-r.left)*ov.width/r.width/scale,(e.clientY-r.top)*ov.height/r.height/scale]};
 el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{mode=b.dataset.m;$("#mode",el).textContent=mode});
 ov.onpointerdown=async e=>{if(!doc)return;const[x,y]=pt(e);const c=$("#col",el).value,s=+$("#sz",el).value;const list=anns[page]||(anns[page]=[]);
  if(mode=="text"){list.push({t:"text",x,y,s,c,text:$("#txt",el).value||"Text"})}
  else if(mode=="sign"){list.push({t:"sign",x,y,s:s*1.8,c:"#101a4d",text:$("#txt",el).value||"Signature"})}
  else if(mode=="img"){const f=$("#sigf",el).files[0];if(!f){alert(PLTXT("Choose an image file in the side panel first."));return}sigImg=sigImg||await createImageBitmap(f);list.push({t:"img",x,y,w:120,h:120*sigImg.height/sigImg.width,img:sigImg})}
  else{drawing={t:mode=="hl"?"hl":mode=="ul"?"ul":mode=="box"?"box":"draw",x,y,w:0,h:0,c,s,pts:[[x,y]]};list.push(drawing)}
  repaint()};
 ov.onpointermove=e=>{if(!drawing)return;const[x,y]=pt(e);if(drawing.t=="draw")drawing.pts.push([x,y]);else{drawing.w=x-drawing.x;drawing.h=y-drawing.y}repaint()};
 ov.onpointerup=()=>{if(drawing&&drawing.t!=="draw"){if(drawing.w<0){drawing.x+=drawing.w;drawing.w=-drawing.w}if(drawing.h<0){drawing.y+=drawing.h;drawing.h=-drawing.h}}drawing=null};
 $("#undo",el).onclick=()=>{if(anns[page]?.length){anns[page].pop();repaint()}};
 $("#f",el).onchange=async()=>{try{const r=await JsP();doc=r.doc;file=r.f;page=1;anns={};$("#ed",el).hidden=false;await show();const pgf=$('[data-k="pg"]',el);pgf.max=doc.numPages;pgf.onchange=()=>{page=Math.min(doc.numPages,Math.max(1,+pgf.value));show()}}catch(e){alert(e.message)}};
 $("#save",el).onclick=async()=>{const out=$("#out",el),res=$("#res",el);out.textContent=_ar("Working…","بشتغل…");res.innerHTML="";
  try{const Lb=await L(),d=await Lb.PDFDocument.load(await file.arrayBuffer(),{ignoreEncryption:true}),ft=await d.embedFont(Lb.StandardFonts.Helvetica);
   const emb={};for(const[k,list]of Object.entries(anns))for(const a of list)if(a.t=="img"&&a.img&&!emb[k+a.w]){const c=cv(a.img.width,a.img.height);c.getContext("2d").drawImage(a.img,0,0);emb[k+a.w]=await d.embedPng(new Uint8Array(await(await blob(c)).arrayBuffer()))}
   for(const[k,list]of Object.entries(anns)){const p=d.getPage(+k-1),H=p.getHeight();for(const a of list){
    if(a.t=="hl")p.drawRectangle({x:a.x,y:H-a.y-a.h,width:a.w,height:a.h,color:Lb.rgb(.98,.83,.2),opacity:.45});
    else if(a.t=="box")p.drawRectangle({x:a.x,y:H-a.y-a.h,width:a.w,height:a.h,color:Lb.rgb(0,0,0)});
    else if(a.t=="ul")p.drawLine({start:{x:a.x,y:H-a.y-a.h},end:{x:a.x+a.w,y:H-a.y-a.h},thickness:1.5,color:Lb.rgb(.85,.1,.1)});
    else if(a.t=="draw"){const pts=a.pts;for(let i=1;i<pts.length;i++)p.drawLine({start:{x:pts[i-1][0],y:H-pts[i-1][1]},end:{x:pts[i][0],y:H-pts[i][1]},thickness:a.s/2,color:Lb.rgb(.85,.1,.1)})}
    else if(a.t=="text")p.drawText(win(a.text),{x:a.x,y:H-a.y-a.s,size:a.s,font:ft,color:hexrgb(Lb,a.c)});
    else if(a.t=="sign"){const it=await d.embedFont(Lb.StandardFonts.TimesRomanItalic);p.drawText(win(a.text),{x:a.x,y:H-a.y-a.s,size:a.s,font:it,color:Lb.rgb(.06,.1,.3)})}
    else if(a.t=="img"&&emb[k+a.w])p.drawImage(emb[k+a.w],{x:a.x,y:H-a.y-a.h,width:a.w,height:a.h})}}
   if(flags.watermark){const t=win($("#wm",el).value||"CONFIDENTIAL");for(const p of d.getPages()){const{width:w,height:h}=p.getSize();p.drawText(t,{x:w/2-ft.widthOfTextAtSize(t,48)*.35,y:h/2,size:48,font:ft,rotate:Lb.degrees(45),color:Lb.rgb(.5,.5,.5),opacity:.28})}}
   out.innerHTML="";link(out,{name:nm(file,flags.watermark?"-studio.pdf":"-edited.pdf"),bytes:await d.save()});rows(res,[["Pages",d.getPageCount()],["Annotations",Object.values(anns).reduce((a,l)=>a+l.length,0)]]);
  }catch(e){out.textContent=PLE(e)}};
 return[]};
const hexrgb=(Lb,c)=>{const h=c.replace("#","");return Lb.rgb(parseInt(h.substr(0,2),16)/255,parseInt(h.substr(2,2),16)/255,parseInt(h.substr(4,2),16)/255)};
I["pdf-studio"]=editor({watermark:1});I["pdf-annotate"]=editor({});
})();
