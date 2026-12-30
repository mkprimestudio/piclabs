/* piclabs tools - theme + language settings, remembered between visits */
(()=>{
"use strict";
const KEY_T="pl_theme",KEY_L="pl_lang";
const read=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}};
const pathAr=/^\/ar(\/|$)/.test(location.pathname);
/* a prerendered page has its language in the URL, so the URL decides there: an English
   page must not turn half-Arabic because of a stored preference, and the other language
   is one click away on its own address */
const pathLang=/^\/ar(\/|$)/.test(location.pathname)?"ar":null;
const seoPage=!!(document.body&&document.body.dataset&&document.body.dataset.seo==="1");
const pathEn=/^\/(index\.html)?$/.test(location.pathname);
const altPair=!!document.querySelector('link[rel="alternate"][hreflang="ar"]');
const notFound=!!(document.body&&document.body.dataset&&document.body.dataset.page==="404");
const state={theme:read(KEY_T,"system"),lang:pathLang||((pathEn||seoPage||altPair||notFound)?"en":read(KEY_L,"en"))};
if(pathLang)try{localStorage.setItem(KEY_L,pathLang)}catch(e){}
const AR={
 "Conversion":"تحويل الوحدات","All tools":"كل الأدوات","Home":"الرئيسية","Open":"افتح","Most used":"الأكثر استخدامًا",
 "The tools people reach for every day. Hand-picked, we don't track usage.":"الأدوات التي يعود إليها الناس كل يوم. مختارة يدويًا، ولا نتتبع الاستخدام.",
 "Browse tools":"تصفح الأدوات","More in this category":"المزيد في هذا القسم",
 "Every file tool, right in your browser.":"كل أدوات الملفات، داخل متصفحك.",
 "Free file tools that work privately in your browser":"أدوات ملفات مجانية بتشتغل بخصوصية جوه متصفحك",
 "Compress, convert, edit, and protect PDFs, images, and more — without uploading your files.":"اضغط وحوّل وعدّل واحمِ ملفات PDF والصور وغيرها، من غير ما ترفع ملفاتك.",
 "Browse all tools":"استعرض كل الأدوات",
 "What do you want to do?":"عايز تعمل إيه؟",
 "No matching tools found. Try another search.":"مفيش أدوات مطابقة. جرّب بحث تاني.",
 "Private by default":"الخصوصية أولًا",
 "Files stay on your device":"ملفاتك تبقى على جهازك",
 "No account required":"لا تحتاج إلى حساب",
 "No upload for local tools":"لا يتم رفع الملفات في الأدوات المحلية",
 "Works offline after installation":"يعمل دون اتصال بعد التثبيت",

 "PDFs, images, data and code, handled in your browser. Your files stay on your device. The OCR tools send only the text they read, never the image, to be corrected.":"ملفات PDF والصور والبيانات والكود، كلها بتشتغل جوه متصفحك. ملفاتك بتفضل على جهازك. أدوات تحويل الصور لنص بتبعت النص اللي قرأته بس، مش الصورة، يتصحّح بالذكاء الاصطناعي.",
 "people using piclabs tools":"شخص يستخدم أدوات بيك لابس",
 "free tools":"أداة مجانية","No sign-up":"لا تحتاج إلى حساب","Works offline once loaded":"تعمل بدون إنترنت بعد التحميل",
 "Search tools, e.g. merge pdf":"ابحث عن أداة…","Search tools":"ابحث عن أداة",
 "Free tools that run in your browser. Your files stay on your device; only the text the OCR tools correct leaves the browser.":"أدوات مجانية تعمل داخل متصفحك. ملفاتك تبقى على جهازك، والنص اللي بيتصحّح بالذكاء الاصطناعي بس هو اللي بيخرج من المتصفح.",
 "Free browser tools for PDFs, images, data and code. Your files stay on your device; only text you have corrected with AI leaves the browser.":"أدوات مجانية للمتصفح: PDF والصور والبيانات والكود. ملفاتك بتفضل على جهازك، والنص بس هو اللي بيتبعت لو طلبت تصحيحه بالذكاء الاصطناعي.",
 "tools":"أداة","in":"في","categories":"أقسام","Privacy":"الخصوصية","Settings":"الإعدادات","Theme":"المظهر","Language":"اللغة",
 "Light":"فاتح","Dark":"غامق","System":"النظام","العربية":"العربية",
 "Close":"إغلاق","Install app":"ثبّت التطبيق",
"Android app:":"تطبيق أندرويد:","Get it on Google Play":"نزّله من Google Play",
"Get it from Microsoft Store":"نزّله من Microsoft Store",
"Opens the piclabs app in the Microsoft Store.":"بيفتح تطبيق piclabs على Microsoft Store.",
"Adds piclabs to this device, and it works offline.":"بيثبّت piclabs على الجهاز وبيشتغل أوفلاين.",
"On Android it is on Google Play, and on Windows in the Microsoft Store.":"وعلى أندرويد موجود على Google Play، وعلى ويندوز في Microsoft Store.",
"There is also an app on Google Play and the Microsoft Store.":"وفيه كمان تطبيق على Google Play وMicrosoft Store.",
"Opens the piclabs app on Google Play.":"بيفتح تطبيق piclabs على Google Play.",
"The browser version keeps working the same way.":"ونسخة المتصفح شغالة زي ما هي.",
"Adds piclabs to this computer, and it works offline.":"بيثبّت piclabs على الجهاز وبيشتغل أوفلاين.",
"On a phone, get the app from Google Play.":"وعلى الموبايل نزّل التطبيق من Google Play",
 "Menu → Add to Home screen":"من القائمة اختار إضافة إلى الشاشة الرئيسية",
 "In Chrome: tap the menu at the top right, then Add to Home screen or Install app.":"في كروم: دوس على قائمة النقط الثلاث فوق على اليمين، وبعدين اختار إضافة إلى الشاشة الرئيسية أو تثبيت التطبيق.",
 "On iPhone Safari: tap Share, then Add to Home Screen.":"في سفاري على الآيفون: دوس على زر المشاركة، وبعدين اختار إضافة إلى الشاشة الرئيسية.","Adds piclabs to your home screen.":"أضف piclabs إلى الشاشة الرئيسية،","Works offline after the first visit.":"واستخدمه دون اتصال بعد أول زيارة.","Works offline after the first visit":"تعمل بدون إنترنت بعد أول زيارة","Offline":"غير متصل","Tool not found":"الأداة غير موجودة","Pick one from the home page.":"اختر واحدة من الصفحة الرئيسية.",
 "PDF":"PDF","Images":"الصور","Audio & Video":"الصوت والفيديو","Data":"البيانات","Design":"التصميم","Files":"الملفات",
 "Security":"الأمان","Text":"النصوص","Business":"الأعمال","Social":"التواصل","Utilities":"أدوات مساعدة","Developer":"المطورين"
};
const T=s=>(state.lang==="ar"&&AR[s])||s;
const dir=()=>state.lang==="ar"?"rtl":"ltr";
function applyTheme(){
 const t=state.theme;
 if(t==="system")document.documentElement.removeAttribute("data-theme");
 else document.documentElement.setAttribute("data-theme",t);
 const m=document.querySelector('meta[name="theme-color"]');
 if(m)m.setAttribute("content",t==="dark"?"#14161b":t==="light"?"#f3f1ec":(matchMedia("(prefers-color-scheme:dark)").matches?"#14161b":"#f3f1ec"));
}
function applyLang(){
 const h=document.documentElement;
 h.lang=state.lang;h.dir=dir();
 document.body&&document.body.setAttribute("data-lang",state.lang);
}
/* A page that exists in both languages says so with hreflang alternates. Where they are
   there the language button follows the URL (so each language has its own address to
   share and to index); where they are not, it keeps swapping the words on the same page. */
const altURL=lang=>{try{const l=document.querySelector('link[rel="alternate"][hreflang="'+lang+'"]');return l&&l.getAttribute("href")}catch(e){return null}};
const goLang=lang=>{
 const u=altURL(lang);if(!u)return false;
 /* the alternate is an absolute production URL, which is right for search engines; the
    button follows only its path, so a preview deployment stays on the preview host */
 let p="/";try{p=new URL(u,location.href).pathname}catch(e){return false}
 const norm=x=>String(x).replace(/[?#].*$/,"").replace(/\/+$/,"");
 if(norm(p)===norm(location.pathname))return false;
 location.href=p+location.search;return true;
};
window.PL_ALT=altURL;
function save(){try{localStorage.setItem(KEY_T,state.theme);localStorage.setItem(KEY_L,state.lang)}catch(e){}}
/* --- settings panel --- */
function buildPanel(){
 if(document.getElementById("pl-set"))return document.getElementById("pl-set");
 const box=document.createElement("div");
 box.id="pl-set";box.className="setpanel";box.hidden=true;
 box.setAttribute("role","dialog");box.setAttribute("aria-label",T("Settings"));
 box.innerHTML=`
  <div class="setrow"><span>${T("Theme")}</span>
   <div class="seg" role="group">${[["light",T("Light")],["dark",T("Dark")],["system",T("System")]].map(([v,l])=>`<button type="button" data-theme-set="${v}"${state.theme===v?' class="on"':''}>${l}</button>`).join("")}</div></div>
  <div class="setrow"><span>${T("Language")}</span>
   <div class="seg" role="group">${[["en","English"],["ar","العربية"]].map(([v,l])=>`<button type="button" data-lang-set="${v}"${state.lang===v?' class="on"':''}>${l}</button>`).join("")}</div></div>`;
 document.body.append(box);
 box.addEventListener("click",e=>{
  const t=e.target.closest("[data-theme-set]"),l=e.target.closest("[data-lang-set]");
  if(t){state.theme=t.dataset.themeSet;save();applyTheme();box.querySelectorAll("[data-theme-set]").forEach(b=>b.classList.toggle("on",b===t));return}
  if(l){if(goLang(l.dataset.langSet))return;state.lang=l.dataset.langSet;save();location.reload()}
 });
 document.addEventListener("click",e=>{
  if(e.target.closest("#pl-gear")||box.contains(e.target))return;
  box.hidden=true;
 });
 document.addEventListener("keydown",e=>{if(e.key==="Escape")box.hidden=true});
 return box;
}
function gear(){
 const nav=document.querySelector("header.top .wrap");if(!nav||document.getElementById("pl-gear"))return;
 const b=document.createElement("button");
 b.id="pl-gear";b.type="button";b.className="gear";b.setAttribute("aria-label",T("Settings"));b.title=T("Settings");
 b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
 let lastTap=0;
 const toggle=e=>{if(e&&e.stopPropagation)e.stopPropagation();const now=Date.now();if(now-lastTap<400)return;lastTap=now;const p=buildPanel();if(!p)return;const open=p.hidden;p.hidden=!open;p.style.display=open?"grid":"none"};
 const lg=document.createElement("div");lg.className="pl-lang";lg.id="pl-lang";lg.setAttribute("role","group");lg.setAttribute("aria-label",T("Language"));
 lg.innerHTML=[["en","EN","English"],["ar","AR","العربية"]].map(([v,t,n])=>`<button type="button" data-lang-set="${v}" lang="${v}" aria-label="${n}" aria-pressed="${state.lang===v}"${state.lang===v?' class="on"':''}>${t}</button>`).join("");
 lg.addEventListener("click",e=>{const l=e.target.closest("[data-lang-set]");if(l&&l.dataset.langSet!==state.lang){if(goLang(l.dataset.langSet))return;state.lang=l.dataset.langSet;save();location.reload()}});
 nav.append(lg);
 nav.append(b);
 b.addEventListener("click",toggle);
 b.addEventListener("touchend",e=>{e.preventDefault();toggle(e)},{passive:false});
}
let TOOLAR={};
const loadToolAR=()=>new Promise(res=>{
 if(window.PL_AR){TOOLAR=window.PL_AR;return res()}
 const sc=document.createElement("script");sc.src="/i18n-ar.js?v="+BUILD;
 sc.onload=()=>{TOOLAR=window.PL_AR||{};res()};
 sc.onerror=()=>res();
 document.head.append(sc);
});
function applyDom(){
 if(state.lang!=="ar")return;
 const CATB={"Merge, split, compress, sign and redact PDFs.":"ادمج واقسم واضغط ووقّع واحجب ملفات PDF.",
  "Compress, convert, resize, crop and edit photos.":"اضغط وحوّل وغيّر مقاس واقتطع وعدّل الصور.",
  "Trim, convert and capture audio and video.":"اقتطع وحوّل وسجّل الصوت والفيديو.",
  "Clean, convert and explore CSV and JSON.":"نظّف وحوّل واستكشف CSV وJSON.",
  "Colors, gradients, CSS generators and SVG.":"ألوان وتدرجات ومولّدات CSS وSVG.",
  "ZIP, rename, hash and inspect files.":"اضغط وسمّي واعمل هاش وافحص الملفات.",
  "Passwords, encryption and privacy helpers.":"كلمات مرور وتشفير وأدوات خصوصية.",
  "Count, convert, compare and clean text.":"عدّ وحوّل وقارن ونظّف النص.",
  "Invoices, quotes and money calculators.":"فواتير وعروض أسعار وحاسبات فلوس.",
  "Sizes, captions and tools for creators.":"مقاسات وتعليقات وأدوات لصنّاع المحتوى.",
  "Converters, calculators and everyday helpers.":"محوّلات وحاسبات وأدوات يومية.",
  "Regex, JWT, hashes, formatters and encoders.":"Regex وJWT وهاشات ومنسّقات ومرمّزات."};
 /* Arabic counts: 1 -> one, 2 -> two, 3-10 -> few, 11-99 -> many (accusative singular), 100+ -> single */
 const ARPL=(n,one,two,few,many,single)=>{n=+n;if(n===1)return one;if(n===2)return two;if(n>=3&&n<=10)return n+" "+few;if(n>=11&&n<=99)return n+" "+many;return n+" "+single};
 window.ARPL=ARPL;
 const rules=[[/^Browse (\d+) tools$/,m=>"تصفح "+ARPL(m[1],"أداة واحدة","أداتان","أدوات","أداة","أداة")],[/^(\d+) tools in (\d+) categories$/,m=>ARPL(m[1],"أداة واحدة","أداتان","أدوات","أداة","أداة")+" في "+ARPL(m[2],"قسم واحد","قسمين","أقسام","قسمًا","قسم")],[/^(.+?)\s+(\d+) tools\.$/,m=>CATB[m[1]]?CATB[m[1]]+" "+ARPL(m[2],"أداة واحدة","أداتان","أدوات","أداة","أداة"):null],[/^(.+) tools$/,m=>"أدوات "+(AR[m[1]]||m[1])],
  [/^Reading (.+) \((\d+) of (\d+)\)…$/,m=>"بقرأ "+m[1]+" ("+m[2]+" من "+m[3]+")…"],
  [/^Reading page (\d+) of (\d+) \((\d+) of (\d+)\)…$/,m=>"بقرأ صفحة "+m[1]+" من "+m[2]+" ("+m[3]+" من "+m[4]+")…"],
  [/^Rendering and recognizing page (\d+) of (\d+) \((\d+)\/(\d+)\)…$/,m=>"بعرض وبقرأ صفحة "+m[1]+" من "+m[2]+" ("+m[3]+"/"+m[4]+")…"],
  [/^(\d+) lines? recognised$/,m=>ARPL(m[1],"سطر واحد","سطران","أسطر","سطرًا","سطر")],
  [/^Completed: (\d+) images? processed\.$/,m=>"تم: "+ARPL(m[1],"صورة واحدة","صورتان","صور","صورة","صورة")],
  [/^(\d+) pages? read$/,m=>ARPL(m[1],"صفحة واحدة","صفحتان","صفحات","صفحة","صفحة")],
  [/^OCR complete\. (\d+) page\(s\) processed from (\d+)\..*$/,m=>"خلصت القراءة. "+ARPL(m[1],"صفحة واحدة","صفحتان","صفحات","صفحة","صفحة")+" من "+m[2]+". راجع النص المستخرج قبل استخدامه."],
  [/^Downloading (.+?)… (\d+)%$/,m=>"بنزّل "+m[1]+"… "+m[2]+"%"],
  [/^Ready: (.+)$/,m=>"جاهز: "+m[1]],
  [/^Page (\d+) of (\d+)$/,m=>"صفحة "+m[1]+" من "+m[2]],
  [/^Block (\d+) · Page (\d+)$/,m=>"بلوك "+m[1]+" · صفحة "+m[2]],
  [/^(\d+) text blocks$/,m=>ARPL(m[1],"بلوك نص واحد","بلوكا نص","بلوكات نص","بلوك نص","بلوك نص")],
  [/^(\d+) pages? selected$/,m=>ARPL(m[1],"صفحة واحدة محددة","صفحتان محددتان","صفحات محددة","صفحة محددة","صفحة محددة")],
  [/^(\d+) selected$/,m=>ARPL(m[1],"صفحة واحدة محددة","صفحتان محددتان","صفحات محددة","صفحة محددة","صفحة محددة")],
  [/^Page (\d+) · (\d+) × (\d+) pt, rotation (\d+)°$/,m=>"صفحة "+m[1]+" · "+m[2]+" × "+m[3]+" نقطة، الدوران "+m[4]+"°"],
  [/^Font (\d+) · (.+) · (.+) · not embedded$/,m=>"الخط "+m[1]+" · "+m[2]+" · "+m[3]+" · غير مدمج"],
  [/^Font (\d+) · (.+) · (.+) · embedded$/,m=>"الخط "+m[1]+" · "+m[2]+" · "+m[3]+" · مدمج"],
  [/^(\d+) × (\d+) pt$/,m=>m[1]+" × "+m[2]+" نقطة"],
  [/^Page (\d+)$/,m=>"صفحة "+m[1]],
  [/^Download (.+) \((\d+(?:\.\d+)? ?[KM]?B)\)$/,m=>"نزّل "+m[1]+" ("+m[2]+")"]];
 const skip=el=>el&&el.closest&&el.closest("a.logo,#pl-set,.setpanel,kbd,script,style,pre,code,textarea,input,output,.out,.outs,#out,#result,#results,[data-noi18n],.pv-ocr-result,.pl-build");
 const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>skip(n.parentElement)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
 const nodes=[];while(walk.nextNode())nodes.push(walk.currentNode);
 for(const n of nodes){
  const raw=n.nodeValue,key=raw.trim();
  if(!key)continue;
  let out=AR[key]||TOOLAR[key];
  if(!out)for(const [re,rep] of rules){const mm=re.exec(key);if(!mm)continue;const r=typeof rep==="function"?rep(mm):key.replace(re,rep);if(r){out=r;break}}
  if(out&&out!==key){
   /* translating an <option> that has no value attribute changes the value itself,
      and every tool compares select.value to the English text — keep the English as the value */
   const pe=n.parentElement;
   if(pe&&pe.tagName==="OPTION"&&!pe.hasAttribute("value"))pe.value=key;
   n.nodeValue=raw.replace(key,out);
  }
 }
 document.querySelectorAll("[placeholder]").forEach(el=>{const v=el.getAttribute("placeholder");const t=AR[v]||TOOLAR[v];if(t)el.setAttribute("placeholder",t)});
 document.querySelectorAll("[aria-label]").forEach(el=>{const v=el.getAttribute("aria-label");const t=AR[v]||TOOLAR[v];if(t)el.setAttribute("aria-label",t)});
 document.querySelectorAll("[title]").forEach(el=>{const v=el.getAttribute("title");const t=AR[v]||TOOLAR[v];if(t)el.setAttribute("title",t)});
}
const BUILD="2026-12-30k372";
window.PLPROMPTS=520;
const markBuild=()=>{
 const f=document.querySelector("footer .wrap");if(!f||f.querySelector(".pl-build"))return;
 const s=document.createElement("span");s.className="pl-build";s.textContent="build "+BUILD;
 s.style.cssText="display:block;margin-top:6px;font-size:11px;opacity:.7";
 f.append(s);
};

/* --- offline app: service worker, install prompt --- */
let swReg=null,swChecked=0,deferred=null;
const standalone=()=>{try{return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true}catch(e){return false}};
const regSW=()=>{
 if(!("serviceWorker" in navigator))return;
 const h=location.hostname;
 if(location.protocol!=="https:"&&h!=="localhost"&&h!=="127.0.0.1")return;
 try{navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).then(r=>{swReg=r}).catch(()=>{})}catch(e){}
 try{navigator.serviceWorker.addEventListener("message",e=>{const d=e.data||{};if(d.type==="PL_SW_UPDATED")location.reload()})}catch(e){}
 const check=()=>{if(!swReg)return;const t=Date.now();if(t-swChecked<1800000)return;swChecked=t;try{swReg.update()}catch(e){}};
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")check()});
 window.addEventListener("online",check);
};
const claimEl=()=>document.getElementById("pl-offline-claim");
const toast=(msg)=>{
 let t=document.getElementById("pl-toast");
 if(!t){t=document.createElement("div");t.id="pl-toast";t.className="pl-toast";t.setAttribute("role","status");document.body.appendChild(t)}
 t.textContent=msg;clearTimeout(toast.t);
 t.classList.remove("on");void t.offsetWidth;t.classList.add("on");
 toast.t=setTimeout(()=>{t.classList.remove("on")},4200);
};
const PLAY_URL="https://play.google.com/store/apps/details?id=tech.piclabs.app";
const STORE_URL="https://apps.microsoft.com/detail/9NZBXG862X5M";
const UA=()=>navigator.userAgent||"";
const onAndroid=()=>/Android/i.test(UA());
const onWindows=()=>/Windows/i.test(UA())||(navigator.userAgentData&&navigator.userAgentData.platform==="Windows");
/* a phone or tablet that installs web apps instead of using a store: iPhone, iPad and Mac */
const onAppleMobile=()=>/iPhone|iPad|iPod/i.test(UA())||(/Macintosh/i.test(UA())&&(navigator.maxTouchPoints||0)>1);
const onMac=()=>/Macintosh|Mac OS X/i.test(UA())&&!onAppleMobile();
const ICON_INSTALL='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5v9.6"/><path d="M7.7 10.3 12 14.6l4.3-4.3"/><path d="M5.5 19h13"/></svg>';
const ICON_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4.5 19 12 7 19.5Z"/></svg>';
/* the hero offers the store that matches the device; on the other platforms the Google Play
   link stays visible as one quiet line, so a desktop visitor still finds the Android app */
const playLine=()=>{
 if(onAndroid())return null;
 const a=document.createElement("a");
 a.className="pl-playline";a.href=PLAY_URL;a.target="_blank";a.rel="noopener";
 a.innerHTML=ICON_PLAY+"<span>"+T("Android app:")+"</span> <span class=\"u\">"+T("Get it on Google Play")+"</span>";
 return a;
};
const installBtn=()=>{
 const host=document.querySelector(".hero .wrap");if(!host)return;
 if(host.querySelector(".pl-install-btn"))return;   /* already offered once: never render a second button */
 const b=document.getElementById("pl-install"),c=claimEl();
 if(standalone()){if(b)b.remove();if(c)c.hidden=false;return}
 if(c)c.hidden=true;
 if(b)return;
 const el=document.createElement("div");el.id="pl-install";el.className="pl-install";
 const slot=document.getElementById("hbtn-install");
 /* the app is published on Google Play and the Microsoft Store, so outside the hero row the
    button opens the store page; iPhone, iPad and Mac have no store listing, so they keep the
    browser install prompt. The hero row already carries a store link of its own, so there the
    slot stays the browser install button: on Windows the store label used to land here too and
    the row showed the same button twice */
 const store=onAndroid()?{url:PLAY_URL,label:T("Get it on Google Play"),note:T("Opens the piclabs app on Google Play.")+"<br>"+T("The browser version keeps working the same way.")}
  :(!slot&&onWindows())?{url:STORE_URL,label:T("Get it from Microsoft Store"),note:T("Opens the piclabs app in the Microsoft Store.")+"<br>"+T("The browser version keeps working the same way.")}
  :null;
 el.innerHTML=store
  ?'<a class="pl-install-btn" href="'+store.url+'" target="_blank" rel="noopener">'+ICON_INSTALL+'<span></span></a><p class="pl-install-note"></p>'
  :'<button type="button" class="pl-install-btn">'+ICON_INSTALL+'<span></span></button><p class="pl-install-note"></p>';
 const btn=el.querySelector(".pl-install-btn"), note=el.querySelector(".pl-install-note");
 btn.querySelector("span").textContent=store?store.label:T("Install app");
 note.innerHTML=store?store.note
  :(onMac()||onAppleMobile()
    ?T("Adds piclabs to this device, and it works offline.")+"<br>"+T("On Android it is on Google Play, and on Windows in the Microsoft Store.")
    :T("Adds piclabs to this device, and it works offline.")+"<br>"+T("There is also an app on Google Play and the Microsoft Store."));
 if(!store)btn.addEventListener("click",async()=>{
  if(!deferred){toast(T("Menu \u2192 Add to Home screen"));return}
  const p=deferred;deferred=null;
  if(el.parentNode)el.remove();
  if(btn.parentNode)btn.remove();
  if(note.parentNode)note.remove();
  const c2=claimEl();if(c2)c2.hidden=false;try{p.prompt();await p.userChoice}catch(e){}
 });
 if(slot){
  /* the hero has a button row: put Install app next to Browse all tools, note under both */
  slot.replaceWith(btn);
  const row=document.getElementById("hbtns");
  if(row&&row.parentNode)row.parentNode.insertBefore(note,row.nextSibling);
  const pl=playLine();if(pl&&note.parentNode)note.after(pl);
  return;
 }
 const s=host.querySelector(".search");
 if(s)host.insertBefore(el,s);else host.appendChild(el);
 const pl2=playLine();if(pl2)el.appendChild(pl2);
};
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;installBtn()});
window.addEventListener("appinstalled",()=>{deferred=null;const b=document.getElementById("pl-install");if(b)b.remove();const c=claimEl();if(c)c.hidden=false});
regSW();
const ensure=()=>{try{if(!document.getElementById("pl-gear"))gear();markBuild();installBtn()}catch(e){}};
const TT=x=>(state.lang==="ar"&&(AR[x]||TOOLAR[x]))||x;
window.PLCOUNT=621;window.PLCOUNT_LABEL="600+";window.PLSET={T,TT,AR,state,applyTheme,applyLang,gear,applyDom,build:BUILD,refresh(){buildPanel();gear();ensure()}};
applyTheme();applyLang();
const boot=async()=>{applyLang();ensure();
 if(state.lang==="ar")await loadToolAR();
 applyDom();
 let n=0;const iv=setInterval(()=>{ensure();if((document.getElementById("pl-gear")&&document.querySelector(".pl-build"))||++n>40)clearInterval(iv)},250);
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
window.addEventListener("load",()=>{ensure();applyDom()});
try{const mo=new MutationObserver(()=>{if(!document.getElementById("pl-gear")||!document.querySelector(".pl-build"))ensure()});
 mo.observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
/* tool pages render after load: keep translating, and mirror the layout for Arabic */
/* tool-panel RTL stays off until the Arabic dictionary ships with it */
const arDir=()=>{
 document.querySelectorAll(".stage").forEach(st=>{
  st.removeAttribute("dir");
  st.querySelectorAll("textarea,pre,code").forEach(n=>n.setAttribute("dir","auto"));
  st.querySelectorAll("input").forEach(n=>{const ty=(n.type||"text").toLowerCase();
   if(/^(checkbox|radio|range|file|color|button|submit|reset|hidden|image)$/.test(ty))return;
   if(!n.hasAttribute("dir"))n.setAttribute("dir","auto")});
 });
};
let tq=null;
const retranslate=()=>{
 if(state.lang!=="ar"){arDir();return}
 clearTimeout(tq);tq=setTimeout(()=>{try{applyDom();arDir()}catch(e){}},120);
};
try{
 const mo2=new MutationObserver(retranslate);
 mo2.observe(document.body,{childList:true,subtree:true});
}catch(e){}
arDir();
/* recently used, favourites and the per-tool feedback button: one small add-on file */
try{if(!window.__PLX&&document.body){const s=document.createElement("script");s.src="/pl-extra.js?v="+encodeURIComponent(BUILD);s.async=true;document.body.appendChild(s)}}catch(e){}
})();
