/* piclabs tools - text studio: the "add text" tools for images and PDFs.
   The file itself is the preview: the text sits on it, it is dragged into place on the
   file, and every control (font, size, colour, opacity, angle, outline, shadow, box,
   alignment, line spacing) is applied to the same drawing code that makes the download. */
(()=>{
"use strict";
if(window.PLTS)return;
const AR=window.AR;
const lang=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(en,ar)=>(typeof PLT==="function"?PLT(en,ar):(lang()?ar:en));
const $=(s,r=document)=>r.querySelector(s);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

/* ---------- fonts: one short list, each covers Arabic and English ---------- */
const FONTS=[
 {id:"cairo",en:"Cairo",ar:"القاهرة",regular:"/fonts/Cairo-Regular.ttf",bold:"/fonts/Cairo-Bold.ttf"},
 {id:"almarai",en:"Almarai",ar:"المراعي",regular:"/fonts/Almarai-Regular.ttf",bold:"/fonts/Almarai-Bold.ttf"},
 {id:"amiri",en:"Amiri",ar:"أميري",regular:"/fonts/Amiri-Regular.ttf",bold:null},
 {id:"naskh",en:"Naskh",ar:"نسخ",regular:"/fonts/NotoNaskhArabic-Regular.ttf",bold:null},
 {id:"figtree",en:"Figtree",ar:"فيجتري",regular:"/fonts/Figtree-Regular.ttf",bold:"/fonts/Figtree-Bold.ttf"},
 {id:"bricolage",en:"Bricolage",ar:"بريكولاج",regular:"/fonts/Bricolage-Regular.ttf",bold:"/fonts/Bricolage-Bold.ttf"}
];
const fontOf=id=>FONTS.find(f=>f.id===id)||FONTS[0];
const bytesCache={};
const fbytes=file=>{if(!bytesCache[file])bytesCache[file]=fetch(file).then(r=>r.arrayBuffer()).catch(()=>null);return bytesCache[file]};
const faceCache={};
const face=async(id,weight)=>{
 const f=fontOf(id),w=(weight==="bold"&&f.bold)?"bold":"regular",key=f.id+"-"+w;
 if(faceCache[key])return faceCache[key];
 const fam="PLF-"+key;
 try{const ff=new FontFace(fam,"url("+(w==="bold"?f.bold:f.regular)+")");await ff.load();document.fonts.add(ff)}
 catch(e){return "system-ui"}
 faceCache[key]=fam;return fam;
};
let kitP=null;
const loadScript=(src,name)=>new Promise((ok,no)=>{
 if(window[name])return ok(window[name]);
 const s=document.createElement("script");s.src=src;s.onload=()=>ok(window[name]);s.onerror=()=>{const m=T("Part of this tool could not load ("+name+"). Check your connection and reload the page.","جزء من الأداة ما اتحملش ("+name+"). اتأكد من الاتصال وأعد تحميل الصفحة.");const st=document.querySelector("#stage");if(st&&!st.querySelector(".ts-loadfail")){const p=document.createElement("p");p.className="ts-loadfail";p.style.cssText="margin:14px 0;padding:12px 14px;border-radius:12px;background:#fff3cd;color:#7a5b00;font-weight:600";p.textContent=m;st.prepend(p);}no(Error(m));};document.head.append(s);
});
const getKit=()=>kitP||(kitP=loadScript("/vendor/fontkit/fontkit.umd.min.js","fontkit").catch(()=>loadScript("https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js","fontkit")).then(()=>window.fontkit));
const pdfFont=async(doc,id,weight)=>{
 const f=fontOf(id),w=(weight==="bold"&&f.bold)?"bold":"regular",key=f.id+"-"+w;
 doc.__plf=doc.__plf||{};
 if(doc.__plf[key])return doc.__plf[key];
 try{doc.registerFontkit(await getKit())}catch(e){}
 const b=await fbytes(w==="bold"?f.bold:f.regular);
 if(!b)throw Error(T("The font file could not load.","ملف الخط ما اتحملش."));
 const ft=await doc.embedFont(b,{subset:false});
 doc.__plf[key]=ft;return ft;
};

/* ---------- text engine: wrap, align, draw (canvas and pdf share the layout) ---------- */
const isAr=s=>!!(AR&&AR.has(s));
const wrapLines=(text,measure,maxW)=>{
 const out=[];
 for(const para of String(text==null?"":text).split(/\n/)){
  if(!para.trim()){out.push("");continue}
  let line="";
  for(const w of para.split(/\s+/).filter(Boolean)){
   const test=line?line+" "+w:w;
   if(line&&measure(test)>maxW){out.push(line);line=w}else line=test;
  }
  if(line)out.push(line);
 }
 return out.length?out:[""];
};
/* one line -> positioned runs, visual order, for both canvas and pdf */
const layoutLine=(line,size,measure)=>{
 if(AR&&AR.layout)return AR.layout(line,size,(t,s)=>measure(t));
 return {runs:[{text:line,kind:"lt",x:0,w:measure(line)}],width:measure(line),rtl:false};
};
const alignStart=(mode,blockW,lineW)=>mode==="left"?-blockW/2:mode==="right"?blockW/2-lineW:-lineW/2;

/* canvas: draw one item on a W x H canvas, sizePx already in pixels */
const drawCanvasItem=(ctx,it,W,H,sizePx,fam,noWrap)=>{
 const text=it.__text!=null?String(it.__text):(it.text||"");
 if(!text.trim())return null;
 const fstr=c=>{c.font=(it.weight==="bold"?"700 ":"400 ")+sizePx+'px "'+fam+'", system-ui, sans-serif'};
 const measure=t=>{fstr(ctx);return ctx.measureText(t).width};
 const measureOn=(c,t)=>{fstr(c);return c.measureText(t).width};
 const maxW=noWrap?1e9:W*0.94;
 const lines=noWrap?String(text).split(/\n/):wrapLines(text,measure,maxW);
 const lh=sizePx*it.lineHeight;
 const blockW=Math.max(1,...lines.map(l=>measure(l)));
 const blockH=lines.length*lh;
 const pad=sizePx*it.boxPad/100;
 const m0=measure(lines[0]||"");
 const asc=(m0&&m0.actualBoundingBoxAscent)||sizePx*0.85;
 const desc=(m0&&m0.actualBoundingBoxDescent)||sizePx*0.25;
 const topPad=blockH/2-sizePx*0.80+asc, botPad=blockH/2-sizePx*0.80+(lines.length-1)*lh+desc;
 const mx=W*0.02,my=H*0.02;
 const cx0=it.x*W,cy0=(1-it.y)*H;
 const cx=blockW+mx*2<=W?Math.min(Math.max(cx0,blockW/2+mx),W-blockW/2-mx):W/2;
 const cy=(topPad+botPad+my*2<=H)?Math.min(Math.max(cy0,topPad+my),H-botPad-my):H/2;
 it.x=cx/W;it.y=1-cy/H;
 const first=-blockH/2+sizePx*0.80;
 /* the block is always drawn unrotated: Chrome stops shaping Arabic correctly
    once the canvas has a rotation transform, so an angled item is drawn flat
    into its own canvas and the finished bitmap is rotated into place */
 const drawBlock=c=>{
  fstr(c);
  c.textBaseline="alphabetic";
  if(it.box){
   c.globalAlpha=(it.opacity/100)*(it.boxAlpha/100);
   c.fillStyle=it.boxColor;
   const r=Math.min(sizePx*0.35,14);
   const bx=-blockW/2-pad,by=-blockH/2-pad,bw=blockW+pad*2,bh=blockH+pad*2;
   if(c.roundRect){c.beginPath();c.roundRect(bx,by,bw,bh,r);c.fill()}
   else c.fillRect(bx,by,bw,bh);
   c.globalAlpha=it.opacity/100;
  }
  lines.forEach((ln,i)=>{
   if(!ln)return;
   const y=first+i*lh;
   const lw=measureOn(c,ln);
   const mid=alignStart(it.align,blockW,lw)+lw/2;
   try{c.direction=ARRE.test(ln)?"rtl":"ltr"}catch(e){}
   c.textAlign="center";
   fstr(c);
   c.globalAlpha=it.opacity/100;
   if(it.shadow>0){
    const d=it.shadow*sizePx/100;
    c.save();c.globalAlpha=(it.opacity/100)*0.55;c.fillStyle=it.shadowColor;
    c.fillText(ln,mid+d,y+d);
    c.restore();
   }
   if(it.outline>0){
    c.lineWidth=it.outline*sizePx/50;c.lineJoin="round";c.miterLimit=2;
    c.strokeStyle=it.outlineColor;c.strokeText(ln,mid,y);
   }
   c.fillStyle=it.color;c.fillText(ln,mid,y);
  });
 };
 if(it.angle){
  const M=sizePx*0.7+pad;
  const bw=Math.max(4,Math.ceil(blockW+pad*2+M*2)), bh=Math.max(4,Math.ceil(blockH+pad*2+M*2));
  const t=document.createElement("canvas");t.width=bw;t.height=bh;
  const tc=t.getContext("2d");try{tc.direction="ltr"}catch(e){}
  tc.save();tc.translate(bw/2,bh/2);drawBlock(tc);tc.restore();
  ctx.save();ctx.translate(cx,cy);ctx.rotate(it.angle*Math.PI/180);
  ctx.drawImage(t,-bw/2,-bh/2);
  ctx.restore();
 }else{
  ctx.save();ctx.translate(cx,cy);drawBlock(ctx);ctx.restore();
 }
 return {w:blockW,h:blockH,cx,cy,angle:it.angle};
};

/* pdf: draw one item on a pdf-lib page. Same layout, points instead of pixels. */
const Ldeg=a=>{try{return window.PDFLib?PDFLib.degrees(a||0):undefined}catch(e){return undefined}};
const drawPdfItem=(page,it,ft,pageW,pageH,text)=>{
 const t=String(text==null?it.text||"":text);
 if(!t.trim())return;
 const size=it.size;
 const measure=s=>ft.widthOfTextAtSize(s,size);
 const lines=wrapLines(t,measure,pageW*0.94);
 const lh=size*it.lineHeight;
 const lays=lines.map(l=>layoutLine(l,size,measure));
 const blockW=Math.max(1,...lays.map(l=>l.width));
 const blockH=lines.length*lh;
 const pad=size*it.boxPad/100;
 const cx0=it.x*pageW,cy0=it.y*pageH;
 const mx=pageW*0.02,my=pageH*0.02;
 const topPad=blockH/2-size*0.80+size*0.95, botPad=blockH/2-size*0.80+(lines.length-1)*lh+size*0.30;
 const C={x:blockW+mx*2<=pageW?Math.min(Math.max(cx0,blockW/2+mx),pageW-blockW/2-mx):pageW/2,
          y:(topPad+botPad+my*2<=pageH)?Math.min(Math.max(cy0,topPad+my),pageH-botPad-my):pageH/2};
 it.x=C.x/pageW;it.y=C.y/pageH;
 const a=-(it.angle||0)*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
 const rot=(dx,dy)=>({x:C.x+dx*co-dy*si,y:C.y+dx*si+dy*co});
 if(it.box){
  const bx=-blockW/2-pad,by=-blockH/2-pad,p=rot(bx,by);
  page.drawRectangle({x:p.x,y:p.y,width:blockW+pad*2,height:blockH+pad*2,color:it.boxColor,opacity:(it.opacity/100)*(it.boxAlpha/100),rotate:Ldeg(it.angle)});
 }
 const first=blockH/2-size*0.80;
 lays.forEach((lay,i)=>{
  const y=first-i*lh;
  const x0=alignStart(it.align,blockW,lay.width);
  const shadow=it.shadow>0?size*it.shadow/100:0;
  const out=it.outline>0?it.outline*size/100:0;
  for(const r of lay.runs){
   if(!r.text)continue;
   if(shadow){
    const p=rot(x0+r.x+shadow*0.5,y-shadow);
    page.drawText(r.text,{x:p.x,y:p.y,size,font:ft,color:it.shadowColor,opacity:(it.opacity/100)*0.55,rotate:Ldeg(it.angle)});
   }
   if(out){
    for(const off of[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1.4],[0,1.4],[-1.4,0],[1.4,0]]){
     const p=rot(x0+r.x+off[0]*out,y+off[1]*out);
     page.drawText(r.text,{x:p.x,y:p.y,size,font:ft,color:it.outlineColor,opacity:it.opacity/100,rotate:Ldeg(it.angle)});
    }
   }
   const p=rot(x0+r.x,y);
   const o={x:p.x,y:p.y,size,font:ft,color:it.color,rotate:Ldeg(it.angle)};
   if(it.opacity<100)o.opacity=it.opacity/100;
   page.drawText(r.text,o);
  }
 });
};
const ARRE=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const hasArabic=s=>ARRE.test(String(s||""));
/* Arabic cannot be shaped by pdf-lib, so an Arabic item is drawn by the same canvas
   renderer the preview uses and embedded as a transparent image: the PDF matches the preview. */
const pdfArabicImage=async(doc,L,it,pageW,pageH,text,S)=>{
 const fam=it.__fam||await face(it.font,it.weight);
 const c=document.createElement("canvas");
 c.width=Math.ceil(pageW*S);c.height=Math.ceil(pageH*S);
 c.style.cssText="position:absolute;left:-9999px;top:0;direction:ltr";
 document.body.append(c);
 const x=c.getContext("2d");try{x.direction="ltr"}catch(e){}
 drawCanvasItem(x,Object.assign({},it,{text:text,__text:null}),c.width,c.height,it.size*S,fam,true);
 const blob=await new Promise(r=>c.toBlob(r,"image/png"));
 c.remove();
 if(!blob)return null;
 const img=await doc.embedPng(new Uint8Array(await blob.arrayBuffer()));
 return {img,w:pageW,h:pageH,x:0,y:0};
};
const hexRgb=(L,c)=>{const h=String(c||"#000000").replace("#","");const f=h.length===3?h.split("").map(x=>x+x).join(""):h;return L.rgb((parseInt(f.substr(0,2),16)||0)/255,(parseInt(f.substr(2,2),16)||0)/255,(parseInt(f.substr(4,2),16)||0)/255)};

/* ---------- library loaders ---------- */
const LIB=()=>loadScript("/vendor/pdflib/pdf-lib.min.js","PDFLib").catch(()=>loadScript("https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js","PDFLib")).then(()=>PDFLib);
const JS=async()=>{
 await loadScript("/vendor/pdfjs/pdf.min.js","pdfjsLib");
 if(!pdfjsLib.GlobalWorkerOptions.workerSrc.startsWith("blob")){
  const w=await(await fetch("/vendor/pdfjs/pdf.worker.min.js")).text();
  pdfjsLib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w],{type:"text/javascript"}));
 }
 return pdfjsLib;
};

/* ---------- the studio: dark canvas, the file as the hero, tool circles like Snapseed ---------- */
const CSS=`
body:has([data-ts]) #stage{background:transparent;border:0;box-shadow:none;padding:0;min-height:0}
[data-ts]{--ts-bg:#121317;--ts-panel:#181a20;--ts-line:#2a2d35;--ts-ink:#f2f3f5;--ts-mute:#8b9099;--ts-acc:#3d6bff;
 background:var(--ts-bg);border:1px solid #23252b;border-radius:20px;padding:14px;color:var(--ts-ink);
 font-family:var(--font-ui,system-ui,sans-serif);box-shadow:0 22px 48px rgba(0,0,0,.45)}
[data-ts] *{box-sizing:border-box}
[data-ts] .ts-pick{display:inline-flex;align-items:center;gap:9px;background:#1d1f26;border:1px solid #31343d;border-radius:999px;padding:11px 18px;font:600 13.5px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer;position:relative}
[data-ts] .ts-pick input{position:absolute;inset:0;opacity:0;cursor:pointer}
[data-ts] .ts-frame{position:relative;margin:12px 0 0;background:#08090b;border:1px solid #22242a;border-radius:16px;overflow:hidden;line-height:0}
[data-ts] .ts-frame canvas{display:block;width:100%;height:auto}
[data-ts] .ts-fg{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:move}
[data-ts] .ts-orig{position:absolute;top:8px;inset-inline-end:8px;background:rgba(20,22,27,.85);border:1px solid #31343d;color:#e9ebef;border-radius:999px;padding:7px 12px;font:600 11.5px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer;line-height:1.2}
[data-ts] .ts-orig[aria-pressed=true]{background:var(--ts-acc);border-color:var(--ts-acc);color:#fff}
[data-ts] .ts-pages[hidden]{display:none}
[data-ts] .ts-pages{position:absolute;bottom:8px;inset-inline-start:8px;display:flex;align-items:center;gap:6px;background:rgba(20,22,27,.85);border:1px solid #31343d;border-radius:999px;padding:4px 6px}
[data-ts] .ts-pages button{background:transparent;border:0;color:#e9ebef;font:700 15px/1 var(--font-ui,system-ui,sans-serif);padding:3px 7px;cursor:pointer}
[data-ts] .ts-pages span{font:600 11.5px/1 var(--font-ui,system-ui,sans-serif);color:#b9bec7;direction:ltr}
[data-ts] .ts-chips{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 0}
[data-ts] .ts-chips button{background:#1d1f26;border:1px solid #31343d;color:#dfe2e7;border-radius:999px;padding:7px 13px;font:600 12px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer}
[data-ts] .ts-chips button[aria-pressed=true]{background:var(--ts-acc);border-color:var(--ts-acc);color:#fff}
[data-ts] .ts-tools{display:flex;gap:8px;overflow-x:auto;margin:12px 0 0;padding:2px 0 4px;scrollbar-width:none}
[data-ts] .ts-tools::-webkit-scrollbar{display:none}
[data-ts] .ts-tools button{display:grid;justify-items:center;gap:6px;flex:none;width:54px;background:transparent;border:0;padding:0;color:var(--ts-mute);cursor:pointer}
[data-ts] .ts-tools i{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#1d1f26;border:1px solid #31343d;color:#e9ebef;font-style:normal;font-size:15px}
[data-ts] .ts-tools button[aria-pressed=true] i{background:var(--ts-acc);border-color:var(--ts-acc);color:#fff}
[data-ts] .ts-tools b{font:600 9.5px/1.1 var(--font-ui,system-ui,sans-serif);white-space:nowrap;max-width:54px;overflow:hidden;text-overflow:ellipsis}
[data-ts] .ts-panel{background:var(--ts-panel);border:1px solid var(--ts-line);border-radius:14px;padding:12px;margin:4px 0 0}
[data-ts] .ts-panel:empty{display:none}
[data-ts] .ts-panel label{display:grid;gap:7px;color:var(--ts-mute);font:700 10.5px/1 var(--font-ui,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase}
[data-ts] .ts-panel textarea,[data-ts] .ts-panel input[type=text],[data-ts] .ts-panel input[type=number],[data-ts] .ts-panel select{width:100%;background:#1a1c22;color:var(--ts-ink);border:1px solid #31343d;border-radius:11px;padding:11px 12px;font:600 14px/1.35 var(--font-ui,system-ui,sans-serif)}
[data-ts] .ts-panel textarea{min-height:64px;resize:vertical}
[data-ts] .ts-panel input[type=range]{width:100%;-webkit-appearance:none;appearance:none;height:28px;background:transparent;margin:0}
[data-ts] .ts-panel input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:999px;background:#343741}
[data-ts] .ts-panel input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-9px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.6)}
[data-ts] .ts-panel input[type=color]{width:100%;height:40px;background:#1a1c22;border:1px solid #31343d;border-radius:11px;padding:3px}
[data-ts] .ts-val{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
[data-ts] .ts-val output{color:var(--ts-ink);font:700 12.5px/1 var(--font-ui,system-ui,sans-serif);direction:ltr}
[data-ts] .ts-fam{display:flex;flex-wrap:wrap;gap:8px}
[data-ts] .ts-fam button{background:#1d1f26;border:1px solid #31343d;border-radius:11px;padding:9px 12px;color:#e9ebef;font:600 13px/1.2 var(--font-ui,system-ui,sans-serif);cursor:pointer;text-align:center}
[data-ts] .ts-fam button small{display:block;font:600 15px/1.4 inherit;color:#b9bec7}
[data-ts] .ts-fam button[aria-pressed=true]{background:var(--ts-acc);border-color:var(--ts-acc);color:#fff}
[data-ts] .ts-fam button[aria-pressed=true] small{color:#fff}
[data-ts] .ts-seg{display:flex;gap:7px}
[data-ts] .ts-seg button{flex:1;background:#1d1f26;border:1px solid #31343d;border-radius:11px;padding:11px 8px;color:#e9ebef;font:600 13px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer}
[data-ts] .ts-seg button[aria-pressed=true]{background:var(--ts-acc);border-color:var(--ts-acc);color:#fff}
[data-ts] .ts-row{display:grid;gap:10px}
[data-ts] .ts-extra{display:grid;gap:10px;margin:10px 0 0}
[data-ts] .ts-extra label{display:grid;gap:6px;color:var(--ts-mute);font:700 10.5px/1 var(--font-ui,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase}
[data-ts] .ts-extra input,[data-ts] .ts-extra select{width:100%;background:#1a1c22;color:var(--ts-ink);border:1px solid #31343d;border-radius:11px;padding:11px 12px;font:600 13.5px/1.2 var(--font-ui,system-ui,sans-serif)}
[data-ts] .ts-dl{display:block;width:100%;margin:12px 0 0;background:var(--ts-acc);border:1px solid var(--ts-acc);color:#fff;border-radius:13px;padding:15px 18px;font:700 15px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer}
[data-ts] .ts-dl[disabled]{opacity:.55}
[data-ts] .ts-msg{color:#ffb4a8;font:600 12.5px/1.5 var(--font-ui,system-ui,sans-serif);margin:10px 0 0;min-height:0}
[data-ts] .ts-msg:empty{display:none}
[data-ts] .ts-hint{color:var(--ts-mute);font:500 12px/1.5 var(--font-ui,system-ui,sans-serif);margin:8px 0 0}
`;
const style=document.createElement("style");style.id="pl-ts-css";style.textContent=CSS;document.head.append(style);
const kb=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";

const newItem=o=>Object.assign({label:"Text",text:"",font:"cairo",weight:"regular",size:8,color:"#ffffff",
 opacity:100,angle:0,align:"center",outline:0,outlineColor:"#000000",shadow:0,shadowColor:"#000000",
 box:false,boxColor:"#000000",boxAlpha:45,boxPad:25,lineHeight:1.3,x:0.5,y:0.82,perPage:null},o);

const editor=(host,cfg)=>{
 const kind=cfg.kind||"image";
 host.innerHTML=
  '<div data-ts>'+
  '<label class="ts-pick"><input type="file" accept="'+(cfg.accept||"")+'"><span>'+
   (kind==="pdf"?T("Choose a PDF","اختار PDF"):T("Choose an image","اختار صورة"))+'</span></label>'+
  '<p class="ts-hint">'+(cfg.hint||"")+'</p>'+
  '<div class="ts-body" hidden>'+
   '<div class="ts-frame"><canvas class="ts-bg"></canvas><canvas class="ts-fg"></canvas>'+
    '<button class="ts-orig" type="button" aria-pressed="false">'+T("Original","الأصل")+'</button>'+
    '<div class="ts-pages" hidden><button data-pg="-1" type="button">‹</button><span class="ts-pg">1</span><button data-pg="1" type="button">›</button></div>'+
   '</div>'+
   '<div class="ts-chips"></div><div class="ts-tools"></div><div class="ts-panel"></div>'+
   '<div class="ts-extra"></div>'+
   '<button class="ts-dl" type="button" disabled>'+T("Download","تحميل")+'</button>'+
   '<p class="ts-msg"></p>'+
  '</div></div>';
 const root=$("[data-ts]",host),body=$(".ts-body",root),bg=$(".ts-bg",root),fg=$(".ts-fg",root);
 const chips=$(".ts-chips",root),tools=$(".ts-tools",root),panel=$(".ts-panel",root);
 const extra=$(".ts-extra",root),dl=$(".ts-dl",root),msg=$(".ts-msg",root);
 const S={items:(cfg.items||[newItem({})]).map(newItem),active:0,img:null,bm:null,file:null,
  pdoc:null,page:1,pages:1,scale:1,pw:0,ph:0,orig:false,busy:false,rects:[]};
 const say=t=>{msg.textContent=t||""};
 const active=()=>S.items[S.active];

 /* ---------- preview ---------- */
 const fit=()=>{
  const frame=$(".ts-frame",root);
  const avail=Math.max(220,Math.min(frame.clientWidth||360,760));
  return avail;
 };
 const drawItems=(ctx,W,H,sizePxFor)=>{
  S.rects=[];
  if(S.orig)return;
  for(const it of S.items){
   if(it.perPage)it.__text=it.perPage(S.page,S.pages,baseName());
   const fam=it.__fam||"system-ui";
   const r=drawCanvasItem(ctx,it,W,H,sizePxFor(it),fam);
   if(r)S.rects.push({i:S.items.indexOf(it),x:r.cx,y:r.cy,w:Math.max(24,r.w),h:Math.max(24,r.h)});
  }
 };
 let rafQ=0,pgen=0;
 /* the preview is laid out in CSS pixels but the canvases keep device pixels, so a
    phone at 2x gets a sharp page and sharp text instead of an upscaled blurry one */
 const DPR=()=>Math.min(Math.max(window.devicePixelRatio||1,1),3);
 const sizeCanvases=(w,h,d)=>{for(const c of [bg,fg]){c.width=Math.round(w*d);c.height=Math.round(h*d);c.style.width=w+"px";c.style.height=h+"px"}};
 const render=async()=>{
  if(kind==="image"){
   if(!S.bm)return;
   const bw=Math.min(S.bm.width,1400);
   const W=Math.min(fit(),bw),H=Math.round(S.bm.height*W/bw),d=DPR();
   sizeCanvases(W,H,d);
   const b=bg.getContext("2d");b.setTransform(d,0,0,d,0,0);b.clearRect(0,0,W,H);b.drawImage(S.bm,0,0,W,H);
   const x=fg.getContext("2d");x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
   await Promise.all(S.items.map(async it=>{it.__fam=await face(it.font,it.weight)}));
   drawItems(x,W,H,it=>it.size/100*W);
  }else{
   if(!S.pdoc)return;
   const page=await S.pdoc.getPage(S.page);
   const base=page.getViewport({scale:1});
   const W=fit(),scale=W/base.width,H=Math.round(base.height*scale),d=DPR();
   sizeCanvases(W,H,d);
   S.scale=scale;S.pw=base.width;S.ph=base.height;
   /* the page is rasterised once per page and size, not on every keystroke or drag:
      typing and dragging only repaint the text layer over the cached page */
   const key=S.page+"|"+scale.toFixed(4)+"|"+d;
   if(!S.pcache||S.pcache.key!==key){
    const off=document.createElement("canvas");
    off.width=Math.round(W*d);off.height=Math.round(H*d);
    const oc=off.getContext("2d");oc.fillStyle="#fff";oc.fillRect(0,0,off.width,off.height);
    const gen=++pgen;
    await page.render({canvasContext:oc,viewport:page.getViewport({scale:scale*d})}).promise;
    if(gen!==pgen)return;
    S.pcache={key,canvas:off};
   }
   const b=bg.getContext("2d");b.setTransform(1,0,0,1,0,0);b.clearRect(0,0,bg.width,bg.height);b.drawImage(S.pcache.canvas,0,0);
   const x=fg.getContext("2d");x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);
   await Promise.all(S.items.map(async it=>{it.__fam=await face(it.font,it.weight)}));
   drawItems(x,W,H,it=>it.size*scale);
   $(".ts-pg",root).textContent=S.page+" / "+S.pages;
  }
 };

 /* ---------- drag the text on the file ---------- */
 /* pointer maths stays in CSS pixels: the canvases hold device pixels, so using
    fg.width here would put the tap test and the drag off by the pixel ratio */
 const pt=e=>{const r=fg.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height}};
 let drag=null;
 fg.addEventListener("pointerdown",e=>{
  const p=pt(e);let hit=null,best=1e9;
  for(const r of S.rects){
   const inside=Math.abs(p.x-r.x)<=r.w/2+18&&Math.abs(p.y-r.y)<=r.h/2+18;
   if(!inside)continue;
   const d=Math.hypot(p.x-r.x,p.y-r.y);
   if(d<best){best=d;hit=r}
  }
  if(hit&&hit.i!==S.active){S.active=hit.i;paintChips();paintTools();openPanel(openName)}
  const it=active();
  drag={dx:it.x*p.w-p.x,dy:(1-it.y)*p.h-p.y};
  fg.setPointerCapture&&fg.setPointerCapture(e.pointerId);
  e.preventDefault();
 });
 fg.addEventListener("pointermove",e=>{
  if(!drag)return;
  const p=pt(e),it=active();
  it.x=clamp((p.x+drag.dx)/p.w,0,1);
  it.y=clamp(1-(p.y+drag.dy)/p.h,0,1);
  if(!rafQ)rafQ=requestAnimationFrame(()=>{rafQ=0;render()});
 });
 const endDrag=()=>{drag=null};
 fg.addEventListener("pointerup",endDrag);
 fg.addEventListener("pointercancel",endDrag);
 fg.addEventListener("pointerleave",()=>{if(drag)endDrag()});

 /* ---------- tool circles, one control open at a time ---------- */
 const CTRLS=[
  {id:"text",ic:"Aa",en:"Text",ar:"النص"},
  {id:"font",ic:"Ag",en:"Font",ar:"الخط"},
  {id:"size",ic:"↕",en:"Size",ar:"الحجم"},
  {id:"colour",ic:"◐",en:"Colour",ar:"اللون"},
  {id:"opacity",ic:"◍",en:"Opacity",ar:"الشفافية"},
  {id:"angle",ic:"⟳",en:"Angle",ar:"الزاوية"},
  {id:"outline",ic:"◎",en:"Outline",ar:"حدود"},
  {id:"shadow",ic:"◑",en:"Shadow",ar:"ظل"},
  {id:"box",ic:"▭",en:"Box",ar:"خلفية"},
  {id:"align",ic:"≡",en:"Align",ar:"محاذاة"},
  {id:"spacing",ic:"☰",en:"Spacing",ar:"تباعد"},
  {id:"centre",ic:"✛",en:"Centre",ar:"توسيط"}
 ];
 let openName=null;
 const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 const paintChips=()=>{
  if(S.items.length<2){chips.innerHTML="";return}
  chips.innerHTML=S.items.map((it,i)=>'<button type="button" data-i="'+i+'" aria-pressed="'+(i===S.active)+'">'+esc(it.label)+'</button>').join("");
  [...chips.children].forEach(b=>b.onclick=()=>{S.active=+b.dataset.i;paintChips();paintTools();openPanel(openName);render()});
 };
 const paintTools=()=>{
  tools.innerHTML=CTRLS.map(c=>'<button type="button" data-c="'+c.id+'" aria-pressed="'+(openName===c.id)+'"><i>'+c.ic+'</i><b>'+T(c.en,c.ar)+'</b></button>').join("");
  [...tools.children].forEach(b=>b.onclick=()=>{openPanel(openName===b.dataset.c?null:b.dataset.c)});
 };
 const rangeRow=(label,val,min,max,step,unit,onSet)=>{
  const id="r"+Math.random().toString(36).slice(2,7);
  panel.innerHTML='<label><span class="ts-val"><span>'+label+'</span><output id="'+id+'o">'+val+(unit||"")+'</output></span>'+
   '<input id="'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>';
  const r=$("#"+id,panel),o=$("#"+id+"o",panel);
  r.oninput=()=>{const v=+r.value;o.textContent=v+(unit||"");onSet(v);render()};
 };
 const colorRow=(label,val,onSet,more)=>{
  const id="c"+Math.random().toString(36).slice(2,7);
  panel.innerHTML='<label><span>'+label+'</span><input id="'+id+'" type="color" value="'+val+'"></label>'+(more||"");
  const c=$("#"+id,panel);c.oninput=()=>{onSet(c.value);render()};
 };
 const openPanel=id=>{
  openName=id;paintTools();
  if(!id){panel.innerHTML="";return}
  const it=active();
  if(id==="text"){
   panel.innerHTML='<label><span>'+T("Text on the file","النص على الملف")+'</span><textarea id="txt" rows="3" spellcheck="false"></textarea></label>';
   const t=$("#txt",panel);t.value=it.text;
   t.oninput=()=>{it.text=t.value;render()};
  }else if(id==="font"){
   FONTS.forEach(f=>{face(f.id,"regular");if(f.bold)face(f.id,"bold")});
   panel.innerHTML='<div class="ts-row"><div class="ts-fam">'+
    FONTS.map(f=>'<button type="button" data-f="'+f.id+'" aria-pressed="'+(it.font===f.id)+'">'+f.en+'<small style="font-family:PLF-'+f.id+'-regular">أبجد Ab</small></button>').join("")+
    '</div><div class="ts-seg"><button type="button" data-w="regular" aria-pressed="'+(it.weight==="regular")+'">'+T("Regular","عادي")+'</button>'+
    '<button type="button" data-w="bold" aria-pressed="'+(it.weight==="bold")+'">'+T("Bold","عريض")+'</button></div></div>';
   [...panel.querySelectorAll("[data-f]")].forEach(b=>b.onclick=()=>{it.font=b.dataset.f;openPanel("font");render()});
   [...panel.querySelectorAll("[data-w]")].forEach(b=>b.onclick=()=>{it.weight=b.dataset.w;openPanel("font");render()});
  }else if(id==="size"){
   if(kind==="pdf")rangeRow(T("Size (points)","الحجم (نقطة)"),it.size,4,120,1,"",v=>it.size=v);
   else rangeRow(T("Size (% of width)","الحجم (٪ من العرض)"),it.size,1,40,.5,"%",v=>it.size=v);
  }else if(id==="colour")colorRow(T("Text colour","لون النص"),it.color,v=>it.color=v);
  else if(id==="opacity")rangeRow(T("Opacity","الشفافية"),it.opacity,0,100,1,"%",v=>it.opacity=v);
  else if(id==="angle")rangeRow(T("Angle","الزاوية"),it.angle,-90,90,1,"°",v=>it.angle=v);
  else if(id==="outline"){
   colorRow(T("Outline colour","لون الحدود"),it.outlineColor,v=>it.outlineColor=v,
    '<label style="margin-top:10px"><span class="ts-val"><span>'+T("Outline width","سماكة الحدود")+'</span><output id="owo">'+it.outline+'</output></span><input id="ow" type="range" min="0" max="8" step="0.5" value="'+it.outline+'"></label>');
   const r=$("#ow",panel),o=$("#owo",panel);r.oninput=()=>{it.outline=+r.value;o.textContent=r.value;render()};
  }else if(id==="shadow"){
   colorRow(T("Shadow colour","لون الظل"),it.shadowColor,v=>it.shadowColor=v,
    '<label style="margin-top:10px"><span class="ts-val"><span>'+T("Shadow distance","مسافة الظل")+'</span><output id="swo">'+it.shadow+'</output></span><input id="sw" type="range" min="0" max="20" step="1" value="'+it.shadow+'"></label>');
   const r=$("#sw",panel),o=$("#swo",panel);r.oninput=()=>{it.shadow=+r.value;o.textContent=r.value;render()};
  }else if(id==="box"){
   panel.innerHTML='<div class="ts-seg"><button type="button" id="bton" aria-pressed="'+(!!it.box)+'">'+T("Background box","خلفية للنص")+'</button></div>'+
    '<label style="margin-top:10px"><span>'+T("Box colour","لون الخلفية")+'</span><input id="bc" type="color" value="'+it.boxColor+'"></label>'+
    '<label style="margin-top:10px"><span class="ts-val"><span>'+T("Box opacity","شفافية الخلفية")+'</span><output id="bao">'+it.boxAlpha+'%</output></span><input id="ba" type="range" min="0" max="100" step="1" value="'+it.boxAlpha+'"></label>'+
    '<label style="margin-top:10px"><span class="ts-val"><span>'+T("Padding","الحشو")+'</span><output id="bpo">'+it.boxPad+'</output></span><input id="bp" type="range" min="0" max="120" step="5" value="'+it.boxPad+'"></label>';
   $("#bton",panel).onclick=()=>{it.box=!it.box;openPanel("box");render()};
   $("#bc",panel).oninput=e=>{it.boxColor=e.target.value;render()};
   $("#ba",panel).oninput=e=>{it.boxAlpha=+e.target.value;$("#bao",panel).textContent=e.target.value+"%";render()};
   $("#bp",panel).oninput=e=>{it.boxPad=+e.target.value;$("#bpo",panel).textContent=e.target.value;render()};
  }else if(id==="align"){
   panel.innerHTML='<div class="ts-seg">'+["left","center","right"].map(a=>'<button type="button" data-a="'+a+'" aria-pressed="'+(it.align===a)+'">'+T(a==="left"?"Left":a==="right"?"Right":"Centre",a==="left"?"يسار":a==="right"?"يمين":"وسط")+'</button>').join("")+'</div>';
   [...panel.querySelectorAll("[data-a]")].forEach(b=>b.onclick=()=>{it.align=b.dataset.a;openPanel("align");render()});
  }else if(id==="spacing")rangeRow(T("Line spacing","تباعد السطور"),it.lineHeight,0.9,2.4,.05,"",v=>it.lineHeight=v);
  else if(id==="centre"){it.x=0.5;openPanel(null);render()}
 };

 /* ---------- load the file, show it ---------- */
 const showBody=()=>{body.hidden=false;paintChips();paintTools();openPanel("text")};
 $(".ts-pick input",root).onchange=async e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;
  say("");S.file=f;S.orig=false;dl.disabled=true;
  try{
   if(kind==="image"){
    S.bm=await createImageBitmap(f);
    showBody();await render();
   }else{
    const J=await JS();
    S.pdoc=await J.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;
    S.pages=S.pdoc.numPages;S.page=1;
    showBody();
    $(".ts-pages",root).hidden=S.pages<2;
    await render();
   }
   dl.disabled=false;
   if(cfg.onReady)cfg.onReady(S);
   await render();
  }catch(err){say(err&&err.message?err.message:T("That file could not be opened.","الملف ده ما اتحملش."))}
 };
 const origBtn=$(".ts-orig",root);
 origBtn.onclick=()=>{S.orig=!S.orig;origBtn.setAttribute("aria-pressed",String(S.orig));render()};
 [...root.querySelectorAll("[data-pg]")].forEach(b=>b.onclick=()=>{
  S.page=clamp(S.page+(+b.dataset.pg),1,S.pages);render();
 });
 if(cfg.extras)cfg.extras(extra,S,()=>render());

 /* ---------- download: same drawing code, full size ---------- */
 const save=async(blob,name)=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);a.download=name;a.textContent=name;
  const out=document.createElement("div");out.className="outs";out.append(a);
  const old=$(".outs",root);if(old)old.remove();
  root.append(out);a.click();
 };
 const baseName=()=>{const n=S.file?S.file.name.replace(/\.[^.]+$/,""):"file";return n};
 dl.onclick=async()=>{
  if(S.busy)return;S.busy=true;dl.disabled=true;say(kind==="pdf"?T("Building the PDF…","بجهّز الـPDF…"):T("Building the image…","بجهّز الصورة…"));
  try{
   if(kind==="image"){
    const W=S.bm.width,H=S.bm.height;
    const c=document.createElement("canvas");c.width=W;c.height=H;
    c.style.cssText="position:absolute;left:-9999px;top:0;width:"+W+"px;height:"+H+"px;direction:ltr";
    root.append(c);
    const x=c.getContext("2d");try{x.direction="ltr"}catch(e){}x.drawImage(S.bm,0,0,W,H);
    await Promise.all(S.items.map(async it=>{it.__fam=await face(it.font,it.weight)}));
    for(const it of S.items)drawCanvasItem(x,it,W,H,it.size/100*W,it.__fam);
    const blob=await new Promise(r=>c.toBlob(r,"image/png"));
    c.remove();
    await save(blob,baseName()+(cfg.suffix||"-text")+".png");
    say(T("Saved.","اتحفظت."));
   }else{
    const L=await LIB();
    const doc=await L.PDFDocument.load(await S.file.arrayBuffer(),{ignoreEncryption:true});
    const pages=doc.getPages();
    for(let i=0;i<pages.length;i++){
     const p=pages[i],sz=p.getSize();
     for(const it of S.items){
      const text=it.perPage?it.perPage(i+1,pages.length,baseName()):it.text;
      if(!String(text||"").trim())continue;
      if(hasArabic(text)){
       const r=await pdfArabicImage(doc,L,it,sz.width,sz.height,text,4);
       if(r)p.drawImage(r.img,{x:r.x,y:r.y,width:r.w,height:r.h,rotate:r.rotate});
       continue;
      }
      const ft=await pdfFont(doc,it.font,it.weight);
      const pc=Object.assign({},it,{
       color:hexRgb(L,it.color),boxColor:hexRgb(L,it.boxColor),
       outlineColor:hexRgb(L,it.outlineColor),shadowColor:hexRgb(L,it.shadowColor)
      });
      drawPdfItem(p,pc,ft,sz.width,sz.height,text);
     }
    }
    const bytes=await doc.save();
    await save(new Blob([bytes],{type:"application/pdf"}),baseName()+(cfg.suffix||"-text")+".pdf");
    say(T("Saved.","اتحفظت."));
   }
  }catch(err){
   say((err&&err.message)||T("That did not work. Try again.","حصلت مشكلة. جرّب تاني."));
  }finally{S.busy=false;dl.disabled=false}
 };
 window.__TS=S;
 return S;
};

/* ---------- the tools ---------- */
const IMPL=window.IMPL=window.IMPL||{};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const tokens=(t,i,n,file)=>String(t||"").replace(/\{page\}/g,i).replace(/\{pages\}/g,n).replace(/\{file\}/g,file||"");

const IMG={
 "add-text-to-image":{suffix:"-text",hint:T("Type the words, drag them where you want them, then download.","اكتب الكلام، اسحبه على الصورة حيث تحب، وبعدين نزّل."),
  items:[{label:"Text",text:"Your text",size:6,y:0.82,outline:1}]},
 "image-watermark":{suffix:"-watermark",hint:T("Drag the watermark anywhere on the picture.","اسحب العلامة المائية على الصورة زي ما تحب."),
  items:[{label:"Watermark",text:"© piclabs",size:5,opacity:50,y:0.93,align:"right",x:0.82}]},
 "add-caption":{suffix:"-caption",hint:T("Drag the caption into place; the box behind it is yours to style.","اسحب التعليق لمكانه، والخلفية اللي وراه تحت إيدك."),
  items:[{label:"Caption",text:"Caption",size:5,color:"#111111",box:true,boxColor:"#ffffff",boxAlpha:100,y:0.93}]},
 "meme-generator":{suffix:"-meme",hint:T("Both lines are draggable.","السطرين بيتسحبوا."),
  items:[{label:"Top",text:"WHEN IT WORKS",size:9,y:0.12,outline:2},{label:"Bottom",text:"FIRST TRY",size:9,y:0.88,outline:2}]}
};
Object.keys(IMG).forEach(slug=>{
 const c=IMG[slug];
 IMPL[slug]=el=>editor(el,{kind:"image",accept:"image/*",suffix:c.suffix,hint:c.hint,items:c.items.map(newItem)});
});

const PDFT={
 "pdf-watermark":{suffix:"-watermarked",hint:T("The page is the preview. Drag the watermark and it lands there in the file.","الصفحة هي المعاينة. اسحب العلامة المائية وهي هتنزل في نفس المكان."),
  items:[{label:"Watermark",text:"CONFIDENTIAL",size:48,opacity:25,angle:45,color:"#808080",y:0.5,align:"center",weight:"bold"}]},
 "pdf-page-numbers":{suffix:"-numbered",hint:T("Drag the number where you want it on every page.","اسحب الرقم لمكانه في كل الصفحات."),
  items:[{label:"Number",text:"1",size:10,color:"#404040",align:"center",y:0.06}],
  extras:(box,S)=>{
   S.opt=Object.assign({fmt:"1",start:1,skip:"0"},S.opt||{});
   box.innerHTML='<label>'+T("Format","الصيغة")+'<select id="xf">'+
    [["1","1"],["Page 1","Page 1"],["1 / N","1 / N"],["Page 1 of N","Page 1 of N"],["- 1 -","- 1 -"]]
     .map(o=>'<option value="'+o[0]+'"'+(S.opt.fmt===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select></label>'+
    '<label>'+T("Start at","يبدأ من")+'<input id="xs" type="number" value="'+S.opt.start+'"></label>'+
    '<label>'+T("First page is a cover","الصفحة الأولى غلاف")+'<select id="xk"><option value="0">'+T("No","لأ")+'</option><option value="1"'+(S.opt.skip==="1"?" selected":"")+'>'+T("Yes","أيوه")+'</option></select></label>';
   const apply=()=>{
    S.opt.fmt=$("#xf",box).value;S.opt.start=+$("#xs",box).value||1;S.opt.skip=$("#xk",box).value;
    S.items[0].perPage=(i,n)=>{
     if(S.opt.skip==="1"&&i===1)return "";
     const k=S.opt.start+i-1,f=S.opt.fmt;
     return f==="1"?String(k):f==="Page 1"?"Page "+k:f==="1 / N"?k+" / "+n:f==="Page 1 of N"?"Page "+k+" of "+n:"- "+k+" -";
    };
    S.items[0].text=S.items[0].perPage(1,1);
   };
   box.oninput=apply;apply();
  }},
 "pdf-add-date":{suffix:"-dated",hint:T("Drag the date anywhere; every page gets it in the same spot.","اسحب التاريخ لمكانه، وكل الصفحات هتاخده في نفس المكان."),
  items:[{label:"Date",text:today(),size:12,color:"#595959",align:"right",x:0.85,y:0.05}]},
 "pdf-bates":{suffix:"-bates",hint:T("Drag the numbering where you want it.","اسحب الترقيم لمكانه."),
  items:[{label:"Bates",text:"ACME-000001",size:9,color:"#000000",align:"right",x:0.85,y:0.05}],
  extras:(box,S)=>{
   S.opt=Object.assign({prefix:"ACME-",start:1,digits:6},S.opt||{});
   box.innerHTML='<label>'+T("Prefix","البادئة")+'<input id="bp" type="text" value="'+S.opt.prefix+'"></label>'+
    '<label>'+T("Start number","رقم البداية")+'<input id="bs" type="number" value="'+S.opt.start+'"></label>'+
    '<label>'+T("Digits","عدد الأرقام")+'<input id="bd" type="number" value="'+S.opt.digits+'"></label>';
   const apply=()=>{
    S.opt.prefix=$("#bp",box).value;S.opt.start=+$("#bs",box).value||1;S.opt.digits=Math.max(1,+$("#bd",box).value||6);
    S.items[0].perPage=i=>S.opt.prefix+String(S.opt.start+i-1).padStart(S.opt.digits,"0");
    S.items[0].text=S.items[0].perPage(1);
   };
   box.oninput=apply;apply();
  }},
 "pdf-header-footer":{suffix:"-headed",hint:T("Two lines: one at the top, one at the bottom. Drag each one, and {page}, {pages} and {file} fill themselves in.","سطرين: واحد فوق وواحد تحت. اسحب كل واحد، و{page} و{pages} و{file} بيتعبّوا لوحدهم."),
  items:[{label:T("Header","الهيدر"),text:"",size:9,color:"#404040",align:"center",y:0.96},
         {label:T("Footer","الفوتر"),text:"{file} · Page {page} of {pages}",size:9,color:"#404040",align:"center",y:0.04}],
  ready:(S)=>{const f=S.file?S.file.name.replace(/\.[^.]+$/,""):"";
   S.items[1].perPage=(i,n)=>tokens(S.items[1].text,i,n,f);
   S.items[0].perPage=(i,n)=>tokens(S.items[0].text,i,n,f)}
 }
};
Object.keys(PDFT).forEach(slug=>{
 const c=PDFT[slug];
 IMPL[slug]=el=>editor(el,{kind:"pdf",accept:"application/pdf",suffix:c.suffix,hint:c.hint,
  items:c.items.map(o=>newItem(Object.assign({font:"cairo",weight:"regular"},o))),
  extras:c.extras,onReady:c.ready});
});
window.PLTS_V="ts1";
window.PLTS={editor,newItem,FONTS,drawCanvasItem,face,layoutLine,wrapLines};
})();
