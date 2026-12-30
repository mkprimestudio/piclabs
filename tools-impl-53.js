/* piclabs tools - batch 53: Arabizi, SHA checksums, TAR archives and WhatsApp links, all on your device.
   Arabizi follows the Egyptian chat-alphabet conventions people already type with.
   SHA-1/256/384/512 come from the browser's own Web Crypto (W3C WebCrypto API).
   TAR follows the POSIX ustar header layout (public specification); gzip uses the browser's DecompressionStream.
   The wa.me link follows WhatsApp's published click-to-chat format.
   No third-party code runs here: everything below is plain browser JavaScript. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(ar,en)=>isAr()?ar:en;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=h=>`<p style="margin:12px 0 0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const mono='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;direction:ltr;text-align:left';
const outBox=id=>`<pre id="${id}" style="margin:14px 0 0;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel);font-size:.82rem;${mono};white-space:pre-wrap;word-break:break-word;max-height:320px;overflow:auto"></pre>`;
const say=(el,id)=>(t,kind)=>{const m=$("#"+id,el);if(!m)return;m.innerHTML=t?`<p style="margin:10px 0 0;font-size:.88rem;color:${kind==="err"?"var(--err,#b00020)":kind==="ok"?"var(--ok,#1b7f3b)":"var(--mute)"}">${E(t)}</p>`:""};
const human=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(2)+" MB";
const save=(name,blob)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const copyText=async(t,msg)=>{try{await navigator.clipboard.writeText(t);msg(T("اتنسخ.","Copied."),"ok")}catch(e){msg(T("النسخ مش متاح هنا، اختار النص وانسخه بنفسك.","Copying is not available here, select the text and copy it yourself."),"err")}};

/* ------------------------------------------------------------ 1. arabizi */
const AR_TO_AZ={"ا":"a","أ":"a","إ":"e","آ":"aa","ب":"b","ت":"t","ث":"th","ج":"g","ح":"7","خ":"5","د":"d","ذ":"z","ر":"r","ز":"z","س":"s","ش":"sh","ص":"9","ض":"d","ط":"6","ظ":"z","ع":"3","غ":"gh","ف":"f","ق":"2","ك":"k","ل":"l","م":"m","ن":"n","ه":"h","و":"w","ي":"y","ى":"a","ة":"a","ء":"2","ئ":"2","ؤ":"2"};
const AZ_PAIRS=[["kh","خ"],["sh","ش"],["th","ث"],["gh","غ"],["dh","ذ"],["ch","ش"],["ph","ف"],["aa","ا"],["ee","ي"],["oo","و"],["ou","و"]];
const AZ_LETTERS={"2":"ء","3":"ع","4":"غ","5":"خ","6":"ط","7":"ح","8":"ق","9":"ص","a":"ا","b":"ب","c":"ك","d":"د","e":"ي","f":"ف","g":"ج","h":"ه","i":"ي","j":"ج","k":"ك","l":"ل","m":"م","n":"ن","o":"و","p":"ب","q":"ق","r":"ر","s":"س","t":"ت","u":"و","v":"ف","w":"و","y":"ي","z":"ز","'":"ء"};
const AZ_WORDS={mawdo3:"موضوع",elmawdo3:"الموضوع",sa7by:"صاحبي",ayh:"إيه","2lby":"قلبي","3amel":"عامل","5abar":"خبر",el5abar:"الخبر",mabrook:"مبروك","3eed":"عيد",ramadan:"رمضان",koran:"قرآن",quran:"قرآن",sab7:"صباح",masa2:"مساء",ezay:"إزاي",helw:"حلو",gedan:"جدًا",awi:"أوي",zay:"زي",zayy:"زي",fen:"فين",msa:"مسا",welcome:"أهلًا",ezayak:"إزيك",ezayek:"إزيك",ezay:"إزاي",shokran:"شكرًا",shukran:"شكرًا",khalas:"خلاص","5alas":"خلاص","3ayez":"عايز","3ayza":"عايزة",momken:"ممكن",habibi:"حبيبي","7abibi":"حبيبي","7abibti":"حبيبتي",ya:"يا",ana:"أنا",enta:"إنت",enti:"إنتي",howa:"هو",heya:"هي",eh:"إيه",leh:"ليه",fein:"فين",emta:"إمتى","3arabi":"عربي",masr:"مصر",bokra:"بكرة",ennaharda:"النهاردة",delwa2ty:"دلوقتي",kwayes:"كويس",keda:"كده",awy:"أوي",bas:"بس",tany:"تاني",kaman:"كمان",mesh:"مش",msh:"مش",la:"لا",la2:"لأ",ah:"أه",ma3lesh:"معلش",yalla:"يلا",inshallah:"إن شاء الله",hamdullah:"الحمد لله",sabah:"صباح",masa:"مساء",el5er:"الخير","5er":"خير",salam:"سلام",salamo:"سلامو","3alaykom":"عليكم",ahlan:"أهلًا",wa:"و",men:"من","3an":"عن",ala:"على",fe:"في",el:"ال",elly:"اللي",ely:"اللي",haga:"حاجة",keda:"كده",mazboot:"مظبوط",tayeb:"طيب",sa7:"صح",ghalat:"غلط",gamed:"جامد",keda:"كده",ashraf:"أشرف",ta7ya:"تحية",bena:"بينا","3ala":"على",enta:"إنت",ba2a:"بقى",ba3d:"بعد",abl:"قبل",elyom:"اليوم",sa3a:"ساعة",da2i2a:"دقيقة",sanab:"سنة",sana:"سنة",shahr:"شهر",yom:"يوم",osboa3:"أسبوع"};

I["arabizi"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div class="grid">
      <label>${T("الاتجاه","Direction")}<select id="az-dir">
        <option value="to-az">${T("عربي ← فرانكو","Arabic to Arabizi")}</option>
        <option value="to-ar">${T("فرانكو ← عربي","Arabizi to Arabic")}</option></select></label>
      <label>${T("حرف القاف","The qaf letter")}<select id="az-q">
        <option value="2">2 ${T("(مصري)","(Egyptian)")}</option>
        <option value="q">q ${T("(فصحى)","(standard)")}</option></select></label>
    </div>
    <label style="display:grid;gap:6px;margin-top:12px">${T("النص","Text")}
      <textarea id="az-in" rows="6" dir="auto" placeholder="${T("اكتب أو الصق النص هنا","Type or paste the text here")}"></textarea></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="az-go">${T("حوّل","Convert")}</button>
      <button type="button" id="az-copy">${T("انسخ","Copy")}</button>
      <button type="button" id="az-dl">${T("نزّل","Download")}</button>
      <button type="button" id="az-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="az-msg"></div>${outBox("az-out")}
    ${note(T("في اتجاه عربي ← فرانكو الأداة بتحوّل كل حرف للي بيكتبه المصريين في الشات (7 للحاء، 5 للخاء، 3 للعين، 2 للقاف، 9 للصاد، 6 للطاء). وفي الاتجاه التاني بتحاول ترجّع العربي، وده تقريبي لأن الفرانكو الواحد ممكن يبقى أكتر من حرف. النص بيتحوّل على جهازك.","Arabic to Arabizi maps every letter the way Egyptians type in chat (7 for ح, 5 for خ, 3 for ع, 2 for ق, 9 for ص, 6 for ط). The other direction rebuilds the Arabic, and it is a best guess because one Arabizi spelling can stand for more than one letter. The text stays on your device."))}`;
  const msg=say(el,"az-msg"),out=$("#az-out",el);
  const AZ_FIX={"الله":"allah","إله":"elah","الرحمن":"elra7man","الرحيم":"elra7em"};
  const AZ_PUNCT={"،":",","؟":"?","؛":";","٪":"%","ـ":""};
  const azWord=w=>{const qaf=$("#az-q",el).value;if(AZ_FIX[w])return AZ_FIX[w];if(w.length>3&&w.startsWith("ال"))return "el"+azWord(w.slice(2));let r="";
    for(let i=0;i<w.length;i++){const c=w[i];
      if(c==="ل"&&w[i+1]==="ا"){r+="la";i++;continue}
      if(c==="ق"){r+=qaf;continue}
      if(AR_TO_AZ[c]!==undefined){r+=AR_TO_AZ[c];continue}
      if(/[\u064B-\u0652\u0670\u0640]/.test(c))continue;
      r+=AZ_PUNCT[c]!==undefined?AZ_PUNCT[c]:c}
    return r};
  const toAz=s=>s.replace(/[^\s]+/g,azWord);
  const mapWord=w=>{const low=w.toLowerCase();
    if(AZ_WORDS[low])return AZ_WORDS[low];
    let r="",i=0;
    while(i<low.length){let hit=null;
      for(const [k,v] of AZ_PAIRS){if(low.startsWith(k,i)){hit=[k,v];break}}
      if(hit){r+=hit[1];i+=hit[0].length;continue}
      const c=low[i];r+=AZ_LETTERS[c]!==undefined?AZ_LETTERS[c]:c;i++}
    return r};
  const arWord=w=>{
    const low=w.toLowerCase();
    if(AZ_WORDS[low])return AZ_WORDS[low];
    if(low.length>3&&(low.startsWith("el")||low.startsWith("al")))return "ال"+mapWord(low.slice(2));
    return mapWord(low).replace(/وو+/g,"و").replace(/يي+/g,"ي")};
  const toAr=s=>s.replace(/[A-Za-z0-9'\u0600-\u06FF]+/g,w=>{
    if(/[\u0600-\u06FF]/.test(w))return w;
    const m=/^([^A-Za-z0-9']*)([A-Za-z0-9']+)([^A-Za-z0-9']*)$/.exec(w);
    if(!m)return w;
    return m[1]+arWord(m[2])+m[3]});
  const run=()=>{const v=$("#az-in",el).value;if(!v.trim()){msg(T("اكتب حاجة الأول.","Type something first."),"err");return}
    const dir=$("#az-dir",el).value;const r=dir==="to-az"?toAz(v):toAr(v);
    out.textContent=r;msg(T("تم.","Done."),"ok")};
  $("#az-go",el).onclick=run;
  $("#az-in",el).oninput=()=>{if(out.textContent)run()};
  $("#az-copy",el).onclick=()=>{if(!out.textContent){msg(T("مفيش نص لسه.","Nothing to copy yet."),"err");return}copyText(out.textContent,msg)};
  $("#az-dl",el).onclick=()=>{if(!out.textContent){msg(T("مفيش نص لسه.","Nothing to download yet."),"err");return}save("arabizi.txt",new Blob([out.textContent],{type:"text/plain;charset=utf-8"}))};
  $("#az-clr",el).onclick=()=>{$("#az-in",el).value="";out.textContent="";msg("")};
};

/* -------------------------------------------------------- 2. sha-checksum */
I["sha-checksum"]=el=>{
  el.className="stage live";
  el.innerHTML=`<label>${T("اختار ملف","Choose a file")}<input type="file" id="sh-f"></label>
    <label style="display:grid;gap:6px;margin-top:10px">${T("أو الصق نص","Or paste text")}<textarea id="sh-t" rows="5" style="${mono}" placeholder="${T("النص اللي عايز بصمته","The text you want to fingerprint")}"></textarea></label>
    <div class="grid">
      <label>${T("الخوارزمية","Algorithm")}<select id="sh-a"><option>SHA-256</option><option>SHA-512</option><option>SHA-384</option><option>SHA-1</option></select></label>
      <label>${T("البصمة للمقارنة (اختياري)","Compare with a checksum (optional)")}<input id="sh-c" style="${mono}" placeholder="e3b0c442..."></label>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="sh-go">${T("احسب البصمة","Compute the checksum")}</button>
      <button type="button" id="sh-copy">${T("انسخ","Copy")}</button>
      <button type="button" id="sh-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="sh-msg"></div>${outBox("sh-out")}
    ${note(T("البصمة بتتحسب بمحرك التشفير اللي جوه المتصفح، والملف بيتقرأ من جهازك ومش بيتعمل له رفع. قارن البصمة باللي الناشر مديهالك عشان تتأكد إن الملف ما اتغيّرش.","The checksum is computed by the browser's own crypto engine, and the file is read on your device without any upload. Compare the result with the one the publisher gave you to be sure the file has not changed."))}`;
  const msg=say(el,"sh-msg"),out=$("#sh-out",el);
  const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  const norm=s=>s.toLowerCase().replace(/^0x/,"").replace(/[^0-9a-f]/g,"");
  $("#sh-go",el).onclick=async()=>{
    try{
      const algo=$("#sh-a",el).value,file=$("#sh-f",el).files[0],txt=$("#sh-t",el).value;
      let buf=null;
      if(file)buf=await file.arrayBuffer();
      else if(txt)buf=new TextEncoder().encode(txt).buffer;
      else throw new Error(T("اختار ملف أو الصق نص الأول.","Choose a file or paste some text first."));
      if(!(window.crypto&&crypto.subtle))throw new Error(T("المتصفح مش بيدّي حساب آمن على الصفحة دي. افتحها على HTTPS.","This browser gives no secure hashing here. Open the page over HTTPS."));
      const h=hex(await crypto.subtle.digest(algo,buf));
      out.textContent=`${algo}: ${h}\n${T("الحجم","Size")}: ${human(buf.byteLength)}`;
      const want=norm($("#sh-c",el).value);
      if(want){ if(want===h)msg(T("البصمة مطابقة.","The checksum matches."),"ok");
                else msg(T("البصمة مش مطابقة.","The checksum does not match."),"err"); }
      else msg(T("تم الحساب.","Done."),"ok");
    }catch(e){msg(e.message,"err")}
  };
  $("#sh-copy",el).onclick=()=>{const t=(out.textContent||"").split("\n")[0].replace(/^[A-Za-z0-9-]+:\s*/,"");if(!t){msg(T("احسب البصمة الأول.","Compute the checksum first."),"err");return}copyText(t,msg)};
  $("#sh-clr",el).onclick=()=>{$("#sh-f",el).value="";$("#sh-t",el).value="";$("#sh-c",el).value="";out.textContent="";msg("")};
};

/* ------------------------------------------------------- 3. tar-extractor */
I["tar-extractor"]=el=>{
  el.className="stage live";
  el.innerHTML=`<label>${T("اختار ملف TAR أو TAR.GZ","Choose a .tar, .tar.gz or .tgz file")}<input type="file" id="tr-f" accept=".tar,.gz,.tgz,application/x-tar,application/gzip"></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="tr-go">${T("اقرأ الملف","Read the archive")}</button>
      <button type="button" id="tr-all" disabled>${T("نزّل المختار","Download the selected")}</button>
      <button type="button" id="tr-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="tr-msg"></div><div id="tr-list" style="margin-top:12px"></div><div class="outs" id="tr-out"></div>
    ${note(T("بيقرأ أرشيف TAR العادي و TAR المضغوط بـ gzip، ويعرض الملفات اللي جواه وتقدر تنزّل اللي تختاره. الفك بيتم على جهازك، والملف مش بيتعمل له رفع.","Reads plain TAR archives and gzip-compressed ones, lists what is inside, and lets you download the files you pick. Unpacking happens on your device, and nothing is uploaded."))}`;
  const msg=say(el,"tr-msg"),list=$("#tr-list",el),outs=$("#tr-out",el);
  let entries=[],bytes=null;
  const dec=new TextDecoder("utf-8");
  const str=(u8,s,l)=>{let e=s;while(e<s+l&&u8[e])e++;return dec.decode(u8.subarray(s,e))};
  const octal=(u8,s,l)=>{const t=str(u8,s,l).replace(/\0/g,"").trim();return t?parseInt(t,8)||0:0};
  const entrySize=(u8,o)=>{ if(u8[o+124]&0x80){let n=0;for(let i=o+128;i<o+136;i++)n=n*256+u8[i];return n} return octal(u8,o+124,12) };
  const parseTar=u8=>{
    const out=[];let o=0,longName=null,paxName=null;
    while(o+512<=u8.length){
      let zero=true;for(let i=o;i<o+512;i++){if(u8[i]){zero=false;break}}
      if(zero)break;
      const name=str(u8,o,100),prefix=str(u8,o+345,155),type=String.fromCharCode(u8[o+156]||48),sz=entrySize(u8,o),ds=o+512;
      if(type==="L"){longName=str(u8,ds,sz).replace(/\0[\s\S]*$/,"")}
      else if(type==="x"||type==="g"){const m=/path=([^\n]*)/.exec(str(u8,ds,sz));if(m)paxName=m[1]}
      else{
        let nm=paxName||longName||(prefix?prefix+"/"+name:name);
        nm=nm.replace(/\0[\s\S]*$/,"");
        paxName=null;longName=null;
        if(nm)out.push({name:nm,size:type==="5"?0:sz,dir:type==="5",start:ds});
        if(out.length>20000)break;
      }
      o=ds+Math.ceil(sz/512)*512;
    }
    return out};
  $("#tr-go",el).onclick=async()=>{
    try{
      outs.innerHTML="";list.innerHTML="";$("#tr-all",el).disabled=true;entries=[];
      const f=$("#tr-f",el).files[0];
      if(!f)throw new Error(T("اختار ملف أرشيف الأول.","Choose an archive first."));
      let buf=new Uint8Array(await f.arrayBuffer());
      if(buf[0]===0x1f&&buf[1]===0x8b){
        if(typeof DecompressionStream==="undefined")throw new Error(T("المتصفح ده مش بيفك gzip لوحده. فك الضغط عندك وارفع ملف TAR.","This browser cannot unzip gzip here. Unzip it yourself and pick the .tar file."));
        const st=new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
        buf=new Uint8Array(await new Response(st).arrayBuffer());
      }
      bytes=buf;
      entries=parseTar(buf);
      if(!entries.length)throw new Error(T("الملف ده مش أرشيف TAR، أو إنه فاضي.","That file is not a TAR archive, or it is empty."));
      list.innerHTML=`<p style="font-size:.9rem;color:var(--mute);margin:0 0 8px">${T("الملفات جوه الأرشيف","Files in the archive")}: ${entries.length}</p>`+
        entries.map((e,i)=>`<label style="display:flex;gap:8px;align-items:center;font-size:.9rem;padding:4px 0"><input type="checkbox" data-i="${i}" ${e.dir?"disabled":"checked"}> <span style="flex:1;word-break:break-all;${mono}">${E(e.name)}</span><span style="color:var(--mute);white-space:nowrap">${e.dir?T("مجلد","folder"):human(e.size)}</span></label>`).join("");
      $("#tr-all",el).disabled=false;
      msg(entries.length===1?T("اتقرأ ملف واحد.","Read one file."):T("اتقرأ "+entries.length+" ملف.","Read "+entries.length+" files."),"ok");
    }catch(e){msg(e.message,"err")}
  };
  $("#tr-all",el).onclick=()=>{
    try{
      outs.innerHTML="";
      const picked=[...list.querySelectorAll('input[type=checkbox]')].filter(b=>b.checked&&!b.disabled).map(b=>entries[+b.dataset.i]);
      if(!picked.length)throw new Error(T("اختار ملف واحد على الأقل.","Pick at least one file."));
      for(const e of picked){
        const name=e.name.split("/").pop()||"file";
        save(name,new Blob([bytes.subarray(e.start,e.start+e.size)]));
      }
      msg(picked.length===1?T("اتنزّل ملف واحد.","Downloaded one file."):T("اتنزّل "+picked.length+" ملف.","Downloaded "+picked.length+" files."),"ok");
    }catch(e){msg(e.message,"err")}
  };
  $("#tr-clr",el).onclick=()=>{$("#tr-f",el).value="";list.innerHTML="";outs.innerHTML="";entries=[];bytes=null;$("#tr-all",el).disabled=true;msg("")};
};

/* ------------------------------------------------------- 4. whatsapp-link */
I["whatsapp-link"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div class="grid">
      <label>${T("كود الدولة","Country code")}<input id="wa-cc" value="20" inputmode="numeric" style="${mono}"></label>
      <label>${T("رقم الموبايل","Phone number")}<input id="wa-n" inputmode="tel" style="${mono}" placeholder="1001234567"></label>
    </div>
    <label style="display:grid;gap:6px;margin-top:10px">${T("الرسالة (اختياري)","Message (optional)")}
      <textarea id="wa-t" rows="4" dir="auto" placeholder="${T("الرسالة اللي هتتكتب لوحدها في الشات","The message that will be typed into the chat")}"></textarea></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button type="button" id="wa-go">${T("اعمل الرابط","Build the link")}</button>
      <button type="button" id="wa-copy">${T("انسخ","Copy")}</button>
      <button type="button" id="wa-open">${T("افتح واتساب","Open WhatsApp")}</button>
      <button type="button" id="wa-clr">${T("مسح","Clear")}</button>
    </div>
    <div id="wa-msg"></div>${outBox("wa-out")}
    ${note(T("بتبني رابط wa.me اللي بيفتح شات مع الرقم، ولو كتبت رسالة بتظهر جاهزة في خانة الكتابة ومش بتتبعت لوحدها. الرقم والرسالة بيتجهزوا على جهازك ومش بيتبعتوا لأي مكان من عندنا.","Builds the wa.me link that opens a chat with that number. If you add a message it appears ready in the text box and is never sent on its own. The number and the message are put together on your device and are not sent anywhere by us."))}`;
  const msg=say(el,"wa-msg"),out=$("#wa-out",el);
  let link="";
  const build=()=>{
    const cc=($("#wa-cc",el).value||"").replace(/\D/g,"");
    let n=($("#wa-n",el).value||"").replace(/\D/g,"").replace(/^0+/,"");
    const txt=$("#wa-t",el).value||"";
    if(!n){msg(T("اكتب رقم الموبايل الأول.","Type the phone number first."),"err");return null}
    const full=cc+n;
    if(full.length<8||full.length>15){msg(T("الرقم لازم يكون بين 8 و15 رقم مع كود الدولة.","The number has to be 8 to 15 digits with the country code."),"err");return null}
    link="https://wa.me/"+full+(txt?"?text="+encodeURIComponent(txt):"");
    out.textContent=link;
    msg(T("تم.","Done."),"ok");
    return link};
  $("#wa-go",el).onclick=build;
  $("#wa-copy",el).onclick=()=>{const l=link||build();if(l)copyText(l,msg)};
  $("#wa-open",el).onclick=()=>{const l=link||build();if(l)window.open(l,"_blank","noopener")};
  $("#wa-clr",el).onclick=()=>{$("#wa-n",el).value="";$("#wa-t",el).value="";out.textContent="";link="";msg("")};
};
})();
