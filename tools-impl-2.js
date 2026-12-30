const _ar=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
/* piclabs tools - batch 2: more text, dev, design, finance and math tools */
(()=>{
const{text,form,E,fmt:f,m2:m,N,arNote,arLinks,caseNote,ARA}=window.H,I=window.IMPL,S=(k,l,v,o)=>({k,l,v,o}),D=s=>new Date(s),R=Object.assign;
/* colour fields: validate before the maths, so a typo never reaches the user as rgb(NaN, …) */
const L=(en,ar)=>PLT(en,ar);
const BADC=()=>L("That is not a valid colour. Use #RRGGBB.","اللون لازم يكون بصيغة #RRGGBB.");
const col=v=>{const s=String(v==null?"":v).trim();if(!/^#?(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(s))throw Error(BADC());return s};
const rows=(o)=>Object.entries(o);
/* ---- fancy text ---- */
const cp=(u,l)=>s=>[...s].map(c=>/[A-Z]/.test(c)?String.fromCodePoint(u+c.charCodeAt(0)-65):/[a-z]/.test(c)?String.fromCodePoint(l+c.charCodeAt(0)-97):c).join("");
const mp=(a,b)=>s=>[...s].map(c=>{const i=a.indexOf(c.toLowerCase());return i<0?c:[...b][i]}).join("");
const MZ={};"A.-B-...C-.-.D-..E.F..-.G--.H....I..J.---K-.-L.-..M--N-.O---P.--.Q--.-R.-.S...T-U..-V...-W.--X-..-Y-.--Z--..0-----1.----2..---3...--4....-5.....6-....7--...8---..9----.".replace(/([A-Z0-9])([.-]+)/g,(_,a,b)=>(MZ[a]=b,""));
const nw=n=>{const a="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "),b="  twenty thirty forty fifty sixty seventy eighty ninety".split(" ");n=Math.floor(n);
 if(n<20)return a[n];if(n<100)return b[n/10|0]+(n%10?"-"+a[n%10]:"");if(n<1e3)return a[n/100|0]+" hundred"+(n%100?" and "+nw(n%100):"");
 for(const[v,w]of[[1e12,"trillion"],[1e9,"billion"],[1e6,"million"],[1e3,"thousand"]])if(n>=v)return nw(n/v)+" "+w+(n%v?" "+nw(n%v):"")};
const flat=(v,p="",o={})=>{if(v&&typeof v=="object")for(const k in v)flat(v[k],p?p+"."+k:k,o);else o[p]=v;return o};
const ts=(v,i="")=>Array.isArray(v)?(v.length?ts(v[0],i):"unknown")+"[]":v&&typeof v=="object"?"{\n"+Object.entries(v).map(([k,x])=>`${i}  ${k}: ${ts(x,i+"  ")};`).join("\n")+`\n${i}}`:v===null?"null":typeof v;
const b64u=p=>JSON.parse(decodeURIComponent(escape(atob(p.replace(/-/g,"+").replace(/_/g,"/")))));
const hex=c=>{c=col(c).replace("#","");if(c.length==3)c=[...c].map(x=>x+x).join("");return[0,2,4].map(i=>parseInt(c.substr(i,2),16))};
const lum=([r,g,b])=>[r,g,b].map(c=>(c/=255)<=.03928?c/12.92:((c+.055)/1.055)**2.4).reduce((a,c,i)=>a+c*[.2126,.7152,.0722][i],0);
const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),n=Math.min(r,g,b),l=(M+n)/2,d=M-n;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=M==r?((g-b)/d)%6:M==g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return`hsl(${Math.round(h)}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`};
const ntoa=n=>[24,16,8,0].map(s=>n>>>s&255).join("."),aton=s=>s.trim().split(".").reduce((a,b)=>a*256+ +b,0);
const pay=x=>{const i=x.r/1200,n=x.y*12,p=i?x.p*i/(1-(1+i)**-n):x.p/n;return[["Monthly payment",m(p)],["Total paid",m(p*n)],["Total interest",m(p*n-x.p)]]};
const words="able acid aged also area army away baby back ball band bank base bath bear beat bell bird blue boat bold bone book born bowl busy cake calm camp card care cash city clay club coal coat cold cook cool corn dark dawn deer desk dust east edge face farm fast fire fish flag fork frog gate gift glad gold hall hand hill home hope idea iron jazz keen kind lake lamp leaf lime lion maple moon nest note oak pine rain road rose sand ship snow star tree wave wind wolf zone".split(" ");
const rnd=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n,bytes=n=>crypto.getRandomValues(new Uint8Array(Math.min(n,256)));
const dt=s=>Math.round(s/864e5);
/* aspect ratio: one-click presets, and the exact value shown next to the rounded one, so a
   half-pixel difference is visible instead of hidden behind a tidy whole number. */
const ARP=[["16:9",1920,1080,"16:9"],["4:5",1080,1350,"4:5"],["1:1",1080,1080,"1:1"],["passport",400,600,"Passport 4x6 cm"]];
const exNum=n=>{if(!Number.isFinite(n))return "";const s=Math.abs(n)>=1e9?n.toFixed(2):n.toFixed(6);return s.replace(/\.?0+$/,"")||"0"};
const aspectTool=el=>{
  const lbl=(a,b)=>L(a,b);
  el.className="stage live";
  el.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 14px" id="arp">${ARP.map(p=>`<button type="button" data-p="${p[0]}">${p[0]==="passport"?lbl("Passport 4x6 cm","جواز سفر 4x6 سم"):p[3]}</button>`).join("")}</div>
  <div class="grid" id="fl">
    <label>${lbl("Width","العرض")}<input data-k="w" type="number" step="any" value="1920"></label>
    <label>${lbl("Height","الارتفاع")}<input data-k="h" type="number" step="any" value="1080"></label>
    <label>${lbl("New width","العرض الجديد")}<input data-k="n" type="number" step="any" value="1280"></label>
  </div><dl id="res"></dl>
  <p style="margin:10px 0 0;color:var(--mute);font-size:.82rem;line-height:1.6">${lbl("The exact value sits next to the rounded one: if they differ, the rounded height is off by part of a pixel. A passport photo is 4x6 cm, the same 2:3 shape as 400x600 px.","القيمة الدقيقة جنب الرقم المدوّر: لو في فرق، يبقى الارتفاع المدوّر ناقص أو زايد جزء من البكسل. صورة الجواز 4x6 سم، ودي نفس نسبة 2:3 زي 400x600 بكسل.")}</p>`;
  const wIn=el.querySelector('[data-k="w"]'),hIn=el.querySelector('[data-k="h"]'),nIn=el.querySelector('[data-k="n"]'),res=el.querySelector("#res");
  const run=()=>{
    const w=+wIn.value,h=+hIn.value,n=+nIn.value;
    if(!(w>0)||!(h>0)){res.innerHTML=`<dt>${lbl("Error","خطأ")}</dt><dd>${lbl("Width and height must be more than zero.","العرض والارتفاع لازم يكونوا أكبر من صفر.")}</dd>`;return}
    const rows=[];
    if(Number.isInteger(w)&&Number.isInteger(h)){const g=(a,b)=>b?g(b,a%b):a,d=g(w,h);rows.push([lbl("Ratio","النسبة"),`${w/d}:${h/d}`])}
    rows.push([lbl("Ratio as a number","النسبة كرقم"),exNum(w/h)]);
    const eh=n*h/w,r=Math.round(eh);
    rows.push([lbl("New height","الارتفاع الجديد"),r+" px"]);
    rows.push([lbl("Exact new height","الارتفاع الجديد بالظبط"),exNum(eh)+" px"]);
    const diff=eh-r;
    if(Math.abs(diff)>1e-9)rows.push([lbl("Difference","الفرق"),(diff>0?"+":"")+exNum(diff)+" px"]);
    rows.push([lbl("Size","المقاس"),`${w} x ${h}`]);
    res.innerHTML=rows.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
  };
  el.querySelector("#arp").addEventListener("click",ev=>{
    const b=ev.target.closest("button[data-p]");if(!b)return;
    const p=ARP.find(x=>x[0]===b.dataset.p);if(!p)return;
    wIn.value=p[1];hIn.value=p[2];nIn.value=p[1];run();
  });
  [wIn,hIn,nIn].forEach(i=>{i.oninput=run;i.onchange=run});
  run();
};
R(I,{
/* text styles. Unicode has no Arabic bold, italic, script, circled, small-caps or upside-down
   letters, so each of those carries a note for Arabic input that says so in the page language
   and links the Arabic styles that do work. Latin output is exactly what it was before. */
"bold-text-generator":text(cp(0x1D400,0x1D41A),arNote("bold","عريض")),"italic-text-generator":text(cp(0x1D63C,0x1D656),arNote("italic","مائل")),"cursive-text-generator":text(cp(0x1D4D0,0x1D4EA),arNote("script","كورسيف")),"bubble-text":text(cp(0x24B6,0x24D0),arNote("circled","دواير")),
"small-caps-text":text(mp("abcdefghijklmnopqrstuvwxyz","ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ"),arNote("small-caps","حروف صغيرة")),"upside-down-text":text(s=>[...mp("abcdefghijklmnopqrstuvwxyz","ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz")(s)].reverse().join(""),v=>ARA.hasArabicLetters(v)?PLT("Unicode has no upside-down Arabic letters, so the Arabic here is only reversed, not flipped. For a deliberate reversal use Arabic Mirror Text.","يونيكود مفيهوش حروف عربية مقلوبة، فاللي حصل هنا إن ترتيب الحروف اتعكس بس، مش قلب. لو عايز تعكس العربي بشكل مقصود استخدم «نص عربي معكوس».")+" "+arLinks():""),
/* a combining strike crosses an Arabic letter the same way it crosses a Latin one, so this
   style needs no note: it really does change Arabic text */
"strikethrough-text":text(s=>[...s].map(c=>c+"\u0336").join("")),
/* for Arabic the generator shows the styles that work on Arabic instead of four Latin alphabets */
"fancy-text-generator":text(s=>{
 if(!ARA.hasArabicLetters(s))return [["Bold",cp(0x1D400,0x1D41A)],["Italic",cp(0x1D63C,0x1D656)],["Script",cp(0x1D4D0,0x1D4EA)],["Bubble",cp(0x24B6,0x24D0)]].map(([n,g])=>g(s)).join("\n");
 const lines=s.split("\n").map(l=>l.trim()).filter(Boolean),out=[];
 for(const o of ARA.ORNAMENTS)out.push(lines.map(l=>o.wrap(l)).join("\n"));
 out.push(ARA.kashida(s,2));
 return out.join("\n");
},v=>ARA.hasArabicLetters(v)?PLT("Those lines are the styles that work on Arabic: ornaments and a kashida stretch. Tashkeel, Arabic-Indic digits, frames and mirroring have their own tools.","الأسطر دي هي الأشكال اللي بتشتغل مع العربي: زخارف وتطويل بالكشيدة. التشكيل والأرقام الهندية والإطارات والعكس ليهم أدوات لوحدهم.")+" "+arLinks():""),
"case-converter":text(s=>["UPPER: "+s.toUpperCase(),"lower: "+s.toLowerCase(),"Title: "+s.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()),"snake_case: "+s.trim().split(/\s+/).join("_").toLowerCase(),"kebab-case: "+s.trim().split(/\s+/).join("-").toLowerCase()].join("\n"),caseNote),
"morse-code":text(s=>/^[.\-\/ ]+$/.test(s.trim())&&s.trim()?s.trim().split(/ +/).map(c=>c=="/"?" ":Object.keys(MZ).find(k=>MZ[k]==c)||"?").join(""):[...s.toUpperCase()].map(c=>c==" "?"/":MZ[c]||"").filter(Boolean).join(" ")),
"ascii-converter":text(s=>[...new TextEncoder().encode(s)].join(" ")),"octal-converter":text(s=>[...new TextEncoder().encode(s)].map(b=>b.toString(8)).join(" ")),
"code-point-converter":text(s=>[...s].map(c=>"U+"+c.codePointAt(0).toString(16).toUpperCase().padStart(4,"0")).join(" ")),"unicode-converter":text(s=>[...s].map(c=>c.charCodeAt(0)>127?"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"):c).join("")),
"hashtag-formatter":text(s=>[...new Set(s.split(/[\s,]+/).filter(Boolean).map(w=>"#"+w.replace(/^#/,"").replace(/[^\p{L}\p{N}]/gu,"")))].join(" ")),
"line-break-formatter":text(s=>s.replace(/\n\n/g,"\n\u2800\n")),"caption-formatter":text(s=>s.replace(/\n\n/g,"\n\u2800\n")),
"thread-splitter":text(s=>{const o=[];let c="";for(const w of s.split(/\s+/)){if((c+" "+w).length>265){o.push(c);c=w}else c=c?c+" "+w:w}if(c)o.push(c);return o.map((x,i)=>`${x} (${i+1}/${o.length})`).join("\n\n")}),
"social-character-counter":text(s=>[["X / Twitter",280],["Instagram caption",2200],["LinkedIn post",3000],["TikTok caption",2200],["SMS segment",160],["SEO title",60],["Meta description",160]].map(([n,l])=>`${n}: ${[...s].length}/${l}${[...s].length>l?" (over)":""}`).join("\n")),
"random-picker":text(s=>{const a=s.split("\n").filter(x=>x.trim());return a.length?a[rnd(a.length)]:""}),
"markdown-to-html":text(s=>E(s).replace(/^### (.*)$/gm,"<h3>$1</h3>").replace(/^## (.*)$/gm,"<h2>$1</h2>").replace(/^# (.*)$/gm,"<h1>$1</h1>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/`(.+?)`/g,"<code>$1</code>").replace(/\[(.+?)\]\((https?:[^)]+)\)/g,'<a href="$2">$1</a>').replace(/^[-*] (.*)$/gm,"<li>$1</li>").replace(/\n{2,}/g,"\n")),
/* dev */
"jwt-decoder":text(s=>{const parts=String(s).trim().split(".");const BADJ=()=>L("That is not a JWT (it should have three dot-separated parts).","ده مش JWT (لازم 3 أجزاء مفصولة بنقط).");if(parts.length<2||!parts[0]||!parts[1])throw Error(BADJ());const[h,p]=parts;let hd,pl;try{hd=b64u(h);pl=b64u(p)}catch(e){throw Error(BADJ())}if(!hd||typeof hd!=="object")throw Error(BADJ());return"Header\n"+JSON.stringify(hd,null,2)+"\n\nPayload\n"+JSON.stringify(pl,null,2)+(pl&&pl.exp?"\n\nExpires: "+new Date(pl.exp*1e3).toISOString():"")}),
"sql-minifier":text(s=>s.replace(/--.*$/gm,"").replace(/\s+/g," ").trim()),"css-minifier":text(s=>s.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{};:,>])\s*/g,"$1").replace(/;}/g,"}").trim()),
"html-minifier":text(s=>s.replace(/<!--[\s\S]*?-->/g,"").replace(/>\s+</g,"><").replace(/\s{2,}/g," ").trim()),
"xml-validator":text(s=>{const d=new DOMParser().parseFromString(s,"application/xml"),e=d.querySelector("parsererror");if(e)throw Error(e.textContent.split("\n")[0]);return"Well-formed XML"}),
"json-flatten":text(s=>JSON.stringify(flat(JSON.parse(s)),null,2)),"json-to-typescript":text(s=>"interface Root "+ts(JSON.parse(s))),
"json-unflatten":text(s=>{const o={};for(const[k,v]of Object.entries(JSON.parse(s))){let c=o;const p=k.split(".");p.slice(0,-1).forEach(x=>c=c[x]??={});c[p.at(-1)]=v}return JSON.stringify(o,null,2)}),
"query-string-parser":text(s=>[...new URLSearchParams(s.trim().replace(/^.*\?/,""))].map(([k,v])=>`${k} = ${v}`).join("\n")),
"url-parser":text(s=>{const u=new URL(s.trim());return rows({Protocol:u.protocol,Host:u.host,Path:u.pathname,Query:u.search,Fragment:u.hash}).map(([k,v])=>`${k}: ${v}`).join("\n")}),
"regex-tester":form([S("p","Pattern","(\\w+)@(\\w+)\\.com"),S("fl","Flags","g"),S("t","Text","hi a@b.com and c@d.com")],x=>{const a=[...x.t.matchAll(new RegExp(x.p,x.fl.includes("g")?x.fl:x.fl+"g"))];return a.length?a.map((v,i)=>[`Match ${i+1} at ${v.index}`,[v[0],...v.slice(1).map((g,j)=>`$${j+1}=${g}`)].join("   ")]):[["Matches","none"]]}),
"chmod-calculator":form([S("o","Octal","755")],x=>[["Symbolic",[...x.o.padStart(3,"0").slice(-3)].map(d=>"rwx".split("").map((c,i)=>d>>(2-i)&1?c:"-").join("")).join("")],["Command","chmod "+x.o+" file"]]),
"ip-converter":form([S("a","IPv4","192.168.1.10")],x=>{const n=aton(x.a);return[["Integer",n],["Hex","0x"+n.toString(16).toUpperCase()],["Binary",ntoa(n).split(".").map(o=>(+o).toString(2).padStart(8,"0")).join(".")]]}),
"subnet-calculator":form([S("c","IPv4 / prefix","192.168.1.10/24")],x=>{const[a,b]=x.c.split("/"),bits=+b,ip=aton(a),mk=bits?(0xFFFFFFFF<<(32-bits))>>>0:0,net=(ip&mk)>>>0,bc=(net|~mk)>>>0;return[["Network",ntoa(net)+"/"+bits],["Netmask",ntoa(mk)],["Broadcast",ntoa(bc)],["First host",ntoa(bits>=31?net:net+1)],["Last host",ntoa(bits>=31?bc:bc-1)],["Hosts",bits>=31?2**(32-bits):2**(32-bits)-2]]}),
"number-base-converter":form([S("v","Number","255"),S("b","From base",10,[2,8,10,16,36])],x=>{let n=0n;for(const c of x.v.toLowerCase())n=n*BigInt(x.b)+BigInt(parseInt(c,36));return[2,8,10,16,36].map(b=>["Base "+b,n.toString(b)])}),
"git-branch-name":form([S("t","Type","feat",["feat","fix","chore","docs"]),S("k","Ticket","ABC-123"),S("d","Description","add login page")],x=>[["Branch",`${x.t}/${x.k}-${x.d.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}`]]),
"conventional-commit":form([S("t","Type","feat",["feat","fix","docs","style","refactor","perf","test","chore"]),S("s","Scope",""),S("d","Description","add search")],x=>[["Message",`${x.t}${x.s?`(${x.s})`:""}: ${x.d}`]]),
"utm-builder":form([S("u","URL","https://example.com"),S("s","Source","newsletter"),S("m","Medium","email"),S("c","Campaign","spring")],x=>{const u=new URL(x.u);u.searchParams.set("utm_source",x.s);u.searchParams.set("utm_medium",x.m);u.searchParams.set("utm_campaign",x.c);return[["Link",u.href]]}),
/* design */
"color-tools":form([S("c","Color","#2b4eff")],x=>{const r=hex(x.c);return[["HEX",x.c],["RGB",`rgb(${r})`],["HSL",hsl(r)]]}),
"contrast-checker":form([S("a","Text color","#16181d"),S("b","Background","#f3f1ec")],x=>{const a=lum(hex(x.a)),b=lum(hex(x.b)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);return[["Ratio",f(Math.round(r*100)/100)+" : 1"],["Normal text AA",r>=4.5?"Pass":"Fail"],["Normal text AAA",r>=7?"Pass":"Fail"],["Large text AA",r>=3?"Pass":"Fail"]]}),
"css-shadow":form([N("x","X offset",0),N("y","Y offset",8),N("b","Blur",24),N("s","Spread",0),S("c","Color","#000000"),N("o","Opacity %",20)],x=>{const[r,g,b]=hex(x.c);return[["CSS",`box-shadow: ${x.x}px ${x.y}px ${x.b}px ${x.s}px rgba(${r}, ${g}, ${b}, ${x.o/100});`]]}),
"text-shadow-generator":form([N("x","X",2),N("y","Y",2),N("b","Blur",4),S("c","Color","#00000066")],x=>[["CSS",`text-shadow: ${x.x}px ${x.y}px ${x.b}px ${x.c};`]]),
"border-radius":form([N("a","Top left",12),N("b","Top right",12),N("c","Bottom right",12),N("d","Bottom left",12)],x=>[["CSS",`border-radius: ${x.a}px ${x.b}px ${x.c}px ${x.d}px;`]]),
"gradient-generator":form([S("t","Type","linear",["linear","radial","conic"]),S("a","Color 1","#2b4eff"),S("b","Color 2","#ff3d81"),N("d","Angle",135)],x=>[["CSS",`background: ${x.t}-gradient(${x.t=="radial"?"":x.t=="conic"?"from "+x.d+"deg, ":x.d+"deg, "}${col(x.a)}, ${col(x.b)});`]]),
"clamp-generator":form([N("a","Min size (px)",16),N("b","Max size (px)",32),N("c","Min viewport (px)",320),N("d","Max viewport (px)",1280)],x=>{if(!(x.b>x.a))throw Error(L("The maximum size must be larger than the minimum.","الحد الأقصى للحجم لازم يكون أكبر من الحد الأدنى."));if(!(x.d>x.c))throw Error(L("The maximum viewport must be larger than the minimum.","أقصى عرض شاشة لازم يكون أكبر من الأدنى."));const s=(x.b-x.a)/(x.d-x.c),i=x.a-s*x.c;return[["CSS",`font-size: clamp(${x.a/16}rem, ${f(i/16)}rem + ${f(s*100)}vw, ${x.b/16}rem);`]]}),
"px-to-rem":form([N("p","Pixels",24),N("r","Root size",16)],x=>[["rem / em",f(x.p/x.r)],["Back to px",x.p]]),
"aspect-ratio":aspectTool,
"golden-ratio":form([N("n","Size",100)],x=>[["Larger part",f(x.n/1.618034)],["Smaller part",f(x.n-x.n/1.618034)],["× φ",f(x.n*1.618034)]]),
"grid-calculator":form([N("n","Size (px)",50),N("g","Grid",8)],x=>[["Snapped",Math.round(x.n/x.g)*x.g],["Up",Math.ceil(x.n/x.g)*x.g]]),
"viewport-calculator":form([N("v","Value",50),N("w","Viewport width",1440),N("h","Viewport height",900)],x=>[["vw → px",f(x.v*x.w/100)],["vh → px",f(x.v*x.h/100)]]),
"lorem-ipsum":form([N("n","Paragraphs",2)],x=>Array.from({length:Math.min(x.n,20)},(_,i)=>["Paragraph "+(i+1),"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris."])),
"random-color":form([],()=>{const c="#"+[...bytes(3)].map(b=>b.toString(16).padStart(2,"0")).join("");return[["HEX",c],["RGB",`rgb(${hex(c)})`]]},1),
/* security */
"pin-generator":form([N("l","Length",6)],x=>[["PIN",[...bytes(x.l)].map(b=>b%10).join("")]],1),
"random-hex":form([N("l","Bytes",16)],x=>[["Hex",[...bytes(x.l)].map(b=>b.toString(16).padStart(2,"0")).join("")]],1),
"random-base64":form([N("l","Bytes",32)],x=>[["Base64",btoa(String.fromCharCode(...bytes(x.l)))]],1),
"passphrase-generator":form([N("n","Words",5)],x=>[["Passphrase",Array.from({length:Math.min(x.n,12)},()=>words[rnd(words.length)]).join("-")]],1),
/* math & finance */
"loan-calculator":form([N("p","Amount",20000),N("r","Rate % / year",6),N("y","Years",5)],pay),"mortgage-calculator":form([N("p","Amount",300000),N("r","Rate % / year",6),N("y","Years",30)],pay),"emi-calculator":form([N("p","Amount",500000),N("r","Rate % / year",9),N("y","Years",10)],pay),
"cagr-calculator":form([N("a","Start value",1000),N("b","End value",2000),N("y","Years",5)],x=>[["CAGR",f(((x.b/x.a)**(1/x.y)-1)*100)+"%"]]),
"inflation-calculator":form([N("a","Amount today",100),N("r","Inflation % / year",3),N("y","Years",10)],x=>[["Future cost",m(x.a*(1+x.r/100)**x.y)],["Buying power of today's amount",m(x.a/(1+x.r/100)**x.y)]]),
"sip-calculator":form([N("m","Monthly",500),N("r","Return % / year",12),N("y","Years",10)],x=>{const i=x.r/1200,n=x.y*12;return[["Future value",m(x.m*(((1+i)**n-1)/i)*(1+i))],["Invested",m(x.m*n)]]}),
"savings-goal":form([N("g","Goal",10000),N("c","Saved so far",1000),N("m","Monthly saving",300)],x=>[["Months needed",Math.ceil((x.g-x.c)/x.m)],["Years",f(Math.ceil((x.g-x.c)/x.m)/12)]]),
"fuel-cost-calculator":form([N("d","Distance (km)",300),N("e","Use (L / 100 km)",7),N("p","Price per litre",1.5)],x=>[["Litres",f(x.d*x.e/100)],["Cost",m(x.d*x.e/100*x.p)]]),
"electricity-cost-calculator":form([N("w","Watts",100),N("h","Hours / day",8),N("p","Price per kWh",.2)],x=>{const k=x.w*x.h/1000;return[["Per day",m(k*x.p)],["Per month",m(k*x.p*30)],["Per year",m(k*x.p*365)]]}),
"pace-calculator":form([N("d","Distance (km)",10),N("t","Time (minutes)",55)],x=>{const p=x.t/x.d;return[["Pace / km",`${Math.floor(p)}:${String(Math.round(p%1*60)).padStart(2,"0")}`],["Speed",f(x.d/(x.t/60))+" km/h"]]}),
"calorie-calculator":form([N("w","Weight (kg)",70),N("h","Height (cm)",175),N("a","Age",30),S("s","Sex","male",["male","female"]),S("l","Activity","moderate",["sedentary","light","moderate","active"])],x=>{const b=10*x.w+6.25*x.h-5*x.a+(x.s=="male"?5:-161),t=b*{sedentary:1.2,light:1.375,moderate:1.55,active:1.725}[x.l];return[["Maintain",Math.round(t)+" kcal"],["Lose weight",Math.round(t-500)+" kcal"],["Gain weight",Math.round(t+500)+" kcal"]]}),
"commission-calculator":form([N("s","Sales",50000),N("r","Commission %",5),N("b","Base pay",2000)],x=>[["Commission",m(x.s*x.r/100)],["Total earnings",m(x.b+x.s*x.r/100)]]),
"salary-calculator":form([N("h","Hourly rate",25),N("w","Hours / week",40)],x=>[["Weekly",m(x.h*x.w)],["Monthly",m(x.h*x.w*52/12)],["Yearly",m(x.h*x.w*52)]]),
"freelance-rate-calculator":form([N("g","Target yearly income",60000),N("e","Yearly expenses",6000),N("h","Billable hours / week",25),N("t","Tax %",20)],x=>{const n=(x.g+x.e)/(1-x.t/100),r=n/(x.h*46);return[["Hourly rate",m(r)],["Day rate (8h)",m(r*8)]]}),
"quadratic-solver":form([N("a","a",1),N("b","b",-3),N("c","c",2)],x=>{const d=x.b**2-4*x.a*x.c;return d>=0?[["x₁",f((-x.b+Math.sqrt(d))/(2*x.a))],["x₂",f((-x.b-Math.sqrt(d))/(2*x.a))]]:[["x₁",`${f(-x.b/(2*x.a))} + ${f(Math.sqrt(-d)/(2*x.a))}i`],["x₂",`${f(-x.b/(2*x.a))} - ${f(Math.sqrt(-d)/(2*x.a))}i`]]}),
"gcd-lcm":form([N("a","A",12),N("b","B",18)],x=>{const g=(a,b)=>b?g(b,a%b):a,d=g(x.a,x.b);return[["GCD",d],["LCM",x.a*x.b/d]]}),
"factorial-calculator":form([N("n","n",20)],x=>{let r=1n;for(let i=2n;i<=BigInt(Math.min(x.n,2000));i++)r*=i;return[["n!",r.toString()]]}),
"prime-checker":form([N("n","Number",97)],x=>{const o=[];let n=x.n;for(let p=2;p*p<=n;p++)while(n%p==0){o.push(p);n/=p}if(n>1)o.push(n);return[["Prime?",x.n>1&&o.length==1?"Yes":"No"],["Factors",x.n>1?o.join(" × "):"n/a"]]}),
"modulo-calculator":form([N("a","Dividend",17),N("b","Divisor",5)],x=>[["Remainder",x.a%x.b],["Modulo",((x.a%x.b)+x.b)%x.b],["Quotient",Math.trunc(x.a/x.b)]]),
"exponent-calculator":form([N("a","Base",2),N("b","Exponent",10)],x=>[["a^b",f(x.a**x.b)],["b-th root of a",f(x.a**(1/x.b))]]),
"logarithm-calculator":form([N("x","Value",1000),N("b","Base",10)],x=>[["log_b(x)",f(Math.log(x.x)/Math.log(x.b))],["ln(x)",f(Math.log(x.x))],["log₂(x)",f(Math.log2(x.x))]]),
"average-calculator":text(s=>{const a=(s.match(/-?\d+(\.\d+)?/g)||[]).map(Number).sort((x,y)=>x-y),n=a.length,sum=a.reduce((x,y)=>x+y,0);return n?`Count: ${n}\nSum: ${f(sum)}\nMean: ${f(sum/n)}\nMedian: ${f(n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2)}\nMin: ${a[0]}\nMax: ${a[n-1]}`:""}),
"unit-price":form([N("a","Price A",3.5),N("x","Quantity A",500),N("b","Price B",6),N("y","Quantity B",1000)],x=>[["A per unit",f(x.a/x.x)],["B per unit",f(x.b/x.y)],["Better value",x.a/x.x<x.b/x.y?"A":"B"]]),
"ratio-calculator":form([N("a","A",3),N("b","B",4),N("c","C",9)],x=>[["a : b = c : x → x",f(x.b*x.c/x.a)]]),
"dice-roller":form([N("s","Sides",6),N("n","Dice",2)],x=>{const r=Array.from({length:Math.min(x.n,50)},()=>1+rnd(x.s));return[["Rolls",r.join(", ")],["Total",r.reduce((a,b)=>a+b,0)]]},1),
"roman-numerals":form([S("v","Number or Roman numeral","2026")],x=>{const T=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];if(/^\d+$/.test(x.v)){let n=+x.v,o="";if(n<1||n>3999)throw Error("Use 1 to 3999");for(const[v,s]of T)while(n>=v){o+=s;n-=v}return[["Roman",o]]}let n=0,s=x.v.toUpperCase();for(const[v,r]of T)while(s.startsWith(r)){n+=v;s=s.slice(r.length)}if(s)throw Error("Not a valid Roman numeral");return[["Number",n]]}),
"number-to-words":form([N("n","Number",1234567)],x=>[["In words",_ar()?_aInt(Math.round(x.n)):nw(x.n)]]),"amount-in-words":form([N("n","Amount",1250.75)],x=>[["In words",_ar()?_aTafqeet(x.n,"EGP"):`${nw(x.n)} and ${String(Math.round(x.n%1*100)).padStart(2,"0")}/100 only`]]),
/* dates */
"week-number":form([S("d","Date",new Date().toISOString().slice(0,10),)],x=>{const d=D(x.d),t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())),n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return[["ISO week",Math.ceil(((t-y)/864e5+1)/7)],["Day of year",dt(d-new Date(d.getFullYear(),0,0))]]}),
"add-days":form([{k:"d",l:"Start date",v:"2026-01-01",t:"date"},N("n","Days (negative to subtract)",30)],x=>{const d=D(x.d);d.setDate(d.getDate()+x.n);return[["Result",d.toISOString().slice(0,10)],["Weekday",d.toLocaleDateString("en",{weekday:"long"})]]}),
"working-days":form([{k:"a",l:"From",v:"2026-01-01",t:"date"},{k:"b",l:"To",v:"2026-01-31",t:"date"}],x=>{let n=0;for(let d=D(x.a);d<=D(x.b);d.setDate(d.getDate()+1))if(d.getDay()%6)n++;return[["Working days",n]]}),
"iso-8601-formatter":form([S("d","Date",new Date().toISOString())],x=>{const d=D(x.d);return[["ISO 8601",d.toISOString()],["RFC 2822",d.toUTCString()],["Unix",Math.floor(d/1e3)]]}),
"relative-time":form([S("d","Date","2026-12-25")],x=>{const s=(D(x.d)-Date.now())/1e3,r=new Intl.RelativeTimeFormat("en",{numeric:"auto"}),u=[["year",31536e3],["month",2592e3],["day",86400],["hour",3600],["minute",60]].find(([,v])=>Math.abs(s)>=v)||["second",1];return[["Relative",r.format(Math.round(s/u[1]),u[0])]]}),
"timezone-converter":form([S("t","Date & time",new Date().toISOString().slice(0,16),),S("z","Zone","America/New_York",["UTC","America/New_York","America/Los_Angeles","Europe/London","Europe/Paris","Africa/Cairo","Asia/Dubai","Asia/Kolkata","Asia/Tokyo","Australia/Sydney"])],x=>[["Time there",D(x.t).toLocaleString("en",{timeZone:x.z,dateStyle:"full",timeStyle:"short"})]])});
I["timestamp-converter"]=I["unix-timestamp"];I["split-bill"]=I["tip-calculator"];I["jwt-inspect"]=I["jwt-decoder"];I["random-string"]=I["random-string"];I["world-clock"]=I["timezone-converter"];
})();

/* Arabic number words (mirrors tools-impl-22) */
const _aONES=["","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة"];
const TEENS=["عشرة","أحد عشر","اثنا عشر","ثلاثة عشر","أربعة عشر","خمسة عشر","ستة عشر","سبعة عشر","ثمانية عشر","تسعة عشر"];
const _aTENS=["","عشرة","عشرون","ثلاثون","أربعون","خمسون","ستون","سبعون","ثمانون","تسعون"];
const HUNDS=["","مئة","مئتان","ثلاثمئة","أربعمئة","خمسمئة","ستمئة","سبعمئة","ثمانمئة","تسعمئة"];
const _aJoin=a=>a.filter(Boolean).join(" و");
const under100=n=>{
  if(n<10)return _aONES[n];
  if(n<20)return TEENS[n-10];
  const t=Math.floor(n/10),o=n%10;
  return o?_aONES[o]+" و"+_aTENS[t]:_aTENS[t];
};
const _aUnder=n=>{
  const h=Math.floor(n/100),r=n%100;
  return _aJoin([HUNDS[h],under100(r)]);
};
const _aSCALES=[
 ["","", "ألف","ألفان","آلاف","ألفًا"],
 ["", "", "مليون","مليونان","ملايين","مليونًا"],
 ["", "", "مليار","ملياران","مليارات","مليارًا"],
 ["", "", "تريليون","تريليونان","تريليونات","تريليونًا"]
];
const _aScale=(n,sc)=>{
  const s=_aSCALES[sc];
  if(n===1)return s[2];
  if(n===2)return s[3];
  const last=n%100;
  if(last>=3&&last<=10)return s[4];
  return s[5];
};
const _aInt=n=>{
  n=Math.floor(Math.abs(n));
  if(n===0)return "صفر";
  const groups=[];
  let rest=n;
  while(rest>0){groups.push(rest%1000);rest=Math.floor(rest/1000)}
  const parts=[];
  for(let i=groups.length-1;i>=0;i--){
    const g=groups[i];
    if(!g)continue;
    if(i===0)parts.push(_aUnder(g));
    else if(g===1)parts.push(_aScale(1,i-1));
    else if(g===2)parts.push(_aScale(2,i-1));
    else parts.push(_aUnder(g)+" "+_aScale(g,i-1));
  }
  return _aJoin(parts);
};
const _aCUR=[
 ["EGP","جنيه مصري","جنيه","جنيهان","جنيهات","جنيهًا","قرش","قرشان","قروش","قرشًا"],
 ["SAR","ريال سعودي","ريال","ريالان","ريالات","ريالًا","هللة","هللتان","هللات","هللة"],
 ["AED","درهم إماراتي","درهم","درهمان","دراهم","درهمًا","فلس","فلسان","فلوس","فلسًا"],
 ["USD","دولار أمريكي","دولار","دولاران","دولارات","دولارًا","سنت","سنتان","سنتات","سنتًا"]
];
const _aUnit=(n,one,two,few,many)=>{
  if(n===1)return one+" واحد";
  if(n===2)return two;
  const last=n%100;
  if(last>=3&&last<=10)return few;
  if(last>=11&&last<=99)return many;
  return one;
};
const _aTafqeet=(amount,cur)=>{
  const c=_aCUR.find(x=>x[0]===cur)||CURRENCIES[0];
  const fixed=Math.round(Math.abs(amount)*100);
  const pounds=Math.floor(fixed/100),piasters=fixed%100;
  const bits=[];
  const phrase=(n,one,two,few,many)=>n===1?one+" واحد":n===2?two:_aInt(n)+" "+_aUnit(n,one,two,few,many);
  if(pounds>0)bits.push(phrase(pounds,c[2],c[3],c[4],c[5]));
  if(piasters>0)bits.push(phrase(piasters,c[6],c[7],c[8],c[9]));
  if(!bits.length)bits.push("صفر "+c[2]);
  return "فقط "+_aJoin(bits)+" لا غير";
};
try{window.PL_TAFQEET=_aTafqeet;window.PL_INTWORDS=_aInt}catch(e){}
