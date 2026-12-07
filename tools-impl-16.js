/* piclabs tools - batch 16: Hijri <-> Gregorian date converter (Umm al-Qura) */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const HMONTHS=[["Muharram","محرم"],["Safar","صفر"],["Rabi' al-Awwal","ربيع الأول"],["Rabi' al-Thani","ربيع الآخر"],["Jumada al-Ula","جمادى الأولى"],["Jumada al-Akhirah","جمادى الآخرة"],["Rajab","رجب"],["Sha'ban","شعبان"],["Ramadan","رمضان"],["Shawwal","شوال"],["Dhu al-Qi'dah","ذو القعدة"],["Dhu al-Hijjah","ذو الحجة"]];
const GMONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const GMONTHAR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const WDEN=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const WDAR=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
const pad=n=>String(n).padStart(2,"0");
const noon=(y,m,d)=>new Date(Date.UTC(y,m-1,d,12));            /* m is 1-based */
const iso=dt=>`${dt.getUTCFullYear()}-${pad(dt.getUTCMonth()+1)}-${pad(dt.getUTCDate())}`;
const HF=(()=>{try{return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn",{timeZone:"UTC",year:"numeric",month:"numeric",day:"numeric"})}catch(e){return null}})();
const hijriOf=dt=>{
  if(!HF)return null;
  const p=HF.formatToParts(dt).reduce((a,x)=>(a[x.type]=x.value,a),{});
  const y=+p.year,m=+p.month,d=+p.day;
  return y&&m&&d?{y,m,d}:null;
};
/* tabular estimate, only used as the starting point of the search below */
const jdFromHijri=(y,m,d)=>Math.floor((11*y+3)/30)+354*y+30*m-Math.floor((m-1)/2)+d+1948440-385;
const fromJD=jd=>new Date(Math.round((jd-2440588)*864e5));
const gregOfHijri=(y,m,d)=>{
  if(!HF)return null;
  const est=fromJD(jdFromHijri(y,m,d));
  for(let i=-45;i<=45;i++){
    const t=new Date(est.getTime()+i*864e5),h=hijriOf(t);
    if(h&&h.y===y&&h.m===m&&h.d===d)return t;
  }
  return null;
};
const todayUTC=()=>{const n=new Date();return noon(n.getFullYear(),n.getMonth()+1,n.getDate())};
const probe=hijriOf(noon(2026,6,16));                            /* 1 Muharram 1448 = 16 June 2026 (Umm al-Qura) */
const SUPPORTED=!!(probe&&probe.y===1448&&probe.m===1&&probe.d===1);
const BTN="font:inherit;font-weight:600;padding:8px 12px;border:0;border-radius:9px;cursor:pointer;white-space:nowrap;box-shadow:none";

I["hijri-date-converter"]=el=>{
  const t0=todayUTC(),h0=hijriOf(t0)||{y:1448,m:1,d:1};
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:14px">
    <div id="seg" role="group" aria-label="Direction" style="display:inline-flex;gap:6px;background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:4px;justify-self:start;max-width:100%">
     <button type="button" id="mg" class="on">Gregorian → Hijri</button>
     <button type="button" id="mh">Hijri → Gregorian</button>
    </div>
    <div id="gw"><label>Gregorian date<input id="gd" type="date" value="${iso(t0)}"></label></div>
    <div id="hw" hidden><div class="grid">
     <label>Day<select id="hd">${Array.from({length:30},(_,i)=>`<option${i+1===h0.d?" selected":""}>${i+1}</option>`).join("")}</select></label>
     <label>Month<select id="hm">${HMONTHS.map((m,i)=>`<option value="${i+1}"${i+1===h0.m?" selected":""}>${i+1} — ${isAr()?m[1]:m[0]}</option>`).join("")}</select></label>
     <label>Year<input id="hy" type="number" inputmode="numeric" min="1300" max="1500" step="1" value="${h0.y}"></label>
    </div></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" id="today">Today</button><button type="button" id="copy">Copy the result</button></div>
   </div>
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:10px">
    <dl class="res2">
     <div><dt>Hijri date</dt><dd id="rh" style="font-size:1.3rem;word-break:normal">—</dd></div>
     <div><dt>Gregorian date</dt><dd id="rg" style="font-size:1.3rem;word-break:normal">—</dd></div>
    </dl>
    <p id="har" dir="rtl" style="margin:0;font-size:1.3rem;font-weight:600">—</p>
    <p id="meta" style="margin:0;color:var(--mute)"><span id="wd"></span> · <span id="isod"></span> · <b id="df">0</b> <span id="dfl">days from today</span></p>
    <p class="msg" id="m" style="margin:0" hidden></p>
   </div>
   <p style="margin:0;color:var(--mute);font-size:.9rem">Umm al-Qura is the calendar Saudi Arabia uses for official dates. A local moon sighting can start a month a day earlier or later.</p>
  </div>`;
  const gd=$("#gd",el),hd=$("#hd",el),hm=$("#hm",el),hy=$("#hy",el);
  const rh=$("#rh",el),rg=$("#rg",el),har=$("#har",el),wd=$("#wd",el),isod=$("#isod",el),df=$("#df",el),dfl=$("#dfl",el),msg=$("#m",el);
  const mg=$("#mg",el),mh=$("#mh",el);
  const NOTE=SUPPORTED?"":"This browser's calendar may differ by a day from the official Umm al-Qura calendar.";
  const say=s=>{const t=s||NOTE;msg.textContent=t;msg.hidden=!t};
  let mode="g",last="";
  const paint=()=>{
    [[mg,mode==="g"],[mh,mode==="h"]].forEach(([b,on])=>{
      b.style.cssText=BTN+`;background:${on?"var(--brand)":"transparent"};color:${on?"var(--brand-ink)":"var(--ink)"}`;
      b.classList.toggle("on",on);
    });
  };
  const fill=dt=>{
    const h=hijriOf(dt);
    if(!h){say("This browser cannot read the Umm al-Qura calendar.");return}
    const mon=HMONTHS[h.m-1]||["",""];
    const ar=isAr(),m0=ar?mon[1]:mon[0],ah=ar?"هـ":"AH",gm=ar?GMONTHAR[dt.getUTCMonth()]:GMONTHS[dt.getUTCMonth()];
    last=`${h.d} ${m0} ${h.y} ${ah} · ${dt.getUTCDate()} ${gm} ${dt.getUTCFullYear()}`;
    har.hidden=false;meta.hidden=false;
    rh.textContent=`${h.d} ${m0} ${h.y} ${ah}`;
    rg.textContent=`${dt.getUTCDate()} ${gm} ${dt.getUTCFullYear()}`;
    har.textContent=`${WDAR[dt.getUTCDay()]} ${h.d} ${mon[1]} ${h.y} هـ`;
    wd.textContent=ar?WDAR[dt.getUTCDay()]:WDEN[dt.getUTCDay()];
    isod.textContent=iso(dt);
    const days=Math.round((dt.getTime()-t0.getTime())/864e5);
    df.textContent=String(Math.abs(days));
    dfl.textContent=PLT(days===0?"days from today":days>0?"days ahead":"days ago",days===0?"يوم من اليوم":days>0?"يوم في المستقبل":"يوم مضت");
  };
  const clear=()=>{rh.textContent=rg.textContent=har.textContent="—";wd.textContent="";isod.textContent="";df.textContent="";dfl.textContent="";last="";har.hidden=true;meta.hidden=true};
  const run=()=>{
    say("");
    if(mode==="g"){
      const v=gd.value;
      if(!v){clear();say("Pick a Gregorian date to see the Hijri date.");return}
      const p=v.split("-").map(Number);
      if(!p[0]||!p[1]||!p[2]){say("Check the day, month and year.");return}
      fill(noon(p[0],p[1],p[2]));
      return;
    }
    const d=+hd.value,mm=+hm.value,y=Math.round(+hy.value);
    if(!(d>=1&&d<=30&&mm>=1&&mm<=12&&y>=1)){say("Check the day, month and year.");return}
    const g=gregOfHijri(y,mm,d);
    if(!g){clear();say("That date doesn't exist in the Umm al-Qura calendar. Try 29, or the next month.");return}
    fill(g);
  };
  const setMode=m=>{
    mode=m;paint();
    $("#gw",el).hidden=m!=="g";
    $("#hw",el).hidden=m!=="h";
    if(m==="h"){
      const t=hijriOf(t0);
      if(t){hd.value=String(t.d);hm.value=String(t.m);hy.value=String(t.y)}
    }
    run();
  };
  mg.addEventListener("click",()=>setMode("g"));
  mh.addEventListener("click",()=>setMode("h"));
  [gd,hd,hm,hy].forEach(n=>{n.addEventListener("input",run);n.addEventListener("change",run)});
  $("#today",el).addEventListener("click",()=>{
    if(mode==="g")gd.value=iso(t0);
    else{const t=hijriOf(t0);if(t){hd.value=String(t.d);hm.value=String(t.m);hy.value=String(t.y)}}
    run();
  });
  $("#copy",el).addEventListener("click",async()=>{
    if(!last){say("Nothing to copy yet.");return}
    try{await navigator.clipboard.writeText(last);say("Copied.");return}catch(e){}
    const ta=document.createElement("textarea");ta.value=last;ta.setAttribute("readonly","");
    ta.style.cssText="position:fixed;top:0;left:0;opacity:0";
    document.body.append(ta);ta.select();
    let ok=false;try{ok=document.execCommand("copy")}catch(e){}
    ta.remove();
    say(ok?"Copied.":"Could not copy. Select the date and copy it yourself.");
  });
  paint();
  run();
};
})();
