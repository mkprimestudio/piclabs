/* piclabs tools - batch 18: Arabic text cleaner (tashkeel, kashida, digits, spacing) */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TASHKEEL=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const TATWEEL=/\u0640/g;
const ALEF=/[\u0622\u0623\u0625\u0671]/g;
const TAA=/\u0629/g, YAA=/\u0649/g;
const ARD=/[\u0660-\u0669]/g, ARD2=/[\u06F0-\u06F9]/g;
const toLatin=d=>String.fromCharCode(d.charCodeAt(0)-0x0660+48);
const toLatin2=d=>String.fromCharCode(d.charCodeAt(0)-0x06F0+48);

const clean=(txt,o)=>{
  let s=txt;
  if(o.tashkeel) s=s.replace(TASHKEEL,"");
  if(o.tatweel) s=s.replace(TATWEEL,"");
  if(o.alef) s=s.replace(ALEF,"ا");
  if(o.taa) s=s.replace(TAA,"ه");
  if(o.yaa) s=s.replace(YAA,"ي");
  if(o.digits) s=s.replace(ARD,toLatin).replace(ARD2,toLatin2);
  if(o.spaces) s=s.split("\n").map(l=>l.replace(/[ \t]{2,}/g," ").replace(/^[ \t]+|[ \t]+$/g,"")).join("\n");
  if(o.blank) s=s.replace(/\n{2,}/g,"\n");
  return s.replace(/^\s+|\s+$/g,"");
};

I["arabic-text-cleaner"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:14px">
    <label>Arabic text<textarea id="in" rows="6" dir="rtl" placeholder="السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللهِ" style="font-family:inherit;font-size:1.05rem;line-height:1.9"></textarea></label>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px 14px" id="opts">
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-tashkeel" checked>Remove diacritics (tashkeel)</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-tatweel" checked>Remove tatweel (kashida)</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-alef" checked>Unify alef forms</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-digits" checked>Arabic digits to 0-9</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-spaces" checked>Trim and collapse spaces</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-blank">Remove empty lines</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-taa">Taa marbuta to haa</label>
     <label style="display:flex;gap:8px;align-items:center;font-size:.95rem"><input type="checkbox" id="o-yaa">Alif maqsura to yaa</label>
    </div>
    <p id="st" style="margin:0;color:var(--mute)">Paste Arabic text and pick what to clean.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
     <button type="button" id="copy">Copy the cleaned text</button>
     <button type="button" id="clear">Clear</button>
    </div>
   </div>
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:10px">
    <label>Cleaned text<textarea id="out" rows="6" dir="rtl" readonly style="font-family:inherit;font-size:1.05rem;line-height:1.9"></textarea></label>
    <p id="count" style="margin:0;color:var(--mute)"></p>
   </div>
  </div>`;
  const inp=$("#in",el),out=$("#out",el),st=$("#st",el),count=$("#count",el);
  const opt=id=>$("#o-"+id,el).checked;
  const opts=()=>({tashkeel:opt("tashkeel"),tatweel:opt("tatweel"),alef:opt("alef"),taa:opt("taa"),yaa:opt("yaa"),digits:opt("digits"),spaces:opt("spaces"),blank:opt("blank")});
  const run=()=>{
    const src=inp.value;
    if(!src.trim()){out.value="";st.textContent=T("الصق النص العربي واختار اللي عايز تنظّفه.","Paste Arabic text and pick what to clean.");count.textContent="";return}
    const res=clean(src,opts());
    out.value=res;
    const words=(res.match(/[^\s]+/g)||[]).length;
    count.textContent=T(words+" كلمة، "+res.length+" حرف",words+" words, "+res.length+" characters");
    const removed=src.length-res.length;
    st.textContent=res===src?T("مفيش حاجة تتنظّف في النص ده.","Nothing to clean in this text."):(removed>0?T("اتنظّف. اتشال "+removed+" حرف.","Cleaned. "+removed+" characters removed."):T("اتنظّف.","Cleaned."));
  };
  $("#opts",el).addEventListener("change",run);
  inp.addEventListener("input",run);
  $("#copy",el).addEventListener("click",async()=>{
    if(!out.value){st.textContent=T("مفيش نص تنسخه لسه.","There is nothing to copy yet.");return}
    let ok=false;
    try{await navigator.clipboard.writeText(out.value);ok=true}catch(e){}
    if(!ok){out.removeAttribute("readonly");out.select();try{ok=document.execCommand("copy")}catch(e){}out.setAttribute("readonly","");}
    st.textContent=ok?T("اتنسخ.","Copied."):T("مش قادر أنسخ. حدد النص وانسخه بنفسك.","Could not copy. Select the text and copy it yourself.");
  });
  $("#clear",el).addEventListener("click",()=>{inp.value="";run();inp.focus()});
  run();
};
})();
