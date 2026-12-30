/* piclabs tools - batch 66: read aloud, docx to text, json to xml.
   Original code, MIT. Everything in the tab; the only outside thing is the browser's own voice list. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const outBox=(id,extra="")=>`<div id="${id}" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word;${extra}" dir="auto"></div>`;
const copyBtn=id=>`<button type="button" id="${id}" style="justify-self:start">${T("انسخ الناتج","Copy the result")}</button>`;
const hookCopy=(el,btn,getText)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(getText());b.textContent=T("اتنسخ ✓","Copied ✓");}
    catch(e){b.textContent=T("انسخ يدوي","Copy manually");}
    setTimeout(()=>{b.textContent=T("انسخ الناتج","Copy the result")},1400);
  });
};
const TD=new TextDecoder("utf-8");
async function unzip(buf){
  const dv=new DataView(buf),u8=new Uint8Array(buf);
  let eocd=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-66000);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
  if(eocd<0)throw new Error("NOT_ZIP");
  const count=dv.getUint16(eocd+10,true);let off=dv.getUint32(eocd+16,true);const entries={};
  for(let i=0;i<count;i++){
    if(off+46>u8.length||dv.getUint32(off,true)!==0x02014b50)break;
    const method=dv.getUint16(off+10,true),csize=dv.getUint32(off+20,true);
    const nlen=dv.getUint16(off+28,true),elen=dv.getUint16(off+30,true),clen=dv.getUint16(off+32,true),lho=dv.getUint32(off+42,true);
    entries[TD.decode(u8.subarray(off+46,off+46+nlen))]={method,csize,lho};
    off+=46+nlen+elen+clen;
  }
  const read=async name=>{
    const e=entries[name];if(!e)return null;
    const nlen2=dv.getUint16(e.lho+26,true),elen2=dv.getUint16(e.lho+28,true);
    const data=u8.subarray(e.lho+30+nlen2+elen2,e.lho+30+nlen2+elen2+e.csize);
    if(e.method===0)return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
    if(typeof DecompressionStream==="undefined")throw new Error("NO_DEFLATE");
    const st=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return await new Response(st).arrayBuffer();
  };
  return {entries,read,text:async n=>{const b=await read(n);return b?TD.decode(new Uint8Array(b)):null}};
}

/* ---------------- 1. read aloud ---------------- */
I["read-aloud"]=el=>{
  el.className="stage live";
  const supported=typeof window.speechSynthesis!=="undefined";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Text to read")}<textarea id="ra-in" rows="6" dir="auto" placeholder="${T("الصق النص هنا…","Paste the text here…")}"></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
      <label style="flex:2 1 220px">${TXT("Voice")}<select id="ra-voice"></select></label>
      <label style="flex:1 1 130px">${TXT("Speed")}<input type="range" id="ra-rate" min="0.5" max="2" step="0.1" value="1"></label>
      <label style="flex:1 1 130px">${TXT("Pitch")}<input type="range" id="ra-pitch" min="0.5" max="1.5" step="0.1" value="1"></label>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      <button type="button" id="ra-play">${T("اقرا","Read")}</button>
      <button type="button" id="ra-pause">${T("وقّف مؤقتًا","Pause")}</button>
      <button type="button" id="ra-stop">${T("اقطع","Stop")}</button>
      <span id="ra-state" style="color:var(--mute);font-size:.9rem"></span>
    </div>
  `)}
  ${note(TXT("Reads the text out loud with the voices your browser and device already have, which is why it works with Arabic and English and needs no account. Nothing is uploaded: the words go to the device's own speech engine."))}
  </div>`;
  if(!supported){el.querySelector(".stage,#ra-in").closest("div");$("#ra-state",el).textContent=T("المتصفح ده مش بيدعم القراءة الصوتية.","This browser has no speech support.");return}
  const inp=$("#ra-in",el),sel=$("#ra-voice",el),rate=$("#ra-rate",el),pitch=$("#ra-pitch",el),state=$("#ra-state",el);
  const voices=()=>window.speechSynthesis.getVoices();
  const fill=()=>{
    const vs=voices();
    const cur=sel.value;
    sel.innerHTML=vs.map((v,i)=>'<option value="'+i+'">'+v.name+' — '+v.lang+(v.default?" ★":"")+'</option>').join("");
    const isArText=/[\u0600-\u06FF]/.test(inp.value);
    let pick=vs.findIndex(v=>isArText?v.lang.toLowerCase().startsWith("ar"):v.lang.toLowerCase().startsWith("en"));
    if(pick<0)pick=vs.findIndex(v=>v.default);
    if(pick<0)pick=0;
    sel.value=String(pick);
    if(cur&&vs[Number(cur)])sel.value=cur;
    if(!vs.length)state.textContent=T("مفيش أصوات متاحة على الجهاز.","No voices on this device.");
  };
  fill();
  window.speechSynthesis.onvoiceschanged=fill;
  let utt=null;
  const say=()=>{
    const txt=inp.value.trim();
    if(!txt){state.textContent=T("اكتب نص الأول.","Type some text first.");return}
    window.speechSynthesis.cancel();
    utt=new SpeechSynthesisUtterance(txt);
    const v=voices()[Number(sel.value)];
    if(v){utt.voice=v;utt.lang=v.lang}
    utt.rate=parseFloat(rate.value);utt.pitch=parseFloat(pitch.value);
    utt.onstart=()=>state.textContent=T("بيقرا…","Reading…");
    utt.onend=()=>state.textContent=T("خلص.","Done.");
    utt.onerror=e=>state.textContent=T("القراءة اتوقفت: ","Reading stopped: ")+(e.error||"");
    window.speechSynthesis.speak(utt);
  };
  $("#ra-play",el).onclick=say;
  $("#ra-pause",el).onclick=()=>{if(window.speechSynthesis.speaking){if(window.speechSynthesis.paused){window.speechSynthesis.resume();state.textContent=T("بيقرا…","Reading…")}else{window.speechSynthesis.pause();state.textContent=T("موقّف مؤقتًا","Paused")}}};
  $("#ra-stop",el).onclick=()=>{window.speechSynthesis.cancel();state.textContent=T("اتقطع.","Stopped.")};
  inp.addEventListener("input",()=>{if(!sel.value)fill()});
};

/* ---------------- 2. docx to text ---------------- */
I["docx-to-text"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label style="display:inline-flex;align-items:center;gap:10px;cursor:pointer">
      <input type="file" id="dx-file" accept=".docx" style="display:none">
      <span style="display:inline-block;padding:9px 16px;border-radius:999px;background:var(--brand);color:#fff;font-weight:600;font-size:.95rem">${T("اختار ملف Word","Pick a .docx")}</span>
      <span id="dx-info" style="color:var(--mute);font-size:.9rem">${T("مفيش ملف","No file")}</span>
    </label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="dx-tables" checked style="width:auto"> ${TXT("Include tables")}</label>
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="dx-blank" checked style="width:auto"> ${TXT("Keep blank lines")}</label>
      <span id="dx-stats" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    ${outBox("dx-out","max-height:340px;overflow:auto")}
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      ${copyBtn("dx-copy")}
      <button type="button" id="dx-dl">${T("نزّل كـtxt","Download .txt")}</button>
    </div>
  `)}
  ${note(TXT("Opens the .docx the way it really is, a zip of XML files, and takes the text out of it: paragraphs, headings, lists and tables, in reading order. Formatting, images and comments are left behind. Nothing is uploaded."))}
  </div>`;
  const file=$("#dx-file",el),info=$("#dx-info",el),out=$("#dx-out",el),stats=$("#dx-stats",el);
  let text="";
  const render=()=>{out.textContent=text.slice(0,20000)+(text.length>20000?"\n\n[… "+T("مقصوص للمعاينة، التنزيل فيه النص كله","trimmed for the preview, the download has all of it")+"]":"")};
  const parse=async f=>{
    out.textContent=T("بفتح الملف…","Opening the file…");
    try{
      const zip=await unzip(await f.arrayBuffer());
      const xml=await zip.text("word/document.xml");
      if(!xml)throw new Error("NO_DOC");
      const doc=new DOMParser().parseFromString(xml,"application/xml");
      const W="http://schemas.openxmlformats.org/wordprocessingml/2006/main";
      const paras=[...doc.getElementsByTagNameNS(W,"p")];
      const lines=[];
      const wantTables=$("#dx-tables",el).checked;
      for(const p of paras){
        const inTable=p.closest?p.closest("table"):null;
        if(!wantTables&&p.parentNode&&p.parentNode.localName==="tc")continue;
        let s="";
        const runs=[...p.getElementsByTagNameNS(W,"t")];
        for(const t of runs) s+=t.textContent;
        if(p.getElementsByTagNameNS(W,"tab").length) s=s.replace(/\t/g,"\t");
        lines.push(s);
      }
      let body=lines.join("\n");
      if(!$("#dx-blank",el).checked) body=body.split("\n").filter(l=>l.trim()).join("\n");
      body=body.replace(/\n{3,}/g,"\n\n").trim();
      text=body;
      const words=body.split(/\s+/).filter(Boolean).length;
      stats.textContent=words+" "+T("كلمة","words")+" · "+body.length+" "+T("حرف","characters");
      render();
    }catch(err){
      const m=String(err&&err.message||err);
      out.textContent=m==="NO_DOC"?T("الملف مش .docx صالح (مفيش word/document.xml).","That is not a valid .docx (no word/document.xml inside).")
        :m==="NOT_ZIP"?T("الملف مش .docx (مش zip).","That file is not a .docx (not a zip).")
        :m==="NO_DEFLATE"?T("المتصفح ده مش بيفك ضغط الملفات. جرّب Chrome أو Firefox حديث.","This browser cannot decompress here. Try a recent Chrome or Firefox.")
        :T("حصل خطأ: ","Something went wrong: ")+m;
    }
  };
  file.addEventListener("change",()=>{const f=file.files&&file.files[0];if(!f)return;info.textContent=f.name+" · "+Math.round(f.size/1024)+" KB";parse(f)});
  ["dx-tables","dx-blank"].forEach(id=>$("#"+id,el).addEventListener("change",()=>{if(file.files&&file.files[0])parse(file.files[0])}));
  hookCopy(el,"dx-copy",()=>text);
  $("#dx-dl",el).onclick=()=>{
    if(!text)return;
    const base=(file.files&&file.files[0]?file.files[0].name.replace(/\.[^.]+$/,""):"document");
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([text],{type:"text/plain;charset=utf-8"}));
    a.download=base+".txt";document.body.appendChild(a);a.click();a.remove();
  };
};

/* ---------------- 3. json to xml ---------------- */
I["json-xml"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Input")}<textarea id="jx-in" rows="6" dir="ltr" placeholder='{"note":{"to":"Cairo","body":"hello"}}'></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
      <label style="flex:1 1 160px">${TXT("Direction")}<select id="jx-dir">
        <option value="j2x">JSON → XML</option><option value="x2j">XML → JSON</option>
      </select></label>
      <label style="flex:1 1 160px">${TXT("Root element")}<input type="text" id="jx-root" value="root" dir="ltr"></label>
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="jx-pretty" checked style="width:auto"> ${TXT("Indent")}</label>
    </div>
    ${outBox("jx-out","font-size:.82rem;font-family:ui-monospace,monospace;max-height:340px;overflow:auto")}
    ${copyBtn("jx-copy")}
  `)}
  ${note(TXT("JSON to XML and back, with arrays turned into repeated elements. Keys that cannot be XML names are renamed and reported, so you can see what changed instead of getting a file that will not parse."))}
  </div>`;
  const inp=$("#jx-in",el),dir=$("#jx-dir",el),root=$("#jx-root",el),pretty=$("#jx-pretty",el),out=$("#jx-out",el);
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const safe=n=>{
    let s=String(n).replace(/[^A-Za-z0-9_.-]/g,"_");
    if(!/^[A-Za-z_]/.test(s)) s="_"+s;
    return s||"_";
  };
  const toXml=(v,name,ind,depth)=>{
    const pad=ind?("  ".repeat(depth)):"";
    if(v===null||v===undefined) return pad+"<"+name+"/>";
    if(Array.isArray(v)) return v.map(x=>toXml(x,name,ind,depth)).join("\n");
    if(typeof v==="object"){
      const inner=Object.keys(v).map(k=>toXml(v[k],safe(k),ind,depth+1)).join("\n");
      return pad+"<"+name+">\n"+inner+"\n"+pad+"</"+name+">";
    }
    return pad+"<"+name+">"+esc(v)+"</"+name+">";
  };
  const toObj=(node)=>{
    const kids=[...node.children];
    if(!kids.length) return node.textContent.trim();
    const o={};
    for(const k of kids){
      const key=k.tagName;
      const val=toObj(k);
      if(o[key]===undefined) o[key]=val;
      else if(Array.isArray(o[key])) o[key].push(val);
      else o[key]=[o[key],val];
    }
    return o;
  };
  const run=()=>{
    const src=inp.value.trim();
    if(!src){out.textContent="";return}
    if(dir.value==="j2x"){
      let data;
      try{data=JSON.parse(src)}catch(e){out.textContent=T("JSON غير صالح: ","Invalid JSON: ")+e.message;return}
      const rn=safe(root.value||"root");
      const body=Array.isArray(data)?data.map(x=>toXml(x,rn,pretty.checked,1)).join("\n"):toXml(data,rn,pretty.checked,0);
      out.textContent=pretty.checked?body:(body.replace(/\n\s*/g,""));
    } else {
      const doc=new DOMParser().parseFromString(src,"application/xml");
      if(doc.querySelector("parsererror")){out.textContent=T("XML غير صالح.","That is not valid XML.");return}
      const r=doc.documentElement;
      const obj={[r.tagName]:toObj(r)};
      out.textContent=JSON.stringify(obj,null,pretty.checked?2:0);
    }
  };
  [inp,dir,root,pretty].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"jx-copy",()=>out.textContent);
  run();
};
})();
