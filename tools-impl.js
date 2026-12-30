window.PLTXT=s=>{try{if(document.documentElement.lang!=="ar")return s;const d=window.PL_AR||{};return d[s]||s}catch(e){return s}};
/* piclabs tools - working tools. Each key is a tool slug from tools.js. */
(()=>{
const I=window.IMPL={},$=(s,r=document)=>r.querySelector(s),E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ui=(el,h)=>{el.className="stage live";el.innerHTML=h};
/* the Arabic rules live in arabic-text.js; the fallback keeps a tool usable if it never loads */
const ARA=window.PLAR||{hasArabic:()=>false,hasArabicLetters:()=>false,ORNAMENTS:[],kashida:s=>s,slug:s=>({ar:s,ascii:s}),collator:()=>null,fromPresentation:s=>s,toDigits:s=>s};
const fmt=n=>Number.isFinite(n)?String(+n.toPrecision(10)):(window.PLT?PLT("n/a","غير متاح"):"n/a"),m2=n=>Number.isFinite(n)?(Math.round(n*100)/100).toLocaleString():(window.PLT?PLT("n/a","غير متاح"):"n/a");
const mk=(box,fs)=>{box.innerHTML=fs.map(f=>`<label>${f.l}${f.o?`<select data-k="${f.k}">${f.o.map(o=>`<option value="${E(o)}"${o==f.v?" selected":""}>${E(o)}</option>`).join("")}</select>`:`<input data-k="${f.k}" type="${f.t||(typeof f.v=="number"?"number":"text")}" value="${E(f.v)}" step="any">`}</label>`).join("")};
const vals=(box,fs)=>Object.fromEntries(fs.map(f=>{const e=$(`[data-k="${f.k}"]`,box);return[f.k,typeof f.v=="number"?+e.value:e.value]}));
/* text in, text out. An optional hint(input, result) puts a note under the boxes: it is where a
   style explains, in the page language, what it cannot do for Arabic and what to use instead. */
const text=(fn,hint)=>el=>{ui(el,`<div class="io"><label>Input<textarea id="i" rows="8" spellcheck="false"></textarea></label><label>Result<textarea id="o" rows="8" readonly></textarea></label></div><button id="c">Copy result</button><p class="msg" id="m"></p><div class="arhint" id="h" hidden></div>`);
 const i=$("#i",el),o=$("#o",el),m=$("#m",el),h=$("#h",el);
 const note=v=>{const t=hint?hint(i.value,v):"";h.innerHTML=t||"";h.hidden=!t};
 i.oninput=async()=>{try{const v=await fn(i.value);o.value=v==null?"":v;m.textContent="";note(v)}catch(e){o.value="";h.hidden=true;h.innerHTML="";m.textContent=e.message}};
 $("#c",el).onclick=()=>navigator.clipboard.writeText(o.value).then(()=>m.textContent=PLTXT("Copied."))};
/* fields in, rows out */
const form=(fs,fn,again)=>el=>{ui(el,`<div class="grid" id="fl"></div>${again?'<button id="go">Generate again</button>':""}<dl id="res"></dl>`);
 const box=$("#fl",el),res=$("#res",el);mk(box,fs);
 const run=()=>{try{res.innerHTML=fn(vals(box,fs)).map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("")}catch(e){res.innerHTML=`<dt>Error</dt><dd>${E(e.message)}</dd>`}};
 box.oninput=box.onchange=run;if(again)$("#go",el).onclick=run;run()};
/* ---- text ---- */
const W=s=>s.replace(/([a-z0-9])([A-Z])/g,"$1 $2").split(/[^A-Za-z0-9]+/).filter(Boolean),cap=x=>x[0].toUpperCase()+x.slice(1).toLowerCase();
const T={lowercase:s=>s.toLowerCase(),uppercase:s=>s.toUpperCase(),
"title-case":s=>s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()),"sentence-case":s=>s.toLowerCase().replace(/(^\s*|[.!?]\s+)([a-z])/g,(_,a,b)=>a+b.toUpperCase()),
"camel-case":s=>W(s).map((x,i)=>i?cap(x):x.toLowerCase()).join(""),"pascal-case":s=>W(s).map(cap).join(""),"snake-case":s=>W(s).join("_").toLowerCase(),
"kebab-case":s=>W(s).join("-").toLowerCase(),"constant-case":s=>W(s).join("_").toUpperCase(),"dot-case":s=>W(s).join(".").toLowerCase(),"path-case":s=>W(s).join("/").toLowerCase(),
"slug-generator":s=>s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,""),
"trim-whitespace":s=>s.split("\n").map(x=>x.trim()).join("\n"),"remove-extra-spaces":s=>s.replace(/[ \t]+/g," ").trim(),"remove-empty-lines":s=>s.split("\n").filter(x=>x.trim()).join("\n"),
"remove-duplicate-lines":s=>[...new Set(s.split("\n"))].join("\n"),"sort-lines":s=>{const c=ARA.hasArabic(s)?ARA.collator():null;return s.split("\n").sort((a,b)=>c?c.compare(a,b):a.localeCompare(b,undefined,{numeric:true})).join("\n")},
"reverse-lines":s=>s.split("\n").reverse().join("\n"),"shuffle-lines":s=>{const a=s.split("\n");for(let i=a.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a.join("\n")},
"line-numbers":s=>s.split("\n").map((x,i)=>`${i+1}. ${x}`).join("\n"),"strip-html-tags":s=>s.replace(/<[^>]*>/g,""),"smart-quotes":s=>s.replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"'),
"extract-emails":s=>(s.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g)||[]).join("\n"),"extract-urls":s=>(s.match(/https?:\/\/[^\s<>"']+/g)||[]).join("\n"),
"extract-numbers":s=>(s.match(/-?[0-9\u0660-\u0669\u06F0-\u06F9]+(\.[0-9\u0660-\u0669\u06F0-\u06F9]+)?/g)||[]).join("\n"),
/* \w is Latin-only, so Arabic hashtags and mentions never matched before */
"extract-hashtags":s=>(s.match(/#[\p{L}\p{N}_]+/gu)||[]).join("\n"),"extract-mentions":s=>(s.match(/@[\p{L}\p{N}_]+/gu)||[]).join("\n"),
"url-encoder":encodeURIComponent,"url-decoder":s=>decodeURIComponent(s),"base64":s=>btoa(unescape(encodeURIComponent(s))),"base64-decode":s=>decodeURIComponent(escape(atob(s.trim()))),
"html-entities":s=>E(s).replace(/'/g,"&#39;"),"html-decode":s=>{const t=document.createElement("textarea");t.innerHTML=s;return t.value},
"hex-encoder":s=>[...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,"0")).join(" "),"hex-decoder":s=>new TextDecoder().decode(new Uint8Array((s.match(/[0-9a-f]{2}/gi)||[]).map(h=>parseInt(h,16)))),
"binary-converter":s=>[...new TextEncoder().encode(s)].map(b=>b.toString(2).padStart(8,"0")).join(" "),
"rot13":s=>s.replace(/[a-z]/gi,c=>String.fromCharCode((c<="Z"?90:122)>=(c=c.charCodeAt(0)+13)?c:c-26)),
"json-formatter":s=>JSON.stringify(JSON.parse(s),null,2),"json-minifier":s=>JSON.stringify(JSON.parse(s)),"json-escape":s=>JSON.stringify(s),"json-unescape":s=>JSON.parse(s.trim()),
"json-validator":s=>{JSON.parse(s);return"Valid JSON"},
"json-sort-keys":s=>{const f=v=>Array.isArray(v)?v.map(f):v&&typeof v=="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,f(v[k])])):v;return JSON.stringify(f(JSON.parse(s)),null,2)},
"csv-to-json":s=>{const r=s.trim().split("\n").map(l=>l.split(",").map(c=>c.trim().replace(/^"|"$/g,"")));return JSON.stringify(r.slice(1).map(x=>Object.fromEntries(r[0].map((h,i)=>[h,x[i]]))),null,2)},
"json-to-csv":s=>{const a=JSON.parse(s),k=[...new Set(a.flatMap(Object.keys))],q=v=>`"${String(v??"").replace(/"/g,'""')}"`;return[k.join(","),...a.map(o=>k.map(x=>q(o[x])).join(","))].join("\n")},
"hash-generator":async s=>{const b=new TextEncoder().encode(s),h=async a=>[...new Uint8Array(await crypto.subtle.digest(a,b))].map(x=>x.toString(16).padStart(2,"0")).join("");
 return["SHA-1","SHA-256","SHA-384","SHA-512"].map(async a=>`${a}: ${await h(a)}`).reduce(async(p,c)=>(await p)+(await c)+"\n","")}};
for(const k in T)I[k]=text(T[k]);
/* Arabic has no upper and lower case, so these tools say so instead of quietly returning the
   same text. Latin input keeps the exact behaviour it had. */
const arLinks=()=>`<span class="arhint-links">`+
 `<a href="/tool?t=arabic-ornament">${PLT("Arabic ornament","الزخرفة العربية")}</a>`+
 `<a href="/tool?t=arabic-kashida">${PLT("Kashida stretch","تطويل الكشيدة")}</a>`+
 `<a href="/tool?t=arabic-tashkeel">${PLT("Tashkeel","التشكيل")}</a>`+
 `<a href="/tool?t=arabic-text-frame">${PLT("Frame","إطار النص")}</a></span>`;
const caseNote=v=>ARA.hasArabicLetters(v)?PLT("Arabic letters have no upper and lower case, so only the Latin letters change here. To change how Arabic looks, use:","الحروف العربية ملهاش كبير وصغير، فالأداة دي بتغيّر الحروف اللاتينية بس. لو عايز تغيّر شكل العربي استخدم:")+" "+arLinks():"";
/* a style that only exists for Latin: say which one, in the page language, and point at the
   Arabic styles that really work instead of handing the Arabic back unchanged */
const arNote=(en,ar)=>v=>ARA.hasArabicLetters(v)?PLT(`Arabic letters have no ${en} form in Unicode, so this style only changes the Latin letters. For Arabic, use:`,`الحروف العربية ملهاش شكل «${ar}» في يونيكود، فالشكل ده بيغيّر الحروف اللاتينية بس. للعربي استخدم:`)+ " "+arLinks():"";
["lowercase","uppercase","title-case","sentence-case","camel-case","pascal-case","snake-case","kebab-case","constant-case","dot-case","path-case"].forEach(k=>I[k]=text(T[k],caseNote));
/* a slug from Arabic text keeps the Arabic letters, which browsers encode for the address bar,
   and prints the Latin transliteration on the next line for anyone who needs plain ascii */
I["slug-generator"]=text(s=>{
 if(!ARA.hasArabicLetters(s))return T["slug-generator"](s);
 const r=ARA.slug(s);return r.ar+"\n"+r.ascii;
},v=>ARA.hasArabicLetters(v)?PLT("The first line keeps your Arabic letters, which the browser encodes for the address bar. The second line is the same slug in Latin letters, for older systems.","السطر الأول رابط بحروفك العربية، والمتصفح بيحوّله تلقائيًا في شريط العنوان. السطر التاني نفس الرابط بحروف لاتينية للمواقع القديمة."):"");
/* ---- counters ---- */
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
/* 1 -> one, 2 -> two, 3-10 -> few, 11-99 -> accusative singular, 100+ -> plain singular */
const AP=(n,one,two,few,many,single,suf)=>{n=+n;const t=n===1?one:n===2?two:(n>=3&&n<=10)?n+" "+few:(n>=11&&n<=99)?n+" "+many:n+" "+single;return suf?t+" "+suf:t};
const counts=s=>{
 const w=(s.match(/\S+/g)||[]).length,ar=ARA.hasArabic(s);
 /* Arabic ends a sentence with ؟ or ۔ as well as . ! ? */
 const sentences=(s.match(ar?/[^.!?\u061F\u06D4\u2026]+[.!?\u061F\u06D4\u2026]+/g:/[^.!?]+[.!?]+/g)||[]).length;
 /* Arabic is read a little slower: 180 words a minute against 230 */
 const wpm=ar?180:230;
 return{words:w,chars:s.length,nospace:s.replace(/\s/g,"").length,lines:s?s.split("\n").length:0,sentences,paragraphs:s.split(/\n\s*\n/).filter(x=>x.trim()).length,minutes:w?Math.max(1,Math.ceil(w/wpm)):0}};
const stats=s=>{const n=counts(s);return[["Words",n.words],["Characters",n.chars],["Characters without spaces",n.nospace],["Lines",n.lines],["Sentences",n.sentences],["Paragraphs",n.paragraphs],["Reading time",n.minutes+" min"]]};
const statsAr=s=>{const n=counts(s);return[
 ["الكلمات",AP(n.words,"كلمة واحدة","كلمتان","كلمات","كلمة","كلمة")],
 ["الحروف",AP(n.chars,"حرف واحد","حرفان","أحرف","حرفًا","حرف")],
 ["الحروف بدون مسافات",AP(n.nospace,"حرف واحد","حرفان","أحرف","حرفًا","حرف","بدون مسافات")],
 ["الأسطر",AP(n.lines,"سطر واحد","سطران","أسطر","سطرًا","سطر")],
 ["الجمل",AP(n.sentences,"جملة واحدة","جملتان","جمل","جملة","جملة")],
 ["الفقرات",AP(n.paragraphs,"فقرة واحدة","فقرتان","فقرات","فقرة","فقرة")],
 ["وقت القراءة",AP(n.minutes,"دقيقة واحدة","دقيقتان","دقائق","دقيقة","دقيقة")]]};
const counter=el=>{ui(el,`<label>Your text<textarea id="i" rows="9"></textarea></label><dl class="res2" id="res"></dl>`);
 const r=()=>{const v=$("#i",el).value,rows=isAr()?statsAr(v):stats(v);$("#res",el).innerHTML=rows.map(([k,val])=>`<div><dd${/^[\d.,]+$/.test(String(val))?"":' class="ph"'}>${val}</dd><dt>${k}</dt></div>`).join("")};
 $("#i",el).oninput=r;r()};
["word-counter","character-counter","line-counter","sentence-counter","paragraph-counter","reading-time","text-analyzer"].forEach(k=>I[k]=counter);
/* ---- unit converters ---- */
const U={length:{m:1,km:1e3,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},weight:{kg:1,g:.001,mg:1e-6,t:1e3,lb:.45359237,oz:.028349523},
area:{"m²":1,"km²":1e6,ha:1e4,"ft²":.09290304,acre:4046.8564},volume:{l:1,ml:.001,"m³":1e3,gal:3.785411784,"fl oz":.0295735},speed:{"m/s":1,"km/h":1/3.6,mph:.44704,kn:.514444},
bytes:{B:1,KB:1024,MB:1048576,GB:2**30,TB:2**40}},TC={C:[x=>x,x=>x],F:[x=>(x-32)*5/9,c=>c*9/5+32],K:[x=>x-273.15,c=>c+273.15]};
const conv=cat=>form([{k:"v",l:"Value",v:1},{k:"f",l:"From",v:cat=="temperature"?"C":Object.keys(U[cat])[0],o:cat=="temperature"?Object.keys(TC):Object.keys(U[cat])}],x=>cat=="temperature"?Object.keys(TC).map(u=>[u,fmt(TC[u][1](TC[x.f][0](x.v)))]):Object.keys(U[cat]).map(u=>[u,fmt(x.v*U[cat][x.f]/U[cat][u])]));
for(const c of["length","weight","area","volume","speed","bytes","temperature"])I[(c=="bytes"?"bytes":c)+"-converter"]=conv(c);
const ALL=Object.assign({},...Object.values(U));
I["unit-converter"]=form([{k:"v",l:"Value",v:1},{k:"f",l:"From",v:"km",o:[...Object.keys(ALL)]}],x=>{const c=Object.keys(U).find(k=>x.f in U[k]);return Object.keys(U[c]).map(u=>[u,fmt(x.v*U[c][x.f]/U[c][u])])});
/* ---- calculators ---- */
const N=(k,l,v)=>({k,l,v}),P="Percent";
Object.assign(I,{
"percentage-calculator":form([N("a","Percent",10),N("b","Of value",200)],x=>[[`${x.a}% of ${x.b}`,fmt(x.a*x.b/100)],[`${x.a} is what % of ${x.b}`,fmt(x.a/x.b*100)+"%"]]),
"percentage-change":form([N("a","From",100),N("b","To",125)],x=>[["Change",fmt((x.b-x.a)/x.a*100)+"%"],["Difference",fmt(x.b-x.a)]]),
"discount-calculator":form([N("p","Price",100),N("d","Discount %",20)],x=>[["Final price",m2(x.p*(1-x.d/100))],["You save",m2(x.p*x.d/100)]]),
"tip-calculator":form([N("b","Bill",80),N("t","Tip %",15),N("n","People",2)],x=>[["Tip",m2(x.b*x.t/100)],["Total",m2(x.b*(1+x.t/100))],["Each pays",m2(x.b*(1+x.t/100)/x.n)]]),
"vat-calculator":form([N("a","Amount",100),N("r","Tax rate %",15),{k:"m",l:"Mode",v:"add tax",o:["add tax","remove tax"]}],x=>{const g=x.m=="add tax"?x.a*(1+x.r/100):x.a,n=x.m=="add tax"?x.a:x.a/(1+x.r/100);return[["Net",m2(n)],["Tax",m2(g-n)],["Gross",m2(g)]]}),
"profit-margin":form([N("c","Cost",60),N("p","Price",100)],x=>[["Profit",m2(x.p-x.c)],["Margin",fmt((x.p-x.c)/x.p*100)+"%"],["Markup",fmt((x.p-x.c)/x.c*100)+"%"]]),
"markup-calculator":form([N("c","Cost",60),N("m","Markup %",50)],x=>[["Selling price",m2(x.c*(1+x.m/100))],["Profit",m2(x.c*x.m/100)]]),
"roi-calculator":form([N("i","Invested",1000),N("r","Returned",1300)],x=>[["ROI",fmt((x.r-x.i)/x.i*100)+"%"],["Profit",m2(x.r-x.i)]]),
"ctr-calculator":form([N("i","Impressions",10000),N("c","Clicks",250)],x=>[["CTR",fmt(x.c/x.i*100)+"%"]]),
"cpc-calculator":form([N("s","Spend",100),N("c","Clicks",250)],x=>[["CPC",m2(x.s/x.c)]]),
"cpm-calculator":form([N("s","Spend",100),N("i","Impressions",50000)],x=>[["CPM",m2(x.s/x.i*1000)]]),
"conversion-rate":form([N("v","Visitors",5000),N("c","Conversions",150)],x=>[["Conversion rate",fmt(x.c/x.v*100)+"%"]]),
"roas-calculator":form([N("r","Revenue",5000),N("s","Ad spend",1000)],x=>[["ROAS",fmt(x.r/x.s)+"x"]]),
"simple-interest":form([N("p","Principal",1000),N("r","Rate % / year",5),N("y","Years",3)],x=>[["Interest",m2(x.p*x.r/100*x.y)],["Total",m2(x.p*(1+x.r/100*x.y))]]),
"compound-interest":form([N("p","Principal",1000),N("r","Rate % / year",5),N("y","Years",10),N("m","Monthly deposit",100)],x=>{const i=x.r/1200,n=x.y*12;return[["Future value",m2(x.p*(1+i)**n+(i?x.m*(((1+i)**n-1)/i):x.m*n))],["Total deposited",m2(x.p+x.m*n)]]}),
"break-even-calculator":form([N("f","Fixed costs",5000),N("p","Price per unit",25),N("v","Variable cost per unit",10)],x=>[["Break-even units",Math.ceil(x.f/(x.p-x.v))],["Break-even revenue",m2(Math.ceil(x.f/(x.p-x.v))*x.p)]]),
"rule-of-72":form([N("r","Annual return %",7)],x=>[["Years to double",fmt(72/x.r)]]),
"bmi-calculator":form([N("w","Weight (kg)",70),N("h","Height (cm)",175)],x=>{const b=x.w/(x.h/100)**2;return[["BMI",fmt(Math.round(b*10)/10)],["Range",b<18.5?"Under 18.5":b<25?"18.5 to 24.9":b<30?"25 to 29.9":"30 or more"]]}),
"age-calculator":form([{k:"d",l:"Birth date",v:"2000-01-01",t:"date"}],x=>{const b=new Date(x.d),n=new Date();let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}const _arAge=(()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}})();return[["Age",_arAge?`${y} سنة، ${m} شهر، ${d} يوم`:`${y} years, ${m} months, ${d} days`],["Days lived",Math.floor((n-b)/864e5)]]}),
"date-difference":form([{k:"a",l:"From",v:"2026-01-01",t:"date"},{k:"b",l:"To",v:"2026-12-31",t:"date"}],x=>{const d=Math.round((new Date(x.b)-new Date(x.a))/864e5);return[["Days",d],["Weeks",fmt(d/7)]]}),
"unix-timestamp":form([{k:"t",l:"Unix seconds, or a date",v:String(Math.floor(Date.now()/1e3))}],x=>{const d=/^-?\d+$/.test(x.t.trim())?new Date(+x.t*1e3):new Date(x.t);if(isNaN(d))throw Error("Not a valid timestamp or date");return[["ISO 8601",d.toISOString()],["Local",d.toString()],["Unix seconds",Math.floor(d/1e3)]]}),
/* ---- generators ---- */
"uuid-generator":form([N("n","How many",5)],x=>Array.from({length:Math.min(x.n,100)},()=>["UUID v4",crypto.randomUUID()]),1),
"random-number":form([N("a","Min",1),N("b","Max",100),N("n","How many",5)],x=>Array.from({length:Math.min(x.n,100)},()=>["Number",x.a+crypto.getRandomValues(new Uint32Array(1))[0]%(x.b-x.a+1)]),1),
"password-generator":form([N("l","Length",16),{k:"u",l:"Uppercase",v:"yes",o:["yes","no"]},{k:"d",l:"Digits",v:"yes",o:["yes","no"]},{k:"s",l:"Symbols",v:"yes",o:["yes","no"]}],x=>{const a="abcdefghijklmnopqrstuvwxyz"+(x.u=="yes"?"ABCDEFGHIJKLMNOPQRSTUVWXYZ":"")+(x.d=="yes"?"0123456789":"")+(x.s=="yes"?"!@#$%^&*()-_=+[]{}":""),r=crypto.getRandomValues(new Uint32Array(Math.min(x.l,128)));return[["Password",[...r].map(n=>a[n%a.length]).join("")],["Entropy",Math.round(r.length*Math.log2(a.length))+" bits"]]},1)});
I["random-string"]=I["nanoid-generator"]=I["secret-generator"]=form([N("l","Length",24)],x=>[["Random string",[...crypto.getRandomValues(new Uint8Array(Math.min(x.l,256)))].map(b=>"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-"[b%64]).join("")]],1);
/* ---- images (canvas) ---- */
const cv=(w,h)=>Object.assign(document.createElement("canvas"),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
const zipLib=async()=>{if(window.JSZip)return window.JSZip;for(const src of ["/vendor/jszip/jszip.min.js","https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"]){try{await new Promise((ok,no)=>{const sc=document.createElement("script");sc.src=src;sc.onload=ok;sc.onerror=()=>no(Error("no"));document.head.append(sc)});if(window.JSZip)return window.JSZip}catch(e){}}throw Error("Could not load the ZIP engine. Check your connection.")};
const img=(fs,proc,opts={})=>el=>{ui(el,`<label>Choose images<input type="file" id="f" accept="image/*" multiple></label><div class="grid" id="fl"></div><button id="go" disabled>Process</button><div class="outs" id="out"></div>`);
 const box=$("#fl",el),out=$("#out",el);mk(box,fs);
 /* a slider shows its value right in the label */
 box.querySelectorAll('input[type=range]').forEach(r=>{const lab=r.closest("label");const b=document.createElement("b");b.className="pl-rangeval";b.setAttribute("data-noi18n","");b.textContent=r.value;b.style.marginLeft="4px";lab.insertBefore(b,r);r.addEventListener("input",()=>{b.textContent=r.value})});
 /* presets fill the other fields, then the preview re-runs */
 const prSel=opts.presets?box.querySelector('[data-k="pr"]'):null;
 if(prSel)prSel.addEventListener("change",()=>{const c=opts.presets[prSel.value];if(!c)return;Object.keys(c).forEach(k=>{const i=box.querySelector(`[data-k="${k}"]`);if(i){i.value=c[k];i.dispatchEvent(new Event("input",{bubbles:true}))}})});
 /* on the Arabic site the option texts are Arabic, the values stay English */
 const localize=()=>{if(!/^ar/.test(document.documentElement.lang||""))return;
  const M={"pr":{Custom:"مخصص",WhatsApp:"واتساب",Web:"ويب",Email:"إيميل",Small:"صغير"},"o":{"WebP (keeps transparency)":"WebP (بيحافظ على الشفافية)"}};
  Object.keys(M).forEach(k=>{const sel=box.querySelector(`[data-k="${k}"]`);if(!sel)return;sel.setAttribute("data-noi18n","");
   [...sel.options].forEach(o=>{if(M[k][o.value])o.textContent=M[k][o.value]})})};
 localize();
 const applyHide=()=>{if(!opts.hideWhen)return;const hide=opts.hideWhen(vals(box,fs));Object.keys(hide).forEach(k=>{const i=box.querySelector(`[data-k="${k}"]`);if(i){const l=i.closest("label");if(l)l.style.display=hide[k]?"none":""}})};
 /* the card itself takes a drop, and a pasted image goes in the same way */
 const fin=$("#f",el),go=$("#go",el);
 const gate=()=>{go.disabled=!fin.files.length};
 const take=list=>{const files=[...list].filter(f=>/^image\//.test(f.type));if(!files.length)return;
  const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));fin.files=dt.files;
  fin.dispatchEvent(new Event("change",{bubbles:true}));gate()};
 const hint=document.createElement("p");hint.className="pl-drop-hint";hint.setAttribute("data-noi18n","");
 hint.textContent=(typeof PLTL==="function")?PLTL("or drop images here, or paste one (Ctrl/\u2318 + V)","أو اسحب الصور هنا، أو الصق صورة (Ctrl/\u2318 + V)"):"or drop images here";
 const firstLab=el.querySelector("label");if(firstLab)firstLab.insertAdjacentElement("afterend",hint);
 gate();
 ["dragenter","dragover"].forEach(ev=>el.addEventListener(ev,e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files")){e.preventDefault();el.classList.add("is-over")}}));
 ["dragleave","dragend","drop"].forEach(ev=>el.addEventListener(ev,()=>el.classList.remove("is-over")));
 el.addEventListener("drop",e=>{if(!e.dataTransfer)return;e.preventDefault();take(e.dataTransfer.files)});
 el.addEventListener("paste",e=>{if(!e.clipboardData)return;const files=[...(e.clipboardData.files||[])];if(files.length){e.preventDefault();take(files)}});
 /* the image and every settings change re-run on their own, so the result is on screen
    without hunting for the Process button; the button stays for the explicit path */
 let t=null;const kick=()=>{clearTimeout(t);t=setTimeout(()=>{if($("#f",el).files.length)run()},220)};
 const run=async()=>{const v=vals(box,fs);out.innerHTML="";const files=[...$("#f",el).files];if(!files.length)return out.textContent=PLTXT("Pick at least one image first.");
  const pairs=[];
  for(const f of files){const bm=await createImageBitmap(f),{c,mime,ext}=proc(bm,v),b=await new Promise(r=>c.toBlob(r,mime,(v.q||92)/100)),a=document.createElement("a");
   const pct=f.size?Math.round((1-b.size/f.size)*100):0;
   a.href=URL.createObjectURL(b);a.download=f.name.replace(/\.[^.]+$/,"")+"."+ext;
   a.textContent=PLT("Download ","تحميل ")+`${a.download} (${Math.round(b.size/1024)} KB`+(pct>0?`, ${pct}% ${PLT("smaller","أصغر")}`:"")+")";
   out.append(a);pairs.push([a.download,b])}
  if(pairs.length>1){const z=document.createElement("a");z.href="#";z.className="pl-zip";z.textContent=PLT("Download all as ZIP","تحميل الكل ZIP");
   z.onclick=async e=>{e.preventDefault();const was=z.textContent;z.textContent=PLT("Zipping…","جاري الضغط…");try{const Z=await zipLib(),zip=new Z();pairs.forEach(([n,b])=>zip.file(n,b));const blob=await zip.generateAsync({type:"blob"}),u=URL.createObjectURL(blob),d=document.createElement("a");d.href=u;d.download="piclabs-images.zip";d.click()}catch(err){z.textContent=err.message}finally{z.textContent=was}};
   out.append(z)}};
 go.onclick=run;fin.onchange=()=>{gate();kick()};box.oninput=box.onchange=()=>{applyHide();kick()};applyHide()};
const draw=(bm,w,h,mime)=>{const c=cv(w,h),x=c.getContext("2d");if(mime=="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}x.drawImage(bm,0,0,c.width,c.height);return[c,x]};
const EXT={"image/png":"png","image/jpeg":"jpg","image/webp":"webp"},Q={k:"q",l:"Quality",v:85,t:"range"};
const to=mime=>(bm,v)=>({c:draw(bm,bm.width,bm.height,mime)[0],mime,ext:EXT[mime]});
Object.assign(I,{"png-to-jpg":img([Q],to("image/jpeg")),"webp-to-jpg":img([Q],to("image/jpeg")),"jpg-to-png":img([],to("image/png")),"webp-to-png":img([],to("image/png")),"gif-to-png":img([],to("image/png")),"bmp-to-png":img([],to("image/png")),"avif-to-png":img([],to("image/png")),"avif-to-jpg":img([Q],to("image/jpeg")),"jpg-to-webp":img([Q],to("image/webp")),"png-to-webp":img([Q],to("image/webp")),
"image-convert":img([{k:"t",l:"Convert to",v:"jpeg",o:["jpeg","png","webp"]},Q],(bm,v)=>to("image/"+v.t)(bm,v),{hideWhen:v=>({q:v.t=="png"})}),
"image-compress":img([{k:"pr",l:"Preset",v:"Custom",o:["Custom","WhatsApp","Web","Email","Small"]},Q,N("w","Max width (px)",1920),{k:"o",l:"Output",v:"JPEG",o:["JPEG","WebP (keeps transparency)"]}],(bm,v)=>{const s=Math.min(1,v.w/bm.width),mime=v.o.indexOf("WebP")==0?"image/webp":"image/jpeg";return{c:draw(bm,bm.width*s,bm.height*s,mime)[0],mime,ext:mime=="image/webp"?"webp":"jpg"}},{presets:{WhatsApp:{q:80,w:1600},Web:{q:82,w:1920},Email:{q:75,w:1280},Small:{q:65,w:1000}}}),
"image-resize":img([N("w","Width (px)",800),N("h","Height (px, 0 = keep ratio)",0)],(bm,v)=>({c:draw(bm,v.w,v.h||bm.height*v.w/bm.width,"image/png")[0],mime:"image/png",ext:"png"})),
"image-rotate":img([{k:"a",l:"Rotate",v:"90",o:["90","180","270"]},{k:"f",l:"Flip",v:"none",o:["none","horizontal","vertical"]}],(bm,v)=>{const q=v.a%180,c=cv(q?bm.height:bm.width,q?bm.width:bm.height),x=c.getContext("2d");x.translate(c.width/2,c.height/2);x.rotate(v.a*Math.PI/180);x.scale(v.f=="horizontal"?-1:1,v.f=="vertical"?-1:1);x.drawImage(bm,-bm.width/2,-bm.height/2);return{c,mime:"image/png",ext:"png"}})});
I["image-flip"]=img([{k:"f",l:"Flip",v:"horizontal",o:["horizontal","vertical"]}],(bm,v)=>{const c=cv(bm.width,bm.height),x=c.getContext("2d");x.scale(v.f=="horizontal"?-1:1,v.f=="vertical"?-1:1);x.drawImage(bm,v.f=="horizontal"?-bm.width:0,v.f=="vertical"?-bm.height:0);return{c,mime:"image/png",ext:"png"}});
const px=f=>img([],(bm)=>{const[c,x]=draw(bm,bm.width,bm.height,"image/png"),d=x.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){const[r,g,b]=f(a[i],a[i+1],a[i+2]);a[i]=r;a[i+1]=g;a[i+2]=b}x.putImageData(d,0,0);return{c,mime:"image/png",ext:"png"}});
Object.assign(I,{"grayscale-image":px((r,g,b)=>{const y=.299*r+.587*g+.114*b;return[y,y,y]}),"invert-image":px((r,g,b)=>[255-r,255-g,255-b]),"sepia-filter":px((r,g,b)=>[Math.min(255,.393*r+.769*g+.189*b),Math.min(255,.349*r+.686*g+.168*b),Math.min(255,.272*r+.534*g+.131*b)])});
window.H={text,form,E,fmt,m2,N,mk,vals,ui,img,cv,draw,arLinks,arNote,caseNote,ARA};
/* one place for user-facing status text: the page language decides, not the call site */
const _AR=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
window.PLT=(en,ar)=>_AR()?ar:en;
/* browser-thrown errors (media, storage) are DOMExceptions: name them, never show Chrome's text */
const _ENAMES={EncodingError:["That file could not be read. Try WAV or MP3.","الملف ده مش مقروء. جرّب WAV أو MP3."],
 NotFoundError:["No microphone or camera is available.","مفيش ميكروفون أو كاميرا متاحة."],
 NotAllowedError:["The browser blocked access to the camera or microphone.","المتصفح منع الوصول للكاميرا أو الميكروفون."],
 NotReadableError:["The device is busy in another app.","الجهاز مشغول في تطبيق تاني."],
 AbortError:["The operation was stopped.","العملية اتوقفت."],
 SecurityError:["The browser blocked this for security reasons.","المتصفح منع العملية لأسباب أمنية."],
 NotSupportedError:["This format is not supported by the browser.","المتصفح مش بيدعم الصيغة دي."],
 QuotaExceededError:["There is not enough space left on the device.","المساحة على الجهاز مش كفاية."]};
window.PLE=e=>{
 const ar=_AR(), pre=ar?"خطأ: ":"Error: ";
 const nm=e&&e.name, msg=(e&&e.message)||"";
 if(nm&&_ENAMES[nm])return pre+_ENAMES[nm][ar?1:0];
 const f=window.PLSET&&(window.PLSET.TT||window.PLSET.T), dict=f?f(msg):null;
 return pre+((ar&&dict)||msg||(ar?"حصلت مشكلة.":"Something went wrong."));
};
})();
