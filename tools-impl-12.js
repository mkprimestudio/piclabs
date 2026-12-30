/* piclabs tools - batch 12: the PDF editor (in-page render, annotations, real export) */
(()=>{
const{E,cv}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const kb=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
const rows=(res,list)=>{res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("")};
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/octet-stream"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${kb(b.size)})`;a.style.display="inline-block";a.style.marginTop="10px";out.append(a);return a};
const loadJS=(u,k)=>window[k]?Promise.resolve(window[k]):new Promise((ok,no)=>{const s=document.createElement("script");s.src=u;s.onload=()=>ok(window[k]);s.onerror=()=>no(Error("Could not load the PDF engine. Check your connection and try again."));document.head.append(s)});
const LIBU="https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js";
const JSU="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",JSW="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const L=async()=>{await loadJS(LIBU,"PDFLib");return window.PDFLib};
const J=async()=>{await loadJS(JSU,"pdfjsLib");const p=window.pdfjsLib;
 if(!p.GlobalWorkerOptions.workerSrc||!String(p.GlobalWorkerOptions.workerSrc).startsWith("blob"))p.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([await(await fetch(JSW)).text()],{type:"text/javascript"}));
 return p};
const hexrgb=(LB,c)=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(c||"#000000"));const n=m?parseInt(m[1],16):0;return LB.rgb((n>>16&255)/255,(n>>8&255)/255,(n&255)/255)};
const pngBytes=async bmp=>{const c=cv(bmp.width,bmp.height);c.getContext("2d").drawImage(bmp,0,0);const b=await new Promise(r=>c.toBlob(r,"image/png"));return new Uint8Array(await b.arrayBuffer())};
if(!window.Buffer){class Buf extends Uint8Array{copy(t,o=0){t.set(this.subarray(0,Math.min(this.length,t.length)),o);return t}slice(a,b){return new Buf(this.subarray(a,b))}toString(e){return e=="hex"?[...this].map(b=>b.toString(16).padStart(2,"0")).join(""):new TextDecoder().decode(this)}}
 window.Buffer={alloc:n=>new Buf(n),from:(x)=>typeof x=="string"?new TextEncoder().encode(x):new Buf(x instanceof ArrayBuffer?new Uint8Array(x):x),concat:a=>{const t=new Buf(a.reduce((n,c)=>n+c.length,0));let o=0;for(const c of a){t.set(c,o);o+=c.length}return t},isBuffer:x=>x instanceof Buf}}

const CSS=`<style id="pe-css">
.pe-file{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.stage.live label.pe-file{display:flex;align-items:center;justify-self:start;width:auto;max-width:100%;font-weight:400}
.pe-file input[type=file]{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.stage.live .pe-file .pe-filebtn{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 18px;border-radius:var(--r,10px);border:1px solid var(--brand);background:var(--brand);color:var(--brand-ink,#fff);font-weight:700;cursor:pointer}
.pe-fname{color:var(--mute);font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:56%}
/* the PDF canvas must never inherit the page RTL direction: pdf.js draws glyph by glyph
   and an inherited RTL ctx.direction drops letters from Latin runs */
#pe-bg,#pe-ov,.pv-cv{direction:ltr}
.pe-body{display:grid;gap:12px;min-width:0}
.pe-view{min-width:0;max-width:100%}
.pe-side{display:grid;gap:8px;min-width:0;align-content:start}
.pe-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0}
.pe-bar>button{min-height:42px;padding:0 13px;font-size:13px;font-weight:600;border-radius:10px;border:1px solid var(--line,#d8dee9);background:var(--panel,#fff);color:inherit;cursor:pointer;touch-action:manipulation}
.pe-bar>button.on{background:var(--brand);border-color:var(--brand);color:#fff}
.pe-bar>button.primary{background:#e8443a;border-color:#e8443a;color:#fff;margin-left:auto}
.pe-grp{display:inline-flex;align-items:center;gap:2px;border:1px solid var(--line,#d8dee9);border-radius:10px;background:var(--panel,#fff);padding:2px}
.pe-grp button{min-height:38px;min-width:40px;padding:0 8px;font-size:14px;font-weight:600;border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer}
.pe-grp span{font-size:12.5px;padding:0 6px;min-width:72px;text-align:center;white-space:nowrap;color:var(--mute,#64748b)}
.pe-opts{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:2px 0 10px}
.pe-opts label{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;border:1px solid var(--line,#d8dee9);border-radius:10px;background:var(--panel,#fff);padding:3px 8px;min-height:38px}
.pe-opts input[type=number]{width:62px;min-height:30px}
.pe-opts input[type=text]{width:120px;min-height:30px}
.pe-opts input[type=color]{width:38px;height:30px;padding:0;border:0;background:none}
#pe-ed{min-width:0;max-width:100%}
#pe-ed>*{min-width:0;max-width:100%;box-sizing:border-box}
#pe-ed label{max-width:100%;box-sizing:border-box}
#pe-ed input[type=file]{max-width:100%}
.pe-bar>button.pe-ic{min-width:44px;min-height:44px;padding:0;display:inline-flex;align-items:center;justify-content:center}
.pe-bar>button.pe-ic svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.pe-bar>button.pe-ic[data-m="select"] svg,.pe-bar>button.pe-ic[data-m="redact"] svg{fill:currentColor;stroke:none}
#pe-wrap{display:block;overflow:auto;width:100%;max-width:100%;box-sizing:border-box;background:var(--soft);border-radius:10px;padding:8px;-webkit-overflow-scrolling:touch}
#pe-page{position:relative;display:inline-block;line-height:0}
#pe-bg{display:block;border-radius:4px;box-shadow:0 1px 8px rgba(15,23,42,.18);background:var(--panel)}
#pe-ov{position:absolute;left:0;top:0;touch-action:none}
#pe-pad{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px}
#pe-pad .box{background:var(--panel);border-radius:14px;padding:14px;max-width:560px;width:100%;box-shadow:0 20px 60px rgba(15,23,42,.35)}
#pe-pad .box p{margin:0 0 8px;font-weight:600;color:var(--ink)}
#pe-pad canvas{width:100%;height:auto;background:var(--panel);border:1px dashed #cbd5e1;border-radius:10px;touch-action:none;display:block}
#pe-pad .row{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
#pe-pad .row button{min-height:42px;padding:0 14px;border-radius:10px;border:1px solid #cbd5e1;background:var(--soft);font-weight:600;font-size:13px;cursor:pointer;color:var(--ink)}
#pe-pad .row button.ok{background:var(--brand);border-color:var(--brand);color:#fff}
.pe-textedit{display:grid;gap:9px;padding:13px;border:1px solid var(--line,#d8dee9);border-radius:13px;background:var(--panel,#fff);min-width:0}
.pe-texthead{display:flex;justify-content:space-between;gap:8px;align-items:center}.pe-texthead strong{font-size:14px}.pe-texthead span,.pe-hint{font-size:11px;color:var(--mute,#64748b)}
.pe-textedit>p{font-size:12px;color:var(--mute,#64748b);margin:0;line-height:1.5}
.pe-textlist{display:grid;gap:5px;max-height:190px;overflow:auto}
.pe-textitem{display:block;width:100%;text-align:left;padding:9px 10px;border:1px solid var(--line,#d8dee9);border-radius:8px;background:var(--panel,#fff);color:inherit;font-size:12px;line-height:1.45;cursor:pointer;overflow-wrap:anywhere}
.pe-textitem.on{border-color:var(--brand);background:rgba(79,70,229,.08)}
.pe-textlabel{display:grid;gap:5px;font-size:12px;font-weight:600}
.pe-textlabel textarea{width:100%;box-sizing:border-box;border:1px solid var(--line,#d8dee9);border-radius:9px;padding:10px;background:var(--panel,#fff);color:inherit;font:inherit;resize:vertical}
.pe-textactions{display:flex;gap:6px;flex-wrap:wrap}.pe-textactions button{min-height:38px;padding:0 11px;border-radius:8px;border:1px solid var(--line,#d8dee9);background:var(--panel,#fff);color:inherit;font-weight:600;font-size:12px;cursor:pointer}.pe-textactions #pe-textapply{background:var(--brand);border-color:var(--brand);color:var(--brand-ink,#fff)}
.pe-tpanel{display:grid;gap:9px;padding:13px;border:1px solid var(--line,#d8dee9);border-radius:13px;background:var(--panel,#fff);min-width:0}
.pe-tpanel[hidden]{display:none}
.pe-tpanel textarea{width:100%;box-sizing:border-box;border:1px solid var(--line,#d8dee9);border-radius:9px;padding:10px;background:var(--panel,#fff);color:inherit;font-family:PiclabsArabic,Helvetica,Arial,sans-serif;font-size:17px;line-height:1.7;resize:vertical}
.pe-trow{display:flex;gap:8px;flex-wrap:wrap;align-items:end}
.pe-trow label{display:grid;gap:4px;font-size:12px;font-weight:600}
.pe-trow input[type=number]{width:74px;padding:7px;border:1px solid var(--line,#d8dee9);border-radius:8px;background:var(--panel,#fff);color:inherit;font:inherit}
.pe-trow input[type=color]{width:52px;height:38px;padding:2px;border:1px solid var(--line,#d8dee9);border-radius:8px;background:var(--panel,#fff)}
.pe-trow select{padding:8px;border:1px solid var(--line,#d8dee9);border-radius:8px;background:var(--panel,#fff);color:inherit;font:inherit}
.pe-trow button{min-height:38px;padding:0 12px;border-radius:8px;border:1px solid #fca5a5;background:#fef2f2;color:#b91c1c;font-weight:700;font-size:12px;cursor:pointer}
@font-face{font-family:PiclabsArabic;src:url(/fonts/NotoNaskhArabic-Regular.ttf) format("truetype");font-display:swap}
@media(min-width:900px){.pe-body{grid-template-columns:minmax(0,1fr) 350px}}
@media(max-width:560px){.pe-bar>button{font-size:12px;padding:0 10px;min-height:40px}.pe-bar>button.pe-ic{padding:0;min-width:44px;min-height:44px}.pe-grp span{min-width:58px;font-size:12px}.pe-opts label{font-size:12px}.pe-opts input[type=text]{width:96px}.pe-bar.pe-nav>button.primary{flex:1 1 100%;margin-left:0;min-height:48px;font-size:14px}}
</style>`;

const meas=cv(4,4).getContext("2d");
const fontOf=it=>`${it.s}px Helvetica,Arial,sans-serif`;
const ARSTACK='PiclabsArabic,Helvetica,Arial,sans-serif';
let syncTP=()=>{};
const tMeasure=(t,size)=>{meas.font=`${size}px ${ARSTACK}`;try{return meas.measureText(t).width}catch(e){return t.length*size*0.55}};
const textLines=it=>{
 const w=Math.max(24,it.w||200),out=[];
 for(const para of String(it.text==null?"":it.text).split("\n")){
  if(!para.trim()){out.push("");continue}
  const words=para.split(/(\s+)/).filter(x=>x.length);let line="";
  for(const word of words){
   const test=line?line+word:word;
   if(tMeasure(test,it.s)>w&&line.trim()){out.push(line.replace(/\s+$/,""));line=/^\s+$/.test(word)?"":word}
   else line=test;
  }
  if(line.trim())out.push(line.replace(/\s+$/,""));
 }
 return out.length?out:[""];
};
let arKitLoaded=null,arBytesCache=null;
const ensureArFont=async(outDoc)=>{
 if(!arKitLoaded){await loadJS("https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js","fontkit");arKitLoaded=window.fontkit}
 try{outDoc.registerFontkit(arKitLoaded)}catch(_){}
 if(!arBytesCache)arBytesCache=await (await fetch("/fonts/NotoNaskhArabic-Regular.ttf")).arrayBuffer();
 return await outDoc.embedFont(arBytesCache,{subset:false});
};
window.ensureArFont=ensureArFont;
const drawTextItem=(g,it)=>{
 const w=Math.max(24,it.w||200),lh=it.s*1.32,lines=textLines(it);
 g.save();g.fillStyle=it.c||"#111";g.textBaseline="alphabetic";
 g.font=`${it.s}px ${ARSTACK}`;
 lines.forEach((line,i)=>{
  const rtl=window.AR?AR.rtl(line):false;
  const al=it.align||"auto";
  g.direction=rtl?"rtl":"ltr";
  g.textAlign=al==="right"?"right":al==="center"?"center":al==="left"?"left":(rtl?"right":"left");
  const x=g.textAlign==="right"?it.x+w:g.textAlign==="center"?it.x+w/2:it.x;
  g.fillText(line,x,it.y+it.s*0.95+i*lh);
 });
 g.restore();
};
const textW=it=>{meas.font=fontOf(it);return meas.measureText(it.text).width};
const box=it=>{
 if(it.t==="line"||it.t==="arrow")return{x:Math.min(it.x,it.x2),y:Math.min(it.y,it.y2),w:Math.abs(it.x2-it.x),h:Math.abs(it.y2-it.y)};
 if(it.t==="text")return{x:it.x,y:it.y,w:Math.max(24,it.w||200),h:Math.max(it.s*1.3,textLines(it).length*it.s*1.32)};
 return{x:it.x,y:it.y,w:it.w,h:it.h};
};
const arrowGeom=it=>{const a=Math.atan2(it.y2-it.y,it.x2-it.x);const len=8+2.5*(it.s||2);return{a,p1:{x:it.x2-len*Math.cos(a-0.45),y:it.y2-len*Math.sin(a-0.45)},p2:{x:it.x2-len*Math.cos(a+0.45),y:it.y2-len*Math.sin(a+0.45)}}};
const clone=it=>Object.assign({},it,it.pts?{pts:it.pts.map(q=>[q[0],q[1]])}:null);

I["pdf-editor"]=el=>{
 if(!document.getElementById("pe-css"))document.head.insertAdjacentHTML("beforeend",CSS);
 stage(el,`
 <label class="pe-file"><span class="pe-filebtn">Choose a PDF</span><span id="pe-fname" class="pe-fname"></span><input type="file" id="pe-f" accept=".pdf,application/pdf"></label>
 <div id="pe-ed" hidden>
  <div class="pe-body">
   <div class="pe-view">
  <div id="pe-wrap"><div id="pe-page"><canvas id="pe-bg"></canvas><canvas id="pe-ov"></canvas></div></div>
   </div>
   <div class="pe-side">
  <div class="pe-bar" id="pe-tools">
   <button data-m="select" class="pe-ic on" title="Select and move" aria-label="Select and move"><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L10 19z"/></svg></button>
   <button data-m="text" class="pe-ic" title="Add text" aria-label="Add text"><svg viewBox="0 0 24 24"><path d="M5 6V4h14v2M12 4v16M9 20h6"/></svg></button>
   <button data-m="image" class="pe-ic" title="Place an image" aria-label="Place an image"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.4"/><path d="M4 17l5-4 4 3 3-3 4 4"/></svg></button>
   <button data-m="highlight" class="pe-ic" title="Highlight" aria-label="Highlight"><svg viewBox="0 0 24 24"><path d="M4 20h16"/><path d="M8 16l1-4 7-7 3 3-7 7z"/></svg></button>
   <button data-m="underline" class="pe-ic" title="Underline" aria-label="Underline"><svg viewBox="0 0 24 24"><path d="M7 4v7a5 5 0 0010 0V4"/><path d="M5 20h14"/></svg></button>
   <button data-m="draw" class="pe-ic" title="Draw freehand" aria-label="Draw freehand"><svg viewBox="0 0 24 24"><path d="M4 20l1-4 10-10 3 3-10 10z"/><path d="M14 6l4 4"/></svg></button>
   <button data-m="rect" class="pe-ic" title="Rectangle" aria-label="Rectangle"><svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="12" rx="1"/></svg></button>
   <button data-m="ellipse" class="pe-ic" title="Circle" aria-label="Circle"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg></button>
   <button data-m="line" class="pe-ic" title="Line" aria-label="Line"><svg viewBox="0 0 24 24"><path d="M5 19L19 5"/></svg></button>
   <button data-m="arrow" class="pe-ic" title="Arrow" aria-label="Arrow"><svg viewBox="0 0 24 24"><path d="M5 19L19 5"/><path d="M12 5h7v7"/></svg></button>
   <button data-m="sign" class="pe-ic" title="Signature" aria-label="Signature"><svg viewBox="0 0 24 24"><path d="M3 17c3-9 5 3 8-3s3 5 10-2"/></svg></button>
   <button data-m="redact" class="pe-ic" title="Redact: the text underneath is removed" aria-label="Redact"><svg viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="8" rx="1"/></svg></button>
   <button id="pe-del" class="pe-ic" title="Delete the selected item" aria-label="Delete the selected item"><svg viewBox="0 0 24 24"><path d="M5 7h14M9 7V5h6v2M8 7l1 13h6l1-13"/></svg></button>
  </div>
  <div class="pe-bar pe-nav">
   <button id="pe-undo" title="Undo" aria-label="Undo">&#8630;</button>
   <button id="pe-redo" title="Redo" aria-label="Redo">&#8631;</button>
   <span class="pe-grp"><button id="pe-zo" title="Zoom out">&minus;</button><span id="pe-zl">100%</span><button id="pe-zi" title="Zoom in">+</button><button id="pe-fit" title="Fit the page to the screen">Fit</button></span>
   <span class="pe-grp"><button id="pe-prev" title="Previous page">&lsaquo;</button><span id="pe-pgl">Page 1 of 1</span><button id="pe-next" title="Next page">&rsaquo;</button></span>
   <button id="pe-up" title="Move current page earlier">Move ←</button><button id="pe-down" title="Move current page later">Move →</button><button id="pe-rotate" title="Rotate current page 90 degrees">Rotate page ↻</button><button id="pe-delete-page" title="Exclude current page from exported PDF">Delete page</button>
   <button id="pe-save" class="primary">Export PDF</button>
  </div>
  <div class="pe-opts">
   <label>Colour<input type="color" id="pe-col" value="#e8443a"></label>
   <label>Font<input type="number" id="pe-fs" value="16" min="6" max="120"></label>
   <label>Stroke<input type="number" id="pe-sw" value="2" min="1" max="24" step="0.5"></label>
   <label>Text<input type="text" id="pe-tx" value="Text"></label>
   <label class="pe-file"><span class="pe-filebtn">Picture</span><span id="pe-iname" class="pe-fname"></span><input type="file" id="pe-img" accept="image/*"></label>
  </div>
   </div>
  </div>
  <section class="pe-textedit" aria-label="Edit PDF text">
   <div class="pe-texthead"><strong>Text content editor</strong><span id="pe-textcount">Select a text block</span></div>
   <p>Choose an extracted text block and apply a visual replacement. This preserves the page appearance but does not rewrite the original PDF text objects.</p>
   <div id="pe-textlist" class="pe-textlist"><div class="pe-empty">Open a PDF to extract its text.</div></div>
   <label class="pe-textlabel">Selected text<textarea id="pe-textvalue" rows="4" placeholder="Select a text block above"></textarea></label>
   <div class="pe-ocrbox"><span id="pe-ocrstatus" class="pe-ocrst"></span><button type="button" id="pe-ocrai" class="pe-ocrai" hidden>Fix with AI</button><span id="pe-aitoggle" class="ai-toggle"></span><span id="pe-ocrnote" class="ai-note"></span></div>
   <div class="pe-textactions"><button type="button" id="pe-textapply">Apply text change</button><button type="button" id="pe-textcancel">Reset selection</button><button type="button" id="pe-textextract">Extract page text</button></div>
   <p class="pe-hint">Edits are exported as real text: the original text under a replacement is removed and the new text is written as selectable, searchable text. Text inside a scanned image can only be covered.</p>
  </section>
  <section class="pe-tpanel" id="pe-tpanel" hidden aria-label="Edit the selected text box">
   <div class="pe-texthead"><strong>Text box</strong><span id="pe-tinfo">Arabic and English</span></div>
   <textarea id="pe-tedit" rows="3" dir="auto" placeholder="Type here..."></textarea>
   <div class="pe-trow">
    <label>Size<input type="number" id="pe-tsize" min="6" max="160" step="1" value="16"></label>
    <label>Colour<input type="color" id="pe-tcolor" value="#111111"></label>
    <label>Align<select id="pe-talign"><option value="auto">Auto</option><option value="right">Right</option><option value="center">Center</option><option value="left">Left</option></select></label>
    <button type="button" id="pe-tdel">Delete box</button>
   </div>
  </section>
  <p class="msg" id="pe-msg" style="color:var(--mute)">Everything happens in this tab. Nothing is uploaded.</p>
  <div class="outs" id="pe-out"></div>
  <dl id="pe-res"></dl>
 </div>`);

 const msg=$("#pe-msg",el),bg=$("#pe-bg",el),ov=$("#pe-ov",el),wrap=$("#pe-wrap",el);
 const dpr=Math.min(2,window.devicePixelRatio||1);
 let doc=null,srcBytes=null,file=null,pageNo=0,sc=1,mode="select",items=[],sel=null,drawing=null,drag=null,sigBmp=null,picBmp=null,manualZoom=false;
 const tpanel=$("#pe-tpanel",el),tedit=$("#pe-tedit",el),tsize=$("#pe-tsize",el),tcolor=$("#pe-tcolor",el),talign=$("#pe-talign",el);
 syncTP=()=>{
  const it=sel&&sel.t==="text"&&sel.p===pageNo?sel:null;
  tpanel.hidden=!it;
  if(!it)return;
  if(tedit.value!==it.text)tedit.value=it.text;
  if(tsize.value!==String(it.s))tsize.value=it.s;
  if(tcolor.value!==(it.c||"#111111"))tcolor.value=it.c||"#111111";
  if(talign.value!==(it.align||"auto"))talign.value=it.align||"auto";
 };
 tedit.oninput=()=>{if(sel&&sel.t==="text"){sel.text=tedit.value;paint()}};
 tedit.onchange=()=>{if(sel&&sel.t==="text")push()};
 tsize.oninput=()=>{if(sel&&sel.t==="text"){sel.s=Math.max(6,+tsize.value||16);paint()}};
 tsize.onchange=()=>{if(sel&&sel.t==="text")push()};
 tcolor.oninput=()=>{if(sel&&sel.t==="text"){sel.c=tcolor.value;paint()}};
 tcolor.onchange=()=>{if(sel&&sel.t==="text")push()};
 talign.onchange=()=>{if(sel&&sel.t==="text"){sel.align=talign.value;paint();push()}};
 $("#pe-tdel",el).onclick=()=>{if(sel){items=items.filter(x=>x!==sel);sel=null;paint();push();setMsg(PLT("Text box deleted.","تم حذف صندوق النص."))}};
 if(document.fonts&&document.fonts.load)document.fonts.load("20px PiclabsArabic").then(()=>paint()).catch(()=>{});
 const deletedPages=new Set(),pageRotations=new Map();let pageOrder=[];
 let hist=[[]],hi=0,pw=612,ph=792;

 const setMsg=t=>{msg.textContent=t};
 const push=()=>{hist=hist.slice(0,hi+1);hist.push(items.map(clone));if(hist.length>80)hist.shift();hi=hist.length-1};
 const setMode=m=>{mode=m;el.querySelectorAll("[data-m]").forEach(b=>b.classList.toggle("on",b.dataset.m===m))};

 const paint=()=>{
  const g=ov.getContext("2d");g.direction="ltr";
  g.setTransform(dpr*sc,0,0,dpr*sc,0,0);
  g.clearRect(0,0,ov.width/dpr/sc,ov.height/dpr/sc);
  for(const it of items)if(it.p===pageNo)drawItem(g,it);
  try{syncTP()}catch(_){}
  if(sel&&sel.p===pageNo){const b=box(sel);g.save();g.setLineDash([4/sc*1.2,3/sc*1.2]);g.lineWidth=1.4/sc*1.2;g.strokeStyle="#2563eb";g.strokeRect(b.x-2,b.y-2,b.w+4,b.h+4);g.restore()}
 };
 const drawItem=(g,it)=>{
  const c=it.c||"#000";
  if(it.t==="replaceText"){g.fillStyle="#fff";g.fillRect(it.x,it.y,it.w,it.h);g.fillStyle=it.c||"#111";g.font=`${it.s||12}px Helvetica,Arial,sans-serif`;g.textBaseline="top";g.fillText(it.text,it.x+1,it.y+1,Math.max(8,it.w-2))}
  else if(it.t==="highlight"){g.save();g.globalAlpha=.35;g.fillStyle=c;g.fillRect(it.x,it.y,it.w,it.h);g.restore()}
  else if(it.t==="redact"){g.fillStyle="#000";g.fillRect(it.x,it.y,it.w,it.h)}
  else if(it.t==="underline"){g.strokeStyle=c;g.lineWidth=Math.max(1,it.s);g.beginPath();g.moveTo(it.x,it.y+it.h);g.lineTo(it.x+it.w,it.y+it.h);g.stroke()}
  else if(it.t==="draw"){if(!it.pts||it.pts.length<2)return;g.strokeStyle=c;g.lineWidth=it.s;g.lineJoin="round";g.lineCap="round";g.beginPath();it.pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
  else if(it.t==="rect"){g.strokeStyle=c;g.lineWidth=it.s;g.strokeRect(it.x,it.y,it.w,it.h)}
  else if(it.t==="ellipse"){g.strokeStyle=c;g.lineWidth=it.s;g.beginPath();g.ellipse(it.x+it.w/2,it.y+it.h/2,Math.abs(it.w)/2,Math.abs(it.h)/2,0,0,Math.PI*2);g.stroke()}
  else if(it.t==="line"||it.t==="arrow"){g.strokeStyle=c;g.lineWidth=it.s;g.lineCap="round";g.beginPath();g.moveTo(it.x,it.y);g.lineTo(it.x2,it.y2);g.stroke();
   if(it.t==="arrow"){const a=arrowGeom(it);g.beginPath();g.moveTo(a.p1.x,a.p1.y);g.lineTo(it.x2,it.y2);g.lineTo(a.p2.x,a.p2.y);g.stroke()}}
  else if(it.t==="text"){drawTextItem(g,it)}
  else if(it.t==="image"&&it.bmp){g.drawImage(it.bmp,it.x,it.y,it.w,it.h)}
 };

 const render=async()=>{
  if(!doc)return;
  const p=await doc.getPage(pageNo+1);
  const rot=((p.rotate||0)+(pageRotations.get(pageNo)||0))%360;
  const vp=p.getViewport({scale:1,rotation:rot});pw=vp.width;ph=vp.height;
  const px=Math.max(60,Math.round(pw*sc)),py=Math.max(60,Math.round(ph*sc));
  for(const c of [bg,ov]){c.style.width=px+"px";c.style.height=py+"px";c.width=Math.round(px*dpr);c.height=Math.round(py*dpr)}
  const g=bg.getContext("2d");g.direction="ltr";g.setTransform(1,0,0,1,0,0);g.fillStyle="#fff";g.fillRect(0,0,bg.width,bg.height);
  const v2=p.getViewport({scale:sc*dpr,rotation:rot});
  await p.render({canvasContext:g,viewport:v2}).promise;
  $("#pe-pgl",el).textContent=`Page ${pageOrder.indexOf(pageNo)+1} of ${pageOrder.length}${deletedPages.has(pageNo)?" · excluded":""}`;
  $("#pe-delete-page",el).textContent=deletedPages.has(pageNo)?"Restore page":"Delete page";
  $("#pe-zl",el).textContent=Math.round(sc*100)+"%";
  paint();
 };
 const setZoom=async n=>{manualZoom=true;sc=Math.max(.15,Math.min(4,n));await render()};
 const fit=async()=>{if(!doc)return;const cs=getComputedStyle(wrap);const w=(wrap.clientWidth||0)-(parseFloat(cs.paddingLeft)||0)-(parseFloat(cs.paddingRight)||0)-2;sc=Math.max(.15,Math.min(4,(w>80?w:280)/pw));await render()};
 const gotoPage=async index=>{if(!doc||!pageOrder.length)return;pageNo=pageOrder[Math.max(0,Math.min(pageOrder.length-1,index))];sel=null;await render();await extractPageText()};

 let textBlocks=[],activeText=null;
 /* every page the user opens is read automatically: render → OCR → text box, cached per page */
 const ocrCache=new Map();let ocrSeq=0,ocrPage=-1;
 const ocrUI=()=>({st:$("#pe-ocrstatus",el),ai:$("#pe-ocrai",el),note:$("#pe-ocrnote",el),toggle:$("#pe-aitoggle",el)});
 const loadPPOCR=()=>window.PPOCR?Promise.resolve(window.PPOCR):new Promise((res,rej)=>{
  const sc=document.createElement("script");sc.src="/tools-impl-13.js?v="+((window.PLSET&&window.PLSET.build)||"1");
  sc.onload=()=>window.PPOCR?res(window.PPOCR):rej(Error("engine"));sc.onerror=()=>rej(Error("network"));document.head.append(sc)});
 const useOCRText=(pno,rec)=>{
  if(pageNo!==pno||!rec)return;
  const area=$("#pe-textvalue",el);if(!area)return;
  area.value=rec.text;area.dir=/[\u0600-\u06FF]/.test(rec.text)?"rtl":"auto";
  const cnt=$("#pe-textcount",el);if(cnt)cnt.textContent="OCR";
  const lst=$("#pe-textlist",el);const emp=lst&&lst.querySelector(".pe-empty");if(emp)emp.textContent=PLTXT("Text read with OCR — edit it in the box below.");
  activeText={id:"ocr"+pno,x:24,y:24,w:Math.max(80,pw-48),h:Math.max(60,rec.lines*16),s:12,p:pno};
  const ui=ocrUI();
  if(ui.ai&&window.PLAICLEAN){ui.ai.hidden=false;
   if(!ui.ai.__wired){ui.ai.__wired=1;window.PLAICLEAN.wire({area,ai:ui.ai,note:ui.note,toggle:ui.toggle,privacy:ui.privacy})}}
 };
 const autoOCR=async pno=>{
  if(!doc)return;
  if(ocrCache.has(pno)){useOCRText(pno,ocrCache.get(pno));return}
  if(ocrPage===pno)return;
  ocrPage=pno;const my=++ocrSeq;const ui=ocrUI();
  if(ui.st)ui.st.textContent="بقرأ الصفحة "+(pno+1)+"…";
  try{
   const PP=await loadPPOCR();if(my!==ocrSeq)return;
   const page=await doc.getPage(pno+1);
   const v0=page.getViewport({scale:1});
   const sc2=Math.min(2,1600/Math.max(v0.width,v0.height));
   const vp=page.getViewport({scale:sc2});
   const cv=document.createElement("canvas");cv.width=Math.round(vp.width);cv.height=Math.round(vp.height);
   const cx=cv.getContext("2d");cx.fillStyle="#fff";cx.fillRect(0,0,cv.width,cv.height);
   await page.render({canvasContext:cx,viewport:vp}).promise;if(my!==ocrSeq)return;
   const eng=await PP.open("ara+eng",p=>{if(my===ocrSeq&&ui.st&&p&&p.total)ui.st.textContent="بجهّز القارئ… "+Math.round(p.loaded/p.total*100)+"%"});
   const res=await eng.recognize(cv);if(my!==ocrSeq)return;
   const txt=((res&&res.text)||"").trim();
   const rec={text:txt,lines:(res&&res.lines||[]).length||txt.split("\n").length};
   ocrCache.set(pno,rec);
   if(my===ocrSeq&&ui.st)ui.st.textContent="";
   useOCRText(pno,rec);
  }catch(e){
   if(my===ocrSeq){if(ui.st)ui.st.textContent="";
    const lst=$("#pe-textlist",el),emp=lst&&lst.querySelector(".pe-empty");
    if(emp&&pageNo===pno){emp.textContent=PLTXT("Couldn't read this page. The scan may be too faint.");
     if(!lst.querySelector(".pe-ocrgo")){const b=document.createElement("button");b.type="button";b.className="pe-ocrgo";b.textContent=PLTXT("Try again");
      b.onclick=()=>{b.remove();emp.textContent=PLTXT("Reading this page…");ocrCache.delete(pno);autoOCR(pno)};lst.append(b)}}}}
  finally{if(my===ocrSeq)ocrPage=-1}
 };
 const extractPageText=async()=>{
  if(!doc)return;
  activeText=null;
  const list=$("#pe-textlist",el),count=$("#pe-textcount",el);
  list.innerHTML='<div class="pe-empty">Extracting text…</div>';
  try{
   const page=await doc.getPage(pageNo+1),content=await page.getTextContent(),vp=page.getViewport({scale:1});
   textBlocks=content.items.filter(x=>x.str&&x.str.trim()).map((x,i)=>{
    const tr=window.pdfjsLib.Util.transform(vp.transform,x.transform),h=Math.max(7,Math.hypot(tr[2],tr[3]));
    return {id:i,text:x.str,x:tr[4],y:tr[5]-h,w:Math.max(x.width||0,h*.5),h:h*1.35,s:h*.88,p:pageNo};
   });
   list.innerHTML="";
   if(!textBlocks.length){
    list.innerHTML='<div class="pe-empty">Reading this page…</div>';
    count.textContent="OCR";
    autoOCR(pageNo);
    return;
   }
   textBlocks.forEach(b=>{
    const btn=document.createElement("button");btn.type="button";btn.className="pe-textitem";btn.textContent=b.text;btn.title="Select text block";
    btn.onclick=()=>{activeText=b;$("#pe-textvalue",el).value=b.text;count.textContent=`Block ${b.id+1} · Page ${pageNo+1}`;list.querySelectorAll(".pe-textitem").forEach(x=>x.classList.remove("on"));btn.classList.add("on")};
    list.append(btn);
   });
   count.textContent=`${textBlocks.length} text blocks`;
   autoOCR(pageNo);
  }catch(err){list.textContent=PLTXT("Could not extract text from this page.");count.textContent=PLTXT("Extraction failed")}
 };
 const applyTextChange=()=>{
  if(!activeText){setMsg(PLT("Select a text block first.","اختار بلوك نص الأول."));return}
  const value=$("#pe-textvalue",el).value;
  if(!value.trim()){setMsg(PLT("Updated text cannot be empty. Use a whiteout or redaction tool to remove content.","النص الجديد ما ينفعش يكون فاضي. استخدم أداة التغطية أو الحجب عشان تشيل محتوى."));return}
  const existing=items.find(x=>x.t==="replaceText"&&x.p===pageNo&&x.sourceId===activeText.id);
  const change={t:"replaceText",p:pageNo,x:activeText.x,y:activeText.y,w:Math.max(activeText.w,Math.min(500,value.length*(activeText.s||12)*.55)),h:Math.max(activeText.h,(activeText.s||12)*1.45),s:activeText.s||12,c:"#111111",text:value,sourceId:activeText.id};
  if(existing)Object.assign(existing,change);else items.push(change);
  paint();push();setMsg(PLT("Text replacement applied to the page preview. Export to save it.","تم تطبيق استبدال النص في المعاينة. صدّر الملف عشان يتحفظ."));
 };

 const P=e=>{const r=ov.getBoundingClientRect();return{x:(e.clientX-r.left)/sc,y:(e.clientY-r.top)/sc}};
 const inside=(it,p)=>{const b=box(it);const pad=4;return p.x>=b.x-pad&&p.x<=b.x+b.w+pad&&p.y>=b.y-pad&&p.y<=b.y+b.h+pad};
 const coords=it=>({x:it.x,y:it.y,w:it.w,h:it.h,x2:it.x2,y2:it.y2,pts:it.pts?it.pts.map(q=>[q[0],q[1]]):null});
 const shift=(it,c,dx,dy)=>{it.x=c.x+dx;it.y=c.y+dy;if(c.w!=null){it.w=c.w;it.h=c.h}if(c.x2!=null){it.x2=c.x2+dx;it.y2=c.y2+dy}if(c.pts)it.pts=c.pts.map(q=>[q[0]+dx,q[1]+dy])};
 const norm=it=>{if(it.t==="line"||it.t==="arrow")return;if(it.w<0){it.x+=it.w;it.w=-it.w}if(it.h<0){it.y+=it.h;it.h=-it.h}};

 const openPad=()=>{
  const d=document.createElement("div");d.id="pe-pad";
  d.innerHTML=`<div class="box"><p>Draw your signature</p><canvas id="pe-padc" width="1040" height="360"></canvas>
   <div class="row"><button id="pe-padclr">Clear</button><button id="pe-padok" class="ok">Use signature</button><button id="pe-padx">Cancel</button></div></div>`;
  document.body.append(d);
  const c=$("#pe-padc",d),g=c.getContext("2d");
  g.lineWidth=7;g.lineCap="round";g.lineJoin="round";g.strokeStyle="#0b1220";
  let on=false,lp=null;
  const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*c.width,(e.clientY-r.top)/r.height*c.height]};
  c.addEventListener("pointerdown",e=>{on=true;try{c.setPointerCapture(e.pointerId)}catch(_){}const p=pos(e);lp=p;g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0]+.1,p[1]+.1);g.stroke()});
  c.addEventListener("pointermove",e=>{if(!on)return;const p=pos(e);g.beginPath();g.moveTo(lp[0],lp[1]);g.lineTo(p[0],p[1]);g.stroke();lp=p});
  c.addEventListener("pointerup",()=>{on=false});
  c.addEventListener("pointercancel",()=>{on=false});
  $("#pe-padclr",d).onclick=()=>g.clearRect(0,0,c.width,c.height);
  $("#pe-padx",d).onclick=()=>d.remove();
  $("#pe-padok",d).onclick=async()=>{
   const t=g.getImageData(0,0,c.width,c.height).data;let any=false;for(let i=3;i<t.length;i+=4)if(t[i]){any=true;break}
   if(!any){setMsg(PLT("Draw a signature first.","ارسم توقيع أولًا."));return}
   sigBmp=await createImageBitmap(c);d.remove();setMode("sign");setMsg(PLT("Tap the page to place your signature.","دوس على الصفحة عشان تحط توقيعك."));
  };
 };

 ov.addEventListener("pointerdown",async e=>{
  if(!doc)return;
  try{ov.setPointerCapture(e.pointerId)}catch(_){}
  const p=P(e),col=$("#pe-col",el).value,fs=Math.max(6,+$("#pe-fs",el).value||16),sw=Math.max(1,+$("#pe-sw",el).value||2);
  if(mode==="select"){if(sel&&sel.p===pageNo&&sel.t==="text"){const sb=box(sel);if(Math.abs(p.x-(sb.x+sb.w))<18&&Math.abs(p.y-(sb.y+sb.h))<18){drag={rsz:true,it:sel,x:p.x,w:sb.w};return}}const hit=[...items].reverse().find(it=>it.p===pageNo&&inside(it,p));sel=hit||null;paint();if(hit)drag={it:hit,x:p.x,y:p.y,c:coords(hit)};return}
  if(mode==="text"){const tx=$("#pe-tx",el).value||"نص";const w=Math.min(260,Math.max(70,pw-p.x-8));const it={t:"text",p:pageNo,x:p.x,y:p.y,s:fs,c:col,text:tx,w:w,align:"auto"};items.push(it);sel=it;paint();push();return}
  if(mode==="image"||mode==="sign"){
   const bmp=mode==="sign"?sigBmp:picBmp;
   if(!bmp){if(mode==="sign")openPad();else setMsg(PLT("Pick a picture with the Picture button first.","اختار صورة بزر الصورة الأول."));return}
   const w=Math.min(pw*0.6,180),h=w*bmp.height/bmp.width;
   const it={t:"image",p:pageNo,x:p.x,y:p.y,w,h,bmp};items.push(it);sel=null;paint();push();return;
  }
  if(mode==="draw"){drawing={t:"draw",p:pageNo,c:col,s:sw,pts:[[p.x,p.y]]};items.push(drawing);paint();return}
  drawing={t:mode,p:pageNo,c:col,s:sw,x:p.x,y:p.y,w:0,h:0,x2:p.x,y2:p.y};
  items.push(drawing);paint();
 });
 ov.addEventListener("pointermove",e=>{
  if(drag&&drag.rsz){const p=P(e);drag.it.w=Math.max(40,drag.w+(p.x-drag.x));paint();return}
 if(drag){const p=P(e);shift(drag.it,drag.c,p.x-drag.x,p.y-drag.y);paint();return}
  if(!drawing)return;const p=P(e);
  if(drawing.t==="draw"){drawing.pts.push([p.x,p.y])}
  else if(drawing.t==="line"||drawing.t==="arrow"){drawing.x2=p.x;drawing.y2=p.y}
  else{drawing.w=p.x-drawing.x;drawing.h=p.y-drawing.y}
  paint();
 });
 const endDraw=()=>{
  if(drag){drag=null;push();return}
  if(!drawing)return;
  const d=drawing;drawing=null;
  if(d.t==="draw"){
   if(d.pts.length<2){items=items.filter(x=>x!==d);paint();return}
   const b=d.pts.reduce((a,p)=>({x0:Math.min(a.x0,p[0]),y0:Math.min(a.y0,p[1]),x1:Math.max(a.x1,p[0]),y1:Math.max(a.y1,p[1])}),{x0:1e9,y0:1e9,x1:-1e9,y1:-1e9});
   if(b.x1-b.x0<1.5&&b.y1-b.y0<1.5){items=items.filter(x=>x!==d);paint();return}
  }else if(d.t!=="line"&&d.t!=="arrow"){
   norm(d);
   if(d.w<3&&d.h<3){items=items.filter(x=>x!==d);paint();return}
  }
  paint();push();
 };
 ov.addEventListener("pointerup",endDraw);
 ov.addEventListener("pointercancel",endDraw);

 el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{
  setMode(b.dataset.m);
  if(b.dataset.m==="sign"&&!sigBmp)openPad();
  else if(b.dataset.m==="text")setMsg(PLT("Tap the page to drop the text in the Text box.","دوس على الصفحة عشان تحط النص."));
  else if(b.dataset.m==="select")setMsg(PLT("Tap an item to select it, drag to move, Delete to remove.","دوس على أي عنصر لتحديده، اسحبه لتحريكه، وDelete لحذفه."));
  else setMsg(PLT("Drag on the page to draw.","اسحب على الصفحة عشان ترسم."));
 });
 $("#pe-img",el).onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const iname=$("#pe-iname",el);if(iname)iname.textContent=f.name;
  picBmp=await createImageBitmap(f);setMode("image");setMsg(PLT("Tap the page to place the picture.","دوس على الصفحة عشان تحط الصورة."));
 };
 $("#pe-del",el).onclick=()=>{if(!sel){setMsg(PLT("Select something first.","اختار حاجة الأول."));return}items=items.filter(x=>x!==sel);sel=null;paint();push()};
 $("#pe-undo",el).onclick=()=>{if(hi<=0)return;hi--;items=hist[hi].map(clone);sel=null;paint()};
 $("#pe-redo",el).onclick=()=>{if(hi>=hist.length-1)return;hi++;items=hist[hi].map(clone);sel=null;paint()};
 $("#pe-zo",el).onclick=()=>setZoom(sc/1.25);
 $("#pe-zi",el).onclick=()=>setZoom(sc*1.25);
 $("#pe-fit",el).onclick=()=>fit();
 $("#pe-prev",el).onclick=()=>gotoPage(pageOrder.indexOf(pageNo)-1);
 $("#pe-next",el).onclick=()=>gotoPage(pageOrder.indexOf(pageNo)+1);
 $("#pe-up",el).onclick=async()=>{const i=pageOrder.indexOf(pageNo);if(i>0){[pageOrder[i-1],pageOrder[i]]=[pageOrder[i],pageOrder[i-1]];await render();setMsg(PLT("Page moved earlier. The new order will be used on export.","الصفحة اتحركت لقدام. الترتيب الجديد هيُستخدم عند التصدير."))}};
 $("#pe-down",el).onclick=async()=>{const i=pageOrder.indexOf(pageNo);if(i>=0&&i<pageOrder.length-1){[pageOrder[i+1],pageOrder[i]]=[pageOrder[i],pageOrder[i+1]];await render();setMsg(PLT("Page moved later. The new order will be used on export.","الصفحة اتحركت لورا. الترتيب الجديد هيُستخدم عند التصدير."))}};
 $("#pe-rotate",el).onclick=async()=>{if(!doc)return;pageRotations.set(pageNo,((pageRotations.get(pageNo)||0)+90)%360);await render();setMsg(`Page ${pageNo+1} rotated. Rotation will be saved in the exported PDF.`)};
 $("#pe-delete-page",el).onclick=()=>{if(!doc)return;if(deletedPages.has(pageNo)){deletedPages.delete(pageNo);setMsg(`Page ${pageNo+1} restored.`)}else{if(deletedPages.size>=doc.numPages-1){setMsg(PLT("A PDF must contain at least one page. Restore a page before deleting another.","ملف PDF لازم يكون فيه صفحة واحدة على الأقل. رجّع صفحة قبل ما تحذف صفحة تانية."));return}deletedPages.add(pageNo);setMsg(`Page ${pageNo+1} will be excluded from the exported PDF.`)}render()};
 $("#pe-textapply",el).onclick=applyTextChange;
 $("#pe-textextract",el).onclick=extractPageText;
 $("#pe-textcancel",el).onclick=()=>{activeText=null;$("#pe-textvalue",el).value="";$("#pe-textcount",el).textContent=PLTXT("Select a text block");el.querySelectorAll(".pe-textitem").forEach(x=>x.classList.remove("on"))};
 document.addEventListener("keydown",ev=>{
  if(!el.isConnected)return;
  if(ev.key==="Delete"||ev.key==="Backspace"){if(sel){ev.preventDefault();$("#pe-del",el).click()}}
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==="z"){ev.preventDefault();(ev.shiftKey?$("#pe-redo",el):$("#pe-undo",el)).click()}
 });

 $("#pe-f",el).onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const fn=$("#pe-fname",el);if(fn)fn.textContent=f.name;
  setMsg(PLT("Opening the PDF…","جاري فتح الملف…"));
  try{
   const bytes=new Uint8Array(await f.arrayBuffer());
   const PJ=await J();
   doc=await PJ.getDocument({data:bytes.slice()}).promise;
   file=f;srcBytes=bytes;items=[];sel=null;hist=[[]];hi=0;pageNo=0;pageOrder=Array.from({length:doc.numPages},(_,i)=>i);deletedPages.clear();pageRotations.clear();
   $("#pe-ed",el).hidden=false;
   $("#pe-out",el).innerHTML="";$("#pe-res",el).innerHTML="";
   await fit();
   setTimeout(()=>{if(doc&&!manualZoom)fit().catch(()=>{})},300);
   await extractPageText();
   setMsg(PLT("PDF opened. Select a text block below to edit its content, or use the annotation tools.","تم فتح الملف. اختار بلوك نص من تحت لتعديل محتواه، أو استخدم أدوات التعليق."));

   try{const y=wrap.getBoundingClientRect().top+window.scrollY-70;window.scrollTo({top:y<0?0:y,behavior:"smooth"})}catch(e){}
  }catch(err){doc=null;setMsg("Error: "+(err&&err.name==="PasswordException"?"This PDF is password protected. Unlock it first with Change PDF Password.":(err&&err.message)||"Could not open that PDF."))}
 };

/* ===== real-text PDF export: strip original glyphs, draw real text with embedded fonts ===== */
const peHex4=n=>n.toString(16).toUpperCase().padStart(4,"0");
const peU16=s=>{let o="FEFF";for(const ch of s){const cc=ch.codePointAt(0);if(cc>0xFFFF){const v=cc-0x10000;o+=(0xD800+(v>>10)).toString(16).padStart(4,"0")+(0xDC00+(v&1023)).toString(16).padStart(4,"0")}else o+=cc.toString(16).padStart(4,"0")}return o.toUpperCase()};
const peTok=s=>{
 const t=[];let i=0;const isW=c=>/\s/.test(c);
 while(i<s.length){
  const c=s[i];
  if(isW(c)){i++;continue}
  if(c==="%"){while(i<s.length&&s[i]!=="\n")i++;continue}
  if(c==="("){let d=1,j=i+1;while(j<s.length&&d){if(s[j]==="\\")j+=2;else{if(s[j]==="(")d++;else if(s[j]===")")d--;j++}}t.push({t:"str",v:s.slice(i,j),i});i=j;continue}
  if(c==="<"&&s[i+1]!=="<"){let j=s.indexOf(">",i);if(j<0)j=s.length-1;t.push({t:"hex",v:s.slice(i,j+1),i});i=j+1;continue}
  if(c==="<"&&s[i+1]==="<"){let d=0,j=i;while(j<s.length){if(s.startsWith("<<",j)){d++;j+=2}else if(s.startsWith(">>",j)){d--;j+=2;if(!d)break}else j++}t.push({t:"dict",v:s.slice(i,j),i});i=j;continue}
  if(c==="["){let d=0,j=i;while(j<s.length){if(s[j]==="[")d++;else if(s[j]==="]"){d--;if(!d){j++;break}}else if(s[j]==="("){let e=1,k=j+1;while(k<s.length&&e){if(s[k]==="\\")k+=2;else{if(s[k]==="(")e++;else if(s[k]===")")e--;k++}}j=k;continue}j++}t.push({t:"arr",v:s.slice(i,j),i});i=j;continue}
  if(c==="/"){let j=i+1;while(j<s.length&&!/[\s/<>\[\]()%{}]/.test(s[j]))j++;t.push({t:"name",v:s.slice(i,j),i});i=j;continue}
  if(/[+\-.\d]/.test(c)){let j=i;while(j<s.length&&/[+\-.\d]/.test(s[j]))j++;const v=parseFloat(s.slice(i,j));if(!isNaN(v)){t.push({t:"num",v,i});i=j;continue}}
  let j=i;while(j<s.length&&!/[\s/<>\[\]()%{}]/.test(s[j]))j++;if(j===i)j++;
  t.push({t:"op",v:s.slice(i,j),i});i=j;
 }
 return t;
};
const peScan=(content,pageH)=>{
 const T=peTok(content);
 const out=[];let st=[{a:1,b:0,c:0,d:1,e:0,f:0}];
 let tm=null,lm=null,tf=12,lead=0;
 const mul=(m,n)=>({a:m.a*n.a+m.b*n.c,b:m.a*n.b+m.b*n.d,c:m.c*n.a+m.d*n.c,d:m.c*n.b+m.d*n.d,e:m.e*n.a+m.f*n.c+n.e,f:m.e*n.b+m.f*n.d+n.f});
 const ctm=()=>st[st.length-1];
 let pend=[];
 for(let k=0;k<T.length;k++){
  const x=T[k];
  if(x.t==="num"||x.t==="str"||x.t==="hex"||x.t==="name"||x.t==="arr"||x.t==="dict"){pend.push(x);continue}
  const op=x.v,n=pend.map(p=>p.v);
  if(op==="q")st.push({...ctm()});
  else if(op==="Q"){if(st.length>1)st.pop()}
  else if(op==="cm"&&pend.length>=6){st[st.length-1]=mul({a:n[0],b:n[1],c:n[2],d:n[3],e:n[4],f:n[5]},ctm())}
  else if(op==="BT"){tm={a:1,b:0,c:0,d:1,e:0,f:0};lm={...tm}}
  else if(op==="Tm"&&pend.length>=6){tm={a:n[0],b:n[1],c:n[2],d:n[3],e:n[4],f:n[5]};lm={...tm}}
  else if((op==="Td"||op==="TD")&&pend.length>=2){lm=mul(lm,{a:1,b:0,c:0,d:1,e:n[0],f:n[1]});tm={...lm};if(op==="TD")lead=-n[1]}
  else if(op==="TL"&&pend.length>=1){lead=n[0]}
  else if(op==="T*"){lm=mul(lm,{a:1,b:0,c:0,d:1,e:0,f:-lead});tm={...lm}}
  else if(op==="Tf"&&pend.length>=2){tf=n[1]}
  else if(op==="Tj"||op==="'"||op==='"'||op==="TJ"){
   if(op==="'"||op==='"'){lm=mul(lm,{a:1,b:0,c:0,d:1,e:0,f:-lead});tm={...lm}}
   const m=mul(tm,ctm());
   out.push({from:pend.length?pend[0].i:x.i,to:x.i+op.length,x:m.e,y:m.f,size:Math.abs(tf)});
  }
  pend=[];
 }
 return out;
};
const pePageParts=(outDoc,page,LB)=>{
 const {PDFArray,decodePDFRawStream}=LB;
 const c=page.node.Contents();
 const parts=[];
 try{
  if(c instanceof PDFArray){for(let i=0;i<c.size();i++)parts.push(new TextDecoder("latin1").decode(decodePDFRawStream(outDoc.context.lookup(c.get(i))).decode()))}
  else parts.push(new TextDecoder("latin1").decode(decodePDFRawStream(outDoc.context.lookup(c)).decode()));
 }catch(e){}
 return parts;
};
const peSetContent=(outDoc,page,LB,str)=>{
 const {PDFName,PDFArray}=LB;
 const ref=outDoc.context.register(outDoc.context.flateStream(new TextEncoder().encode(str)));
 const cur=page.node.get(PDFName.of("Contents"));
 if(cur instanceof PDFArray){cur.push(ref)}
 else{const arr=outDoc.context.obj([]);if(cur)arr.push(cur);arr.push(ref);page.node.set(PDFName.of("Contents"),arr)}
};
/* remove every text-showing operation whose origin sits inside rect (PDF coords, y up) */
const peStrip=async(outDoc,page,LB,rect)=>{
 let removed=0;
 const parts=pePageParts(outDoc,page,LB);
 if(!parts.length)return 0;
 const outs=[];
 for(const content of parts){
  const runs=peScan(content,page.getHeight());
  const hit=runs.filter(r=>r.x>=rect.x-8&&r.x<=rect.x+rect.w+8&&r.y>=rect.y-6&&r.y<=rect.y+rect.h+6);
  if(!hit.length){outs.push(content);continue}
  let s="",last=0;
  for(const r of hit){s+=content.slice(last,r.from);last=r.to}
  s+=content.slice(last);
  outs.push(s);removed+=hit.length;
 }
 if(!removed)return 0;
 const ref=outDoc.context.register(outDoc.context.flateStream(new TextEncoder().encode(outs.join("\n"))));
 page.node.set(LB.PDFName.of("Contents"),ref);
 return removed;
};
let peArKit=null;
const peArLoad=async()=>{
 if(peArKit)return peArKit;
 if(!window.fontkit)await loadJS("https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js","fontkit");
 const bytes=new Uint8Array(await (await fetch("/fonts/NotoNaskhArabic-Regular.ttf")).arrayBuffer());
 peArKit={fk:window.fontkit.create(bytes),bytes:bytes};
 return peArKit;
};
/* build (once per output document) a Type0/Identity-H font with a ToUnicode map */
const peArFont=async(outDoc,LB)=>{
 const {PDFName}=LB;
 let reg=outDoc.__peAr;
 if(reg)return reg;
 const kit=await peArLoad();
 const fk=kit.fk,upm=fk.unitsPerEm||1000,sc=1000/upm;
 const ffRef=outDoc.context.register(outDoc.context.flateStream(kit.bytes));
 const desc=outDoc.context.register(outDoc.context.obj({
  Type:"FontDescriptor",FontName:"PLAr",Flags:4,
  FontBBox:[Math.round((fk.bbox.minX||0)*sc),Math.round((fk.bbox.minY||-400)*sc),Math.round((fk.bbox.maxX||1000)*sc),Math.round((fk.bbox.maxY||1000)*sc)],
  ItalicAngle:0,Ascent:Math.round(fk.ascent*sc),Descent:Math.round(fk.descent*sc),
  CapHeight:Math.round((fk.capHeight||fk.ascent)*sc),StemV:80,FontFile2:ffRef
 }));
 const cache=new Map();
 const ginfo=ch=>{
  if(cache.has(ch))return cache.get(ch);
  const g=fk.glyphForCodePoint(ch.codePointAt(0));
  const o={id:g.id,adv:g.advanceWidth*sc/1000};
  cache.set(ch,o);return o;
 };
 const cid=outDoc.context.register(outDoc.context.obj({
  Type:"Font",Subtype:"CIDFontType2",BaseFont:"PLAr",
  CIDSystemInfo:{Registry:LB.PDFString.of("Adobe"),Ordering:LB.PDFString.of("Identity"),Supplement:0},
  FontDescriptor:desc,DW:1000,W:[],CIDToGIDMap:"Identity"
 }));
 const t0=outDoc.context.register(outDoc.context.obj({
  Type:"Font",Subtype:"Type0",BaseFont:"PLAr",Encoding:"Identity-H",DescendantFonts:[cid],ToUnicode:null
 }));
 reg={name:"PLAr",cid:cid,t0:t0,ginfo:ginfo,sc:sc};
 outDoc.__peAr=reg;
 return reg;
};
/* finish the font: widths + ToUnicode for the glyphs actually used */
const peArSeal=(outDoc,LB,af)=>{
 const {PDFName}=LB;
 const used=af.used||new Map();
 const warr=[];for(const [gid,o] of used){warr.push(gid,[Math.round(o.adv*1000)])}
 const cid=outDoc.context.lookup(af.cid);
 cid.set(PDFName.of("W"),outDoc.context.obj(warr));
 const bf=[...used.entries()].map(([gid,o])=>"<"+peHex4(gid)+"> <"+peU16(o.ch.normalize("NFKC"))+">").join("\n");
 const cmap="/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n"+used.size+" beginbfchar\n"+bf+"\nendbfchar\nendcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n";
 const tuRef=outDoc.context.register(outDoc.context.flateStream(new TextEncoder().encode(cmap)));
 outDoc.context.lookup(af.t0).set(PDFName.of("ToUnicode"),tuRef);
};
/* measure a shaped run in points */
const peArWidth=(af,text,size)=>{
 let w=0;
 for(const ch of text){const g=af.ginfo(ch);w+=g.adv*size}
 return w;
};
/* draw one line of shaped Arabic as real text, right-aligned inside boxW */
const peArLine=(outDoc,page,LB,af,text,x,y,size,boxW,align,colorHex)=>{
 const {PDFName}=LB;
 const shape=window.ArabicReshaper.convertArabic(text);
 const gl=[...shape];
 const LOGCH=[...text];
 const advs=gl.map(ch=>af.ginfo(ch).adv*size);
 const total=advs.reduce((a,b)=>a+b,0);
 let sx=x;
 if(align==="center")sx=x+Math.max(0,(boxW-total)/2);
 else if(align!=="left")sx=x+Math.max(0,boxW-total);
 let res=page.node.Resources();
 let fd=res.lookup(PDFName.of("Font"));
 if(!fd){fd=outDoc.context.obj({});res.set(PDFName.of("Font"),fd)}
 if(!fd.get(PDFName.of("PLAr")))fd.set(PDFName.of("PLAr"),af.t0);
 af.used=af.used||new Map();
 let raw="q\nBT\n/PLAr "+size+" Tf\n";
 let hx=String(colorHex||"#111111").replace("#","");
 if(hx.length===3)hx=hx[0]+hx[0]+hx[1]+hx[1]+hx[2]+hx[2];
 const cr=parseInt(hx.slice(0,2),16)||0,cg=parseInt(hx.slice(2,4),16)||0,cb=parseInt(hx.slice(4,6),16)||0;
 raw+=(cr/255).toFixed(3)+" "+(cg/255).toFixed(3)+" "+(cb/255).toFixed(3)+" rg\n";
 let px=sx+total;
 for(let j=0;j<gl.length;j++){
  px-=advs[j];
  const g=af.ginfo(gl[j]);
  if(!af.used.has(g.id))af.used.set(g.id,{adv:g.adv,ch:gl[j]});
  const ch=LOGCH[j]||gl[j];
  raw+="/Span<</ActualText <"+peU16(ch)+">>> BDC\n1 0 0 1 "+px.toFixed(2)+" "+y.toFixed(2)+" Tm <"+peHex4(g.id)+"> Tj\nEMC\n";
 }
 raw+="ET\nQ\n";
 peSetContent(outDoc,page,LB,raw);
 return total;
};
const peArWrap=(af,text,size,maxW)=>{
 const out=[];
 for(const para of String(text==null?"":text).split("\n")){
  if(!para.trim()){out.push("");continue}
  if(!maxW||maxW<8){out.push(para);continue}
  let line="";
  for(const w of para.split(/(\s+)/).filter(Boolean)){
   const test=line?line+w:w;
   if(peArWidth(af,window.ArabicReshaper.convertArabic(test),size)>maxW&&line.trim()){out.push(line.replace(/\s+$/,""));line=/^\s+$/.test(w)?"":w}
   else line=test;
  }
  if(line.trim())out.push(line.replace(/\s+$/,""));
 }
 return out.length?out:[""];
};
/* ===== end real-text export helpers ===== */

 $("#pe-save",el).onclick=async()=>{
  const out=$("#pe-out",el),res=$("#pe-res",el);
  if(!doc){setMsg(PLT("Open a PDF first.","افتح ملف PDF الأول."));return}
  out.innerHTML="";res.innerHTML="";setMsg(PLT("Building the PDF…","جاري بناء الملف…"));
  try{
   const LB=await L(),{PDFDocument,StandardFonts}=LB;
   const outDoc=await PDFDocument.create();
   const src=await PDFDocument.load(srcBytes.slice(),{ignoreEncryption:true});
   const helv=await outDoc.embedFont(StandardFonts.Helvetica);
   let count=0,flat=0;
   for(const i of pageOrder){
    if(deletedPages.has(i))continue;
    const list=items.filter(it=>it.p===i);
    const pj=await doc.getPage(i+1);
    const vp1=pj.getViewport({scale:1});
    const needsFlat=(((pj.rotate||0)%360)!==0);
    let page;
    if(needsFlat){
     const s=2,vp=pj.getViewport({scale:s});
     const c=cv(vp.width,vp.height),g=c.getContext("2d");g.direction="ltr";
     g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);
     await pj.render({canvasContext:g,viewport:vp}).promise;
     for(const it of list){
      if(it.t==="redact"){const b=box(it);g.fillStyle="#000";g.fillRect(b.x*s,b.y*s,Math.max(1,b.w*s),Math.max(1,b.h*s))}
      else if(it.t==="replaceText"){
       g.fillStyle="#fff";g.fillRect(it.x*s,it.y*s,it.w*s,it.h*s);
       g.fillStyle=it.c||"#111";g.font=`${(it.s||12)*s}px Arial,Tahoma,sans-serif`;g.textBaseline="top";
       const words=it.text.split(/\\s+/);let line="",yy=(it.y+1)*s;for(const word of words){const test=line?line+" "+word:word;if(g.measureText(test).width>Math.max(8,it.w*s-4)&&line){g.fillText(line,(it.x+1)*s,yy);line=word;yy+=(it.s||12)*s*1.2}else line=test}if(line)g.fillText(line,(it.x+1)*s,yy);
      }
     }
     const png=await outDoc.embedPng(c.toDataURL("image/png"));
     page=outDoc.addPage([vp1.width,vp1.height]);
     page.drawImage(png,{x:0,y:0,width:vp1.width,height:vp1.height});
     flat++;
    }else{
     const cp=await outDoc.copyPages(src,[i]);
     page=outDoc.addPage(cp[0]);
     for(const it of list){
      if(it.t!=="redact"&&it.t!=="replaceText")continue;
      try{await peStrip(outDoc,page,LB,{x:it.x,y:page.getHeight()-it.y-it.h,w:it.w,h:it.h})}catch(e){}
     }
     const extraRot=pageRotations.get(i)||0;if(extraRot)page.setRotation(LB.degrees((((page.getRotation()?.angle||0)+extraRot)%360)));
    }
    const H=page.getHeight();
    for(const it of list){
     if(it.t==="redact"){page.drawRectangle({x:it.x,y:H-it.y-it.h,width:it.w,height:it.h,color:LB.rgb(0,0,0)});continue}
     if(needsFlat&&it.t==="replaceText")continue;
     count++;
     const col=hexrgb(LB,it.c);
     if(it.t==="replaceText"){
      page.drawRectangle({x:it.x,y:H-it.y-it.h,width:it.w,height:it.h,color:LB.rgb(1,1,1)});
      const bw=Math.max(24,it.w-2);
      if(window.AR&&AR.has(it.text)){
       const af=await peArFont(outDoc,LB);
       const lines=peArWrap(af,it.text,it.s,bw);
       lines.forEach((ln,li)=>{if(ln)peArLine(outDoc,page,LB,af,ln,it.x+1,H-it.y-it.s*0.95-li*it.s*1.32,it.s,bw,it.align||"auto",it.c)});
      }else page.drawText(it.text,{x:it.x+1,y:H-it.y-it.s-1,size:it.s,font:helv,color:LB.rgb(.07,.07,.07),maxWidth:Math.max(8,it.w-2)});
     }
     else if(it.t==="highlight")page.drawRectangle({x:it.x,y:H-it.y-it.h,width:it.w,height:it.h,color:col,opacity:.35});
     else if(it.t==="underline")page.drawLine({start:{x:it.x,y:H-(it.y+it.h)},end:{x:it.x+it.w,y:H-(it.y+it.h)},thickness:Math.max(1,it.s),color:col});
     else if(it.t==="rect")page.drawRectangle({x:it.x,y:H-it.y-it.h,width:it.w,height:it.h,borderColor:col,borderWidth:it.s});
     else if(it.t==="ellipse")page.drawEllipse({x:it.x+it.w/2,y:H-(it.y+it.h/2),xScale:Math.max(.5,Math.abs(it.w)/2),yScale:Math.max(.5,Math.abs(it.h)/2),borderColor:col,borderWidth:it.s});
     else if(it.t==="line"||it.t==="arrow"){
      page.drawLine({start:{x:it.x,y:H-it.y},end:{x:it.x2,y:H-it.y2},thickness:it.s,color:col});
      if(it.t==="arrow"){const a=arrowGeom(it);page.drawLine({start:{x:a.p1.x,y:H-a.p1.y},end:{x:it.x2,y:H-it.y2},thickness:it.s,color:col});page.drawLine({start:{x:a.p2.x,y:H-a.p2.y},end:{x:it.x2,y:H-it.y2},thickness:it.s,color:col})}
     }
     else if(it.t==="draw"){for(let k=1;k<it.pts.length;k++)page.drawLine({start:{x:it.pts[k-1][0],y:H-it.pts[k-1][1]},end:{x:it.pts[k][0],y:H-it.pts[k][1]},thickness:it.s,color:col})}
     else if(it.t==="text"){
      const bw=Math.max(24,it.w||200);
      if(window.AR&&AR.has(it.text)){
       const af=await peArFont(outDoc,LB);
       const lines=peArWrap(af,it.text,it.s,bw);
       lines.forEach((ln,li)=>{if(ln)peArLine(outDoc,page,LB,af,ln,it.x,H-it.y-li*it.s*1.32,it.s,bw,it.align||"auto",it.c)});
      }else{
       const lines=textLines(it),lh=it.s*1.32;
       lines.forEach((line,i)=>{
        if(!line)return;
        const w=helv.widthOfTextAtSize(line,it.s)||0,al=it.align||"auto";
        let x=it.x+1;
        if(al==="right")x=it.x+bw-w;
        else if(al==="center")x=it.x+(bw-w)/2;
        page.drawText(line,{x:x,y:H-(it.y+it.s*0.95+i*lh),size:it.s,font:helv,color:col});
       });
      }
     }
     else if(it.t==="image"&&it.bmp){
      if(!it._png)it._png=await outDoc.embedPng(await pngBytes(it.bmp));
      page.drawImage(it._png,{x:it.x,y:H-it.y-it.h,width:it.w,height:it.h});
     }
    }
   }
   if(outDoc.__peAr)try{peArSeal(outDoc,LB,outDoc.__peAr)}catch(e){}
   const bytes=await outDoc.save();
   link(out,{name:file.name.replace(/\.[^.]+$/,"")+"-edited.pdf",bytes,type:"application/pdf"});
   rows(res,[["Pages exported",outDoc.getPageCount()],["Pages excluded",deletedPages.size],["Pages rotated",pageRotations.size],["Edits saved",count],["Pages flattened",flat],["File",kb(bytes.length)]]);
   setMsg(`Export complete. ${outDoc.getPageCount()} page(s) saved; ${deletedPages.size} excluded. Edited text is written as real, selectable text and the original text under it was removed.`);
  }catch(err){setMsg("Error: "+((err&&err.message)||"Could not save the PDF."))}
 };
 return [];
};

/* ---------- one shared PDF viewer for every PDF tool ---------- */
const PV_CSS=`<style id="pv-css">
.pv-shell{display:grid;gap:12px;min-width:0;max-width:100%}
.pv-pick{display:grid;gap:8px;min-width:0}
.pv-picklab{display:grid;gap:6px;font-weight:600;font-size:.92rem}
.pv-pick label{max-width:100%}
@media(min-width:900px){.pv-shell{grid-template-columns:minmax(0,1fr) 340px;align-items:start}.pv-pick{grid-column:1/-1}.pv-ctrl{grid-column:2;grid-row:2}.pv-foot{grid-column:2;grid-row:3}.pv-view{grid-column:1;grid-row:2/4}}
.pv-ctrl{display:grid;gap:10px;min-width:0;max-width:100%}
.pv-view{display:grid;gap:8px;min-width:0;max-width:100%}
.pv-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.pv-bar button{min-height:40px;min-width:40px;padding:0 10px;font-size:13px;font-weight:600;border-radius:9px;border:1px solid var(--line,#d8dee9);background:var(--panel,#fff);color:inherit;cursor:pointer;touch-action:manipulation}
.pv-bar .pv-pg,.pv-bar .pv-zoom{display:inline-flex;align-items:center;gap:2px;border:1px solid var(--line,#d8dee9);border-radius:10px;background:var(--panel,#fff);padding:2px}
.pv-bar .pv-pg button,.pv-bar .pv-zoom button{border:0;background:transparent}
.pv-bar span{font-size:12.5px;color:var(--mute,#64748b);padding:0 6px;white-space:nowrap;min-width:64px;text-align:center}
.pv-scroll{position:relative;overflow:auto;max-width:100%;background:var(--soft);border:1px solid var(--line,#d8dee9);border-radius:10px;padding:8px;min-height:140px;-webkit-overflow-scrolling:touch}
.pv-cv{display:none;margin:0 auto;background:var(--panel);border-radius:4px;box-shadow:0 1px 8px rgba(15,23,42,.18)}
.pv-imgprev{display:block;max-width:100%;margin:0 auto;border-radius:6px;box-shadow:0 1px 8px rgba(15,23,42,.18)}
.pv-empty{color:var(--mute,#64748b);font-size:13px;text-align:center;padding:26px 8px}
.pv-foot{display:grid;gap:8px;min-width:0}
@media(max-width:560px){.pv-bar button{font-size:12px;padding:0 8px;min-height:40px}.pv-bar span{min-width:56px;font-size:12px}}
</style>`;
const pvCSS=()=>{if(!document.getElementById("pv-css"))document.head.insertAdjacentHTML("beforeend",PV_CSS)};

const mkViewer=view=>{
 const scroll=$(".pv-scroll",view),c=$(".pv-cv",view),lbl=$(".pv-lbl",view),zl=$(".pv-zl",view),empty=$(".pv-empty",view);
 let doc=null,pageNo=0,sc=0,pw=612,ph=792,gen=0,img=null;
 const dpr=Math.min(2,window.devicePixelRatio||1);
 const render=async()=>{
  if(!doc)return;
  const my=++gen;
  let p;
  try{p=await doc.getPage(pageNo+1)}catch(e){return}
  if(my!==gen)return;
  const vp1=p.getViewport({scale:1});pw=vp1.width;ph=vp1.height;
  if(!sc)sc=Math.max(.15,Math.min(4,(scroll.clientWidth-20)/pw||.5));
  const px=Math.max(40,Math.round(pw*sc)),py=Math.max(40,Math.round(ph*sc));
  c.style.width=px+"px";c.style.height=py+"px";c.width=Math.round(px*dpr);c.height=Math.round(py*dpr);
  const g=c.getContext("2d");g.direction="ltr";g.setTransform(1,0,0,1,0,0);g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);
  await p.render({canvasContext:g,viewport:p.getViewport({scale:sc*dpr})}).promise;
  if(my!==gen)return;
  if(img){img.remove();img=null}
  c.style.display="block";empty.style.display="none";
  lbl.textContent=`Page ${pageNo+1} of ${doc.numPages}`;
  zl.textContent=Math.round(sc*100)+"%";
 };
 const openBytes=async bytes=>{
  const PJ=await J();
  doc=await PJ.getDocument({data:bytes}).promise;
  pageNo=0;sc=0;
  await render();
 };
 return {
  async openFile(f){
   try{ await openBytes(new Uint8Array(await f.arrayBuffer())) }
   catch(e){ doc=null;c.style.display="none";empty.style.display="block";
    empty.textContent=(e&&e.name==="PasswordException")?"This PDF is locked. Unlock it first with Change PDF Password.":"Could not open that PDF." }
  },
  async openUrl(u){ try{ const b=await (await fetch(u)).arrayBuffer(); await openBytes(new Uint8Array(b)) }catch(e){} },
  showImage(u,alt){ if(img)img.remove(); c.style.display="none"; empty.style.display="none";
   img=document.createElement("img");img.className="pv-imgprev";img.src=u;img.alt=alt||"";scroll.prepend(img);
   if(doc){c.style.display="block";lbl.textContent=`Page ${pageNo+1} of ${doc.numPages}`}
  },
  goto(n){ if(!doc)return; pageNo=Math.max(0,Math.min(doc.numPages-1,n)); render() },
  page(){return pageNo},
  scale(){return sc||1},
  zoom(n){ sc=Math.max(.15,Math.min(4,n)); render() },
  fit(){ if(!doc)return; sc=Math.max(.15,Math.min(4,(scroll.clientWidth-20)/pw)); render() },
  hasDoc(){return !!doc}
 };
};

const mountOCR=host=>{
 /* Universal OCR panel: injected into every PDF tool, independent of its main operation. */
 const ocr=document.createElement("section");
 ocr.className="pv-ocr";
 ocr.style.cssText="grid-column:1/-1;display:grid;gap:10px;padding:16px;border:1px solid var(--line,#d8dee9);border-radius:12px;background:var(--panel,#fff);min-width:0";
 ocr.innerHTML=`<div><strong>Professional PDF OCR</strong><p style="margin:5px 0 0;color:var(--mute,#64748b);font-size:13px">Extract searchable, editable text from scanned PDF pages. Supports Arabic and English, batch page processing and text export. Processing stays in your browser.</p></div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
  <label style="display:grid;gap:5px;font-size:13px;font-weight:600">OCR language<select class="pv-ocr-lang" style="padding:9px;border:1px solid var(--line,#ccc);border-radius:8px"><option value="ara+eng">Arabic + English</option><option value="ara">Arabic</option><option value="eng">English</option></select></label>
  <label style="display:grid;gap:5px;font-size:13px;font-weight:600">Page range<input class="pv-ocr-range" placeholder="All pages or e.g. 1-5,8" style="padding:9px;border:1px solid var(--line,#ccc);border-radius:8px;width:180px;max-width:100%"></label>
  <label style="display:flex;gap:7px;align-items:center;font-size:13px"><input class="pv-ocr-enhance" type="checkbox" checked> Enhance scanned pages</label>
  <button type="button" class="pv-ocr-run">Run OCR on PDF</button>
 </div>
 <div class="pv-ocr-status" role="status" aria-live="polite" style="font-size:13px;color:var(--mute,#64748b)">Choose a PDF above or in this OCR section.</div>
 <div style="height:7px;background:var(--line,#e5e7eb);border-radius:20px;overflow:hidden"><div class="pv-ocr-progress" style="height:100%;width:0;background:var(--brand,#315efb);transition:width .2s"></div></div>
 <textarea class="pv-ocr-result" rows="8" placeholder="Extracted text will appear here…" style="width:100%;box-sizing:border-box;padding:11px;border:1px solid var(--line,#ccc);border-radius:8px;line-height:1.6;white-space:pre-wrap"></textarea>
 <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="pv-ocr-copy">Copy text</button><button type="button" class="pv-ocr-save">Download TXT</button></div>`;
 host.append(ocr);
 const ocrStatus=ocr.querySelector(".pv-ocr-status"),ocrBar=ocr.querySelector(".pv-ocr-progress"),ocrArea=ocr.querySelector(".pv-ocr-result");
 const ocrSay=t=>ocrStatus.textContent=t;
 const loadOCR=()=>window.PPOCR?Promise.resolve(window.PPOCR):new Promise((resolve,reject)=>{const sc=document.createElement("script");sc.src="/tools-impl-13.js";sc.onload=()=>window.PPOCR?resolve(window.PPOCR):reject(Error("OCR engine failed to initialize"));sc.onerror=()=>reject(Error("Could not load the OCR engine. Check your internet connection."));document.head.append(sc)});
 const parseOCRPages=(spec,total)=>{if(!spec.trim())return Array.from({length:total},(_,i)=>i+1);const out=new Set();for(const part of spec.split(",")){const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error("Invalid page range. Use formats such as 1-5,8.");const a=+m[1],b=+(m[2]||m[1]);if(a<1||b<a||b>total)throw Error(`Page range must be between 1 and ${total}.`);for(let n=a;n<=b;n++)out.add(n)}return [...out].sort((a,b)=>a-b)};
 const ocrInput=document.createElement("input");ocrInput.type="file";ocrInput.accept="application/pdf,.pdf";ocrInput.hidden=true;ocrInput.setAttribute("aria-label","Choose PDF for OCR");
 const choose=document.createElement("button");choose.type="button";choose.textContent=PLTXT("Choose PDF for OCR");choose.addEventListener("click",()=>ocrInput.click());
 ocr.querySelector("div:nth-child(2)").append(choose,ocrInput);
 let ocrFile=null,ocrBusy=false;
 const pdfInputs=[...el.querySelectorAll('input[type=file]')].filter(i=>/pdf/i.test(i.accept||"")||/pdf/i.test(i.name||""));
 const setOCRFile=f=>{if(f){ocrFile=f;ocrSay(`Ready: ${f.name}`)}};
 pdfInputs.forEach(i=>i.addEventListener("change",()=>{const f=[...(i.files||[])].find(x=>/pdf/i.test(x.type)||/\.pdf$/i.test(x.name));setOCRFile(f)}));
 ocrInput.addEventListener("change",()=>setOCRFile(ocrInput.files&&ocrInput.files[0]));
 ocr.querySelector(".pv-ocr-run").addEventListener("click",async()=>{
  if(ocrBusy)return;if(!ocrFile){ocrSay("Choose a PDF first.");ocrInput.click();return}
  ocrBusy=true;const btn=ocr.querySelector(".pv-ocr-run");btn.disabled=true;ocrArea.value="";ocrBar.style.width="0%";
  let engine=null;
  try{
   ocrSay("Loading PDF renderer and OCR models…");const PJ=await J(),PP=await loadOCR();
   const pdf=await PJ.getDocument({data:new Uint8Array(await ocrFile.arrayBuffer())}).promise;
   const pages=parseOCRPages(ocr.querySelector(".pv-ocr-range").value,pdf.numPages);
   engine=await PP.open(ocr.querySelector(".pv-ocr-lang").value,p=>{const raw=p&&p.total?Math.round(p.loaded/p.total*100):0;const pc=Math.max(0,Math.min(100,raw));ocrSay(`Downloading OCR models… ${pc}%`)});
   const chunks=[];
   for(let idx=0;idx<pages.length;idx++){
    const n=pages[idx];ocrSay(`Rendering and recognizing page ${n} of ${pdf.numPages} (${idx+1}/${pages.length})…`);
    const page=await pdf.getPage(n),vp=page.getViewport({scale:2.2}),canvas=document.createElement("canvas");canvas.width=Math.ceil(vp.width);canvas.height=Math.ceil(vp.height);
    const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);await page.render({canvasContext:ctx,viewport:vp}).promise;
    if(ocr.querySelector(".pv-ocr-enhance").checked){const im=ctx.getImageData(0,0,canvas.width,canvas.height),d=im.data;for(let k=0;k<d.length;k+=4){const y=.299*d[k]+.587*d[k+1]+.114*d[k+2],v=Math.max(0,Math.min(255,(y-128)*1.18+128));d[k]=d[k+1]=d[k+2]=v}ctx.putImageData(im,0,0)}
    const res=await engine.recognize(canvas);chunks.push(`--- Page ${n} ---\n${(res.text||"").trim()}`);canvas.width=canvas.height=1;
    ocrBar.style.width=Math.round((idx+1)/pages.length*100)+"%";
   }
   ocrArea.value=chunks.join("\n\n");ocrSay(`OCR complete. ${pages.length} page(s) processed from ${pdf.numPages}. Review the extracted text before using it.`);
  }catch(err){ocrSay("OCR failed: "+(err&&err.message||"Unknown error"))}
  finally{if(engine)try{await engine.dispose()}catch(e){}ocrBusy=false;btn.disabled=false}
 });
 ocr.querySelector(".pv-ocr-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(ocrArea.value);ocrSay("Text copied.")}catch(e){ocrArea.select();document.execCommand("copy");ocrSay("Text selected for copying.")}});
 ocr.querySelector(".pv-ocr-save").addEventListener("click",()=>{if(!ocrArea.value.trim()){ocrSay("Run OCR before downloading.");return}const u=URL.createObjectURL(new Blob(["\ufeff",ocrArea.value],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");a.href=u;a.download=(ocrFile?.name||"document.pdf").replace(/\.pdf$/i,"")+"-ocr.txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
};

const attachViewer=el=>{
 if(el.querySelector("canvas"))return;   /* the tool renders pages itself */
 const inputs=[...el.querySelectorAll('input[type=file]')].filter(i=>/pdf/i.test(i.accept||"")||/pdf/i.test(i.name||""));
 pvCSS();
 const shell=document.createElement("div");shell.className="pv-shell";
 const pick=document.createElement("div");pick.className="pv-pick";
 const ctrl=document.createElement("div");ctrl.className="pv-ctrl";
 const view=document.createElement("div");view.className="pv-view";
 view.innerHTML=`<div class="pv-bar"><span class="pv-pg"><button type="button" data-pv="prev" aria-label="Previous page">‹</button><span class="pv-lbl">Page 1 of 1</span><button type="button" data-pv="next" aria-label="Next page">›</button></span><span class="pv-zoom"><button type="button" data-pv="zo" aria-label="Zoom out">−</button><span class="pv-zl">100%</span><button type="button" data-pv="zi" aria-label="Zoom in">+</button><button type="button" data-pv="fit">Fit</button></span></div><div class="pv-scroll"><canvas class="pv-cv"></canvas><div class="pv-empty">${inputs.length?"Choose a PDF and it shows up here.":"The result shows up here."}</div></div>`;
 const outs=[...el.querySelectorAll("#out,.outs")],dls=[...el.querySelectorAll("dl")];
 const fileIns=[...el.querySelectorAll("input[type=file]")];
 for(const n of [...el.childNodes]){
  if(n.nodeType===1&&(outs.includes(n)||dls.includes(n)))continue;
  ctrl.append(n);
 }
 for(const i of fileIns){
  let grp=i;
  while(grp.parentElement&&grp.parentElement!==el)grp=grp.parentElement;
  if(grp!==el&&!grp.querySelector("input:not([type=file]),select,textarea")){pick.append(grp);continue}
  const old=i.closest("label");
  const txt=((old?old.textContent:"")||"").replace(/\s+/g," ").trim()||"Choose a file";
  const lab=document.createElement("label");lab.className="pv-picklab";
  const sp=document.createElement("span");sp.textContent=txt;
  lab.append(sp);lab.append(i);pick.append(lab);
  if(old&&old!==lab&&!old.querySelector("input,select,textarea"))old.hidden=true;
 }
 const foot=document.createElement("div");foot.className="pv-foot";
 foot.append(...outs,...dls);
 el.append(shell);shell.append(pick,view,ctrl,foot);mountOCR(foot);
 const V=mkViewer(view);
 for(const i of inputs)i.addEventListener("change",()=>{
  const f=[...(i.files||[])].find(x=>/pdf/i.test(x.type)||/\.pdf$/i.test(x.name));
  if(f)V.openFile(f).then(()=>setTimeout(()=>{try{const y=view.getBoundingClientRect().top+window.scrollY-66;window.scrollTo({top:y<0?0:y,behavior:"smooth"})}catch(e){}},220));
 });
 let t=null;
 new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>{
  const as=[...el.querySelectorAll("a[download]")].filter(a=>!a.__pv);
  if(!as.length)return;
  const pdf=as.find(a=>/\.pdf$/i.test(a.download||"")),im=as.find(a=>/\.(png|jpe?g|webp|bmp|gif)$/i.test(a.download||""));
  for(const a of as)a.__pv=1;
  if(pdf)V.openUrl(pdf.href);
  else if(im)V.showImage(im.href,im.download);
 },250)}).observe(el,{childList:true,subtree:true});
 view.addEventListener("click",e=>{
  const b=e.target.closest("[data-pv]");if(!b)return;
  const k=b.dataset.pv;
  if(k==="prev")V.goto(V.page()-1);
  else if(k==="next")V.goto(V.page()+1);
  else if(k==="zi")V.zoom(V.scale()*1.25);
  else if(k==="zo")V.zoom(V.scale()/1.25);
  else if(k==="fit")V.fit();
 });
};
/* wrap every PDF tool so the file is shown on the page, not just processed */
(()=>{
 const list=(window.TOOLS||[]).filter(t=>t.c==="PDF").map(t=>t.s);
 for(const s of list){
  const f=I[s];if(typeof f!=="function")continue;
  I[s]=el=>{const r=f(el);try{attachViewer(el)}catch(e){}return r};
 }
})();

})();
