/* piclabs tools - batch 23: the Privacy section.
   Eleven tools that all run on the device: encryption, metadata removal, redaction,
   password checks and file hiding. Nothing here uploads anything.
   Crypto comes from Web Crypto only (AES-GCM + PBKDF2). The PDF work reuses the same
   pdf-lib build the PDF tools already load (@cantoo/pdf-lib, MIT, which can encrypt). */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const T=(en,ar)=>(window.PLT?window.PLT(en,ar):en);
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ui=(el,h)=>{el.className="stage live";el.innerHTML=h};
const kb=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":n<1073741824?(n/1048576).toFixed(1)+" MB":(n/1073741824).toFixed(2)+" GB";
const BOX=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
/* the "read this before you trust it" box: limits and warnings, never hidden in small print */
const LIMITS=h=>`<div style="padding:12px 14px;border:1px solid var(--line);border-left:4px solid var(--spot);border-radius:10px;background:var(--soft);font-size:.92rem;line-height:1.6">${h}</div>`;
const setMsg=(el,txt,warn)=>{const m=$(".msg",el);if(!m)return;m.className="msg"+(warn?" warn":"");m.textContent=txt||""};
const outs=el=>$(".outs",el);
const addDL=(el,bytes,name,type)=>{const b=new Blob([bytes],{type:type||"application/octet-stream"});const a=document.createElement("a");
 const box=(el&&el.classList&&el.classList.contains("outs"))?el:($(".outs",el)||el);
 a.href=URL.createObjectURL(b);a.download=name;a.textContent=T("Download ","تحميل ")+name+" ("+kb(b.size)+")";box.append(a);return a};
const clearOuts=el=>{const o=outs(el);if(o)o.innerHTML=""};
const concat=parts=>{const n=parts.reduce((a,p)=>a+p.length,0),o=new Uint8Array(n);let k=0;for(const p of parts){o.set(p,k);k+=p.length}return o};
const enc=new TextEncoder(),dec=new TextDecoder();
const hex=(u8,sep="-")=>[...u8].map(b=>b.toString(16).padStart(2,"0")).join(sep);
const readBytes=async f=>new Uint8Array(await f.arrayBuffer());
const pickFile=(accept,multiple)=>({accept:accept||"",multiple:!!multiple});

/* ---------- stream helpers: the browser does deflate, we never ship a zip library ---------- */
const inflateRaw=async u8=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
const deflateRaw=async u8=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
const inflateZlib=async u8=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream("deflate"))).arrayBuffer());
const deflateZlib=async u8=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());

/* ---------- crc32, for zip and png ---------- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[i]=c>>>0}return t})();
const crc32=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRCT[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};

/* ---------- zip read/write: docx, xlsx and pptx are zip files ---------- */
async function unzip(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
  let eocd=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-70000);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
  if(eocd<0)throw Error("notzip");
  const count=dv.getUint16(eocd+10,true);let p=dv.getUint32(eocd+16,true);
  const list=[];
  for(let i=0;i<count;i++){
    if(p+46>u8.length||dv.getUint32(p,true)!==0x02014b50)break;
    const method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),lho=dv.getUint32(p+42,true);
    const nlen=dv.getUint16(p+28,true),elen=dv.getUint16(p+30,true),clen=dv.getUint16(p+32,true);
    list.push({name:dec.decode(u8.subarray(p+46,p+46+nlen)),method,csize,lho});
    p+=46+nlen+elen+clen;
  }
  for(const e of list){
    const nl=dv.getUint16(e.lho+26,true),el=dv.getUint16(e.lho+28,true),s=e.lho+30+nl+el;
    const raw=u8.subarray(s,s+e.csize);
    e.raw=e.method===8?await inflateRaw(raw):raw.slice();
  }
  return list;
}
async function rezip(list){
  const chunks=[],cd=[];let off=0;
  for(const f of list){
    const nb=enc.encode(f.name);let data=f.raw,method=0;
    if(f.raw.length>120){const d=await deflateRaw(f.raw);if(d.length<f.raw.length){data=d;method=8}}
    const c=crc32(f.raw);
    const lh=new Uint8Array(30+nb.length),lv=new DataView(lh.buffer);
    lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);lv.setUint16(8,method,true);
    lv.setUint32(14,c,true);lv.setUint32(18,data.length,true);lv.setUint32(22,f.raw.length,true);
    lv.setUint16(26,nb.length,true);lh.set(nb,30);
    chunks.push(lh,data);
    const ch=new Uint8Array(46+nb.length),cv=new DataView(ch.buffer);
    cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);
    cv.setUint16(10,method,true);cv.setUint32(16,c,true);cv.setUint32(20,data.length,true);cv.setUint32(24,f.raw.length,true);
    cv.setUint16(28,nb.length,true);cv.setUint32(42,off,true);ch.set(nb,46);
    cd.push(ch);off+=lh.length+data.length;
  }
  const cdStart=off;let cdSize=0;for(const c of cd){chunks.push(c);cdSize+=c.length}
  const e=new Uint8Array(22),ev=new DataView(e.buffer);
  ev.setUint32(0,0x06054b50,true);ev.setUint16(8,list.length,true);ev.setUint16(10,list.length,true);
  ev.setUint32(12,cdSize,true);ev.setUint32(16,cdStart,true);
  chunks.push(e);
  return concat(chunks);
}

/* ---------- png: decode to pixels and write back, for the hiding tool ---------- */
async function pngDecode(u8){
  if(!(u8[0]===0x89&&u8[1]===0x50&&u8[2]===0x4e&&u8[3]===0x47))throw Error("notpng");
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength);
  let p=8,w=0,h=0,depth=0,ctype=0,inter=0;const idat=[];
  while(p+8<=u8.length){
    const len=dv.getUint32(p),type=String.fromCharCode(u8[p+4],u8[p+5],u8[p+6],u8[p+7]);
    const d=u8.subarray(p+8,p+8+len);
    if(type==="IHDR"){w=dv.getUint32(p+8);h=dv.getUint32(p+12);depth=d[8];ctype=d[9];inter=d[12]}
    else if(type==="IDAT")idat.push(d);
    else if(type==="IEND")break;
    p+=12+len;
  }
  if(depth!==8||inter)throw Error("pngdeep");
  const ch=ctype===6?4:ctype===2?3:ctype===0?1:ctype===4?2:0;
  if(!ch)throw Error("pngdeep");
  const raw=await inflateZlib(concat(idat)),stride=w*ch,out=new Uint8Array(stride*h);
  let q=0;
  for(let y=0;y<h;y++){
    const ft=raw[q++],row=raw.subarray(q,q+stride);q+=stride;
    const cur=out.subarray(y*stride,(y+1)*stride),prev=y?out.subarray((y-1)*stride,y*stride):null;
    for(let x=0;x<stride;x++){
      const a=x>=ch?cur[x-ch]:0,b=prev?prev[x]:0,c=(x>=ch&&prev)?prev[x-ch]:0;let v=row[x];
      if(ft===1)v+=a;else if(ft===2)v+=b;else if(ft===3)v+=(a+b)>>1;
      else if(ft===4){const pp=a+b-c,pa=Math.abs(pp-a),pb=Math.abs(pp-b),pc=Math.abs(pp-c);v+=(pa<=pb&&pa<=pc)?a:(pb<=pc?b:c)}
      cur[x]=v&255;
    }
  }
  return {width:w,height:h,channels:ch,data:out};
}
async function pngEncode(w,h,rgb){
  const stride=w*3,raw=new Uint8Array((stride+1)*h);
  for(let y=0;y<h;y++){raw[y*(stride+1)]=0;raw.set(rgb.subarray(y*stride,(y+1)*stride),y*(stride+1)+1)}
  const idat=await deflateZlib(raw);
  const chunk=(type,data)=>{
    const b=new Uint8Array(12+data.length),dv=new DataView(b.buffer);
    dv.setUint32(0,data.length);for(let i=0;i<4;i++)b[4+i]=type.charCodeAt(i);
    b.set(data,8);dv.setUint32(8+data.length,crc32(b.subarray(4,8+data.length)));
    return b;
  };
  const ihdr=new Uint8Array(13),iv=new DataView(ihdr.buffer);
  iv.setUint32(0,w);iv.setUint32(4,h);ihdr[8]=8;ihdr[9]=2;
  return concat([new Uint8Array([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),chunk("IHDR",ihdr),chunk("IDAT",idat),chunk("IEND",new Uint8Array(0))]);
}

/* ---------- exif: read the fields, then drop the whole block ---------- */
function tiffRead(u8,le,off,type,count){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),sizes={1:1,2:1,3:2,4:4,5:8,7:1,9:4,10:8},sz=sizes[type]||1;
  if(count*sz>4)off=type===3?dv.getUint16(off,le):dv.getUint32(off,le);
  if(type===2){let s="";for(let k=0;k<count;k++){const c=u8[off+k];if(!c)break;s+=String.fromCharCode(c)}return [s]}
  const out=[];
  for(let i=0;i<Math.min(count,20);i++){
    const p=off+i*sz;
    if(false){}
    else if(type===3)out.push(dv.getUint16(p,le));
    else if(type===4)out.push(dv.getUint32(p,le));
    else if(type===5)out.push(count===1?dv.getUint32(p,le)/dv.getUint32(p+4,le):dv.getUint32(p,le)/dv.getUint32(p+4,le));
    else if(type===9)out.push(dv.getInt32(p,le));
    else out.push(dv.getUint8(p));
  }
  return out;
}
function exifFields(seg){
  const out=[];
  try{
    if(dec.decode(seg.subarray(0,4))!=="Exif")return out;
    const t=seg.subarray(6),dv=new DataView(t.buffer,t.byteOffset,t.byteLength);
    const le=t[0]===0x49;
    const ifd0=dv.getUint32(4,le),names={0x010F:"Make",0x0110:"Model",0x0131:"Software",0x0132:"Modified",0x0112:"Orientation",0x013B:"Artist",0x8298:"Copyright",0x010E:"Description"};
    const sub={0x9003:"Taken",0x829A:"Exposure",0x8827:"ISO",0x920A:"Focal length",0x829D:"Aperture",0xA434:"Lens"};
    const gps={0x0001:"Latitude ref",0x0002:"Latitude",0x0003:"Longitude ref",0x0004:"Longitude",0x0007:"Time (UTC)"};
    const walk=(off,map,label)=>{
      const n=dv.getUint16(off,le);
      for(let i=0;i<n;i++){
        const e=off+2+i*12,tag=dv.getUint16(e,le),type=dv.getUint16(e+2,le),count=dv.getUint32(e+4,le),vo=e+8;
        const name=map[tag];
        if(!name)continue;
        const v=tiffRead(t,le,vo,type,count);
        if(name==="Latitude"||name==="Longitude"){
          const dms=Array.isArray(v)?v:v;
          const num=dms.length>=3?(+dms[0]||0)+(+dms[1]||0)/60+(+dms[2]||0)/3600:dms[0];
          out.push([name,Number(num).toFixed(5)]);
        }else if(name==="Exposure")out.push([name,"1/"+Math.round(1/(v[0]||1))+" s"]);
        else out.push([name,String(v[0]).slice(0,60)]);
      }
    };
    walk(ifd0,names,"ifd0");
    const n0=dv.getUint16(ifd0,le);
    let exifOff=0,gpsOff=0;
    for(let i=0;i<n0;i++){
      const e=ifd0+2+i*12,tag=dv.getUint16(e,le),v=dv.getUint32(e+8,le);
      if(tag===0x8769)exifOff=v;if(tag===0x8825)gpsOff=v;
    }
    if(exifOff)walk(exifOff,sub,"exif");
    if(gpsOff)walk(gpsOff,gps,"gps");
    const lat=out.find(x=>x[0]==="Latitude"),latr=out.find(x=>x[0]==="Latitude ref");
    const lon=out.find(x=>x[0]==="Longitude"),lonr=out.find(x=>x[0]==="Longitude ref");
    if(lat&&lon&&latr&&lonr){
      const la=(+lat[1])*(latr[1].toUpperCase().startsWith("S")?-1:1),lo=(+lon[1])*(lonr[1].toUpperCase().startsWith("W")?-1:1);
      out.push(["GPS",la.toFixed(5)+", "+lo.toFixed(5)]);
    }
  }catch(e){}
  return out;
}

/* ---------- the encrypted container: Web Crypto AES-GCM, PBKDF2 key ---------- */
const MAGIC=[0x50,0x4c,0x42,0x31],ITERS=310000;
const deriveKey=async(pw,salt,iters)=>{
  const base=await crypto.subtle.importKey("raw",enc.encode(pw.normalize("NFKC")),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:iters,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
};
async function seal(pw,header,payload){
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await deriveKey(pw,salt,ITERS);
  const hb=enc.encode(JSON.stringify(header)),plain=new Uint8Array(hb.length+1+payload.length);
  plain.set(hb,0);plain[hb.length]=0;plain.set(payload,hb.length+1);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},key,plain));
  const out=new Uint8Array(4+1+4+16+12+ct.length);
  out.set(MAGIC,0);out[4]=1;new DataView(out.buffer).setUint32(5,ITERS,false);
  out.set(salt,9);out.set(iv,25);out.set(ct,37);
  return out;
}
async function unseal(pw,bytes){
  if(bytes.length<60||bytes[0]!==0x50||bytes[1]!==0x4c||bytes[2]!==0x42||bytes[3]!==0x31)throw Error("notours");
  const iters=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(5,false);
  const salt=bytes.subarray(9,25),iv=bytes.subarray(25,37),ct=bytes.subarray(37);
  const key=await deriveKey(pw,salt,iters||ITERS);
  let plain;
  try{plain=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv},key,ct))}
  catch(e){throw Error("badpw")}
  let z=plain.indexOf(0);
  if(z<0)throw Error("badpw");
  const header=JSON.parse(dec.decode(plain.subarray(0,z)));
  return {header,payload:plain.subarray(z+1)};
}
/* a short, honest strength gate: the tools ask for a password that is actually worth the wait */
function pwProblem(pw){
  if(!pw)return T("Type a password first.","اكتب كلمة السر الأول.");
  if(pw.length<8)return T("Use at least 8 characters. 12 or more is much safer.","استخدم 8 حروف على الأقل، و12 أو أكتر أأمن بكتير.");
  return "";
}

/* ---------- text blocks reused by several tools ---------- */
const FORGOT=()=>LIMITS(`<b>${E(T("There is no way to recover a forgotten password.","مفيش طريقة تستعيد كلمة السر لو نسيتها."))}</b> ${E(T("The file is encrypted on your device with a key that only that password produces. Nobody here can open it, and no reset exists. Keep the password somewhere safe before you close the page.","الملف بيتشفّر على جهازك بمفتاح مش بيتولد غير من كلمة السر دي. مفيش حد هنا يقدر يفتحه، ومفيش استعادة. احفظ كلمة السر في مكان آمن قبل ما تقفل الصفحة."))}`);
const LOCAL=()=>`<p style="margin:0;color:var(--mute);font-size:.9rem">${E(T("Everything runs on this device. Nothing is uploaded and nothing is sent anywhere.","كل حاجة بتتنفذ على جهازك. مفيش رفع ومفيش إرسال لأي مكان."))}</p>`;

/* ============================================================
   1. Encrypt a file with a password, and open it back
   ============================================================ */
const ERRTXT=e=>{
  const m={notours:T("That file was not made by this tool.","الملف ده مش من الأداة دي."),
    badpw:T("Wrong password, or the file is damaged.","كلمة السر غلط، أو الملف تالف."),
    notzip:T("That does not look like a Word, Excel or PowerPoint file.","ده مش ملف وورد أو إكسل أو بوربوينت."),
    notpng:T("That is not a PNG image. Save the picture as PNG and try again.","دي مش صورة PNG. احفظ الصورة PNG وجرب تاني."),
    pngdeep:T("This PNG is a 16-bit, palette or interlaced one, which this tool does not read. Open it in any editor, save it as a normal 8-bit PNG, and try again.","ملف PNG ده 16-bit أو palette أو interlaced، والأداة مش بتقراه. افتحه في أي برنامج صور واحفظه PNG عادي 8-bit وجرب تاني."),
    nopdfengine:T("The PDF engine could not be loaded. Check your connection and try again.","محرّك PDF م اتحمّلش. اتأكد من النت وجرب تاني."),
    lockedpdf:T("This PDF is already locked with a password. Open it with its password in the Change PDF Password tool first, then lock it again here.","ملف PDF ده متقفل بكلمة سر بالفعل. افتحه بكلمة السر في أداة تغيير كلمة سر PDF الأول، وبعدين اقفله هنا تاني."),
    bigfile:T("This file is too large for the browser's memory. Try a smaller one.","الملف كبير على ذاكرة المتصفح. جرب ملف أصغر.")};
  return m[e&&e.message]||(e&&e.message)||T("Something went wrong.","حصلت مشكلة.");
};
const say=(m,txt,warn)=>{if(!m)return;m.className="msg"+(warn?" warn":"");m.textContent=txt||""};

I["file-encrypt"]=el=>{
  ui(el,`
  ${BOX(`
    <h3 style="margin:0;font-size:1.05rem">${E(T("Encrypt a file","تشفير ملف"))}</h3>
    <label>${E(T("File","الملف"))}<input type="file" id="f1"></label>
    <div class="grid">
      <label>${E(T("Password","كلمة السر"))}<input type="password" id="p1" autocomplete="new-password"></label>
      <label>${E(T("Password again","كلمة السر تاني"))}<input type="password" id="p2" autocomplete="new-password"></label>
    </div>
    <button id="go1">${E(T("Encrypt","شفّر"))}</button>
    <p class="msg" id="m1"></p><div class="outs" id="o1"></div>`)}
  ${FORGOT()}
  ${BOX(`
    <h3 style="margin:0;font-size:1.05rem">${E(T("Open an encrypted file","فتح ملف مشفّر"))}</h3>
    <div class="grid">
      <label>${E(T("Encrypted file (.plenc)","الملف المشفّر (.plenc)"))}<input type="file" id="f2" accept=".plenc,.plb,application/octet-stream"></label>
      <label>${E(T("Password","كلمة السر"))}<input type="password" id="p3" autocomplete="current-password"></label>
    </div>
    <button id="go2">${E(T("Decrypt","فك التشفير"))}</button>
    <p class="msg" id="m2"></p><div class="outs" id="o2"></div>`)}
  ${LIMITS(`<b>${E(T("What this does","الأداة بتعمل إيه"))}</b><br>${E(T("AES-256-GCM, with the key derived from your password by PBKDF2-SHA256 (310,000 rounds) and a fresh random salt every time. Only the browser's own Web Crypto does the work.","AES-256-GCM، والمفتاح بيتولد من كلمة السر بـPBKDF2-SHA256 (310 ألف دورة) مع salt عشوائي جديد كل مرة. المتصفح نفسه هو اللي بيشفّر، مفيش كود تشفير مكتوب هنا."))}<br>${E(T("The original file name is inside the encrypted part, so the .plenc file does not show it. The file size is visible.","اسم الملف الأصلي جوه الجزء المشفّر، فملف .plenc مش بيبينه. حجم الملف باين."))}<br>${E(T("Limits: the .plenc opens with this tool (the format is simple and documented below), it is not a ZIP and other programs cannot read it. Very large files can run out of browser memory.","الحدود: ملف .plenc بيتفتح بالأداة دي (الصيغة بسيطة ومكتوبة تحت)، وهو مش ZIP وبرامج تانية مش هتقراه. الملفات الضخمة ممكن توقف من ذاكرة المتصفح."))}`)}
  ${LOCAL()}`);
  const m1=$("#m1",el),m2=$("#m2",el);
  $("#go1",el).onclick=async()=>{
    const f=$("#f1",el).files[0],pw=$("#p1",el).value,pw2=$("#p2",el).value;
    if(!f)return say(m1,T("Choose a file first.","اختار ملف الأول."),true);
    const bad=pwProblem(pw);if(bad)return say(m1,bad,true);
    if(pw!==pw2)return say(m1,T("The two passwords are not the same.","كلمتين السر مش زي بعض."),true);
    say(m1,T("Encrypting…","جاري التشفير…"));
    try{
      const bytes=await readBytes(f);
      const out=await seal(pw,{v:1,k:"file",name:f.name,type:f.type||"application/octet-stream",size:bytes.length,at:new Date().toISOString()},bytes);
      $("#o1",el).innerHTML="";addDL($("#o1",el).parentNode,out,f.name+".plenc","application/octet-stream");
      say(m1,T("Encrypted. Download the .plenc file; that password is the only way in.","اتشفّر. نزّل ملف .plenc، وكلمة السر دي هي الطريقة الوحيدة لفتحه."));
    }catch(e){say(m1,ERRTXT(e),true)}
  };
  $("#go2",el).onclick=async()=>{
    const f=$("#f2",el).files[0],pw=$("#p3",el).value;
    if(!f)return say(m2,T("Choose the .plenc file first.","اختار ملف .plenc الأول."),true);
    if(!pw)return say(m2,T("Type the password.","اكتب كلمة السر."),true);
    say(m2,T("Opening…","جاري الفتح…"));
    try{
      const {header,payload}=await unseal(pw,await readBytes(f));
      $("#o2",el).innerHTML="";
      const holder=$("#o2",el).parentNode;
      if(header.k==="archive"){
        const man=header.files||[];let off=0;
        man.forEach((f2,i)=>{
          const part=payload.subarray(off,off+f2.size);off+=f2.size;
          addDL(holder,part,f2.name,f2.type);
        });
        say(m2,T("Opened. "+man.length+" files inside.","اتفتح. جواه "+man.length+" ملفات."));
      }else{
        addDL(holder,payload,header.name||"file",header.type);
        say(m2,T("Opened: "+(header.name||"file")+".","اتفتح: "+(header.name||"ملف")+"."));
      }
    }catch(e){say(m2,ERRTXT(e),true)}
  };
};

/* ============================================================
   2. Remove photo metadata (EXIF, GPS, device, date)
   ============================================================ */
const SEGNAME={0xe1:"APP1 (EXIF / XMP)",0xe2:"APP2",0xe3:"APP3",0xe4:"APP4",0xe5:"APP5",0xe6:"APP6",0xe7:"APP7",0xe8:"APP8",0xe9:"APP9",0xea:"APP10",0xeb:"APP11",0xec:"APP12",0xed:"APP13 (IPTC)",0xee:"APP14",0xef:"APP15",0xfe:"Comment"};
function stripJpeg(b){
  const parts=[new Uint8Array([0xff,0xd8])],removed=[];let exif=[];
  let i=2;
  while(i+1<b.length){
    if(b[i]!==0xff){parts.push(b.subarray(i));break}
    const m=b[i+1];
    if(m===0xd9||m===0xda){parts.push(b.subarray(i));break}
    if(m===0x01||(m>=0xd0&&m<=0xd8)){parts.push(b.subarray(i,i+2));i+=2;continue}
    if(i+3>=b.length){parts.push(b.subarray(i));break}
    const len=(b[i+2]<<8)|b[i+3];
    if(len<2){parts.push(b.subarray(i));break}
    const seg=b.subarray(i,i+2+len);
    const drop=m===0xe1||m===0xed||m===0xec||m===0xfe||(m>=0xe3&&m<=0xef&&m!==0xee);
    if(drop){
      removed.push({name:SEGNAME[m]||("APP"+(m-0xe0)),size:seg.length});
      if(m===0xe1){const f=exifFields(b.subarray(i+4,i+2+len));if(f.length)exif=f}
    }else parts.push(seg);
    i+=2+len;
  }
  return {out:concat(parts),removed,exif};
}
function stripPng(b){
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),parts=[b.subarray(0,8)],removed=[],texts=[];
  let p=8;
  while(p+8<=b.length){
    const len=dv.getUint32(p),type=String.fromCharCode(b[p+4],b[p+5],b[p+6],b[p+7]);
    const whole=b.subarray(p,p+12+len);
    if(["tEXt","zTXt","iTXt","eXIf","tIME"].includes(type)){
      removed.push({name:type,size:whole.length});
      if(type==="tEXt"){const d=b.subarray(p+8,p+8+len),z=d.indexOf(0);texts.push(dec.decode(d.subarray(0,z))+" = "+dec.decode(d.subarray(z+1)).slice(0,50))}
    }else parts.push(whole);
    p+=12+len;
    if(type==="IEND")break;
  }
  return {out:concat(parts),removed,texts};
}
function stripWebp(b){
  const dv=new DataView(b.buffer,b.byteOffset,b.byteLength),parts=[],removed=[];
  let p=12;
  while(p+8<=b.length){
    const type=String.fromCharCode(b[p],b[p+1],b[p+2],b[p+3]),len=dv.getUint32(p+4,true);
    const total=8+len+(len&1);
    const whole=b.subarray(p,p+total);
    if(type==="EXIF"||type==="XMP "){removed.push({name:type.trim(),size:total})}else parts.push(whole);
    p+=total;
  }
  const body=concat(parts),hdr=new Uint8Array(12);
  hdr.set(b.subarray(0,4),0);new DataView(hdr.buffer).setUint32(4,body.length+4,true);hdr.set(b.subarray(8,12),8);
  return {out:concat([hdr,body]),removed,texts:[]};
}
const sniff=b=>{
  if(b[0]===0xff&&b[1]===0xd8)return "jpeg";
  if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47)return "png";
  if(b[0]===0x52&&b[1]===0x49&&b[2]===0x46&&b[3]===0x46&&b[8]===0x57&&b[9]===0x45&&b[10]===0x42&&b[11]===0x50)return "webp";
  return "";
};
I["image-metadata-strip"]=el=>{
  ui(el,`
  ${BOX(`<label>${E(T("Photos","الصور"))}<input type="file" id="f" accept="image/jpeg,image/png,image/webp" multiple></label>
   <button id="go">${E(T("Show what is inside, then remove it","اعرض اللي جوه الصورة وبعدين امسحه"))}</button>
   <p class="msg" id="m"></p>`)}
  <div id="res" style="display:grid;gap:12px"></div>
  <div class="outs" id="o"></div>
  ${LIMITS(`<b>${E(T("How it removes metadata","إزاي بتشيل البيانات"))}</b><br>${E(T("It cuts the metadata blocks out of the file itself: JPEG keeps its exact pixels (nothing is re-compressed), PNG and WebP lose their text and EXIF chunks. The picture is not re-encoded, so quality does not change.","بتقطع بلوكات البيانات من الملف نفسه: JPEG بيفضل بنفس البكسلات بالظبط (مفيش إعادة ضغط)، وPNG وWebP بيخسروا بلوكات النص وEXIF. الصورة مش بتتعاد معالجتها، فالجودة مش بتتغير."))}<br>${E(T("Colour profiles (ICC) are kept on purpose: removing them would change how the colours look.","ملفات الألوان (ICC) بتفضل بقصد: شيلها هيغيّر شكل الألوان."))}<br>${E(T("Supported: JPEG, PNG, WebP. HEIC/HEIF from an iPhone is not supported, because the browser cannot read those files; convert one to JPEG first.","المدعوم: JPEG وPNG وWebP. صيغة HEIC/HEIF من الآيفون مش مدعومة لأن المتصفح مش بيقراها؛ حوّلها JPEG الأول."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el),res=$("#res",el);
  $("#go",el).onclick=async()=>{
    const files=[...$("#f",el).files];
    res.innerHTML="";$("#o",el).innerHTML="";
    if(!files.length)return say(m,T("Choose at least one photo.","اختار صورة واحدة على الأقل."),true);
    say(m,T("Reading…","جاري القراءة…"));
    let totalBefore=0,totalAfter=0;
    for(const f of files){
      const b=await readBytes(f),kind=sniff(b);
      const card=document.createElement("div");
      card.style.cssText="padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel)";
      if(!kind){
        card.innerHTML=`<b>${E(f.name)}</b><p style="margin:6px 0 0;color:var(--mute)">${E(T("Not a JPEG, PNG or WebP file, so it was skipped.","مش JPEG ولا PNG ولا WebP، فاتخطّى."))}</p>`;
        res.append(card);continue;
      }
      const r=kind==="jpeg"?stripJpeg(b):kind==="png"?stripPng(b):stripWebp(b);
      totalBefore+=b.length;totalAfter+=r.out.length;
      const found=[...(r.exif||[]).map(([k,v])=>k+": "+v),...(r.texts||[])];
      const gps=(r.exif||[]).find(x=>x[0]==="GPS");
      card.innerHTML=`<b>${E(f.name)}</b>
        <p style="margin:6px 0;color:var(--mute);font-size:.9rem">${E(kind.toUpperCase())} · ${kb(b.length)} → ${kb(r.out.length)}</p>
        ${gps?`<p style="margin:6px 0;color:var(--spot);font-weight:600">${E(T("Location in the file: ","مكان موجود في الملف: "))}${E(gps[1])}</p>`:""}
        ${found.length?`<ul style="margin:6px 0 10px;padding-inline-start:20px;font-size:.9rem">${found.slice(0,14).map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p style="margin:6px 0;color:var(--mute)">${E(T("No readable metadata fields were found.","مفيش حقول بيانات مقروءة."))}</p>`}
        ${r.removed.length?`<p style="margin:6px 0;font-size:.9rem">${E(T("Removed blocks: ","البلوكات اللي اتشالت: "))}${E(r.removed.map(x=>x.name+" ("+kb(x.size)+")").join(", "))}</p>`:`<p style="margin:6px 0;font-size:.9rem;color:var(--mute)">${E(T("Nothing to remove in this file.","مفيش حاجة تتشال في الملف ده."))}</p>`}`;
      res.append(card);
      if(r.removed.length){
        const ext=kind==="jpeg"?"jpg":kind;
        addDL(el,r.out,f.name.replace(/\.[^.]+$/,"")+"-clean."+ext,f.type||"image/"+kind);
      }
    }
    say(m,T("Done. Files went from "+kb(totalBefore)+" to "+kb(totalAfter)+".","خلصنا. الملفات بقت من "+kb(totalBefore)+" لـ"+kb(totalAfter)+"."));
  };
};

/* ============================================================
   3. Lock a PDF with a password (real PDF encryption)
   ============================================================ */
const PDFLIB_URL="https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js";
const loadPDFLib=()=>window.PDFLib?Promise.resolve(window.PDFLib):new Promise((ok,no)=>{
  const s=document.createElement("script");s.src=PDFLIB_URL;
  s.onload=()=>ok(window.PDFLib);s.onerror=()=>no(Error("nopdfengine"));document.head.append(s);
});
I["pdf-password-lock"]=el=>{
  ui(el,`
  ${BOX(`
    <label>${E(T("PDF file","ملف PDF"))}<input type="file" id="f" accept="application/pdf,.pdf"></label>
    <div class="grid">
      <label>${E(T("Password to open it","كلمة السر لفتحه"))}<input type="password" id="up" autocomplete="new-password"></label>
      <label>${E(T("Owner password (to change the permissions)","كلمة سر المالك (لتغيير الصلاحيات)"))}<input type="password" id="op" autocomplete="new-password" placeholder="${E(T("leave empty to use the same one","سيبها فاضية تستخدم نفس الكلمة"))}"></label>
    </div>
    <div class="grid">
      <label>${E(T("Printing","الطباعة"))}<select id="pr"><option value="highResolution">${E(T("allowed","مسموحة"))}</option><option value="none">${E(T("not allowed","ممنوعة"))}</option></select></label>
      <label>${E(T("Copying text","نسخ النص"))}<select id="cp"><option value="no">${E(T("not allowed","ممنوع"))}</option><option value="yes">${E(T("allowed","مسموح"))}</option></select></label>
      <label>${E(T("Editing","التعديل"))}<select id="ed"><option value="no">${E(T("not allowed","ممنوع"))}</option><option value="yes">${E(T("allowed","مسموح"))}</option></select></label>
    </div>
    <button id="go">${E(T("Lock the PDF","اقفل PDF"))}</button>
    <p class="msg" id="m"></p><div class="outs" id="o"></div>`)}
  ${FORGOT()}
  ${LIMITS(`<b>${E(T("What this does","الأداة بتعمل إيه"))}</b><br>${E(T("Writes real PDF encryption (AES-256) into the file, so Acrobat, Chrome, Preview and phones ask for the password. The PDF engine is the same MIT-licensed build the PDF tools on this site already use.","بيكتب تشفير PDF حقيقي (AES-256) جوه الملف، فأكروبات وكروم وPreview والموبايل هيطلبو كلمة السر. محرّك PDF هو نفسه اللي أدوات PDF على الموقع بتستخدمه (رخصة MIT)."))}<br>${E(T("Permissions are a request, not a lock: a viewer that ignores them can still print or copy. The password itself is the real protection.","الصلاحيات طلب مش قفل: أي برنامج بيتجاهلها يقدر يطبع أو ينسخ. الحماية الحقيقية هي كلمة السر نفسها."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0],up=$("#up",el).value,op=$("#op",el).value||$("#up",el).value;
    if(!f)return say(m,T("Choose a PDF first.","اختار ملف PDF الأول."),true);
    const bad=pwProblem(up);if(bad)return say(m,bad,true);
    say(m,T("Locking…","جاري القفل…"));
    try{
      const LB=await loadPDFLib();
      let doc;
      try{doc=await LB.PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false})}
      catch(e){throw Error("lockedpdf")}
      const perms={printing:$("#pr",el).value==="none"?undefined:"highResolution",copying:$("#cp",el).value==="yes",modifying:$("#ed",el).value==="yes",annotating:$("#ed",el).value==="yes",fillingForms:true,contentAccessibility:true,documentAssembly:false};
      doc.encrypt({userPassword:up,ownerPassword:op,permissions:perms});
      const out=await doc.save();
      $("#o",el).innerHTML="";addDL(el,out,f.name.replace(/\.pdf$/i,"")+"-locked.pdf","application/pdf");
      say(m,T("Locked with AES-256. It will ask for the password every time it is opened.","اتقفل بـAES-256. هيسأل على كلمة السر كل مرة يتفتح فيها."));
    }catch(e){say(m,ERRTXT(e),true)}
  };
};

/* ============================================================
   4. Scrub metadata from Word, Excel, PowerPoint and PDF
   ============================================================ */
function scrubXml(xml,tags){
  const removed=[];let out=xml;
  for(const t of tags){
    out=out.replace(new RegExp("<"+t+"(\\s[^>]*)?>[\\s\\S]*?</"+t+">","g"),m=>{
      const inner=m.replace(/^<[^>]*>/,"").replace(/<\/[^>]*>$/,"");
      if(inner.trim())removed.push(t.replace(/^[a-z]+:/,"")+": "+inner.trim().slice(0,60));
      return "";
    });
    out=out.replace(new RegExp("<"+t+"(\\s[^>]*)?/>","g"),"");
  }
  return {xml:out,removed};
}
const CORE_TAGS=["dc:creator","cp:lastModifiedBy","dc:title","dc:subject","dc:description","cp:keywords","cp:category","cp:contentStatus","cp:lastPrinted","cp:revision","dcterms:created","dcterms:modified","dc:language"];
const APP_TAGS=["Company","Manager","Application","AppVersion","Template","HyperlinkBase"];
async function scrubOffice(bytes){
  const list=await unzip(bytes),removed=[];
  for(const f of list){
    const n=f.name;
    if(n==="docProps/core.xml"){
      const r=scrubXml(dec.decode(f.raw),CORE_TAGS);f.raw=enc.encode(r.xml);removed.push(...r.removed);
    }else if(n==="docProps/app.xml"){
      const r=scrubXml(dec.decode(f.raw),APP_TAGS);f.raw=enc.encode(r.xml);removed.push(...r.removed);
    }else if(n==="docProps/custom.xml"){
      const txt=dec.decode(f.raw),open=(txt.match(/^<Properties[^>]*>/)||["<Properties></Properties>"])[0];
      if(txt.length>open.length+20)removed.push("custom properties");
      f.raw=enc.encode(open+"</Properties>");
    }else if(/^word\/comments[^/]*\.xml$/.test(n)||/^xl\/comments[^/]*\.xml$/.test(n)||/^xl\/threadedComments[^/]*\.xml$/.test(n)){
      let txt=dec.decode(f.raw),hits=0;
      txt=txt.replace(/(w:author|w:initials)="([^"]*)"/g,(mm,k,v)=>{if(v.trim())hits++;return k+'=""'});
      txt=txt.replace(/<author>([^<]*)<\/author>/g,(mm,v)=>{if(v.trim())hits++;return "<author></author>"});
      if(hits)removed.push("comment authors ("+hits+")");
      f.raw=enc.encode(txt);
    }
  }
  return {bytes:await rezip(list),removed};
}
async function scrubPdf(bytes){
  const LB=await loadPDFLib();
  let doc;
  try{doc=await LB.PDFDocument.load(bytes,{updateMetadata:false})}catch(e){throw Error("lockedpdf")}
  const found=[["Title",doc.getTitle()],["Author",doc.getAuthor()],["Subject",doc.getSubject()],["Creator",doc.getCreator()],["Producer",doc.getProducer()],["Keywords",(doc.getKeywords()||"")]].filter(x=>x[1]&&String(x[1]).trim());
  doc.setTitle("");doc.setAuthor("");doc.setSubject("");doc.setCreator("");doc.setProducer("");doc.setKeywords([]);
  try{const {PDFName}=LB;doc.catalog.delete(PDFName.of("Metadata"))}catch(e){}
  try{const info=doc.context.trailerInfo.Info;if(info)doc.context.delete(info)}catch(e){}
  return {bytes:await doc.save(),found};
}
I["doc-metadata-scrub"]=el=>{
  ui(el,`
  ${BOX(`<label>${E(T("Files","الملفات"))}<input type="file" id="f" accept=".docx,.xlsx,.pptx,.pdf" multiple></label>
   <button id="go">${E(T("Show the hidden details, then remove them","اعرض التفاصيل المخفية وبعدين امسحها"))}</button>
   <p class="msg" id="m"></p>`)}
  <div id="res" style="display:grid;gap:12px"></div>
  <div class="outs" id="o"></div>
  ${LIMITS(`<b>${E(T("What comes out","اللي بيتشال"))}</b><br>${E(T("Word, Excel and PowerPoint: the author, the last person who edited it, company, manager, title, subject, keywords, revision count, creation and edit dates, custom properties and the names on comments. The file is rebuilt, not re-saved, so the content does not change.","وورد وإكسل وبوربوينت: اسم الكاتب، آخر واحد عدّل الملف، الشركة، المدير، العنوان، الموضوع، الكلمات المفتاحية، عدد المراجعات، تاريخ الإنشاء والتعديل، الخصائص المخصصة، وأسماء أصحاب التعليقات. الملف بيتعاد بناؤه مش بيتحفظ من جديد، فالمحتوى مش بيتغير."))}<br>${E(T("PDF: the title, author, subject, creator, producer, keywords and the XMP metadata block.","PDF: العنوان والكاتب والموضوع والمنشئ والمنتج والكلمات المفتاحية وبلوك XMP."))}<br>${E(T("Limits: Word also keeps the names of people who tracked changes inside the document body, and the document properties that the page itself shows are not touched. The thumbnail preview inside an Office file is kept.","الحدود: وورد بيحتفظ كمان بأسماء اللي عملوا تتبّع تعديلات جوه نص المستند، وخصائص المستند اللي باينة في الصفحة نفسها مش بتتغير. الصورة المصغّرة جوه ملف أوفيس بتفضل."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el),res=$("#res",el);
  $("#go",el).onclick=async()=>{
    const files=[...$("#f",el).files];res.innerHTML="";$("#o",el).innerHTML="";
    if(!files.length)return say(m,T("Choose at least one file.","اختار ملف واحد على الأقل."),true);
    say(m,T("Reading…","جاري القراءة…"));
    for(const f of files){
      const card=document.createElement("div");
      card.style.cssText="padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel)";
      const name=f.name.toLowerCase();
      try{
        const bytes=await readBytes(f);
        let out,lines=[],suffix="-clean";
        if(/\.(docx|xlsx|pptx)$/.test(name)){
          const r=await scrubOffice(bytes);out=r.bytes;lines=r.removed;
        }else if(/\.pdf$/.test(name)){
          const r=await scrubPdf(bytes);out=r.bytes;lines=r.found.map(([k,v])=>k+": "+String(v).slice(0,60));
        }else{
          card.innerHTML=`<b>${E(f.name)}</b><p style="margin:6px 0 0;color:var(--mute)">${E(T("Only .docx, .xlsx, .pptx and .pdf are handled here.","الأداة بتتعامل مع .docx و.xlsx و.pptx و.pdf بس."))}</p>`;
          res.append(card);continue;
        }
        card.innerHTML=`<b>${E(f.name)}</b><p style="margin:6px 0;color:var(--mute);font-size:.9rem">${kb(bytes.length)} → ${kb(out.length)}</p>
          ${lines.length?`<p style="margin:6px 0;font-size:.9rem">${E(T("Found and removed: ","اتلقى واتشال: "))}</p><ul style="margin:4px 0 0;padding-inline-start:20px;font-size:.9rem">${lines.slice(0,12).map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:`<p style="margin:6px 0;color:var(--mute);font-size:.9rem">${E(T("Nothing personal was stored in this file.","مفيش بيانات شخصية متخزنة في الملف ده."))}</p>`}`;
        res.append(card);
        const ext=name.split(".").pop();
        addDL(el,out,f.name.replace(/\.[^.]+$/,"")+suffix+"."+ext,f.type||"application/octet-stream");
      }catch(e){
        card.innerHTML=`<b>${E(f.name)}</b><p style="margin:6px 0 0;color:var(--spot)">${E(ERRTXT(e))}</p>`;
        res.append(card);
      }
    }
    say(m,T("Done.","خلصنا."));
  };
};

/* ============================================================
   5. Redact parts of an image: draw a box, blur or cover it
   ============================================================ */
I["image-redact-box"]=el=>{
  ui(el,`
  ${BOX(`
    <label>${E(T("Image","الصورة"))}<input type="file" id="f" accept="image/*"></label>
    <div class="grid">
      <label>${E(T("What to do with the box","تعمل إيه في المربع"))}<select id="mode">
        <option value="black">${E(T("solid black","أسود صريح"))}</option>
        <option value="blur">${E(T("blur","تمويه"))}</option>
        <option value="pixel">${E(T("pixelate","مربعات كبيرة"))}</option>
      </select></label>
      <label>${E(T("Strength","القوة"))}<select id="str"><option value="1">${E(T("normal","عادي"))}</option><option value="2">${E(T("strong","قوي"))}</option><option value="3">${E(T("very strong","قوي جدًا"))}</option></select></label>
      <label>${E(T("Save as","احفظ كـ"))}<select id="fmt"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option></select></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button id="undo" type="button">${E(T("Undo last box","امسح آخر مربع"))}</button>
      <button id="clear" type="button">${E(T("Clear all boxes","امسح كل المربعات"))}</button>
      <button id="apply">${E(T("Apply and download","نفّذ ونزّل"))}</button>
    </div>
    <p class="msg" id="m"></p><div class="outs" id="o"></div>`)}
  <div id="wrap" style="display:none;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--soft)">
    <p style="margin:0 0 8px;color:var(--mute);font-size:.9rem" id="hint"></p>
    <canvas id="cv" style="max-width:100%;height:auto;touch-action:none;cursor:crosshair;border-radius:8px"></canvas>
  </div>
  ${LIMITS(`<b>${E(T("Read this before you share the result","اقرا ده قبل ما تشارك الناتج"))}</b><br>${E(T("The download is a brand new picture: the pixels under the boxes are replaced, not hidden by a layer on top. Nothing underneath can be recovered from the file.","الملف اللي بيتنزّل صورة جديدة: البكسلات اللي تحت المربعات بتتبدل، مش متغطية بطبقة فوق. مفيش حاجة تحتها ممكن ترجع من الملف."))}<br>${E(T("A solid black box is the only option that is always safe. Blur and pixelate leave a trace of what was there, and heavy pixelation has been reversed in published research when the blocks were small. Use black for a face you must not show, a number, or an address.","المربع الأسود هو الاختيار الآمن دايمًا. التمويه والمربعات بيسيبوا أثر للي كان موجود، وفيه أبحاث نشرت استرجاع مربعات كبيرة لما تكون صغيرة. استخدم الأسود لوش مش عايزه يبان، أو رقم، أو عنوان."))}<br>${E(T("If the picture is a photo of a screen or paper, the original still exists elsewhere. Redacting a copy does not delete the original.","لو الصورة تصوير لشاشة أو ورق، الأصل لسه موجود في مكان تاني. حجب نسخة مش بيمسح الأصل."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el),cv=$("#cv",el),wrap=$("#wrap",el),hint=$("#hint",el);
  let bm=null,rects=[],drag=null,scale=1,dispW=0,dispH=0;
  const draw=()=>{
    const x=cv.getContext("2d");
    cv.width=dispW;cv.height=dispH;
    x.clearRect(0,0,dispW,dispH);
    x.drawImage(bm,0,0,dispW,dispH);
    const all=drag?rects.concat([drag]):rects;
    for(const r of all){
      const rx=r.x*scale,ry=r.y*scale,rw=r.w*scale,rh=r.h*scale;
      x.save();
      x.fillStyle=r.mode==="black"?"rgba(0,0,0,.72)":"rgba(43,78,255,.28)";
      x.fillRect(rx,ry,rw,rh);
      x.strokeStyle=r.mode==="black"?"#000":"#2b4eff";x.lineWidth=2;x.setLineDash([6,4]);
      x.strokeRect(rx,ry,rw,rh);x.restore();
    }
  };
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
  cv.addEventListener("pointerdown",e=>{if(!bm)return;cv.setPointerCapture(e.pointerId);const p=pos(e);drag={x:p.x,y:p.y,w:0,h:0,mode:$("#mode",el).value};});
  cv.addEventListener("pointermove",e=>{if(!drag)return;const p=pos(e);drag.w=p.x-drag.x;drag.h=p.y-drag.y;draw()});
  cv.addEventListener("pointerup",()=>{
    if(!drag)return;
    let {x,y,w,h}=drag;
    if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}
    if(w>6&&h>6)rects.push({x:x/scale,y:y/scale,w:w/scale,h:h/scale,mode:drag.mode});
    drag=null;draw();
  });
  $("#f",el).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    bm=await createImageBitmap(f);
    rects=[];drag=null;
    const maxW=Math.min(880,el.clientWidth-24);
    scale=Math.min(1,maxW/bm.width,520/bm.height);
    dispW=Math.round(bm.width*scale);dispH=Math.round(bm.height*scale);
    wrap.style.display="block";
    hint.textContent=T("Drag a box over anything you want gone. Image is "+bm.width+"×"+bm.height+" px.","اسحب مربع على أي حاجة عايز تخفيها. الصورة "+bm.width+"×"+bm.height+" بكسل.");
    draw();
    say(m,"");
  };
  $("#undo",el).onclick=()=>{rects.pop();draw()};
  $("#clear",el).onclick=()=>{rects=[];draw()};
  $("#apply",el).onclick=async()=>{
    if(!bm)return say(m,T("Choose an image first.","اختار صورة الأول."),true);
    if(!rects.length)return say(m,T("Draw at least one box.","ارسم مربع واحد على الأقل."),true);
    const c=document.createElement("canvas");c.width=bm.width;c.height=bm.height;
    const x=c.getContext("2d");
    const mime=$("#fmt",el).value;
    if(mime==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}
    x.drawImage(bm,0,0);
    const s=+$("#str",el).value;
    for(const r of rects){
      const X=Math.round(r.x),Y=Math.round(r.y),W=Math.max(1,Math.round(r.w)),H=Math.max(1,Math.round(r.h));
      if(r.mode==="black"){x.fillStyle="#000";x.fillRect(X,Y,W,H);continue}
      if(r.mode==="blur"){
        const t=document.createElement("canvas");t.width=W;t.height=H;
        const tx=t.getContext("2d");
        tx.filter="blur("+(4+s*4)+"px)";
        tx.drawImage(c,X-12,Y-12,W+24,H+24,-12,-12,W+24,H+24);
        x.drawImage(t,X,Y);
      }else{
        const blocks=s===1?8:s===2?14:22;
        const bw=Math.max(1,Math.round(W/blocks)),bh=Math.max(1,Math.round(H/blocks));
        const t=document.createElement("canvas");t.width=bw;t.height=bh;
        t.getContext("2d").drawImage(c,X,Y,W,H,0,0,bw,bh);
        x.imageSmoothingEnabled=false;
        x.drawImage(t,0,0,bw,bh,X,Y,W,H);
        x.imageSmoothingEnabled=true;
      }
    }
    const blob=await new Promise(r=>c.toBlob(r,mime,0.92));
    $("#o",el).innerHTML="";
    addDL($("#o",el),new Uint8Array(await blob.arrayBuffer()),"redacted."+(mime==="image/png"?"png":"jpg"),mime);
    say(m,T("Done. The boxes are burned into the downloaded picture.","خلصنا. المربعات اتحرقت في الصورة اللي اتنزّلت."));
  };
};

/* ============================================================
   6. Password strength check
   ============================================================ */
const COMMON_PW=("123456 password 123456789 12345678 12345 qwerty abc123 111111 1234567 1234567890 123123 000000 iloveyou admin "+
 "welcome monkey login princess dragon sunshine princess football baseball master shadow superman qwerty123 passw0rd "+
 "1q2w3e4r qwertyuiop letmein trustno1 whatever zxcvbnm asdfgh jkl starwars 1234qwer qazwsx michael jordan "+
 "mohamed ahmed mahmoud mustafa hassan hussein ali omar khaled said salah ibrahim youssef karim tarek nader "+
 "cairo egypt masr allah arabic arabi mohamed123 ahmed123 egypt123 cairo123 ahmed2010 mohamed2010 "+
 "test test123 temp changeme secret mypassword p@ssw0rd password1 password123 qwerty1 abcdef abcd1234 "+
 "monkey123 dragon123 iloveyou1 admin123 root toor guest changeme123 default pass1234 pass2020 pass2024 "+
 "freedom hello123 flower jessica charlie donald batman access trustme superman123 sunshine123 princess123 "+
 "123abc 1qaz2wsx zaq12wsx 1q2w3e asdf1234 987654321 654321 121212 112233 131313 010203 555555 666666 777777 "+
 "888888 999999 abcd123 abc1234 a1b2c3 aa123456 abcdefg 1qwerty iloveyou2 lovely loveme babyangel sweetie "+
 "naruto pokemon minecraft fortnite dragonball mohamedali aliali sayed hassan123 hussein123 omar123 ali123").split(" ");
const COMMON_SET=new Set(COMMON_PW);
function pwAnalysis(pw){
  const out={score:0,bits:0,label:"",crackOff:"",crackOn:"",tips:[]};
  if(!pw){out.label=T("Type a password","اكتب كلمة سر");out.crackOff="—";out.crackOn="—";return out}
  const low=pw.toLowerCase();
  let set=0;
  if(/[a-z]/.test(pw))set+=26;
  if(/[A-Z]/.test(pw))set+=26;
  if(/[0-9]/.test(pw))set+=10;
  if(/[^A-Za-z0-9]/.test(pw))set+=33;
  if(/[\u0600-\u06FF]/.test(pw))set+=40;
  let bits=pw.length*Math.log2(set||1);
  let penalty=0;
  if(COMMON_SET.has(low)){bits=Math.min(bits,10);out.tips.push(T("This is one of the most-used passwords. Any cracker tries it first.","دي واحدة من أكتر كلمات السر استخدامًا. أي برنامج تخمين بيجربها الأول."))}
  for(const w of COMMON_PW){if(w.length>=4&&low.includes(w)&&low!==w){penalty+=Math.min(28,w.length*3);out.tips.push(T("It contains a common word: ","فيها كلمة شائعة: ")+w);break}}
  if(/^[0-9]+$/.test(pw)){penalty+=Math.max(0,bits-14);out.tips.push(T("Digits only. The set is tiny.","أرقام بس. الاحتمالات قليلة جدًا."))}
  if(/(.)\1{2,}/.test(pw)){penalty+=12;out.tips.push(T("The same character repeats.","فيه حرف متكرر أكتر من مرة."))}
  if(/(012|123|234|345|456|567|678|789|890|abc|bcd|cde|def|qwe|wer|ert|rty|asd|sdf|dfg|zxc|xcv)/.test(low)){penalty+=14;out.tips.push(T("It follows a keyboard or alphabet run.","ماشية على صف الكيبورد أو ترتيب الحروف."))}
  if(/(19|20)\d\d/.test(pw)){penalty+=10;out.tips.push(T("It has a year in it, which is one of the first things tried.","فيها سنة، ودي أول حاجة بتتجرّب."))}
  if(/^[A-Z][a-z]+[0-9]{1,4}!?$/.test(pw)){penalty+=10;out.tips.push(T("Word + a few digits + a symbol is a known pattern.","كلمة + شوية أرقام + رمز = نمط معروف."))}
  const uniq=new Set(pw).size;
  if(uniq<Math.max(4,pw.length/2))penalty+=8;
  bits=Math.max(4,bits-penalty);
  out.bits=Math.round(bits);
  const guesses=Math.pow(2,bits);
  const fmtT=s=>{
    if(s<1)return T("less than a second","أقل من ثانية");
    const u=[[31536000,T("years","سنة")],[2629800,T("months","شهر")],[86400,T("days","يوم")],[3600,T("hours","ساعة")],[60,T("minutes","دقيقة")],[1,T("seconds","ثانية")]];
    for(const [k,n] of u){if(s>=k){const v=s/k;return (v>=100?Math.round(v):Math.round(v*10)/10)+" "+n}}
    return s+" s";
  };
  out.crackOff=fmtT(guesses/2/1e10);
  out.crackOn=fmtT(guesses/2/100);
  const b=out.bits;
  out.score=b<28?0:b<40?1:b<56?2:b<80?3:4;
  out.label=[T("Very weak","ضعيفة جدًا"),T("Weak","ضعيفة"),T("Fair","مقبولة"),T("Strong","قوية"),T("Very strong","قوية جدًا")][out.score];
  if(pw.length<12)out.tips.push(T("Twelve characters or more beats clever punctuation.","12 حرف أو أكتر أهم من الرموز المعقّدة."));
  if(!out.tips.length)out.tips.push(T("Nothing obvious to fix. Keep it unique to this one account.","مفيش حاجة باينة تتصلح. بس خليها خاصة بالحساب ده وحده."));
  return out;
}
I["password-strength"]=el=>{
  ui(el,`
  ${BOX(`
    <label>${E(T("Password","كلمة السر"))}<input type="password" id="p" autocomplete="off" spellcheck="false" placeholder="${E(T("type or paste it here","اكتبها أو الصقها هنا"))}"></label>
    <label style="display:flex;align-items:center;gap:8px;font-weight:400"><input type="checkbox" id="show" style="width:auto"> ${E(T("Show it","اعرضها"))}</label>
    <div id="bar" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px"></div>
    <p id="lab" style="margin:0;font-weight:700"></p>
    <dl class="facts" id="facts" style="display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0"></dl>
    <ul id="tips" style="margin:0;padding-inline-start:20px;font-size:.92rem;color:var(--mute)"></ul>`)}
  ${LIMITS(`<b>${E(T("How the estimate works","التقدير بيتحسب إزاي"))}</b><br>${E(T("It counts the character sets you used, then takes points off for the things crackers try first: common passwords and names, words, keyboard runs, years, repeats. The two times shown assume a fast offline attack (ten thousand million guesses a second on a graphics card) and a slow online one (a hundred a second against a login page).","بيحسب مجموعات الحروف اللي استخدمتها، وبعدين بيخصم على الحاجات اللي برامج التخمين بتجربها الأول: كلمات السر المشهورة والأسماء والكلمات وصفوف الكيبورد والسنين والتكرار. الوقتين اللي بيظهروا على أساس هجوم سريع بدون إنترنت (10 مليار تخمين في الثانية على كارت شاشة) وهجوم بطيء على صفحة تسجيل دخول (100 في الثانية)."))}<br>${E(T("Limits: it is a rule-based estimate, not a full cracking simulation, and the common-password list here is short. A password that scores well can still be weak if it is reused, written on a note, or leaked by a site.","الحدود: التقدير مبني على قواعد مش محاكاة كاملة للتخمين، وقائمة كلمات السر الشائعة هنا قصيرة. كلمة سر نتيجتها حلوة ممكن تبقى ضعيفة لو اتكررت في مواقع، أو مكتوبة في ورقة، أو موقع سرّبها."))}<br>${E(T("This page makes no network request while you type. Nothing is stored and nothing is sent.","الصفحة دي مش بتبعت أي طلب شبكة وإنت بتكتب. مفيش تخزين ومفيش إرسال."))}`)}`);
  const p=$("#p",el),bar=$("#bar",el),lab=$("#lab",el),facts=$("#facts",el),tips=$("#tips",el);
  $("#show",el).onchange=e=>{p.type=e.target.checked?"text":"password"};
  const colors=["#b3261e","#c2410c","#a16207","#17795e","#0f766e"];
  const render=()=>{
    const a=pwAnalysis(p.value);
    bar.innerHTML=[0,1,2,3,4].map(i=>`<span style="height:10px;border-radius:99px;background:${i<=a.score?colors[a.score]:"var(--line)"}"></span>`).join("");
    lab.textContent=a.label;lab.style.color=p.value?colors[a.score]:"var(--mute)";
    facts.innerHTML=p.value?`
      <dt style="color:var(--mute)">${E(T("Length","الطول"))}</dt><dd style="margin:0">${p.value.length}</dd>
      <dt style="color:var(--mute)">${E(T("Estimated guesses","التخمينات المقدّرة"))}</dt><dd style="margin:0">${a.bits} bits</dd>
      <dt style="color:var(--mute)">${E(T("Offline attack","هجوم بدون إنترنت"))}</dt><dd style="margin:0">${E(a.crackOff)}</dd>
      <dt style="color:var(--mute)">${E(T("Online attack","هجوم على صفحة دخول"))}</dt><dd style="margin:0">${E(a.crackOn)}</dd>`:"";
    tips.innerHTML=p.value?a.tips.slice(0,4).map(t=>`<li>${E(t)}</li>`).join(""):"";
  };
  p.addEventListener("input",render);render();
};

/* ============================================================
   7. Several files into one encrypted archive
   ============================================================ */
I["encrypted-archive"]=el=>{
  ui(el,`
  ${BOX(`
    <h3 style="margin:0;font-size:1.05rem">${E(T("Make an encrypted archive","اعمل أرشيف مشفّر"))}</h3>
    <label>${E(T("Files (any number)","الملفات (أي عدد)"))}<input type="file" id="f" multiple></label>
    <div class="grid">
      <label>${E(T("Password","كلمة السر"))}<input type="password" id="p1" autocomplete="new-password"></label>
      <label>${E(T("Password again","كلمة السر تاني"))}<input type="password" id="p2" autocomplete="new-password"></label>
    </div>
    <button id="go1">${E(T("Encrypt the archive","شفّر الأرشيف"))}</button>
    <p class="msg" id="m1"></p><div class="outs" id="o1"></div>`)}
  ${FORGOT()}
  ${BOX(`
    <h3 style="margin:0;font-size:1.05rem">${E(T("Open an encrypted archive","افتح أرشيف مشفّر"))}</h3>
    <div class="grid">
      <label>${E(T("Archive (.plenc)","الأرشيف (.plenc)"))}<input type="file" id="f2" accept=".plenc,.plb"></label>
      <label>${E(T("Password","كلمة السر"))}<input type="password" id="p3" autocomplete="current-password"></label>
    </div>
    <button id="go2">${E(T("Open it","افتحه"))}</button>
    <p class="msg" id="m2"></p><div class="outs" id="o2"></div>`)}
  ${LIMITS(`${E(T("One AES-256-GCM file holds every file you picked, with the names and sizes inside the encrypted part. Nothing is compressed, so the archive is about the sum of the files. It opens with this tool only.","ملف واحد AES-256-GCM جواه كل الملفات اللي اخترتها، والأسماء والأحجام جوه الجزء المشفّر. مفيش ضغط، فالأرشيف تقريبًا مجموع أحجام الملفات. بيتفتح بالأداة دي بس."))}`)}
  ${LOCAL()}`);
  const m1=$("#m1",el),m2=$("#m2",el);
  $("#go1",el).onclick=async()=>{
    const files=[...$("#f",el).files],pw=$("#p1",el).value,pw2=$("#p2",el).value;
    if(!files.length)return say(m1,T("Choose at least one file.","اختار ملف واحد على الأقل."),true);
    const bad=pwProblem(pw);if(bad)return say(m1,bad,true);
    if(pw!==pw2)return say(m1,T("The two passwords are not the same.","كلمتين السر مش زي بعض."),true);
    say(m1,T("Encrypting…","جاري التشفير…"));
    try{
      const man=[],parts=[];
      for(const f of files){const b=await readBytes(f);man.push({name:f.name,type:f.type||"application/octet-stream",size:b.length});parts.push(b)}
      const payload=concat(parts);
      const out=await seal(pw,{v:1,k:"archive",files:man,count:man.length,at:new Date().toISOString()},payload);
      $("#o1",el).innerHTML="";
      addDL($("#o1",el),out,"archive-"+new Date().toISOString().slice(0,10)+".plenc","application/octet-stream");
      say(m1,T("Encrypted "+man.length+" files ("+kb(payload.length)+").","اتشفّر "+man.length+" ملف ("+kb(payload.length)+")."));
    }catch(e){say(m1,ERRTXT(e),true)}
  };
  $("#go2",el).onclick=async()=>{
    const f=$("#f2",el).files[0],pw=$("#p3",el).value;
    if(!f)return say(m2,T("Choose the archive first.","اختار الأرشيف الأول."),true);
    if(!pw)return say(m2,T("Type the password.","اكتب كلمة السر."),true);
    say(m2,T("Opening…","جاري الفتح…"));
    try{
      const {header,payload}=await unseal(pw,await readBytes(f));
      $("#o2",el).innerHTML="";
      if(header.k!=="archive"&&header.k!=="file")throw Error("notours");
      if(header.k==="file"){addDL($("#o2",el),payload,header.name||"file",header.type);return say(m2,T("This archive holds one file.","الأرشيف ده جواه ملف واحد."))}
      let off=0;
      for(const it of header.files){const part=payload.subarray(off,off+it.size);off+=it.size;addDL($("#o2",el),part,it.name,it.type)}
      say(m2,T("Opened "+header.files.length+" files.","اتفتح "+header.files.length+" ملف."));
    }catch(e){say(m2,ERRTXT(e),true)}
  };
};

/* ============================================================
   8. Hide a file inside an image
   ============================================================ */
const STEG_MAGIC=[0x50,0x4c,0x53,0x42,0x31];
I["image-steganography"]=el=>{
  ui(el,`
  ${BOX(`
    <h3 style="margin:0;font-size:1.05rem">${E(T("Hide a file inside a picture","اخفي ملف جوه صورة"))}</h3>
    <div class="grid">
      <label>${E(T("Cover picture (PNG or JPEG)","الصورة الغلاف (PNG أو JPEG)"))}<input type="file" id="c" accept="image/png,image/jpeg,image/webp"></label>
      <label>${E(T("File to hide (any type)","الملف اللي هيتخبى (أي نوع)"))}<input type="file" id="s"></label>
    </div>
    <label>${E(T("Password (the hidden file is encrypted)","كلمة السر (الملف المخفي بيتشفّر)"))}<input type="password" id="p1" autocomplete="new-password"></label>
    <button id="go1">${E(T("Hide it","اخفيه"))}</button>
    <p class="msg" id="m1"></p><div class="outs" id="o1"></div>`)}
  ${BOX(`
    <h3 style="margin:0;font-size:1.05rem">${E(T("Take a file back out","استخرج ملف"))}</h3>
    <div class="grid">
      <label>${E(T("The PNG you downloaded","الـPNG اللي نزّلته"))}<input type="file" id="x" accept="image/png"></label>
      <label>${E(T("Password","كلمة السر"))}<input type="password" id="p2" autocomplete="current-password"></label>
    </div>
    <button id="go2">${E(T("Extract","استخرج"))}</button>
    <p class="msg" id="m2"></p><div class="outs" id="o2"></div>`)}
  ${LIMITS(`<b>${E(T("How it hides, and what it cannot do","بيخبي إزاي، وإيه اللي مش هيقدر عليه"))}</b><br>${E(T("The file goes into the lowest bit of the red, green and blue values of the pixels, so the picture looks the same to the eye. One bit per colour value: a 2000×1500 picture holds about 1.1 MB.","الملف بيتحط في أقل بت في قيم الأحمر والأخضر والأزرق، فالصورة شكلها زي ما هو للعين. بت واحد لكل قيمة لون: صورة 2000×1500 بتشيل حوالي 1.1 ميجا."))}<br>${E(T("It must stay PNG. Sending it through WhatsApp, Instagram or any app that re-compresses the picture destroys the hidden file.","لازم تفضل PNG. أي إرسال في واتساب أو إنستجرام أو أي تطبيق بيعيد ضغط الصورة بيمسح الملف المخفي."))}<br>${E(T("Honest limit: hiding in the lowest bits is easy to detect with a statistical test, even when the content cannot be read. It stops a curious person, not a forensic examiner. The payload is encrypted, so the content stays secret.","حد صريح: الإخفاء في أقل بت سهل يتكشف باختبار إحصائي، حتى لو المحتوى مش مقروء. بيمنع الفضولي، مش خبير التحليل الجنائي. المحتوى مشفّر، فالمحتوى نفسه سري."))}`)}
  ${LOCAL()}`);
  const m1=$("#m1",el),m2=$("#m2",el);
  $("#go1",el).onclick=async()=>{
    const cf=$("#c",el).files[0],sf=$("#s",el).files[0],pw=$("#p1",el).value;
    if(!cf||!sf)return say(m1,T("Choose the picture and the file to hide.","اختار الصورة والملف اللي هيتخبى."),true);
    const bad=pwProblem(pw);if(bad)return say(m1,bad,true);
    say(m1,T("Reading the picture…","جاري قراءة الصورة…"));
    try{
      const bm=await createImageBitmap(cf);
      const c=document.createElement("canvas");c.width=bm.width;c.height=bm.height;
      const x=c.getContext("2d");x.drawImage(bm,0,0);
      const px=x.getImageData(0,0,c.width,c.height).data;
      const secret=await readBytes(sf);
      const body=await seal(pw,{v:1,k:"file",name:sf.name,type:sf.type||"application/octet-stream",size:secret.length},secret);
      const header=new Uint8Array(9);
      header.set(STEG_MAGIC,0);new DataView(header.buffer).setUint32(5,body.length,false);
      const all=concat([header,body]);
      const cap=Math.floor(c.width*c.height*3/8);
      if(all.length>cap)return say(m1,T("Too big for this picture: it holds "+kb(cap)+" and the encrypted file is "+kb(all.length)+". Use a larger picture.","كبير على الصورة دي: بتشيل "+kb(cap)+" والملف المشفّر "+kb(all.length)+". استخدم صورة أكبر."),true);
      say(m1,T("Hiding…","جاري الإخفاء…"));
      const rgb=new Uint8Array(c.width*c.height*3);
      let bi=0;
      for(let i=0,j=0;i<px.length;i+=4){
        for(let k=0;k<3;k++){
          let v=px[i+k];
          if(bi<all.length*8){
            const bit=(all[bi>>3]>>(7-(bi&7)))&1;
            v=(v&0xfe)|bit;bi++;
          }
          rgb[j++]=v;
        }
      }
      const out=await pngEncode(c.width,c.height,rgb);
      $("#o1",el).innerHTML="";
      addDL($("#o1",el),out,cf.name.replace(/\.[^.]+$/,"")+"-hidden.png","image/png");
      say(m1,T("Hidden. Download the PNG and keep it as PNG.","اتخبّى. نزّل الـPNG وخليه PNG."));
    }catch(e){say(m1,ERRTXT(e),true)}
  };
  $("#go2",el).onclick=async()=>{
    const f=$("#x",el).files[0],pw=$("#p2",el).value;
    if(!f)return say(m2,T("Choose the PNG first.","اختار الـPNG الأول."),true);
    if(!pw)return say(m2,T("Type the password.","اكتب كلمة السر."),true);
    say(m2,T("Reading…","جاري القراءة…"));
    try{
      const {width,height,channels,data}=await pngDecode(await readBytes(f));
      if(channels<3)throw Error("pngdeep");
      const bytes=[];
      let bi=0,cur=0,cnt=0;
      let headerDone=false,need=0,body=new Uint8Array(0);
      const all=[];
      for(let i=0;i<width*height;i++){
        for(let k=0;k<3;k++){
          const v=data[i*channels+k];
          cur=(cur<<1)|(v&1);cnt++;
          if(cnt===8){all.push(cur);cur=0;cnt=0}
          if(!headerDone&&all.length===9){
            if(!(all[0]===0x50&&all[1]===0x4c&&all[2]===0x53&&all[3]===0x42&&all[4]===0x31))throw Error("notours");
            need=new DataView(new Uint8Array(all).buffer).getUint32(5,false);headerDone=true;
          }
          if(headerDone&&all.length>=9+need)break;
        }
        if(headerDone&&all.length>=9+need)break;
      }
      if(!headerDone)throw Error("notours");
      const payload=Uint8Array.from(all.slice(9,9+need));
      const {header,payload:secret}=await unseal(pw,payload);
      $("#o2",el).innerHTML="";
      addDL($("#o2",el),secret,header.name||"file",header.type);
      say(m2,T("Extracted: "+(header.name||"file")+".","اتستخرج: "+(header.name||"ملف")+"."));
    }catch(e){say(m2,ERRTXT(e),true)}
  };
};

/* ============================================================
   9. Remove metadata from video and audio
   ============================================================ */
function mediaKind(u8,name){
  if(u8[0]===0x49&&u8[1]===0x44&&u8[2]===0x33)return "mp3";
  if(u8[0]===0x52&&u8[1]===0x49&&u8[2]===0x46&&u8[3]===0x46&&u8[8]===0x57&&u8[9]===0x41&&u8[10]===0x56&&u8[11]===0x45)return "wav";
  if(u8[4]===0x66&&u8[5]===0x74&&u8[6]===0x79&&u8[7]===0x70)return "mp4";
  if(/\.mp3$/i.test(name)||(u8[0]===0xff&&(u8[1]&0xe0)===0xe0))return "mp3";
  if(/\.(m4a|mp4|mov)$/i.test(name))return "mp4";
  if(/\.wav$/i.test(name))return "wav";
  return "";
}
I["media-metadata-strip"]=el=>{
  ui(el,`
  ${BOX(`<label>${E(T("Video or audio files","ملفات فيديو أو صوت"))}<input type="file" id="f" accept="video/mp4,video/quicktime,audio/mp4,audio/mpeg,audio/wav,.mp4,.mov,.m4a,.mp3,.wav" multiple></label>
   <button id="go">${E(T("Show what is inside, then remove it","اعرض اللي جوه الملف وبعدين امسحه"))}</button>
   <p class="msg" id="m"></p>`)}
  <div id="res" style="display:grid;gap:12px"></div>
  <div class="outs" id="o"></div>
  ${LIMITS(`<b>${E(T("What it removes","بيشيل إيه"))}</b><br>${E(T("MP4, MOV and M4A: the whole metadata block (title, artist, comment, the GPS location phones write, the encoder name) and the creation and modification times in the headers. The video and audio data itself is not touched, and it is not re-encoded, so quality does not change.","MP4 وMOV وM4A: بلوك البيانات كله (العنوان والفنان والتعليق والمكان اللي الموبايل بيكتبه واسم البرنامج) وتواريخ الإنشاء والتعديل في الهيدر. الفيديو والصوت نفسه مش بيتلمس ومفيش إعادة ترميز، فالجودة مش بتتغير."))}<br>${E(T("MP3: the ID3 tags at the start and the end. WAV: the LIST/INFO block and broadcast metadata.","MP3: وسوم ID3 في الأول والآخر. WAV: بلوك LIST/INFO وبيانات البث."))}<br>${E(T("Limits: MKV, AVI, FLAC and OGG are not supported here. Nothing is trimmed or converted, so the file stays the same size minus the metadata.","الحدود: MKV وAVI وFLAC وOGG مش مدعومة. مفيش قص أو تحويل، فالملف بيفضل بنفس الحجم ناقص البيانات."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el),res=$("#res",el);
  $("#go",el).onclick=async()=>{
    const files=[...$("#f",el).files];res.innerHTML="";$("#o",el).innerHTML="";
    if(!files.length)return say(m,T("Choose at least one file.","اختار ملف واحد على الأقل."),true);
    say(m,T("Reading…","جاري القراءة…"));
    for(const f of files){
      const card=document.createElement("div");
      card.style.cssText="padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel)";
      const b=await readBytes(f),kind=mediaKind(b,f.name);
      if(!kind){
        card.innerHTML=`<b>${E(f.name)}</b><p style="margin:6px 0 0;color:var(--mute)">${E(T("This format is not supported here. MP4, MOV, M4A, MP3 and WAV are.","الصيغة دي مش مدعومة هنا. المدعوم: MP4 وMOV وM4A وMP3 وWAV."))}</p>`;
        res.append(card);continue;
      }
      let r,found=[];
      try{
        if(kind==="mp4"){found=mp4Info(b);r=stripMp4(b)}
        else if(kind==="mp3")r=stripMp3(b);
        else r=stripWav(b);
      }catch(e){
        card.innerHTML=`<b>${E(f.name)}</b><p style="margin:6px 0 0;color:var(--spot)">${E(T("The file could not be read as "+kind.toUpperCase()+".","الملف مش مقروء كـ"+kind.toUpperCase()+"."))}</p>`;
        res.append(card);continue;
      }
      card.innerHTML=`<b>${E(f.name)}</b>
        <p style="margin:6px 0;color:var(--mute);font-size:.9rem">${E(kind.toUpperCase())} · ${kb(b.length)} → ${kb(r.out.length)}</p>
        ${found.length?`<ul style="margin:6px 0 10px;padding-inline-start:20px;font-size:.9rem">${found.slice(0,10).map(x=>`<li>${E(x)}</li>`).join("")}</ul>`:""}
        ${r.removed.length?`<p style="margin:6px 0;font-size:.9rem">${E(T("Removed: ","اتشال: "))}${E(r.removed.map(x=>x.type+" ("+kb(x.size)+")").join(", "))}</p>`:`<p style="margin:6px 0;font-size:.9rem;color:var(--mute)">${E(T("No metadata blocks found.","مفيش بلوكات بيانات."))}</p>`}`;
      res.append(card);
      if(r.removed.length)addDL(el,r.out,f.name.replace(/(\.[^.]+)$/,"-clean$1"),f.type||"application/octet-stream");
    }
    say(m,T("Done.","خلصنا."));
  };
};

/* ============================================================
   11. Automatic face blur
   ============================================================ */
const TFJS_URL="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js";
const BLAZE_URL="https://cdn.jsdelivr.net/npm/@tensorflow-models/blazeface@0.1.0/dist/blazeface.min.js";
const loadScript=(url,key)=>window[key]?Promise.resolve(window[key]):new Promise((ok,no)=>{
  const s=document.createElement("script");s.src=url;
  s.onload=()=>ok(window[key]);s.onerror=()=>no(Error("nomodel"));document.head.append(s);
});
I["face-blur"]=el=>{
  ui(el,`
  ${BOX(`
    <label>${E(T("Photo","الصورة"))}<input type="file" id="f" accept="image/*"></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button id="auto">${E(T("Find the faces and blur them","دوّر على الوشوش وموّهها"))}</button>
      <button id="apply">${E(T("Apply and download","نفّذ ونزّل"))}</button>
      <button id="undo" type="button">${E(T("Undo last box","امسح آخر مربع"))}</button>
    </div>
    <div class="grid">
      <label>${E(T("Cover with","غطّي بـ"))}<select id="mode"><option value="black">${E(T("solid black","أسود صريح"))}</option><option value="blur">${E(T("blur","تمويه"))}</option><option value="pixel">${E(T("pixelate","مربعات"))}</option></select></label>
      <label>${E(T("Save as","احفظ كـ"))}<select id="fmt"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option></select></label>
    </div>
    <p class="msg" id="m"></p><div class="outs" id="o"></div>`)}
  <div id="wrap" style="display:none;padding:12px;border:1px solid var(--line);border-radius:14px;background:var(--soft)">
    <p style="margin:0 0 8px;color:var(--mute);font-size:.9rem" id="hint"></p>
    <canvas id="cv" style="max-width:100%;height:auto;touch-action:none;cursor:crosshair;border-radius:8px"></canvas>
  </div>
  ${LIMITS(`<b>${E(T("Read this before you trust it","اقرا ده قبل ما تعتمد عليها"))}</b><br>${E(T("Automatic detection misses faces: a face turned to the side, very small, partly covered, in a dark photo, or in a busy background can be skipped. Always look at the result before you share it, and draw a box by hand over anything the tool missed.","الكشف التلقائي بيفوّت وشوش: الوش اللي جانبي، أو صغير جدًا، أو متغطي جزء منه، أو في صورة ضلمة، أو في خلفية مليانة تفاصيل. بص على الناتج قبل ما تشاركه، وارسم مربع بإيدك على أي حاجة الأداة فوّتها."))}<br>${E(T("The face model is downloaded the first time you press the button (a few megabytes) and then works offline. Nothing is sent anywhere: the picture never leaves the device.","موديل الوشوش بيتحمّل أول مرة تدوس الزرار (كام ميجا) وبعدها بيشتغل بدون نت. مفيش أي حاجة بتتبعت: الصورة مش بتطلع من جهازك."))}<br>${E(T("Blur and pixelate leave a trace of the face; a solid box is the safe choice for a picture you will publish.","التمويه والمربعات بيسيبوا أثر للوش؛ المربع الأسود هو الاختيار الآمن لصورة هتتنشر."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el),cv=$("#cv",el),wrap=$("#wrap",el),hint=$("#hint",el);
  let bm=null,rects=[],drag=null,scale=1,dispW=0,dispH=0;
  const draw=()=>{
    const x=cv.getContext("2d");
    cv.width=dispW;cv.height=dispH;x.clearRect(0,0,dispW,dispH);x.drawImage(bm,0,0,dispW,dispH);
    for(const r of (drag?rects.concat([drag]):rects)){
      x.save();
      x.fillStyle=r.mode==="black"?"rgba(0,0,0,.72)":"rgba(43,78,255,.28)";
      x.fillRect(r.x*scale,r.y*scale,r.w*scale,r.h*scale);
      x.strokeStyle=r.mode==="black"?"#000":"#2b4eff";x.lineWidth=2;x.setLineDash([6,4]);
      x.strokeRect(r.x*scale,r.y*scale,r.w*scale,r.h*scale);x.restore();
    }
  };
  const pos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
  cv.addEventListener("pointerdown",e=>{if(!bm)return;cv.setPointerCapture(e.pointerId);const p=pos(e);drag={x:p.x,y:p.y,w:0,h:0,mode:$("#mode",el).value}});
  cv.addEventListener("pointermove",e=>{if(!drag)return;const p=pos(e);drag.w=p.x-drag.x;drag.h=p.y-drag.y;draw()});
  cv.addEventListener("pointerup",()=>{
    if(!drag)return;let{x,y,w,h}=drag;
    if(w<0){x+=w;w=-w}if(h<0){y+=h;h=-h}
    if(w>6&&h>6)rects.push({x:x/scale,y:y/scale,w:w/scale,h:h/scale,mode:drag.mode});
    drag=null;draw();
  });
  $("#f",el).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    bm=await createImageBitmap(f);rects=[];drag=null;
    const maxW=Math.min(880,el.clientWidth-24);
    scale=Math.min(1,maxW/bm.width,520/bm.height);
    dispW=Math.round(bm.width*scale);dispH=Math.round(bm.height*scale);
    wrap.style.display="block";
    hint.textContent=T("Press the button to find faces, or drag a box by hand.","دوس الزرار تدوّر على الوشوش، أو اسحب مربع بإيدك.");
    draw();say(m,"");
  };
  $("#undo",el).onclick=()=>{rects.pop();draw()};
  $("#auto",el).onclick=async()=>{
    if(!bm)return say(m,T("Choose a photo first.","اختار صورة الأول."),true);
    say(m,T("Looking for faces…","بندوّر على الوشوش…"));
    const c=document.createElement("canvas");c.width=bm.width;c.height=bm.height;
    c.getContext("2d").drawImage(bm,0,0);
    let boxes=[],engine="";
    try{
      if("FaceDetector" in window){
        try{
          const fd=new window.FaceDetector({fastMode:false,maxDetectedFaces:32});
          const faces=await fd.detect(c);
          boxes=faces.map(f=>({x:f.boundingBox.x,y:f.boundingBox.y,w:f.boundingBox.width,h:f.boundingBox.height}));
          engine=T("the browser's own face detector","كاشف الوشوش المدمج في المتصفح");
        }catch(e){}
      }
      if(!boxes.length){
        await loadScript(TFJS_URL,"tf");
        const bl=await loadScript(BLAZE_URL,"blazeface");
        const model=await bl.load();
        const preds=await model.estimateFaces(c,false);
        boxes=preds.map(p=>({x:p.topLeft[0],y:p.topLeft[1],w:p.bottomRight[0]-p.topLeft[0],h:p.bottomRight[1]-p.topLeft[1]}));
        engine=T("the BlazeFace model","موديل BlazeFace");
      }
    }catch(e){
      return say(m,T("The face model could not be loaded, so nothing was detected. Draw the boxes by hand, or check your connection and try again.","موديل الوشوش م اتحمّلش، فمفيش حاجة اتكشفت. ارسم المربعات بإيدك، أو اتأكد من النت وجرب تاني."),true);
    }
    const pad=0.12;
    const mode=$("#mode",el).value;
    rects=boxes.map(b=>({
      x:Math.max(0,b.x-b.w*pad),y:Math.max(0,b.y-b.h*pad),
      w:Math.min(bm.width,b.w*(1+2*pad)),h:Math.min(bm.height,b.h*(1+2*pad)),mode
    }));
    draw();
    say(m,boxes.length?T("Found "+boxes.length+" faces with "+engine+". Check the boxes, add any that were missed, then apply.","اتلقى "+boxes.length+" وش باستخدام "+engine+". راجع المربعات، ضيف أي وش اتفوّت، وبعدين نفّذ."):T("No faces were found. Draw the boxes by hand if you can see a face.","مفيش وشوش اتلقت. ارسم المربعات بإيدك لو شايف وش."),!boxes.length);
  };
  $("#apply",el).onclick=async()=>{
    if(!bm)return say(m,T("Choose a photo first.","اختار صورة الأول."),true);
    if(!rects.length)return say(m,T("Nothing is marked yet.","مفيش حاجة متحددة لسه."),true);
    const c=document.createElement("canvas");c.width=bm.width;c.height=bm.height;
    const x=c.getContext("2d"),mime=$("#fmt",el).value;
    if(mime==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}
    x.drawImage(bm,0,0);
    for(const r of rects){
      const X=Math.round(r.x),Y=Math.round(r.y),W=Math.max(1,Math.round(r.w)),H=Math.max(1,Math.round(r.h));
      if(r.mode==="black"){x.fillStyle="#000";x.fillRect(X,Y,W,H);continue}
      if(r.mode==="blur"){
        const t=document.createElement("canvas");t.width=W;t.height=H;
        const tx=t.getContext("2d");tx.filter="blur(12px)";
        tx.drawImage(c,X-16,Y-16,W+32,H+32,-16,-16,W+32,H+32);
        x.drawImage(t,X,Y);
      }else{
        const blocks=14,bw=Math.max(1,Math.round(W/blocks)),bh=Math.max(1,Math.round(H/blocks));
        const t=document.createElement("canvas");t.width=bw;t.height=bh;
        t.getContext("2d").drawImage(c,X,Y,W,H,0,0,bw,bh);
        x.imageSmoothingEnabled=false;x.drawImage(t,0,0,bw,bh,X,Y,W,H);x.imageSmoothingEnabled=true;
      }
    }
    const blob=await new Promise(r=>c.toBlob(r,mime,0.92));
    $("#o",el).innerHTML="";
    addDL($("#o",el),new Uint8Array(await blob.arrayBuffer()),"faces-blurred."+(mime==="image/png"?"png":"jpg"),mime);
    say(m,T("Done. Look at the result before you share it.","خلصنا. بص على الناتج قبل ما تشاركه."));
  };
};

/* ============================================================
   10. Password-lock a Word, Excel or PowerPoint file
   Real ECMA-376 agile encryption (AES-256 + SHA-512), so Word and Excel
   themselves ask for the password. Web Crypto does the hashing and the
   AES-CBC; the container is the OLE structure Office expects.
   ============================================================ */
const hexToBytes=h=>{const n=h.length/2,o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=parseInt(h.substr(i*2,2),16);return o};
const OLE_VERSION=hexToBytes("3c0000004d006900630072006f0073006f00660074002e0043006f006e007400610069006e00650072002e004400610074006100530070006100630065007300010000000100000001000000");
const OLE_PRIMARY=hexToBytes("58000000010000004c0000007b00460046003900410033004600300033002d0035003600450046002d0034003600310033002d0042004400440035002d003500410034003100430031004400300037003200340036007d004e0000004d006900630072006f0073006f00660074002e0043006f006e007400610069006e00650072002e0045006e006300720079007000740069006f006e005400720061006e00730066006f0072006d00000001000000010000000100000000000000000000000000000004000000");
const OLE_DSM=hexToBytes("08000000010000006800000001000000000000002000000045006e0063007200790070007400650064005000610063006b00610067006500320000005300740072006f006e00670045006e006300720079007000740069006f006e004400610074006100530070006100630065000000");
const OLE_STRONG=hexToBytes("0800000001000000320000005300740072006f006e00670045006e006300720079007000740069006f006e005400720061006e00730066006f0072006d000000");
const OLE_FREESECT=0xFFFFFFFF,OLE_EOC=0xFFFFFFFE,OLE_FATSECT=0xFFFFFFFD,OLE_DIFSECT=0xFFFFFFFC,OLE_NOSTREAM=0xFFFFFFFF,OLE_MAXREG=0xFFFFFFFA;
const b64bytes=u8=>{let s="";for(const b of u8)s+=String.fromCharCode(b);return btoa(s)};
const le32b=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n>>>0,true);return b};
const utf16bytes=s=>{const b=new Uint8Array(s.length*2);for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);b[i*2]=c&255;b[i*2+1]=c>>8}return b};
const rndBytes=n=>{const b=new Uint8Array(n);crypto.getRandomValues(b);return b};
async function sha512b(u8){return new Uint8Array(await crypto.subtle.digest("SHA-512",u8))}
async function aesCbcNoPad(data,key,iv){
  const k=await crypto.subtle.importKey("raw",key,"AES-CBC",false,["encrypt"]);
  const out=new Uint8Array(await crypto.subtle.encrypt({name:"AES-CBC",iv},k,data));
  return out.subarray(0,data.length);
}
async function hmac512b(key,msg){
  const k=await crypto.subtle.importKey("raw",key,{name:"HMAC",hash:"SHA-512"},false,["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC",k,msg));
}
const ABLK={vhi:[0xFE,0xA7,0xD2,0x76,0x3B,0x4B,0x9E,0x79],vhv:[0xD7,0xAA,0x0F,0x6D,0x30,0x61,0x34,0x4E],kv:[0x14,0x6E,0x0B,0xE7,0xAB,0xAC,0xD0,0xD6],i1:[0x5F,0xB2,0xAD,0x01,0x0C,0xB9,0xE1,0xF6],i2:[0xA0,0x67,0x7F,0x02,0xB2,0x2C,0x84,0x33]};
async function oleEncrypt(pw,payload,onStep){
  const spin=100000,pwdSalt=rndBytes(16);
  let h=await sha512b(concat([pwdSalt,utf16bytes(pw.normalize("NFKC"))]));
  for(let i=0;i<spin;i++){
    h=await sha512b(concat([le32b(i),h]));
    if(onStep&&(i&16383)===0){onStep(i/spin);await new Promise(r=>setTimeout(r,0))}
  }
  const dk=async blk=>(await sha512b(concat([h,new Uint8Array(blk)]))).subarray(0,32);
  const k1=await dk(ABLK.vhi),k2=await dk(ABLK.vhv),k3=await dk(ABLK.kv);
  const verifier=rndBytes(16);
  const encVInput=await aesCbcNoPad(verifier,k1,pwdSalt);
  const encVHash=await aesCbcNoPad(await sha512b(verifier),k2,pwdSalt);
  const secretKey=new Uint8Array(32);secretKey.set(rndBytes(16),0);secretKey.fill(0x36,16);
  const encKeyVal=await aesCbcNoPad(secretKey,k3,pwdSalt);
  const keySalt=rndBytes(16);
  const segs=[];let off=0,i=0;
  while(true){
    let seg=payload.subarray(off,off+4096);off+=4096;
    if(seg.length%16){const p=new Uint8Array(Math.ceil(seg.length/16)*16);p.set(seg);seg=p}
    const iv=(await sha512b(concat([keySalt,le32b(i)]))).subarray(0,16);
    segs.push(await aesCbcNoPad(seg,secretKey,iv));
    i++;
    if(off>=payload.length)break;
  }
  const sizeHdr=new Uint8Array(8);
  new DataView(sizeHdr.buffer).setBigUint64(0,BigInt(payload.length),true);
  const encData=concat([sizeHdr,...segs]);
  const hmacSalt=rndBytes(64);
  const iv1=(await sha512b(concat([keySalt,new Uint8Array(ABLK.i1)]))).subarray(0,16);
  const iv2=(await sha512b(concat([keySalt,new Uint8Array(ABLK.i2)]))).subarray(0,16);
  const encHmacKey=await aesCbcNoPad(hmacSalt,secretKey,iv1);
  const encHmacVal=await aesCbcNoPad(await hmac512b(hmacSalt,encData),secretKey,iv2);
  const xml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n<encryption xmlns="http://schemas.microsoft.com/office/2006/encryption" xmlns:p="http://schemas.microsoft.com/office/2006/keyEncryptor/password">`+
    `<keyData saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512" saltValue="${b64bytes(keySalt)}"/>`+
    `<dataIntegrity encryptedHmacKey="${b64bytes(encHmacKey)}" encryptedHmacValue="${b64bytes(encHmacVal)}"/>`+
    `<keyEncryptors><keyEncryptor uri="http://schemas.microsoft.com/office/2006/keyEncryptor/password">`+
    `<p:encryptedKey spinCount="${spin}" saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512" saltValue="${b64bytes(pwdSalt)}" encryptedVerifierHashInput="${b64bytes(encVInput)}" encryptedVerifierHashValue="${b64bytes(encVHash)}" encryptedKeyValue="${b64bytes(encKeyVal)}"/>`+
    `</keyEncryptor></keyEncryptors></encryption>`;
  const info=concat([new Uint8Array([4,0,4,0,0x40,0,0,0]),enc.encode(xml)]);
  return oleWrap(encData,info);
}
function oleWrap(pkg,info){
  const now=Date.now(),ft=BigInt(Math.floor((now/1000+11644473600)*10000000));
  const dirs=[
    {name:"Root Entry",type:5,color:0,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:10,c:new Uint8Array(0)},
    {name:"EncryptedPackage",type:2,color:0,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:OLE_NOSTREAM,c:pkg},
    {name:"\x06DataSpaces",type:1,color:0,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:4,c:new Uint8Array(0)},
    {name:"Version",type:2,color:1,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:OLE_NOSTREAM,c:OLE_VERSION},
    {name:"DataSpaceMap",type:2,color:1,left:3,right:5,child:OLE_NOSTREAM,c:OLE_DSM},
    {name:"DataSpaceInfo",type:1,color:1,left:OLE_NOSTREAM,right:7,child:6,c:new Uint8Array(0)},
    {name:"StrongEncryptionDataSpace",type:2,color:1,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:OLE_NOSTREAM,c:OLE_STRONG},
    {name:"TransformInfo",type:1,color:0,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:8,c:new Uint8Array(0)},
    {name:"StrongEncryptionTransform",type:1,color:1,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:9,c:new Uint8Array(0)},
    {name:"\x06Primary",type:2,color:1,left:OLE_NOSTREAM,right:OLE_NOSTREAM,child:OLE_NOSTREAM,c:OLE_PRIMARY},
    {name:"EncryptionInfo",type:2,color:1,left:2,right:1,child:OLE_NOSTREAM,c:info}
  ];
  const BL=512,MINI=64;
  const small=dirs.filter(d=>d.type===2&&(d.name!=="EncryptedPackage"||d.c.length<=4096));
  const chains=[];let pos=0;
  for(const s of small){const n=Math.ceil(s.c.length/MINI)||0;chains.push(n);s.start=pos;pos+=n}
  const miniNum=pos;
  dirs[0].c=new Uint8Array(MINI*miniNum);
  const miniDataSectors=Math.ceil(miniNum/(BL/MINI));
  const dirSectors=Math.ceil(dirs.length/4);
  const pkgSectors=Math.ceil(pkg.length/BL);
  const contentSectors=1+dirSectors+miniDataSectors+pkgSectors;
  let difat=0,fat=0;
  for(let i=0;i<10;i++){
    const a=Math.ceil((difat+fat+contentSectors)/(BL/4));
    const b=a<=109?0:Math.ceil((a-109)/(BL/4-1));
    if(b===difat&&a===fat)break;
    difat=b;fat=a;
  }
  const fatPos=difat,miniFatPos=fatPos+fat,dirPos=miniFatPos+1,miniDataPos=dirPos+dirSectors,pkgPos=miniDataPos+miniDataSectors;
  const out=new Uint8Array(BL+(difat+fat+contentSectors)*BL);
  const dv=new DataView(out.buffer);
  out.set(new Uint8Array([0xd0,0xcf,0x11,0xe0,0xa1,0xb1,0x1a,0xe1]),0);
  let p=24;
  const w16=v=>{dv.setUint16(p,v,true);p+=2},w32=v=>{dv.setUint32(p,v>>>0,true);p+=4};
  w16(0x3e);w16(3);w16(0xfffe);w16(9);w16(6);w16(0);w16(0);w16(0);
  w32(0);w32(fat);w32(dirPos);w32(0);w32(0x1000);w32(miniFatPos);w32(1);w32(difat>0?difat:OLE_EOC);w32(difat);
  for(let i=0;i<109;i++)dv.setUint32(76+i*4,i<fat?fatPos+i:OLE_NOSTREAM,true);
  const fatArr=new Array(fat*BL/4).fill(OLE_FREESECT);
  const list=[];for(let i=0;i<difat;i++)list.push(OLE_DIFSECT);for(let i=0;i<fat;i++)list.push(OLE_FATSECT);
  list.push(1,dirSectors,miniDataSectors,pkgSectors);
  let v=0;
  for(const e of list){
    if(e<=OLE_MAXREG){for(let j=1;j<e;j++){fatArr[v]=v+1;v++}fatArr[v]=OLE_EOC;v++}
    else{fatArr[v]=e;v++}
  }
  const fatOff=BL+fatPos*BL;
  for(let i=0;i<fatArr.length;i++)dv.setUint32(fatOff+i*4,fatArr[i],true);
  const mfOff=BL+miniFatPos*BL,slots=BL/4;let mv=0;
  for(const e of chains){
    if(e<=OLE_MAXREG){for(let j=1;j<e;j++){dv.setUint32(mfOff+mv*4,mv+1,true);mv++}dv.setUint32(mfOff+mv*4,OLE_EOC,true);mv++}
    else{dv.setUint32(mfOff+mv*4,e,true);mv++}
  }
  for(;mv<slots;mv++)dv.setUint32(mfOff+mv*4,OLE_FREESECT,true);
  const dirOff=BL+dirPos*BL;
  dirs.forEach((d,i)=>{
    const o=dirOff+i*128,nm=utf16bytes(d.name);
    out.set(nm,o);
    dv.setUint16(o+64,nm.length+2,true);
    out[o+66]=d.type;out[o+67]=d.color;
    dv.setUint32(o+68,d.left,true);dv.setUint32(o+72,d.right,true);dv.setUint32(o+76,d.child,true);
    dv.setUint32(o+96,0,true);
    dv.setBigUint64(o+100,ft,true);dv.setBigUint64(o+108,ft,true);
    const start=d.type===5?miniDataPos:((d.name==="EncryptedPackage"&&d.c.length>4096)?pkgPos:(d.start||0));
    dv.setUint32(o+116,start,true);
    const size=BigInt(d.c.length);
    dv.setUint32(o+120,Number(size&0xFFFFFFFFn),true);dv.setUint32(o+124,Number(size>>32n),true);
  });
  for(const d of dirs){
    if(!d.c.length||d.type===5)continue;
    if(d.c.length<=4096)out.set(d.c,BL+miniDataPos*BL+d.start*MINI);
    else if(d.name==="EncryptedPackage")out.set(d.c,BL+pkgPos*BL);
  }
  return out;
}
I["office-password-lock"]=el=>{
  ui(el,`
  ${BOX(`
    <label>${E(T("Word, Excel or PowerPoint file","ملف وورد أو إكسل أو بوربوينت"))}<input type="file" id="f" accept=".docx,.xlsx,.pptx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.presentationml.presentation"></label>
    <div class="grid">
      <label>${E(T("Password","كلمة السر"))}<input type="password" id="p1" autocomplete="new-password"></label>
      <label>${E(T("Password again","كلمة السر تاني"))}<input type="password" id="p2" autocomplete="new-password"></label>
    </div>
    <button id="go">${E(T("Lock the file","اقفل الملف"))}</button>
    <p class="msg" id="m"></p><div class="outs" id="o"></div>`)}
  ${FORGOT()}
  ${LIMITS(`<b>${E(T("What this does","الأداة بتعمل إيه"))}</b><br>${E(T("It writes the same encryption Microsoft Office uses when you choose 'Encrypt with Password' (ECMA-376 agile encryption: AES-256, SHA-512 key stretching, 100,000 rounds). Word, Excel, LibreOffice and Google Docs ask for the password when the file is opened.","بتكتب نفس التشفير اللي مايكروسوفت أوفيس بيكتبه لما تختار «Encrypt with Password» (تشفير ECMA-376 agile: AES-256 وSHA-512 بـ100 ألف دورة). وورد وإكسل وLibreOffice وجوجل دوكس بيسألوا على كلمة السر لما الملف يتفتح."))}<br>${E(T("It takes a few seconds: the key stretching is deliberately slow, and that is what makes guessing expensive.","بياخد كام ثانية: تمديد المفتاح بطيء بقصد، وده اللي بيخلي التخمين مكلّف."))}<br>${E(T("Limits: this is password protection, not a signature and not Information Rights Management, so it does not stop someone who knows the password from copying the contents. There is no 'unlock' here: open the file in Word or Excel with its password and save it again to remove the protection. Very large files are limited by browser memory.","الحدود: دي حماية بكلمة سر، مش توقيع ومش إدارة حقوق، فمش بتمنع اللي يعرف كلمة السر من نسخ المحتوى. مفيش «فك قفل» هنا: افتح الملف في وورد أو إكسل بكلمة السر واحفظه تاني لإزالة الحماية. الملفات الضخمة محدودة بذاكرة المتصفح."))}`)}
  ${LOCAL()}`);
  const m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0],pw=$("#p1",el).value,pw2=$("#p2",el).value;
    if(!f)return say(m,T("Choose a Word, Excel or PowerPoint file first.","اختار ملف وورد أو إكسل أو بوربوينت الأول."),true);
    if(!/\.(docx|xlsx|pptx)$/i.test(f.name))return say(m,T("Only .docx, .xlsx and .pptx can be locked this way. An old .doc or .xls file has to be saved in the newer format first.","الصيغ المدعومة .docx و.xlsx و.pptx بس. ملف .doc أو .xls القديم لازم يتحفظ بالصيغة الجديدة الأول."),true);
    const bad=pwProblem(pw);if(bad)return say(m,bad,true);
    if(pw!==pw2)return say(m,T("The two passwords are not the same.","كلمتين السر مش زي بعض."),true);
    say(m,T("Locking… this takes a few seconds.","جاري القفل… بياخد كام ثانية."));
    try{
      const bytes=await readBytes(f);
      const out=await oleEncrypt(pw,bytes,pr=>say(m,T("Locking… "+Math.round(pr*100)+"%","جاري القفل… "+Math.round(pr*100)+"%")));
      $("#o",el).innerHTML="";
      addDL($("#o",el),out,f.name,f.type||"application/octet-stream");
      say(m,T("Locked. Opening it now asks for the password in Word, Excel or LibreOffice.","اتقفل. فتحه دلوقتي هيطلب كلمة السر في وورد أو إكسل أو LibreOffice."));
    }catch(e){say(m,ERRTXT(e),true)}
  };
};
})();
