/* piclabs tools - batch 24: CV builder
   Built from the standalone CV builder HTML supplied by Mohamed (Dec 11 2026).
   Dec 11 2026: design and content pass after a ChatGPT review - content-first form order,
   a proper CV document structure (header, dated entries, achievement bullets), helper text
   and examples in both languages, professional Arabic labels and Arabic document typography,
   CV language separate from the interface language, keyword comparison instead of an "ATS score". */
(()=>{
"use strict";
const I=window.IMPL;

I["cv-builder"]=el=>{
  const KEY="piclabs-cv-v1";
  const pageLang=()=>{
    try{
      if(/^\/ar(\/|$)/.test(location.pathname))return "ar";
      const docLang=document.documentElement.getAttribute("lang");
      if(docLang)return docLang==="ar"?"ar":"en";
    }catch(e){}
    return "en";
  };
  const PAGE_LANG=pageLang();
  const storedLang=()=>{try{return (JSON.parse(localStorage.getItem(KEY)||"{}")||{}).lang==="ar"?"ar":"en"}catch(e){return "en"}};
  try{
    const raw=(JSON.parse(localStorage.getItem(KEY)||"{}")||{});
    raw.lang=pageLang();
    localStorage.setItem(KEY,JSON.stringify(raw));
  }catch(e){}

  if(!document.getElementById("cvb-css")){
    const st=document.createElement("style");
    st.id="cvb-css";
    st.textContent=`.stage.cvb-stage{display:block;padding:0;border:0;background:transparent;text-align:start}
.cvb{--cvb-panel:var(--panel);--cvb-bg:var(--bg);--cvb-line:var(--line);--cvb-ink:var(--ink);--cvb-mute:var(--mute);--cvb-brand:var(--brand);--cvb-soft:var(--soft);
--s1:4px;--s2:8px;--s3:12px;--s4:16px;--s5:24px;
--cvb-edge:color-mix(in srgb,var(--cvb-line) 55%,var(--cvb-mute));
--cvb-sh:color-mix(in srgb,var(--cvb-ink) 8%,transparent);
display:grid;gap:var(--s4);color:var(--cvb-ink);text-align:start;width:100%;max-width:1440px;margin-inline:auto}
.cvb *,.cvb *::before,.cvb *::after{box-sizing:border-box}
.cvb-top{display:grid;gap:var(--s3);padding:0 0 var(--s4);border-bottom:1px solid var(--cvb-line)}
.cvb-top h2{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.cvb-acts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--s2)}
.cvb-acts .cvb-primary{grid-column:1/-1}
.cvb button{min-height:44px;padding:var(--s2) var(--s4);border:1px solid var(--cvb-edge);border-radius:var(--r,10px);background:var(--cvb-panel);color:var(--cvb-ink);font:inherit;font-size:.95rem;font-weight:600;line-height:1.2;cursor:pointer;text-align:center;box-shadow:0 1px 0 var(--cvb-sh);justify-self:stretch}
.cvb button:hover{border-color:var(--cvb-brand);color:var(--cvb-brand);background:var(--cvb-soft)}
.cvb button:active{background:color-mix(in srgb,var(--cvb-soft) 70%,var(--cvb-line))}
.cvb button:focus-visible{outline:3px solid var(--cvb-brand);outline-offset:2px}
.cvb button:disabled{opacity:.5;cursor:not-allowed;color:var(--cvb-mute);border-color:var(--cvb-line);background:var(--cvb-soft)}
.cvb .cvb-primary{background:var(--cvb-brand);border-color:var(--cvb-brand);color:var(--brand-ink,#fff);font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 8px 16px -8px color-mix(in srgb,var(--cvb-brand) 75%,transparent)}
.cvb .cvb-primary:hover{background:color-mix(in srgb,var(--cvb-brand) 88%,var(--cvb-ink));border-color:color-mix(in srgb,var(--cvb-brand) 88%,var(--cvb-ink));color:var(--brand-ink,#fff)}
.cvb .cvb-primary:active{box-shadow:inset 0 2px 4px color-mix(in srgb,var(--cvb-ink) 35%,transparent)}
.cvb .cvb-danger{color:var(--err,#b3261e);border-color:color-mix(in srgb,var(--err,#b3261e) 30%,var(--cvb-edge));background:transparent;box-shadow:none}
.cvb .cvb-danger:hover{background:color-mix(in srgb,var(--err,#b3261e) 8%,transparent);color:var(--err,#b3261e);border-color:color-mix(in srgb,var(--err,#b3261e) 45%,var(--cvb-edge))}
.cvb .cvb-note{margin:0;font-size:.82rem;line-height:1.5;color:var(--cvb-mute)}
.cvb .cvb-prevtoggle{display:none}
.cvb-hideprev #preview{display:none!important}
.cvb-grid{display:grid;gap:var(--s5);align-items:start;min-width:0}
@media (min-width:1100px){.cvb-grid{grid-template-columns:minmax(320px,.8fr) minmax(0,1fr);gap:24px}}
.cvb #form{min-width:0;background:var(--cvb-panel);border:1px solid var(--cvb-line);border-radius:14px;box-shadow:0 1px 2px var(--cvb-sh)}
.cvb fieldset{min-width:0;margin:0;padding:var(--s5) var(--s4);border:0;border-radius:0;background:transparent}
.cvb fieldset+fieldset{border-top:1px solid var(--cvb-line)}
.cvb legend{display:block;width:100%;padding:0 0 var(--s4);font-family:"Bricolage Grotesque",Figtree,sans-serif;font-weight:700;font-size:1.05rem;line-height:1.3;color:var(--cvb-ink);text-align:start}
.cvb legend::before{content:"";display:inline-block;width:4px;height:1em;margin-inline-end:var(--s2);border-radius:2px;background:var(--cvb-brand);vertical-align:-.15em}
.cvb label{display:block;margin:0 0 var(--s4);font-size:.84rem;font-weight:600;line-height:1.4;color:var(--cvb-mute)}
.cvb label:last-child{margin-bottom:0}
.cvb label:focus-within{color:var(--cvb-ink)}
.cvb input,.cvb textarea,.cvb select{display:block;width:100%;min-height:44px;margin-top:var(--s1);padding:var(--s2) var(--s3);border:1px solid var(--cvb-edge);border-radius:8px;background:var(--cvb-panel);color:var(--cvb-ink);font:inherit;font-size:1rem;font-weight:400;line-height:1.4;box-shadow:inset 0 1px 2px var(--cvb-sh)}
.cvb textarea{min-height:96px;resize:vertical}
.cvb input::placeholder,.cvb textarea::placeholder{color:color-mix(in srgb,var(--cvb-mute) 75%,transparent);font-weight:400;opacity:1}
.cvb input:hover,.cvb textarea:hover,.cvb select:hover{border-color:color-mix(in srgb,var(--cvb-brand) 55%,var(--cvb-edge))}
.cvb input:focus-visible,.cvb textarea:focus-visible,.cvb select:focus-visible{outline:3px solid var(--cvb-brand);outline-offset:1px;border-color:var(--cvb-brand)}
.cvb .cvb-hint{display:block;margin-top:5px;font-size:.8rem;font-weight:400;line-height:1.5;color:color-mix(in srgb,var(--cvb-mute) 90%,transparent)}
.cvb .entry{margin:0 0 var(--s3);padding:var(--s4);border:1px solid var(--cvb-line);border-radius:12px;background:color-mix(in srgb,var(--cvb-soft) 50%,var(--cvb-panel))}
.cvb .entry button{display:block;min-height:40px;margin:0;margin-inline-start:auto;padding:var(--s1) var(--s3);font-size:.88rem;background:transparent;border-color:transparent;box-shadow:none;color:var(--err,#b3261e)}
.cvb .entry button:hover{background:color-mix(in srgb,var(--err,#b3261e) 8%,transparent);border-color:color-mix(in srgb,var(--err,#b3261e) 35%,transparent);color:var(--err,#b3261e)}
.cvb fieldset>button{display:block;width:100%;margin-top:var(--s1);background:transparent;border:1px dashed var(--cvb-edge);box-shadow:none;color:var(--cvb-mute)}
.cvb fieldset>button:hover{border-style:solid;background:var(--cvb-soft);color:var(--cvb-brand)}
.cvb details.cvb-design{border-top:1px solid var(--cvb-line);padding:0}
.cvb details.cvb-design summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:var(--s2);padding:var(--s4);font-family:"Bricolage Grotesque",Figtree,sans-serif;font-weight:700;font-size:1.05rem;color:var(--cvb-ink)}
.cvb details.cvb-design summary::-webkit-details-marker{display:none}
.cvb details.cvb-design summary::before{content:"";width:4px;height:1em;border-radius:2px;background:var(--cvb-brand)}
.cvb details.cvb-design summary::after{content:"+";margin-inline-start:auto;font-weight:700;color:var(--cvb-mute)}
.cvb details.cvb-design[open] summary::after{content:"\\2212"}
.cvb details.cvb-design summary:focus-visible{outline:3px solid var(--cvb-brand);outline-offset:-3px}
.cvb details.cvb-design .cvb-design-body{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--s3);padding:0 var(--s4) var(--s4)}
@media (max-width:520px){.cvb details.cvb-design .cvb-design-body{grid-template-columns:minmax(0,1fr)}}
.cvb #check{margin:0;padding:var(--s3) var(--s4);border:1px solid var(--cvb-line);border-inline-start:3px solid var(--cvb-brand);border-radius:8px;background:var(--cvb-soft)}
.cvb #check ul{margin:var(--s2) 0 var(--s1);padding-inline-start:1.25em}
.cvb #check li{margin:0 0 var(--s1)}
.cvb #check p{margin:var(--s1) 0;font-size:.9rem;color:var(--cvb-mute);overflow-wrap:anywhere;line-height:1.5}
.cvb #check .cvb-kw{color:var(--cvb-ink);font-weight:600}
.cvb #check .cvb-disc{margin-top:var(--s3);padding-top:var(--s2);border-top:1px solid var(--cvb-line);font-size:.8rem}
.cvb #jd{min-height:96px;font-size:.95rem}
/* paper sheet */
.cvb #preview{width:100%;max-width:794px;margin:0 auto var(--s2);min-height:1123px;padding:42px 46px;
background:#fff;color:#20242b;border:1px solid #dce1e7;border-radius:3px;
box-shadow:0 1px 2px var(--cvb-sh),0 10px 30px -18px rgba(0,0,0,.35);
overflow-wrap:break-word;text-align:start}
.cvb #preview :where(h1,h2,h3,p,strong,div,li,span,small,em,ul){color:inherit}
.cvb #preview .cv-header{margin:0 0 18px;padding-bottom:12px;border-bottom:1px solid #d9dee5}
.cvb #preview h1{margin:0;font-size:2em;line-height:1.15;font-weight:700;letter-spacing:-.02em}
.cvb #preview .cv-job{margin:4px 0 9px;color:var(--cv);font-size:1.1em;font-weight:600;line-height:1.35}
.cvb #preview .cv-contact{display:flex;flex-wrap:wrap;gap:3px 14px;color:#515967;font-size:.84em;line-height:1.55}
.cvb #preview .cv-contact span{white-space:nowrap;max-width:100%;overflow-wrap:anywhere;white-space:normal}
.cvb #preview h3{margin:17px 0 8px;padding-bottom:3px;border-bottom:1px solid #cfd5dd;color:#20242b;font-size:11px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;line-height:1.4}
.cvb #preview p{margin:2px 0;font-size:inherit;line-height:1.5}
.cvb #preview .cv-item{margin:0 0 12px;break-inside:avoid;page-break-inside:avoid}
.cvb #preview .cv-item-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
.cvb #preview .cv-item-head strong{font-size:1em;font-weight:700}
.cvb #preview .cv-period{flex:0 0 auto;color:#59616d;font-size:.82em;white-space:nowrap}
.cvb #preview .cv-org{margin:2px 0 4px;color:#505967;font-size:.9em;font-weight:600}
.cvb #preview ul{margin:5px 0 0;padding-inline-start:18px}
.cvb #preview li{margin:0 0 3px;padding-inline-start:1px;line-height:1.45;font-size:inherit}
.cvb #preview .cv-inline{margin:2px 0;line-height:1.55}
.cvb #preview .cv-dot{color:#8a919c;padding:0 .35em}
.cvb #preview[lang=ar]{font-family:Tahoma,Arial,sans-serif;line-height:1.75}
.cvb #preview[lang=ar] h3{letter-spacing:0;text-transform:none;font-size:13px}
.cvb #preview[lang=en]{font-family:Arial,Helvetica,sans-serif;line-height:1.45}
.cvb #preview[data-font=serif]{font-family:"Times New Roman",Times,serif}
.cvb #preview[data-font=modern]{font-family:Calibri,"Segoe UI",Arial,sans-serif}
.cvb #preview[lang=ar][data-font=serif]{font-family:Tahoma,Arial,sans-serif}
.cvb #preview[data-size=small]{font-size:13px;line-height:1.45}
.cvb #preview[data-size=medium]{font-size:15px}
.cvb #preview[data-size=large]{font-size:17px}
/* templates: three, one per real case - classic (conventional), modern (accent rules), minimal (ATS-safe) */
.cvb #preview[data-template=classic] h3{color:var(--cv);border-bottom:1.5px solid var(--cv)}
.cvb #preview[data-template=modern] h3{border:0;border-inline-start:4px solid var(--cv);padding-inline-start:8px}
.cvb #preview[data-template=modern] .cv-header{border-bottom:2px solid var(--cv)}
.cvb #preview[data-template=minimal] h3{color:#20242b;border-bottom:1px solid #d9dee5;letter-spacing:.12em}
.cvb #preview[data-template=minimal] .cv-job{color:var(--cv);font-weight:600}
.cvb #preview[data-template=minimal] .cv-header{border-bottom:1px solid #20242b}
.cvb #preview *{print-color-adjust:exact;-webkit-print-color-adjust:exact}
@media (prefers-reduced-motion:no-preference){.cvb button,.cvb input,.cvb textarea,.cvb select{transition:border-color .15s,background-color .15s,color .15s,box-shadow .15s}}
@media (min-width:600px){.cvb-acts{grid-template-columns:repeat(4,minmax(0,1fr))}.cvb-acts .cvb-primary{grid-column:1/-1;min-width:0}.cvb fieldset{padding-inline:var(--s5)}}
@media (min-width:900px){.cvb-acts{grid-template-columns:minmax(0,1.6fr) repeat(4,minmax(0,auto))}.cvb-acts .cvb-primary{grid-column:auto}}
@media (min-width:1100px){.cvb #preview{position:sticky;top:72px}}
@media (max-width:1099px){.cvb #preview{position:static;margin-inline:auto}.cvb .cvb-prevtoggle{display:block}.cvb-acts .cvb-prevtoggle{grid-column:1/-1}}
@media (max-width:599px){.cvb{gap:12px}.cvb-grid{gap:16px}.cvb #form{border-radius:12px}.cvb fieldset{padding:18px 14px}.cvb legend{font-size:1rem}.cvb #preview{min-height:0;padding:24px 18px;font-size:12.5px}.cvb input,.cvb textarea,.cvb select{font-size:16px}}
/* k178: optional profile photo. The header only becomes a two-column row when a photo exists,
   so a CV without a photo keeps exactly the layout and PDF it had before. */
.cvb #preview .cv-header.has-photo{display:flex;align-items:flex-start;gap:16px}
.cvb #preview .cv-headtext{flex:1 1 auto;min-width:0}
.cvb #preview .cv-photo{flex:0 0 auto;width:92px;height:92px;overflow:hidden;border-radius:50%;background:#eef1f4}
.cvb #preview .cv-photo.cv-photo-sq{border-radius:6px}
.cvb #preview .cv-photo img{display:block;width:100%;height:100%;object-fit:cover}
/* k181: short, collapsible explanation of ATS above the keyword check */
.cvb details.cvb-ats{margin:0 0 var(--s3);border:1px solid var(--cvb-line);border-radius:10px;background:var(--cvb-panel)}
.cvb details.cvb-ats summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:var(--s2);min-height:44px;padding:var(--s2) var(--s3);font-size:.9rem;font-weight:700;color:var(--cvb-ink)}
.cvb details.cvb-ats summary::-webkit-details-marker{display:none}
.cvb details.cvb-ats summary::after{content:"+";margin-inline-start:auto;font-weight:700;color:var(--cvb-mute)}
.cvb details.cvb-ats[open] summary::after{content:"\\2212"}
.cvb details.cvb-ats summary:focus-visible{outline:3px solid var(--cvb-brand);outline-offset:-3px}
.cvb details.cvb-ats .cvb-ats-list{margin:0;padding:0 var(--s3) var(--s3);padding-inline-start:calc(var(--s3) + 1.15em);display:grid;gap:var(--s2)}
.cvb details.cvb-ats li{font-size:.86rem;line-height:1.6;color:var(--cvb-mute)}
.cvb details.cvb-ats li::marker{color:var(--cvb-brand)}
/* photo picker */
.cvb .cvb-photo{grid-column:1/-1;margin:0 0 var(--s4);padding:var(--s4);border:1px solid var(--cvb-line);border-radius:12px;background:color-mix(in srgb,var(--cvb-soft) 50%,var(--cvb-panel))}
.cvb .cvb-photo [hidden]{display:none!important}
.cvb .cvb-photo-top{display:flex;align-items:center;justify-content:space-between;gap:var(--s3);flex-wrap:wrap}
.cvb .cvb-photo-top strong{font-size:.9rem;color:var(--cvb-ink)}
.cvb .cvb-switch{display:inline-flex;align-items:center;gap:var(--s2);min-height:44px;margin:0;font-size:.86rem;font-weight:600;color:var(--cvb-mute);cursor:pointer}
.cvb .cvb-switch input[type=checkbox]{width:22px;height:22px;min-height:0;margin:0;padding:0;box-shadow:none;accent-color:var(--cvb-brand);flex:0 0 auto}
.cvb .cvb-crop-wrap{display:flex;gap:var(--s4);align-items:flex-start;flex-wrap:wrap;margin-top:var(--s3)}
.cvb .cvb-crop{position:relative;flex:0 0 auto;width:168px;height:168px;overflow:hidden;border-radius:50%;background:#e6eaef;border:1px solid var(--cvb-edge);touch-action:none;cursor:grab}
.cvb .cvb-crop.cvb-crop-sq{border-radius:8px}
.cvb .cvb-crop:active{cursor:grabbing}
.cvb .cvb-crop img{position:absolute;left:0;top:0;max-width:none;width:auto;height:auto;pointer-events:none;-webkit-user-drag:none;user-select:none}
.cvb .cvb-crop-ctl{flex:1 1 150px;min-width:150px;display:grid;gap:var(--s1)}
.cvb .cvb-crop-ctl label{margin:0 0 var(--s2)}
.cvb .cvb-crop-ctl input[type=range]{width:100%;min-height:44px;margin:0;padding:0;border:0;background:transparent;box-shadow:none;accent-color:var(--cvb-brand)}
.cvb .cvb-photo-acts{display:flex;gap:var(--s2);flex-wrap:wrap;margin-top:var(--s3)}
.cvb .cvb-photo-acts button{flex:1 1 auto;margin:0;min-height:44px;font-size:.9rem}
.cvb .cvb-photo-acts button.cvb-danger{background:transparent;border-color:color-mix(in srgb,var(--err,#b3261e) 40%,var(--cvb-edge));color:var(--err,#b3261e)}
@page{size:A4;margin:14mm}
@media print{
  body:has(.cvb-stage) header.top,body:has(.cvb-stage) footer,body:has(.cvb-stage) .crumbs,body:has(.cvb-stage) .pagehead,body:has(.cvb-stage) .seo-about,body:has(.cvb-stage) .more-h,body:has(.cvb-stage) #related,body:has(.cvb-stage) .cvb-top,body:has(.cvb-stage) #form,body:has(.cvb-stage) .cvb .cvb-acts,body:has(.cvb-stage) .cvb-note{display:none!important}
  html:has(.cvb-stage),body:has(.cvb-stage){background:#fff!important}
  body{margin:0!important}
  body:has(.cvb-stage) main.wrap{max-width:none!important;margin:0!important;padding:0!important}
  body:has(.cvb-stage) .stage{border:0!important;padding:0!important;margin:0!important;background:#fff!important;display:block!important;box-shadow:none!important}
  .cvb,.cvb-grid{display:block!important;gap:0!important;max-width:none!important}
  .cvb #preview{position:static!important;display:block!important;min-height:0!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:0!important;max-width:none!important;width:auto!important}
  .cvb #preview h3{break-after:avoid;page-break-after:avoid}
  .cvb #preview .cv-header{break-after:avoid}
  .pl-if,.pl-if-mini{display:none!important}
  .cvb #preview .cv-header.has-photo{gap:14px}
  .cvb #preview .cv-photo{width:88px;height:88px}
  .cvb #preview ul{orphans:2;widows:2}
  /* k177: Chrome print-to-PDF maps the Arabic lam-alef ligature to the wrong characters in the PDF
     text layer, so copied text read as "اإلقفال" instead of "الإقفال". Disabling the required
     ligature in print keeps the text layer exact; the visual difference is a fraction of a pixel. */
  .cvb #preview,.cvb #preview *{font-feature-settings:"liga" 0,"clig" 0,"rlig" 0;font-variant-ligatures:none}
}`;
    document.head.append(st);
  }

  el.className="stage live cvb-stage";
  el.innerHTML=`<div class="cvb" dir="rtl">
 <div class="cvb-top">
  <h2></h2>
  <div class="cvb-acts">
   <button id="print" type="button" class="cvb-primary"></button>
   <button id="prevtoggle" type="button" class="cvb-prevtoggle"></button>
   <button id="lang" type="button"></button>
   <button id="save" type="button"></button>
   <button id="load" type="button"></button>
   <button id="clear" type="button" class="cvb-danger"></button>
  </div>
  <p class="cvb-note" id="note"></p>
 </div>
 <div class="cvb-grid">
  <form id="form" autocomplete="off"></form>
  <article id="preview" aria-live="polite"></article>
 </div>
</div>`;

  const oldFile=document.getElementById("file");
  if(oldFile)oldFile.remove();
  const fileInput=document.createElement("input");
  fileInput.id="file";fileInput.type="file";fileInput.accept=".json,application/json";fileInput.hidden=true;
  document.body.append(fileInput);

  const bootTool=()=>{
const T={
ar:{title:"منشئ السيرة الذاتية",other:"English",save:"حفظ نسخة احتياطية",load:"استيراد نسخة احتياطية",clear:"مسح البيانات",pdf:"تنزيل السيرة الذاتية PDF",add:"+ إضافة عنصر",remove:"حذف",confirm:"هل تمسح كل بيانات السيرة الذاتية؟",bad:"ملف النسخة الاحتياطية غير صالح.",note:"تُحفظ سيرتك تلقائيًا في هذا المتصفح، ولا تُرفع بياناتك إلى أي خادم.",showcv:"إظهار السيرة",hidecv:"إخفاء السيرة",
personal:"المعلومات الشخصية",name:"الاسم الكامل",job:"المسمى الوظيفي",email:"البريد الإلكتروني",phone:"رقم الهاتف",city:"المدينة، الدولة",link:"رابط LinkedIn أو معرض الأعمال",summary:"الملخص المهني",
design:"تنسيق السيرة الذاتية",template:"التصميم",color:"اللون الأساسي",font:"الخط",size:"حجم النص",cvlang:"لغة السيرة",photo:"الصورة الشخصية (اختياري)",photo_on:"إظهار الصورة في السيرة",photo_add:"اختيار صورة",photo_change:"تغيير الصورة",photo_remove:"إزالة الصورة",photo_zoom:"تكبير الصورة",photo_shape:"شكل الصورة",photo_circle:"دائري",photo_square:"مربع",photo_drag:"اسحب الصورة لتحريكها داخل الإطار.",photo_h:"الصورة تظهر بجانب اسمك في السيرة وفي ملف PDF. لو كانت مقفولة، السيرة تفضل زي ما هي بالظبط.",photo_bad:"مش قادر أقرا الصورة دي. جرّب صورة JPG أو PNG.",photo_full:"مساحة التخزين في المتصفح اتملّت، والصورة مش هتتحفظ.",photo_local:"الصورة تفضل على جهازك، ومفيش رفع لأي سيرفر.",ats_what:"إيه هي أنظمة ATS وليه تهمك؟",ats_b1:"ATS برنامج بيقرا سيرتك قبل أي حد، ويفرزها بمقارنة كلماتها بكلمات الوظيفة.",ats_b2:"لو النص مش مقروء صح (صور أو جداول أو حروف بتتنسخ غلط)، السيرة ممكن تتقفل قبل ما توصل لحد.",ats_b3:"الأداة دي بتطلع PDF بنص عادي يتقرا ويتنسخ صح، وتصميم «بسيط» أبسط تصميم من التلاتة، وفيها مقارنة كلمات الوظيفة بسيرتك.",ats_b4:"المقارنة دي مساعدة قبل ما تبعت، مش ضمان قبول. القرار النهائي لصاحب العمل.",
certifications:"الشهادات المهنية والتراخيص",courses:"الدورات التدريبية",check:"فحص التوافق مع أنظمة تتبع المتقدمين (ATS)",jd:"الوصف الوظيفي",found:"كلمات موجودة في سيرتك",missing:"كلمات غير موجودة (أضفها فقط إذا كانت تنطبق عليك)",ok:"لا توجد ملاحظات أساسية",noName:"أدخل الاسم الكامل",noEmail:"أدخل بريدًا إلكترونيًا صحيحًا",noExp:"أضف خبرة عملية أو مؤهلًا تعليميًا",noSkills:"أضف مهاراتك الأساسية",jdhint:"الصق إعلان الوظيفة هنا لمقارنة كلماته مع سيرتك. التحليل يجري في المتصفح.",jdshort:"الصق وصفًا وظيفيًا أطول (120 حرفًا على الأقل).",disc:"هذه مقارنة مبدئية للكلمات المفتاحية، وليست تقييمًا شاملًا للتوافق مع أنظمة التوظيف أو ضمانًا لاجتياز الفرز.",
experience:"الخبرات العملية",role:"المسمى الوظيفي",company:"الشركة / جهة العمل",period:"مدة العمل",details:"الإنجازات والمسؤوليات",education:"التعليم",degree:"الدرجة العلمية / المؤهل",school:"الجامعة / المؤسسة التعليمية",skills:"المهارات الأساسية",languages:"اللغات",projects:"المشاريع",pname:"اسم المشروع",prole:"دورك في المشروع",pperiod:"الفترة",
name_h:"الاسم الذي سيظهر لأصحاب العمل.",job_h:"الوظيفة التي تتقدم إليها.",email_h:"",phone_h:"",city_h:"المدينة والدولة، اختياري.",link_h:"اختياري، لكن مسؤولي التوظيف يفتحونه.",summary_h:"من جملتين إلى أربع: خبرتك، وأقوى مهاراتك، والقيمة التي تضيفها.",role_h:"",company_h:"",period_h:"مثال: 2021 - حتى الآن",details_h:"إنجاز واحد في كل سطر. ابدأ بفعل، وأضف الأرقام إن أمكن.",degree_h:"",school_h:"",pname_h:"",prole_h:"",pperiod_h:"",skills_h:"افصل بين المهارات بفواصل، والأكثر صلة أولًا.",certifications_h:"اسم الشهادة والجهة المانحة والسنة. ما حصلت عليه فعلًا فقط.",courses_h:"الدورات التي أكملتها، واحدة في كل سطر.",languages_h:"اللغة ومستواك، كل لغة في سطر.",
name_p:"أحمد محمد",job_p:"محاسب أول",email_p:"ahmed@email.com",phone_p:"‎+20 100 123 4567",city_p:"القاهرة، مصر",link_p:"linkedin.com/in/ahmed",summary_p:"محاسب لديه خبرة 5 سنوات في إعداد التقارير المالية وإدارة الميزانيات والالتزام الضريبي، مع إجادة استخدام Excel وأنظمة تخطيط موارد المؤسسات.",role_p:"محاسب أول",company_p:"شركة ABC",period_p:"2021 - حتى الآن",details_p:"إعداد التقارير المالية الشهرية لـ 12 قسمًا.\nتقليل وقت معالجة الفواتير بنسبة 25%.",degree_p:"بكالوريوس المحاسبة",school_p:"جامعة القاهرة",pname_p:"لوحة متابعة المبيعات",prole_p:"قائد الفريق",pperiod_p:"2023",skills_p:"إعداد التقارير المالية، Excel، تحليل البيانات، إعداد الميزانيات، التواصل",certifications_p:"شهادة تحليل البيانات من Google — Google — 2025",courses_p:"دورة تحديثات المعايير الدولية IFRS — 2024",languages_p:"العربية — اللغة الأم\nالإنجليزية — متقدم"},
en:{title:"CV Builder",other:"العربية",save:"Save backup",load:"Import backup",clear:"Clear all",pdf:"Download CV (PDF)",add:"+ Add entry",remove:"Remove",confirm:"Clear all CV data?",bad:"That backup file is not valid.",note:"Your CV is saved automatically in this browser. Nothing is uploaded.",showcv:"Show CV",hidecv:"Hide CV",
personal:"Personal information",name:"Full name",job:"Professional title",email:"Email address",phone:"Phone number",city:"City, country",link:"LinkedIn or portfolio URL",summary:"Professional summary",
design:"Document design",template:"Layout",color:"Accent colour",font:"Font",size:"Text size",cvlang:"CV language",photo:"Profile photo (optional)",photo_on:"Show the photo in the CV",photo_add:"Choose a photo",photo_change:"Change photo",photo_remove:"Remove photo",photo_zoom:"Zoom",photo_shape:"Shape",photo_circle:"Circle",photo_square:"Square",photo_drag:"Drag the photo to move it inside the frame.",photo_h:"The photo appears beside your name in the CV and in the PDF. Turned off, the CV stays exactly as it is.",photo_bad:"Could not read this image. Try a JPG or PNG.",photo_full:"Browser storage is full, so the photo will not be saved.",photo_local:"The photo stays on your device and is never uploaded.",ats_what:"What is an ATS, and why does it matter?",ats_b1:"An ATS is software that reads your CV before a person does, and filters it by matching its words to the job advert.",ats_b2:"If the text cannot be read properly (images, tables, or letters that copy out wrong), your CV can be filtered out before anyone sees it.",ats_b3:"This tool exports a PDF with real, copyable text, a Minimal layout that is the plainest of the three, and a keyword comparison of the job advert against your CV.",ats_b4:"The comparison is a check before you apply, not a guarantee. The final call is the employer's.",
certifications:"Certifications & licences",courses:"Courses & training",check:"ATS keyword check",jd:"Job description",found:"Keywords found in your CV",missing:"Keywords not found (add only if true)",ok:"No basic issues",noName:"Add your full name",noEmail:"Enter a valid email address",noExp:"Add work experience or education",noSkills:"Add your key skills",jdhint:"Paste the job advert here to compare its words with your CV. The comparison runs in your browser.",jdshort:"Paste a longer job description (at least 120 characters).",disc:"This is a basic keyword comparison, not an ATS compatibility score or a guarantee that your CV will pass screening.",
experience:"Work experience",role:"Job title",company:"Company / employer",period:"Employment dates",details:"Achievements & responsibilities",education:"Education",degree:"Degree / qualification",school:"University / institution",skills:"Key skills",languages:"Languages",projects:"Projects",pname:"Project name",prole:"Your role",pperiod:"Dates",
name_h:"The name employers should see.",job_h:"The role you are applying for.",email_h:"",phone_h:"",city_h:"City and country. Optional.",link_h:"Optional, but recruiters do open it.",summary_h:"2 to 4 sentences: your experience, your strongest skills, and the value you bring.",role_h:"",company_h:"",period_h:"e.g. 2021 - Present",details_h:"One achievement per line. Start with a verb, add numbers where you can.",degree_h:"",school_h:"",pname_h:"",prole_h:"",pperiod_h:"",skills_h:"Separate with commas. Most relevant first.",certifications_h:"Name, issuer and year. Only what you have earned.",courses_h:"Courses you completed, one per line.",languages_h:"Language and level, one per line.",
name_p:"Ahmed Mohamed",job_p:"Senior accountant",email_p:"ahmed@email.com",phone_p:"+20 100 123 4567",city_p:"Cairo, Egypt",link_p:"linkedin.com/in/ahmed",summary_p:"Results-driven accountant with 5 years of experience in financial reporting, budgeting and tax compliance. Skilled in Excel and ERP systems, and known for closing month-end books ahead of schedule.",role_p:"Senior accountant",company_p:"ABC Company",period_p:"2021 - Present",details_p:"Prepared monthly financial reports for 12 departments.\nCut invoice processing time by 25%.\nImproved reconciliation accuracy with automated checks.",degree_p:"BSc in Accounting",school_p:"Cairo University",pname_p:"Sales dashboard",prole_p:"Team lead",pperiod_p:"2023",skills_p:"Financial reporting, Excel, Budgeting, Data analysis, Communication",certifications_p:"Google Data Analytics Certificate — Google — 2025",courses_p:"IFRS update course — 2024",languages_p:"Arabic — Native\nEnglish — Professional"}};

/* CV document headings follow the CV language, not the interface language */
const S={
en:{summary:"Professional summary",experience:"Work experience",education:"Education",projects:"Projects",skills:"Key skills",certifications:"Certifications & licences",courses:"Courses & training",languages:"Languages"},
ar:{summary:"الملخص المهني",experience:"الخبرات العملية",education:"التعليم",projects:"المشاريع",skills:"المهارات الأساسية",certifications:"الشهادات المهنية والتراخيص",courses:"الدورات التدريبية",languages:"اللغات"}};

const PERSONAL=["name","job","email","phone","city","link"];
const LISTS={experience:["role","company","period","details"],education:["degree","school","period"],projects:["pname","prole","pperiod","details"]};
const TEXTS=["summary","skills","certifications","courses","languages"];
const SECTIONS={
  experience:{head:"role",org:"company",period:"period",body:"details"},
  education:{head:"degree",org:"school",period:"period",body:""},
  projects:{head:"pname",org:"prole",period:"pperiod",body:"details"}};
const OPTIONS={
  template:{classic:["كلاسيك","Classic"],modern:["حديث","Modern"],minimal:["بسيط (متوافق مع ATS)","Minimal (ATS-safe)"]},
  color:{"#1f5f55":["أخضر","Green"],"#1d4e89":["أزرق","Blue"],"#7a1f2b":["نبيتي","Burgundy"],"#5b3a8e":["بنفسجي","Purple"],"#8a4b08":["بني","Brown"],"#222222":["أسود","Black"]},
  font:{sans:["Arial","Arial"],serif:["Times","Times"],modern:["Calibri","Calibri"]},
  size:{medium:["متوسط","Medium"],small:["صغير","Small"],large:["كبير","Large"]}};
const CFLANG={en:["English","الإنجليزية"],ar:["العربية","Arabic"]};

let jobText="";
let designOpen=false;
const $=id=>document.getElementById(id);

const TEMPLATE_MAP={centered:"classic",banner:"modern",boxed:"modern",elegant:"classic",compact:"classic"};
function clean(raw){
  const src=raw&&typeof raw==="object"?raw:{};
  const str=v=>typeof v==="string"?v:"";
  const out={lang:src.lang==="en"?"en":"ar"};
  out.cvlang=(src.cvlang==="en"||src.cvlang==="ar")?src.cvlang:out.lang;
  const srcTpl=TEMPLATE_MAP[src.template]||src.template;
  for(const [k,v] of Object.entries(OPTIONS)){const want=k==="template"?srcTpl:src[k];out[k]=Object.keys(v).includes(want)?want:Object.keys(v)[0];}
  [...PERSONAL,...TEXTS].forEach(k=>out[k]=str(src[k]));
  const okImg=v=>typeof v==="string"&&/^data:image\/(jpeg|png|webp)/.test(v);
  out.photo=okImg(src.photo)?src.photo:"";
  out.photoSrc=okImg(src.photoSrc)?src.photoSrc:"";
  out.photoOn=src.photoOn===true||src.photoOn==="1";
  out.photoZoom=Math.min(3,Math.max(1,Number(src.photoZoom)||1));
  out.photoX=Math.min(1,Math.max(0,Number.isFinite(Number(src.photoX))?Number(src.photoX):.5));
  out.photoY=Math.min(1,Math.max(0,Number.isFinite(Number(src.photoY))?Number(src.photoY):.5));
  out.photoShape=src.photoShape==="square"?"square":"circle";
  for(const [list,keys] of Object.entries(LISTS)){
    const rows=Array.isArray(src[list])&&src[list].length?src[list]:[{}];
    out[list]=rows.map(r=>Object.fromEntries(keys.map(k=>[k,str(r&&r[k])])));
  }
  return out;
}
let data,stored={};
try{stored=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){stored={}}
data=clean(stored);
if(typeof stored.jobText==="string")jobText=stored.jobText;
const t=k=>T[data.lang][k]||"";
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({...data,jobText}));return true}catch(e){return false}};

function el(tag,text,cls){
  const n=document.createElement(tag);
  if(text)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function addHint(label,key){
  const h=T[data.lang][key+"_h"];
  if(h)label.append(el("small",h,"cvb-hint"));
}
function field(obj,key,area){
  const label=el("label",t(key));
  const input=el(area?"textarea":"input");
  input.value=obj[key];
  input.dir="auto";
  input.dataset.field=key;
  const ph=T[data.lang][key+"_p"];
  if(ph)input.placeholder=ph;
  const ac={name:"name",email:"email",phone:"tel",city:"address-level2",link:"url"}[key];
  if(ac)input.autocomplete=ac;
  if(key==="email")input.type="email";
  if(key==="phone")input.type="tel";
  input.addEventListener("input",()=>{obj[key]=input.value;save();renderPreview()});
  label.append(input);
  addHint(label,key);
  return label;
}
function group(title){const f=el("fieldset");f.append(el("legend",title));return f}
function button(text,action,cls){const b=el("button",text,cls);b.type="button";b.onclick=action;return b}

function select(key){
  const label=el("label",t(key));
  const s=el("select");
  s.dataset.field=key;
  for(const [value,names] of Object.entries(OPTIONS[key])){
    const o=el("option",names[data.lang==="ar"?0:1]);
    o.value=value;s.append(o);
  }
  s.value=data[key];
  s.onchange=()=>{data[key]=s.value;save();renderPreview()};
  label.append(s);
  return label;
}
function selectCvLang(){
  const label=el("label",t("cvlang"));
  const s=el("select");
  s.dataset.field="cvlang";
  for(const [value,names] of Object.entries(CFLANG)){
    const o=el("option",names[data.lang==="ar"?0:1]);
    o.value=value;s.append(o);
  }
  s.value=data.cvlang;
  s.onchange=()=>{data.cvlang=s.value;save();renderPreview()};
  label.append(s);
  addHint(label,"cvlang");
  return label;
}

/* ---------- keyword comparison ---------- */
const norm=s=>s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي");
const STOP=new Set(norm("the and for with you our are will have has this that from your who all can job work team years experience required requirements ability skills of to in on is as an or be we at by will must should able strong good plus etc their they them other more than into within across per including include related relevant role position candidate applicants applicant company companies need needs needed looking seeking join knowledge understanding excellent great ideal preferred desirable responsibilities responsibility duties day daily help support ensure ensuring provide providing في من على الى عن مع او ان هذا هذه التي الذي لدى لديه خبرة العمل مطلوب وظيفة سنوات القدرة مهارات المهارات عمل فريق عام حول خلال الي ايضا كما بين ذلك تكون يكون وظائف الشركة المؤسسة المجال").split(/\s+/).filter(Boolean));
const words=s=>(norm(s).match(/[\p{L}\p{N}][\p{L}\p{N}+#.]*/gu)||[]).map(w=>w.replace(/\.+$/,"").replace(/^(و?ال)(?=.{3})/,"")).filter(w=>w.length>1&&!STOP.has(w));
const wordSet=s=>new Set(words(s));
function keywords(jd){
  const ws=[...new Set(words(jd))].filter(w=>w.length>2);
  const out=ws.slice(0,60);
  if(out.length<30){
    const raw=(norm(jd).match(/[\p{L}\p{N}][\p{L}\p{N}+#.]*/gu)||[]).map(w=>w.replace(/\.+$/,""));
    const seen=new Set();
    for(let i=0;i<raw.length-1;i++){
      const a=raw[i],b=raw[i+1];
      if(a.length<3||b.length<3||STOP.has(a)||STOP.has(b))continue;
      const p=a+" "+b;
      if(seen.has(p))continue;seen.add(p);
      if(out.length>=60)break;
      out.push(p);
    }
  }
  return out.slice(0,60);
}
function cvHaystack(){
  return [data.name,data.job,data.summary,data.skills,data.certifications,data.courses,data.languages,data.city,data.link,
    ...data.experience.flatMap(r=>[r.role,r.company,r.details]),
    ...data.education.flatMap(r=>[r.degree,r.school]),
    ...data.projects.flatMap(r=>[r.pname,r.prole,r.details])].join(" \n ");
}

function renderCheck(){
  const box=$("check");
  if(!box)return;
  box.replaceChildren();
  const hasExp=data.experience.some(r=>r.role.trim()&&r.company.trim());
  const hasEdu=data.education.some(r=>r.degree.trim()&&r.school.trim());
  const issues=[
    [!data.name.trim(),"noName"],
    [!!data.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()),"noEmail"],
    [!hasExp&&!hasEdu,"noExp"],
    [!data.skills.trim(),"noSkills"]].filter(x=>x[0]);
  const list=el("ul");
  issues.forEach(x=>list.append(el("li",t(x[1]))));
  box.append(issues.length?list:el("p",t("ok")));
  const jd=jobText.trim();
  if(!jd)return;
  if(jd.length<120){box.append(el("p",t("jdshort")));return;}
  const wanted=keywords(jd);
  if(!wanted.length)return;
  const hay=cvHaystack(), set=wordSet(hay), flat=norm(hay);
  const found=wanted.filter(w=>w.indexOf(" ")>-1?flat.indexOf(w)>-1:set.has(w));
  const missing=wanted.filter(w=>found.indexOf(w)<0);
  const p=el("p");
  p.append(el("span",t("found")+" ("+found.length+"/"+wanted.length+"): ","cvb-kw"),document.createTextNode(found.slice(0,40).join("، ")||"—"));
  box.append(p);
  if(missing.length){
    const p2=el("p");
    p2.append(el("span",t("missing")+": ","cvb-kw"),document.createTextNode(missing.slice(0,40).join("، ")));
    box.append(p2);
  }
  box.append(el("p",t("disc"),"cvb-disc"));
}

function bulletList(value){
  const ul=el("ul");
  value.split(/\n+/).map(s=>s.trim()).filter(Boolean).forEach(line=>{
    const li=el("li",line);
    li.dir="auto";
    ul.append(li);
  });
  return ul;
}

function atsExplainer(){
  const d=el("details","","cvb-ats");
  d.append(el("summary",t("ats_what")));
  const ul=el("ul","","cvb-ats-list");
  ["ats_b1","ats_b2","ats_b3","ats_b4"].forEach(k=>{
    const li=el("li",t(k));li.dir="auto";ul.append(li);
  });
  d.append(ul);
  return d;
}

function renderForm(){
  const form=$("form");
  form.replaceChildren();
  const personal=group(t("personal"));
  PERSONAL.forEach(k=>personal.append(field(data,k)));
  form.append(personal);
  const sum=group(t("summary"));
  sum.append(field(data,"summary",true));
  form.append(sum);
  for(const list of Object.keys(LISTS)){
    const box=group(t(list));
    data[list].forEach((row,i)=>{
      const entry=el("div","","entry");
      LISTS[list].forEach(k=>entry.append(field(row,k,k==="details")));
      entry.append(button(t("remove"),()=>{data[list].splice(i,1);data=clean(data);refresh()}));
      box.append(entry);
    });
    box.append(button(t("add"),()=>{data[list].push(Object.fromEntries(LISTS[list].map(k=>[k,""])));refresh()}));
    form.append(box);
  }
  const extra=group(t("skills"));
  ["skills","certifications","courses","languages"].forEach(k=>extra.append(field(data,k,true)));
  form.append(extra);
  const design=el("details","","cvb-design");
  design.open=designOpen;
  design.addEventListener("toggle",()=>{designOpen=design.open});
  design.append(el("summary",t("design")));
  const dbody=el("div","","cvb-design-body");
  Object.keys(OPTIONS).forEach(k=>dbody.append(select(k)));
  dbody.append(selectCvLang());
  dbody.append(photoBlock());
  design.append(dbody);
  form.append(design);
  const ats=group(t("check"));
  ats.append(atsExplainer());
  const label=el("label",t("jd"));
  const jd=el("textarea");
  jd.id="jd";jd.dir="auto";jd.value=jobText;
  jd.oninput=()=>{jobText=jd.value;renderCheck()};
  label.append(jd);
  addHint(label,"jd");
  const result=el("div");result.id="check";
  ats.append(label,result);
  form.append(ats);
}

/* ---------- optional profile photo (k178) ----------
   Off by default. When off, no photo element is rendered, so the CV layout and the PDF
   are byte-for-byte what they were. When on, the chosen photo is cropped square, drawn
   to a canvas at 480px and stored as a data URL, so the printed page carries a plain <img>. */
const PHOTO_OUT=480, PHOTO_MAX=800;
function photoDownscale(img){
  const nw=img.naturalWidth||img.width, nh=img.naturalHeight||img.height;
  const k=Math.min(1,PHOTO_MAX/Math.max(nw,nh));
  const c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(nw*k));c.height=Math.max(1,Math.round(nh*k));
  const x=c.getContext("2d");
  x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);
  x.drawImage(img,0,0,c.width,c.height);
  return c.toDataURL("image/jpeg",.86);
}
function photoStage(){
  const st=$("photoCrop");
  return st||null;
}
function renderCrop(){
  const stage=photoStage();
  if(!stage)return;
  const img=stage.querySelector("img");
  if(!img||!img.naturalWidth)return;
  const S=stage.clientWidth||168;
  const nw=img.naturalWidth, nh=img.naturalHeight;
  const k=Math.max(S/nw,S/nh)*data.photoZoom;
  const W=nw*k, H=nh*k;
  const spanX=Math.max(0,W-S), spanY=Math.max(0,H-S);
  img.style.width=W+"px";img.style.height=H+"px";
  img.style.left=(-(data.photoX*spanX))+"px";
  img.style.top=(-(data.photoY*spanY))+"px";
}
function buildPhoto(){
  if(!data.photoSrc)return;
  const img=new Image();
  const go=()=>{
    const nw=img.naturalWidth, nh=img.naturalHeight;
    if(!nw||!nh)return;
    const S=PHOTO_OUT;
    const k=Math.max(S/nw,S/nh)*data.photoZoom;
    const W=nw*k, H=nh*k;
    const spanX=Math.max(0,W-S), spanY=Math.max(0,H-S);
    const c=document.createElement("canvas");
    c.width=S;c.height=S;
    const x=c.getContext("2d");
    x.fillStyle="#fff";x.fillRect(0,0,S,S);
    x.drawImage(img,-(data.photoX*spanX),-(data.photoY*spanY),W,H);
    data.photo=c.toDataURL("image/jpeg",.84);
    if(!save())alert(t("photo_full"));
    renderPreview();
  };
  img.onload=go;
  img.onerror=()=>alert(t("photo_bad"));
  img.src=data.photoSrc;
}
function loadPhoto(file){
  if(!/^image\//.test(file.type||"")){alert(t("photo_bad"));return;}
  const fr=new FileReader();
  fr.onerror=()=>alert(t("photo_bad"));
  fr.onload=()=>{
    const img=new Image();
    img.onerror=()=>alert(t("photo_bad"));
    img.onload=()=>{
      data.photoSrc=photoDownscale(img);
      data.photoZoom=1;data.photoX=.5;data.photoY=.5;data.photoOn=true;
      buildPhoto();save();refresh();
    };
    img.src=String(fr.result);
  };
  fr.readAsDataURL(file);
}
function photoBlock(){
  const box=el("div","","cvb-photo");
  const top=el("div","","cvb-photo-top");
  top.append(el("strong",t("photo")));
  const sw=el("label","","cvb-switch");
  const cb=el("input");cb.type="checkbox";cb.id="photoOn";cb.checked=!!(data.photoOn&&data.photoSrc);
  cb.onchange=()=>{
    data.photoOn=cb.checked;save();renderPreview();
    const wrap=$("photoCropWrap");if(wrap)wrap.hidden=!cb.checked;
  };
  sw.append(cb,el("span",t("photo_on")));
  top.append(sw);
  box.append(top);
  const fileInput=()=>{
    const f=el("input");f.type="file";f.accept="image/*";f.style.display="none";
    f.dataset.noImgflow="1";f.dataset.noPick="1";
    f.onchange=()=>{const file=f.files&&f.files[0];if(file)loadPhoto(file);};
    return f;
  };
  if(!data.photoSrc){
    const acts=el("div","","cvb-photo-acts");
    const f=fileInput();
    acts.append(button(t("photo_add"),()=>f.click()),f);
    box.append(acts);
    box.append(el("small",t("photo_local"),"cvb-hint"));
    box.append(el("small",t("photo_h"),"cvb-hint"));
    return box;
  }
  const wrap=el("div","","cvb-crop-wrap");wrap.id="photoCropWrap";wrap.hidden=!data.photoOn;
  const stage=el("div","","cvb-crop"+(data.photoShape==="square"?" cvb-crop-sq":""));
  stage.id="photoCrop";
  const im=el("img");im.src=data.photoSrc;im.alt="";
  im.onload=()=>renderCrop();
  stage.append(im);
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const pts=new Map();
  let start=null;
  stage.addEventListener("pointerdown",e=>{
    try{stage.setPointerCapture(e.pointerId)}catch(err){}
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size===1)start={x:data.photoX,y:data.photoY,px:e.clientX,py:e.clientY,d:0,z:data.photoZoom};
    if(pts.size===2){const a=[...pts.values()];start={d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1,z:data.photoZoom,x:data.photoX,y:data.photoY,px:0,py:0};}
    e.preventDefault();
  });
  stage.addEventListener("pointermove",e=>{
    if(!pts.has(e.pointerId))return;
    pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pts.size>=2&&start&&start.d){
      const a=[...pts.values()];
      const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);
      data.photoZoom=clamp(start.z*(d/start.d),1,3);
      const z=$("photoZoom");if(z)z.value=String(data.photoZoom);
      renderCrop();return;
    }
    if(!start||start.px===undefined)return;
    const S=stage.clientWidth||168;
    const nw=im.naturalWidth, nh=im.naturalHeight;
    if(!nw)return;
    const k=Math.max(S/nw,S/nh)*data.photoZoom;
    const spanX=Math.max(1,nw*k-S), spanY=Math.max(1,nh*k-S);
    data.photoX=clamp(start.x-(e.clientX-start.px)/spanX,0,1);
    data.photoY=clamp(start.y-(e.clientY-start.py)/spanY,0,1);
    renderCrop();
  });
  const up=e=>{
    pts.delete(e.pointerId);
    if(!pts.size){start=null;buildPhoto();return;}
    const rest=[...pts.values()][0];
    if(rest)start={x:data.photoX,y:data.photoY,px:rest.x,py:rest.y,d:0,z:data.photoZoom};
  };
  stage.addEventListener("pointerup",up);
  stage.addEventListener("pointercancel",up);
  const ctl=el("div","","cvb-crop-ctl");
  const zl=el("label",t("photo_zoom"));
  const z=el("input");z.type="range";z.min="1";z.max="3";z.step="0.01";z.id="photoZoom";z.value=String(data.photoZoom);
  z.oninput=()=>{data.photoZoom=Number(z.value)||1;renderCrop();};
  z.onchange=()=>buildPhoto();
  zl.append(z);ctl.append(zl);
  const sl=el("label",t("photo_shape"));
  const sel=el("select");sel.id="photoShape";
  [["circle",t("photo_circle")],["square",t("photo_square")]].forEach(([v,n])=>{const o=el("option",n);o.value=v;sel.append(o);});
  sel.value=data.photoShape;
  sel.onchange=()=>{data.photoShape=sel.value;stage.classList.toggle("cvb-crop-sq",sel.value==="square");save();renderPreview();};
  sl.append(sel);ctl.append(sl);
  wrap.append(stage,ctl);
  box.append(wrap);
  const acts=el("div","","cvb-photo-acts");
  const f=fileInput();
  acts.append(button(t("photo_change"),()=>f.click()),
    button(t("photo_remove"),()=>{
      data.photo="";data.photoSrc="";data.photoOn=false;data.photoZoom=1;data.photoX=.5;data.photoY=.5;
      save();renderPreview();refresh();
    },"cvb-danger"),f);
  box.append(acts);
  box.append(el("small",t("photo_drag"),"cvb-hint"));
  box.append(el("small",t("photo_local"),"cvb-hint"));
  box.append(el("small",t("photo_h"),"cvb-hint"));
  return box;
}

function renderPreview(){
  const p=$("preview");
  p.replaceChildren();
  p.dataset.template=data.template;
  p.dataset.font=data.font;
  p.dataset.size=data.size;
  p.style.setProperty("--cv",data.color);
  p.lang=data.cvlang;
  p.dir=data.cvlang==="ar"?"rtl":"ltr";
  const SS=S[data.cvlang]||S.en;
  const put=(parent,tag,text,cls)=>{
    const v=(text||"").trim();
    if(!v)return null;
    const n=el(tag,v,cls);n.dir="auto";parent.append(n);return n;
  };
  const header=el("header","","cv-header");
  const htext=el("div","","cv-headtext");
  put(htext,"h1",data.name);
  put(htext,"p",data.job,"cv-job");
  const contact=[data.email,data.phone,data.city,data.link].map(v=>v.trim()).filter(Boolean);
  if(contact.length){
    const c=el("div","","cv-contact");
    contact.forEach(v=>{const s=el("span",v);s.dir="auto";c.append(s);});
    htext.append(c);
  }
  if(data.photoOn&&data.photo){
    header.classList.add("has-photo");
    const box=el("div","","cv-photo"+(data.photoShape==="square"?" cv-photo-sq":""));
    const im=el("img");im.src=data.photo;im.alt="";
    box.append(im);
    header.append(box);
  }
  if(htext.children.length)header.append(htext);
  if(header.children.length)p.append(header);
  const section=(key,nodes)=>{
    if(!nodes||!nodes.length)return;
    p.append(el("h3",SS[key]));
    nodes.forEach(n=>p.append(n));
  };
  if(data.summary.trim()){
    const para=el("p",data.summary.trim());para.dir="auto";
    section("summary",[para]);
  }
  for(const list of Object.keys(SECTIONS)){
    const cfg=SECTIONS[list];
    const rows=data[list].filter(r=>Object.values(r).some(v=>(v||"").trim()));
    if(!rows.length)continue;
    const nodes=rows.map(r=>{
      const item=el("div","","cv-item");
      const head=el("div","","cv-item-head");
      const strong=el("strong",(r[cfg.head]||"").trim());strong.dir="auto";head.append(strong);
      const per=(r[cfg.period]||"").trim();
      if(per){const sp=el("span",per,"cv-period");sp.dir="auto";head.append(sp);}
      item.append(head);
      const org=cfg.org?(r[cfg.org]||"").trim():"";
      if(org){const o=el("p",org,"cv-org");o.dir="auto";item.append(o);}
      const body=cfg.body?(r[cfg.body]||"").trim():"";
      if(body)item.append(bulletList(body));
      return item;
    });
    section(list,nodes);
  }
  const inline=(key)=>{
    const v=(data[key]||"").trim();
    if(!v)return;
    const line=el("p","","cv-inline");
    v.split(/[\n,،;؛]+/).map(x=>x.trim()).filter(Boolean).forEach((x,i)=>{
      if(i)line.append(el("span","·","cv-dot"));
      const s=el("span",x);s.dir="auto";line.append(s);
    });
    p.append(el("h3",SS[key]));
    p.append(line);
  };
  const lines=(key)=>{
    const v=(data[key]||"").trim();
    if(!v)return;
    const ul=el("ul");
    v.split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{const li=el("li",x);li.dir="auto";ul.append(li);});
    p.append(el("h3",SS[key]));
    p.append(ul);
  };
  inline("skills");
  lines("certifications");
  lines("courses");
  inline("languages");
  renderCheck();
}

function refresh(){
  wrap.dir=data.lang==="ar"?"rtl":"ltr";
  $("lang").textContent=t("other");
  $("print").textContent=t("pdf");
  $("save").textContent=t("save");
  $("load").textContent=t("load");
  $("clear").textContent=t("clear");
  $("note").textContent=t("note");
  const pt=$("prevtoggle");
  if(pt)pt.textContent=wrap.classList.contains("cvb-hideprev")?t("showcv"):t("hidecv");
  save();
  renderForm();
  renderPreview();
}

$("form").onsubmit=e=>e.preventDefault();
$("lang").onclick=()=>{data.lang=data.lang==="ar"?"en":"ar";refresh()};
$("print").onclick=()=>window.print();
$("prevtoggle").onclick=()=>{
  wrap.classList.toggle("cvb-hideprev");
  $("prevtoggle").textContent=wrap.classList.contains("cvb-hideprev")?t("showcv"):t("hidecv");
};
$("clear").onclick=()=>{if(confirm(t("confirm"))){data=clean({lang:data.lang,cvlang:data.cvlang});jobText="";refresh()}};
$("save").onclick=()=>{
  const payload={version:1,...data,jobText};
  const a=el("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
  a.download="cv-data.json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$("load").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    if(!parsed||typeof parsed.name!=="string")throw new Error("shape");
    data=clean(parsed);
    jobText=typeof parsed.jobText==="string"?parsed.jobText:"";
    refresh();
  }catch{alert(t("bad"))}
  e.target.value="";
};
refresh();
  };

  /* ---------- site glue ---------- */
  const wrap=el.querySelector(".cvb");
  bootTool();
  const pageDir=()=>PAGE_LANG==="ar"?"rtl":"ltr";
  const syncDir=()=>{
    wrap.dir=storedLang()==="ar"?"rtl":"ltr";
  };
  syncDir();
  const langBtn=document.getElementById("lang");
  if(langBtn)langBtn.addEventListener("click",()=>setTimeout(syncDir,0));
  const fileIn=document.getElementById("file");
  if(fileIn)fileIn.addEventListener("change",()=>setTimeout(syncDir,120));
  const clearBtn=document.getElementById("clear");
  if(clearBtn)clearBtn.addEventListener("click",()=>setTimeout(syncDir,60));
};
})();
