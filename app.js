/* piclabs tools - shared logic. Edit SITE and CATS to customise. */
const SITE={name:"piclabs tools",short:"piclabs"};
const CATS=[
{id:"PDF",slug:"pdf",label:"PDF",color:"#e5484d",blurb:"Merge, split, compress, sign and redact PDFs.",blurbAr:"ادمج واقسم واضغط ووقّع واحجب ملفات PDF."},
{id:"Office",slug:"office",label:"Office",color:"#1a4fa0",blurb:"Word, Excel and PowerPoint conversions, in and out of PDF.",blurbAr:"تحويلات وورد وإكسل وبوربوينت، من وإلى PDF."},
{id:"Images",slug:"images",label:"Images",color:"#2b4eff",blurb:"Compress, convert, resize, crop and edit photos.",blurbAr:"اضغط وحوّل وغيّر مقاس واقتطع وعدّل الصور."},
{id:"Media",slug:"media",label:"Audio & Video",color:"#8e4ec6",blurb:"Trim, convert and capture audio and video.",blurbAr:"اقتطع وحوّل وسجّل الصوت والفيديو."},
{id:"Data",slug:"data",label:"Data",color:"#12a594",blurb:"Clean, convert and explore CSV and JSON.",blurbAr:"نظّف وحوّل واستكشف CSV وJSON."},
{id:"Design",slug:"design",label:"Design",color:"#ff3d81",blurb:"Colors, gradients, CSS generators and SVG.",blurbAr:"ألوان وتدرجات ومولّدات CSS وSVG."},
{id:"Files",slug:"files",label:"Files",color:"#f76b15",blurb:"ZIP, rename, hash and inspect files.",blurbAr:"اضغط وسمّي واعمل هاش وافحص الملفات."},
{id:"Security",slug:"security",label:"Security",color:"#30a46c",blurb:"Passwords, encryption and privacy helpers.",blurbAr:"كلمات مرور وتشفير وأدوات خصوصية."},
{id:"Privacy",slug:"privacy",label:"Privacy",color:"#0b7285",blurb:"Lock files with passwords, strip hidden metadata and blur faces.",blurbAr:"اقفل الملفات بكلمات سر وشيل البيانات المخفية واطمس الوجوه."},{id:"Text",slug:"text",label:"Text",color:"#0091ff",blurb:"Count, convert, compare and clean text.",blurbAr:"عدّ وحوّل وقارن ونظّف النص."},
{id:"Prompts",slug:"prompts",label:"AI Prompts",color:"#7c3aed",blurb:"Copy-ready prompts for AI: writing, images, design, video, code and more.",blurbAr:"برومبتات جاهزة للذكاء الاصطناعي: كتابة وصور وتصميم وفيديو وبرمجة وأكتر."},
{id:"Business",slug:"business",label:"Business",color:"#ab6400",blurb:"Invoices, quotes and money calculators.",blurbAr:"فواتير وعروض أسعار وحاسبات فلوس."},
{id:"Social",slug:"social",label:"Social",color:"#d6409f",blurb:"Sizes, captions and tools for creators.",blurbAr:"مقاسات وتعليقات وأدوات لصنّاع المحتوى."},
{id:"Utilities",slug:"utilities",label:"Utilities",color:"#5c6b7a",blurb:"Converters, calculators and everyday helpers.",blurbAr:"محوّلات وحاسبات وأدوات يومية."},
{id:"Conversion",slug:"conversion",label:"Conversion",color:"#0f9488",blurb:"Length, weight, temperature and every other unit, with the formula shown.",blurbAr:"طول ووزن وحرارة وأي وحدة تانية، مع المعادلة ظاهرة."},
{id:"Developer",slug:"developer",label:"Developer",color:"#3e63dd",blurb:"Regex, JWT, hashes, formatters and encoders.",blurbAr:"Regex وJWT وهاشات ومنسّقات ومرمّزات."}];
/* one-word category names for titles: "Images tools" reads as a typo, "Image tools" does not */
const CATONE={PDF:"PDF",Office:"Office",Images:"Image",Media:"Audio and video",Data:"Data",Design:"Design",Files:"File",Security:"Security",Privacy:"Privacy",Text:"Text",Business:"Business",Social:"Social",Utilities:"Utility",Conversion:"Conversion",Developer:"Developer",Prompts:"AI prompt"};
const BLURB_AR={PDF:"دمج وتقسيم وضغط وتوقيع وحجب ملفات PDF.",Office:"تحويلات Word وExcel وPowerPoint، من وإلى PDF.",Images:"ضغط وتحويل وتغيير مقاس واقتصاص وتعديل الصور.",Media:"اقتصاص وتحويل وتسجيل الصوت والفيديو.",Data:"تنظيف وتحويل واستكشاف CSV وJSON.",Design:"ألوان وتدرجات ومولّدات CSS وSVG.",Files:"ضغط وإعادة تسمية وحساب هاش وفحص الملفات.",Security:"كلمات مرور وتشفير وأدوات خصوصية.",Privacy:"قفل الملفات بكلمات سر وإزالة البيانات المخفية وتمويه الوجوه.",Text:"عدّ وتحويل ومقارنة وتنظيف النصوص.",Business:"فواتير وعروض أسعار وحسابات مالية.",Social:"مقاسات وتعليقات وأدوات لصنّاع المحتوى.",Utilities:"محوّلات وحاسبات وأدوات يومية.",Conversion:"طول ووزن وحرارة وأي وحدة أخرى، مع إظهار المعادلة.",Developer:"Regex وJWT وهاشات ومنسّقات ومرمّزات."};
CATS.forEach(c=>{if(BLURB_AR[c.id])c.blurbAr=BLURB_AR[c.id]});
window.PLTL=(en,ar)=>{try{return(document.documentElement.lang==="ar")?ar:en}catch(e){return en}};
window.PLTR=t=>{try{const ar=(window._AR&&_AR())||document.documentElement.lang==="ar"||localStorage.getItem("pl_lang")==="ar";return(ar&&window.PL_AR&&window.PL_AR[t])||t}catch(e){return t}};
/* category colour used as a tile fill: the brand hue, darkened only where white text would miss AA */
const TILE={PDF:"#df2026",Office:"#1a4fa0",Images:"#2b4eff",Media:"#8e4ec6",Data:"#0e8073",Design:"#e0004f",Files:"#c14d07",Security:"#268055",Privacy:"#0a6474",Text:"#0074cc",Business:"#a66100",Social:"#cc2c91",Utilities:"#5c6b7a",Conversion:"#0f7d74",Developer:"#3e63dd",Prompts:"#6d28d9"};
const POPULAR=["pdf-merge","draw","cv-builder","pdf-compress","pdf-to-docx","image-to-text","image-compress","image-convert","word-counter","image-crop","image-resize","qr-generator","pdf-split","json-formatter","password-generator","hijri-date-converter","unit-converter","arabic-text-cleaner","egyptian-id-reader","prayer-times","zakat-calculator"];
const $=(s,r=document)=>r.querySelector(s),T=window.TOOLS,bySlug=Object.fromEntries(T.map(t=>[t.s,t]));
const catOf=id=>CATS.find(c=>c.id===id),q=k=>new URLSearchParams(location.search).get(k);
/* ---- Arabic names, category labels and the per-tool privacy badge ---- */
const tn=t=>PLTR(t.n),td=t=>PLTR(t.d||"");
const CATAR={PDF:"PDF",Office:"المستندات المكتبية",Images:"الصور",Media:"الصوت والفيديو",Data:"البيانات",Design:"التصميم",Files:"الملفات",Security:"الأمان",Privacy:"الخصوصية",Text:"النصوص",Business:"الأعمال",Social:"وسائل التواصل",Utilities:"الأدوات المساعدة",Conversion:"تحويل الوحدات",Developer:"المطورون",Prompts:"برومبتات الذكاء الاصطناعي"};
const inCat=(t,id)=>t.c===id||(Array.isArray(t.x)&&t.x.indexOf(id)>-1);
const promptTool=T.find(t=>t.c==="Prompts");
const promptCount=()=>{const m=promptTool&&/(\d+)\s+ready-to-use prompts/.exec(promptTool.d||"");return m?+m[1]:T.filter(t=>t.c==="Prompts").length};
const catCount=c=>c.id==="Prompts"?promptCount():T.filter(t=>t.c===c.id).length;
const catHref=c=>((document.documentElement.lang==="ar"?"/ar":"")+"/tools/category/"+c.slug+"/");
const langRoot=()=>document.documentElement.lang==="ar"?"/ar":"";
const usedHref=()=>{try{if(document.body&&document.body.dataset&&document.body.dataset.page==="home")return "#used"}catch(e){}return langRoot()+"/#used"};
const privacyHref=()=>langRoot()+"/privacy/";
const catName=c=>PLTL(c.label,CATAR[c.id]||(window.PL_AR&&PL_AR[c.label])||c.label);
const PB={local:["On your device","محلي","The file is processed in your browser and is not uploaded.","يعمل بالكامل على جهازك، ولا يتم رفع الملف."],
 text:["Text only","نص فقط","Only the extracted text is sent for AI correction, never the file.","يرسل النص فقط للمعالجة، وليس الملف."],
 net:["Needs internet","يحتاج اتصالًا","This tool sends data over the internet to work.","تحتاج الأداة إلى اتصال بالإنترنت لتعمل."]};
const pbadge=(t,extra)=>{const k=t&&t.p;if(!k||!PB[k])return"";const b=PB[k];
 return `<span class="pb pb-${k}${extra?" "+extra:""}" title="${esc(PLTL(b[2],b[3]))}"><span class="pb-d" aria-hidden="true"></span>${esc(PLTL(b[0],b[1]))}</span>`};
/* Arabic counted nouns: 1 one, 2 two, 3-10 few, 11-99 many, 100+ single */
const CNT=(n,one,two,few,many,single,en)=>(document.documentElement.lang==="ar"&&window.ARPL)?window.ARPL(n,one,two,few,many,single):`${n} ${en}`;
const SEO=document.body.dataset.seo==="1",metaSlug=()=>((document.querySelector('meta[name="pl-tool"]')||{}).content||"");
/* the clean URL only for tools that really have a prerendered page; everything else keeps
   the query form, so no link on the site can land on a page that is not there yet */
const SEOSLUGS=(window.PL_SEO_SLUGS||[]),
 href=t=>{const s=encodeURIComponent(t.s);
  if(SEO&&SEOSLUGS.indexOf(t.s)>=0)return (document.documentElement.lang==="ar"?"/ar/tools/":"/tools/")+s+"/";
  return `/tool?t=${s}`},esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---- large tool cards (cover + category + featured + icon + name + description) ---- */
const ICONS={
Privacy:'<path d="M12 3l7 3v6c0 4.6-3 7.6-7 9-4-1.4-7-4.4-7-9V6z"/><rect x="9.6" y="10.4" width="4.8" height="4.2" rx=".8"/><path d="M10.7 10.4V9.2a1.3 1.3 0 0 1 2.6 0v1.2"/>',
PDF:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 14h5M10 17h4"/>',Office:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4.5h4"/><rect x="9" y="11.5" width="6" height="5.5" rx=".8"/><path d="M12 11.5v5.5M9 14.2h6"/>',
Images:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.4"/><path d="M4 17l5-4 4 3 3-3 4 4"/>',
Media:'<circle cx="12" cy="12" r="8.5"/><path d="M10 8.5l6 3.5-6 3.5z"/>',
Data:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/>',
Design:'<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9.5" r="1.2"/><circle cx="15" cy="9.5" r="1.2"/><circle cx="9.5" cy="15" r="1.2"/>',
Files:'<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
Security:'<path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/>',
Text:'<path d="M5 6h14M5 11h14M5 16h9"/>',
Business:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/><path d="M3 12h18"/>',
Social:'<path d="M12 20s-7-4.4-7-9a4 4 0 017-2.6A4 4 0 0119 11c0 4.6-7 9-7 9z"/>',
Utilities:'<path d="M14 3l3 3-3 3"/><path d="M17 6H9a4 4 0 000 8h1"/><path d="M10 21l-3-3 3-3"/><path d="M7 18h8a4 4 0 000-8h-1"/>',
Developer:'<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>'};
const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]||ICONS.Utilities}</svg>`;
/* ---- one line-art icon per kind of work; the cover shows it big ---- */
const G={
merge:'<rect x="3" y="4" width="11" height="16" rx="1.5"/><rect x="10" y="4" width="11" height="16" rx="1.5"/><path d="M12 9.5v5"/>',
split:'<rect x="3" y="4" width="7.5" height="16" rx="1.5"/><rect x="13.5" y="4" width="7.5" height="16" rx="1.5"/><path d="M12 3v18" stroke-dasharray="2 2.4"/>',
compress:'<path d="M12 3v5.5M12 21v-5.5"/><path d="M9 6.5L12 3.5l3 3M9 17.5l3 3 3-3"/><rect x="3" y="9.5" width="18" height="5" rx="1"/>',
rotate:'<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M20.5 3.5v5h-5"/>',
crop:'<path d="M6.5 2.5v13a2 2 0 0 0 2 2h13"/><path d="M2.5 6.5h13a2 2 0 0 1 2 2v13"/>',
watermark:'<rect x="4" y="3" width="11" height="18" rx="1.5"/><path d="M7 8h5M7 12h5"/><path d="M13.5 17.5l6-6 2.5 2.5-6 6-2.5.5z"/>',
sign:'<path d="M2.5 16c3-8 5 3 8-3s3 4.5 9.5-2"/><path d="M2.5 20.5h19"/>',
compare:'<rect x="2.5" y="4" width="7" height="16" rx="1.5"/><rect x="14.5" y="4" width="7" height="16" rx="1.5"/><path d="M10.5 9.5l3 2M13.5 9.5l-3 2M10.5 14.5h3"/>',
calendar:'<rect x="3" y="5.5" width="18" height="15.5" rx="2"/><path d="M3 10.5h18M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r="1.1"/><circle cx="12" cy="14.5" r="1.1"/><circle cx="15.5" cy="14.5" r="1.1"/>',
margins:'<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="8" y="8" width="8" height="8" rx="1" stroke-dasharray="2 2"/><path d="M12 5.5V7M12 17v1.5M5.5 12H7M17 12h1.5"/>',
pagenum:'<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4.5h4"/><text x="12" y="17.5" text-anchor="middle" font-size="6.4" font-weight="700" fill="#fff" stroke="none" font-family="Figtree,sans-serif">123</text>',
stamp:'<path d="M5 3h9l4 4v13H5z"/><path d="M14 3v4.5h4"/><path d="M11.5 11c1.7 2.2 2.6 3.4 2.6 4.5a2.6 2.6 0 0 1-5.2 0c0-1.1.9-2.3 2.6-4.5z"/>',
bates:'<path d="M4 3h9l4 4v14H4z"/><path d="M13 3v4.5h4"/><text x="10.5" y="16.5" text-anchor="middle" font-size="3.4" font-weight="700" fill="#fff" stroke="none" font-family="Figtree,sans-serif">ACME-000001</text>',
trash:'<path d="M4.5 7h15M9 7V4.8h6V7M7.5 7l1 13.2h7l1-13.2"/><path d="M10.5 10.5v6M13.5 10.5v6"/>',
duplicate:'<rect x="3" y="3" width="11.5" height="15" rx="1.5"/><rect x="9.5" y="6.5" width="11.5" height="15" rx="1.5"/>',
extract:'<rect x="2.5" y="4" width="8" height="16" rx="1.5"/><rect x="13.5" y="4" width="8" height="16" rx="1.5"/><path d="M5.5 9h2M5.5 12h2M5.5 15h2"/><path d="M15.5 9l4 4M19.5 9l-4 4"/>',
swapimg:'<rect x="2.5" y="7" width="8.5" height="10" rx="1.5"/><path d="M4.5 15l2.4-2 2 1.6 1.2-1.2"/><rect x="13.5" y="4" width="8" height="15" rx="1.5"/><path d="M11 12h2" stroke-dasharray="1.5 1.5"/>',
form:'<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="7" width="3" height="3" rx=".6"/><rect x="7" y="12" width="3" height="3" rx=".6"/><path d="M12 8.5h5M12 13.5h5M7 17.5h10"/>',
sliders:'<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="17" r="2"/>',
pencil:'<path d="M4 20l1-4 10-10 3 3-10 10z"/><path d="M14 6l4 4"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
frame:'<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="6.5" y="6.5" width="11" height="11" rx="1"/>',
rounded:'<rect x="3" y="4" width="18" height="16" rx="6"/>',
dashed:'<rect x="3" y="4" width="18" height="16" rx="2" stroke-dasharray="3 2.4"/><path d="M8 12h8"/>',
layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
monitor:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>',
keyboard:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M6 13.5h12"/>',
link:'<path d="M10 13a4 4 0 0 0 5.7 0l2.6-2.6a4 4 0 1 0-5.7-5.7L11.5 6"/><path d="M14 11a4 4 0 0 0-5.7 0l-2.6 2.6a4 4 0 1 0 5.7 5.7L12.5 18"/>',
tag:'<path d="M3 11V4h7l10 10-7 7z"/><circle cx="7.5" cy="7.5" r="1.4"/>',
branch:'<circle cx="7" cy="5" r="2.2"/><circle cx="7" cy="19" r="2.2"/><circle cx="17" cy="9" r="2.2"/><path d="M7 7.2v9.6M17 11.2c0 3-3 3.6-6 4"/>',
database:'<ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6"/><path d="M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"/>',
rotatepage:'<rect x="6" y="6" width="12" height="14" rx="1.5"/><path d="M20 10a6.5 6.5 0 0 0-3.4-4.6"/><path d="M20.5 4.5v5h-5"/>',
redact:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 12.5h6"/><rect x="6" y="15.5" width="12" height="3.2" rx=".6" fill="#fff" stroke="none"/>',
lock:'<rect x="4" y="10" width="16" height="10.5" rx="2"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/><path d="M12 14.5v2"/>',
convert:'<path d="M3.5 8.5h14l-3.5-3.5"/><path d="M20.5 15.5h-14l3.5 3.5"/>',
resize:'<rect x="3" y="3" width="10" height="10" rx="1.5"/><rect x="11" y="11" width="10" height="10" rx="1.5"/><path d="M13 8l3-3M8 16l3-3" stroke-dasharray="2 2"/>',
image:'<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="M4 17.5l5-4 4 3 3-3 4 4"/>',
qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v2M14 20h6"/>',
barcode:'<path d="M4 5v14M7 5v14M10 5v10M13 5v14M16 5v10M19 5v14"/>',
json:'<path d="M9.5 3.5c-2.5 0-3.5 1-3.5 3.5v1.5c0 1.5-1 2.5-2 3 1 .5 2 1.5 2 3V17c0 2.5 1 3.5 3.5 3.5"/><path d="M14.5 3.5c2.5 0 3.5 1 3.5 3.5v1.5c0 1.5 1 2.5 2 3-1 .5-2 1.5-2 3V17c0 2.5-1 3.5-3.5 3.5"/>',
csv:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10M15 10v10"/>',
code:'<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
hash:'<path d="M9.5 3l-2 18M16.5 3l-2 18M3.5 9h17M3 15h17"/>',
regex:'<path d="M12 3.5v8M8.3 5.6l7.4 4.2M15.7 5.6l-7.4 4.2"/><circle cx="6.5" cy="18.5" r="1.6"/><path d="M13 18.5h8"/>',
audio:'<path d="M3 12h1.8M7.5 7.5v9M11.5 4.5v15M15.5 8.5v7M19.5 11h1.5"/>',
video:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9.5h18M3 14.5h18M8.5 5v14M15.5 5v14"/>',
zip:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v5M10 8h4M10 11h4M10 14h4M12 17v3"/>',
color:'<circle cx="12" cy="12" r="8.5"/><circle cx="9" cy="9.5" r="1.3"/><circle cx="15" cy="9.5" r="1.3"/><circle cx="9.5" cy="15" r="1.3"/><circle cx="14.5" cy="14.5" r="1.3"/>',
calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 12h1.5M13 12h1.5M8.5 16h1.5M13 16h1.5M17 12v4"/>',
clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5V12l3.5 2.2"/>',
text:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
invoice:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
ocr:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 8h10M7 11.5h6"/><circle cx="15.5" cy="15.5" r="2.6"/><path d="M17.6 17.6l2.2 2.2"/>',
folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
pages:'<rect x="4" y="3" width="11" height="15" rx="1.5"/><path d="M8 21h9a2 2 0 0 0 2-2V7"/>',
shield:'<path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z"/><path d="M9.5 12l1.8 1.8 3.4-3.6"/>'};
const ICON_RULES=[
 [/\bocr\b|scanned document|recogni[sz]e text/,"ocr"],
 [/compare|\bdiff\b|overlay|blink/,"compare"],
 [/merge|combine|join|interleav|booklet|n-up|impose/,"merge"],
 [/split|separate|extract|delete.?pages|reorder|organi[sz]|duplicate|reverse/,"split"],
 [/compress|optim|shrink|minif|reduce/,"compress"],
 [/rotate|flip|orient/,"rotate"],
 [/crop|trim|margin|book|bind/,"crop"],
 [/watermark|stamp|bates|header|footer|page.?number|numbering/,"watermark"],
 [/sign|signature|initials/,"sign"],
 [/redact|black.?out|mask/,"redact"],
 [/password|protect|restrict|lock|unlock|encrypt|decrypt|permission/,"lock"],
 [/qr/,"qr"],
 [/barcode|ean|upc|isbn|code.?128/,"barcode"],
 [/json|yaml|xml|toml|ini\b|jsonpath/,"json"],
 [/csv|tsv|spreadsheet|excel|xlsx|table/,"csv"],
 [/regex|regexp|pattern/,"regex"],
 [/hash|md5|sha\d|checksum|hmac|base64|base32|encode|decode|url.?encode|jwt|uuid|token|escape|unicode/,"hash"],
 [/audio|mp3|wav|sound|tone|voice|tempo|pitch|noise|metronome|binaural|dtmf|spectrogram|waveform|silence|bpm/,"audio"],
 [/video|mp4|webm|film|gif|webcam|screen.?record|subtitle|thumbnail|frame/,"video"],
 [/zip|archiv|rar|7z|tar\b|unzip/,"zip"],
 [/color|colour|gradient|palette|contrast|hue|tint|shade/,"color"],
 [/calculat|unit|percent|interest|tax|tip|loan|mortgage|bmi|currency|convert.?unit|math|equation/,"calc"],
 [/timer|clock|countdown|stopwatch|pomodoro|\bdate\b|time.?zone|\bduration\b|\bage\b/,"clock"],
 [/invoice|quote|receipt|bill|purchase.?order|expense|packing.?slip|credit.?note/,"invoice"],
 [/resize|scale|dimension|dpi|canvas/,"resize"],
 [/convert|transform|to.?pdf|to.?png|to.?jpg|to.?webp|to.?html|to.?text|format/,"convert"],
 [/image|photo|picture|png|jpe?g|webp|bmp|svg|ico|avif|heic|favicon|meme|collage/,"image"],
 [/code|javascript|typescript|html|css|sql|sql.?format|minif.?js|beautif|prettif|xml.?format/,"code"],
 [/text|word|case|count|slug|font|markdown|summar|censor|readab|wrap|line.?break/,"text"],
 [/file|rename|folder|extension|duplicate.?file|mime|metadata/,"folder"],
 [/pdf/,"pages"]];
const OVERRIDES={
"docx-to-pdf":"pages","pdf-to-docx":"text","pptx-to-pdf":"monitor","pdf-to-pptx":"layers","xlsx-to-pdf":"csv","pptx-to-docx":"form",
"pdf-add-date":"calendar","pdf-margins":"margins","pdf-page-numbers":"pagenum","pdf-watermark":"stamp","pdf-bates":"bates",
"pdf-delete-pages":"trash","pdf-duplicate":"duplicate","pdf-extract-odd-even":"extract","pdf-compare":"compare","pdf-rotate":"rotatepage",
"pdf-to-images":"swapimg","pdf-to-png":"swapimg","pdf-to-jpg":"swapimg","pdf-to-webp":"swapimg","images-to-pdf":"swapimg",
"pdf-flatten":"form","pdf-sign":"sign","pdf-redact":"redact","pdf-protect":"lock","pdf-unlock":"lock","pdf-restrict":"lock","pdf-change-password":"lock",
"pdf-merge":"merge","pdf-split":"split","pdf-compress":"compress","pdf-crop":"crop","pdf-extract":"split","pdf-reorder":"split","pdf-reverse":"split",
"pdf-organizer":"split","pdf-n-up":"merge","pdf-booklet":"merge","pdf-interleave":"merge","pdf-header-footer":"watermark","pdf-inspector":"folder",
"pdf-page-counter":"pagenum","pdf-page-dimensions":"margins","pdf-resize":"resize","pdf-version":"tag","pdf-structure":"layers","pdf-fonts":"text",
"pdf-attachments":"folder","pdf-images":"image","pdf-to-text":"text","pdf-word-counter":"text","pdf-to-html":"code","pdf-screenshot":"image",
"pdf-presentation":"video","pdf-viewer":"monitor","pdf-studio":"watermark","pdf-annotate":"sign","pdf-editor":"sign",
"image-compress":"compress","image-convert":"convert","image-resize":"resize","image-crop":"crop","image-rotate":"rotate","image-flip":"rotate",
"image-collage":"duplicate","image-to-pdf":"swapimg","images-to-pdf":"swapimg","remove-background":"extract","image-watermark":"stamp",
"image-metadata":"folder","image-base64":"hash","image-to-text":"ocr","image-color-picker":"color","favicon-generator":"image","meme-generator":"image"};
const BYNAME={
"pdf metadata":"folder","pdf structure inspector":"layers","pdf version checker":"tag","pdf viewer":"monitor","remove pages by range":"trash","pdf size analyzer":"calc","extract pdf images":"image","pdf screenshot":"image","posterize image":"color","browser mockup":"monitor","laptop mockup":"monitor","vignette":"sliders","green screen remover":"extract","remove white background":"extract",
"add text to image":"text","app icon generator":"rounded","blur image":"sliders","contact sheet":"grid","edge detection":"pencil","emboss effect":"layers","favicon generator":"image","meme generator":"text","photo to pencil sketch":"pencil","pixelate":"grid","placeholder image generator":"dashed","rounded corners":"rounded","sharpen image":"sliders","add border & frame":"frame","gif maker":"video","gif to png":"swapimg","image filters":"sliders","phone mockup":"monitor","screenshot studio":"monitor","webcam photo":"image","windows window frame":"frame","macos window frame":"frame","duotone effect":"color","film grain":"sliders","gamma correction":"sliders","halftone generator":"grid","image effects":"sliders","noise texture generator":"sliders","sepia filter":"color","solarize":"color","batch rotate":"rotate","hue shift":"color","image flipper":"rotate","image rotator":"rotate","image viewer":"image","rotate, flip & crop (batch)":"rotate","color blindness check (image)":"color","color blindness simulator":"color","colorize image":"color","invert colors":"color","mesh gradient generator":"color","palette from image":"color",
"axios code generator":"code","browser info":"monitor","conventional commit builder":"branch","cron expression helper":"clock","git command reference":"branch","http client":"monitor","httpie command generator":"code","javascript playground":"code","keyboard inspector":"keyboard","morse code translator":"hash","nano id generator":"tag","rot13":"hash","sql in clause generator":"csv","sql insert generator":"csv","semver parser":"tag","url parser":"link","user-agent inspector":"monitor","curl generator":"code","fetch() code generator":"code","html formatter":"code","ip address converter":"monitor","sql formatter":"csv","text ⇄ ascii codes":"hash","text ⇄ binary":"hash","text ⇄ octal":"hash","curl converter":"code","css minifier":"compress","html minifier":"compress","ipv6 calculator":"calc","sql minifier":"csv","xml formatter":"code","git branch name generator":"branch","http status codes":"tag","utm cleaner":"link","mock json generator":"json","xml validator":"code","yaml formatter":"json","query string builder":"link","query string parser":"link","base32 encode / decode":"hash","base64 decoder":"hash","html decoder":"hash","html encoder":"hash","hex decoder":"hash","hex encoder":"hash","text ⇄ unicode code points":"hash","url decoder":"hash","url encoder":"hash","unicode escape converter":"hash"};
const pickIcon=t=>{const o=OVERRIDES[t.s]||BYNAME[String(t.n||"").toLowerCase()];if(o&&G[o])return o;const s=(t.s+" "+(t.n||"")+" "+(t.d||"")).toLowerCase();
 for(const[re,k]of ICON_RULES)if(re.test(s))return k;return null};
const cover=(t,c,bare)=>{
 const k=pickIcon(t),art=k?G[k]:null;
 const name=String(t.n||""),nm=name.length>27?name.slice(0,26)+"\u2026":name;
 const glyph=art||ICONS[t.c]||G.pages;
 return `<svg viewBox="0 0 320 134" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs><linearGradient id="cg-${t.s}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.color}"/><stop offset="1" stop-color="${c.color}" stop-opacity=".68"/></linearGradient></defs>
 <rect width="320" height="134" fill="url(#cg-${t.s})"/>
 <circle cx="284" cy="26" r="46" fill="#fff" opacity=".07"/>
 <g transform="translate(160 52) scale(2.05) translate(-12 -12)" fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity=".97">${glyph}</g>
 ${bare?"":`<text x="160" y="115" text-anchor="middle" font-family="Bricolage Grotesque,Figtree,sans-serif" font-size="16.5" font-weight="800" fill="#fff" letter-spacing="-.2">${esc(nm)}</text>`}
 </svg>`};
const card=(t,bare)=>{const c=catOf(t.c),feat=POPULAR.includes(t.s);
 return `<a class="tcard" href="${href(t)}" style="--cat:${c.color}">
 <div class="cover">${cover(t,c,bare)}</div>
 <div class="body"><div class="meta">${bare?"":`<span>${esc(catName(c))}</span>`}${pbadge(t)}${feat?`<span class="feat">${esc(PLTL("Featured","مميز"))}</span>`:""}</div>
 <div class="head"><span class="ic">${icon(t.c)}</span><h2>${esc(tn(t))}</h2></div>
 <p>${esc(td(t)||c.blurb)}</p>
 <div class="open">${esc(PLTL("Open","افتح"))} <span aria-hidden="true">&#8594;</span></div></div></a>`};
function search(term){term=term.trim().toLowerCase();if(!term)return[];
 const ws=term.split(/\s+/).filter(Boolean),AR=window.PL_AR||{};
 return T.map(t=>{const c=catOf(t.c)||{};
  const hay=[t.n,t.d||"",c.label||"",AR[t.n]||"",AR[t.d]||"",AR[c.label]||""].join(" ").toLowerCase();
  const n=String(t.n).toLowerCase();let s=0;
  if(n.startsWith(term))s=3;else if(n.includes(term))s=2;
  else if(hay.includes(term))s=1.5;
  else if(ws.length&&ws.every(w=>hay.includes(w)))s=1;
  return [s,t]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]||a[1].n.localeCompare(b[1].n)).map(x=>x[1])}
function chrome(){
 const L=PLTL;
 document.body.insertAdjacentHTML("afterbegin",`<header class="top"><div class="wrap">
  <a class="logo" href="/"><i></i>piclabs <span>tools</span></a>
  <nav class="top" aria-label="${esc(L("Main navigation","التنقل الرئيسي"))}">
   <a href="${usedHref()}" class="hide">${esc(L("Most used","الأكثر استخدامًا"))}</a>
   <button type="button" id="navall" class="navall" aria-expanded="false" aria-controls="navdraw">${esc(L("All tools","كل الأدوات"))}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>
   <a href="${privacyHref()}" class="hide">${esc(L("Privacy","الخصوصية"))}</a>
  </nav>
  <button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="navdraw" aria-label="${esc(L("Menu","القائمة"))}"><span></span><span></span><span></span></button>
 </div>
 <div class="navdraw" id="navdraw" hidden><div class="wrap">
  <div class="ndhead">${esc(L("Browse by category","تصفّح حسب القسم"))}</div>
  <div class="ndcats" id="ndcats"></div>
  <div class="ndlinks"><a href="${usedHref()}">${esc(L("Most used","الأكثر استخدامًا"))}</a><a href="${privacyHref()}">${esc(L("Privacy","الخصوصية"))}</a></div>
 </div></div></header>`);
 const dr=$("#navdraw"),bg=$("#burger"),na=$("#navall");
 const setOpen=o=>{dr.hidden=!o;if(o)dr.scrollTop=0;bg.setAttribute("aria-expanded",String(o));na.setAttribute("aria-expanded",String(o));};
 bg.addEventListener("click",()=>setOpen(dr.hidden));na.addEventListener("click",()=>setOpen(dr.hidden));
 document.addEventListener("click",e=>{if(!e.target.closest("#navdraw,#burger,#navall"))setOpen(false)});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")setOpen(false)});
 const nd=$("#ndcats");
 if(nd)nd.innerHTML=CATS.map(c=>`<a href="${catHref(c)}" style="--cat:${c.color}"><span class="ndic">${icon(c.id)}</span><span>${esc(catName(c))}</span><em>${catCount(c)}</em></a>`).join("");
 const foot=`<footer class="foot-main"><div class="wrap"><div><b>${SITE.name}</b><br>${esc(L("Free tools that run in your browser. Your files stay on your device; only the text the OCR tools correct leaves the browser.","أدوات مجانية تعمل داخل متصفحك. ملفاتك تبقى على جهازك، ولا يخرج منها إلا النص الذي تصححه أدوات OCR."))}</div><div>${esc(CNT(T.length,"أداة واحدة","أداتان","أدوات","أداة","أداة","tools"))} ${esc(L("in","في"))} ${CATS.length} ${esc(L("categories","قسمًا"))}<br><a href="/privacy/" style="text-decoration:underline">${esc(L("Privacy","الخصوصية"))}</a> &middot; <a href="/LICENSES.md" style="text-decoration:underline">${esc(L("Licences","التراخيص"))}</a><br><a href="https://play.google.com/store/apps/details?id=tech.piclabs.app" target="_blank" rel="noopener">${esc(L("Get it on Google Play","التطبيق على Google Play"))}</a></div><div class="contact">${esc(L("Software dev: Dr Mohamed Kamal","تطوير البرمجيات: د. محمد كمال"))}<br><a href="mailto:hello@piclabs.app">hello@piclabs.app</a></div></div></footer>`;
 const fillFoot=()=>{const st=document.querySelector("footer");if(st){const fc=st.querySelector(".pl-foot-count");if(fc)fc.innerHTML=esc(CNT(T.length,"أداة واحدة","أداتان","أدوات","أداة","أداة","tools"))+" "+esc(L("in","في"))+" "+CATS.length+" "+esc(L("categories","قسمًا"))+"<br>"}else document.body.insertAdjacentHTML("beforeend",foot)};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fillFoot);else fillFoot();
}
function wireSearch(){const i=$("#q"),r=$("#res"),qs=$("#qs");if(!i)return;let sel=-1;
 const draw=()=>{const m=search(i.value).slice(0,8);sel=-1;
  r.hidden=!i.value.trim();
  r.innerHTML=m.length?m.map(t=>{const c=catOf(t.c);
   return `<a href="${href(t)}"><span class="rrow"><b>${esc(tn(t))}</b>${pbadge(t)}</span><small><span class="rcat" style="--cat:${c.color}">${esc(catName(c))}</span> · ${esc(td(t))}</small></a>`}).join(""):`<div class="none">${esc(PLTL("No matching tool. Try words like: PDF, image, text, audio.","لم نعثر على أداة مطابقة. جرّب كلمات مثل: PDF، صورة، نص، صوت."))}</div>`};
 if(qs){
  const SUG=[["Compress PDF","ضغط PDF","compress"],["Merge PDF","دمج PDF","merge"],
             ["Convert image","تحويل صورة","convert"],["Extract text from image","استخراج نص من صورة","OCR"],
             ["Create a CV","إنشاء سيرة ذاتية","سيرة"],["Resize image","تغيير حجم صورة","مقاس"]];
  qs.innerHTML=SUG.map(([l,ar,q])=>`<button type="button" class="qchip" data-q="${esc(q)}">${esc(PLTL(l,ar))}</button>`).join("");
  qs.addEventListener("click",e=>{const b=e.target.closest(".qchip");if(!b)return;i.value=b.getAttribute("data-q");i.dispatchEvent(new Event("input"));i.focus()});
 }
 i.addEventListener("input",()=>{if(qs)qs.hidden=!!i.value.trim();draw()});
 i.addEventListener("keydown",e=>{const a=[...r.querySelectorAll("a")];
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+a.length)%a.length;a.forEach((x,k)=>x.classList.toggle("on",k===sel))}
  if(e.key==="Enter"&&a.length)location.href=(a[sel]||a[0]).href;if(e.key==="Escape")r.hidden=true});
 document.addEventListener("keydown",e=>{if(e.key==="/"&&document.activeElement!==i&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();i.focus()}});
 document.addEventListener("click",e=>{if(!e.target.closest(".search"))r.hidden=true})}
const HW_WORDS=["PDF","ضغط","Convertir","Teilen","Imagen","Firma","Birleştir","Сжатие","转换","圧縮","병합","छवि","חתימה","Μετατροπή"];
/* top%, inline-start%, font-size px, rotate deg, opacity, drift x px, drift y px, duration s, delay s */
const HW_SLOTS=[[-2,-3,178,-8,.075,18,-10,34,0],[6,64,104,6,.06,-14,12,41,3],[30,-6,150,5,.07,22,14,29,6],
 [42,74,86,-5,.055,-16,-10,37,2],[58,44,64,9,.05,12,-12,45,5],[70,-4,120,-4,.06,-20,10,33,1],
 [12,28,52,12,.05,10,14,39,7],[52,18,44,-11,.045,-12,-14,47,4],[80,66,58,7,.05,14,-10,31,8],
 [22,88,96,-6,.055,-18,12,43,2],[64,86,42,10,.045,10,-12,36,6],[88,10,92,-7,.06,16,10,40,3],
 [36,-10,72,4,.05,-14,-10,35,5],[76,30,36,-9,.04,12,12,44,1],[16,52,66,8,.055,-10,14,38,7],[48,60,34,-12,.04,14,-14,42,4]];
const HW_BW=[["Compress","ضغط"],["Convert","تحويل"],["Edit","تعديل"],["Protect","حماية"]];
/* top%, inline-start%, font-size px, weight, dx px, dy px, duration s, delay s */
const HW_BSLOTS=[[4,-1,150,300,-24,16,20,0],[2,72,170,600,22,-16,22,2],
 [30,-3,132,600,-22,18,19,4],[26,23,140,300,20,16,21,1]];
/* mobile: word, top%, left px, size, weight, dx, dy, dur, delay */
const HW_BM=[[0,2,-34,152,600,20,-14,17,0],[2,27,30,132,300,-18,12,19,1]];
function heroWords(){
 const el=document.getElementById("herowords");if(!el)return;
 const W=HW_BW.map(w=>PLTL(w[0],w[1]));
 if(window.matchMedia("(max-width:760px)").matches){
  el.innerHTML=HW_BM.map(w=>`<span style="top:${w[1]}%;left:${w[2]}px;right:auto;font-size:${w[3]}px;--w:${w[4]};--dx:${w[5]}px;--dy:${w[6]}px;--dur:${w[7]}s;--del:${w[8]}s">${esc(W[w[0]])}</span>`).join("");
  return;
 }
 el.innerHTML=HW_BSLOTS.map((s,i)=>`<span style="top:${s[0]}%;inset-inline-start:${s[1]}%;font-size:${s[2]}px;--w:${s[3]};--dx:${s[4]}px;--dy:${s[5]}px;--dur:${s[6]}s;--del:${s[7]}s">${esc(W[i%W.length])}</span>`).join("");
}
function home(){
 heroWords();
 const rows=CATS.map(c=>({c:c,n:catCount(c)})).filter(x=>x.n);
 $("#browse").textContent=PLTL(`Browse ${T.length} tools`,`تصفّح ${T.length} أداة`);
 $("#cats").innerHTML=rows.map(({c,n})=>{
  const l=T.filter(t=>inCat(t,c.id)).slice(0,3);
  return `<article class="ccard" style="--cat:${c.color};--tile:${TILE[c.id]||c.color}">
  <a class="cchead" href="${catHref(c)}"><span class="cic">${icon(c.id)}</span><span class="ctext"><b>${esc(catName(c))}</b><em>${c.id==="Prompts"?esc(PLTL(n+" prompts",n+" قالب")):esc(CNT(n,"أداة واحدة","أداتان","أدوات","أداة","أداة","tools"))}</em></span></a>
  <ul class="cclist">${l.map(t=>`<li><a href="${href(t)}"><span>${esc(tn(t))}</span>${pbadge(t)}</a></li>`).join("")}</ul>
  <a class="ccall" href="${catHref(c)}">${esc(PLTL(`View all ${c.label} tools`,`عرض كل أدوات ${catName(c)}`))}<span aria-hidden="true">&#8594;</span></a>
  </article>`}).join("");
 const mu=POPULAR.map(s=>bySlug[s]).filter(Boolean).slice(0,10);
 const muHref=t=>t.s==="draw"?(document.documentElement.lang==="ar"?"/ar/tools/draw/":"/tools/draw/"):href(t);
 $("#mostused").innerHTML=mu.map((t,i)=>{const c=catOf(t.c);
  return `<li><a href="${muHref(t)}"><span class="num">${String(i+1).padStart(2,"0")}</span><span class="mic" style="--cat:${c.color}">${icon(t.c)}</span><span class="mname">${esc(tn(t))}<small>${esc(catName(c))}</small></span>${pbadge(t)}</a></li>`}).join("");
 const secs=$("#sections"); if(secs)secs.innerHTML="";
 $("#count").textContent=T.length;
 counter()}
function counter(){
 const el=$("#users");if(!el)return;
 el.textContent=PLTL("4,000+","أكتر من 4,000");
}
function category(){const c=CATS.find(x=>x.slug===q("c"))||CATS[0],l=T.filter(t=>inCat(t,c.id));
 const al=(window.PL_AR&&PL_AR[c.label])||(window.PLSET&&PLSET.AR&&PLSET.AR[c.label])||c.label,arT=al.indexOf("أدوات")===0?al:"أدوات "+al;
 const one=CATONE[c.label]||c.label;
 document.title=PLTL(`${one} tools | ${SITE.name}`,`${arT} | ${SITE.name}`);
 $("#crumb").innerHTML=`<a href="/">Home</a> / ${esc(PLTL(c.label,al))}`;
 const isAr=()=>{try{return document.documentElement.lang==="ar"||localStorage.getItem("pl_lang")==="ar"}catch(e){return false}};
 const dget=k=>{try{return (window.PL_AR&&PL_AR[k])||(window.PLSET&&((PLSET.AR&&PLSET.AR[k])||(PLSET.T&&PLSET.T[k])||(PLSET.TT&&PLSET.TT[k])))||null}catch(e){return null}};
 const pluralTools=n=>(window.ARPL?window.ARPL(n,"أداة واحدة","أداتان","أدوات","أداة","أداة"):`${n} أداة`);
 const setCatHead=()=>{const al2=dget(c.label),bl2=(isAr()&&c.blurbAr)||dget(c.blurb)||c.blurb;
  if(isAr()&&al2){
   $("#title").textContent=al2.indexOf("أدوات")===0?al2:"أدوات "+al2;
   $("#blurb").textContent=`${bl2} ${pluralTools(l.length)}.`;
  }else{
   $("#title").textContent=`${CATONE[c.label]||c.label} tools`;
   $("#blurb").textContent=`${c.blurb} ${l.length} tools.`;
  }};
 setCatHead();[120,300,600,1000].forEach(t=>setTimeout(setCatHead,t));
 $("#blurb").textContent=PLTL(`${c.blurb} ${l.length} tools.`,`${(window.PL_AR&&PL_AR[c.blurb])||c.blurb} ${pluralTools(l.length)}.`);
 const f=$("#f"),g=$("#grid"),show=()=>{const v=f.value.toLowerCase(),m=l.filter(t=>(t.n+" "+t.d).toLowerCase().includes(v));g.innerHTML=m.length?m.map(t=>card(t,true)).join(""):`<p>${esc(PLTL("Nothing here matches. Clear the filter to see all.","لا يوجد تطابق. امسح كلمة التصفية لعرض كل الأدوات."))}</p>`};
 f.addEventListener("input",show);show()}
/* a mistyped or renamed tool used to dead-end: no search, no links back, and the generic
   "Tool" title. Give it a real page with a search box and the categories. */
function notFound(){
 document.title=PLTL(`Tool not found | ${SITE.name}`,`الأداة مش موجودة | ${SITE.name}`);
 const catAr=l=>(window.PLSET&&PLSET.AR&&PLSET.AR[l])||l;
 $("#crumb").innerHTML=`<a href="/">Home</a> / ${esc(PLTL("Not found","مش موجودة"))}`;
 $("#title").textContent=PLTL("That tool does not exist","الأداة دي مش موجودة");
 $("#blurb").textContent=PLTL(`The link may be mistyped, or the tool was renamed. Search all ${T.length} tools, or pick a category.`,`يمكن اللينك فيه غلطة، أو الأداة اتغيّر اسمها. دوّر في ${window.ARPL?window.ARPL(T.length,"أداة واحدة","أداتان","أدوات","أداة","أداة"):T.length+" أداة"}، أو اختار قسم.`);
 const st=$("#stage");st.className="stage live";
 st.innerHTML=`<label class="nf-q">${esc(PLTL("Search the tools","دوّر في الأدوات"))}<input id="nfq" type="search" autocomplete="off" placeholder="${esc(PLTL("e.g. compress, PDF, json","مثل: ضغط، PDF، json"))}"></label><div class="nf-list" id="nfres" aria-live="polite"></div><div class="nf-cats">${CATS.map(c=>`<a href="${catHref(c)}" style="--cat:${c.color}">${esc(PLTL(c.label,catAr(c.label)))}</a>`).join("")}</div>`;
 const inp=$("#nfq"),res=$("#nfres");
 const draw=()=>{const term=inp.value.trim(),m=term?search(term).slice(0,10):POPULAR.map(s=>bySlug[s]).filter(Boolean);
  res.innerHTML=(term?"":`<p class="nf-hint">${esc(PLTL("Most used","الأكثر استخدامًا"))}</p>`)+(m.length?m.map(x=>`<a href="${href(x)}"><b>${esc(PLTR(x.n))}</b><span>${esc(PLTL(catOf(x.c).label,catAr(catOf(x.c).label)))}</span></a>`).join(""):`<p class="nf-hint">${esc(PLTL("Nothing matches that.","مفيش حاجة بالاسم ده."))}</p>`)};
 inp.addEventListener("input",draw);draw();
 const rel=$("#related");if(rel){rel.innerHTML="";const h=rel.previousElementSibling;if(h)h.style.display="none"}
}
function toolPage(){const t=bySlug[q("t")||metaSlug()];
 if(!t)return notFound();
 const c=catOf(t.c);
 if(!SEO){
  const nm=PLTR(t.n);
  document.title=`${nm} | ${PLTL(SITE.name,"بيك لابس")}`;
  $("#crumb").innerHTML=`<a href="/">Home</a> / <a href="${catHref(c)}">${esc(PLTL(c.label,(window.PLSET&&PLSET.AR&&PLSET.AR[c.label])||c.label))}</a> / ${esc(PLTR(t.n))}`;
  $("#title").textContent=nm;$("#blurb").textContent=td(t)||`Free ${c.label.toLowerCase()} tool.`;
 }
 const hd=$("#title");
 if(hd&&!document.querySelector(".pagehead .pb"))hd.insertAdjacentHTML("afterend",`<div class="prow">${pbadge(t)}</div>`);
 const impl=window.IMPL&&window.IMPL[t.s];
 if(impl)impl($("#stage"));
 else if(!navigator.onLine||window.PL_LOAD_FAILED){
  const nm=PLTR(t.n);
  $("#stage").innerHTML=`<span class="tag off">${PLTL("Offline","غير متصل")}</span><h2>${esc(PLTL(t.n+" needs one visit online",nm+" محتاجة زيارة واحدة وإنت متصل"))}</h2><p>${esc(PLTL("You are offline, and this tool has not been opened on this device yet. Open it once while connected and it will work offline after that.","إنت غير متصل، والأداة دي ما اتنفتحتش على الجهاز قبل كده. افتحها مرة واحدة وإنت متصل، وبعدها هتشتغل بدون إنترنت."))}</p>`;
 }
 else $("#stage").innerHTML=`<span class="tag">${esc(PLTL("Coming soon","قريبًا"))}</span><h2>${esc(PLTL(t.n+" isn’t built yet",PLTR(t.n)+" لسه مش جاهزة"))}</h2><p>${esc(PLTL("The tool will run here, in your browser, with no upload.","الأداة هتشتغل هنا، في متصفحك، من غير أي رفع."))}</p>`;
 $("#related").innerHTML=T.filter(x=>inCat(x,t.c)&&x.s!==t.s).slice(0,6).map(x=>card(x,true)).join("")}
const boot=()=>{chrome();wireSearch();({home,category,tool:toolPage,notfound:notFound})[document.body.dataset.page]?.()};
/* the Arabic table is a separate script: render after it lands, so no Arabic sentence is built around an English word */
if(window.PL_AR||document.documentElement.lang!=="ar")boot();
else{let n=0;const w=setInterval(()=>{if(window.PL_AR||++n>40){clearInterval(w);boot()}},50)}
