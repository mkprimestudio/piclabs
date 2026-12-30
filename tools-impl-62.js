/* piclabs tools - batch 62: bionic reading and emoji removal. Original code, MIT.
   bionic-reading  (original; the bionic-reading idea, no library)
   emoji-remover   (original; Unicode emoji ranges from UTS #51) */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const hookCopy=(el,btn,getText,getHtml)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    const html=getHtml?getHtml():null;
    try{
      if(html&&window.ClipboardItem&&navigator.clipboard.write){
        await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([html],{type:"text/html"}),"text/plain":new Blob([getText()],{type:"text/plain"})})]);
      } else { await navigator.clipboard.writeText(getText()); }
      b.textContent=T("اتنسخ ✓","Copied ✓");
    }catch(e){ b.textContent=T("انسخ يدوي","Copy manually"); }
    setTimeout(()=>{b.textContent=T("انسخ الناتج","Copy the result")},1500);
  });
};

/* ---------------- 1. bionic reading ---------------- */
I["bionic-reading"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text")}<textarea id="bi-in" rows="5" dir="auto" placeholder="${T("الصق نص هنا…","Paste text here…")}"></textarea></label>
    <label>${TXT("How much of each word to bold")}<select id="bi-ratio">
      <option value="0.3">${TXT("Light (first third)")}</option>
      <option value="0.5" selected>${TXT("Medium (first half)")}</option>
      <option value="0.7">${TXT("Strong (first two thirds)")}</option>
    </select></label>
    <div id="bi-out" style="padding:14px 16px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:70px;line-height:1.9;font-size:1.02rem;white-space:pre-wrap;word-break:break-word" dir="auto"></div>
    <button type="button" id="bi-copy" style="justify-self:start">${T("انسخ الناتج","Copy the result")}</button>
  `)}
  ${note(TXT("Bold the start of every word so the eye catches it and the rest of the word comes from memory. Paste the result into a document, a note or a reader that keeps bold text."))}
  </div>`;
  const inp=$("#bi-in",el),ratio=$("#bi-ratio",el),out=$("#bi-out",el);
  const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const run=()=>{
    const r=parseFloat(ratio.value);
    const html=inp.value.split(/(\s+)/).map(tok=>{
      if(!tok||/^\s+$/.test(tok)) return esc(tok);
      const chars=[...tok];
      const letters=chars.filter(c=>/[\p{L}\p{N}]/u.test(c)).length;
      if(!letters) return esc(tok);
      const boldCount=Math.max(1,Math.ceil(letters*r));
      let seen=0,cut=0;
      for(let i=0;i<chars.length;i++){ if(/[\p{L}\p{N}]/u.test(chars[i])){seen++;} if(seen>=boldCount){cut=i+1;break;} }
      return "<b>"+esc(chars.slice(0,cut).join(""))+"</b>"+esc(chars.slice(cut).join(""));
    }).join("");
    out.innerHTML=html;
  };
  [inp,ratio].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"bi-copy",()=>out.textContent,()=>out.innerHTML);
  run();
};

/* ---------------- 2. emoji remover ---------------- */
I["emoji-remover"]=el=>{
  el.className="stage live";
  const EMOJI=/[\u{1F000}-\u{1FAFF}\u{1F1E6}-\u{1F1FF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{200D}\u{20E3}\u{2190}-\u{21FF}\u{2300}-\u{23FF}\u{25A0}-\u{25FF}\u{2900}-\u{297F}\u{3030}\u{303D}\u{3297}\u{3299}]/gu;
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text with emoji")}<textarea id="em-in" rows="5" dir="auto" placeholder="${T("نص فيه إيموجي 🙂","Text with emoji 🙂")}"></textarea></label>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="em-space" style="width:auto"> ${TXT("Replace each emoji with a space")}</label>
      <span id="em-count" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    <div id="em-out" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word" dir="auto"></div>
    <button type="button" id="em-copy" style="justify-self:start">${T("انسخ الناتج","Copy the result")}</button>
  `)}
  ${note(TXT("Strips emoji, flags, symbols and the invisible joiners they leave behind, and keeps the words, the punctuation and the accents. Useful before counting characters or pasting into a form that rejects emoji."))}
  </div>`;
  const inp=$("#em-in",el),space=$("#em-space",el),out=$("#em-out",el),count=$("#em-count",el);
  const run=()=>{
    const src=inp.value;
    const found=(src.match(EMOJI)||[]).length;
    let s=src.replace(EMOJI,space.checked?" ":"");
    if(space.checked) s=s.replace(/ {2,}/g," ").replace(/ +\n/g,"\n");
    out.textContent=s;
    count.textContent=found?(T("اتشال "+found+" إيموجي","Removed "+found+" emoji")):T("مفيش إيموجي في النص","No emoji in the text");
  };
  [inp,space].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"em-copy",()=>out.textContent);
  run();
};
})();
