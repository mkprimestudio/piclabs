/* piclabs tools - batch 20: Arabic text effects.
   Ornaments, kashida stretching, tashkeel, Arabic-Indic digits, frames, mirroring and the
   Unicode presentation forms. Everything runs on the Arabic engine in arabic-text.js, so the
   rules (which letters join, which digits map where) live in one tested place. */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const A=window.PLAR;
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
/* Arabic counts differ by number: one, two, 3-10 and 11+ each take a different word */
const count=(n,one,two,few,many)=>{n=+n;return n===1?one:n===2?two:(n>=3&&n<=10)?n+" "+few:n+" "+many};
const ESC=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

const copyText=async t=>{
 let ok=false;
 try{await navigator.clipboard.writeText(t);ok=true}catch(e){}
 if(!ok){
  const ta=document.createElement("textarea");
  ta.value=t;ta.setAttribute("readonly","");ta.style.position="fixed";ta.style.top="-1000px";ta.style.opacity="0";
  document.body.append(ta);ta.select();
  try{ok=document.execCommand("copy")}catch(e){}
  ta.remove();
 }
 return ok;
};

/* the shared shell: one Arabic textarea, the tool's own options, and the result */
const shell=(el,cfg)=>{
 el.className="stage live";
 el.innerHTML=`<div class="arwrap">
  <label>${ESC(cfg.inLabel)}<textarea id="in" rows="${cfg.rows||5}" dir="rtl" class="artext" spellcheck="false" placeholder="${ESC(cfg.ph||"")}"></textarea></label>
  ${cfg.opts?`<div class="aropts">${cfg.opts}</div>`:""}
  <p class="msg" id="st"></p>
  <label>${ESC(cfg.outLabel)}<textarea id="out" rows="${cfg.outRows||6}" dir="rtl" readonly class="artext"></textarea></label>
  <div class="arbtns"><button type="button" id="copy">${ESC(T("انسخ النتيجة","Copy the result"))}</button><button type="button" id="clear">${ESC(T("مسح","Clear"))}</button></div>
 </div>`;
 const inp=$("#in",el),out=$("#out",el),st=$("#st",el);
 const setSt=(msg,warn)=>{st.textContent=msg||"";st.classList.toggle("warn",!!warn)};
 $("#copy",el).onclick=async()=>{
  if(!out.value){setSt(T("مفيش نتيجة تنسخها لسه.","There is nothing to copy yet."));return}
  setSt(await copyText(out.value)?T("اتنسخت.","Copied."):T("مش قادر أنسخ. حدد النص وانسخه بنفسك.","Could not copy. Select the text and copy it yourself."));
 };
 $("#clear",el).onclick=()=>{inp.value="";run();inp.focus()};
 const run=()=>{
  const v=inp.value;
  if(!v.trim()){out.value="";setSt(T("اكتب أو الصق نص عربي الأول.","Type or paste Arabic text first."));return}
  cfg.run(v,{out,setSt,el});
 };
 inp.addEventListener("input",run);
 run();
 return {inp,out,setSt,run};
};

/* the real text width, so the frame's top rule lines up with the Arabic inside it */
const measurer=el=>{
 try{
  const cv=document.createElement("canvas").getContext("2d");
  const cs=getComputedStyle(el);
  cv.font=(cs.fontSize||"17px")+" "+(cs.fontFamily||"sans-serif");
  return t=>cv.measureText(t).width;
 }catch(e){return null}
};

/* a list result: one line per style, each with its own copy button */
const list=(el,items,onCopy)=>{
 const box=$("#list",el);
 box.innerHTML=items.map((it,i)=>`<div class="arline"><span class="arline-t" dir="rtl">${ESC(it.text)}</span><button type="button" class="arline-c" data-i="${i}">${ESC(T("انسخ","Copy"))}</button></div>`).join("");
 box.onclick=async e=>{
  const b=e.target.closest(".arline-c");if(!b)return;
  const ok=await copyText(items[+b.dataset.i].text);
  b.textContent=ok?T("اتنسخ","Copied"):T("مش قادر","Failed");
  setTimeout(()=>{b.textContent=T("انسخ","Copy")},1400);
  if(onCopy)onCopy(ok);
 };
};

/* ---- 1. ornaments ---- */
I["arabic-ornament"]=el=>{
 el.className="stage live";
 el.innerHTML=`<div class="arwrap">
  <label>${ESC(T("النص العربي","Arabic text"))}<textarea id="in" rows="3" dir="rtl" class="artext" spellcheck="false" placeholder="مثال: كل سنة وإنت طيب"></textarea></label>
  <p class="msg" id="st"></p>
  <div class="arlist" id="list"></div>
 </div>`;
 const inp=$("#in",el),st=$("#st",el);
 const run=()=>{
  const v=inp.value.trim();
  if(!v){$("#list",el).innerHTML="";st.textContent=T("اكتب أو الصق نص عربي الأول.","Type or paste Arabic text first.");return}
  if(!A.hasArabicLetters(v)){st.textContent=T("النص ده مفيهوش حروف عربية. الأداة دي بتزخرف العربي، وفيه أدوات تانية للحروف اللاتينية.","This text has no Arabic letters. This tool decorates Arabic; the Latin styles are in the other text tools.");$("#list",el).innerHTML="";return}
  const lines=v.split("\n").map(l=>l.trim()).filter(Boolean);
  const items=[];
  for(const o of A.ORNAMENTS)items.push({text:lines.map(l=>o.wrap(l)).join("\n")});
  items.push({text:A.ornamentWords(v)});
  list(el,items);
  st.textContent=T("اختار الشكل اللي يعجبك ودوس انسخ.","Pick the one you like and press copy.");
 };
 inp.addEventListener("input",run);run();
};

/* ---- 2. kashida ---- */
I["arabic-kashida"]=el=>{
 const amounts=[1,2,3,4,5,6];
 shell(el,{
  inLabel:T("النص العربي","Arabic text"),
  outLabel:T("بعد التطويل","Stretched"),
  ph:"مثال: نص تجريبي للتطويل",
  opts:`<label>${ESC(T("مقدار التطويل","Stretch amount"))}<select id="amt">${amounts.map(n=>`<option value="${n}"${n===2?" selected":""}>${n}</option>`).join("")}</select></label>`,
  run:(v,{out,setSt})=>{
   if(!A.hasArabicLetters(v)){out.value="";setSt(T("مفيش حروف عربية في النص، والكشيدة بتشتغل على الحروف المتصلة بس.","There are no Arabic letters here; kashida only stretches joined Arabic letters."),true);return}
   const n=+$("#amt",el).value;
   const res=A.kashida(v,n);
   out.value=res;
   const c=A.kashidaCount(res);
   setSt(c?T("اتطوّلت "+count(c,"كلمة واحدة","كلمتين","كلمات","كلمة")+" بالكشيدة.","Stretched "+c+" word"+(c===1?"":"s")+" with kashida."):T("مفيش مكان صالح للتطويل في النص ده: الكشيدة بتحتاج حرفين متصلين.","No place to stretch here: kashida needs two letters that join."),!c);
  }
 });
 $("#amt",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
};

/* ---- 3. tashkeel ---- */
I["arabic-tashkeel"]=el=>{
 const marks=[["fatha","فتحة","fatha"],["damma","ضمة","damma"],["kasra","كسرة","kasra"],["sukun","سكون","sukun"],["fathatan","تنوين فتح","fathatan"],["dammatan","تنوين ضم","dammatan"],["kasratan","تنوين كسر","kasratan"]];
 shell(el,{
  inLabel:T("النص العربي","Arabic text"),
  outLabel:T("بعد التشكيل","After tashkeel"),
  ph:"مثال: الحمد لله رب العالمين",
  opts:`<label>${ESC(T("الطريقة","Method"))}<select id="mode">
   <option value="one">${ESC(T("علامة واحدة على كل حرف","One mark on every letter"))}</option>
   <option value="random">${ESC(T("تشكيل عشوائي للزينة","Random decorative marks"))}</option>
   <option value="shadda">${ESC(T("شدة وحركة","Shadda with a haraka"))}</option>
   <option value="remove">${ESC(T("إزالة التشكيل","Remove the tashkeel"))}</option>
  </select></label>
  <label id="markWrap">${ESC(T("العلامة","The mark"))}<select id="mark">${marks.map(([k,ar])=>`<option value="${k}">${ESC(isAr()?ar:k)}</option>`).join("")}</select></label>`,
  run:(v,{out,setSt})=>{
   const mode=$("#mode",el).value;
   $("#markWrap",el).style.display=mode==="one"||mode==="shadda"?"":"none";
   if(!A.hasArabicLetters(v)){out.value="";setSt(T("مفيش حروف عربية في النص.","There are no Arabic letters here."),true);return}
   const res=A.addMarks(v,{mode,mark:$("#mark",el).value});
   out.value=res;
   if(mode==="remove"){
    const before=(v.match(/[\u064B-\u0652]/g)||[]).length;
    setSt(before?T("اتشال "+count(before,"علامة واحدة","علامتين","علامات","علامة")+" تشكيل.","Removed "+before+" mark"+(before===1?"":"s")+"."):T("النص أصلاً مفيهوش تشكيل.","The text had no tashkeel to remove."),!before);
   }else if(mode==="one"){
    setSt(T("علامة واحدة على كل حرف دي للزينة، مش تصحيح لغوي. لو محتاج تشكيل صحيح، راجعه بنفسك.","One mark on every letter is decoration, not correct grammar. For real tashkeel, review it yourself."));
   }else{
    setSt(T("التشكيل العشوائي للزينة بس، مش تصحيح لغوي. لو محتاج تشكيل صحيح، راجعه بنفسك.","Random marks are decoration only, not correct grammar. For real tashkeel, review it yourself."));
   }
  }
 });
 $("#mode",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
 $("#mark",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
};

/* ---- 4. Arabic-Indic digits ---- */
I["arabic-indic-digits"]=el=>{
 shell(el,{
  inLabel:T("النص أو الأرقام","Text or numbers"),
  outLabel:T("النتيجة","Result"),
  ph:"مثال: الطلب رقم 1250.50 جنيه",
  opts:`<label>${ESC(T("حوّل إلى","Convert to"))}<select id="to">
   <option value="arabic">${ESC(T("أرقام عربية هندية ١٢٣","Arabic-Indic ١٢٣"))}</option>
   <option value="latin">${ESC(T("أرقام لاتينية 123","Latin 123"))}</option>
   <option value="persian">${ESC(T("أرقام فارسية ۱۲۳","Persian ۱۲۳"))}</option>
  </select></label>
  <label class="archk"><input type="checkbox" id="seps"> ${ESC(T("غيّر الفاصلة العشرية والآلاف للشكل العربي (٫ ٬)","Use the Arabic decimal and thousands marks (٫ ٬)"))}</label>`,
  run:(v,{out,setSt})=>{
   if(!/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(v)){out.value="";setSt(T("مفيش أرقام في النص ده.","There are no numbers in this text."),true);return}
   const to=$("#to",el).value,seps=$("#seps",el).checked;
   const res=A.toDigits(v,to,seps);
   out.value=res;
   const n=(v.match(/[0-9\u0660-\u0669\u06F0-\u06F9]/g)||[]).length;
   setSt(T("اتحوّل "+count(n,"رقم واحد","رقمان","أرقام","رقمًا")+".","Converted "+n+" digit"+(n===1?"":"s")+"."));
  }
 });
 $("#to",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
 $("#seps",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
};

/* ---- 5. frames ---- */
I["arabic-text-frame"]=el=>{
 el.className="stage live";
 el.innerHTML=`<div class="arwrap">
  <label>${ESC(T("النص العربي","Arabic text"))}<textarea id="in" rows="3" dir="rtl" class="artext" spellcheck="false" placeholder="مثال: عرض خاص لفترة محدودة"></textarea></label>
  <p class="msg" id="st"></p>
  <div class="arlist" id="list"></div>
 </div>`;
 const inp=$("#in",el),st=$("#st",el);
 const run=()=>{
  const v=inp.value.trim();
  if(!v){$("#list",el).innerHTML="";st.textContent=T("اكتب أو الصق نص عربي الأول.","Type or paste Arabic text first.");return}
  if(!A.hasArabicLetters(v)){st.textContent=T("النص ده مفيهوش حروف عربية. الإطارات دي معمولة للنص العربي، وفيه أدوات تصميم تانية للنص اللاتيني.","This text has no Arabic letters. These frames are made for Arabic text; the design tools cover Latin text.");$("#list",el).innerHTML="";return}
  const m=measurer(inp);
  const items=A.FRAMES.map(f=>({text:f.block(v,m)}));
  list(el,items);
  st.textContent=T("كل إطار جاهز للنسخ. الأسطر بتتحفظ زي ما هي.","Every frame is ready to copy, with your line breaks kept.");
 };
 inp.addEventListener("input",run);run();
};

/* ---- 6. mirror ---- */
I["arabic-mirror-text"]=el=>{
 shell(el,{
  inLabel:T("النص العربي","Arabic text"),
  outLabel:T("النص المعكوس","Mirrored"),
  ph:"مثال: السلام عليكم",
  opts:`<label>${ESC(T("طريقة العكس","What to reverse"))}<select id="mode">
   <option value="chars">${ESC(T("ترتيب الحروف","Letter order"))}</option>
   <option value="words">${ESC(T("ترتيب الكلمات","Word order"))}</option>
   <option value="both">${ESC(T("الاتنين","Both"))}</option>
  </select></label>`,
  run:(v,{out,setSt})=>{
   if(!A.hasArabicLetters(v)){out.value="";setSt(T("مفيش حروف عربية في النص.","There are no Arabic letters here."),true);return}
   const mode=$("#mode",el).value;
   let res=v;
   if(mode==="chars")res=A.reverseChars(v);
   else if(mode==="words")res=A.reverseWords(v);
   else res=A.reverseWords(A.reverseChars(v));
   out.value=res;
   setSt(mode==="chars"?T("اتعكس ترتيب الحروف، وكل حركة فضلت مع حرفها.","Letters are reversed, and every haraka stayed with its letter."):T("اتعكس ترتيب الكلمات، وكل كلمة فضلت زي ما هي.","Word order is reversed and every word kept its own letters."));
  }
 });
 $("#mode",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
};

/* ---- 7. presentation forms ---- */
I["arabic-presentation-forms"]=el=>{
 shell(el,{
  inLabel:T("النص العربي","Arabic text"),
  outLabel:T("النتيجة","Result"),
  ph:"مثال: محمد",
  opts:`<label>${ESC(T("الشكل","Form"))}<select id="mode">
   <option value="detach">${ESC(T("حروف منفصلة","Detached letters"))}</option>
   <option value="shape">${ESC(T("كلمات متصلة جاهزة","Pre-shaped words"))}</option>
  </select></label>`,
  run:(v,{out,setSt})=>{
   if(!A.hasArabicLetters(v)){out.value="";setSt(T("مفيش حروف عربية في النص.","There are no Arabic letters here."),true);return}
   const mode=$("#mode",el).value;
   out.value=mode==="detach"?A.detach(v):A.shape(v);
   setSt(T("دي صور الحروف في يونيكود: بتطلع بنفس الشكل في أي برنامج، لكن البحث والنسخ بيتعاملوا معاها كحروف مختلفة. لو النسخ طلع غريب، استخدم أداة «تحويل النص المزخرف لنص عادي».","These are Unicode presentation forms: they keep their shape in any program, but search and copy treat them as different characters. If a paste looks wrong, run it through Fancy Text to Plain Text."));
  }
 });
 $("#mode",el).addEventListener("change",()=>$("#in",el).dispatchEvent(new Event("input")));
};
})();
