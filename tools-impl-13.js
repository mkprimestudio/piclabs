/* piclabs tools — batch 13: professional in-browser OCR */
(()=>{
"use strict";
const I=window.IMPL, $=(s,r=document)=>r.querySelector(s);
const CORE="https://cdn.jsdelivr.net/npm/@ocr-web/core/+esm";
const MODELS="https://cdn.jsdelivr.net/npm/@ocr-web/models-ppocrv5/+esm";
const DET="https://cdn.jsdelivr.net/gh/bent2685/ocr-web@v0.1.1/models/ppocrv5_det.onnx";
const REC_AR="https://huggingface.co/deepghs/paddleocr/resolve/main/rec/arabic_PP-OCRv3_rec/model.onnx";
const DICT_AR="https://raw.githubusercontent.com/PaddlePaddle/PaddleOCR/main/ppocr/utils/dict/arabic_dict.txt";
/* English recognition: the PP-OCRv5 mobile model is half the size of the bundled one,
   and its character list ships inside the model card, so it is kept inline here. */
const REC_EN="https://huggingface.co/PaddlePaddle/en_PP-OCRv5_mobile_rec_onnx/resolve/main/inference.onnx";
const DICT_EN_TXT="0\n1\n2\n3\n4\n5\n6\n7\n8\n9\nA\nB\nC\nD\nE\nF\nG\nH\nI\nJ\nK\nL\nM\nN\nO\nP\nQ\nR\nS\nT\nU\nV\nW\nX\nY\nZ\na\nb\nc\nd\ne\nf\ng\nh\ni\nj\nk\nl\nm\nn\no\np\nq\nr\ns\nt\nu\nv\nw\nx\ny\nz\n!\n\"\n#\n$\n%\n&\n''\n(\n)\n*\n+\n,\n-\n.\n/\n:\n;\n<\n=\n>\n?\n@\n[\n\\\n]\n_\n`\n{\n|\n}\n^\n~\n\u00a9\n\u00ae\n\u2109\n\u2116\n\u2126\n\u212e\n\u2122\n\u2206\n\u2713\n\u2714\n\u2717\n\u2718\n\u2715\n\u2611\n\u2612\n\u25cf\n\u25aa\n\u25ab\n\u25fc\n\u25b6\n\u25c0\n\u2b06\n\u00a4\n\u00a6\n\u00a7\n\u00a8\n\u00aa\n\u00ab\n\u00ac\n\u00af\n\u00b0\n\u00b2\n\u00b3\n\u00b4\n\u00b5\n\u00b6\n\u00b8\n\u00b9\n\u00ba\n\u00bb\n\u00bc\n\u00bd\n\u00be\n\u00bf\n\u00d7\n\u2010\n\u2011\n\u2012\n\u2014\n\u2015\n\u2016\n\u2017\n\u2018\n\u2019\n\u201a\n\u201b\n\u201c\n\u201d\n\u201e\n\u201f\n\u2020\n\u2021\n\u2023\n\u2024\n\u2026\n\u2027\n\u2030\n\u2034\n\u2035\n\u2036\n\u2037\n\u2038\n\u2039\n\u203a\n\u203b\n\u203c\n\u203d\n\u203e\n\u2212\n\u20a4\n\u20a1\n\u20b9\n\u20bd\n\u20b4\n\u20bf\n\u00a2\n\u20ac\n\u00a3\n\u00a5\n\u2160\n\u2161\n\u2162\n\u2163\n\u2164\n\u2165\n\u2166\n\u2167\n\u2168\n\u2169\n\u216a\n\u216b\n\u2170\n\u2171\n\u2172\n\u2173\n\u2174\n\u2175\n\u2176\n\u2177\n\u2178\n\u2179\n\u217a\n\u217b\n\u2780\n\u2781\n\u2782\n\u2783\n\u2784\n\u2785\n\u2786\n\u2787\n\u2788\n\u2789\n\u278a\n\u278b\n\u278c\n\u278d\n\u278e\n\u278f\n\u2790\n\u2791\n\u2792\n\u2793\n\u2776\n\u2777\n\u2778\n\u2779\n\u277a\n\u277b\n\u277c\n\u277d\n\u277e\n\u277f\n\u2460\n\u2461\n\u2462\n\u2463\n\u2464\n\u2465\n\u2466\n\u2467\n\u2468\n\u2469\n\u2191\n\u2192\n\u2193\n\u2195\n\u2190\n\u2194\n\u21d2\n\u21d0\n\u21d4\n\u2200\n\u2203\n\u2204\n\u2234\n\u2235\n\u221d\n\u221e\n\u2229\n\u222a\n\u2202\n\u222b\n\u222c\n\u222d\n\u222e\n\u222f\n\u2230\n\u2211\n\u220f\n\u221a\n\u221b\n\u221c\n\u2231\n\u2232\n\u2233\n\u2236\n\u2237\n\u223c\n\u2216\n\u2217\n\u2248\n\u2260\n\u2261\n\u2264\n\u2265\n\u2282\n\u2283\n\u22a5\n\u22be\n\u22bf\n\u25a1\n\u2225\n\u220b\n\u0192\n\u2032\n\u2033\n\u00c0\n\u00c1\n\u00c2\n\u00c3\n\u00c4\n\u00c5\n\u00c6\n\u00c7\n\u00c8\n\u00c9\n\u00ca\n\u00cb\n\u00cc\n\u00cd\n\u00ce\n\u00cf\n\u00d0\n\u00d1\n\u00d2\n\u00d3\n\u00d4\n\u00d5\n\u00d6\n\u00d8\n\u00d9\n\u00da\n\u00db\n\u00dc\n\u00dd\n\u00de\n\u00e0\n\u00e1\n\u00e2\n\u00e3\n\u00e4\n\u00e5\n\u00e6\n\u00e7\n\u00e8\n\u00e9\n\u00ea\n\u00eb\n\u00ec\n\u00ed\n\u00ee\n\u00ef\n\u00f0\n\u00f1\n\u00f2\n\u00f3\n\u00f4\n\u00f5\n\u00f6\n\u00f8\n\u00f9\n\u00fa\n\u00fb\n\u00fc\n\u00fd\n\u00fe\n\u00ff\n\u0391\n\u0392\n\u0393\n\u0394\n\u0395\n\u0396\n\u0397\n\u0398\n\u0399\n\u039a\n\u039b\n\u039c\n\u039d\n\u039e\n\u039f\n\u03a0\n\u03a1\n\u03a3\n\u03a4\n\u03a5\n\u03a6\n\u03a7\n\u03a8\n\u03a9\n\u03b1\n\u03b2\n\u03b3\n\u03b4\n\u03b5\n\u03b6\n\u03b7\n\u03b8\n\u03b9\n\u03ba\n\u03bb\n\u03bc\n\u03bd\n\u03be\n\u03bf\n\u03c0\n\u03c1\n\u03c3\n\u03c2\n\u03c4\n\u03c5\n\u03c6\n\u03c7\n\u03c8\n\u03c9\n\u212b\n\u210f\n\u2300\n\u237a\n\u2375\n\ud835\udc62\n\ud835\udf13\n\u0966\n\u2025\n\ufe3d\n\ufe65\n\u2022\n\u00f7\n\u2215\n\u2219\n\u22c5\n\u00b7\n\u00b1\n\u2213\n\u221f\n\u2220\n\u2221\n\u2222\n\u2127\n\u263a";
let coreCache={};
/* Models and the patched core are kept in the browser cache, so the download
   happens once and later visits start from disk. */
const CACHE="pl-ocr-v2";
const openCache=async()=>{try{return await caches.open(CACHE)}catch(e){return null}};
const cachedText=async(u)=>{
 const c=await openCache();if(!c)return (await fetch(u)).text();
 try{const hit=await c.match(u);if(hit)return await hit.text()}catch(e){}
 const r=await fetch(u);if(!r.ok)throw Error("Could not download "+u);
 try{await c.put(u,r.clone())}catch(e){}
 return await r.text();
};
const cachedUrl=async(u)=>{
 const c=await openCache();if(!c)return u;
 try{const hit=await c.match(u);if(hit)return URL.createObjectURL(await hit.blob())}catch(e){}
 const r=await fetch(u);
 if(!r.ok)throw Error("Could not download the OCR model");
 try{await c.put(u,r.clone())}catch(e){}
 return URL.createObjectURL(await r.blob());
};
/* the published core hardcodes a 32px recognition height; the Arabic model needs 48 */
const loadCore=async(h48)=>{
 const key=h48?"h48":"h32";
 if(coreCache[key])return coreCache[key];
 let mod;
 if(!h48)mod=await import(CORE);
 else{
  const src=await cachedText(CORE);
  const patched=src.replace("var mt=32","var mt=48").replace("var A=32,Y=8","var A=48,Y=8").split('"/npm/').join('"https://cdn.jsdelivr.net/npm/');
  mod=await import(URL.createObjectURL(new Blob([patched],{type:"text/javascript"})));
 }
 coreCache[key]=mod;return mod;
};
/* PP-OCR returns Arabic lines in visual order; turn them back into readable logical order */
const logical=s=>{
 const rev=[...s].reverse().join("");
 /* keep Latin words, e-mails, URLs and numbers in their own order, punctuation included:
    "info@nile-med.com" used to come back as "com.med-infoanile" */
 return rev.replace(/[0-9\u0660-\u0669\u06F0-\u06F9A-Za-z@._:\/+#%&'()\-]+/g,m=>[...m].reverse().join(""));
};
/* PP-OCR drops the space between Arabic letters and Latin/digit runs; restore it */
const respace=s=>String(s).replace(/([\u0621-\u065F\u066A-\u06FF])([0-9A-Za-z\u0660-\u0669])/g,"$1 $2").replace(/([0-9A-Za-z\u0660-\u0669])([\u0621-\u065F\u066A-\u06FF])/g,"$1 $2").replace(/[ \t]{2,}/g," ").replace(/ +$/gm,"");
const hasAr=s=>/[\u0600-\u06FF]/.test(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
/* shared PP-OCR engine: one code path for the image OCR tool and the PDF viewer */
const engineCache={};
/* wasm everywhere: the WebGPU path stalls or returns no detections on some phones */
const pickRuntime=()=>"wasm";
const makeEngine=async(core,models,dict,onProgress)=>{
 const rt=pickRuntime();
 try{return await core.OcrEngine.create({models,dictionary:dict,runtime:rt,onProgress})}
 catch(e){
  if(rt==="wasm")throw e;
  return await core.OcrEngine.create({models,dictionary:dict,runtime:"wasm",onProgress});
 }
};
const openEngines=async(lang,onProgress)=>{
 if(engineCache[lang])return engineCache[lang];
 const wantAr=lang!=="eng",wantEn=lang!=="ara";
 const [core48,core32,detUrl,arUrl,arDict,mp]=await Promise.all([
  loadCore(true),null,
  cachedUrl(DET),wantAr?cachedUrl(REC_AR):null,wantAr?cachedUrl(DICT_AR):null,
  import(MODELS)]);
 const cfg=mp.ppocrV5||mp.default;
 const enUrl=wantEn?await cachedUrl(REC_EN):null;
 const enDict=wantEn?URL.createObjectURL(new Blob([DICT_EN_TXT],{type:"text/plain"})):null;
 let ar=null,en=null;
 const jobs=[];
 if(wantAr)jobs.push(makeEngine(core48,{detection:detUrl,recognition:arUrl},arDict,onProgress).then(e=>ar=e));
 if(wantEn)jobs.push(makeEngine(core48,{detection:detUrl,recognition:enUrl},enDict,onProgress).then(e=>en=e));
 await Promise.all(jobs);
 const cy=l=>(l.box?l.box.reduce((a,p)=>a+p[1],0)/4:0);
 const recognize=async(canvas)=>{
  const a=ar?await ar.recognize(canvas):null;
  const e=en?await en.recognize(canvas):null;
  let lines=[];
  if(a&&e){
   const pool=(e.lines||[]).map(l=>({y:cy(l),t:l.text||""}));
   lines=(a.lines||[]).map(l=>{
    const y=cy(l),t=l.text||"";
    if(hasAr(t))return {text:logical(t),y};
    let best=null,bd=1e9;for(const q of pool){const d=Math.abs(q.y-y);if(d<bd){bd=d;best=q}}
    return {text:best&&bd<40?best.t:t,y};
   }).sort((x,y)=>x.y-y.y);
  }else if(a){lines=(a.lines||[]).map(l=>({text:logical(l.text||""),y:cy(l)})).sort((x,y)=>x.y-y.y)}
  else if(e){lines=(e.lines||[]).map(l=>({text:l.text||"",y:cy(l)})).sort((x,y)=>x.y-y.y)}
  /* Numbers are never shown as fact unless they are confirmed. Two rules, both measured:
     the Arabic model's character set has no 0-9 Arabic-Indic digits in it at all, so an
     Eastern-digit reading is always marked; a plain 0-9 number is marked unless a second
     pass at 1.8x reads it the same way. */
  let flagged=0;
  const NUMT=/[0-9\u0660-\u0669\u06F0-\u06F9]+(?:[.,][0-9\u0660-\u0669\u06F0-\u06F9]+)?/g;
  const seen=new Set();
  if(lines.some(l=>/[0-9]+(?:[.,][0-9]+)?/.test(String(l.text||"")))){
   try{
    const up=document.createElement("canvas");
    up.width=Math.round(canvas.width*1.8);up.height=Math.round(canvas.height*1.8);
    const ux=up.getContext("2d");if(ux){ux.imageSmoothingQuality="high";ux.drawImage(canvas,0,0,up.width,up.height)}
    const a2=ux&&ar?await ar.recognize(up):null;
    for(const l of (a2&&a2.lines)||[])for(const t of String(l.text||"").match(NUMT)||[])seen.add(t);
   }catch(e){}
  }
  lines=lines.map(l=>{
   if(!(String(l.text||"").match(NUMT)||[]).length)return l;
   const t=String(l.text).replace(NUMT,m=>{
    const eastern=/[\u0660-\u0669\u06F0-\u06F9]/.test(m);
    if(!eastern&&seen.has(m))return m;
    flagged++;return "\u27E6"+m+"\u27E7"});
   return {text:t,y:l.y};
  });
  return {lines,text:lines.map(l=>respace(l.text)).join("\n"),flagged};
 };
 const dispose=async()=>{for(const e of [ar,en])if(e)try{await e.dispose()}catch(_){}delete engineCache[lang]};
 const api={recognize,dispose};
 engineCache[lang]=api;
 return api;
};
window.PPOCR={open:openEngines,warm:(lang)=>{openEngines(lang,()=>{}).catch(()=>{})},logical,hasAr};
/* ---- "Fix with AI": the recognised text only (never the image) goes to a small proxy ---- */
const AI_CLEAN_URL="https://piclabs.app/api/clean";   /* build-time + runtime reviewer; text only, never files */
const AI_DAILY=20,AI_CHUNK=4000,AI_KEY="pl_ai_fix";
const aiToday=()=>new Date().toISOString().slice(0,10);
const aiUsed=()=>{try{const v=JSON.parse(localStorage.getItem(AI_KEY)||"{}");return v&&v.date===aiToday()?(+v.n||0):0}catch(e){return 0}};
const aiBump=()=>{try{localStorage.setItem(AI_KEY,JSON.stringify({date:aiToday(),n:aiUsed()+1}))}catch(e){}};
/* Numbers are the one thing the reviewer must never touch: it invents plausible amounts.
   Every numeric token is swapped for a placeholder before the call and put back afterwards. */
const NUM_RE=/[0-9\u0660-\u0669\u06F0-\u06F9](?:[0-9\u0660-\u0669\u06F0-\u06F9.,\u066B\u066C\/:\-\u066A%]*[0-9\u0660-\u0669\u06F0-\u06F9])?/g;
const maskNums=t=>{const keep=[];const s=String(t).replace(NUM_RE,m=>{keep.push(m);return "[["+"N"+keep.length+"]]"});return {s,keep}};
const unmaskNums=(out,keep)=>{
 let bad=0;
 const text=String(out).replace(/\[\[\s*N\s*(\d+)\s*\]\]/g,(m,i)=>{const v=keep[(+i)-1];if(v===undefined){bad++;return m}return v});
 return {text,bad};
};
const aiParts=text=>{
 const out=[];let cur="";
 for(const line of String(text).split("\n")){
  if(line.length>AI_CHUNK){if(cur){out.push(cur);cur=""}for(let i=0;i<line.length;i+=AI_CHUNK)out.push(line.slice(i,i+AI_CHUNK));continue}
  if(cur&&cur.length+1+line.length>AI_CHUNK){out.push(cur);cur=line}else cur=cur?cur+"\n"+line:line;
 }
 if(cur)out.push(cur);
 return out;
};
/* The OCR text is sent with a short instruction block: without it the reviewer leaves split words
   ("فا تورة") and can drop a letter. The reviewer answers with the cleaned text only; the sentinel
   is a safety net for the case where it echoes the instructions back. */
const AI_RULES=`تعليمات: النص التالي مستخرج من صورة (OCR) وفيه كلمات عربية متقطعة بحروف متباعدة أو كلمات ملزوقة.
أعد كتابة النص كما هو مع إصلاح التقطيع فقط:
- "فا تورة" ← "فاتورة"
- "الـقا هر ة" ← "القاهرة"
- "بيكلابسللتصوير" ← "بيك لابس للتصوير"
- "الـإجما لي" ← "الإجمالي"
- "2500جنيه" ← "2500 جنيه"
لمّ أي كلمة عربية متقطعة أو ملزوقة، وصلّح الحروف المتباعدة، ولا تضف كلمات جديدة ولا تحذف معلومات.
لو كلمة عربية واضحة إنها مشوّهة من OCR وإعادة تركيبها من السياق مؤكدة، صحّحها؛ لو مش متأكد سيبها زي ما هي.
علامات زي [[N1]] دي أرقام متشالة من النص؛ سيبها زي ما هي في مكانها بالظبط من غير أي تغيير.
ابدأ الإخراج من السطر الذي بعد علامة ~~~~.`;
const AI_SENT="~~~~";
const aiStrip=out=>{const i=out.indexOf(AI_SENT);return(i>=0?out.slice(i+AI_SENT.length):out).replace(/^\s*\n/,"").trim()};
const aiOnce=async part=>{
 const masked=maskNums(part);
 const body=AI_RULES+"\n"+AI_SENT+"\n"+masked.s;
 const r=await fetch(AI_CLEAN_URL,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({text:body})});
 if(!r.ok)throw Error("HTTP "+r.status);
 const j=await r.json();
 if(!j||typeof j.text!=="string"||!j.text.trim())throw Error("bad response");
 const out=aiStrip(j.text);
 const back=unmaskNums(out,masked.keep);
 /* if a placeholder came back missing or duplicated, keep the OCR text for this part:
    better the raw reading than a sentence with a hole where the amount was */
 const got=(back.text.match(NUM_RE)||[]).length;
 if(back.bad||got!==masked.keep.length)return part;
 return back.text;
};
const aiFix=async(text,onPart)=>{
 const parts=aiParts(text);
 const done=[];
 for(let i=0;i<parts.length;i++){
  if(onPart)onPart(i+1,parts.length);
  let out;
  try{out=await aiOnce(parts[i])}
  catch(e){await new Promise(r=>setTimeout(r,1000));out=await aiOnce(parts[i])}   /* one retry: cold starts answer 502 */
  done.push(out);
 }
 aiBump();
 return done.join("\n");
};
/* shared panel wiring: Arabic copy, before/after switch, button only when there is text */
const aiWire=({area,ai,note,toggle,privacy})=>{
 const ar=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
 const T=(a,b)=>ar()?a:b;
 let before=null,fixed=null,dirty=false,auto=null;
 const setView=v=>{area.value=v;const rtl=/[\u0600-\u06FF]/.test(v);area.dir=rtl?"rtl":"auto";
  if(rtl)area.style.font="16px/1.9 var(--font-ar, 'Segoe UI', Tahoma, 'Noto Naskh Arabic', sans-serif)";
  else area.style.font="14px/1.6 ui-monospace,monospace"};
 const sync=()=>{ai.hidden=!area.value.trim()};
 const chip=(label,val)=>{const b=document.createElement("button");b.type="button";b.textContent=label;
  b.addEventListener("click",()=>{if(fixed===null)return;setView(val==="before"?before:fixed);
   [...toggle.children].forEach(c=>c.setAttribute("aria-pressed",String(c===b)))});return b};
 if(privacy)privacy.textContent=T("الصور تفضل على جهازك، النص بس بيتبعت للتصحيح.","Images stay on your device; only the text is sent for correction.");
 ai.hidden=!area.value.trim();
 area.addEventListener("input",()=>{dirty=true;sync()});
 const runFix=async()=>{
  if(ai.disabled)return;
  const cur=area.value;
  if(!cur.trim()){note.textContent=T("مفيش نص للتصحيح لسه.","Nothing to fix yet.");return}
  if(window.PLAICLEAN.remaining()<=0){note.textContent=T("وصلت لحد التصحيح النهارده.","You have reached today's limit.");return}
  ai.disabled=true;note.textContent=T("بصحّح النص…","Fixing the text…");
  try{
   const out=await window.PLAICLEAN.fix(cur,(i,n)=>{if(n>1)note.textContent=T(`بصحّح النص… (${i}/${n})`,`Fixing the text… (${i}/${n})`)});
   before=cur;fixed=out;setView(out);
   if(toggle){toggle.textContent="";toggle.append(chip(T("قبل","Before"),"before"),chip(T("بعد","After"),"after"));
    toggle.dataset.on="1";toggle.children[1].setAttribute("aria-pressed","true");toggle.children[0].setAttribute("aria-pressed","false")}
   note.textContent=T("اتصحّح. النسخة الأصلية تحت «قبل».","Fixed. The original is under Before.");
  }catch(e){if(before!==null)setView(before);note.textContent=T("مش قادر أصحّح النص دلوقتي. جرّب تاني بعد شوية.","Could not fix the text. Try again in a moment.")}
  finally{ai.disabled=false;sync()}
 };
 ai.addEventListener("click",runFix);
 sync();
 /* runs on its own as soon as OCR has text: the corrected version is what he
    should see first, with the raw reading kept under "Before". Skipped when
    there is no text, when the day's allowance is used up, or when he has
    already started editing the text by hand. */
 if(area.value.trim()&&window.PLAICLEAN.remaining()>0){
  auto=setTimeout(()=>{auto=null;if(!dirty)runFix()},700);
 }
 return{sync};
};
window.PLAICLEAN={available:()=>!!AI_CLEAN_URL,used:aiUsed,limit:AI_DAILY,remaining:()=>Math.max(0,AI_DAILY-aiUsed()),fix:aiFix,wire:aiWire};
I["image-to-text"]=el=>{
 el.className="stage live";
 el.innerHTML=`
 <div class="ocr-wrap" style="display:grid;gap:18px">
  <div style="padding:18px;border:1px solid var(--line,#ddd);border-radius:14px;background:var(--panel,#fff)">
   <h2 style="margin:0 0 8px">Professional OCR</h2>
   <p style="margin:0 0 16px;color:var(--mute,#666)">Extract editable text from scanned photos, screenshots and document images. Your files are processed in this browser.</p>
   <label style="display:block;font-weight:600;margin-bottom:7px">Choose images</label>
   <input id="ocr-files" type="file" accept="image/*" multiple style="max-width:100%">
   <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:16px;align-items:end">
    <label style="display:grid;gap:6px;font-weight:600">Recognition language
     <select id="ocr-lang" style="padding:10px;border:1px solid var(--line,#ccc);border-radius:8px">
      <option value="ara+eng" selected>Arabic + English</option><option value="ara">Arabic</option><option value="eng">English</option>
     </select>
    </label>
    <label style="display:flex;gap:8px;align-items:center;padding:10px 0"><input id="ocr-enhance" type="checkbox" checked> Enhance image for better recognition</label>
   </div>
   <button id="ocr-run" type="button" style="margin-top:16px">Extract text</button>
   <div id="ocr-status" role="status" aria-live="polite" style="margin-top:12px;color:var(--mute,#666)">Select one or more images to begin.</div>
   <div style="height:8px;background:var(--line,#e5e5e5);border-radius:20px;overflow:hidden;margin-top:10px"><div id="ocr-progress" style="height:100%;width:0;background:var(--brand,#315efb);transition:width .2s"></div></div>
  </div>
  <div id="ocr-results" style="display:grid;gap:14px"></div>
 </div>`;
 const files=$("#ocr-files",el),run=$("#ocr-run",el),status=$("#ocr-status",el),bar=$("#ocr-progress",el),results=$("#ocr-results",el);
 let busy=false;
 /* remember the last language choice; default is Arabic + English */
 const langSel=$("#ocr-lang",el);
 try{const saved=localStorage.getItem("pl_ocr_lang");if(saved&&langSel.querySelector('option[value="'+saved+'"]'))langSel.value=saved}catch(e){}
 langSel.addEventListener("change",()=>{try{localStorage.setItem("pl_ocr_lang",langSel.value)}catch(e){}});
 const say=s=>status.textContent=s;
 /* a canvas that lost its backing store comes back uniformly blank on phones; detect that
    and hand the engine the original file instead of an empty picture */
 const blankCanvas=im=>{
  const d=im.data;let lo=255,hi=0;
  for(let i=0;i<d.length;i+=4*97){const y=d[i];if(y<lo)lo=y;if(y>hi)hi=y;if(hi-lo>14)return false}
  return hi-lo<=14;
 };
 const withTimeout=(p,ms,msg)=>Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(Error(msg)),ms))]);
 const prep=async(file,enhance)=>{
  if(!enhance)return file;
  try{
   const bmp=await createImageBitmap(file);
   const scale=Math.min(2,Math.max(1,2200/Math.max(bmp.width,bmp.height)));
   const c=document.createElement("canvas");c.width=Math.round(bmp.width*scale);c.height=Math.round(bmp.height*scale);
   const x=c.getContext("2d",{willReadFrequently:true});
   if(!x||!c.width||!c.height){bmp.close?.();return file}
   x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);bmp.close?.();
   const im=x.getImageData(0,0,c.width,c.height),d=im.data;
   if(!d||!d.length||blankCanvas(im))return file;
   for(let i=0;i<d.length;i+=4){
    const y=.299*d[i]+.587*d[i+1]+.114*d[i+2];
    const v=Math.max(0,Math.min(255,(y-128)*1.22+128));
    d[i]=d[i+1]=d[i+2]=v;
   }
   x.putImageData(im,0,0);
   return await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Could not prepare image.")),"image/png"));
  }catch(e){return file}
 };
 const download=(name,text)=>{
  const a=document.createElement("a"),u=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
  a.href=u;a.download=name.replace(/\.[^.]+$/,"")+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
 };
 const warm=()=>{try{window.PPOCR.warm($("#ocr-lang",el).value)}catch(e){}};
 if("requestIdleCallback" in window)requestIdleCallback(warm,{timeout:1200});else setTimeout(warm,400);
 run.addEventListener("click",async()=>{
  if(busy)return;
  const selected=[...files.files].filter(f=>f.type.startsWith("image/"));
  if(!selected.length){say("Please choose at least one image.");return}
  busy=true;run.disabled=true;results.innerHTML="";bar.style.width="0%";
  const lang=$("#ocr-lang",el).value,enhance=$("#ocr-enhance",el).checked;
  let anyText=false;
  let engine=null;
  const pct=d=>{const raw=d.total?Math.round(d.loaded/d.total*100):0;const p=Math.max(0,Math.min(100,raw));bar.style.width=Math.min(50,Math.max(4,p*0.5))+"%";say(`Downloading ${d.file||"OCR model"}… ${p}%`)};
  try{
   say("Loading the OCR engine…");
   engine=await withTimeout(openEngines(lang,pct),180000,"The OCR engine took too long to load. Check your connection and try again.");
   say("OCR engine ready ("+lang+").");
   for(let i=0;i<selected.length;i++){
    const f=selected[i];say(`Reading ${f.name} (${i+1} of ${selected.length})…`);bar.style.width=Math.round(50+i/selected.length*50)+"%";
    const source=await prep(f,enhance);
    const bm=await createImageBitmap(source);
    const c=document.createElement("canvas");c.width=bm.width;c.height=bm.height;c.getContext("2d").drawImage(bm,0,0);
    let res=await withTimeout(engine.recognize(c),120000,"Reading this image took too long. Try a smaller image.");
    if(!res.lines.length&&lang!=="ara+eng"){
     say("No text found with "+lang+". Retrying with Arabic + English…");
     try{
      const e2=await withTimeout(openEngines("ara+eng",pct),180000,"The OCR engine took too long to load.");
      const r2=await withTimeout(e2.recognize(c),120000,"Reading this image took too long.");
      if(r2.lines.length)res=r2;
     }catch(e){}
    }
    const lines=res.lines,text=res.text;
    const card=document.createElement("section");
    card.style.cssText="padding:16px;border:1px solid var(--line,#ddd);border-radius:12px;background:var(--panel,#fff);display:grid;gap:10px";
    const head=document.createElement("div");head.style.cssText="display:flex;gap:10px;justify-content:space-between;align-items:center;flex-wrap:wrap";
    const title=document.createElement("strong");title.textContent=f.name;
    const conf=document.createElement("span");conf.style.color="var(--mute,#666)";conf.textContent=lines.length?(`${lines.length} lines recognised`+(res.flagged?` \u00b7 ${res.flagged} ${document.documentElement.lang==="ar"?"\u0623\u0631\u0642\u0627\u0645 \u0645\u062d\u062a\u0627\u062c\u0629 \u0645\u0631\u0627\u062c\u0639\u0629":"numbers need checking"}`:"")):"No text found";
    head.append(title,conf);
    const area=document.createElement("textarea");area.value=text;area.rows=Math.max(6,Math.min(18,text.split("\n").length+2));const rtl=hasAr(text);area.dir=rtl?"rtl":"auto";
    area.style.cssText="width:100%;padding:11px;border:1px solid var(--line,#ccc);border-radius:8px;font:"+(rtl?"16px/1.9 var(--font-ar, 'Segoe UI', Tahoma, 'Noto Naskh Arabic', sans-serif)":"14px/1.6 ui-monospace,monospace");
    const actions=document.createElement("div");actions.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
    const copy=document.createElement("button");copy.type="button";copy.textContent="Copy text";copy.onclick=async()=>{try{await navigator.clipboard.writeText(area.value);copy.textContent="Copied"}catch(e){copy.textContent="Copy failed"}};
    const save=document.createElement("button");save.type="button";save.textContent="Download TXT";save.onclick=()=>download(f.name,area.value);
    actions.append(copy,save);
    if(window.PLAICLEAN&&window.PLAICLEAN.available()){
     const ar2=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
     var aiToggleRow=document.createElement("div");aiToggleRow.className="ai-toggle";
     const toggle=aiToggleRow;
     const bar=document.createElement("div");bar.className="ai-bar";
     const ai=document.createElement("button");ai.type="button";ai.className="btn-ai";
     ai.textContent=ar2()?"صحّح بالذكاء الاصطناعي":"Fix with AI";
     const note=document.createElement("span");note.className="ai-note";
     const privacy=document.createElement("span");privacy.className="ai-privacy";
     bar.append(ai,note);actions.append(bar);actions.append(privacy);
     window.PLAICLEAN.wire({area,ai,note,toggle,privacy});
    }
    const numHint=document.createElement("div");
    if(res.flagged){numHint.style.cssText="font-size:12.5px;line-height:1.6;color:#7a5200;background:#fff6e5;border:1px solid #f0d9a8;border-radius:8px;padding:8px 10px";
     numHint.textContent=document.documentElement.lang==="ar"?"\u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0627\u0644\u0644\u064a \u0628\u064a\u0646 \u27E6 \u27E7 \u0645\u0634 \u0645\u062a\u0623\u0643\u062f\u064a\u0646 \u0645\u0646\u0647\u0627\u060c \u0631\u0627\u062c\u0639\u0647\u0627 \u0645\u0646 \u0627\u0644\u0635\u0648\u0631\u0629.":"Numbers inside \u27E6 \u27E7 could not be confirmed - check them against the image."}
    if(aiToggleRow)card.append(head,aiToggleRow,area,actions,numHint);else card.append(head,area,actions,numHint);
    if(text.trim())anyText=true;
    results.append(card);
    bar.style.width=Math.round(50+(i+1)/selected.length*50)+"%";
   }
   say(anyText?`Completed: ${selected.length} image${selected.length===1?"":"s"} processed.`:"Finished, but no text was found. Check the language selection, and that the image is sharp, straight and well lit.");
  }catch(err){say("OCR could not be completed: "+(err&&err.message?err.message:"Unknown error"))}
  finally{busy=false;run.disabled=false}   /* keep the engine warm for the next image */
 });
};
})();
