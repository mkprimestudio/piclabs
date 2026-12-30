/* piclabs tools - batch 90: robots.txt generator, sitemap XML generator, HMAC generator.
   Original code, MIT. Everything runs in the tab: no outside library, no upload, no network call. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const outBox=(id,extra="")=>`<div id="${id}" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,monospace;font-size:.82rem;direction:ltr;text-align:left;${extra}"></div>`;
const copyBtn=(id,label)=>`<button type="button" id="${id}" style="justify-self:start">${label}</button>`;
const hookCopy=(el,btn,getText)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(getText());const t=b.textContent;b.textContent=T("اتنسخ ✓","Copied ✓");setTimeout(()=>{b.textContent=t},1400);}
    catch(e){b.textContent=T("انسخ يدوي","Copy manually");}
  });
};
const dl=(text,name,type)=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain;charset=utf-8"}));
  a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
};
const msg=(el,text,bad)=>{el.textContent=text;el.style.color=bad?"var(--err)":"var(--ok)"};
const today=()=>new Date().toISOString().slice(0,10);

/* ---------------- 1. robots.txt generator ---------------- */
I["robots-txt-generator"]=el=>{
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px">
      <label>${T("الوضع","Preset")}<select id="rb-mode">
        <option value="allow">${T("اسمح بكل حاجة","Allow everything")}</option>
        <option value="block">${T("امنع كل حاجة","Block everything")}</option>
        <option value="custom" selected>${T("مخصص","Custom")}</option>
      </select></label>
      <label>${T("زمن الزحف (ثواني)","Crawl delay (seconds)")}<input id="rb-delay" type="number" min="0" step="1" value="0"></label>
    </div>
    <label>${T("ممنوع (سطر لكل مسار)","Disallow (one path per line)")}<textarea id="rb-dis" rows="5" dir="ltr" spellcheck="false" placeholder="/admin/
/checkout/
/*.json$"></textarea></label>
    <label>${T("مسموح (اختياري)","Allow (optional)")}<textarea id="rb-allow" rows="3" dir="ltr" spellcheck="false" placeholder="/public/"></textarea></label>
    <label>${T("رابط السايت ماب","Sitemap URL")}<input id="rb-map" dir="ltr" value="https://piclabs.app/sitemap.xml"></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      ${copyBtn("rb-copy",T("انسخ robots.txt","Copy robots.txt"))}
      <button type="button" id="rb-dl">${T("نزّل robots.txt","Download robots.txt")}</button>
      <span id="rb-msg" style="font-size:.85rem"></span>
    </div>
    ${outBox("rb-out")}
  `)}
  ${note(TXT("Writes a real robots.txt: which crawlers may enter, which paths stay out, and where the sitemap is. Paste it in the root of your site. Nothing is uploaded."))}
  </div>`);
  const mode=$("#rb-mode",el),dis=$("#rb-dis",el),allow=$("#rb-allow",el),delay=$("#rb-delay",el),map=$("#rb-map",el),out=$("#rb-out",el),m=$("#rb-msg",el);
  const lines=s=>String(s||"").split("\n").map(x=>x.trim()).filter(Boolean);
  const build=()=>{
    const L=[];
    if(mode.value==="allow"){L.push("User-agent: *","Allow: /");}
    else if(mode.value==="block"){L.push("User-agent: *","Disallow: /");}
    else{
      L.push("User-agent: *");
      const d=lines(dis.value),a=lines(allow.value);
      if(!d.length&&!a.length)L.push("Allow: /");
      d.forEach(p=>L.push("Disallow: "+(p.startsWith("/")?p:"/"+p)));
      a.forEach(p=>L.push("Allow: "+(p.startsWith("/")?p:"/"+p)));
    }
    const cd=Math.max(0,Math.floor(+delay.value||0));
    if(cd>0)L.push("Crawl-delay: "+cd);
    const u=(map.value||"").trim();
    if(u)L.push("","Sitemap: "+u);
    const txt=L.join("\n")+"\n";
    out.textContent=txt;
    const badPaths=[...lines(dis.value),...lines(allow.value)].filter(p=>/\s/.test(p));
    if(badPaths.length)msg(m,T("المسارات فيها مسافات، شيلها.","Paths with spaces will be ignored by crawlers."),true);
    else if(u&&!/^https?:\/\//i.test(u))msg(m,T("رابط السايت ماب لازم يبدأ بـhttps://","The sitemap URL must start with https://"),true);
    else msg(m,T("جاهز","Ready"),false);
    return txt;
  };
  [mode,dis,allow,delay,map].forEach(e=>{e.addEventListener("input",build);e.addEventListener("change",build)});
  hookCopy(el,"rb-copy",()=>out.textContent);
  $("#rb-dl",el).onclick=()=>{build();dl(out.textContent,"robots.txt")};
  build();
};

/* ---------------- 2. sitemap XML generator ---------------- */
I["sitemap-generator"]=el=>{
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("روابط الموقع (رابط في كل سطر)","Page URLs (one per line)")}<textarea id="sm-in" rows="8" dir="ltr" spellcheck="false" placeholder="https://example.com/
https://example.com/about/
https://example.com/blog/post-1"></textarea></label>
    <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
      <label>${T("آخر تعديل","Last modified")}<input id="sm-date" type="date" value="${today()}"></label>
      <label>${T("معدل التغيير","Change frequency")}<select id="sm-freq">
        <option value="">${T("من غيرها","Omit")}</option>
        <option value="daily">daily</option><option value="weekly">weekly</option>
        <option value="monthly">monthly</option><option value="yearly">yearly</option>
        <option value="always">always</option><option value="never">never</option>
      </select></label>
      <label>${T("الأولوية","Priority")}<select id="sm-prio">
        <option value="">${T("من غيرها","Omit")}</option>
        <option value="1.0">1.0</option><option value="0.9">0.9</option><option value="0.8" selected>0.8</option>
        <option value="0.5">0.5</option><option value="0.3">0.3</option>
      </select></label>
    </div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      ${copyBtn("sm-copy",T("انسخ sitemap.xml","Copy sitemap.xml"))}
      <button type="button" id="sm-dl">${T("نزّل sitemap.xml","Download sitemap.xml")}</button>
      <span id="sm-msg" style="font-size:.85rem"></span>
    </div>
    ${outBox("sm-out","max-height:340px;overflow:auto")}
  `)}
  ${note(TXT("Builds a valid sitemap.xml from your list: absolute URLs only, duplicates removed, XML escaped, 50,000 URLs maximum. Upload it as /sitemap.xml and point robots.txt at it."))}
  </div>`);
  const inp=$("#sm-in",el),date=$("#sm-date",el),freq=$("#sm-freq",el),prio=$("#sm-prio",el),out=$("#sm-out",el),m=$("#sm-msg",el);
  const build=()=>{
    const raw=String(inp.value||"").split("\n").map(s=>s.trim()).filter(Boolean);
    const seen=new Set(),urls=[],bad=[];
    for(const u of raw){
      if(!/^https?:\/\/[^\s/]+\.[^\s]+/i.test(u)){bad.push(u);continue}
      if(seen.has(u))continue;
      seen.add(u);urls.push(u);
    }
    const capped=urls.slice(0,50000);
    const d=(date.value||"").trim();
    const f=freq.value,p=prio.value;
    const body=capped.map(u=>{
      let x="  <url>\n    <loc>"+E(u)+"</loc>\n";
      if(d)x+="    <lastmod>"+E(d)+"</lastmod>\n";
      if(f)x+="    <changefreq>"+f+"</changefreq>\n";
      if(p)x+="    <priority>"+p+"</priority>\n";
      return x+"  </url>";
    }).join("\n");
    const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+body+'\n</urlset>\n';
    out.textContent=capped.length?xml:"";
    if(!raw.length)msg(m,T("الصق روابط الأول.","Paste some URLs first."),true);
    else if(bad.length)msg(m,T(bad.length+" سطر مش رابط كامل واتشال.","Skipped "+bad.length+" line(s) that are not full http(s) URLs."),true);
    else if(raw.length>50000)msg(m,T("أول 50000 رابط بس (حد السايت ماب).","Only the first 50,000 URLs are kept (sitemap limit)."),true);
    else msg(m,T(capped.length+" رابط جاهز.","Ready: "+capped.length+" URL(s)."),false);
    return xml;
  };
  [inp,date,freq,prio].forEach(e=>{e.addEventListener("input",build);e.addEventListener("change",build)});
  hookCopy(el,"sm-copy",()=>out.textContent);
  $("#sm-dl",el).onclick=()=>{const x=build();if(x)dl(x,"sitemap.xml","application/xml;charset=utf-8")};
  inp.value="https://example.com/\nhttps://example.com/about/";
  build();
};

/* ---------------- 3. HMAC generator ---------------- */
I["hmac-generator"]=el=>{
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("الرسالة","Message")}<textarea id="hm-msg" rows="6" dir="ltr" spellcheck="false" placeholder="${T("النص اللي عايز توقّعه","The text you want to sign")}"></textarea></label>
    <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
      <label>${T("المفتاح السرّي","Secret key")}<input id="hm-key" dir="ltr" placeholder="${T("المفتاح","key")}"></label>
      <label>${T("الخوارزمية","Algorithm")}<select id="hm-alg">
        <option value="SHA-256" selected>HMAC-SHA256</option>
        <option value="SHA-384">HMAC-SHA384</option>
        <option value="SHA-512">HMAC-SHA512</option>
        <option value="SHA-1">HMAC-SHA1</option>
      </select></label>
      <label>${T("الصيغة","Output")}<select id="hm-fmt">
        <option value="hex" selected>hex</option>
        <option value="base64">base64</option>
      </select></label>
    </div>
    <label style="display:inline-flex;align-items:center;gap:8px;font-size:.9rem"><input id="hm-keyhex" type="checkbox"> ${T("المفتاح مكتوب hex (مش نص)","The key is hex, not text")}</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      ${copyBtn("hm-copy",T("انسخ التوقيع","Copy signature"))}
      <span id="hm-status" style="font-size:.85rem"></span>
    </div>
    ${outBox("hm-out")}
  `)}
  ${note(TXT("Signs a message with a shared secret using the browser's own crypto (Web Crypto HMAC). Use it to check webhooks and API signatures. The key never leaves the tab."))}
  </div>`);
  const out=$("#hm-out",el),m=$("#hm-status",el);
  const hexToBytes=h=>{
    const s=String(h||"").replace(/[^0-9a-fA-F]/g,"");
    if(s.length%2)throw new Error(T("عدد أرقام الـhex فردي.","The hex key has an odd number of digits."));
    const u=new Uint8Array(s.length/2);
    for(let i=0;i<u.length;i++)u[i]=parseInt(s.substr(i*2,2),16);
    return u;
  };
  const run=async()=>{
    const body=$("#hm-msg",el).value,keyTxt=$("#hm-key",el).value,alg=$("#hm-alg",el).value,fmt=$("#hm-fmt",el).value;
    if(!keyTxt){out.textContent="";msg(m,T("اكتب المفتاح.","Type a secret key."),true);return}
    try{
      const enc=new TextEncoder();
      const keyBytes=$("#hm-keyhex",el).checked?hexToBytes(keyTxt):enc.encode(keyTxt);
      const key=await crypto.subtle.importKey("raw",keyBytes,{name:"HMAC",hash:{name:alg}},false,["sign"]);
      const sig=new Uint8Array(await crypto.subtle.sign("HMAC",key,enc.encode(body)));
      const hex=[...sig].map(b=>b.toString(16).padStart(2,"0")).join("");
      let b64="";try{b64=btoa(String.fromCharCode(...sig))}catch(e){}
      out.textContent=fmt==="base64"?b64:hex;
      msg(m,T("اتحسب في المتصفح.","Computed in the tab."),false);
    }catch(e){out.textContent="";msg(m,String(e&&e.message||e),true)}
  };
  ["#hm-msg","#hm-key","#hm-alg","#hm-fmt","#hm-keyhex"].forEach(s=>{const e=$(s,el);e.addEventListener("input",run);e.addEventListener("change",run)});
  hookCopy(el,"hm-copy",()=>out.textContent);
  run();
};
})();
