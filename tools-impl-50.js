/* piclabs tools - batch 50: JSON paths, CRC-32 checksums and MAC addresses, all on your device.
   The JSONPath subset follows the syntax described in RFC 9535 examples (dot and bracket notation, wildcards).
   CRC-32 uses the standard IEEE 802.3 polynomial 0xEDB88320 (public algorithm, no third-party code).
   MAC address formatting follows IEEE 802 (colon, hyphen and Cisco dot notation).
   No third-party code runs here: everything below is plain browser JavaScript. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(ar,en)=>isAr()?ar:en;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=h=>`<p style="margin:12px 0 0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const mono='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;direction:ltr;text-align:left';
const say=(el,id)=>(t,kind)=>{const m=$("#"+id,el);if(!m)return;m.innerHTML=t?`<p style="margin:10px 0 0;font-size:.88rem;color:${kind==="err"?"var(--err,#b00020)":kind==="ok"?"var(--ok,#1b7f3b)":"var(--mute)"}">${E(t)}</p>`:""};
const outBox=(id)=>`<pre id="${id}" style="margin:14px 0 0;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel);font-size:.82rem;${mono};white-space:pre-wrap;word-break:break-word;max-height:320px;overflow:auto"></pre>`;

/* --------------------------------------------------------------- 1. JSONPath */
I["jsonpath"]=el=>{
  el.className="stage live";
  el.innerHTML=`<label style="display:grid;gap:6px">${T("مسار JSONPath","JSONPath")}
      <input id="jp-path" type="text" value="$.users[*].name" style="${mono}" placeholder="$.users[*].name"></label>
    <label style="display:grid;gap:6px;margin-top:12px">${T("الـ JSON","JSON")}
      <textarea id="jp-in" rows="8" style="${mono}" placeholder='{"users":[{"name":"Mona"},{"name":"Ali"}]}'></textarea></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="jp-go">${T("استخرج","Extract")}</button>
      <button type="button" id="jp-copy">${T("انسخ الناتج","Copy the result")}</button>
      <button type="button" id="jp-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="jp-msg"></div>${outBox("jp-out")}
    ${note(T("بيدعم الصيغة النقطية $.a.b والقوسية $['a']['b']، والفهارس [0] و[-1]، والنجمة [*] و.* لكل العناصر. كل الحساب جوه المتصفح.","Supports dot notation $.a.b, brackets $['a']['b'], indexes [0] and [-1], and wildcards [*] and .* over arrays or objects. Everything runs in your browser."))}`;
  const msg=say(el,"jp-msg"),out=$("#jp-out",el);
  const tokens=p=>{
    const t=[];let i=0;
    while(i<p.length){
      const c=p[i];
      if(c==="."){ if(p[i+1]==="."){t.push({k:"deep"});i+=2}else{ i+=1; let m=/^[A-Za-z0-9_$-]+/.exec(p.slice(i)); if(m){t.push({k:"key",v:m[0]});i+=m[0].length}else if(p[i]==="*"){t.push({k:"wild"});i+=1} else throw new Error(T("صيغة غلط بعد النقطة","Bad syntax after the dot")) } }
      else if(c==="["){ const j=p.indexOf("]",i); if(j<0)throw new Error(T("قوس مش مقفول","Unclosed bracket")); const inner=p.slice(i+1,j).trim(); i=j+1;
        if(inner==="*")t.push({k:"wild"});
        else if(/^-?\d+$/.test(inner))t.push({k:"idx",v:Number(inner)});
        else{ const q=inner.replace(/^['"]|['"]$/g,""); if(inner[0]==="'"||inner[0]==='"')t.push({k:"key",v:q}); else t.push({k:"key",v:inner}) } }
      else if(c==="$"){ i+=1 }
      else throw new Error(T("بداية المسار لازم تكون $","A path has to start with $"));
    }
    return t;
  };
  const walk=(nodes,tk)=>{
    const t=tk;
    if(t.k==="wild"){
      let next=[];nodes.forEach(n=>{ if(Array.isArray(n))n.forEach(v=>next.push(v)); else if(n&&typeof n==="object")Object.keys(n).forEach(k=>next.push(n[k])) });
      return next;
    }
    if(t.k==="deep"){
      let acc=[];const rec=v=>{ if(Array.isArray(v))v.forEach(rec); else if(v&&typeof v==="object"){Object.keys(v).forEach(k=>{acc.push(v[k]);rec(v[k])})} };
      nodes.forEach(rec);return acc;
    }
    let next=[];nodes.forEach(n=>{
      if(n==null)return;
      if(t.k==="key"){ if(typeof n==="object"&&!Array.isArray(n)&&t.v in n)next.push(n[t.v]) }
      else if(t.k==="idx"){ if(Array.isArray(n)){ const idx=t.v<0?n.length+t.v:t.v; if(idx>=0&&idx<n.length)next.push(n[idx]) } }
    });
    return next;
  };
  const run=()=>{
    out.textContent="";msg("");
    const path=$("#jp-path",el).value.trim()||"$";
    let data;
    try{ data=JSON.parse($("#jp-in",el).value) }catch(e){ return msg(T("الـ JSON فيه خطأ: ","The JSON has an error: ")+e.message,"err") }
    let tk;
    try{ tk=tokens(path) }catch(e){ return msg(e.message,"err") }
    let nodes=[data];
    for(const t of tk){ nodes=walk(nodes,t); if(!nodes.length)break }
    if(!nodes.length)return msg(T("مفيش نتائج للمسار ده.","No matches for that path."),"err");
    out.textContent=nodes.map(n=>typeof n==="string"?n:JSON.stringify(n,null,2)).join("\n");
    msg(T("عدد النتائج: ","Matches: ")+nodes.length,"ok");
  };
  $("#jp-go",el).addEventListener("click",run);
  $("#jp-copy",el).addEventListener("click",async()=>{const t=out.textContent||"";if(!t)return;try{await navigator.clipboard.writeText(t);msg(T("اتنسخ.","Copied."),"ok")}catch(e){msg(T("النسخ مش متاح، اختار النص وانسخه يدويًا.","Copy is blocked, select the text and copy it."),"err")}});
  $("#jp-clr",el).addEventListener("click",()=>{$("#jp-in",el).value="";out.textContent="";msg("")});
};

/* ------------------------------------------------------------------ 2. CRC32 */
I["crc32"]=el=>{
  el.className="stage live";
  el.innerHTML=`<label style="display:grid;gap:6px">${T("نص","Text")}
      <textarea id="cr-in" rows="5" style="${mono}" placeholder="${T("اكتب أو الصق النص هنا","Type or paste text here")}"></textarea></label>
    <div class="grid" style="margin-top:12px">
      <label>${T("أو ملف","Or a file")}<input id="cr-file" type="file"></label>
      <label>${T("القيمة المتوقعة (اختياري)","Expected value (optional)")}<input id="cr-exp" type="text" style="${mono}" placeholder="1c291ca3"></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="cr-go">${T("احسب CRC-32","Compute CRC-32")}</button>
      <button type="button" id="cr-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="cr-msg"></div>
    <div id="cr-out" style="margin-top:14px"></div>
    ${note(T("حساب CRC-32 القياسي (IEEE 802.3) للنص أو الملف، مع مقارنة بالقيمة المتوقعة لو كتبتها. الملف بيتقرأ على جهازك ومش بيترفع.","Standard CRC-32 (IEEE 802.3) for text or a file, with a comparison against an expected value if you give one. The file is read on your device and is never uploaded."))}`;
  const msg=say(el,"cr-msg"),out=$("#cr-out",el);
  let table=null;
  const mk=()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t};
  const crc32=bytes=>{if(!table)table=mk();let c=0xFFFFFFFF;for(let i=0;i<bytes.length;i++)c=table[(c^bytes[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
  const hex=v=>v.toString(16).padStart(8,"0");
  const row=(k,v)=>`<div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line)"><span style="color:var(--mute);min-width:150px">${E(k)}</span><span style="font-weight:600;${mono}">${E(v)}</span></div>`;
  const run=async()=>{
    out.innerHTML="";msg("");
    const f=$("#cr-file",el).files&&$("#cr-file",el).files[0];
    let bytes,name;
    if(f){ bytes=new Uint8Array(await f.arrayBuffer()); name=f.name }
    else{ const t=$("#cr-in",el).value; if(!t){return msg(T("اكتب نص أو اختار ملف الأول","Type text or pick a file first"),"err")} bytes=new TextEncoder().encode(t); name=T("النص","text") }
    const v=crc32(bytes),h=hex(v);
    const exp=($("#cr-exp",el).value||"").trim().toLowerCase().replace(/^0x/,"");
    out.innerHTML=row(T("المصدر","Source"),name+" ("+bytes.length+" bytes)")+row("CRC-32 (hex)",h)+row("CRC-32 (decimal)",String(v))
      +(exp?row(T("المقارنة","Comparison"),exp===h?T("مطابق ✔","Matches ✔"):T("مش مطابق ✘ — المتوقع "+exp,"Does not match ✘ — expected "+exp)):"");
    if(exp)msg(exp===h?T("النتيجة مطابقة.","It matches."):T("النتيجة مش مطابقة.","It does not match."),exp===h?"ok":"err");
  };
  $("#cr-go",el).addEventListener("click",run);
  $("#cr-clr",el).addEventListener("click",()=>{$("#cr-in",el).value="";$("#cr-file",el).value="";$("#cr-exp",el).value="";out.innerHTML="";msg("")});
};

/* ------------------------------------------------------------ 3. MAC address */
I["mac-address"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div class="grid">
      <label>${T("عدد العناوين","How many")}<input id="mc-n" type="number" min="1" max="200" value="5"></label>
      <label>${T("الصيغة","Format")}<select id="mc-fmt">
        <option value="colon">aa:bb:cc:dd:ee:ff</option>
        <option value="dash">aa-bb-cc-dd-ee-ff</option>
        <option value="dot">aabb.ccdd.eeff</option>
        <option value="plain">aabbccddeeff</option></select></label>
      <label>${T("بادئة OUI (اختياري)","OUI prefix (optional)")}<input id="mc-oui" type="text" placeholder="00:1A:2B" style="${mono}"></label>
      <label>${T("نوع العنوان","Address type")}<select id="mc-type">
        <option value="asis" selected>${T("زي ما هي (من غير تعديل)","As typed (no bit change)")}</option>
        <option value="local">${T("محلي (locally administered)","Locally administered")}</option>
        <option value="universal">${T("عام (من مصنّع)","Universally administered")}</option>
        <option value="multicast">${T("Multicast","Multicast")}</option></select></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="mc-go">${T("ولّد","Generate")}</button>
      <button type="button" id="mc-copy">${T("انسخ","Copy")}</button>
      <button type="button" id="mc-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="mc-msg"></div>${outBox("mc-out")}
    ${note(T("عناوين عشوائية للاختبار والمحاكاة، مش عناوين جهاز حقيقي. التوليد بيتم على جهازك.","Random addresses for testing and simulation, not a real device's address. They are generated on your device."))}`;
  const msg=say(el,"mc-msg"),out=$("#mc-out",el);
  const rb=()=>Math.floor(Math.random()*256);
  const run=()=>{
    out.textContent="";msg("");
    let n=Math.max(1,Math.min(200,Number($("#mc-n",el).value)||1));
    const fmt=$("#mc-fmt",el).value,type=$("#mc-type",el).value;
    const ouiRaw=($("#mc-oui",el).value||"").replace(/[^0-9a-fA-F]/g,"");
    if(ouiRaw && ouiRaw.length!==6)return msg(T("بادئة OUI لازم تكون 3 بايت (6 خانات hex)","An OUI prefix has to be 3 bytes (6 hex digits)"),"err");
    const lines=[];
    for(let i=0;i<n;i++){
      let b=[];
      if(ouiRaw){ for(let k=0;k<3;k++)b.push(parseInt(ouiRaw.substr(k*2,2),16)) }
      else { b=[rb(),rb(),rb()] }
      b.push(rb(),rb(),rb());
      if(type==="asis"){/* keep the bytes exactly as given */}
      else if(type==="local")b[0]=(b[0]|2)&0xFE;
      else if(type==="universal")b[0]=b[0]&0xFE;
      else if(type==="multicast")b[0]=b[0]|1;
      const h=b.map(x=>x.toString(16).padStart(2,"0"));
      if(fmt==="colon")lines.push(h.join(":"));
      else if(fmt==="dash")lines.push(h.join("-"));
      else if(fmt==="dot")lines.push(h.join("").replace(/(.{4})(?=.)/g,"$1."));
      else lines.push(h.join(""));
    }
    out.textContent=lines.join("\n");
    msg(T("عدد العناوين: ","Generated: ")+lines.length,"ok");
  };
  $("#mc-go",el).addEventListener("click",run);
  $("#mc-copy",el).addEventListener("click",async()=>{const t=out.textContent||"";if(!t)return;try{await navigator.clipboard.writeText(t);msg(T("اتنسخ.","Copied."),"ok")}catch(e){msg(T("النسخ مش متاح، اختار النص وانسخه يدويًا.","Copy is blocked, select the text and copy it."),"err")}});
  $("#mc-clr",el).addEventListener("click",()=>{out.textContent="";msg("")});
};
})();
