/* piclabs tools - batch 60: three text tools that run on the device.
   palindrome-checker   (upstream idea: alexandracaulea/palindrome-checker, MIT)
   leetspeak-converter  (upstream idea: alexdevero/leet-speak-converter, MIT; codepo8/1337translate, MIT)
   readability-checker  (upstream idea: words/flesch, MIT; Flesch 1948 and Kincaid 1975 formulas)
   Nothing is bundled or fetched: each one is a small implementation of the same behaviour. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const copyBtn=(id,ar,en)=>`<button type="button" id="${id}" style="justify-self:start">${T(ar,en)}</button>`;
const hookCopy=(el,btn,getText)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    const txt=getText();if(!txt)return;
    try{await navigator.clipboard.writeText(txt);b.textContent=T("اتنسخ ✓","Copied ✓");}
    catch(e){b.textContent=T("انسخ يدوي","Copy manually");}
    setTimeout(()=>{b.textContent=T("انسخ","Copy")},1400);
  });
};
const stat=(label,value)=>`<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:6px 0">
  <span style="color:var(--mute)">${label}</span><b dir="ltr" style="font-variant-numeric:tabular-nums">${value}</b></div>`;
const verdict=(ok,ar,en)=>`<div style="padding:12px 14px;border-radius:12px;border:1px solid ${ok?"#1f9d55":"#d14343"};background:${ok?"rgba(31,157,85,.08)":"rgba(209,67,67,.08)"};font-weight:600">${T(ar,en)}</div>`;

/* ---------------- 1. palindrome checker ---------------- */
I["palindrome-checker"]=el=>{
  el.className="stage live";
  const clean=s=>{
    let t=s.toLowerCase();
    /* Arabic: drop tashkeel, tatweel and the quranic marks, then unify the alef and hamza forms */
    t=t.replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g,"");
    t=t.replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/ة/g,"ه");
    return t.replace(/[^\p{L}\p{N}]/gu,"");
  };
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text to check")}<textarea id="pc-in" rows="5" dir="auto" placeholder="${T("مثال: A man, a plan, a canal: Panama","e.g. A man, a plan, a canal: Panama")}"></textarea></label>
    <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="pc-loose" checked style="width:auto"> ${TXT("Ignore spaces, punctuation, case and Arabic diacritics")}</label>
    <div id="pc-out" style="display:grid;gap:10px"></div>
  `)}
  ${note(TXT("Works on Arabic and English. In Arabic the alef and hamza forms are treated as a bare alef, alef maqsura as ya, and ta marbuta as ha before comparing, and the diacritics are dropped."))}
  </div>`;
  const inp=$("#pc-in",el),loose=$("#pc-loose",el),out=$("#pc-out",el);
  const norm=s=>loose.checked?clean(s):s;
  const isPal=t=>{const a=[...t];for(let i=0,j=a.length-1;i<j;i++,j--){if(a[i]!==a[j])return {ok:false,i,j}}return {ok:true}};
  const run=()=>{
    const raw=inp.value;
    if(!raw.trim()){out.innerHTML=note(TXT("Type something to check."));return}
    const lines=raw.split(/\r?\n/).filter(l=>l.trim());
    const whole=norm(raw.replace(/\s+/g," "));
    const w=isPal(whole);
    let html=verdict(w.ok,w.ok?"أيوه، النص ده متناظر (يتقرأ زي ما هو من الاتجاهين)":"لأ، النص ده مش متناظر",
      w.ok?"Yes, this reads the same in both directions":"No, this does not read the same in both directions");
    html+=`<div style="display:grid;gap:2px">
      ${stat(TXT("Characters compared"),[...whole].length)}
      ${stat(TXT("Normalised text"),whole.slice(0,120)||"—")}
      ${w.ok?"":stat(TXT("First difference"),`#${w.i+1}: «${[...whole][w.i]}» ≠ «${[...whole][w.j]}»`)}
    </div>`;
    if(!w.ok){
      const words=[...new Set(raw.split(/[^\p{L}\p{N}]+/u).filter(x=>x.length>=3).map(x=>x.toLowerCase()))];
      const pals=words.filter(x=>isPal(norm(x)).ok&&[...norm(x)].length>=3).slice(0,6);
      html+=`<div style="display:grid;gap:2px">${stat(TXT("Palindromic words inside the text"),pals.length?pals.join(" · "):TXT("none"))}</div>`;
    }
    if(lines.length>1){
      html+=`<div style="display:grid;gap:6px"><b style="font-size:.9rem">${TXT("Line by line")}</b>`+
        lines.map((l,n)=>{const ok=isPal(norm(l.replace(/\s+/g," "))).ok;
          return `<div style="display:flex;justify-content:space-between;gap:10px;font-size:.88rem;border-bottom:1px solid var(--line);padding:4px 0"><span style="color:var(--mute)">${n+1}. ${l.slice(0,60)}</span><b>${ok?"✓":"✗"}</b></div>`}).join("")+`</div>`;
    }
    out.innerHTML=html;
  };
  inp.addEventListener("input",run);loose.addEventListener("change",run);run();
};

/* ---------------- 2. leetspeak converter ---------------- */
I["leetspeak-converter"]=el=>{
  el.className="stage live";
  const LIGHT={a:"4",e:"3",i:"1",o:"0",s:"5"};
  const MEDIUM={a:"4",e:"3",i:"1",o:"0",s:"5",t:"7",b:"8",g:"9"};
  const HEAVY={a:"4",e:"3",i:"1",o:"0",s:"5",t:"7",b:"8",g:"9",l:"1",z:"2",c:"(",d:"|)",f:"ph",h:"#",k:"|<",m:"/\\/\\",n:"|\\|",p:"|*",r:"|2",u:"|_|",v:"\\/",w:"\\/\\/",x:"><",y:"`/",j:"_|"};
  const BACK={"4":"a","@":"a","3":"e","1":"i","!":"i","0":"o","5":"s","$":"s","7":"t","+":"t","8":"b","9":"g","2":"z","(":"c","|)":"d","#":"h","|<":"k","|\\|":"n","|*":"p","|2":"r","|_|":"u","\\/":"v","><":"x"};
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text")}<textarea id="ls-in" rows="5" dir="auto" placeholder="${T("اكتب النص هنا…","Type the text here…")}"></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <label style="flex:1 1 150px">${TXT("Direction")}<select id="ls-dir"><option value="to">${TXT("Text to leet")}</option><option value="from">${TXT("Leet to text")}</option></select></label>
      <label style="flex:1 1 150px">${TXT("Strength")}<select id="ls-lvl"><option value="light">${TXT("Light")}</option><option value="medium" selected>${TXT("Medium")}</option><option value="heavy">${TXT("Heavy")}</option></select></label>
    </div>
    <div id="ls-out" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word" dir="auto"></div>
    ${copyBtn("ls-copy","انسخ الناتج","Copy the result")}
  `)}
  ${note(TXT("Heavy replaces whole letter shapes (m becomes /\\/\\, k becomes |<). Turning leet back into text has to guess: 1 could be i or l, 0 could be o, 5 could be s. The common reading is used, so check names and codes by eye."))}
  </div>`;
  const inp=$("#ls-in",el),dir=$("#ls-dir",el),lvl=$("#ls-lvl",el),out=$("#ls-out",el);
  const toLeet=(s,map)=>[...s].map(ch=>{
    const k=ch.toLowerCase();
    const v=map[k];
    if(!v)return ch;
    return ch===k?v:(v.length===1?v.toUpperCase():v);
  }).join("");
  const fromLeet=s=>{
    const keys=Object.keys(BACK).sort((a,b)=>b.length-a.length);
    let r=s;
    for(const k of keys)r=r.split(k).join(BACK[k]);
    return r;
  };
  const run=()=>{
    const s=inp.value;
    const map=lvl.value==="light"?LIGHT:lvl.value==="medium"?MEDIUM:HEAVY;
    out.textContent=dir.value==="to"?toLeet(s,map):fromLeet(s);
  };
  [inp,dir,lvl].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"ls-copy",()=>out.textContent);
  run();
};

/* ---------------- 3. readability checker ---------------- */
I["readability-checker"]=el=>{
  el.className="stage live";
  const syllables=w=>{
    const t=w.toLowerCase().replace(/[^a-z]/g,"");
    if(!t)return 0;
    if(t.length<=3)return 1;
    const groups=t.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,"").replace(/^y/,"").match(/[aeiouy]{1,2}/g);
    return Math.max(1,groups?groups.length:1);
  };
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("English text")}<textarea id="rc-in" rows="8" dir="ltr" placeholder="${T("الصق النص الإنجليزي هنا…","Paste your English text here…")}"></textarea></label>
    <div id="rc-out" style="display:grid;gap:2px"></div>
  `)}
  ${note(TXT("The scores use the standard Flesch Reading Ease and Flesch-Kincaid Grade formulas, which are built for English. Arabic and other languages have different syllable rules, so the numbers there are only a rough guide."))}
  </div>`;
  const inp=$("#rc-in",el),out=$("#rc-out",el);
  const easeLabel=s=>s>=80?TXT("Very easy, around 5th grade"):s>=70?TXT("Easy, around 6th to 7th grade"):s>=60?TXT("Plain English, 8th to 9th grade"):s>=50?TXT("Fairly hard, 10th to 12th grade"):s>=30?TXT("Hard, college level"):TXT("Very hard, graduate level");
  const run=()=>{
    const text=inp.value;
    const words=(text.match(/[A-Za-z][A-Za-z'-]*/g)||[]);
    const sentences=(text.match(/[^.!?]+[.!?]+/g)||[]).filter(s=>/[A-Za-z]/.test(s));
    if(!words.length){out.innerHTML=note(TXT("Type or paste English text to score it."));return}
    const nS=Math.max(1,sentences.length);
    const syl=words.reduce((a,w)=>a+syllables(w),0);
    const wps=words.length/nS, spw=syl/words.length;
    const ease=206.835-1.015*wps-84.6*spw;
    const grade=0.39*wps+11.8*spw-15.59;
    const longest=Math.max(...sentences.map(s=>(s.match(/[A-Za-z][A-Za-z'-]*/g)||[]).length),0);
    const longWords=words.filter(w=>syllables(w)>=3).length;
    out.innerHTML=[
      stat(TXT("Words"),words.length),
      stat(TXT("Sentences"),sentences.length),
      stat(TXT("Syllables"),syl),
      stat(TXT("Words per sentence"),wps.toFixed(1)),
      stat(TXT("Syllables per word"),spw.toFixed(2)),
      stat(TXT("Longest sentence (words)"),longest),
      stat(TXT("Words of 3+ syllables"),longWords+" ("+Math.round(longWords/words.length*100)+"%)"),
      stat(TXT("Flesch Reading Ease (0-100)"),ease.toFixed(1)),
      stat(TXT("Flesch-Kincaid grade"),grade.toFixed(1)),
      `<div style="padding:10px 0;color:var(--mute);font-size:.9rem">${easeLabel(ease)}</div>`
    ].join("");
  };
  inp.addEventListener("input",run);run();
};
})();
