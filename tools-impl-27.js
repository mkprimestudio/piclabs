/* piclabs tools - batch 25: four text and encoding utilities that run on the device.
   message-length    (upstream idea: twitter/twitter-text, Apache-2.0; SMS rules from GSM 03.38 / 3GPP 23.038)
   punycode          (upstream idea: mathiasbynens/punycode.js, MIT; algorithm is RFC 3492)
   base58            (upstream idea: cryptocoinjs/base-x, MIT)
   column-align      (original)
   Nothing is bundled or fetched: each one is a small implementation of the same behaviour. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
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
const stat=(label,value)=>`<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:6px 0">
  <span style="color:var(--mute)">${label}</span><b dir="ltr" style="font-variant-numeric:tabular-nums">${value}</b></div>`;

/* ---------------- 1. message length: SMS segments and post limits ---------------- */
I["message-length"]=el=>{
  el.className="stage live";
  /* GSM 03.38 basic + extension characters. Anything outside this set forces UCS-2. */
  const GSM=" @£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";
  const GSM_EXT="^{}\\[~]|€";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("اكتب أو الصق الرسالة","Type or paste the message")}<textarea id="ml-in" rows="6" dir="auto" placeholder="${T("الرسالة هنا…","Your message here…")}"></textarea></label>
    <div id="ml-out" style="display:grid;gap:2px"></div>
    ${copyBtn("ml-copy","انسخ النص","Copy the text")}
  `)}
  ${note(T("حدود الرسايل: SMS بالحروف اللاتينية 160 حرف في رسالة واحدة و153 في كل رسالة من رسالة متعددة، وبالعربي (UCS-2) 70 و67. إكس بتحسب معظم الحروف 1، والحروف الصينية واليابانية والإيموجي 2، والحد 280. واتساب 65536 حرف.","Message limits: SMS is 160 characters in one part and 153 per part when concatenated in GSM-7, but 70 and 67 in UCS-2 (any Arabic letter forces UCS-2). X counts most characters as 1 and CJK or emoji as 2, up to 280. WhatsApp allows 65536."))}
  </div>`;
  const inp=$("#ml-in",el),out=$("#ml-out",el);
  const run=()=>{
    const text=inp.value;
    const cps=[...text];
    const chars=cps.length, utf16=text.length;
    const words=text.trim()?text.trim().split(/\s+/).length:0;
    const lines=text?text.split(/\r?\n/).length:0;
    let gsm=true,gsmUnits=0;
    for(const ch of cps){
      if(GSM.includes(ch))gsmUnits+=1;
      else if(GSM_EXT.includes(ch))gsmUnits+=2;
      else {gsm=false;break}
    }
    const single=gsm?160:70, multi=gsm?153:67;
    const segments=chars===0?0:(chars<=single?1:Math.ceil(chars/multi));
    let weighted=0;
    for(const ch of cps){const cp=ch.codePointAt(0);weighted+=(cp>=0x1100&&cp<=0x11FF)||(cp>=0x2E80&&cp<=0xA4CF)||(cp>=0xAC00&&cp<=0xD7A3)||(cp>=0xF900&&cp<=0xFAFF)||(cp>=0x1F300&&cp<=0x1FAFF)?2:1}
    out.innerHTML=[
      stat(T("حروف (نقط كود)","Characters (code points)"),chars),
      stat(T("وحدات UTF-16","UTF-16 units"),utf16),
      stat(T("كلمات","Words"),words),
      stat(T("أسطر","Lines"),lines),
      stat(T("ترميز SMS","SMS encoding"),gsm?"GSM-7":"UCS-2"),
      stat(T("رسايل SMS","SMS parts"),segments+(segments?` (${segments>1?chars+"/"+multi*segments:chars+"/"+single})`:"")),
      stat(T("إكس (الحد 280)","X (limit 280)"),weighted+" / 280"+(weighted>280?" ⚠":"")),
      stat(T("واتساب (الحد 65536)","WhatsApp (limit 65536)"),chars+" / 65536"),
    ].join("");
  };
  inp.addEventListener("input",run);
  hookCopy(el,"ml-copy",()=>inp.value);
  run();
};

/* ---------------- 2. punycode / international domain names ---------------- */
I["punycode"]=el=>{
  el.className="stage live";
  const BASE=36,TMIN=1,TMAX=26,SKEW=38,DAMP=700,INITIAL_BIAS=72,INITIAL_N=128;
  const adapt=(delta,numPoints,first)=>{
    delta=first?Math.floor(delta/DAMP):delta>>1;
    delta+=Math.floor(delta/numPoints);
    let k=0;
    while(delta>(BASE-TMIN)*TMAX>>1){delta=Math.floor(delta/(BASE-TMIN));k+=BASE}
    return Math.floor(k+(BASE-TMIN+1)*delta/(delta+SKEW));
  };
  const digitToBasic=d=>String.fromCharCode(d+22+75*(d<26));
  const basicToDigit=c=>{const code=c.charCodeAt(0);
    if(code>=48&&code<58)return code-22;
    if(code>=65&&code<91)return code-65;
    if(code>=97&&code<123)return code-97;
    return BASE;};
  const encOne=input=>{
    const cps=[...input].map(c=>c.codePointAt(0));
    const output=[];const basic=cps.filter(c=>c<128);
    output.push(...basic.map(c=>String.fromCharCode(c)));
    let h=basic.length,b=basic.length;
    if(b)output.push("-");
    let n=INITIAL_N,delta=0,bias=INITIAL_BIAS;
    while(h<cps.length){
      let m=Infinity;
      for(const c of cps)if(c>=n&&c<m)m=c;
      delta+=(m-n)*(h+1);n=m;
      for(const c of cps){
        if(c<n)delta++;
        if(c===n){
          let q=delta;
          for(let k=BASE;;k+=BASE){
            const t=k<=bias?TMIN:k>=bias+TMAX?TMAX:k-bias;
            if(q<t)break;
            output.push(digitToBasic(t+(q-t)%(BASE-t)));
            q=Math.floor((q-t)/(BASE-t));
          }
          output.push(digitToBasic(q));
          bias=adapt(delta,h+1,h===b);
          delta=0;h++;
        }
      }
      delta++;n++;
    }
    return output.join("");
  };
  const decOne=input=>{
    const output=[];
    let basic=input.lastIndexOf("-");
    if(basic<0)basic=0;
    for(let j=0;j<basic;j++){
      const c=input.charCodeAt(j);
      if(c>=128)throw new Error("bad-input");
      output.push(c);
    }
    let n=INITIAL_N,i=0,bias=INITIAL_BIAS;
    for(let idx=basic>0?basic+1:0;idx<input.length;){
      const oldi=i;
      let w=1;
      for(let k=BASE;;k+=BASE){
        if(idx>=input.length)throw new Error("bad-input");
        const digit=basicToDigit(input.charAt(idx++));
        if(digit>=BASE)throw new Error("bad-input");
        i+=digit*w;
        const t=k<=bias?TMIN:k>=bias+TMAX?TMAX:k-bias;
        if(digit<t)break;
        w*=BASE-t;
      }
      const len=output.length+1;
      bias=adapt(i-oldi,len,oldi===0);
      n+=Math.floor(i/len);
      i%=len;
      output.splice(i,0,n);
      i++;
    }
    return String.fromCodePoint(...output);
  };
  const toAscii=domain=>domain.split(".").map(label=>{
    if(!label)return label;
    if(/^[\x00-\x7F]*$/.test(label))return label.toLowerCase();
    return "xn--"+encOne(label);
  }).join(".");
  const toUnicode=domain=>domain.split(".").map(label=>{
    if(/^xn--/i.test(label)){
      try{return decOne(label.slice(4))}catch(e){return label}
    }
    return label;
  }).join(".");
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("الدومين أو الرابط","Domain or URL")}<input id="pn-in" type="text" dir="ltr" value="مثال.إختبار" autocomplete="off" spellcheck="false"></label>
    <div style="display:grid;gap:10px">
      <div><span style="color:var(--mute);font-size:.85rem">${T("بوني كود (ASCII)","Punycode (ASCII)")}</span><div id="pn-ascii" dir="ltr" style="font-size:1.15rem;font-weight:700;word-break:break-all;font-family:ui-monospace,Menlo,Consolas,monospace"></div></div>
      <div><span style="color:var(--mute);font-size:.85rem">${T("باليونيكود","Unicode")}</span><div id="pn-uni" dir="auto" style="font-size:1.15rem;font-weight:700;word-break:break-all"></div></div>
      <div id="pn-msg" style="color:var(--mute);font-size:.9rem;min-height:1.2em"></div>
    </div>
    ${copyBtn("pn-copy","انسخ البوني كود","Copy the punycode")}
  `)}
  ${note(T("بوني كود هو الشكل اللي بيتبعت في DNS للدومينات العربية أو بأي حروف مش لاتينية: مثال.إختبار بيبقى xn--mgbh0fb.xn--kgbechtv. الصق دومين عربي أو xn-- والعكس بيشتغل في الاتجاهين.","Punycode is the ASCII form DNS carries for Arabic or other non-Latin domains: مثال.إختبار becomes xn--mgbh0fb.xn--kgbechtv. Paste either form and the other appears; both directions work."))}
  </div>`;
  const inp=$("#pn-in",el),aOut=$("#pn-ascii",el),uOut=$("#pn-uni",el),msg=$("#pn-msg",el);
  const run=()=>{
    let v=inp.value.trim();
    if(!v){aOut.textContent="";uOut.textContent="";msg.textContent="";return}
    try{
      let host=v;
      if(/^[a-z]+:\/\//i.test(host))host=host.replace(/^[a-z]+:\/\//i,"").split("/")[0].split("?")[0].split("#")[0];
      host=host.replace(/:\d+$/,"").replace(/^\.+|\.+$/g,"");
      const ascii=toAscii(host),uni=toUnicode(ascii);
      aOut.textContent=ascii;uOut.textContent=uni;
      msg.textContent=ascii===uni?T("الدومين لاتيني أصلاً، مفيش تحويل.","Already ASCII, nothing to convert."):T("اتحوّل في الاتجاهين.","Converted both ways.");
    }catch(e){aOut.textContent="—";uOut.textContent="—";msg.textContent=T("الدومين ده مش صالح للتحويل.","That does not look like a valid domain.")}
  };
  inp.addEventListener("input",run);
  hookCopy(el,"pn-copy",()=>aOut.textContent);
  run();
};

/* ---------------- 3. base58 ---------------- */
I["base58"]=el=>{
  el.className="stage live";
  const ALPHAS={bitcoin:"123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
                flickr:"123456789abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ",
                ripple:"rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz"};
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end">
      <label style="max-width:220px">${T("الأبجدية","Alphabet")}<select id="b58-alpha">
        <option value="bitcoin">Bitcoin</option><option value="flickr">Flickr</option><option value="ripple">Ripple</option>
      </select></label>
      <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input id="b58-hex" type="checkbox" style="width:auto"> ${T("الدخل سداسي عشر (hex)","Input is hex bytes")}</label>
    </div>
    <label>${T("الدخل","Input")}<textarea id="b58-in" rows="4" dir="ltr" spellcheck="false" style="font-family:ui-monospace,Menlo,Consolas,monospace"></textarea></label>
    <div style="display:flex;flex-wrap:wrap;gap:8px">
      <button type="button" id="b58-enc">${T("شفّر","Encode")}</button>
      <button type="button" id="b58-dec">${T("فكّ","Decode")}</button>
      <button type="button" id="b58-sample">${T("مثال","Example")}</button>
    </div>
    <label>${T("الناتج","Output")}<textarea id="b58-out" rows="4" dir="ltr" readonly style="font-family:ui-monospace,Menlo,Consolas,monospace"></textarea></label>
    <div id="b58-msg" style="color:var(--mute);font-size:.9rem;min-height:1.2em"></div>
    ${copyBtn("b58-copy","انسخ الناتج","Copy the output")}
  `)}
  ${note(T("بيشتغل على نص (UTF-8) أو على بايتات لو علّمت على «الدخل سداسي عشر». الأصفار اللي في الأول بتتحفظ زي ما هي. مناسب لأكواد المحافظ والقوائم المختصرة، مش للتشفير.","Works on text (UTF-8) or on bytes when you tick “Input is hex”. Leading zeros are preserved. Good for wallet-style ids and short codes; it is an encoding, not encryption."))}
  </div>`;
  const inp=$("#b58-in",el),out=$("#b58-out",el),msg=$("#b58-msg",el),sel=$("#b58-alpha",el),hexIn=$("#b58-hex",el);
  const enc=new TextEncoder(),dec=new TextDecoder();
  const fromHex=s=>{const clean=s.replace(/[^0-9a-fA-F]/g,"");if(clean.length%2)throw new Error("hex");const u=new Uint8Array(clean.length/2);
    for(let i=0;i<u.length;i++)u[i]=parseInt(clean.substr(i*2,2),16);return u};
  const encode=bytes=>{
    const A=ALPHAS[sel.value];let zeros=0;
    while(zeros<bytes.length&&bytes[zeros]===0)zeros++;
    let num=0n;for(const b of bytes)num=num*256n+BigInt(b);
    let str="";
    while(num>0n){const r=Number(num%58n);str=A[r]+str;num/=58n}
    return A[0].repeat(zeros)+str;
  };
  const decode=text=>{
    const A=ALPHAS[sel.value];let zeros=0;
    while(zeros<text.length&&text[zeros]===A[0])zeros++;
    let num=0n;
    for(const ch of text){const v=A.indexOf(ch);if(v<0)throw new Error("char");num=num*58n+BigInt(v)}
    const bytes=[];
    while(num>0n){bytes.unshift(Number(num%256n));num/=256n}
    return new Uint8Array([...new Array(zeros).fill(0),...bytes]);
  };
  const say=t=>{msg.textContent=t};
  $("#b58-enc",el).addEventListener("click",()=>{
    try{
      const bytes=hexIn.checked?fromHex(inp.value):enc.encode(inp.value);
      if(!bytes.length){say(T("مفيش دخل.","Nothing to encode."));return}
      out.value=encode(bytes);say(T("اتشفّر.","Encoded."));
    }catch(e){say(T("الدخل السداسي مش مظبوط.","That hex input is not valid."))}
  });
  $("#b58-dec",el).addEventListener("click",()=>{
    try{
      const bytes=decode(inp.value.trim());
      out.value=hexIn.checked?[...bytes].map(b=>b.toString(16).padStart(2,"0")).join(""):dec.decode(bytes);
      say(T("اتفكّ.","Decoded."));
    }catch(e){say(T("فيه حرف مش موجود في الأبجدية دي.","That contains a character outside this alphabet."))}
  });
  $("#b58-sample",el).addEventListener("click",()=>{hexIn.checked=false;inp.value="piclabs";$("#b58-enc",el).click()});
  hookCopy(el,"b58-copy",()=>out.value);
};

/* ---------------- 4. column align ---------------- */
I["column-align"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("الصفوف","Rows")}<textarea id="ca-in" rows="8" dir="auto" placeholder="${T("كل سطر صف، والأعمدة بينها فاصلة أو | أو تاب","One row per line, columns separated by a comma, | or a tab")}"></textarea></label>
    <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:end">
      <label style="max-width:170px">${T("الفاصل","Separator")}<select id="ca-sep">
        <option value="auto">${T("تلقائي","Auto")}</option><option value=",">,</option><option value="|">|</option>
        <option value="tab">Tab</option><option value=";">;</option><option value="space">Space</option>
      </select></label>
      <label style="max-width:170px">${T("المحاذاة","Align")}<select id="ca-align">
        <option value="left">${T("شمال","Left")}</option><option value="right">${T("يمين","Right")}</option>
      </select></label>
      <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input id="ca-pad" type="checkbox" checked style="width:auto"> ${T("مسافة بين الأعمدة","Pad between columns")}</label>
    </div>
    <div id="ca-msg" style="color:var(--mute);font-size:.9rem;min-height:1.2em"></div>
  `)}
  ${card(`
    <strong>${T("الناتج","Result")}</strong>
    <pre id="ca-out" dir="ltr" style="margin:0;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--soft);white-space:pre;overflow:auto;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.92rem;line-height:1.5"></pre>
    ${copyBtn("ca-copy","انسخ الناتج","Copy the result")}
  `)}
  ${note(T("بيحوّل قائمة غير مرتبة لجدول نصوص مصفوف، مفيد في الكومنتات والرسايل النصية وملفات README. الأعمدة اللي مش هتترتب (عربي مختلط بإنجليزي) ممكن تبان مائلة شوية لأن عرض الحروف بيختلف.","Turns a ragged list into aligned plain text, handy for code comments, plain-text mail and READMEs. Rows that mix Arabic and Latin may still look slightly off because glyph widths differ."))}
  </div>`;
  const inp=$("#ca-in",el),sep=$("#ca-sep",el),al=$("#ca-align",el),pad=$("#ca-pad",el),out=$("#ca-out",el),msg=$("#ca-msg",el);
  const split=(line,s)=>{
    if(s==="tab")return line.split("\t");
    if(s==="space")return line.trim().split(/\s{2,}|\t/);
    return line.split(s);
  };
  const run=()=>{
    const lines=inp.value.split(/\r?\n/).filter(l=>l.trim()!=="");
    if(!lines.length){out.textContent="";msg.textContent="";return}
    let s=sep.value;
    if(s==="auto"){
      const counts={",":0,"|":0,"\t":0,";":0};
      for(const l of lines){for(const k of Object.keys(counts))if(l.includes(k))counts[k]++}
      s=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
      if(!counts[s])s=",";
    }
    const rows=lines.map(l=>split(l,s).map(c=>c.trim()));
    const width=[];
    for(const r of rows)r.forEach((c,i)=>{width[i]=Math.max(width[i]||0,[...c].length)});
    const gap=pad.checked?"  ":"";
    out.textContent=rows.map(r=>r.map((c,i)=>{
      const w=width[i];
      const fill=" ".repeat(Math.max(0,w-[...c].length));
      return al.value==="right"?fill+c:c+fill;
    }).join(gap).replace(/\s+$/,"")).join("\n");
    msg.textContent=T(`${rows.length} صف · ${width.length} عمود`,`${rows.length} rows · ${width.length} columns`);
  };
  [inp,sep,al,pad].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"ca-copy",()=>out.textContent);
  run();
};
})();
