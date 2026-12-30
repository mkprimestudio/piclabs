/* piclabs tools - batch 67: gzip, .env converter, HTML accessibility checker, certificate decoder.
   Original code, MIT. Everything runs in the tab: no outside library, no upload, no network call. */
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
const pill=h=>`<span style="display:inline-block;padding:9px 16px;border-radius:999px;background:var(--brand);color:#fff;font-weight:600;font-size:.95rem">${h}</span>`;
const human=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(2)+" MB";
const save=(blob,name)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)};
const chip=(val,label,color)=>`<span style="display:inline-flex;gap:6px;align-items:center;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--soft);font-size:.8rem"><b style="color:${color}">${val}</b> ${label}</span>`;

/* ---------------- 1. gzip ---------------- */
I["gzip"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label style="display:inline-flex;align-items:center;gap:10px;cursor:pointer">
      <input type="file" id="gz-file" style="display:none">
      ${pill(TXT("Pick a file"))}
      <span id="gz-info" style="color:var(--mute);font-size:.9rem">${TXT("No file")}</span>
    </label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button type="button" id="gz-go">${TXT("Compress or extract")}</button>
      <button type="button" id="gz-dl" disabled>${TXT("Download the result")}</button>
      <span id="gz-stats" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    ${outBox("gz-out","max-height:300px;overflow:auto;font-size:.85rem")}
    <label>${TXT("Or paste text to compress")}<textarea id="gz-text" rows="3" dir="auto" placeholder="any text"></textarea></label>
    <button type="button" id="gz-textgo" style="justify-self:start">${TXT("Compress the text")}</button>
  `)}
  ${note(TXT("Looks at the first bytes of the file and decides: a gzip file is unpacked, anything else is compressed into a .gz. The result is a real gzip stream, so any other tool can open it. The work happens in the tab and nothing is uploaded."))}
  </div>`;
  const file=$("#gz-file",el),info=$("#gz-info",el),out=$("#gz-out",el),stats=$("#gz-stats",el),dlb=$("#gz-dl",el);
  let result=null,resultName="";
  const TDf=new TextDecoder("utf-8",{fatal:true});
  const isGz=u8=>u8.length>2&&u8[0]===0x1f&&u8[1]===0x8b;
  const hex=u8=>[...u8.subarray(0,64)].map(b=>b.toString(16).padStart(2,"0")).join(" ");
  async function gz(buf){
    if(typeof CompressionStream==="undefined")throw new Error("NO_CS");
    const st=new Blob([buf]).stream().pipeThrough(new CompressionStream("gzip"));
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  async function ungz(u8){
    if(typeof DecompressionStream==="undefined")throw new Error("NO_CS");
    const st=new Blob([u8]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Uint8Array(await new Response(st).arrayBuffer());
  }
  const run=async(buf,name)=>{
    const u8=new Uint8Array(buf);
    out.textContent=T("بشتغل…","Working…");stats.textContent="";result=null;dlb.disabled=true;
    try{
      if(isGz(u8)){
        const raw=await ungz(u8);
        result=new Blob([raw],{type:"application/octet-stream"});
        resultName=name.replace(/\.(gz|gzip)$/i,"")||"unpacked";
        if(/\.tgz$/i.test(name))resultName=name.replace(/\.tgz$/i,"")+".tar";
        let prev="";
        try{prev=TDf.decode(raw.subarray(0,200000))}catch(e){prev=""}
        out.textContent=(prev?prev.slice(0,4000):T("الملف ده مش نص، دي أول بايتات منه:","That file is not text. Its first bytes:")+"\n"+hex(raw))+(raw.length>200000?"\n\n[… "+T("المعاينة أول جزء بس، التنزيل فيه الملف كله","preview only, the download has all of it")+"]":"");
        stats.textContent=human(u8.length)+" → "+human(raw.length)+" · "+T("اتفك ضغطه","unpacked");
      } else {
        const z=await gz(u8);
        result=new Blob([z],{type:"application/gzip"});
        resultName=name+".gz";
        out.textContent=T("اتضغط. نزّله من الزرار اللي فوق.","Compressed. Use the button above to download it.");
        const pct=u8.length?Math.round((1-z.length/u8.length)*100):0;
        stats.textContent=human(u8.length)+" → "+human(z.length)+" · "+(pct>=0?pct+"% "+T("أصغر","smaller"):Math.abs(pct)+"% "+T("أكبر","larger"));
      }
      dlb.disabled=false;
    }catch(err){
      const m=String(err&&err.message||err);
      out.textContent=m==="NO_CS"?T("المتصفح ده مش فيه ضغط مدمج. جرّب Chrome أو Firefox حديث.","This browser has no built-in compression. Try a recent Chrome or Firefox.")
        :T("مقدرتش أقرا الملف كـgzip. يمكن تالف أو مش gzip خالص.","Could not read that as gzip. It may be damaged, or not gzip at all.");
      stats.textContent="";
    }
  };
  file.addEventListener("change",()=>{const f=file.files&&file.files[0];if(!f)return;info.textContent=f.name+" · "+human(f.size);f.arrayBuffer().then(b=>run(b,f.name))});
  $("#gz-go",el).onclick=()=>{const f=file.files&&file.files[0];if(f){f.arrayBuffer().then(b=>run(b,f.name))}else{out.textContent=T("اختار ملف الأول.","Pick a file first.")}};
  dlb.onclick=()=>{if(result)save(result,resultName)};
  $("#gz-textgo",el).onclick=()=>{
    const txt=$("#gz-text",el).value;
    if(!txt){out.textContent=T("اكتب نص الأول.","Type some text first.");return}
    run(new TextEncoder().encode(txt).buffer,"text.txt");
  };
};

/* ---------------- 2. .env converter ---------------- */
I["dotenv"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Your .env, or a JSON object")}<textarea id="dv-in" rows="8" dir="ltr" spellcheck="false" style="font-family:ui-monospace,monospace;font-size:.85rem" placeholder="NODE_ENV=production&#10;PORT=3000&#10;DATABASE_URL=postgres://user:pass@localhost:5432/app&#10;GREETING=hello there&#10;EMPTY="></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
      <label style="flex:1 1 200px">${TXT("Direction")}<select id="dv-dir">
        <option value="e2j">.env → JSON</option><option value="e2y">.env → YAML</option>
        <option value="e2s">.env → shell export</option><option value="j2e">JSON → .env</option>
      </select></label>
      <span id="dv-stats" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    ${outBox("dv-out","font-family:ui-monospace,monospace;font-size:.82rem;max-height:320px;overflow:auto")}
    <div style="display:flex;gap:10px;flex-wrap:wrap">${copyBtn("dv-copy")}<button type="button" id="dv-dl">${TXT("Download")}</button></div>
    <div id="dv-issues" style="display:grid;gap:6px;font-size:.85rem"></div>
  `)}
  ${note(TXT("Reads a .env the way Node does: comments, export, single and double quotes, escapes and inline comments. It turns the file into JSON, YAML or shell exports, or turns JSON back into a .env, and it tells you about duplicate keys, invalid names and empty values instead of dropping them quietly."))}
  </div>`;
  const inp=$("#dv-in",el),dir=$("#dv-dir",el),out=$("#dv-out",el),stats=$("#dv-stats",el),issues=$("#dv-issues",el);
  const KEYRE=/^[A-Za-z_][A-Za-z0-9_.]*$/;
  function parseEnv(src){
    const pairs=[],iss=[],seen=new Set();
    src.split(/\r?\n/).forEach((raw,i)=>{
      const line=raw.trim();
      if(!line||line.startsWith("#"))return;
      const s=line.replace(/^export\s+/,"");
      const eq=s.indexOf("=");
      if(eq<0){iss.push({lvl:"warn",msg:T("سطر من غير = اتخطى: ","Line with no = skipped: ")+line.slice(0,40),n:i+1});return}
      const key=s.slice(0,eq).trim();
      let v=s.slice(eq+1).trim();
      if(!KEYRE.test(key))iss.push({lvl:"warn",msg:T("اسم مفتاح غير صالح: ","Invalid key name: ")+key,n:i+1});
      if(seen.has(key))iss.push({lvl:"warn",msg:T("مفتاح مكرر، خدنا الأخير: ","Duplicate key, the last one wins: ")+key,n:i+1});
      seen.add(key);
      let val="";
      if(v.startsWith('"')){
        const m=/^"((?:[^"\\]|\\.)*)"/.exec(v);
        if(!m){iss.push({lvl:"warn",msg:T("علامة تنصيص مفتوحة: ","Unclosed quote: ")+key,n:i+1});val=v.slice(1);}
        else val=m[1].replace(/\\n/g,"\n").replace(/\\r/g,"\r").replace(/\\t/g,"\t").replace(/\\"/g,'"').replace(/\\\\/g,"\\");
      } else if(v.startsWith("'")){
        const m=/^'([^']*)'/.exec(v);
        if(!m){iss.push({lvl:"warn",msg:T("علامة تنصيص مفتوحة: ","Unclosed quote: ")+key,n:i+1});val=v.slice(1);}
        else val=m[1];
      } else {
        const h=v.search(/\s#/);
        if(h>=0)v=v.slice(0,h).trim();
        val=v;
        if(v==="")iss.push({lvl:"info",msg:T("قيمة فاضية: ","Empty value: ")+key,n:i+1});
      }
      pairs.push({key,value:val});
    });
    return {pairs,iss};
  }
  const yamlVal=v=>{
    if(v==="")return '""';
    if(/^(true|false|null|-?\d+(\.\d+)?)$/.test(v))return v;
    return JSON.stringify(v);
  };
  const shellVal=v=>/^[A-Za-z0-9_@%+=:,./-]+$/.test(v)?v:(v===""?'""':"'"+v.replace(/'/g,"'\\''")+"'");
  const toEnv=o=>Object.entries(o).map(([k,v])=>{
    let val=typeof v==="string"?v:JSON.stringify(v);
    const needs=val===""||/[\s#"'\n$`\\]/.test(val);
    if(needs)val='"'+val.replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/\n/g,"\\n")+'"';
    return k+"="+val;
  }).join("\n");
  const run=()=>{
    const src=inp.value;
    issues.innerHTML="";stats.textContent="";
    if(!src.trim()){out.textContent="";return}
    if(dir.value==="j2e"){
      let o;
      try{o=JSON.parse(src)}catch(e){out.textContent=T("JSON غير صالح: ","Invalid JSON: ")+e.message;return}
      if(!o||typeof o!=="object"||Array.isArray(o)){out.textContent=T("محتاج object في الجذر.","The root needs to be an object.");return}
      out.textContent=toEnv(o);
      stats.textContent=Object.keys(o).length+" "+T("مفتاح","keys");
      return;
    }
    const {pairs,iss}=parseEnv(src);
    if(!pairs.length){out.textContent=T("مفيش مفاتيح في النص ده.","No keys in that text.");stats.textContent="";}
    else{
      out.textContent=dir.value==="e2j"?JSON.stringify(Object.fromEntries(pairs.map(x=>[x.key,x.value])),null,2)
        :dir.value==="e2y"?pairs.map(x=>x.key+": "+yamlVal(x.value)).join("\n")
        :pairs.map(x=>"export "+x.key+"="+shellVal(x.value)).join("\n");
      stats.textContent=pairs.length+" "+T("مفتاح","keys");
    }
    const color={warn:"var(--warn)",info:"var(--mute)"};
    iss.slice(0,40).forEach(x=>{
      const d=document.createElement("div");
      d.style.color=color[x.lvl]||"var(--mute)";
      d.textContent=TXT("Line")+" "+x.n+": "+x.msg;
      issues.appendChild(d);
    });
  };
  [inp,dir].forEach(n=>n.addEventListener("input",run));
  dir.addEventListener("change",run);
  hookCopy(el,"dv-copy",()=>out.textContent);
  $("#dv-dl",el).onclick=()=>{
    const t=out.textContent;if(!t)return;
    const ext=dir.value==="e2j"?"json":dir.value==="e2y"?"yaml":dir.value==="e2s"?"sh":"env";
    save(new Blob([t],{type:"text/plain;charset=utf-8"}),"env."+ext);
  };
  run();
};

/* ---------------- 3. HTML accessibility checker ---------------- */
I["a11y-checker"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Paste your HTML")}<textarea id="ac-in" rows="8" dir="ltr" spellcheck="false" style="font-family:ui-monospace,monospace;font-size:.85rem" placeholder="&lt;html lang=&quot;en&quot;&gt;&#10;  &lt;img src=&quot;logo.png&quot;&gt;&#10;  &lt;a href=&quot;/more&quot;&gt;click here&lt;/a&gt;&#10;&lt;/html&gt;"></textarea></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <label style="display:inline-flex;align-items:center;gap:10px;cursor:pointer"><input type="file" id="ac-file" accept=".html,.htm,.txt" style="display:none">${pill(TXT("Or pick an .html file"))}</label>
      <button type="button" id="ac-go">${TXT("Check it")}</button>
      <span id="ac-sum" style="display:flex;gap:8px;flex-wrap:wrap"></span>
    </div>
    <div id="ac-list" style="display:grid;gap:8px;max-height:420px;overflow:auto"></div>
  `)}
  ${note(TXT("Checks the markup for the things a screen reader and a keyboard need: image alt text, form labels, link and button names, heading order, duplicate ids, table headers, frame titles and pinch zoom. It reads the HTML you paste, so it sees what a reader sees and not what your CSS paints."))}
  </div>`;
  const inp=$("#ac-in",el),list=$("#ac-list",el),sum=$("#ac-sum",el),file=$("#ac-file",el);
  const gen=(d,q)=>{try{return [...d.querySelectorAll(q)]}catch(e){return []}};
  const LV={err:["var(--err)",T("خطأ","Error")],warn:["var(--warn)",T("تحذير","Warning")],info:["var(--mute)",T("ملاحظة","Note")]};
  function check(src){
    const doc=new DOMParser().parseFromString(src,"text/html");
    const R=[];
    const add=(lvl,rule,msg,items)=>{if(items.length)R.push({lvl,rule,msg,count:items.length,items})};
    if(!doc.documentElement.getAttribute("lang"))R.push({lvl:"err",rule:"lang",msg:TXT("The html tag has no lang attribute, so a screen reader has to guess the language."),count:1,items:[]});
    add("err","img-alt",TXT("Images with no alt attribute. Use alt empty for decoration, and describe the picture when it carries meaning."),gen(doc,"img").filter(i=>!i.hasAttribute("alt")));
    add("warn","img-alt-word",TXT("Alt text that starts with image of or photo of. Say what is in the picture instead."),gen(doc,"img").filter(i=>/^(image|photo|picture|صورة|صوره)\b/i.test((i.getAttribute("alt")||"").trim())));
    const generic=/^(click here|read more|here|more|link|this|learn more|اضغط هنا|اقرأ المزيد|المزيد|هنا)$/i;
    add("err","link-name",TXT("Links with no text, or with text like click here. Link text has to make sense on its own."),gen(doc,"a").filter(a=>{const t=((a.textContent||"").trim()||a.getAttribute("aria-label")||a.getAttribute("title")||"").trim();return !t||generic.test(t)}));
    add("err","button-name",TXT("Buttons with no name at all."),gen(doc,"button").filter(b=>!((b.textContent||"").trim()||b.getAttribute("aria-label")||b.getAttribute("title")||"").trim()));
    add("err","label",TXT("Form fields with no label. Tie a label to the field with for and id, or add aria-label."),gen(doc,"input,select,textarea").filter(f=>{
      const type=(f.getAttribute("type")||"").toLowerCase();
      if(type==="hidden"||type==="submit"||type==="button"||type==="reset"||type==="image")return false;
      if(f.getAttribute("aria-label")||f.getAttribute("aria-labelledby")||f.getAttribute("title"))return false;
      if(f.closest("label"))return false;
      const id=f.getAttribute("id");
      if(id){try{if(doc.querySelector('label[for="'+CSS.escape(id)+'"]'))return false}catch(e){}}
      return true;
    }));
    const hs=gen(doc,"h1,h2,h3,h4,h5,h6").map(h=>+h.tagName[1]);
    const skips=[];let prev=0;
    hs.forEach(l=>{if(prev&&l>prev+1)skips.push("h"+prev+" then h"+l);prev=l});
    if(skips.length)R.push({lvl:"warn",rule:"heading-order",msg:TXT("Heading levels that skip a step: ")+skips.slice(0,3).join(", "),count:skips.length,items:[]});
    const h1=hs.filter(l=>l===1).length;
    if(!h1&&hs.length)R.push({lvl:"info",rule:"h1",msg:TXT("The page has headings but no h1."),count:1,items:[]});
    if(h1>1)R.push({lvl:"info",rule:"h1-many",msg:TXT("More than one h1 on the page."),count:h1,items:[]});
    const ids={},dups=[];
    gen(doc,"[id]").forEach(n=>{const v=n.getAttribute("id");ids[v]=(ids[v]||0)+1;if(ids[v]===2)dups.push(n)});
    add("err","dup-id",TXT("The same id used twice, so labels and anchors can land on the wrong element."),dups);
    add("warn","tabindex",TXT("A positive tabindex takes the element out of the natural tab order."),gen(doc,"[tabindex]").filter(n=>parseInt(n.getAttribute("tabindex"),10)>0));
    add("warn","table-th",TXT("Tables with no header cell. A th lets a reader announce which column a value is in."),gen(doc,"table").filter(t=>!t.querySelector("th")&&t.getAttribute("role")!=="presentation"));
    add("err","iframe-title",TXT("Frames with no title attribute."),gen(doc,"iframe").filter(f=>!f.getAttribute("title")));
    add("warn","zoom",TXT("A viewport tag that blocks pinch zoom."),gen(doc,'meta[name="viewport"]').filter(m=>/user-scalable\s*=\s*no|maximum-scale\s*=\s*(1|1\.[0-9])\b/i.test(m.getAttribute("content")||"")));
    add("info","target-blank",TXT("Links that open a new tab without rel noopener."),gen(doc,'a[target="_blank"]').filter(a=>!/noopener|noreferrer/i.test(a.getAttribute("rel")||"")));
    add("info","button-type",TXT("Buttons with no type, which default to submit inside a form."),gen(doc,"button").filter(b=>!b.getAttribute("type")));
    const stats={imgs:gen(doc,"img").length,alt:gen(doc,"img[alt]").length,links:gen(doc,"a").length,fields:gen(doc,"input,select,textarea").length};
    return {R,stats};
  }
  function render(res){
    const {R,stats}=res;
    list.innerHTML="";sum.innerHTML="";
    const n=l=>R.filter(x=>x.lvl===l).reduce((a,b)=>a+b.count,0);
    sum.innerHTML=chip(n("err"),TXT("errors"),"var(--err)")+chip(n("warn"),TXT("warnings"),"var(--warn)")+chip(n("info"),TXT("notes"),"var(--mute)");
    if(!R.length){
      const d=document.createElement("div");
      d.style.cssText="padding:14px;border-radius:12px;border:1px solid var(--line);background:var(--soft);color:var(--ok);font-weight:600";
      d.textContent=T("مفيش مشاكل في اللي فحصته.","Nothing came up in what was checked.");
      list.appendChild(d);
    }
    R.forEach(x=>{
      const box=document.createElement("div");
      box.style.cssText="padding:10px 12px;border-radius:12px;border:1px solid var(--line);border-left:4px solid "+LV[x.lvl][0]+";background:var(--bg);display:grid;gap:6px";
      const hd=document.createElement("div");
      hd.style.cssText="display:flex;gap:8px;align-items:baseline;flex-wrap:wrap";
      const bd=document.createElement("b");
      bd.style.cssText="color:"+LV[x.lvl][0]+";font-size:.78rem;text-transform:uppercase;letter-spacing:.03em";
      bd.textContent=LV[x.lvl][1];
      const cnt=document.createElement("span");
      cnt.style.cssText="font-size:.8rem;color:var(--mute)";
      cnt.textContent=x.count+" ×";
      hd.append(bd,cnt);
      const msg=document.createElement("div");
      msg.style.cssText="font-size:.9rem;line-height:1.5";
      msg.textContent=x.msg;
      box.append(hd,msg);
      if(x.items.length){
        const sm=document.createElement("code");
        sm.style.cssText="display:block;font-size:.76rem;color:var(--mute);background:var(--soft);padding:6px 8px;border-radius:8px;white-space:pre-wrap;word-break:break-all;direction:ltr;text-align:left";
        sm.textContent=(x.items[0].outerHTML||"").replace(/\s+/g," ").slice(0,160);
        box.appendChild(sm);
      }
      list.appendChild(box);
    });
    if(stats.imgs||stats.links||stats.fields){
      const d=document.createElement("div");
      d.style.cssText="font-size:.82rem;color:var(--mute);padding-top:4px";
      d.textContent=stats.imgs+" "+TXT("images")+" ("+stats.alt+" "+TXT("with alt")+") · "+stats.links+" "+TXT("links")+" · "+stats.fields+" "+TXT("fields");
      list.appendChild(d);
    }
  }
  const run=()=>{
    const src=inp.value;
    if(!src.trim()){list.innerHTML="";sum.innerHTML="";return}
    render(check(src));
  };
  inp.addEventListener("input",run);
  $("#ac-go",el).onclick=run;
  file.addEventListener("change",()=>{
    const f=file.files&&file.files[0];if(!f)return;
    f.text().then(t=>{inp.value=t;run()});
  });
};

/* ---------------- 4. X.509 certificate decoder ---------------- */
I["cert-decoder"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Paste the certificate, PEM or base64")}<textarea id="cd-in" rows="7" dir="ltr" spellcheck="false" style="font-family:ui-monospace,monospace;font-size:.78rem" placeholder="-----BEGIN CERTIFICATE-----"></textarea></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <label style="display:inline-flex;align-items:center;gap:10px;cursor:pointer"><input type="file" id="cd-file" accept=".pem,.crt,.cer,.der,.txt" style="display:none">${pill(TXT("Or pick a certificate file"))}</label>
      <button type="button" id="cd-go">${TXT("Decode")}</button>
      <span id="cd-note" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    <div id="cd-out" style="display:grid;gap:12px"></div>
  `)}
  ${note(TXT("Reads a certificate the way a browser reads it: who issued it, who it belongs to, when it starts and runs out, which names it covers, what it is allowed to do, and its fingerprints. The file stays in the tab and nothing is sent anywhere."))}
  </div>`;
  const inp=$("#cd-in",el),out=$("#cd-out",el),noteEl=$("#cd-note",el),file=$("#cd-file",el);
  const TD=new TextDecoder("utf-8");
  const b64=b=>{const bin=atob(b);const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u};
  const hexu=u8=>[...u8].map(b=>b.toString(16).padStart(2,"0")).join("");
  const hexCol=u8=>{const h=hexu(u8).toUpperCase();return (h.match(/../g)||[]).join(":")};
  function tlv(u,p){
    const tag=u[p];let q=p+1,l=u[q++];
    if(l&0x80){const n=l&0x7f;l=0;for(let i=0;i<n;i++)l=l*256+u[q++];}
    return {tag,vs:q,ve:q+l,end:q+l};
  }
  function kids(u,node){
    const o=[];let p=node.vs;
    while(p<node.ve){const c=tlv(u,p);if(c.end<=p)break;o.push(c);p=c.end}
    return o;
  }
  function oidStr(u,node){
    const b=u.subarray(node.vs,node.ve);if(!b.length)return "";
    const parts=[Math.floor(b[0]/40),b[0]%40];let v=0;
    for(let i=1;i<b.length;i++){v=v*128+(b[i]&0x7f);if(!(b[i]&0x80)){parts.push(v);v=0}}
    return parts.join(".");
  }
  const strv=(u,n)=>TD.decode(u.subarray(n.vs,n.ve));
  function bigint(u,n){let v=0n;for(let i=n.vs;i<n.ve;i++)v=(v<<8n)+BigInt(u[i]);return v}
  function asnTime(u,n){
    const s=strv(u,n).replace(/Z$/,"");
    let y,mo,d,h,mi,se=0;
    if(n.tag===0x17){const yy=+s.slice(0,2);y=yy>50?1900+yy:2000+yy;mo=+s.slice(2,4);d=+s.slice(4,6);h=+s.slice(6,8);mi=+s.slice(8,10);se=+(s.slice(10,12)||0);}
    else{y=+s.slice(0,4);mo=+s.slice(4,6);d=+s.slice(6,8);h=+s.slice(8,10);mi=+s.slice(10,12);se=+(s.slice(12,14)||0);}
    return new Date(Date.UTC(y,mo-1,d,h,mi,se));
  }
  const DN={"2.5.4.3":"CN","2.5.4.6":"C","2.5.4.7":"L","2.5.4.8":"ST","2.5.4.10":"O","2.5.4.11":"OU","2.5.4.5":"serialNumber","2.5.4.9":"street","2.5.4.17":"postalCode","1.2.840.113549.1.9.1":"emailAddress","2.5.4.4":"SN","2.5.4.42":"GN","2.5.4.12":"title","0.9.2342.19200300.100.1.25":"DC","2.5.4.15":"businessCategory","1.3.6.1.4.1.311.60.2.1.3":"jurisdictionC"};
  function parseDN(u,node){
    const out=[];
    for(const set of kids(u,node))for(const atv of kids(u,set)){
      const k=kids(u,atv);if(k.length<2)continue;
      out.push({k:DN[oidStr(u,k[0])]||oidStr(u,k[0]),v:strv(u,k[1])});
    }
    return out;
  }
  const dnText=d=>d.map(x=>x.k+"="+x.v).join(", ");
  const SIG={"1.2.840.113549.1.1.11":"SHA-256 with RSA","1.2.840.113549.1.1.12":"SHA-384 with RSA","1.2.840.113549.1.1.13":"SHA-512 with RSA","1.2.840.113549.1.1.5":"SHA-1 with RSA","1.2.840.113549.1.1.4":"MD5 with RSA","1.2.840.113549.1.1.10":"RSASSA-PSS","1.2.840.10045.4.3.2":"ECDSA with SHA-256","1.2.840.10045.4.3.3":"ECDSA with SHA-384","1.2.840.10045.4.3.4":"ECDSA with SHA-512","1.3.101.112":"Ed25519","1.3.101.113":"Ed448"};
  const CURVE={"1.2.840.10045.3.1.7":"P-256","1.3.132.0.34":"P-384","1.3.132.0.35":"P-521","1.3.132.0.10":"secp256k1"};
  const EKU={"1.3.6.1.5.5.7.3.1":"TLS server","1.3.6.1.5.5.7.3.2":"TLS client","1.3.6.1.5.5.7.3.3":"Code signing","1.3.6.1.5.5.7.3.4":"Email protection","1.3.6.1.5.5.7.3.8":"Time stamping","1.3.6.1.5.5.7.3.9":"OCSP signing","2.5.29.37.0":"Any purpose"};
  const KU=["digitalSignature","nonRepudiation","keyEncipherment","dataEncipherment","keyAgreement","keyCertSign","cRLSign","encipherOnly","decipherOnly"];
  const fmtDate=d=>d.toISOString().replace("T"," ").replace(/\.\d+Z$/," UTC");
  async function parseCert(der){
    const root=tlv(der,0);
    const top=kids(der,root);
    if(top.length<3)throw new Error("NOT_CERT");
    const tbs=top[0], sigAlgNode=top[1];
    const f=kids(der,tbs);
    let i=0,ver=1;
    if(f[0].tag===0xa0){const inner=kids(der,f[0])[0];ver=Number(bigint(der,inner))+1;i=1}
    const serial=f[i++],sigTbs=f[i++],issuer=f[i++],validity=f[i++],subject=f[i++],spki=f[i++];
    if(!validity||!subject||!spki)throw new Error("NOT_CERT");
    const [nb,na]=kids(der,validity);
    const subj=parseDN(der,subject),iss=parseDN(der,issuer);
    const spkiK=kids(der,spki);
    const pkOid=oidStr(der,kids(der,spkiK[0])[0]);
    const bitNode=spkiK[1];
    const keyBits=der.subarray(bitNode.vs+1,bitNode.ve);
    let keyInfo=pkOid;
    if(pkOid==="1.2.840.113549.1.1.1"){
      try{const seq=tlv(keyBits,0);const n=kids(keyBits,seq)[0];let len=n.ve-n.vs;if(keyBits[n.vs]===0)len--;keyInfo="RSA "+len*8+" bits"}catch(e){keyInfo="RSA"}
    } else if(pkOid==="1.2.840.10045.2.1"){
      const p=kids(der,spkiK[0]);
      keyInfo="EC "+(p[1]?(CURVE[oidStr(der,p[1])]||oidStr(der,p[1])):"?");
    } else if(pkOid==="1.3.101.112")keyInfo="Ed25519";
    else if(pkOid==="1.3.101.113")keyInfo="Ed448";
    const exts=[];
    for(let k=i;k<f.length;k++)if(f[k].tag===0xa3){const seq=tlv(der,f[k].vs);exts.push(...kids(der,seq))}
    const info={san:[],ku:[],eku:[],ca:null,pathlen:null,ski:"",aki:"",crit:[]};
    for(const e of exts){
      const parts=kids(der,e);
      if(parts.length<2)continue;
      const o=oidStr(der,parts[0]);
      const valNode=parts[parts.length-1];
      if(parts.some(p=>p.tag===0x01)&&der[parts[1].vs])info.crit.push(o);
      const v=der.subarray(valNode.vs,valNode.ve);
      try{
        if(o==="2.5.29.17"){
          const seq=tlv(v,0);
          for(const gn of kids(v,seq)){
            const t=gn.tag&0x1f, raw=v.subarray(gn.vs,gn.ve);
            if(t===2)info.san.push({t:"DNS",v:TD.decode(raw)});
            else if(t===7)info.san.push({t:"IP",v:[...raw].join(".")});
            else if(t===1)info.san.push({t:"Email",v:TD.decode(raw)});
            else if(t===6)info.san.push({t:"URI",v:TD.decode(raw)});
          }
        } else if(o==="2.5.29.15"){
          const bits=v[1]||0;
          KU.forEach((name,idx)=>{if(bits&(0x80>>idx))info.ku.push(name)});
        } else if(o==="2.5.29.37"){
          const seq=tlv(v,0);
          for(const k2 of kids(v,seq))info.eku.push(EKU[oidStr(v,k2)]||oidStr(v,k2));
        } else if(o==="2.5.29.19"){
          const seq=tlv(v,0),ks=kids(v,seq);
          const b=ks.find(x=>x.tag===0x01);
          info.ca=b?!!v[b.vs]:false;
          const pl=ks.find(x=>x.tag===0x02);
          if(pl)info.pathlen=Number(bigint(v,pl));
        } else if(o==="2.5.29.14"){
          const inner=tlv(v,0);info.ski=hexCol(v.subarray(inner.vs,inner.ve));
        } else if(o==="2.5.29.35"){
          const seq=tlv(v,0);
          for(const k2 of kids(v,seq))if((k2.tag&0x1f)===0)info.aki=hexCol(v.subarray(k2.vs,k2.ve));
        }
      }catch(e){}
    }
    const sigOid=oidStr(der,kids(der,sigAlgNode)[0]);
    const sha1=hexCol(new Uint8Array(await crypto.subtle.digest("SHA-1",der)));
    const sha256=hexCol(new Uint8Array(await crypto.subtle.digest("SHA-256",der)));
    const nbf=asnTime(der,nb),naf=asnTime(der,na);
    return {ver,serial:hexu(der.subarray(serial.vs,serial.ve)).replace(/^00/,"").toUpperCase(),subj,iss,nbf,naf,keyInfo,info,sigOid,sha1,sha256,derLen:der.length};
  }
  const row=(k,v,mono)=>{
    const d=document.createElement("div");
    d.style.cssText="display:grid;grid-template-columns:minmax(110px,170px) 1fr;gap:10px;font-size:.86rem;padding:6px 0;border-bottom:1px solid var(--line)";
    const a=document.createElement("b");a.style.cssText="color:var(--mute);font-weight:600";a.textContent=k;
    const b=document.createElement("span");b.style.cssText="word-break:break-word"+(mono?";font-family:ui-monospace,monospace;font-size:.8rem;direction:ltr;text-align:left":"");
    b.textContent=v;d.append(a,b);return d;
  };
  const sect=t=>{
    const w=document.createElement("div");
    w.style.cssText="padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--soft);display:grid;gap:2px";
    const h=document.createElement("div");h.style.cssText="font-weight:700;margin-bottom:4px";h.textContent=t;
    w.appendChild(h);return w;
  };
  async function render(c){
    out.innerHTML="";
    const now=Date.now(),nbf=c.nbf.getTime(),naf=c.naf.getTime();
    const days=Math.floor((naf-now)/86400000);
    let status,color;
    if(now< nbf){status=T("لسه مش سارية","Not valid yet");color="var(--warn)"}
    else if(now>naf){status=T("منتهية","Expired");color="var(--err)"}
    else {status=T("سارية","Valid");color="var(--ok)"}
    const top=document.createElement("div");
    top.style.cssText="display:flex;gap:8px;flex-wrap:wrap;align-items:center";
    top.innerHTML=chip(status,T("الحالة","status"),color)+chip(days+(days>=0?"":""),days>=0?T("يوم فاضل","days left"):T("يوم عدّت","days ago"),color)+chip(c.ver,T("إصدار","version"),"var(--ink)");
    out.appendChild(top);
    const s1=sect(T("الأسماء","Names"));
    s1.appendChild(row(T("الاسم الشائع","Common name"),(c.subj.find(x=>x.k==="CN")||{}).v||"—"));
    s1.appendChild(row(T("الجهة","Organization"),(c.subj.find(x=>x.k==="O")||{}).v||"—"));
    s1.appendChild(row(T("الموضوع كامل","Full subject"),dnText(c.subj)));
    s1.appendChild(row(T("المُصدر","Issuer"),dnText(c.iss)));
    s1.appendChild(row(T("موقّع بنفسه؟","Self-signed?"),(dnText(c.subj)===dnText(c.iss))?T("آه","Yes"):T("لأ","No")));
    out.appendChild(s1);
    const s2=sect(T("الصلاحية","Validity"));
    s2.appendChild(row(T("من","From"),fmtDate(c.nbf)));
    s2.appendChild(row(T("إلى","To"),fmtDate(c.naf)));
    s2.appendChild(row(T("المدة","Span"),Math.round((naf-nbf)/86400000)+" "+T("يوم","days")));
    out.appendChild(s2);
    const s3=sect(T("المفتاح والتوقيع","Key and signature"));
    s3.appendChild(row(T("المفتاح العام","Public key"),c.keyInfo,true));
    s3.appendChild(row(T("خوارزمية التوقيع","Signature"),SIG[c.sigOid]||c.sigOid,true));
    s3.appendChild(row(T("الرقم التسلسلي","Serial"),c.serial||"—",true));
    s3.appendChild(row(T("الحجم","Size"),c.derLen+" bytes"));
    out.appendChild(s3);
    const s4=sect(T("الأسماء المغطاة (SAN)","Covered names (SAN)"));
    if(c.info.san.length){
      const list=document.createElement("div");
      list.style.cssText="display:flex;gap:6px;flex-wrap:wrap;padding-top:4px";
      c.info.san.forEach(x=>{
        const s=document.createElement("span");
        s.style.cssText="padding:3px 9px;border-radius:999px;border:1px solid var(--line);background:var(--bg);font-size:.78rem;font-family:ui-monospace,monospace;direction:ltr";
        s.textContent=x.t+": "+x.v;
        list.appendChild(s);
      });
      s4.appendChild(list);
    } else {
      const p=document.createElement("div");
      p.style.cssText="font-size:.85rem;color:var(--mute)";
      p.textContent=T("مفيش SAN، فالاسم الشائع هو اللي بيتحقق منه.","No SAN extension, so the common name is the only name that matches.");
      s4.appendChild(p);
    }
    out.appendChild(s4);
    const s5=sect(T("الصلاحيات","What it may do"));
    s5.appendChild(row(T("استخدام المفتاح","Key usage"),c.info.ku.length?c.info.ku.join(", "):"—"));
    s5.appendChild(row(T("الغرض","Extended usage"),c.info.eku.length?c.info.eku.join(", "):"—"));
    s5.appendChild(row(T("شهادة جهة إصدار","CA"),c.info.ca===null?"—":(c.info.ca?T("آه","Yes"):T("لأ","No"))+(c.info.pathlen!==null?" (path "+c.info.pathlen+")":"")));
    if(c.info.crit.length)s5.appendChild(row(T("إضافات حرجة","Critical"),c.info.crit.join(", "),true));
    out.appendChild(s5);
    const s6=sect(T("البصمات","Fingerprints"));
    s6.appendChild(row("SHA-256",c.sha256,true));
    s6.appendChild(row("SHA-1",c.sha1,true));
    if(c.info.ski)s6.appendChild(row(T("معرّف المفتاح","Key id"),c.info.ski,true));
    if(c.info.aki)s6.appendChild(row(T("معرّف المُصدر","Issuer key id"),c.info.aki,true));
    out.appendChild(s6);
  }
  function pems(txt){
    const list=[];
    const re=/-----BEGIN (?:TRUSTED |X509 )?CERTIFICATE-----([\s\S]*?)-----END (?:TRUSTED |X509 )?CERTIFICATE-----/g;
    let m;while((m=re.exec(txt))){const b=m[1].replace(/[^A-Za-z0-9+/=]/g,"");if(b)list.push(b64(b))}
    if(!list.length){
      const b=txt.replace(/[^A-Za-z0-9+/=]/g,"");
      if(b.length>100)list.push(b64(b));
    }
    return list;
  }
  async function go(bytes){
    out.innerHTML="";noteEl.textContent="";
    try{
      const certs=bytes?[bytes]:pems(inp.value);
      if(!certs.length){noteEl.textContent=T("الصق شهادة أو اختار ملف.","Paste a certificate or pick a file.");return}
      if(certs.length>1)noteEl.textContent=T("الملف فيه ","The file holds ")+certs.length+T(" شهادات، عرضت الأولى."," certificates, showing the first.");
      const c=await parseCert(certs[0]);
      await render(c);
    }catch(err){
      const d=document.createElement("div");
      d.style.cssText="padding:12px 14px;border-radius:12px;border:1px solid var(--err);color:var(--err);font-size:.9rem";
      d.textContent=T("ده مش شكل شهادة X.509 مفهومة. اتأكد إنك لصقت الشهادة كلها من BEGIN لـEND.","That does not parse as an X.509 certificate. Make sure the whole block from BEGIN to END is there.");
      out.appendChild(d);
    }
  }
  $("#cd-go",el).onclick=()=>go(null);
  inp.addEventListener("input",()=>{if(inp.value.trim().length>100)go(null)});
  file.addEventListener("change",()=>{
    const f=file.files&&file.files[0];if(!f)return;
    noteEl.textContent=f.name;
    f.arrayBuffer().then(buf=>{
      const u8=new Uint8Array(buf);
      if(u8[0]===0x30)go(u8);
      else {inp.value=TD.decode(u8);go(null)}
    });
  });
};
})();
