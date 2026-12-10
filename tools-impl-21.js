/* piclabs tools - batch 20: Office conversions (Word, Excel, PowerPoint, PDF) */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const{E,mk,vals}=window.H;
const ARS=()=>(window.AR||{has:()=>false,wrap:()=>[],rtl:()=>false,drawPdf:()=>0});
const ensureArFont=async d=>(window.ensureArFont?window.ensureArFont(d):null);
const _arLang=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const _ar=(en,ar)=>_arLang()?ar:en;
const S=(k,l,v,o)=>({k,l,v,o});
const load=(u,k)=>window[k]?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=()=>no(Error(_ar("Could not load the conversion engine. Check your connection and try again.","تعذّر تحميل محرّك التحويل. تحقّق من الاتصال وحاول مرة أخرى.")));document.head.append(s)});
const LIBU="https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js";
const JSU="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",JSW="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const L=async()=>{await load(LIBU,"PDFLib");return PDFLib};
const J=async()=>{await load(JSU,"pdfjsLib");if(!pdfjsLib.GlobalWorkerOptions.workerSrc||!pdfjsLib.GlobalWorkerOptions.workerSrc.startsWith("blob"))pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([await(await fetch(JSW)).text()],{type:"text/javascript"}));return pdfjsLib};
const sv=async(d,n,type="application/pdf")=>({name:n,bytes:await d.save(),type});
const nm=(f,s)=>f.name.replace(/\.[^.]+$/,"")+s;
const fmtKB=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/pdf"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${fmtKB(b.size)})`;out.append(a);return a};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
/* generic single/multi file tool: pick files, fill fields, press Run */
const tool=o=>el=>{stage(el,`<label>${o.multi?"Choose files":"Choose a file"}<input type="file" id="f" accept="${o.accept||".pdf,application/pdf"}" ${o.multi?"multiple":""}></label><div class="grid" id="fl"></div>${o.html||""}${o.note?`<p class="msg" style="color:var(--mute)">${o.note}</p>`:""}<button id="go">${o.btn||"Run"}</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 const box=$("#fl",el),out=$("#out",el),res=$("#res",el);mk(box,o.fs||[]);
 $("#go",el).onclick=async()=>{res.innerHTML="";out.innerHTML="";const fl=[...$("#f",el).files];if(!fl.length)return out.textContent=_ar("Pick a file first.","اختار ملف الأول.");out.textContent=_ar("Working…","بشتغل…");
  try{const r=await o.run(fl,vals(box,o.fs||[]),el);out.innerHTML="";for(const x of r){if(x.bytes)link(out,x);if(x.rows)rows(res,x.rows);else if(x.text!==undefined)rows(res,[["Result",x.text]])}}catch(e){out.textContent=PLE(e);console.warn("PICLABS "+(e.stack||e))}};
};
const P=(fs,fn,x={})=>tool({fs,...x,run:async(fl,v,el)=>fn(await L(),fl,v,el)});

/* ---------- shared constants ---------- */
const CDN={
 zip:"https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js",                    // global JSZip
 pptx:"https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js",                // global PptxGenJS
 xlsx:"https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"};                // global XLSX
const DOCX_MIME="application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const PPTX_MIME="application/vnd.openxmlformats-officedocument.presentationml.presentation";

/* ---------- shared helpers ---------- */
const ARX=/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g;
/* a text counts as Arabic when Arabic letters are at least 30% of all letters,
   so one Arabic word inside English text keeps the paragraph left to right */
const isAr=t=>{if(!ARS().has(t))return false;const a=(t.match(ARX)||[]).length,l=(t.match(/\p{L}/gu)||[]).length;return a>=l*.3};
const X=s=>String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const xml=s=>new DOMParser().parseFromString(s,"application/xml");

const openPdf=async f=>{const pj=await J();
 try{return await pj.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise}
 catch(e){throw Error(e&&e.name==="PasswordException"?_ar("This PDF is password-protected.","ملف PDF هذا محمي بكلمة مرور."):_ar("Could not read this PDF.","تعذّرت قراءة ملف PDF هذا."))}};
/* render one pdf.js page to a white-background canvas */
const shot=async(pg,dpi)=>{const vp=pg.getViewport({scale:dpi/72}),c=document.createElement("canvas");
 c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);
 await pg.render({canvasContext:c.getContext("2d"),viewport:vp,background:"#fff"}).promise;return c};
const jpg=async c=>new Uint8Array(await(await new Promise(r=>c.toBlob(r,"image/jpeg",.85))).arrayBuffer());

/* ---------- minimal DOCX writer ---------- */
const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const REL="http://schemas.openxmlformats.org/officeDocument/2006/relationships",HDR='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const STYLES=HDR+`<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Arial"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`+
`<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>`+
`<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="36"/><w:szCs w:val="36"/></w:rPr></w:style>`+
`<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="60" w:after="60"/><w:ind w:left="567"/></w:pPr><w:rPr><w:i/><w:iCs/><w:color w:val="595959"/></w:rPr></w:style></w:styles>`;
const rXml=(t,o={})=>{const pr=(o.b?"<w:b/><w:bCs/>":"")+(o.i?"<w:i/><w:iCs/>":"")+(o.sz?`<w:sz w:val="${o.sz}"/><w:szCs w:val="${o.sz}"/>`:"")+(o.rtl?"<w:rtl/>":"");
 return`<w:r>${pr?`<w:rPr>${pr}</w:rPr>`:""}${String(t).split("\n").map(s=>`<w:t xml:space="preserve">${X(s)}</w:t>`).join("<w:br/>")}</w:r>`};
/* pPr child order matters for strict validators: pStyle, pageBreakBefore, bidi, ind */
const pXml=(runs,o={})=>`<w:p><w:pPr>${o.style?`<w:pStyle w:val="${o.style}"/>`:""}${o.pb?"<w:pageBreakBefore/>":""}${o.rtl?"<w:bidi/>":""}${o.ind||""}</w:pPr>${runs.map(r=>rXml(r.t,{...r,rtl:o.rtl,sz:o.sz})).join("")}</w:p>`;
const sect=(w,h,m,hf=m>>1)=>`<w:sectPr><w:pgSz w:w="${w}" w:h="${h}"${w>h?' w:orient="landscape"':""}/><w:pgMar w:top="${m}" w:right="${m}" w:bottom="${m}" w:left="${m}" w:header="${hf}" w:footer="${hf}" w:gutter="0"/></w:sectPr>`;
const pack=async(body,sc,imgs=[],extra=[])=>{const z=new JSZip();
 z.file("[Content_Types].xml",HDR+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>');
 z.file("_rels/.rels",HDR+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="word/document.xml"/></Relationships>`);
 z.file("word/_rels/document.xml.rels",HDR+`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/styles" Target="styles.xml"/>${imgs.map((_,i)=>`<Relationship Id="rI${i+1}" Type="${REL}/image" Target="media/image${i+1}.jpeg"/>`).join("")}${extra.map(x=>`<Relationship Id="${x.rid}" Type="${REL}/image" Target="media/${x.rid}.jpeg"/>`).join("")}</Relationships>`);
 z.file("word/styles.xml",STYLES);
 z.file("word/document.xml",HDR+`<w:document ${NS}><w:body>${body}${sc}</w:body></w:document>`);
 imgs.forEach((b,i)=>z.file(`word/media/image${i+1}.jpeg`,b));
 extra.forEach(x=>z.file(`word/media/${x.rid}.jpeg`,x.bytes));
 return z.generateAsync({type:"uint8array",compression:"DEFLATE"})};
const inlinePic=(rid,id,cx,cy)=>`<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Page ${id}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="page${id}.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`;

/* ---------- PDF text -> paragraphs ---------- */
const pgText=tc=>tc.items.map(i=>i.str+(i.hasEOL?"\n":"")).join("").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
const layout=tc=>{
 const it=tc.items.filter(i=>i.str&&i.transform).map(i=>({s:i.str.replace(/[\uFB50-\uFDFF\uFE70-\uFEFF]+/g,m=>m.normalize("NFKC")),x:i.transform[4],y:i.transform[5],w:i.width||0,h:Math.hypot(i.transform[2],i.transform[3])||i.height||10}));
 it.sort((a,b)=>b.y-a.y);
 const rows=[];
 for(const t of it){const r=rows[rows.length-1];if(r&&Math.abs(r.y-t.y)<=Math.max(2,.4*Math.min(r.h,t.h)))r.it.push(t);else rows.push({y:t.y,h:t.h,it:[t]})}
 const lines=rows.map(r=>{r.it.sort((a,b)=>a.x-b.x);
  const rtl=isAr(r.it.map(t=>t.s).join(""));if(rtl)r.it.reverse(); /* Arabic: rightmost item is logically first */
  let s="",prev;
  for(const t of r.it){if(prev){const gap=rtl?prev.x-(t.x+t.w):t.x-(prev.x+prev.w);
    if(gap>.15*Math.min(t.h,prev.h)&&!/\s$/.test(s)&&!/^\s/.test(t.s))s+=" "}
   s+=t.s;prev=t}
  return{s:s.replace(/\s+/g," ").trim(),rtl,y:r.y,x0:Math.min(...r.it.map(t=>t.x)),x1:Math.max(...r.it.map(t=>t.x+t.w)),h:Math.max(...r.it.map(t=>t.h))}}).filter(l=>l.s);
 if(!lines.length)return[];
 const med=a=>[...a].sort((p,q)=>p-q)[a.length>>1],mw=med(lines.map(l=>l.x1-l.x0)),mh=med(lines.map(l=>l.h)),out=[];
 let cur;
 lines.forEach((l,i)=>{const p=lines[i-1];
  /* new paragraph: big vertical gap, size or direction change, previous line clearly short, or a list marker */
  const brk=!p||p.y-l.y>1.6*Math.max(p.h,l.h)||Math.abs(p.h-l.h)>.15*p.h||p.rtl!==l.rtl||p.x1-p.x0<.8*mw||/^([•▪●◦○■*–-]|\d+[.)])\s/.test(l.s);
  if(brk)out.push(cur={t:l.s,rtl:l.rtl,h:l.h});else{cur.t+=" "+l.s;cur.h=Math.max(cur.h,l.h)}});
 return out.map(p=>({t:p.t,rtl:p.rtl,sz:Math.min(56,Math.max(16,Math.round(p.h*2))),b:p.h>=1.25*mh&&p.t.length<150}))};


/* ---------- layout-aware DOCX (beta): rebuild the page from its own geometry ---------- */
const OP=()=>{try{return (window.pdfjsLib&&window.pdfjsLib.OPS)||{}}catch(e){return{}}};
const MM=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const AP=(m,x,y)=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const hx=c=>"#"+c.map(v=>Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,"0")).join("").toUpperCase();
const BOLDF=/bold|black|heavy|semib|demi/i,ITALF=/italic|oblique/i;
const med=a=>{const b=[...a].sort((p,q)=>p-q);return b.length?b[b.length>>1]:0};
/* colours, ruling segments and filled boxes for one page, in page space */
const pageInk=async pg=>{
 const O=OP();if(!O.save)return{cols:[],segs:[],boxes:[]};
 let ops;try{ops=await pg.getOperatorList()}catch(e){return{cols:[],segs:[],boxes:[]}}
 const fn=ops.fnArray,ar=ops.argsArray;
 let ctm=[1,0,0,1,0,0];const stk=[];let fill=[0,0,0];
 const cols=[],segs=[],boxes=[];let subs=[];
 const mv=(x,y)=>subs.push({pts:[[x,y]],closed:false});
 const ln=(x,y)=>{const sp=subs[subs.length-1];if(sp)sp.pts.push([x,y]);else mv(x,y)};
 const cl=()=>{const sp=subs[subs.length-1];if(sp)sp.closed=true};
 const rc=(x,y,w,h)=>subs.push({pts:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],closed:true});
 const emit=filled=>{
  if(subs.length===1&&filled&&subs[0].closed){
   const p=subs[0].pts.map(q=>AP(ctm,q[0],q[1]));
   const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
   if(x1-x0>2&&y1-y0>2)boxes.push({x0,x1,y0,y1,col:hx(fill)});
  }
  for(const sp of subs){
   const p=sp.pts.map(q=>AP(ctm,q[0],q[1]));
   const q=sp.closed&&p.length>2?p.concat([p[0]]):p;
   for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i];
    if(Math.abs(a[1]-b[1])<1.2&&Math.abs(a[0]-b[0])>1.5)segs.push({h:1,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y:a[1]});
    else if(Math.abs(a[0]-b[0])<1.2&&Math.abs(a[1]-b[1])>1.5)segs.push({h:0,x:a[0],y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])});
   }
  }
  subs=[];
 };
 /* constructPath: args are the op codes, then one flat number array per subpath */
 const sub=a=>{
  const fns=a[0]||[];
  for(const flat of a.slice(1)){
   if(!Array.isArray(flat))continue;
   let j=0;
   for(const f of fns){
    if(f===O.rectangle){rc(flat[j],flat[j+1],flat[j+2],flat[j+3]);j+=4}
    else if(f===O.moveTo){mv(flat[j],flat[j+1]);j+=2}
    else if(f===O.lineTo){ln(flat[j],flat[j+1]);j+=2}
    else if(f===O.curveTo||f===O.curveTo3){ln(flat[j+4],flat[j+5]);j+=6}
    else if(f===O.curveTo2){ln(flat[j+2],flat[j+3]);j+=4}
    else if(f===O.closePath)cl();
   }
  }
 };
 for(let i=0;i<fn.length;i++){const f=fn[i],a=ar[i];
  if(f===O.save)stk.push(ctm.slice());
  else if(f===O.restore)ctm=stk.pop()||ctm;
  else if(f===O.transform)ctm=MM(ctm,a);
  else if(f===O.setFillRGBColor)fill=[a[0]/255,a[1]/255,a[2]/255];
  else if(f===O.setFillGray)fill=[a[0],a[0],a[0]];
  else if(f===O.setFillCMYKColor)fill=[(1-a[0])*(1-a[3]),(1-a[1])*(1-a[3]),(1-a[2])*(1-a[3])];
  else if(f===O.moveTo)mv(a[0],a[1]);
  else if(f===O.lineTo)ln(a[0],a[1]);
  else if(f===O.curveTo||f===O.curveTo3)ln(a[4],a[5]);
  else if(f===O.curveTo2)ln(a[2],a[3]);
  else if(f===O.closePath)cl();
  else if(f===O.rectangle)rc(a[0],a[1],a[2],a[3]);
  else if(f===O.constructPath)sub(a);
  else if(f===O.fill||f===O.eoFill||f===O.fillStroke||f===O.eoFillStroke||f===O.closeFillStroke||f===O.closeEOFillStroke){emit(true);subs=[]}
  else if(f===O.stroke||f===O.closeStroke){emit(false);subs=[]}
  else if(f===O.endPath)subs=[];
  else if(f===O.showText||f===O.showSpacedText)cols.push(hx(fill));
 }
 return{cols,segs,boxes};
};
const runXml=(r,o)=>`<w:r>${(r.b||r.i||r.sz||r.col||o.rtl)?`<w:rPr>${r.b?"<w:b/><w:bCs/>":""}${r.i?"<w:i/><w:iCs/>":""}${r.col&&r.col!=="#000000"?`<w:color w:val="${r.col.replace("#","")}"/>`:""}${r.sz?`<w:sz w:val="${r.sz}"/><w:szCs w:val="${r.sz}"/>`:""}${o.rtl?"<w:rtl/>":""}</w:rPr>`:""}<w:t xml:space="preserve">${X(r.t)}</w:t></w:r>`;
const paraXml=(p,o)=>`<w:p><w:pPr>${p.style?`<w:pStyle w:val="${p.style}"/>`:""}${p.rtl?"<w:bidi/>":""}${p.before||p.after?`<w:spacing w:before="${p.before||0}" w:after="${p.after||0}" w:line="240" w:lineRule="auto"/>`:`<w:spacing w:before="0" w:after="60" w:line="240" w:lineRule="auto"/>`}${p.ind||""}${p.jc?`<w:jc w:val="${p.jc}"/>`:""}</w:pPr>${p.runs.map(r=>runXml(r,{rtl:p.rtl})).join("")}</w:p>`;
const cellXml=(cell,borders)=>`<w:tc><w:tcPr><w:tcW w:w="${cell.w}" w:type="dxa"/>${cell.col&&cell.col!=="#FFFFFF"?`<w:shd w:val="clear" w:color="auto" w:fill="${cell.col.replace("#","")}"/>`:""}${borders?`<w:tcBorders>${borders}</w:tcBorders>`:""}<w:vAlign w:val="top"/></w:tcPr>${cell.p?paraXml(cell.p,{}):`<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>`}</w:tc>`;
const tableXml=(rows,bounds,rtl)=>{
 const grid=bounds.slice(1).map((b,i)=>`<w:gridCol w:w="${Math.round((b-bounds[i])*20)}"/>`).join("");
 const line=`<w:top w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:left w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:right w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="808080"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="808080"/>`;
 return `<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/>${rtl?'<w:bidiVisual/>':''}<w:tblBorders>${line}</w:tblBorders><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="90" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="90" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid>${grid}</w:tblGrid>${rows.map(r=>`<w:tr>${r.cells.map(c=>cellXml(c)).join("")}</w:tr>`).join("")}</w:tbl>`;
};
/* reading order for an RTL segment: reverse the blocks, but keep a run of digits or latin
   (and the punctuation between them) in its own left-to-right order */
const rtlOrder=seg=>{
 const asc=[...seg].sort((a,b)=>a.x-b.x),chunks=[];
 for(const t of asc){
  const ltr=!/[\u0600-\u06FF]/.test(t.s);
  const last=chunks[chunks.length-1];
  if(last&&last.ltr&&ltr)last.it.push(t);else chunks.push({ltr,it:[t]});
 }
 const out=[];
 for(const c of chunks.reverse())for(const t of c.it)out.push(t);
 /* a sentence-final full stop or comma the producer stored first belongs at the end */
 while(out.length>1&&/^[\s.،,؛;:!?\u066B\u066C\u066A\u061F]+$/.test(out[0].s)){
  const t=out.shift();out.push(t);
 }
 return out;
};
/* one PDF page -> body XML: paragraphs, real tables, columns; page size in twips */
/* pictures painted on the page: their placement box in page space, and their pixels as JPEG */
const pageImages=async pg=>{
 const O=OP();if(O.paintImageXObject==null)return[];
 let ops;try{ops=await pg.getOperatorList()}catch(e){return[]}
 const fn=ops.fnArray,ar=ops.argsArray,objs=pg.objs||{};
 try{const c0=await shot(pg,50);c0.width=c0.height=0}catch(e){}
 const grab=id=>new Promise(res=>{let done=false;const fin=v=>{if(!done){done=true;res(v||null)}};
  try{const v=objs.get(id);if(v&&(v.width||v.w))return fin(v)}catch(e){}
  try{objs.get(id,fin)}catch(e){fin(null)}
  setTimeout(()=>fin(null),4000)});
 const boxOf=m=>{const p=[[0,0],[1,0],[1,1],[0,1]].map(q=>AP(m,q[0],q[1]));
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);
  return{x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}};
 const toJpg=img=>{
  try{
   const w=img.width||img.w|0,h=img.height||img.h|0;
   if(!w||!h||w<10||h<10||w*h>4e7)return null;
   const c=document.createElement("canvas");c.width=w;c.height=h;
   const g=c.getContext("2d"),d=img.data;
   if(d&&d.length){
    const id=g.createImageData(w,h),o=id.data;
    if(img.kind===1||d.length*8===w*h){
     const per=(w+7)>>3;
     for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const by=d[y*per+(x>>3)]||0,on=(by>>(7-(x&7)))&1,v=on?0:255,q=(y*w+x)*4;
      o[q]=o[q+1]=o[q+2]=v;o[q+3]=255;
     }
    }else if(d.length>=w*h*4)o.set(d.subarray(0,w*h*4));
    else if(d.length>=w*h*3)for(let i=0,j=0;i<w*h;i++){o[i*4]=d[j++];o[i*4+1]=d[j++];o[i*4+2]=d[j++];o[i*4+3]=255}
    else for(let i=0;i<w*h;i++){const v=d[i];o[i*4]=o[i*4+1]=o[i*4+2]=v;o[i*4+3]=255}
    g.putImageData(id,0,0);
   }else if(img.bitmap&&(img.bitmap.width||img.bitmap.height))g.drawImage(img.bitmap,0,0,w,h);
   else return null;
   const url=c.toDataURL("image/jpeg",.86),b=atob(url.slice(url.indexOf(",")+1));
   const u8=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u8[i]=b.charCodeAt(i);
   c.width=c.height=0;
   return u8.length>200?u8:null;
  }catch(e){return null}
 };
 let ctm=[1,0,0,1,0,0];const stk=[],out=[];
 for(let i=0;i<fn.length;i++){
  const f=fn[i],a=ar[i];
  if(f===O.save)stk.push(ctm.slice());
  else if(f===O.restore)ctm=stk.pop()||ctm;
  else if(f===O.transform)ctm=MM(ctm,a);
  else if(f===O.paintImageXObject||f===O.paintJpegXObject){
   const img=await grab(a[0]);
   if(!img)continue;
   const jpg=toJpg(img);
   if(jpg)out.push({...boxOf(ctm),jpg})
  }else if(f===O.paintInlineImageXObject){
   const jpg=toJpg(a[0]);if(jpg)out.push({...boxOf(ctm),jpg});
  }else if(f===O.paintImageXObjectRepeat){
   const img=await grab(a[0]);if(!img)continue;
   const jpg=toJpg(img),pos=a[3]||[],sx=a[1]||1,sy=a[2]||1;
   for(let k=0;k+1<pos.length;k+=2){
    const m=MM(ctm,[1/sx,0,0,1/sy,pos[k],pos[k+1]]);
    if(jpg)out.push({...boxOf(m),jpg});
   }
  }
 }
 return out;
};
let IMGN=900;
const imgPara=(im,add,ctx)=>{
 const wpt=im.x1-im.x0,hpt=im.y1-im.y0;
 if(wpt<6||hpt<6)return"";
 const maxTw=Math.round(ctx.pageW*20)-1440;
 let tw=Math.round(wpt*20),th=Math.round(hpt*20);
 if(tw>maxTw){th=Math.round(th*maxTw/tw);tw=maxTw}
 const rid=add(im.jpg),cx=(im.x0+im.x1)/2,mid=(ctx.minX+ctx.maxX)/2,wid=Math.max(1,ctx.maxX-ctx.minX);
 const jc=cx<mid-.15*wid?"left":(cx>mid+.15*wid?"right":"center");
 return `<w:p><w:pPr><w:spacing w:before="60" w:after="60"/><w:jc w:val="${jc}"/></w:pPr><w:r>${inlinePic(rid,IMGN++,tw*635,th*635)}</w:r></w:p>`;
};
/* one PDF page -> body XML: paragraphs, pictures, real tables, columns; page size in twips */
const layoutPage=async(pg,addImg)=>{
 const tc=await pg.getTextContent({disableCombineTextItems:true}),vp=pg.getViewport({scale:1});
 const size=[Math.round(vp.width*20),Math.round(vp.height*20)];
 const{cols,segs,boxes}=await pageInk(pg);
 const pics=addImg?await pageImages(pg):[];
 const sty=tc.styles||{};let ci=0;const items=[];
 for(const it of tc.items){
  if(!it.str||!it.transform)continue;
  const tr=it.transform,h=Math.hypot(tr[1],tr[3])||it.height||10;
  let col="#000000";
  if(/\S/.test(it.str)){if(cols.length)col=cols[Math.min(ci,cols.length-1)];ci++}
  let s=it.str.replace(/[\uFB50-\uFDFF\uFE70-\uFEFF]+/g,m=>{try{return m.normalize("NFKC")}catch(e){return m}});
  s=s.replace(/\u0627([\u0622\u0623\u0625])\u0644/g,(m,a)=>"\u0627\u0644"+a); /* some producers store the alef of a hamza ligature before the lam: put it back */
  items.push({s:s.replace(/[\uf0a7\uf0b7\uf0d8\uf076\uf0fc]/g,"\u2022"),x:tr[4],y:tr[5],w:it.width||0,h,col,fam:((sty[it.fontName]||{}).fontFamily||"")});
 }
 if(!items.length)return{xml:"",size};
 items.sort((a,b)=>b.y-a.y||a.x-b.x);
 /* 1. baselines */
 const raw=[];
 for(const t of items){const r=raw[raw.length-1];
  if(r&&Math.abs(r.y-t.y)<=Math.max(1.5,.4*Math.min(r.h,t.h))){r.it.push(t);r.h=Math.max(r.h,t.h);r.y=(r.y*(r.it.length-1)+t.y)/r.it.length}
  else raw.push({y:t.y,h:t.h,it:[t]})}
 /* 2. one baseline can carry several side-by-side blocks: split on wide gaps */
 const rows=[];
 for(const r of raw){
  const sorted=[...r.it].sort((a,b)=>a.x-b.x);const parts=[];let cur=[sorted[0]];
  for(let i=1;i<sorted.length;i++){const p=sorted[i-1],t=sorted[i];
   if(t.x-(p.x+p.w)>2.2*r.h){parts.push(cur);cur=[]}
   cur.push(t)}
  parts.push(cur);
  const segsOut=parts.map(seg=>{
   const txt=seg.map(t=>t.s).join(""),rtl=isAr(txt);
   const ord=rtl?rtlOrder(seg):[...seg].sort((a,b)=>a.x-b.x);
   const runs=[];let prev=null;
   for(const t of ord){
    const gap=prev?(rtl?prev.x-(t.x+t.w):t.x-(prev.x+prev.w)):0;
    const b=BOLDF.test(t.fam),i2=ITALF.test(t.fam),sz=Math.max(2,Math.round(t.h*2));
    const last=runs[runs.length-1];
    const sp=prev&&gap>.18*Math.min(t.h,prev.h)&&!/\s$/.test(last?last.t:"")&&!/^\s/.test(t.s)?" ":"";
    if(last&&last.b===b&&last.i===i2&&last.sz===sz&&last.col===t.col&&gap<1.6*Math.min(t.h,prev?prev.h:t.h)){last.t+=sp+t.s;last.x1=t.x+t.w}
    else runs.push({t:sp+t.s,b,i:i2,sz,col:t.col,x0:t.x,x1:t.x+t.w});
    prev=t;
   }
   const text=runs.map(r2=>r2.t).join("").replace(/\s+/g," ").trim();
   return text?{text,runs,items:seg,rtl,x0:Math.min(...seg.map(t=>t.x)),x1:Math.max(...seg.map(t=>t.x+t.w))}:null;
  }).filter(Boolean);
  if(segsOut.length)rows.push({y:r.y,h:r.h,segs:segsOut});
 }
 if(!rows.length)return{xml:"",size};
 rows.sort((a,b)=>b.y-a.y);
 const allSegs=rows.flatMap(r=>r.segs);
 const minX=Math.min(...allSegs.map(s=>s.x0)),maxX=Math.max(...allSegs.map(s=>s.x1));
 const mh=med(rows.map(r=>r.h)),mw=maxX-minX;
 const vs=segs.filter(s=>!s.h).map(s=>({x:s.x,y0:s.y0,y1:s.y1})).sort((a,b)=>a.x-b.x);
 (window.__dbg=window.__dbg||[]).push({pg:pg.pageNumber,segs:segs.length,vs:vs.length,rows:rows.length});
 /* 3. tables: take the vertical rules as the table frame, then read the rows and columns inside it */
 const used=new Array(rows.length).fill(false),tables=[];
 const rules=vs.filter(v=>v.y1-v.y0>6);
 const bands=[];
 for(const v of rules.map(v=>[v.y0,v.y1]).sort((a,b)=>a[0]-b[0])){
  const last=bands[bands.length-1];
  if(last&&v[0]<=last[1]+3)last[1]=Math.max(last[1],v[1]);else bands.push([v[0],v[1]]);
 }
 for(const [by0,by1] of bands){
  if(by1-by0<12)continue;
  const inside=[];
  for(let i=0;i<rows.length;i++){const y=rows[i].y;if(!used[i]&&y>by0-2&&y<by1+2)inside.push(i)}
  if(inside.length<2)continue;
  const xr=rules.filter(v=>v.y1>by0+2&&v.y0<by1-2);
  const xs=[];
  for(const v of xr){const l=xs[xs.length-1];if(!l||Math.abs(l-v.x)>4)xs.push(v.x)}
  if(xs.length<2)continue;
  const bounds=[Math.min(minX,xs[0]),...xs,Math.max(maxX,xs[xs.length-1])].filter((v,k,a)=>k===0||v-a[k-1]>6);
  if(bounds.length<3)continue;
  const out=[];let rtlRows=0;
  for(const i of inside){
   const r=rows[i],its=r.segs.flatMap(s=>s.items).sort((a,b)=>a.x-b.x);
   const cells=bounds.slice(1).map((hi,ci2)=>{
    const lo=bounds[ci2],part=its.filter(t=>{const c=t.x+t.w/2;return c>=lo-1&&c<hi+1});
    const runs=[];let prev=null;
    for(const t of part){
     const b=BOLDF.test(t.fam),i2=ITALF.test(t.fam),sz=Math.max(2,Math.round(t.h*2)),last=runs[runs.length-1];
     const sp=prev&&t.x-(prev.x+prev.w)>.18*t.h&&last&&!/\s$/.test(last.t)&&!/^\s/.test(t.s)?" ":"";
     if(last&&last.b===b&&last.i===i2&&last.sz===sz&&last.col===t.col){last.t+=sp+t.s}
     else runs.push({t:sp+t.s,b,i:i2,sz,col:t.col});
     prev=t;
    }
    const text=runs.map(x2=>x2.t).join("").replace(/\s+/g," ").trim();
    const box=boxes.find(bx=>bx.x0<=lo+4&&bx.x1>=hi-4&&bx.y0<=r.y+3&&bx.y1>=r.y-r.h*.4);
    return{w:Math.round((hi-lo)*20),runs,col:box&&box.col!=="#FFFFFF"?box.col:"",text};
   });
   const rowText=cells.map(c=>c.text).join(" ");
   const rtl=isAr(rowText);
   if(rtl)rtlRows++;
   out.push({cells,rtl}); /* bidiVisual on the table puts the first cell on the right */
   used[i]=true;
  }
  tables.push({i:inside[0],j:inside[inside.length-1],bounds,rows:out,rtl:rtlRows>out.length/2});
  (window.__dbg||[]).push({tbl:rows[inside[0]].segs.length,runs:rows[inside[0]].segs.map(s=>s.runs.map(r=>[r.t.slice(0,9),Math.round(r.x0||0),Math.round(r.x1||0)])),bounds:bounds.map(b=>Math.round(b)),cells:out[0].cells.map(c=>[c.text.slice(0,12),Math.round(c.w)])});
 }
 /* 4. loose rows, with two-column detection */
 const loose=[];for(let i=0;i<rows.length;i++)if(!used[i])loose.push(rows[i]);
 const blocks=[];
 for(const t of tables)blocks.push({y:rows[t.i].y,kind:"table",t});
 for(const pc of pics){
  if(pc.x1-pc.x0<6||pc.y1-pc.y0<6)continue;
  if(tables.some(t=>{const y0=rows[t.j].y,y1=rows[t.i].y;return pc.y1>y0-4&&pc.y0<y1+4}))continue;
  blocks.push({y:pc.y1,kind:"img",img:pc});
 }
 const twoCol=()=>{
  const multi=loose.filter(r=>r.segs.length>1);
  if(multi.length<Math.max(4,loose.length*.35))return null;
  const gut=med(multi.map(r=>r.segs[1].x0));
  const left=loose.filter(r=>r.segs[0].x0<gut-10).length;
  return left<multi.length*.8?null:gut;
 };
 const gut=twoCol();
 if(gut!==null){
  const colLines=[[],[]];
  for(const r of loose)for(const s of r.segs)colLines[s.x0<gut?0:1].push({r,s});
  for(const col of colLines)for(const {r,s} of col)blocks.push({y:r.y,kind:"line",r,s});
 }else{
  for(const r of loose)blocks.push({y:r.y,kind:"line",r,s:null});
 }
 blocks.sort((a,b)=>b.y-a.y); /* reading order, top of the page first */
 /* 5. paragraphs */
 let xml="",prev=null,prevH=0;
 const paraOut=[];
 for(const b of blocks){
  if(b.kind==="img"){
   if(paraOut.length){xml+=flushParas(paraOut,{minX,maxX,mh,mw});paraOut.length=0;prev=null}
   xml+=imgPara(b.img,addImg,{minX,maxX,pageW:vp.width});
   continue;
  }
  if(b.kind==="table"){
   if(paraOut.length){xml+=flushParas(paraOut,{minX,maxX,mh,mw});paraOut.length=0;prev=null}
   const tb=b.t;
   xml+=tableXml(tb.rows.map(r=>({cells:r.cells.map(c=>({w:c.w,col:c.col,p:c.text?{runs:c.runs,rtl:isAr(c.text),jc:isAr(c.text)?"right":"left",before:0,after:0}:null}))})),tb.bounds,tb.rtl);
   continue;
  }
  const r=b.r;
  const seg=b.s||{text:r.segs.map(s=>s.text).join(" "),runs:r.segs.flatMap(s=>s.runs),rtl:isAr(r.segs.map(s=>s.text).join(" ")),x0:r.segs[0].x0,x1:r.segs[r.segs.length-1].x1};
  if(prev!==null){
   const gap=prev-r.y-prevH;
   const brk=gap>1.5*Math.max(prevH,r.h)||Math.abs(prevH-r.h)>.18*prevH||/^([•▪●◦○■*–-]|\(?\d{1,2}[.)]|\(?[١-٩]{1,2}[.)])\s/.test(seg.text);
   if(brk){xml+=flushParas(paraOut,{minX,maxX,mh,mw});paraOut.length=0}
  }
  paraOut.push({seg,r});
  prev=r.y;prevH=r.h;
 }
 if(paraOut.length)xml+=flushParas(paraOut,{minX,maxX,mh,mw});
 return{xml,size};
};
const flushParas=(list,ctx)=>{
 let xml="",prevBottom=null;
 for(const {seg,r} of list){
  const sz=Math.max(2,Math.round(r.h*2));
  const head=r.h>=1.22*ctx.mh&&seg.text.length<160;
  const style=head?(r.h>=1.6*ctx.mh?"Heading1":"Heading2"):"";
  const wide=seg.x1-seg.x0;
  const jc=seg.rtl?"right":(Math.abs(seg.x0-ctx.minX)<5&&Math.abs(seg.x1-ctx.maxX)<7&&wide>ctx.mw*.92?"both":(Math.abs(seg.x1-ctx.maxX)<5&&seg.x0-ctx.minX>12?"right":(Math.abs((seg.x0+seg.x1)/2-(ctx.minX+ctx.maxX)/2)<7&&seg.x0-ctx.minX>12?"center":"left")));
  const indLeft=Math.max(0,Math.round((seg.x0-ctx.minX)*20));
  const listM=/^([•▪●◦○■*–-]|\(?\d{1,2}[.)]|\(?[١-٩]{1,2}[.)])\s/.test(seg.text);
  const after=prevBottom!==null?Math.max(60,Math.min(400,Math.round((prevBottom-r.y-r.h)*20))):60;
  xml+=paraXml({runs:seg.runs.map(x2=>style?{...x2,sz}:x2),rtl:seg.rtl,style,jc,before:0,after,ind:(indLeft>60?`<w:ind w:left="${indLeft}"${listM?` w:hanging="${Math.round(r.h*14)}"`:""}/>`:"")});
  prevBottom=r.y;
 }
 return xml;
};

/* ---------- 1) PDF -> DOCX ---------- */
I["pdf-to-docx"]=P([S("m","Mode","Editable layout",["Editable layout","Editable text","Page images"]),S("d","DPI (image mode)","150",["110","150","200"])],async(_,[f],v)=>{
 await load(CDN.zip,"JSZip");const pdf=await openPdf(f),n=pdf.numPages;let body="",sc,imgs=[],layImgs=[];
 if(v.m==="Page images"){
  for(let i=1;i<=n;i++){const pg=await pdf.getPage(i),vp=pg.getViewport({scale:1}),c=await shot(pg,+v.d);
   const pw=Math.round(vp.width*20),ph=Math.round(vp.height*20),k=(ph-120)/ph; /* 6pt slack so Word never spills a blank page */
   imgs.push(await jpg(c));c.width=c.height=0;pg.cleanup();
   const last=i===n,pic=inlinePic("rI"+i,i,Math.round(pw*k*635),Math.round(ph*k*635)); /* 1 twip = 635 EMU */
   /* each page is its own section so every page keeps the PDF page size */
   body+=`<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:rPr><w:sz w:val="2"/></w:rPr>${last?"":sect(pw,ph,0,0)}</w:pPr><w:r>${pic}</w:r></w:p>`;
   if(last)sc=sect(pw,ph,0,0)}
 }else if(v.m==="Editable layout"){
  /* rebuild the page from its geometry: headings, paragraphs, colours, lists, tables */
  let has=false;
  const addImg=b=>{const rid="rL"+(layImgs.length+1);layImgs.push({rid,bytes:b});return rid};
  for(let i=1;i<=n;i++){
   const pg=await pdf.getPage(i),vp=pg.getViewport({scale:1});
   const pw=Math.round(vp.width*20),ph=Math.round(vp.height*20);
   const r=await layoutPage(pg,addImg);
   if(r.xml)has=true;
   body+=r.xml;
   const sp=`<w:sectPr><w:pgSz w:w="${pw}" w:h="${ph}"${pw>ph?' w:orient="landscape"':""}/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr>`;
   if(i<n)body+=`<w:p><w:pPr><w:spacing w:before="0" w:after="0"/>${sp}</w:pPr></w:p>`;else sc=sp;
   pg.cleanup();
  }
  if(!has)throw Error(_ar('No selectable text found in this PDF. Try "Page images" mode.','مفيش نص قابل للتحديد في الملف ده. جرّب وضع "Page images".'));
 }else{
  let size,has=false;
  for(let i=1;i<=n;i++){const pg=await pdf.getPage(i);
   if(i===1){const vp=pg.getViewport({scale:1});size=[Math.round(vp.width*20),Math.round(vp.height*20)]}
   const ps=layout(await pg.getTextContent());if(ps.length)has=true;
   (ps.length?ps:[{t:"",sz:0}]).forEach((p,k)=>{body+=pXml([{t:p.t,b:p.b}],{rtl:p.rtl,pb:i>1&&!k,sz:p.sz})});pg.cleanup()}
  if(!has)throw Error(_ar('No selectable text found in this PDF. Try "Page images" mode.','مفيش نص قابل للتحديد في الملف ده. جرّب وضع "Page images".'));
  sc=sect(size[0],size[1],1134)}
 return[{name:nm(f,".docx"),bytes:await pack(body,sc,imgs,layImgs),type:DOCX_MIME}]},{accept:".pdf",btn:"Convert to Word",note:_ar("Editable layout rebuilds headings, paragraphs, bold and italic, colours, lists and real tables from the page geometry. It gets close to the original, not identical: pictures are carried over at their page position, a table is only rebuilt when the page draws rules for it, and Arabic that the PDF stores in a scrambled order can come out with some letters or numbers out of place. Editable text keeps the words without the layout. Page images keep the exact look, but the text is not editable.","وضع التخطيط بيعيد بناء العناوين والفقرات والتخين والميل والألوان والقوائم والجداول الحقيقية من هندسة الصفحة. قريب من الأصل مش مطابق: الصور بتتنقل في مكانها على الصفحة، والجدول بيتبني لما الصفحة يكون فيها خطوط، والعربي اللي الملف مخزّنه بترتيب مقلوب ممكن تطلع فيه حروف أو أرقام في مكان غلط. وضع النص بيحفظ الكلام بس من غير التخطيط. وضع الصور بيحافظ على الشكل بالظبط بس النص مش قابل للتعديل.")});

/* ---------- 2) PDF -> PPTX ---------- */
I["pdf-to-pptx"]=P([S("d","DPI","150",["96","150","200"]),S("n","Text in notes","yes",["yes","no"])],async(_,[f],v)=>{
 await load(CDN.pptx,"PptxGenJS");const pdf=await openPdf(f),px=new PptxGenJS();let W,H;
 for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i);
  if(i===1){const vp=pg.getViewport({scale:1}),a=vp.width/vp.height,big=Math.abs(Math.max(a,1/a)-16/9)<.12?13.333:10;
   [W,H]=a>=1?[big,big/a]:[big*a,big];W=+W.toFixed(3);H=+H.toFixed(3);
   px.defineLayout({name:"PDFPAGE",width:W,height:H});px.layout="PDFPAGE"}
  const c=await shot(pg,+v.d),s=px.addSlide();
  s.addImage({data:c.toDataURL("image/jpeg",.9).slice(5),x:0,y:0,w:W,h:H}); /* "image/jpeg;base64,..." form */
  c.width=c.height=0;
  if(v.n==="yes"){const t=pgText(await pg.getTextContent());if(t)s.addNotes(t)}
  pg.cleanup()}
 return[{name:nm(f,".pptx"),bytes:await px.write({outputType:"blob"}),type:PPTX_MIME}]},{accept:".pdf",btn:"Convert to PowerPoint",note:"Each page becomes a picture on its own slide. The page text goes into the speaker notes so it stays searchable and copyable."});

/* ---------- 3) XLSX -> PDF ---------- */
I["xlsx-to-pdf"]=P([S("s","Sheets","all",["all","first"]),S("o","Orientation","auto",["auto","portrait","landscape"]),S("g","Gridlines","yes",["yes","no"])],async(L,[f],v)=>{
 await load(CDN.xlsx,"XLSX");const AR=ARS();let wb;
 try{wb=XLSX.read(await f.arrayBuffer(),{type:"array"})}catch(e){throw Error(_ar("Could not read this spreadsheet.","تعذّرت قراءة ملف الجدول ده."))}
 const names=wb.SheetNames.slice(0,v.s==="first"?1:undefined);
 if(!names.length)throw Error(_ar("The workbook has no sheets.","الملف مفيهوش أوراق عمل."));
 const data=names.map(n=>{let r=XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:false,defval:""}).map(a=>a.map(c=>String(c)));
  while(r.length&&r[r.length-1].every(c=>!c.trim()))r.pop();
  if(!r.length)r=[["(empty)"]];
  const nc=Math.max(...r.map(a=>a.length));return{n,r:r.map(a=>Object.assign(Array(nc).fill(""),a))}});
 const d=await L.PDFDocument.create(),lf=await d.embedFont(L.StandardFonts.Helvetica),lb=await d.embedFont(L.StandardFonts.HelveticaBold);
 const af=data.some(s=>AR.has(s.n)||s.r.some(r=>r.some(c=>AR.has(c))))?await ensureArFont(d):null,grid=v.g==="yes",ink=L.rgb(0,0,0);
 /* standard fonts are WinAnsi only: replace characters they cannot encode with "?" */
 const okc=new Map(),sf=t=>[...t.replace(/[\r\t]/g," ")].map(c=>{let r=okc.get(c);if(r===undefined){try{lf.encodeText(c);r=c}catch{r="?"}okc.set(c,r)}return r}).join("");
 const meas=(t,s)=>{const F=AR.has(t)?af:lf;return F.widthOfTextAtSize(F===af?t:sf(t),s)};
 const tw=(t,s,b)=>af&&AR.has(t)?af.widthOfTextAtSize(t,s):(b?lb:lf).widthOfTextAtSize(sf(t),s);
 const wrapLatin=(t,b,w)=>{const out=[];
  for(const para of t.split("\n")){let line="";
   for(const wd of para.split(" ")){const c=line?line+" "+wd:wd;
    if(tw(c,8,b)<=w){line=c;continue}
    if(line){out.push(line);line=""}
    if(tw(wd,8,b)<=w){line=wd;continue}
    let part="";for(const ch of wd){if(part&&tw(part+ch,8,b)>w){out.push(part);part=ch}else part+=ch}line=part}
   out.push(line)}
  return out};
 const wrapCell=(t,b,w)=>{t=t.replace(/\r/g,"");
  let l=af&&AR.has(t)?t.split("\n").flatMap(p=>AR.wrap(p,8,meas,w)):wrapLatin(t,b,w);
  if(l.length>12){l=l.slice(0,12);l[11]+="…"}return l.length?l:[""]};
 /* draw takes the top edge of the text block; AR.drawPdf measures y from the top of the block too */
 const draw=(pg,t,x,top,size,w,b,ra)=>{if(!t)return;
  if(af&&AR.has(t)){AR.drawPdf(pg,{text:t,x,y:top,size,af,lf,color:ink,align:"right",boxW:w,LB:L});return}
  const s=sf(t);pg.drawText(s,{x:ra?x+w-(b?lb:lf).widthOfTextAtSize(s,size):x,y:top-size,size,font:b?lb:lf,color:ink})};
 const row=(pg,info,top,hd)=>{let x=36;
  for(const c of info.cells){const o={x,y:top-info.h,width:c.w,height:info.h};
   if(hd)o.color=L.rgb(.9,.9,.9);if(grid){o.borderColor=L.rgb(.6,.6,.6);o.borderWidth=.5}
   if(hd||grid)pg.drawRectangle(o);
   c.lines.forEach((t,k)=>draw(pg,t,x+3,top-3-k*10,8,c.w-6,hd));x+=c.w}};
 for(const{n,r}of data){
  const nc=r[0].length;
  /* natural column width = widest line among the first 1500 rows, capped */
  const nat=Array.from({length:nc},(_,c)=>{let m=0;for(let i=0;i<Math.min(r.length,1500);i++)for(const l of r[i][c].split("\n"))m=Math.max(m,tw(l,8,i===0));return Math.min(200,Math.max(24,m+6))});
  const tot=nat.reduce((a,b)=>a+b,0),land=v.o==="landscape"||(v.o==="auto"&&tot>523&&tot>r.length*12);
  const[PW,PH]=land?[841.89,595.28]:[595.28,841.89],av=PW-72,bodyH=PH-82;
  /* slightly too wide -> shrink columns (cells wrap); much too wide -> split columns over several pages */
  const k=tot>av&&tot<=av*1.3?av/tot:1,ws=nat.map(w=>Math.min(av,Math.max(24,w*k)));
  const groups=[];let cur=[],cw=0;
  ws.forEach((w,c)=>{if(cur.length&&cw+w>av+.5){groups.push(cur);cur=[];cw=0}cur.push(c);cw+=w});groups.push(cur);
  const info=(i,cols)=>{const cells=cols.map(c=>({w:ws[c],lines:wrapCell(r[i][c],i===0,ws[c]-6)}));return{cells,h:Math.max(...cells.map(c=>c.lines.length))*10+6}};
  const units=[];
  for(const cols of groups){const hd=info(0,cols);let pg=[],used=hd.h;
   for(let i=1;i<r.length;i++){const ri=info(i,cols);if(pg.length&&used+ri.h>bodyH){units.push({hd,rows:pg});pg=[];used=hd.h}pg.push(ri);used+=ri.h}
   units.push({hd,rows:pg})}
  units.forEach((u,ui)=>{const p=d.addPage([PW,PH]);let top=PH-36;
   row(p,u.hd,top,true);top-=u.hd.h;for(const ri of u.rows){row(p,ri,top,false);top-=ri.h}
   draw(p,n,36,30,7,300,false);draw(p,`${ui+1} / ${units.length}`,PW-116,30,7,80,false,true)})}
 return[await sv(d,nm(f,".pdf"))]},{accept:".xlsx,.xls,.csv",btn:"Convert to PDF",note:"Values and simple layout only: no charts, no pictures, and formulas show their last saved result."});

/* ---------- 4) PPTX -> DOCX ---------- */
/* every non-empty paragraph of a slide or notes part with its placeholder info, minus footer-ish placeholders */
const shapes=dom=>[...dom.getElementsByTagName("a:p")].map(p=>{
 let s=p.parentNode;while(s&&s.nodeName!=="p:sp")s=s.parentNode;
 const ph=s?s.getElementsByTagName("p:ph")[0]:null,runs=[];
 for(const c of p.childNodes){
  if(c.nodeName==="a:r"){const rp=c.getElementsByTagName("a:rPr")[0],b=rp&&/^(1|true)$/.test(rp.getAttribute("b")||"");runs.push({t:(c.getElementsByTagName("a:t")[0]||{}).textContent||"",b})}
  else if(c.nodeName==="a:br")runs.push({t:"\n"})}
 return{p,ph,ty:ph?ph.getAttribute("type")||"":"",runs}}).filter(o=>!/^(sldNum|dt|ftr|hdr|sldImg)$/.test(o.ty)&&o.runs.some(r=>r.t.trim()));
const szOf=p=>Math.max(0,...[...p.getElementsByTagName("a:rPr")].map(r=>+r.getAttribute("sz")||0));
const notesOf=async(zip,n)=>{const base=n.split("/").pop(),rf=zip.file(`ppt/slides/_rels/${base}.rels`);let t;
 if(rf){const m=[...xml(await rf.async("string")).getElementsByTagName("Relationship")].find(e=>/\/notesSlide$/.test(e.getAttribute("Type")||""));if(m)t=m.getAttribute("Target").split("/").pop()}
 return t?zip.file("ppt/notesSlides/"+t):null};

I["pptx-to-docx"]=P([S("n","Include notes","no",["no","yes"])],async(_,[f],v)=>{
 await load(CDN.zip,"JSZip");let zip;
 try{zip=await JSZip.loadAsync(await f.arrayBuffer())}catch(e){throw Error(_ar("Could not read this PowerPoint file.","تعذّرت قراءة ملف العرض التقديمي ده."))}
 const names=Object.keys(zip.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>(+a.match(/\d+/)[0])-(+b.match(/\d+/)[0]));
 if(!names.length)throw Error(_ar("No slides found. Is this a .pptx file?","مفيش شرائح في الملف. هل ده ملف .pptx؟"));
 let body="";
 for(const[i,n]of names.entries()){
  const ps=shapes(xml(await zip.file(n).async("string")));
  /* title = first paragraph of a title placeholder, else the paragraph with the largest font size */
  const title=ps.find(o=>/^(title|ctrTitle)$/.test(o.ty))||ps.reduce((a,b)=>szOf(b.p)>szOf(a.p)?b:a,ps[0]);
  const tt=title?title.runs.map(r=>r.t).join("").trim():_ar("Slide "+(i+1),"شريحة "+(i+1));
  body+=pXml([{t:tt}],{style:"Heading1",pb:i>0,rtl:isAr(tt)});
  for(const o of ps){if(o===title)continue;
   const pPr=[...o.p.childNodes].find(c=>c.nodeName==="a:pPr"),txt=o.runs.map(r=>r.t).join("");
   const bu=pPr&&(pPr.getElementsByTagName("a:buChar").length||pPr.getElementsByTagName("a:buAutoNum").length),none=pPr&&pPr.getElementsByTagName("a:buNone").length;
   /* no explicit bullet: body/content placeholders inherit bullets from the master */
   const bullet=!!bu||(!none&&(o.ty==="body"||o.ty==="obj"||(o.ph&&!o.ty&&o.ph.hasAttribute("idx"))));
   const lvl=+(pPr&&pPr.getAttribute("lvl")||0),rtl=(pPr&&pPr.getAttribute("rtl")==="1")||isAr(txt);
   body+=pXml(bullet?[{t:"• "},...o.runs]:o.runs,{rtl,ind:bullet?`<w:ind w:left="${360*(lvl+1)+240}" w:hanging="240"/>`:""})}
  if(v.n==="yes"){const nf=await notesOf(zip,n);
   if(nf)for(const o of shapes(xml(await nf.async("string"))))body+=pXml(o.runs.map(r=>({t:r.t,b:r.b})),{style:"Quote",rtl:isAr(o.runs.map(r=>r.t).join(""))})}}
 return[{name:nm(f,".docx"),bytes:await pack(body,sect(11906,16838,1134)),type:DOCX_MIME}]},{accept:".pptx",btn:"Convert to Word",note:"Text only, in reading order: titles, bullets and notes. Pictures, shapes and the slide design are left out."});
})();
