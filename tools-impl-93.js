/* piclabs tools - batch 93: email breach checker.
   Original code, MIT. The only thing that leaves the device is the address the user asks
   about, sent to the free XposedOrNot API; nothing is stored or logged. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const API="https://api.xposedornot.com/v1/breach-analytics?email=";
const FEED="data/breaches-latest.json";

const XD={"Email addresses":"عناوين بريد إلكتروني","Passwords":"كلمات مرور","Names":"أسماء","Phone numbers":"أرقام هواتف",
"Physical addresses":"عناوين سكن","Dates of birth":"تواريخ ميلاد","Usernames":"أسماء مستخدمين","IP addresses":"عناوين IP",
"Geographic locations":"مواقع جغرافية","Genders":"النوع","Social media profiles":"حسابات سوشيال","Employers":"جهات عمل",
"Job titles":"مسميات وظيفية","Education levels":"مستوى تعليمي","Salaries":"رواتب","Photos":"صور","Credit cards":"بطاقات ائتمان",
"Bank account numbers":"أرقام حسابات بنكية","Nationalities":"جنسيات","Passport numbers":"أرقام جوازات","Spoken languages":"لغات",
"Security questions and answers":"أسئلة أمان وأجوبتها","Support tickets":"تذاكر دعم","Personal health data":"بيانات صحية",
"Auth tokens":"توكنات دخول","Device information":"بيانات أجهزة","Purchase history":"سجل مشتريات","Website activity":"نشاط على المواقع",
"Time zones":"مناطق زمنية","Places of birth":"أماكن الميلاد","Ages":"أعمار","Marital statuses":"حالة اجتماعية","Interests":"اهتمامات",
"PINs":"أرقام سرية","Display names":"أسماء معروضة","Astrological signs":"أبراج","Avatars":"صور رمزية","Vehicle registration numbers":"أرقام لوحات سيارات","Browser user agents":"بيانات المتصفح","Titles":"ألقاب","Government issued IDs":"أرقام هوية حكومية","Partial government issued IDs":"أرقام هوية جزئية","Financial transactions":"معاملات مالية","Purchases":"مشتريات","Social media profiles":"حسابات سوشيال","Partial credit card data":"بيانات بطاقة جزئية","Credit card CVV":"رمز تحقق البطاقة","Bank account numbers":"أرقام حسابات بنكية","Tax records":"سجلات ضريبية","Insurance records":"سجلات تأمين","Criminal records":"سجلات جنائية","Religion":"ديانة","Political views":"آراء سياسية","Sexual orientation":"توجه جنسي","Health insurance information":"بيانات تأمين صحي","Medical records":"سجلات طبية","Recovery email addresses":"إيميلات استرجاع","Password hints":"تلميحات كلمة السر","Security questions and answers":"أسئلة أمان وأجوبتها","Usernames and passwords":"أسماء مستخدمين وكلمات مرور","Email addresses and passwords":"إيميلات وكلمات مرور"};
const xd=v=>isAr()?(XD[v]||v):v;

const num=n=>{
  n=Number(n)||0;
  if(n>=1e6)return (n/1e6).toFixed(n>=1e7?0:1).replace(/\.0$/,"")+T(" مليون","M");
  if(n>=1e3)return (n/1e3).toFixed(n>=1e4?0:1).replace(/\.0$/,"")+T(" ألف","K");
  return String(n);
};
const advice=(exposed)=>{
  const low=exposed.map(x=>x.toLowerCase());
  const has=p=>low.some(x=>x.indexOf(p)>-1);
  if(has("password"))return T("غيّر كلمة السر بتاعة الإيميل ده حالًا، وأي موقع تاني كنت مستخدم فيه نفس الكلمة. وشغّل التحقق بخطوتين.","Change this account's password now, and every other site where you reused it. Turn on two-factor authentication.");
  if(has("card")||has("bank"))return T("تابع كشف الحساب والبطاقة، وبلّغ البنك لو شفت أي عملية مش عارفها.","Watch your statements and card, and tell the bank about anything you do not recognise.");
  if(has("phone")||has("address"))return T("خلي بالك من مكالمات ورسايل التصيّد اللي بتعرف اسمك وعنوانك، ومتديش أكواد لحد.","Expect phishing calls and messages that know your name and address, and never give out codes.");
  return T("متستخدمش نفس كلمة السر في أكتر من موقع، وشغّل التحقق بخطوتين على الإيميل ده.","Do not reuse one password across sites, and turn on two-factor authentication for this address.");
};

I["breach-checker"]=el=>{
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("إيميل أو أكتر — واحد في كل سطر (بحد أقصى 3)","One email address per line (up to 3)")}
      <textarea id="bc-in" rows="3" dir="ltr" autocomplete="off" spellcheck="false" placeholder="you@example.com" style="font-family:ui-monospace,monospace"></textarea></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button type="button" id="bc-go" style="justify-self:start">${T("افحص الإيميل","Check the address")}</button>
      <span id="bc-msg" style="font-size:.85rem;color:var(--mute)"></span>
    </div>
    <div id="bc-out" style="display:grid;gap:12px"></div>
    <p style="margin:0;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);font-size:.82rem;line-height:1.6">
      <b>${T("الخصوصية:","Privacy:")}</b> ${T("الإيميل اللي بتكتبه بيتبعت لقاعدة بيانات الاختراقات XposedOrNot عشان يتم فحصه — ومفيش أي حاجة تانية بتسيب جهازك. إحنا مش بنحفظ الإيميل ولا بنسجّله، والفحص بيتم لحظة ما تدوس الزرار بس.","The address you type is sent to the XposedOrNot breach database to be checked, and nothing else leaves your device. We do not store or log the address, and the check runs only when you press the button.")}
    </p>
  `)}
  ${card(`
    <div style="display:flex;gap:10px;justify-content:space-between;align-items:baseline;flex-wrap:wrap">
      <b>${T("أحدث الاختراقات المعلنة","Latest breaches")}</b>
      <span id="bc-upd" style="color:var(--mute);font-size:.8rem"></span>
    </div>
    <div id="bc-latest" style="display:grid;gap:8px"><p style="margin:0;color:var(--mute);font-size:.85rem">${T("بيتحمّل…","Loading…")}</p></div>
    ${note(T("قائمة بأحدث الاختراقات المعلنة علنًا، بتتحدّث يوميًا من نفس المصدر. بتظهر هنا حتى لو الإيميل اللي فحصته سليم.","The most recently reported public breaches, refreshed daily from the same source. It shows even when the address you checked is clean."))}
  `)}
  ${card(`
    <div style="display:flex;gap:10px;justify-content:space-between;align-items:baseline;flex-wrap:wrap">
      <b>${T("أكبر اختراقات 2026","Biggest breaches of 2026")}</b>
      <span id="bc-big-upd" style="color:var(--mute);font-size:.8rem"></span>
    </div>
    <div id="bc-big" style="display:grid;gap:8px"><p style="margin:0;color:var(--mute);font-size:.85rem">${T("بيتحمّل…","Loading…")}</p></div>
    <p style="margin:0;color:var(--mute);font-size:.82rem;line-height:1.6">${T("الأرقام دي حسب ما اتعلن علنًا وبتتغيّر مع التحديثات.","These counts are as publicly reported and can change as figures are updated.")} ${T("المصدر:","Source:")} <a href="https://hacked.com/breaches/statistics/largest-2026/" target="_blank" rel="noopener">hacked.com</a></p>
  `)}
  </div>`);

  const inp=$("#bc-in",el),go=$("#bc-go",el),out=$("#bc-out",el),msg=$("#bc-msg",el),latest=$("#bc-latest",el),upd=$("#bc-upd",el);

  /* ---------- latest breaches ---------- */
  (async()=>{
    try{
      const r=await fetch((window.PLROOT||"")+"/"+FEED,{cache:"no-cache"});
      if(!r.ok)throw new Error(r.status);
      const d=await r.json();
      if(!d||!d.items||!d.items.length)throw new Error("empty");
      upd.textContent=T("آخر تحديث ","Updated ")+(d.updated||"");
      latest.innerHTML=d.items.slice(0,8).map(x=>`
        <div style="display:grid;gap:3px;padding:9px 0;border-bottom:1px dashed var(--line)">
          <div style="display:flex;gap:8px;justify-content:space-between;align-items:baseline;flex-wrap:wrap">
            <b style="font-size:.92rem" dir="ltr">${E(x.d)}</b>
            <span style="color:var(--mute);font-size:.8rem">${E(x.dt)} &middot; ${E(num(x.r))} ${T("سجل","records")}</span>
          </div>
          <div style="font-size:.8rem;color:var(--mute)">${E((x.x||[]).slice(0,5).map(xd).join(" · "))}</div>
        </div>`).join("");
    }catch(e){
      latest.innerHTML=`<p style="margin:0;color:var(--mute);font-size:.85rem">${T("مش قادر أحمّل القائمة دلوقتي. جرّب تحديث الصفحة بعد شوية.","Could not load the list right now. Reload the page in a moment.")}</p>`;
      upd.textContent="";
    }
  })();

  /* ---------- biggest of 2026 ---------- */
  (async()=>{
    const box=$("#bc-big",el),up=$("#bc-big-upd",el);
    try{
      const r=await fetch((window.PLROOT||"")+"/data/breaches-2026-biggest.json",{cache:"no-cache"});
      if(!r.ok)throw new Error(r.status);
      const d=await r.json();
      if(!d||!d.items||!d.items.length)throw new Error("empty");
      up.textContent=T("آخر تحديث ","Updated ")+(d.updated||"");
      box.innerHTML=d.items.map((x,i)=>`
        <div style="display:flex;gap:10px;justify-content:space-between;align-items:baseline;padding:8px 0;border-bottom:1px dashed var(--line)">
          <span style="display:flex;gap:9px;align-items:baseline;min-width:0">
            <b style="color:var(--mute);font-size:.8rem;min-width:1.2em">${i+1}</b>
            <b style="font-size:.92rem" dir="ltr">${E(x.n)}</b>
          </span>
          <span style="color:var(--mute);font-size:.8rem;white-space:nowrap">${E(x.dt)} &middot; ${E(Number(x.r||0).toLocaleString("en-US"))} ${T("شخص","people")}</span>
        </div>`).join("");
    }catch(e){
      box.innerHTML=`<p style="margin:0;color:var(--mute);font-size:.85rem">${T("مش قادر أحمّل القائمة دلوقتي.","Could not load the list right now.")}</p>`;
      up.textContent="";
    }
  })();

  /* ---------- one address ---------- */
  const valid=s=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  const clean=txt=>String(txt||"").replace(/[<>&]/g,"");

  async function checkOne(email){
    let r, txt;
    try{
      r=await fetch(API+encodeURIComponent(email),{headers:{accept:"application/json"}});
      txt=await r.text();
    }catch(e){
      return {email,state:"offline"};
    }
    if(r.status===429)return {email,state:"busy"};
    let d=null;
    try{d=JSON.parse(txt)}catch(e){return {email,state:r.status===200?"busy":"error"}};
    if(d&&d.Error)return {email,state:"clean"};
    const det=(d&&d.ExposedBreaches&&d.ExposedBreaches.breaches_details)||null;
    if(!det){
      const site=(d&&d.BreachesSummary&&d.BreachesSummary.site)||"";
      const names=site.split(";").map(x=>x.trim()).filter(Boolean);
      return names.length?{email,state:"found",breaches:names.map(n=>({breach:n}))}:{email,state:"clean"};
    }
    return {email,state:"found",breaches:det.map(b=>({
      breach:b.breach,domain:b.domain,date:b.xposed_date,records:b.xposed_records,
      data:String(b.xposed_data||"").split(";").map(x=>x.trim()).filter(Boolean)
    }))};
  }

  const renderResult=res=>{
    if(res.state==="clean")return `<div style="display:grid;gap:4px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg)">
      <b dir="ltr" style="text-align:start">${E(res.email)}</b>
      <span style="color:var(--ok,#0b7a4b);font-size:.92rem;font-weight:600">${T("مفيش اختراق معروف للإيميل ده ✓","Not found in any known breach ✓")}</span>
      <span style="color:var(--mute);font-size:.82rem">${T("ده مش ضمان إن الإيميل آمن — بس معناه إنه مش ظاهر في أي اختراق معلن لحد دلوقتي.","That is not a guarantee the address is safe, only that it does not appear in a publicly reported breach so far.")}</span></div>`;
    if(res.state==="busy")return `<div style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg)"><b dir="ltr">${E(res.email)}</b><div style="color:var(--mute);font-size:.85rem;margin-top:4px">${T("خدمة الفحص مشغولة دلوقتي (طلبات كتير). استنى دقيقة وجرّب تاني.","The checking service is busy right now (too many requests). Wait a minute and try again.")}</div></div>`;
    if(res.state==="offline")return `<div style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg)"><b dir="ltr">${E(res.email)}</b><div style="color:var(--mute);font-size:.85rem;margin-top:4px">${T("مش قادر أوصل لخدمة الفحص. اتأكد من الإنترنت وجرّب تاني.","Could not reach the checking service. Check your connection and try again.")}</div></div>`;
    const bs=res.breaches||[];
    const exposedAll=[...new Set(bs.flatMap(b=>b.data||[]))];
    const rows=bs.slice(0,12).map(b=>`
      <div style="display:grid;gap:2px;padding:8px 0;border-bottom:1px dashed var(--line)">
        <div style="display:flex;gap:8px;justify-content:space-between;align-items:baseline;flex-wrap:wrap">
          <b style="font-size:.9rem" dir="ltr">${E(b.breach||b.domain||"")}</b>
          <span style="color:var(--mute);font-size:.8rem">${E(b.date||"")}${b.records?" &middot; "+E(num(b.records))+" "+T("سجل","records"):""}</span>
        </div>
        ${b.data&&b.data.length?`<div style="font-size:.8rem;color:var(--mute)">${E(b.data.map(xd).join(" · "))}</div>`:""}
      </div>`).join("");
    return `<div style="display:grid;gap:10px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg)">
      <div style="display:flex;gap:10px;justify-content:space-between;align-items:baseline;flex-wrap:wrap">
        <b dir="ltr" style="text-align:start">${E(res.email)}</b>
        <span style="color:var(--err,#b3261e);font-weight:700;font-size:.9rem">${T("ظهر في "+bs.length+" اختراق","Found in "+bs.length+" breaches")}</span>
      </div>
      ${exposedAll.length?`<div style="font-size:.85rem"><b>${T("اللي اتسرّب:","What was exposed:")}</b> ${E(exposedAll.map(xd).join(" · "))}</div>`:""}
      <div>${rows}</div>
      ${bs.length>12?`<div style="color:var(--mute);font-size:.8rem">${T("وفيه "+(bs.length-12)+" اختراق كمان.","and "+(bs.length-12)+" more.")}</div>`:""}
      <div style="font-size:.85rem;line-height:1.6"><b>${T("اعمل إيه:","What to do:")}</b> ${advice(exposedAll)}</div>
    </div>`;
  };

  go.addEventListener("click",async()=>{
    const list=[...new Set(inp.value.split(/[\s,;]+/).map(x=>x.trim().toLowerCase()).filter(Boolean))].slice(0,3);
    if(!list.length){msg.textContent=T("اكتب إيميل الأول.","Type an address first.");return}
    const bad=list.filter(x=>!valid(x));
    if(bad.length){msg.textContent=T("إيميل مش صحيح: ","Not a valid address: ")+bad.join(", ");return}
    msg.textContent="";
    go.disabled=true;
    out.innerHTML=`<p style="margin:0;color:var(--mute);font-size:.88rem">${T("بيفحص…","Checking…")}</p>`;
    const results=[];
    for(let i=0;i<list.length;i++){
      results.push(await checkOne(list[i]));
      if(i<list.length-1)await new Promise(r=>setTimeout(r,1200));
    }
    out.innerHTML=results.map(renderResult).join("");
    go.disabled=false;
    inp.value="";
  });
  inp.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();go.click()}});
};
})();
