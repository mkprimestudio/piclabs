/* piclabs tools - batch 22: prayer times, Arabic tafqeet, IBAN checker, zakat calculator */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const pad2=n=>String(n).padStart(2,"0");

/* ============================================================
   1. Prayer times
   Astronomical method as in batoulapps/adhan-js (MIT): solar
   declination + equation of time, then hour angles per prayer.
   ============================================================ */
const RAD=Math.PI/180;
const dsin=d=>Math.sin(d*RAD),dcos=d=>Math.cos(d*RAD),dtan=d=>Math.tan(d*RAD);
const dasin=x=>Math.asin(Math.max(-1,Math.min(1,x)))/RAD,dacos=x=>Math.acos(Math.max(-1,Math.min(1,x)))/RAD;
const datan=x=>Math.atan(x)/RAD;
const fixAngle=a=>{a=a-360*Math.floor(a/360);return a<0?a+360:a};
const fixHour=a=>{a=a-24*Math.floor(a/24);return a<0?a+24:a};
const CITIES=[
["القاهرة","Cairo",30.0444,31.2357,"Africa/Cairo"],
["الإسكندرية","Alexandria",31.2001,29.9187,"Africa/Cairo"],
["الجيزة","Giza",30.0131,31.2089,"Africa/Cairo"],
["المنصورة","Mansoura",31.0409,31.3785,"Africa/Cairo"],
["طنطا","Tanta",30.7865,31.0004,"Africa/Cairo"],
["الزقازيق","Zagazig",30.5877,31.5020,"Africa/Cairo"],
["الإسماعيلية","Ismailia",30.5965,32.2715,"Africa/Cairo"],
["بورسعيد","Port Said",31.2653,32.3019,"Africa/Cairo"],
["السويس","Suez",29.9668,32.5498,"Africa/Cairo"],
["دمياط","Damietta",31.4165,31.8133,"Africa/Cairo"],
["كفر الشيخ","Kafr El Sheikh",31.1107,30.9388,"Africa/Cairo"],
["دمنهور","Damanhour",31.0341,30.4682,"Africa/Cairo"],
["بني سويف","Beni Suef",29.0661,31.0994,"Africa/Cairo"],
["الفيوم","Fayoum",29.3084,30.8428,"Africa/Cairo"],
["المنيا","Minya",28.1099,30.7503,"Africa/Cairo"],
["أسيوط","Asyut",27.1809,31.1837,"Africa/Cairo"],
["سوهاج","Sohag",26.5591,31.6957,"Africa/Cairo"],
["قنا","Qena",26.1551,32.7160,"Africa/Cairo"],
["الأقصر","Luxor",25.6872,32.6396,"Africa/Cairo"],
["أسوان","Aswan",24.0889,32.8998,"Africa/Cairo"],
["الغردقة","Hurghada",27.2579,33.8116,"Africa/Cairo"],
["شرم الشيخ","Sharm El Sheikh",27.9158,34.3300,"Africa/Cairo"],
["مرسى مطروح","Marsa Matrouh",31.3543,27.2373,"Africa/Cairo"],
["الرياض","Riyadh",24.7136,46.6753,"Asia/Riyadh"],
["جدة","Jeddah",21.4858,39.1925,"Asia/Riyadh"],
["مكة المكرمة","Makkah",21.3891,39.8579,"Asia/Riyadh"],
["المدينة المنورة","Madinah",24.5247,39.5692,"Asia/Riyadh"],
["دبي","Dubai",25.2048,55.2708,"Asia/Dubai"],
["أبوظبي","Abu Dhabi",24.4539,54.3773,"Asia/Dubai"],
["الدوحة","Doha",25.2854,51.5310,"Asia/Qatar"],
["الكويت","Kuwait City",29.3759,47.9774,"Asia/Kuwait"],
["المنامة","Manama",26.2285,50.5860,"Asia/Bahrain"],
["مسقط","Muscat",23.5880,58.3829,"Asia/Muscat"],
["عمّان","Amman",31.9454,35.9284,"Asia/Amman"],
["بيروت","Beirut",33.8938,35.5018,"Asia/Beirut"],
["بغداد","Baghdad",33.3152,44.3661,"Asia/Baghdad"],
["الخرطوم","Khartoum",15.5007,32.5599,"Africa/Khartoum"],
["تونس","Tunis",36.8065,10.1815,"Africa/Tunis"],
["الجزائر","Algiers",36.7538,3.0588,"Africa/Algiers"],
["الرباط","Rabat",34.0209,-6.8416,"Africa/Casablanca"],
["طرابلس","Tripoli",32.8872,13.1913,"Africa/Tripoli"],
["لندن","London",51.5074,-0.1278,"Europe/London"],
["باريس","Paris",48.8566,2.3522,"Europe/Paris"],
["برلين","Berlin",52.5200,13.4050,"Europe/Berlin"],
["نيويورك","New York",40.7128,-74.0060,"America/New_York"]
];
const METHODS=[
["مصري","Egyptian",19.5,17.5,0],
["أم القرى","Umm al-Qura",18.5,0,90],
["رابطة العالم الإسلامي","Muslim World League",18,17,0]
];
const julian=(y,m,d)=>{if(m<=2){y-=1;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5};
const sunPos=jd=>{
  const d=jd-2451545.0;
  const g=fixAngle(357.529+0.98560028*d);
  const q=fixAngle(280.459+0.98564736*d);
  const L=fixAngle(q+1.915*dsin(g)+0.020*dsin(2*g));
  const e=23.439-0.00000036*d;
  const dec=dasin(dsin(e)*dsin(L));
  const RA=fixHour(Math.atan2(dcos(e)*dsin(L),dcos(L))/RAD/15);
  return {dec,eqt:q/15-RA};
};
/* returns {fajr,sunrise,dhuhr,asr,maghrib,isha} as UTC Dates, or null per time */
const prayerTimes=(y,m,d,lat,lng,fajrAngle,ishaAngle,ishaMinutes)=>{
  const jd=julian(y,m,d)-lng/(15*24);
  const {dec,eqt}=sunPos(jd);
  const noon=fixHour(12-eqt);
  const hourAngle=alt=>{
    const c=(-dsin(alt)-dsin(dec)*dsin(lat))/(dcos(dec)*dcos(lat));
    if(c>1||c<-1)return null;
    return dacos(c)/15;
  };
  const asrAlt=datan(1/(1+dtan(Math.abs(lat-dec))));
  const hRise=hourAngle(0.833), hFajr=hourAngle(fajrAngle);
  const cAsr=(dsin(asrAlt)-dsin(dec)*dsin(lat))/(dcos(dec)*dcos(lat));
  const hAsr=(cAsr>1||cAsr<-1)?null:dacos(cAsr)/15;
  const toDate=h=>{
    if(h===null||!isFinite(h))return null;
    /* h is local mean solar time at the longitude; shift to UTC */
    const base=Date.UTC(y,m-1,d,0,0,0);
    return new Date(base+Math.round((h-lng/15)*60)*60000);
  };
  const sunrise=toDate(hRise===null?null:noon-hRise);
  const sunset=toDate(hRise===null?null:noon+hRise);
  const fajr=toDate(hFajr===null?null:noon-hFajr);
  let isha=null;
  if(ishaMinutes){isha=sunset?new Date(sunset.getTime()+ishaMinutes*60000):null}
  else{const hi=hourAngle(ishaAngle);isha=hi===null?null:toDate(noon+hi)}
  return {fajr,sunrise,dhuhr:toDate(noon),asr:toDate(hAsr===null?null:noon+hAsr),maghrib:sunset,isha};
};
const fmtTime=(dt,tz)=>dt?new Intl.DateTimeFormat("en-GB",{timeZone:tz,hour:"2-digit",minute:"2-digit",hour12:false}).format(dt):"—";

I["prayer-times"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
     <label>City<select id="city">${CITIES.map((c,i)=>`<option value="${i}">${isAr()?c[0]:c[1]}</option>`).join("")}</select></label>
     <label>Calculation method<select id="method">${METHODS.map((m,i)=>`<option value="${i}">${isAr()?m[0]:m[1]}</option>`).join("")}</select></label>
     <label>Date<input id="date" type="date"></label>
    </div>
    <p id="st" style="margin:0;color:var(--mute)">Times are calculated on your device for the selected city.</p>
   </div>
   <div id="res" style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:10px"></div>
   <p id="next" style="margin:0;font-weight:600;color:var(--brand)"></p>
   <p style="margin:0;color:var(--mute);font-size:.85rem" id="note"></p>
  </div>`;
  const citySel=$("#city",el),methodSel=$("#method",el),dateIn=$("#date",el),res=$("#res",el),nextEl=$("#next",el),st=$("#st",el),note=$("#note",el);
  const today=new Date();
  dateIn.value=today.getFullYear()+"-"+pad2(today.getMonth()+1)+"-"+pad2(today.getDate());
  try{const s=localStorage.getItem("pl_prayer_city");if(s!==null&&CITIES[+s])citySel.value=s}catch(e){}
  const NAMES=[["الفجر","Fajr"],["الشروق","Sunrise"],["الظهر","Dhuhr"],["العصر","Asr"],["المغرب","Maghrib"],["العشاء","Isha"]];
  const KEYS=["fajr","sunrise","dhuhr","asr","maghrib","isha"];
  const build=()=>{
    const c=CITIES[+citySel.value],m=METHODS[+methodSel.value];
    const [y,mo,d]=(dateIn.value||"").split("-").map(Number);
    if(!y||!mo||!d){st.textContent=T("اختار تاريخ صحيح.","Pick a valid date.");return}
    const t=prayerTimes(y,mo,d,c[2],c[3],m[2],m[3],m[4]);
    res.innerHTML=KEYS.map((k,i)=>`<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:6px 0"><span>${isAr()?NAMES[i][0]:NAMES[i][1]}</span><b style="font-variant-numeric:tabular-nums">${fmtTime(t[k],c[4])}</b></div>`).join("");
    st.textContent=(isAr()?c[0]:c[1])+" · "+(isAr()?m[0]:m[1])+" · "+dateIn.value;
    const hiLat=!t.fajr||!t.isha;
    note.textContent=hiLat
      ?T("في خط العرض ده الشمس ما بتوصلش لزاوية الفجر أو العشاء في التاريخ ده، فالميعاد مش متاح. جرّب طريقة أم القرى (عشاء بعد المغرب بـ90 دقيقة).","At this latitude the sun does not reach the Fajr or Isha angle on this date, so that time is not available. Try the Umm al-Qura method (Isha 90 minutes after Maghrib).")
      :T("الحساب فلكي على الجهاز: زاوية الفجر والعشاء حسب الطريقة المختارة، والعصر على مذهب الشافعي (ظل مثل الشيء).","Calculated on your device: Fajr and Isha by the selected method's angles, Asr by the Shafi'i shadow ratio.");
    /* next prayer */
    const now=new Date();
    const isToday=dateIn.value===now.getFullYear()+"-"+pad2(now.getMonth()+1)+"-"+pad2(now.getDate());
    let nx=null,nxName="";
    if(isToday){
      for(let i=0;i<KEYS.length;i++){
        const when=t[KEYS[i]];
        if(when&&when.getTime()>now.getTime()&&KEYS[i]!=="sunrise"){nx=when;nxName=isAr()?NAMES[i][0]:NAMES[i][1];break}
      }
      if(!nx){
        const tm=new Date(now.getTime()+86400000);
        const t2=prayerTimes(tm.getFullYear(),tm.getMonth()+1,tm.getDate(),c[2],c[3],m[2],m[3],m[4]);
        if(t2.fajr){nx=t2.fajr;nxName=isAr()?"فجر بكرة":"Fajr tomorrow"}
      }
    }
    if(nx){
      const mins=Math.max(0,Math.round((nx.getTime()-now.getTime())/60000));
      const h=Math.floor(mins/60),mm=mins%60;
      const gap=T(
        h&&mm?"بعد "+h+" ساعة و"+mm+" دقيقة":h?"بعد "+h+" ساعة":mm?"بعد "+mm+" دقيقة":"دلوقتي",
        h&&mm?"in "+h+"h "+mm+"m":h?"in "+h+"h":mm?"in "+mm+"m":"now");
      nextEl.textContent=T("الصلاة الجاية: "+nxName+" "+gap+" ("+fmtTime(nx,c[4])+")","Next: "+nxName+" "+gap+" ("+fmtTime(nx,c[4])+")");
    }else nextEl.textContent="";
  };
  citySel.addEventListener("change",()=>{try{localStorage.setItem("pl_prayer_city",citySel.value)}catch(e){}build()});
  methodSel.addEventListener("change",build);
  dateIn.addEventListener("change",build);
  build();
  const iv=setInterval(build,60000);
  if(el.__cleanup)el.__cleanup.push(()=>clearInterval(iv));
};

/* ============================================================
   2. Arabic tafqeet - amount in words
   Arabic number-to-words following the grammar rules used by
   MohsenAlyafei/tafqit (MIT).
   ============================================================ */
const ONES=["","واحد","اثنان","ثلاثة","أربعة","خمسة","ستة","سبعة","ثمانية","تسعة"];
const TEENS=["عشرة","أحد عشر","اثنا عشر","ثلاثة عشر","أربعة عشر","خمسة عشر","ستة عشر","سبعة عشر","ثمانية عشر","تسعة عشر"];
const TENS=["","عشرة","عشرون","ثلاثون","أربعون","خمسون","ستون","سبعون","ثمانون","تسعون"];
const HUNDS=["","مئة","مئتان","ثلاثمئة","أربعمئة","خمسمئة","ستمئة","سبعمئة","ثمانمئة","تسعمئة"];
const joinW=a=>a.filter(Boolean).join(" و");
const under100=n=>{
  if(n<10)return ONES[n];
  if(n<20)return TEENS[n-10];
  const t=Math.floor(n/10),o=n%10;
  return o?ONES[o]+" و"+TENS[t]:TENS[t];
};
const under1000=n=>{
  const h=Math.floor(n/100),r=n%100;
  return joinW([HUNDS[h],under100(r)]);
};
const SCALES=[
 ["","", "ألف","ألفان","آلاف","ألفًا"],
 ["", "", "مليون","مليونان","ملايين","مليونًا"],
 ["", "", "مليار","ملياران","مليارات","مليارًا"],
 ["", "", "تريليون","تريليونان","تريليونات","تريليونًا"]
];
const scaleWord=(n,sc)=>{
  const s=SCALES[sc];
  if(n===1)return s[2];
  if(n===2)return s[3];
  const last=n%100;
  if(last>=3&&last<=10)return s[4];
  return s[5];
};
const intToWords=n=>{
  n=Math.floor(Math.abs(n));
  if(n===0)return "صفر";
  const groups=[];
  let rest=n;
  while(rest>0){groups.push(rest%1000);rest=Math.floor(rest/1000)}
  const parts=[];
  for(let i=groups.length-1;i>=0;i--){
    const g=groups[i];
    if(!g)continue;
    if(i===0)parts.push(under1000(g));
    else if(g===1)parts.push(scaleWord(1,i-1));
    else if(g===2)parts.push(scaleWord(2,i-1));
    else parts.push(under1000(g)+" "+scaleWord(g,i-1));
  }
  return joinW(parts);
};
const CURRENCIES=[
 ["EGP","جنيه مصري","جنيه","جنيهان","جنيهات","جنيهًا","قرش","قرشان","قروش","قرشًا"],
 ["SAR","ريال سعودي","ريال","ريالان","ريالات","ريالًا","هللة","هللتان","هللات","هللة"],
 ["AED","درهم إماراتي","درهم","درهمان","دراهم","درهمًا","فلس","فلسان","فلوس","فلسًا"],
 ["USD","دولار أمريكي","دولار","دولاران","دولارات","دولارًا","سنت","سنتان","سنتات","سنتًا"]
];
const unitWord=(n,one,two,few,many)=>{
  if(n===1)return one+" واحد";
  if(n===2)return two;
  const last=n%100;
  if(last>=3&&last<=10)return few;
  if(last>=11&&last<=99)return many;
  return one;
};
const tafqeet=(amount,cur)=>{
  const c=CURRENCIES.find(x=>x[0]===cur)||CURRENCIES[0];
  const fixed=Math.round(Math.abs(amount)*100);
  const pounds=Math.floor(fixed/100),piasters=fixed%100;
  const bits=[];
  const phrase=(n,one,two,few,many)=>n===1?one+" واحد":n===2?two:intToWords(n)+" "+unitWord(n,one,two,few,many);
  if(pounds>0)bits.push(phrase(pounds,c[2],c[3],c[4],c[5]));
  if(piasters>0)bits.push(phrase(piasters,c[6],c[7],c[8],c[9]));
  if(!bits.length)bits.push("صفر "+c[2]);
  return "فقط "+joinW(bits)+" لا غير";
};

I["arabic-tafqeet"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
     <label>Amount<input id="amt" type="text" inputmode="decimal" dir="ltr" placeholder="1250.50"></label>
     <label>Currency<select id="cur">${CURRENCIES.map(c=>`<option value="${c[0]}">${c[1]}</option>`).join("")}</select></label>
    </div>
    <p id="st" style="margin:0;color:var(--mute)">Write the amount in digits; the words appear below, ready for a cheque or an invoice.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" id="copy">Copy the words</button><button type="button" id="clear">Clear</button></div>
   </div>
   <div id="out" style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);font-size:1.15rem;line-height:1.9;display:none"></div>
  </div>`;
  const amt=$("#amt",el),cur=$("#cur",el),out=$("#out",el),st=$("#st",el);
  let last="";
  const run=()=>{
    const raw=amt.value.replace(/[^\d.]/g,"");
    if(!raw){out.style.display="none";st.textContent=T("اكتب المبلغ بالأرقام؛ الكلمات تظهر تحت.","Write the amount in digits; the words appear below.");last="";return}
    const n=parseFloat(raw);
    if(!isFinite(n)){out.style.display="none";st.textContent=T("المبلغ مش رقم صحيح.","That is not a valid amount.");last="";return}
    if(n>1e12){out.style.display="none";st.textContent=T("المبلغ كبير أوي.","That amount is too large.");last="";return}
    last=tafqeet(n,cur.value);
    out.textContent=last;out.style.display="block";out.dir="rtl";
    st.textContent=T("جاهز للنسخ.","Ready to copy.");
  };
  amt.addEventListener("input",run);
  cur.addEventListener("change",run);
  $("#clear",el).addEventListener("click",()=>{amt.value="";run();amt.focus()});
  $("#copy",el).addEventListener("click",async()=>{
    if(!last)return;
    let ok=false;try{await navigator.clipboard.writeText(last);ok=true}catch(e){}
    st.textContent=ok?T("اتنسخ.","Copied."):T("مش قادر أنسخ. حدد النص وانسخه بنفسك.","Could not copy. Select the text and copy it yourself.");
  });
  run();
};

/* ============================================================
   4. Zakat calculator
   Nisab 85 g gold or 595 g silver, 2.5% of zakatable wealth,
   the arithmetic used by mrabdussalam/zakat-calculator (MIT).
   ============================================================ */
I["zakat-calculator"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
     <label>Cash and bank balances<input id="z-cash" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Business goods and stock<input id="z-stock" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Money owed to you<input id="z-recv" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Debts due now<input id="z-debt" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Gold (grams)<input id="z-gold" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Gold price per gram<input id="z-goldp" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Silver (grams)<input id="z-silver" type="number" min="0" step="0.01" placeholder="0"></label>
     <label>Silver price per gram<input id="z-silverp" type="number" min="0" step="0.01" placeholder="0"></label>
    </div>
    <p id="z-st" style="margin:0;color:var(--mute)">Fill what you have; empty fields count as zero.</p>
   </div>
   <div id="z-res" style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:10px"></div>
   <p style="margin:0;color:var(--mute);font-size:.85rem">Zakat is due on wealth held for a full lunar year (hawl) and is 2.5% of what is above the nisab. This is an arithmetic aid, not a fatwa; ask a scholar about your case.</p>
  </div>`;
  const ids=["z-cash","z-stock","z-recv","z-debt","z-gold","z-goldp","z-silver","z-silverp"];
  const num=id=>{const v=parseFloat($("#"+id,el).value);return isFinite(v)&&v>0?v:0};
  const money=v=>v.toLocaleString("en-EG",{maximumFractionDigits:2});
  const run=()=>{
    const cash=num("z-cash"),stock=num("z-stock"),recv=num("z-recv"),debt=num("z-debt");
    const gold=num("z-gold"),goldp=num("z-goldp"),silver=num("z-silver"),silverp=num("z-silverp");
    const goldVal=gold*goldp,silverVal=silver*silverp;
    const assets=cash+stock+recv+goldVal+silverVal;
    const net=Math.max(0,assets-debt);
    /* the nisab needs a metal price; when both prices are filled the lower threshold is used */
    const goldNisab=goldp>0?85*goldp:null;
    const silverNisab=silverp>0?595*silverp:null;
    let nisab=null,basisText="";
    if(goldNisab!==null&&silverNisab!==null){
      if(silverNisab<=goldNisab){nisab=silverNisab;basisText=T("595 جرام فضة","595 g silver")}
      else{nisab=goldNisab;basisText=T("85 جرام ذهب","85 g gold")}
    }else if(silverNisab!==null){nisab=silverNisab;basisText=T("595 جرام فضة","595 g silver")}
    else if(goldNisab!==null){nisab=goldNisab;basisText=T("85 جرام ذهب","85 g gold")}
    const known=nisab!==null;
    const due=known&&net>=nisab?net*0.025:0;
    $("#z-res",el).innerHTML=`
      <div style="display:flex;justify-content:space-between"><span>${T("إجمالي المال الخاضع للزكاة","Total zakatable wealth")}</span><b>${money(assets)}</b></div>
      <div style="display:flex;justify-content:space-between"><span>${T("ديون مستحقة عليك","Debts due now")}</span><b>${debt>0?"− "+money(debt):money(0)}</b></div>
      <div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding-top:8px"><span>${T("الصافي","Net wealth")}</span><b>${money(net)}</b></div>
      <div style="display:flex;justify-content:space-between"><span>${T("النصاب","Nisab")}${basisText?" ("+basisText+")":""}</span><b>${known?money(nisab):"—"}</b></div>
      <div style="display:flex;justify-content:space-between;font-size:1.2rem;border-top:1px solid var(--line);padding-top:8px"><span><b>${T("الزكاة المستحقة (2.5%)","Zakat due (2.5%)")}</b></span><b style="color:var(--brand)">${known?money(due):"—"}</b></div>`;
    $("#z-st",el).textContent=!known
      ? T("مش قادرين نحسب النصاب من غير سعر جرام ذهب أو فضة. اكتب سعر واحد منهم والرقم يظهر.","The nisab cannot be worked out without a gold or silver price per gram. Enter either price and the figure appears.")
      : (net<nisab?T("المبلغ أقل من النصاب، فمفيش زكاة عليه.","Your wealth is below the nisab, so no zakat is due.")
        :T("المبلغ فوق النصاب، والزكاة 2.5%. لما السعرين موجودين بنستخدم النصاب الأقل.","Your wealth is above the nisab; zakat is 2.5%. When both metal prices are filled, the lower nisab is used."));
  };
  ids.forEach(id=>$("#"+id,el).addEventListener("input",run));
  run();
};
/* ============================================================
   4. Qibla direction
   Great-circle bearing to the Kaaba, the formula used by
   batoulapps/adhan-js (MIT).
   ============================================================ */
I["qibla-direction"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <label>City<select id="q-city">${CITIES.map((c,i)=>`<option value="${i}">${isAr()?c[0]:c[1]}</option>`).join("")}</select></label>
    <p id="q-st" style="margin:0;color:var(--mute)">The direction is worked out from the city you pick, on your device.</p>
   </div>
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:14px;justify-items:center">
    <div id="q-dial" style="position:relative;width:min(320px,80vw);aspect-ratio:1"></div>
    <div style="text-align:center">
     <div id="q-deg" style="font-size:2rem;font-weight:700;font-variant-numeric:tabular-nums"></div>
     <div id="q-card" style="color:var(--mute)"></div>
    </div>
   </div>
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:8px">
    <div style="display:flex;justify-content:space-between"><span>${T("المسافة لمكة المكرمة","Distance to Makkah")}</span><b id="q-dist"></b></div>
    <div style="display:flex;justify-content:space-between"><span>${T("المدينة","City")}</span><b id="q-cityname"></b></div>
   </div>
   <p style="margin:0;color:var(--mute);font-size:.85rem" id="q-note"></p>
  </div>`;
  const KA_LAT=21.4225,KA_LNG=39.8262;
  const dial=$("#q-dial",el),deg=$("#q-deg",el),card=$("#q-card",el),dist=$("#q-dist",el),cityName=$("#q-cityname",el),st=$("#q-st",el),note=$("#q-note",el),sel=$("#q-city",el);
  const bearingTo=(lat,lng)=>{
    const p1=lat*RAD,p2=KA_LAT*RAD,dl=(KA_LNG-lng)*RAD;
    const y=Math.sin(dl)*Math.cos(p2);
    const x=Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl);
    return (Math.atan2(y,x)/RAD+360)%360;
  };
  const kmTo=(lat,lng)=>{
    const R=6371,dLat=(KA_LAT-lat)*RAD,dLng=(KA_LNG-lng)*RAD;
    const a=Math.sin(dLat/2)**2+Math.cos(lat*RAD)*Math.cos(KA_LAT*RAD)*Math.sin(dLng/2)**2;
    return 2*R*Math.asin(Math.sqrt(a));
  };
  const CARD16=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];
  const AR16=["شمال","شمال شمال شرق","شمال شرق","شرق شمال شرق","شرق","شرق جنوب شرق","جنوب شرق","جنوب جنوب شرق",
    "جنوب","جنوب جنوب غرب","جنوب غرب","غرب جنوب غرب","غرب","غرب شمال غرب","شمال غرب","شمال شمال غرب"];
  const draw=(deg0)=>{
    const R=100,cx=100,cy=100;
    const marks=[];
    for(let i=0;i<72;i++){
      const a=i*5*RAD, len=i%18===0?14:i%9===0?9:5, w=i%18===0?2.5:1.2;
      const x1=cx+Math.sin(a)*(R-4),y1=cy-Math.cos(a)*(R-4);
      const x2=cx+Math.sin(a)*(R-4-len),y2=cy-Math.cos(a)*(R-4-len);
      marks.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--line)" stroke-width="${w}"/>`);
    }
    const lab=[["N",0],["E",90],["S",180],["W",270]].map(([t,d])=>{
      const a=d*RAD;const x=cx+Math.sin(a)*(R-22),y=cy-Math.cos(a)*(R-22);
      return `<text x="${x.toFixed(1)}" y="${(y+5).toFixed(1)}" text-anchor="middle" font-size="15" font-weight="700" fill="var(--mute)">${t}</text>`;
    }).join("");
    dial.innerHTML=`<svg viewBox="0 0 200 200" width="100%" height="100%" role="img" aria-label="qibla">
      <circle cx="100" cy="100" r="97" fill="var(--bg)" stroke="var(--line)" stroke-width="1.5"/>
      ${marks.join("")}${lab}
      <g transform="rotate(${deg0.toFixed(2)} 100 100)">
        <polygon points="100,26 108,100 100,112 92,100" fill="var(--brand)"/>
        <circle cx="100" cy="100" r="7" fill="var(--ink)"/>
      </g>
      <text x="100" y="150" text-anchor="middle" font-size="12" fill="var(--mute)">${T("القبلة","Qibla")}</text>
    </svg>`;
  };
  const run=()=>{
    const c=CITIES[+sel.value];
    const b=bearingTo(c[2],c[3]);
    draw(b);
    deg.textContent=b.toFixed(1)+"°";
    const idx=Math.round(b/22.5)%16;
    card.textContent=T(AR16[idx]," "+CARD16[idx]+" of true north").trim();
    dist.textContent=Math.round(kmTo(c[2],c[3])).toLocaleString("en-EG")+" km";
    cityName.textContent=isAr()?c[0]:c[1];
    st.textContent=T("اتجاه القبلة من "+c[0]+" محسوب على جهازك.","Qibla from "+c[1]+", worked out on your device.");
    note.textContent=T("الاتجاه من الشمال الحقيقي، مش من بوصلة الموبايل. لو بتستخدم بوصلة، خُد في اعتبارك الفرق بين الشمال الحقيقي والمغناطيسي (حوالي 4-5 درجات في مصر).","Measured from true north, not from your phone's compass. If you use a compass, allow for the difference between true and magnetic north (about 4-5 degrees in Egypt).");
  };
  sel.addEventListener("change",run);
  run();
};

})();
