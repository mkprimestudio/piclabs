/* piclabs tools - Arabic text engine.
   One place for the Arabic rules the text tools share: detecting Arabic, kashida (tatweel)
   stretching, tashkeel, Arabic-Indic digits, ornaments, frames, mirroring, transliteration
   and the Unicode presentation forms. Pure functions and no DOM, so the same file runs in
   the page and in the node tests. */
(function(root,factory){
 "use strict";
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 if(root)root.PLAR=api;
})(typeof window!=="undefined"?window:null,function(){
"use strict";
/* ---- characters ---- */
const TATWEEL="\u0640";
const MARKS_SRC="[\\u0610-\\u061A\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u08D3-\\u08E1\\u08E3-\\u08FF]";
/* no /g on the tester: a global regex keeps lastIndex between test() calls */
const MARKS_RE=new RegExp(MARKS_SRC);
const MARKS_ALL=new RegExp(MARKS_SRC,"g");
const LETTER_RE=/[\u0621-\u063A\u0641-\u064A\u066E\u066F\u0671-\u06D3\u06FA-\u06FF\u0750-\u077F\u08A0-\u08C9\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ARABIC_RE=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
/* letters that do not join the letter after them (alef, dal, waw and friends) */
const NO_FWD=/[\u0621-\u0625\u0627\u0629\u062F-\u0632\u0648\u0671\u06D5]/;
/* letters that do not join the letter before them */
const NO_BWD=/[\u0621\u06D5]/;
const isLetter=c=>!!c&&c!==TATWEEL&&LETTER_RE.test(c);
const isMark=c=>!!c&&MARKS_RE.test(c);
const hasArabic=s=>ARABIC_RE.test(String(s==null?"":s));
const hasArabicLetters=s=>{for(const c of String(s==null?"":s))if(isLetter(c))return true;return false};
const stripMarks=s=>String(s==null?"":s).replace(MARKS_ALL,"");
const stripTatweel=s=>String(s==null?"":s).replace(/\u0640/g,"");
/* ---- kashida (tatweel) stretching ---- */
/* one stretch per word, placed at the last point where the two letters really join, so the
   word keeps its shape and only the connections get longer */
const stretchWord=(w,n)=>{
 const cs=[...w],cand=[];
 for(let i=0;i<cs.length-1;i++){
  if(!isLetter(cs[i]))continue;
  let j=i+1;while(j<cs.length&&isMark(cs[j]))j++;
  if(j>=cs.length)continue;
  if(!isLetter(cs[j]))continue;
  if(NO_FWD.test(cs[i])||NO_BWD.test(cs[j]))continue;
  cand.push(j);
 }
 if(!cand.length)return w;
 const at=cand[cand.length-1];
 return cs.slice(0,at).join("")+TATWEEL.repeat(n)+cs.slice(at).join("");
};
const kashida=(s,n)=>{
 const k=Math.max(1,Math.min(8,Math.round(+n||2)));
 const cs=[...String(s==null?"":s)];
 let out="",i=0;
 while(i<cs.length){
  if(!isLetter(cs[i])&&!isMark(cs[i])){out+=cs[i++];continue}
  let j=i;while(j<cs.length&&(isLetter(cs[j])||isMark(cs[j])))j++;
  out+=stretchWord(cs.slice(i,j).join(""),k);
  i=j;
 }
 return out;
};
/* how many words actually got stretched, for the tool's status line */
const kashidaCount=s=>{const m=String(s==null?"":s).match(/\u0640+/g);return m?m.length:0};
/* ---- tashkeel ---- */
const MARKS={fatha:"\u064E",damma:"\u064F",kasra:"\u0650",sukun:"\u0652",shadda:"\u0651",fathatan:"\u064B",dammatan:"\u064C",kasratan:"\u064D"};
const DECOR_POOL=["\u064E","\u064F","\u0650","\u0652","\u064B","\u064C","\u064D"];
/* mode: "one" a fixed mark on every letter, "random" a decorative mix,
   "shadda" a shadda with a moving haraka, "remove" strip everything */
const addMarks=(s,opt)=>{
 opt=opt||{};
 const cs=[...String(s==null?"":s)];
 if(opt.mode==="remove")return stripMarks(s);
 const mark=MARKS[opt.mark]||MARKS.fatha;
 const pool=DECOR_POOL;
 const pick=i=>pool[(i*7+3)%pool.length];
 return cs.map((c,i)=>{
  if(!isLetter(c))return c;
  if(opt.mode==="random")return c+pick(i);
  if(opt.mode==="shadda")return c+"\u0651"+(opt.mark?mark:pick(i+2));
  return c+mark;
 }).join("");
};
/* ---- digits ---- */
const AR_D="٠١٢٣٤٥٦٧٨٩",FA_D="۰۱۲۳۴۵۶۷۸۹";
const digitOf=c=>/[0-9]/.test(c)?c.charCodeAt(0)-48:/[\u0660-\u0669]/.test(c)?c.charCodeAt(0)-0x0660:c.charCodeAt(0)-0x06F0;
const toDigits=(s,to,seps)=>{
 const d=to==="persian"?FA_D:AR_D;
 let out=String(s==null?"":s).replace(/[0-9\u0660-\u0669\u06F0-\u06F9]/g,c=>to==="latin"?String(digitOf(c)):d[digitOf(c)]);
 const DG="0-9\\u0660-\\u0669\\u06F0-\\u06F9";
 if(seps)out=to==="latin"?out.replace(new RegExp("(["+DG+"])\\u066B(["+DG+"])","g"),"$1.$2").replace(new RegExp("(["+DG+"])\\u066C(["+DG+"])","g"),"$1,$2"):out.replace(new RegExp("(["+DG+"])\\.(["+DG+"])","g"),"$1\u066B$2").replace(new RegExp("(["+DG+"]),(["+DG+"])","g"),"$1\u066C$2");
 return out;
};
/* ---- ornaments: one wrap per style ---- */
const ORNAMENTS=[
 {id:"ornate",ar:"﴾ ﴿",en:"﴾ ﴿",wrap:s=>"﴾ "+s+" ﴿"},
 {id:"rub",ar:"۞",en:"۞",wrap:s=>"۞ "+s+" ۞"},
 {id:"star",ar:"٭",en:"٭",wrap:s=>"٭ "+s+" ٭"},
 {id:"floral",ar:"✿",en:"✿",wrap:s=>"✿ "+s+" ✿"},
 {id:"blossom",ar:"❁",en:"❁",wrap:s=>"❁ "+s+" ❁"},
 {id:"spark",ar:"✦",en:"✦",wrap:s=>"✦ "+s+" ✦"},
 {id:"javanese",ar:"꧁ ꧂",en:"꧁ ꧂",wrap:s=>"꧁ "+s+" ꧂"},
 {id:"guillemet",ar:"« »",en:"« »",wrap:s=>"« "+s+" »"},
 {id:"corner",ar:"╰❀ ❀╯",en:"╰❀ ❀╯",wrap:s=>"╰❀ "+s+" ❀╯"},
 {id:"mihrab",ar:"۩",en:"۩",wrap:s=>"۩ "+s+" ۩"}
];
/* between the words instead of around them */
const ornamentWords=s=>String(s==null?"":s).split("\n").map(l=>l.trim().split(/\s+/).filter(Boolean).join(" ٭ ")).join("\n");
/* ---- frames: symmetric glyphs only, so an RTL line never mirrors the border ---- */
const FRAMES=[
 {id:"double",ar:"إطار مزدوج",en:"double",block:(s,m)=>box(s,"✦","═",m)},
 {id:"single",ar:"إطار مفرد",en:"single",block:(s,m)=>box(s,"✿","─",m)},
 {id:"arabic",ar:"أقواس عربية",en:"Arabic brackets",block:s=>perLine(s,"﴾ "," ﴿")},
 {id:"bars",ar:"خطوط جانبية",en:"side bars",block:s=>perLine(s,"┃ "," ┃")},
 {id:"dots",ar:"نقاط",en:"dots",block:s=>perLine(s,"٠· "," ·٠")},
 {id:"starline",ar:"نجوم",en:"stars",block:s=>perLine(s,"✦ "," ✦")}
];
const displayWidth=s=>[...s].length;
/* the border lines are padded to the widest line. A page can pass a real text measurer
   (canvas), so an Arabic line and the rule above it end at the same place instead of a
   character count guessing. Without one, every character counts as one. */
function box(text,corner,rule,measure){
 const lines=String(text==null?"":text).split("\n");
 const m=measure||displayWidth;
 const sp=m(" ")||1;
 const widest=Math.max(6,m(rule.repeat(6)),...lines.map(l=>m(l)));
 const cols=Math.max(6,Math.round((widest+2*sp)/m(rule)));
 const top=corner+rule.repeat(cols)+corner;
 const body=lines.map(l=>"┃ "+l+" ".repeat(Math.max(0,Math.round((widest-m(l))/sp)))+" ┃");
 return [top,...body,top].join("\n");
}
function perLine(text,pre,post){
 return String(text==null?"":text).split("\n").map(l=>pre+l+post).join("\n");
}
/* ---- mirroring ---- */
/* keep every haraka with the letter it belongs to */
const clusters=s=>{const out=[];for(const c of String(s==null?"":s)){if(out.length&&isMark(c))out[out.length-1]+=c;else out.push(c)}return out};
const reverseChars=s=>clusters(s).reverse().join("");
const reverseWords=s=>String(s==null?"":s).split("\n").map(l=>l.trim().split(/\s+/).filter(Boolean).reverse().join(" ")).join("\n");
/* ---- Unicode presentation forms ---- */
/* [code, isolated, initial, medial, final] - the standard Arabic joining table */
const FORMS=[[1569,65152,0,0,0],[1570,65153,0,0,65154],[1571,65155,0,0,65156],[1572,65157,0,0,65158],[1573,65159,0,0,65160],[1574,65161,65163,65164,65162],[1575,65165,0,0,65166],[1576,65167,65169,65170,65168],[1577,65171,0,0,65172],[1578,65173,65175,65176,65174],[1579,65177,65179,65180,65178],[1580,65181,65183,65184,65182],[1581,65185,65187,65188,65186],[1582,65189,65191,65192,65190],[1583,65193,0,0,65194],[1584,65195,0,0,65196],[1585,65197,0,0,65198],[1586,65199,0,0,65200],[1688,64394,0,0,64395],[1587,65201,65203,65204,65202],[1588,65205,65207,65208,65206],[1589,65209,65211,65212,65210],[1590,65213,65215,65216,65214],[1591,65217,65219,65220,65218],[1592,65221,65223,65224,65222],[1593,65225,65227,65228,65226],[1594,65229,65231,65232,65230],[1600,1600,1600,1600,1600],[1601,65233,65235,65236,65234],[1602,65237,65239,65240,65238],[1603,65241,65243,65244,65242],[1604,65245,65247,65248,65246],[1605,65249,65251,65252,65250],[1606,65253,65255,65256,65254],[1607,65257,65259,65260,65258],[1608,65261,0,0,65262],[1609,65263,64488,64489,64509],[1610,65265,65267,65268,65266],[1740,64508,64510,64511,65264],[1670,64378,64380,64381,64379],[1662,64342,64344,64345,64343],[1711,64402,64404,64405,64403],[1705,64398,64400,64401,64399]];
const F={},BACK={};
for(const row of FORMS){
 F[row[0]]=row;
 for(let i=1;i<5;i++)if(row[i])BACK[row[i]]=row[0];
}
/* the lam-alef ligatures, which have no plain two-letter form */
const LIG=[[65269,65270],[65271,65272],[65273,65274],[65275,65276]];
const LIGBASE={65269:"\u0644\u0622",65270:"\u0644\u0622",65271:"\u0644\u0623",65272:"\u0644\u0623",65273:"\u0644\u0625",65274:"\u0644\u0625",65275:"\u0644\u0627",65276:"\u0644\u0627"};
const joinsFwd=c=>c===TATWEEL||!!(F[c.codePointAt(0)]&&F[c.codePointAt(0)][2]);
const joinsBwd=c=>c===TATWEEL||!!(F[c.codePointAt(0)]&&F[c.codePointAt(0)][4]);
const neighbour=(cs,i,step)=>{
 for(let j=i+step;j>=0&&j<cs.length;j+=step){
  const c=cs[j];
  if(isMark(c))continue;
  return isLetter(c)?c:null;
 }
 return null;
};
/* lam + alef has its own glyph, so the pair is replaced before the plain letters */
const LAMALEF={"\u0622":[0xFEF5,0xFEF6],"\u0623":[0xFEF7,0xFEF8],"\u0625":[0xFEF9,0xFEFA],"\u0627":[0xFEFB,0xFEFC]};
/* every letter in its contextual shape, ready to paste where nothing reshapes it */
const shape=s=>{
 const cs=[...String(s==null?"":s)],out=[];
 for(let i=0;i<cs.length;i++){
  const c=cs[i];
  if(!isLetter(c)){out.push(c);continue}
  const prev=neighbour(cs,i,-1),next=neighbour(cs,i,1);
  const a=!!prev&&joinsFwd(prev);
  if(c==="\u0644"&&next&&LAMALEF[next]){
   const pair=LAMALEF[next];
   out.push(String.fromCharCode(a?pair[1]:pair[0]));
   i++;while(i+1<cs.length&&isMark(cs[i+1]))out.push(cs[++i]);
   continue;
  }
  const row=F[c.codePointAt(0)];
  if(!row){out.push(c);continue}
  const b=!!next&&joinsBwd(next);
  const code=a&&b?(row[3]||row[4]):a?(row[4]||row[1]):b?(row[2]||row[1]):row[1];
  out.push(String.fromCharCode(code||row[1]));
 }
 return out.join("");
};
/* every letter on its own, detached from its neighbours */
const detach=s=>{
 let out="";
 for(const c of String(s==null?"":s)){
  if(!isLetter(c)){out+=c;continue}
  const row=F[c.codePointAt(0)];
  out+=String.fromCharCode(row?row[1]:c.codePointAt(0));
 }
 return out;
};
/* presentation forms back to ordinary letters, for the plain-text tool */
const fromPresentation=s=>{
 let out="";
 for(const c of String(s==null?"":s)){
  const cp=c.codePointAt(0);
  if(LIGBASE[cp]){out+=LIGBASE[cp];continue}
  if(cp>=0xFB50&&cp<=0xFEFF){
   if(BACK[cp]){out+=String.fromCharCode(BACK[cp]);continue}
   const lig=Object.keys(LIGBASE).map(Number).find(k=>k===cp);
   if(lig){out+=LIGBASE[lig];continue}
  }
  out+=c;
 }
 return out;
};
/* ---- transliteration, for slugs ---- */
const TR={"ا":"a","أ":"a","إ":"e","آ":"a","ٱ":"a","ب":"b","ت":"t","ث":"th","ج":"j","ح":"h","خ":"kh","د":"d","ذ":"dh","ر":"r","ز":"z","س":"s","ش":"sh","ص":"s","ض":"d","ط":"t","ظ":"z","ع":"a","غ":"gh","ف":"f","ق":"q","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y","ى":"a","ة":"h","ء":"","ئ":"e","ؤ":"o","ﻻ":"la","ﻷ":"la","ﻹ":"le","ﻵ":"la"};
const translit=s=>{let out="";for(const c of stripTatweel(stripMarks(String(s==null?"":s))))out+=TR[c]!==undefined?TR[c]:c;return out};
/* a slug that keeps the Arabic, plus the latin one for anyone who needs ascii */
const slug=s=>{
 const base=stripTatweel(stripMarks(String(s==null?"":s))).trim();
 const clean=x=>x.replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-+|-+$/g,"").toLowerCase();
 return {ar:clean(base),ascii:clean(translit(base))};
};
/* Arabic-aware sorting, used by sort-lines and the tools that list words */
const collator=()=>{try{return new Intl.Collator("ar",{numeric:true,sensitivity:"variant"})}catch(e){return null}};
return {
 TATWEEL,MARKS,
 hasArabic,hasArabicLetters,isLetter,isMark,stripMarks,stripTatweel,
 kashida,kashidaCount,stretchWord,
 addMarks,
 toDigits,digitOf,
 ORNAMENTS,ornamentWords,FRAMES,box,perLine,
 reverseChars,reverseWords,clusters,
 shape,detach,fromPresentation,
 translit,slug,collator
};
});
