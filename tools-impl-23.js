/* piclabs tools - batch 23: unit conversion category
   Every converter shares one engine: a table of units with exact factors,
   a swap button, the formula under the result, and a table of all units.
   Factors are the SI / NIST definitions; temperature and fuel use functions. */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;

/* ---------------- units ---------------- */
const G={
length:{en:"Length",ar:"الطول",units:[
 ["mm","Millimetre (mm)","ملليمتر",0.001],
 ["cm","Centimetre (cm)","سنتيمتر",0.01],
 ["m","Metre (m)","متر",1],
 ["km","Kilometre (km)","كيلومتر",1000],
 ["in","Inch (in)","بوصة",0.0254],
 ["ft","Foot (ft)","قدم",0.3048],
 ["yd","Yard (yd)","ياردة",0.9144],
 ["mi","Mile (mi)","ميل",1609.344],
 ["nmi","Nautical mile","ميل بحري",1852]]},
weight:{en:"Weight",ar:"الوزن",units:[
 ["mg","Milligram (mg)","ملليجرام",0.000001],
 ["g","Gram (g)","جرام",0.001],
 ["kg","Kilogram (kg)","كيلوجرام",1],
 ["t","Tonne (t)","طن",1000],
 ["ct","Carat (ct)","قيراط (ذهب)",0.0002],
 ["oz","Ounce (oz)","أونصة",0.028349523125],
 ["lb","Pound (lb)","رطل",0.45359237],
 ["st","Stone (st)","ستون",6.35029318],
 ["qintar","Qintar (100 kg)","قنطار (100 كجم)",100]]},
area:{en:"Area",ar:"المساحة",units:[
 ["mm2","Square millimetre (mm²)","ملليمتر مربع",0.000001],
 ["cm2","Square centimetre (cm²)","سنتيمتر مربع",0.0001],
 ["m2","Square metre (m²)","متر مربع",1],
 ["km2","Square kilometre (km²)","كيلومتر مربع",1000000],
 ["ft2","Square foot (ft²)","قدم مربع",0.09290304],
 ["yd2","Square yard (yd²)","ياردة مربعة",0.83612736],
 ["acre","Acre","أكر",4046.8564224],
 ["feddan","Feddan","فدان",4200.83],
 ["qirat","Qirat (area)","قيراط (مساحة)",175.0345],
 ["ha","Hectare (ha)","هكتار",10000],
 ["mi2","Square mile (mi²)","ميل مربع",2589988.110336]]},
volume:{en:"Volume",ar:"الحجم",units:[
 ["ml","Millilitre (ml)","ملليلتر",0.001],
 ["l","Litre (l)","لتر",1],
 ["m3","Cubic metre (m³)","متر مكعب",1000],
 ["cm3","Cubic centimetre (cm³)","سنتيمتر مكعب",0.001],
 ["tsp","Teaspoon (US)","ملعقة صغيرة (أمريكية)",0.00492892159375],
 ["tbsp","Tablespoon (US)","ملعقة كبيرة (أمريكية)",0.01478676478125],
 ["floz","Fluid ounce (US)","أونصة سائلة (أمريكية)",0.0295735295625],
 ["cup","Cup (US)","كوب (أمريكي)",0.2365882365],
 ["pt","Pint (US)","باينت (أمريكي)",0.473176473],
 ["qt","Quart (US)","كوارت (أمريكي)",0.946352946],
 ["gal","Gallon (US)","جالون (أمريكي)",3.785411784],
 ["galuk","Gallon (UK)","جالون (بريطاني)",4.54609],
 ["bbl","Barrel (oil)","برميل بترول",158.987294928]]},
temperature:{en:"Temperature",ar:"الحرارة",special:"temp",units:[
 ["C","Celsius (°C)","مئوية (C)",1],
 ["F","Fahrenheit (°F)","فهرنهايت (F)",1],
 ["K","Kelvin (K)","كلفن (K)",1],
 ["R","Rankine (°R)","رانكين (R)",1]]},
speed:{en:"Speed",ar:"السرعة",units:[
 ["mps","Metre per second (m/s)","متر في الثانية",1],
 ["kph","Kilometre per hour (km/h)","كيلومتر في الساعة",0.2777777777777778],
 ["mph","Mile per hour (mph)","ميل في الساعة",0.44704],
 ["kn","Knot (kn)","عقدة",0.5144444444444445],
 ["fps","Foot per second (ft/s)","قدم في الثانية",0.3048]]},
time:{en:"Time",ar:"الوقت",units:[
 ["ms","Millisecond (ms)","مللي ثانية",0.001],
 ["s","Second (s)","ثانية",1],
 ["min","Minute (min)","دقيقة",60],
 ["h","Hour (h)","ساعة",3600],
 ["d","Day (d)","يوم",86400],
 ["wk","Week (wk)","أسبوع",604800],
 ["mo","Month (mo, 30 days)","شهر (30 يوم)",2592000],
 ["yr","Year (yr, 365 days)","سنة (365 يوم)",31536000]]},
data:{en:"Data size",ar:"حجم البيانات",units:[
 ["bit","Bit","بت",0.125],
 ["B","Byte (B)","بايت",1],
 ["KB","Kilobyte (KB, 1000 B)","كيلوبايت (1000 بايت)",1000],
 ["MB","Megabyte (MB)","ميجابايت",1000000],
 ["GB","Gigabyte (GB)","جيجابايت",1000000000],
 ["TB","Terabyte (TB)","تيرابايت",1000000000000],
 ["KiB","Kibibyte (KiB, 1024 B)","كيبي بايت (1024 بايت)",1024],
 ["MiB","Mebibyte (MiB)","ميبي بايت",1048576],
 ["GiB","Gibibyte (GiB)","جيبي بايت",1073741824],
 ["TiB","Tebibyte (TiB)","تيبي بايت",1099511627776]]},
pressure:{en:"Pressure",ar:"الضغط",units:[
 ["Pa","Pascal (Pa)","باسكال",1],
 ["kPa","Kilopascal (kPa)","كيلوباسكال",1000],
 ["MPa","Megapascal (MPa)","ميجاباسكال",1000000],
 ["bar","Bar","بار",100000],
 ["mbar","Millibar (mbar)","ملليبار",100],
 ["atm","Atmosphere (atm)","ضغط جوي",101325],
 ["psi","Pound per square inch (psi)","رطل لكل بوصة مربعة",6894.757293168],
 ["mmHg","Millimetre of mercury (mmHg)","ملليمتر زئبق",133.322387415],
 ["torr","Torr","تور",133.32236842105263]]},
energy:{en:"Energy",ar:"الطاقة",units:[
 ["J","Joule (J)","جول",1],
 ["kJ","Kilojoule (kJ)","كيلوجول",1000],
 ["cal","Calorie (cal)","كالوري",4.184],
 ["kcal","Kilocalorie (kcal)","كيلوكالوري (سعر حراري)",4184],
 ["Wh","Watt hour (Wh)","واط ساعة",3600],
 ["kWh","Kilowatt hour (kWh)","كيلوواط ساعة",3600000],
 ["BTU","British thermal unit (BTU)","وحدة حرارية بريطانية",1055.05585262],
 ["therm","Therm","ثيرم",105505585.257348]]},
fuel:{en:"Fuel consumption",ar:"استهلاك الوقود",special:"fuel",units:[
 ["l100","Litres per 100 km (L/100km)","لتر لكل 100 كم",1],
 ["kml","Kilometres per litre (km/L)","كم لكل لتر",1],
 ["mpgus","Miles per gallon (US)","ميل لكل جالون (أمريكي)",1],
 ["mpguk","Miles per gallon (UK)","ميل لكل جالون (بريطاني)",1]]},
angle:{en:"Angle",ar:"الزاوية",units:[
 ["deg","Degree (°)","درجة",1],
 ["rad","Radian (rad)","راديان",57.29577951308232],
 ["grad","Gradian (grad)","جراد",0.9],
 ["turn","Turn","لفة كاملة",360],
 ["arcmin","Arcminute (′)","دقيقة قوسية",0.016666666666666666],
 ["arcsec","Arcsecond (″)","ثانية قوسية",0.0002777777777777778],
 ["mrad","Milliradian (mrad)","مللي راديان",0.05729577951308232]]},
cooking:{en:"Cooking measures",ar:"مقاييس المطبخ",units:[
 ["ml","Millilitre (ml)","ملليلتر",1],
 ["tsp","Teaspoon (US)","ملعقة صغيرة",4.92892159375],
 ["tbsp","Tablespoon (US)","ملعقة كبيرة",14.78676478125],
 ["cup","Cup (240 ml)","كوب (240 مل)",240],
 ["cupm","Cup (250 ml)","كوب (250 مل)",250],
 ["floz","Fluid ounce (US)","أونصة سائلة",29.5735295625],
 ["pt","Pint (US)","باينت",473.176473],
 ["l","Litre (l)","لتر",1000],
 ["g","Gram of water (g)","جرام ماء",1],
 ["kg","Kilogram of water (kg)","كيلوجرام ماء",1000]]}
};

/* temperature: everything through Celsius */
const TEMP={
 C:{to:x=>x,from:x=>x},
 F:{to:x=>(x-32)*5/9,from:x=>x*9/5+32},
 K:{to:x=>x-273.15,from:x=>x+273.15},
 R:{to:x=>(x-491.67)*5/9,from:x=>(x+273.15)*9/5}
};
/* fuel: base is km per litre, so two of the units are reciprocal */
const FUEL={
 l100:{to:x=>x===0?Infinity:100/x,from:x=>x===0?Infinity:100/x},
 kml:{to:x=>x,from:x=>x},
 mpgus:{to:x=>x*0.4251437075,from:x=>x/0.4251437075},
 mpguk:{to:x=>x*0.3540061899,from:x=>x/0.3540061899}
};

const fmt=(v,digits)=>{
  if(v===null||!isFinite(v))return "—";
  const a=Math.abs(v);
  if(a!==0&&(a>=1e15||a<1e-9))return v.toExponential(4);
  let d=digits!=null?digits:(a>=1000?2:a>=100?2:a>=1?3:6);
  let s=v.toFixed(d);
  if(s.indexOf(".")>=0)s=s.replace(/0+$/,"").replace(/\.$/,"");
  const p=s.split(".");
  const g=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,",");
  return p[1]!==undefined?g+"."+p[1]:g;
};
const num=raw=>{
  const s=String(raw||"").replace(/[^\d.eE+\-]/g,"");
  if(!s||s==="-"||s===".")return NaN;
  return parseFloat(s);
};
const unitOf=(key,id)=>G[key].units.find(u=>u[0]===id);
const label=u=>isAr()?u[2]:u[1];
const SHRT={l100:"L/100km",kml:"km/L",mpgus:"mpg (US)",mpguk:"mpg (UK)",min:"min",h:"h",d:"d",wk:"wk",mo:"mo",yr:"yr",turn:"turn",C:"°C",F:"°F",K:"K",R:"°R",bbl:"bbl",gal:"gal (US)",galuk:"gal (UK)",qt:"qt",pt:"pt",floz:"fl oz",cup:"cup",cupm:"cup",tsp:"tsp",tbsp:"tbsp",ml:"ml",l:"l",g:"g",kg:"kg",oz:"oz",lb:"lb",st:"st",ct:"ct",qintar:"qintar",m3:"m³",cm3:"cm³",m2:"m²",cm2:"cm²",mm2:"mm²",km2:"km²",ft2:"ft²",yd2:"yd²",mi2:"mi²",ha:"ha",acre:"acre",feddan:"feddan",qirat:"qirat",mi:"mi",yd:"yd",ft:"ft",in:"in",nmi:"nmi",m:"m",cm:"cm",mm:"mm",km:"km",mg:"mg",t:"t",B:"B",bit:"bit",KB:"KB",MB:"MB",GB:"GB",TB:"TB",KiB:"KiB",MiB:"MiB",GiB:"GiB",TiB:"TiB",Pa:"Pa",kPa:"kPa",MPa:"MPa",bar:"bar",mbar:"mbar",atm:"atm",psi:"psi",mmHg:"mmHg",torr:"torr",J:"J",kJ:"kJ",cal:"cal",kcal:"kcal",Wh:"Wh",kWh:"kWh",BTU:"BTU",therm:"therm",deg:"°",rad:"rad",grad:"grad",arcmin:"′",arcsec:"″",mrad:"mrad",mps:"m/s",kph:"km/h",mph:"mph",kn:"kn",fps:"ft/s",ms:"ms",s:"s"};
const shortLabel=u=>{
  if(SHRT[u[0]])return SHRT[u[0]];
  const m=isAr()?u[2]:u[1];
  const p=m.match(/\(([^)]+)\)\s*$/);
  return p?p[1]:m;
};
const convert=(key,from,to,v)=>{
  const g=G[key];
  if(g.special==="temp"){
    const c=TEMP[from].to(v);
    return TEMP[to].from(c);
  }
  if(g.special==="fuel"){
    if(v===0)return Infinity;
    const kpl=FUEL[from].to(v);
    return FUEL[to].from(kpl);
  }
  const f=unitOf(key,from)[3],t=unitOf(key,to)[3];
  return v*f/t;
};
/* one line of working: how the number was reached */
const working=(key,from,to,v,res)=>{
  const g=G[key];
  const fu=unitOf(key,from),tu=unitOf(key,to);
  if(g.special==="temp"){
    const steps={C:"°C",F:"°F",K:"K",R:"°R"};
    if(from===to)return `${fmt(v)} ${steps[from]} = ${fmt(v)} ${steps[to]}`;
    const c=TEMP[from].to(v);
    const mid=(from==="C")?"":`${fmt(c,4)} °C → `;
    return `${fmt(v)} ${steps[from]} → ${mid}${fmt(res)} ${steps[to]}`;
  }
  if(g.special==="fuel"){
    if(v===0)return T("الصفر مالوش معنى هنا: استهلاك صفر لكل 100 كم يعني بلا نهاية.","Zero has no meaning here: zero litres per 100 km is infinite economy.");
    const kpl=FUEL[from].to(v);
    return `${fmt(v)} ${shortLabel(fu)} → ${fmt(kpl,4)} km/L → ${fmt(res)} ${shortLabel(tu)}`;
  }
  const rate=fu[3]/tu[3];
  return `${fmt(v)} ${shortLabel(fu)} × ${fmt(rate,6)} = ${fmt(res)} ${shortLabel(tu)}`;
};
const rateLine=(key,from,to)=>{
  const g=G[key];
  const fu=unitOf(key,from),tu=unitOf(key,to);
  if(g.special==="temp"){
    const map={C:["°C","°F",9,5,32],F:["°F","°C",5,9,0]};
    if(from===to)return `1 ${shortLabel(fu)} = 1 ${shortLabel(tu)}`;
    if(map[from]&&map[from][1]===to)return T(`${map[from][2]}/${map[from][3]} والجمع أو الطرح حسب الاتجاه`,"multiply by "+map[from][2]+"/"+map[from][3]+", then add or subtract 32");
    return T("التحويل بيعدّي على المئوية.","The conversion goes through Celsius.");
  }
  if(g.special==="fuel")return T("العلاقة عكسية: كل ما الاستهلاك يقل، الاقتصاد يزيد.","The relation is reciprocal: less consumption, more economy.");
  return `1 ${shortLabel(fu)} = ${fmt(unitOf(key,from)[3]/unitOf(key,to)[3],8)} ${shortLabel(tu)}`;
};

/* ---------------- shared UI ---------------- */
const shell=(el,key,opts)=>{
  const g=G[key];
  const from=(opts&&opts.from)||g.units[0][0];
  const to=(opts&&opts.to)||g.units[1][0];
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:end">
     <label>${T("من","From")}<select id="c-from">${g.units.map(u=>`<option value="${u[0]}">${label(u)}</option>`).join("")}</select></label>
     <button type="button" id="c-swap" title="${T("اعكس الوحدتين","Swap the two units")}" aria-label="${T("اعكس الوحدتين","Swap the two units")}" style="height:42px;padding:0 12px;font-weight:600">⇄</button>
     <label>${T("إلى","To")}<select id="c-to">${g.units.map(u=>`<option value="${u[0]}">${label(u)}</option>`).join("")}</select></label>
    </div>
    <label>${T("القيمة","Value")}<input id="c-val" type="text" inputmode="decimal" dir="ltr" value="1"></label>
    <div id="c-res" style="border-top:1px solid var(--line);padding-top:12px;display:grid;gap:6px">
     <div id="c-out" style="font-size:1.7rem;font-weight:700;font-variant-numeric:tabular-nums"></div>
     <div id="c-formula" style="color:var(--mute);font-size:.92rem;font-variant-numeric:tabular-nums"></div>
    </div>
   </div>
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel)">
    <div style="color:var(--mute);font-size:.85rem;margin-bottom:8px">${T("نفس القيمة بكل الوحدات","The same value in every unit")}</div>
    <div id="c-all" style="display:grid;gap:6px"></div>
   </div>
   <p style="margin:0;color:var(--mute);font-size:.85rem">${T("العوامل معتمدة على تعريفات SI. الحساب كله على جهازك ومفيش أي رفع.","Factors follow the SI definitions. Everything is worked out on your device, nothing is uploaded.")}</p>
  </div>`;
  const fSel=$("#c-from",el),tSel=$("#c-to",el),inp=$("#c-val",el),out=$("#c-out",el),form=$("#c-formula",el),all=$("#c-all",el);
  fSel.value=from;tSel.value=to;
  const run=()=>{
    const v=num(inp.value);
    if(!isFinite(v)){out.textContent="—";form.textContent=T("اكتب رقم.","Enter a number.");all.innerHTML="";return}
    const res=convert(key,fSel.value,tSel.value,v);
    out.textContent=fmt(res)+" "+shortLabel(unitOf(key,tSel.value));
    form.textContent=rateLine(key,fSel.value,tSel.value)+" · "+working(key,fSel.value,tSel.value,v,res);
    all.innerHTML=g.units.filter(u=>u[0]!==tSel.value).map(u=>{
      const r=convert(key,fSel.value,u[0],v);
      return `<div style="display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid var(--line);padding:4px 0"><span>${label(u)}</span><b style="font-variant-numeric:tabular-nums">${fmt(r)}</b></div>`;
    }).join("");
  };
  fSel.addEventListener("change",run);tSel.addEventListener("change",run);inp.addEventListener("input",run);
  $("#c-swap",el).addEventListener("click",()=>{
    const a=fSel.value;fSel.value=tSel.value;tSel.value=a;
    const v=num(inp.value);
    if(isFinite(v))inp.value=String(Number(convert(key,tSel.value,fSel.value,v).toFixed(8)));
    run();
  });
  run();
};

const make=key=>(el)=>{shell(el,key,{})};
["length","weight","area","volume","temperature","speed","time","data","pressure","energy","fuel","angle","cooking"].forEach(k=>{
  const slug=(k==="data"?"bytes":k==="fuel"?"fuel-consumption":k)+"-converter";
  I[slug]=make(k);
});

/* ---------------- universal converter ---------------- */
I["unit-converter"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <label>${T("نوع الوحدة","What kind of unit")}<select id="u-cat">${Object.keys(G).map(k=>`<option value="${k}">${isAr()?G[k].ar:G[k].en}</option>`).join("")}</select></label>
    <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:end">
     <label>${T("من","From")}<select id="u-from"></select></label>
     <button type="button" id="u-swap" title="${T("اعكس الوحدتين","Swap the two units")}" aria-label="${T("اعكس الوحدتين","Swap the two units")}" style="height:42px;padding:0 12px;font-weight:600">⇄</button>
     <label>${T("إلى","To")}<select id="u-to"></select></label>
    </div>
    <label>${T("القيمة","Value")}<input id="u-val" type="text" inputmode="decimal" dir="ltr" value="1"></label>
    <div style="border-top:1px solid var(--line);padding-top:12px;display:grid;gap:6px">
     <div id="u-out" style="font-size:1.7rem;font-weight:700;font-variant-numeric:tabular-nums"></div>
     <div id="u-formula" style="color:var(--mute);font-size:.92rem;font-variant-numeric:tabular-nums"></div>
    </div>
   </div>
   <p style="margin:0;color:var(--mute);font-size:.85rem">${T("اختار نوع الوحدة، بعدين الوحدة اللي عندك والوحدة اللي عايزها. الحساب على جهازك.","Pick the kind of unit, then the unit you have and the unit you want. Worked out on your device.")}</p>
  </div>`;
  const cat=$("#u-cat",el),fSel=$("#u-from",el),tSel=$("#u-to",el),inp=$("#u-val",el),out=$("#u-out",el),form=$("#u-formula",el);
  const fill=()=>{
    const g=G[cat.value];
    const opts=g.units.map(u=>`<option value="${u[0]}">${label(u)}</option>`).join("");
    fSel.innerHTML=opts;tSel.innerHTML=opts;
    fSel.value=g.units[0][0];tSel.value=(g.units[1]||g.units[0])[0];
    run();
  };
  const run=()=>{
    const key=cat.value,v=num(inp.value);
    if(!isFinite(v)){out.textContent="—";form.textContent=T("اكتب رقم.","Enter a number.");return}
    const res=convert(key,fSel.value,tSel.value,v);
    out.textContent=fmt(res)+" "+shortLabel(unitOf(key,tSel.value));
    form.textContent=rateLine(key,fSel.value,tSel.value)+" · "+working(key,fSel.value,tSel.value,v,res);
  };
  cat.addEventListener("change",fill);
  fSel.addEventListener("change",run);tSel.addEventListener("change",run);inp.addEventListener("input",run);
  $("#u-swap",el).addEventListener("click",()=>{const a=fSel.value;fSel.value=tSel.value;tSel.value=a;run()});
  fill();
};
})();
