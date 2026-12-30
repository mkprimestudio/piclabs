/* piclabs tools - batch 61: two text-encoding tools that run on the device.
   nato-alphabet   (original; the NATO/ICAO spelling alphabet, APP-20 / ICAO Doc 9432 public domain tables)
   braille-translator (original; English Grade 1 braille, Unified English Braille character set)
   Nothing is bundled or fetched. */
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

/* ---------------- 1. NATO spelling alphabet ---------------- */
I["nato-alphabet"]=el=>{
  el.className="stage live";
  const NATO={a:"Alfa",b:"Bravo",c:"Charlie",d:"Delta",e:"Echo",f:"Foxtrot",g:"Golf",h:"Hotel",i:"India",j:"Juliett",k:"Kilo",l:"Lima",m:"Mike",n:"November",o:"Oscar",p:"Papa",q:"Quebec",r:"Romeo",s:"Sierra",t:"Tango",u:"Uniform",v:"Victor",w:"Whiskey",x:"X-ray",y:"Yankee",z:"Zulu",
    "0":"Zero","1":"One","2":"Two","3":"Three","4":"Four","5":"Five","6":"Six","7":"Seven","8":"Eight","9":"Nine",
    ".":"Stop","-":"Dash","/":"Slash"};
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text to spell out")}<textarea id="na-in" rows="4" dir="auto" placeholder="${T("مثال: PK-14","e.g. PK-14")}"></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <label style="flex:1 1 160px">${TXT("Separator")}<select id="na-sep"><option value=" ">${TXT("Space")}</option><option value=" - ">${TXT("Dash")}</option><option value=", ">${TXT("Comma")}</option><option value="\n">${TXT("New line")}</option></select></label>
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="na-case" style="width:auto"> ${TXT("Keep the original case")}</label>
    </div>
    <div id="na-out" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word" dir="auto"></div>
    ${copyBtn("na-copy","انسخ الناتج","Copy the result")}
  `)}
  ${note(TXT("The NATO/ICAO spelling alphabet, the one used on the phone and by pilots: A is Alfa, B is Bravo, and so on. Letters outside A-Z and the digits 0-9 are passed through unchanged."))}
  </div>`;
  const inp=$("#na-in",el),sep=$("#na-sep",el),keep=$("#na-case",el),out=$("#na-out",el);
  const run=()=>{
    const s=inp.value;
    const parts=[];
    for(const ch of s){
      const low=ch.toLowerCase();
      const word=NATO[low];
      if(!word){ parts.push(ch); continue; }
      if(ch===" "){ continue; }
      if(/[a-z]/.test(low)&&keep.checked&&ch!==low) parts.push(word.toUpperCase());
      else parts.push(word);
    }
    let o=parts.join(sep.value);
    const sp=sep.value;
    if(sp!=="\n"){ while(o.indexOf(sp+sp)>=0) o=o.split(sp+sp).join(sp); }
    out.textContent=o.trim();
  };
  [inp,sep,keep].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"na-copy",()=>out.textContent);
  run();
};

/* ---------------- 2. braille translator (English Grade 1) ---------------- */
I["braille-translator"]=el=>{
  el.className="stage live";
  /* Unified English Braille, Grade 1: letters a-j reuse the digit cells 1-0 with a number sign */
  const L={a:"⠁",b:"⠃",c:"⠉",d:"⠙",e:"⠑",f:"⠋",g:"⠛",h:"⠓",i:"⠊",j:"⠚",k:"⠅",l:"⠇",m:"⠍",n:"⠝",o:"⠕",p:"⠏",q:"⠟",r:"⠗",s:"⠎",t:"⠞",u:"⠥",v:"⠧",w:"⠺",x:"⠭",y:"⠽",z:"⠵",
    " ":" ",",":"⠂",";":"⠆",":":"⠒",".":"⠲","?":"⠦","!":"⠖","'":"⠄","-":"⠤","(":"⠐⠣",")":"⠐⠜","/":"⠸⠌","\"":"⠴","\n":"\n"};
  const D={1:"⠁",2:"⠃",3:"⠉",4:"⠙",5:"⠑",6:"⠋",7:"⠛",8:"⠓",9:"⠊",0:"⠚"};
  const BACK={}; for(const k in L) if(k!==" ") BACK[L[k]]=k; for(const k in D) BACK[D[k]]=k;
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text")}<textarea id="br-in" rows="4" dir="ltr" placeholder="${T("اكتب نص إنجليزي…","Type English text…")}"></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap">
      <label style="flex:1 1 160px">${TXT("Direction")}<select id="br-dir"><option value="to">${TXT("Text to braille")}</option><option value="from">${TXT("Braille to text")}</option></select></label>
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="br-num" checked style="width:auto"> ${TXT("Add the number sign before digits")}</label>
    </div>
    <div id="br-out" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word;font-size:1.35rem;line-height:1.7" dir="ltr"></div>
    ${copyBtn("br-copy","انسخ الناتج","Copy the result")}
  `)}
  ${note(TXT("English Grade 1 braille (Unified English Braille characters). One cell per letter, with the number sign before a run of digits. Arabic braille is a different table, so Arabic letters come back unchanged."))}
  </div>`;
  const inp=$("#br-in",el),dir=$("#br-dir",el),num=$("#br-num",el),out=$("#br-out",el);
  const toBraille=s=>{
    let r="",inNum=false;
    for(const ch of s){
      if(/[0-9]/.test(ch)){
        if(!inNum&&num.checked) r+="⠼";
        inNum=true; r+=D[ch]; continue;
      }
      inNum=false;
      const low=ch.toLowerCase();
      if(L[low]) r+= (ch!==low&&/[A-Z]/.test(ch)) ? "⠠"+L[low] : L[low];
      else r+=ch;
    }
    return r;
  };
  const fromBraille=s=>{
    let r="",inNum=false;
    const chars=[...s];
    for(let i=0;i<chars.length;i++){
      const c=chars[i];
      if(c==="⠼"){inNum=true;continue}
      if(c==="⠠"){const n=chars[i+1];if(n&&BACK[n]&&/[a-z]/.test(BACK[n])){r+=BACK[n].toUpperCase();i++;continue}}
      if(inNum&&/[⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚]/.test(c)){
        const idx="⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚".indexOf(c);
        r+=String(idx+1).replace("10","0"); continue;
      }
      inNum=false;
      r+=BACK[c]!==undefined?BACK[c]:c;
    }
    return r;
  };
  const run=()=>{out.textContent=dir.value==="to"?toBraille(inp.value):fromBraille(inp.value)};
  [inp,dir,num].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"br-copy",()=>out.textContent);
  run();
};
})();
