/* piclabs tools - batch 24: four text and number utilities that run on the device.
   word-wrap      (upstream idea: jonschlinkert/word-wrap, MIT)
   ini-json       (upstream idea: npm/ini, ISC)
   number-formatter (upstream idea: adamwdraper/Numeral-js, MIT)
   duration-in-words (upstream idea: sindresorhus/pretty-ms, MIT)
   No libraries are bundled: each one is a small, self-contained implementation of the same
   behaviour, so nothing here is fetched at runtime and nothing leaves the browser. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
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

/* ---------------- 1. word wrap ---------------- */
I["word-wrap"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("النص","Your text")}<textarea id="ww-in" rows="7" dir="auto" placeholder="${T("الصق النص هنا…","Paste the text here…")}"></textarea></label>
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:end">
      <label style="max-width:160px">${T("العرض (حرف)","Width (characters)")}<input id="ww-w" type="number" min="10" max="400" value="80" dir="ltr"></label>
      <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input id="ww-break" type="checkbox" style="width:auto"> ${T("اكسر الكلمات الطويلة","Break long words")}</label>
      <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input id="ww-keep" type="checkbox" checked style="width:auto"> ${T("حافظ على الأسطر الفاضية","Keep blank lines")}</label>
    </div>
  `)}
  ${card(`
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap">
      <strong>${T("الناتج","Result")}</strong>
      <span id="ww-stat" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    <pre id="ww-out" dir="auto" style="margin:0;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--soft);white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.92rem;line-height:1.5;max-height:420px;overflow:auto"></pre>
    ${copyBtn("ww-copy","انسخ الناتج","Copy the result")}
  `)}
  ${note(T("اللف بيحصل عند المسافات، والسطر اللي فيه كلمة أطول من العرض بيتقص لو علّمت على «اكسر الكلمات الطويلة». مناسب لتعليقات الكود، رسايل SMS، وأعمدة النص.","Wrapping happens at spaces. A word longer than the width is cut only if you tick “Break long words”. Handy for code comments, SMS and fixed-width text columns."))}
  </div>`;
  const inp=$("#ww-in",el),w=$("#ww-w",el),brk=$("#ww-break",el),keep=$("#ww-keep",el),out=$("#ww-out",el),stat=$("#ww-stat",el);
  const wrap=(text,width,breakWords)=>{
    const res=[];
    for(const para of text.split(/\r?\n/)){
      if(!para.trim()){ if(keep.checked)res.push(""); continue }
      let line="";
      const words=para.trim().split(/\s+/);
      for(let word of words){
        while(breakWords&&word.length>width){
          if(line){res.push(line);line=""}
          res.push(word.slice(0,width));word=word.slice(width);
        }
        if(!line)line=word;
        else if(line.length+1+word.length<=width)line+=" "+word;
        else{res.push(line);line=word}
      }
      if(line)res.push(line);
    }
    return res;
  };
  const run=()=>{
    const width=Math.max(10,Math.min(400,parseInt(w.value,10)||80));
    const lines=wrap(inp.value,width,brk.checked);
    out.textContent=lines.join("\n");
    const longest=lines.reduce((m,l)=>Math.max(m,l.length),0);
    stat.textContent=inp.value.trim()
      ? T(`${lines.filter(l=>l!=="").length} سطر · أطول سطر ${longest} حرف`,`${lines.filter(l=>l!=="").length} lines · longest ${longest} chars`)
      : T("مفيش نص لسه","Nothing to wrap yet");
  };
  [inp,w,brk,keep].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"ww-copy",()=>out.textContent);
  run();
};

/* ---------------- 2. INI <-> JSON ---------------- */
I["ini-json"]=el=>{
  el.className="stage live";
  const sample=`; settings for the app
name = piclabs
debug = false
port = 8080
tags = tools,arabic

[server]
host = 0.0.0.0
timeout = 30

[server.tls]
enabled = true
cert = "/etc/ssl/cert.pem"`;
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <button type="button" id="ij-to-json">${T("INI ← JSON","INI → JSON")}</button>
      <button type="button" id="ij-to-ini">${T("JSON ← INI","JSON → INI")}</button>
      <button type="button" id="ij-sample">${T("مثال","Example")}</button>
      <button type="button" id="ij-clear">${T("امسح","Clear")}</button>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px" id="ij-grid">
      <label>${T("INI","INI")}<textarea id="ij-ini" rows="16" dir="ltr" spellcheck="false" style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem"></textarea></label>
      <label>${T("JSON","JSON")}<textarea id="ij-json" rows="16" dir="ltr" spellcheck="false" style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9rem"></textarea></label>
    </div>
    <div id="ij-msg" style="color:var(--mute);font-size:.9rem;min-height:1.2em"></div>
  `)}
  ${note(T("القيم بتتحوّل لرقم أو true/false لو شكلها كده، والأقسام المتداخلة بتتحوّل كذا مستوى في JSON. الكومنتات اللي بتبدأ بـ ; أو # بتتشال في الاتجاهين.","Values become numbers or true/false when they look like it, and nested sections become nested JSON objects. Lines starting with ; or # are comments and are dropped in both directions."))}
  </div>`;
  const ini=$("#ij-ini",el),json=$("#ij-json",el),msg=$("#ij-msg",el);
  const say=t=>{msg.textContent=t};
  const coerce=v=>{
    if(/^".*"$/.test(v))return v.slice(1,-1);
    if(/^'.*'$/.test(v))return v.slice(1,-1);
    if(v==="true")return true;
    if(v==="false")return false;
    if(v!==""&&/^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(v))return Number(v);
    return v;
  };
  const parseIni=text=>{
    const root={};let cur=root;
    for(const raw of text.split(/\r?\n/)){
      const line=raw.trim();
      if(!line||line[0]===";"||line[0]==="#")continue;
      const sec=line.match(/^\[([^\]]+)\]$/);
      if(sec){
        let node=root;
        for(const part of sec[1].split(".").map(s=>s.trim()).filter(Boolean)){
          if(typeof node[part]!=="object"||node[part]===null)node[part]={};
          node=node[part];
        }
        cur=node;continue;
      }
      const kv=line.match(/^([^=:]+)[=:](.*)$/);
      if(!kv)continue;
      const key=kv[1].trim(),val=kv[2].trim();
      if(key in cur){
        if(!Array.isArray(cur[key]))cur[key]=[cur[key]];
        cur[key].push(coerce(val));
      }else cur[key]=coerce(val);
    }
    return root;
  };
  const toIni=obj=>{
    const lines=[];
    const walk=(node,path)=>{
      const nested=[];
      for(const k of Object.keys(node)){
        const v=node[k];
        if(v&&typeof v==="object"&&!Array.isArray(v)){nested.push([k,v]);continue}
        if(Array.isArray(v)){for(const item of v)lines.push(`${k} = ${fmtVal(item)}`);continue}
        lines.push(`${k} = ${fmtVal(v)}`);
      }
      for(const [k,v] of nested){
        const p=path?path+"."+k:k;
        if(lines.length)lines.push("");
        lines.push(`[${p}]`);
        walk(v,p);
      }
    };
    const fmtVal=v=>{
      if(typeof v==="boolean")return v?"true":"false";
      if(typeof v==="number")return String(v);
      if(v===null)return "";
      const s=String(v);
      return /[\s;#=:]/.test(s)||s===""?'"'+s+'"':s;
    };
    walk(obj,"");
    return lines.join("\n");
  };
  $("#ij-to-json",el).addEventListener("click",()=>{
    try{json.value=JSON.stringify(parseIni(ini.value),null,2);say(T("اتحوّل لـ JSON.","Converted to JSON."))}
    catch(e){say(T("مش قادر أقرا الـ INI: ","Could not read that INI: ")+e.message)}
  });
  $("#ij-to-ini",el).addEventListener("click",()=>{
    try{ini.value=toIni(JSON.parse(json.value));say(T("اتحوّل لـ INI.","Converted to INI."))}
    catch(e){say(T("مش قادر أقرا الـ JSON: ","Could not read that JSON: ")+e.message)}
  });
  $("#ij-sample",el).addEventListener("click",()=>{
    ini.value=sample;json.value=JSON.stringify(parseIni(sample),null,2);say(T("مثال محمّل.","Example loaded."));
  });
  $("#ij-clear",el).addEventListener("click",()=>{ini.value="";json.value="";say("")});
  ini.value=sample;json.value=JSON.stringify(parseIni(sample),null,2);
};

/* ---------------- 3. number formatter ---------------- */
I["number-formatter"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("الرقم","Number")}<input id="nf-in" type="text" inputmode="decimal" dir="ltr" value="1234567.891" autocomplete="off"></label>
    <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:end">
      <label style="max-width:230px">${T("الشكل","Format")}<select id="nf-style">
        <option value="comma">1,234,567.89</option>
        <option value="dot">1.234.567,89</option>
        <option value="space">1 234 567,89</option>
        <option value="plain">1234567.89</option>
        <option value="compact">1.23M</option>
        <option value="percent">%</option>
        <option value="egp">ج.م</option>
        <option value="usd">$</option>
        <option value="bytes">MB</option>
      </select></label>
      <label style="max-width:120px">${T("الكسور","Decimals")}<input id="nf-dec" type="number" min="0" max="6" value="2" dir="ltr"></label>
      <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input id="nf-groups" type="checkbox" checked style="width:auto"> ${T("فاصل الآلاف","Thousands separator")}</label>
    </div>
    <div id="nf-out" dir="ltr" style="font-size:1.9rem;font-weight:700;font-variant-numeric:tabular-nums;border-top:1px solid var(--line);padding-top:12px;word-break:break-all"></div>
    <div id="nf-words" style="color:var(--mute);font-size:.95rem"></div>
    ${copyBtn("nf-copy","انسخ الرقم","Copy the number")}
  `)}
  ${note(T("الكسور بتنقص أو بتزيد حسب اللي تختاره، والتقريب نص عادي. الشكل المضغوط بيستخدم K وM وB، والبايت بيستخدم KB وMB وGB بمعيار 1024.","Decimals round normally. Compact uses K, M and B; the byte format uses KB, MB and GB at 1024 per step."))}
  </div>`;
  const inp=$("#nf-in",el),style=$("#nf-style",el),dec=$("#nf-dec",el),groups=$("#nf-groups",el),out=$("#nf-out",el),words=$("#nf-words",el);
  const digits=()=>Math.max(0,Math.min(6,parseInt(dec.value,10)||0));
  const group=(s,sep,decSep)=>{
    const neg=s.startsWith("-");if(neg)s=s.slice(1);
    const [i,f]=s.split(".");
    let head="";
    if(groups.checked){head=i.replace(/\B(?=(\d{3})+(?!\d))/g,sep)}else head=i;
    return (neg?"-":"")+head+(f!==undefined&&f!==""?decSep+f:"");
  };
  const compact=(n,d)=>{
    const units=[[1e9,"B"],[1e6,"M"],[1e3,"K"]];
    for(const [v,u] of units){if(Math.abs(n)>=v)return (n/v).toFixed(d)+u}
    return n.toFixed(d);
  };
  const run=()=>{
    const raw=inp.value.replace(/[\s,_]/g,"");
    const n=Number(raw);
    if(raw===""||!isFinite(n)){out.textContent="—";words.textContent=T("اكتب رقم.","Enter a number.");return}
    const d=digits();
    let text;
    switch(style.value){
      case "comma": text=group(n.toFixed(d),",",".");break;
      case "dot": text=group(n.toFixed(d),".",",");break;
      case "space": text=group(n.toFixed(d)," ",".");break;
      case "plain": text=n.toFixed(d);break;
      case "compact": text=compact(n,d);break;
      case "percent": text=group((n*100).toFixed(d),",",".")+"%";break;
      case "egp": text=group(n.toFixed(d),",",".")+" ج.م";break;
      case "usd": text="$"+group(n.toFixed(d),",",".");break;
      case "bytes": {
        const b=Math.abs(n);const u=b<1024?"B":b<1048576?"KB":b<1073741824?"MB":b<1099511627776?"GB":"TB";
        const div={B:1,KB:1024,MB:1048576,GB:1073741824,TB:1099511627776}[u];
        text=(n/div).toFixed(d)+" "+u;break;
      }
      default: text=n.toFixed(d);
    }
    out.textContent=text;
    words.textContent=T("الأرقام بالعربي: ","In Arabic-Indic digits: ")+text.replace(/\d/g,ch=>"٠١٢٣٤٥٦٧٨٩"[+ch]);
  };
  [inp,style,dec,groups].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"nf-copy",()=>out.textContent);
  run();
};

/* ---------------- 4. duration in words ---------------- */
I["duration-in-words"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("المدة","Duration")}<input id="dw-in" type="text" dir="auto" value="1h 30m" autocomplete="off" placeholder="1h 30m · 90 · 5400s · 2d 4h"></label>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <button type="button" id="dw-90">90m</button>
      <button type="button" id="dw-5400">5400s</button>
      <button type="button" id="dw-2d">2d 4h</button>
    </div>
    <div id="dw-msg" style="color:var(--mute);font-size:.9rem;min-height:1.2em"></div>
  `)}
  ${card(`
    <div style="display:grid;gap:10px">
      <div><span style="color:var(--mute);font-size:.85rem">${T("بالحروف","In words")}</span><div id="dw-words" style="font-size:1.35rem;font-weight:700"></div></div>
      <div><span style="color:var(--mute);font-size:.85rem">${T("مختصر","Short form")}</span><div id="dw-short" dir="ltr" style="font-size:1.15rem;font-variant-numeric:tabular-nums"></div></div>
      <div><span style="color:var(--mute);font-size:.85rem">${T("بالثواني","In seconds")}</span><div id="dw-sec" dir="ltr" style="font-size:1.15rem;font-variant-numeric:tabular-nums"></div></div>
      <div><span style="color:var(--mute);font-size:.85rem">${T("بالملي ثانية","In milliseconds")}</span><div id="dw-ms" dir="ltr" style="font-size:1.15rem;font-variant-numeric:tabular-nums"></div></div>
      <div><span style="color:var(--mute);font-size:.85rem">${T("ساعة:دقيقة:ثانية","Clock")}</span><div id="dw-clock" dir="ltr" style="font-size:1.15rem;font-variant-numeric:tabular-nums"></div></div>
    </div>
    ${copyBtn("dw-copy","انسخ المدة بالحروف","Copy the words")}
  `)}
  ${note(T("اكتب رقم لوحده يتحسب ثواني. تقدر تستخدم d وh وm وs وms بأي ترتيب، زي 2d 4h 15m.","A bare number is read as seconds. You can mix d, h, m, s and ms in any order, like 2d 4h 15m."))}
  </div>`;
  const inp=$("#dw-in",el),msg=$("#dw-msg",el),oWords=$("#dw-words",el),oShort=$("#dw-short",el),oSec=$("#dw-sec",el),oMs=$("#dw-ms",el),oClock=$("#dw-clock",el);
  const UNIT={ms:1,s:1000,sec:1000,secs:1000,second:1000,seconds:1000,m:60000,min:60000,mins:60000,minute:60000,minutes:60000,h:3600000,hr:3600000,hrs:3600000,hour:3600000,hours:3600000,d:86400000,day:86400000,days:86400000,w:604800000,week:604800000,weeks:604800000};
  const parse=t=>{
    const s=t.trim().toLowerCase();
    if(!s)return null;
    if(/^\d+(\.\d+)?$/.test(s))return Number(s)*1000;
    let total=0,found=false;const re=/(\d+(?:\.\d+)?)\s*(ms|seconds|second|secs|sec|s|minutes|minute|mins|min|m|hours|hour|hrs|hr|h|days|day|d|weeks|week|w)/g;
    let m;
    while((m=re.exec(s))!==null){total+=Number(m[1])*UNIT[m[2]];found=true}
    if(!found){
      const c=s.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
      if(c){const a=+c[1],b=+c[2],d=c[3]?+c[3]:0;return ((a*60+b)*60+d)*1000}
      return null;
    }
    return total;
  };
  const plural=(n,one,two,many)=>{
    if(n===0)return "";
    if(n===1)return one;
    if(n===2)return two;
    return `${n} ${many}`;
  };
  const wordsAr=ms=>{
    const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.round(ms%60000/1000)%60;
    const parts=[];
    if(d)parts.push(d===1?"يوم":d===2?"يومين":`${d} أيام`);
    if(h)parts.push(h===1?"ساعة":h===2?"ساعتين":`${h} ساعات`);
    if(m)parts.push(m===1?"دقيقة":m===2?"دقيقتين":`${m} دقايق`);
    if(s)parts.push(s===1?"ثانية":s===2?"ثانيتين":`${s} ثواني`);
    return parts.length?parts.join(" و"):"صفر";
  };
  const wordsEn=ms=>{
    const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.round(ms%60000/1000)%60;
    const parts=[];
    if(d)parts.push(d+(d===1?" day":" days"));
    if(h)parts.push(h+(h===1?" hour":" hours"));
    if(m)parts.push(m+(m===1?" minute":" minutes"));
    if(s)parts.push(s+(s===1?" second":" seconds"));
    return parts.length?parts.join(" "):"zero";
  };
  const short=ms=>{
    const d=Math.floor(ms/86400000),h=Math.floor(ms%86400000/3600000),m=Math.floor(ms%3600000/60000),s=Math.round(ms%60000/1000)%60;
    let t="";
    if(d)t+=d+"d ";if(h)t+=h+"h ";if(m)t+=m+"m ";if(s||!t)t+=s+"s";
    return t.trim();
  };
  const clock=ms=>{
    const total=Math.round(ms/1000);
    const h=Math.floor(total/3600),m=Math.floor(total%3600/60),s=total%60;
    const p=n=>String(n).padStart(2,"0");
    return `${p(h)}:${p(m)}:${p(s)}`;
  };
  const run=()=>{
    const ms=parse(inp.value);
    if(ms===null){msg.textContent=T("مش قادر أقرا المدة دي. جرّب 90m أو 5400s أو 2d 4h.","Could not read that duration. Try 90m, 5400s or 2d 4h.");oWords.textContent="—";oShort.textContent="";oSec.textContent="";oMs.textContent="";oClock.textContent="";return}
    msg.textContent="";
    oWords.textContent=isAr()?wordsAr(ms):wordsEn(ms);
    oShort.textContent=short(ms);
    oSec.textContent=(ms/1000).toLocaleString("en-US",{maximumFractionDigits:3});
    oMs.textContent=ms.toLocaleString("en-US");
    oClock.textContent=clock(ms);
  };
  inp.addEventListener("input",run);
  $("#dw-90",el).addEventListener("click",()=>{inp.value="90m";run()});
  $("#dw-5400",el).addEventListener("click",()=>{inp.value="5400s";run()});
  $("#dw-2d",el).addEventListener("click",()=>{inp.value="2d 4h";run()});
  hookCopy(el,"dw-copy",()=>oWords.textContent);
  run();
};
})();
