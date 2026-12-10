/* piclabs tools - batch 19: Egyptian national ID reader (birth date, governorate, gender) */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const GOV={"01":["القاهرة","Cairo"],"02":["الإسكندرية","Alexandria"],"03":["بورسعيد","Port Said"],"04":["السويس","Suez"],
"11":["دمياط","Damietta"],"12":["الدقهلية","Dakahlia"],"13":["الشرقية","Sharqia"],"14":["القليوبية","Qalyubia"],
"15":["كفر الشيخ","Kafr El Sheikh"],"16":["الغربية","Gharbia"],"17":["المنوفية","Monufia"],"18":["البحيرة","Beheira"],
"19":["الإسماعيلية","Ismailia"],"21":["الجيزة","Giza"],"22":["بني سويف","Beni Suef"],"23":["الفيوم","Fayoum"],
"24":["المنيا","Minya"],"25":["أسيوط","Asyut"],"26":["سوهاج","Sohag"],"27":["قنا","Qena"],"28":["أسوان","Aswan"],
"29":["الأقصر","Luxor"],"31":["البحر الأحمر","Red Sea"],"32":["الوادي الجديد","New Valley"],"33":["مطروح","Matrouh"],
"34":["شمال سيناء","North Sinai"],"35":["جنوب سيناء","South Sinai"],"88":["خارج مصر","Outside Egypt"]};
const monthsAr=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const pad=n=>String(n).padStart(2,"0");
const read=raw=>{
  const d=String(raw).replace(/\D/g,"");
  if(d.length!==14) return {err:T("اكتب 14 رقم.","Enter 14 digits.")};
  const c=d[0];
  if(c!=="2"&&c!=="3") return {err:T("الرقم الأول لازم يكون 2 (مواليد 1900) أو 3 (مواليد 2000).","The first digit must be 2 (born 1900s) or 3 (born 2000s).")};
  const y=(c==="2"?1900:2000)+ +d.slice(1,3), m=+d.slice(3,5), day=+d.slice(5,7);
  if(m<1||m>12||day<1||day>31) return {err:T("التاريخ اللي جوه الرقم مش تاريخ حقيقي.","The date inside the number is not a real date.")};
  const dt=new Date(y,m-1,day);
  if(dt.getFullYear()!==y||dt.getMonth()!==m-1||dt.getDate()!==day) return {err:T("التاريخ اللي جوه الرقم مش تاريخ حقيقي.","The date inside the number is not a real date.")};
  if(dt.getTime()>Date.now()) return {err:T("التاريخ اللي جوه الرقم في المستقبل، فمش ممكن يكون تاريخ ميلاد.","The date inside the number is in the future, so it cannot be a birth date.")};
  const gov=GOV[d.slice(7,9)];
  if(!gov) return {err:T("كود المحافظة مش معروف: "+d.slice(7,9),"Unknown governorate code: "+d.slice(7,9))};
  const male=(+d[12])%2===1;
  const now=new Date();
  let age=now.getFullYear()-y; const hadB=now.getMonth()>m-1||(now.getMonth()===m-1&&now.getDate()>=day);
  if(!hadB) age--;
  return {ok:true,digits:d,year:y,month:m,day,age:Math.max(0,age),male,gov,male2:male};
};
const iso=r=>r.year+"-"+pad(r.month)+"-"+pad(r.day);
const pretty=r=>isAr()?(r.day+" "+monthsAr[r.month-1]+" "+r.year):(r.day+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][r.month-1]+" "+r.year);

I["egyptian-id-reader"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
   <div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">
    <label>14-digit national ID<input id="in" type="text" inputmode="numeric" dir="ltr" placeholder="30001011234567" style="font-family:ui-monospace,monospace;font-size:1.15rem;letter-spacing:.06em"></label>
    <p id="st" style="margin:0;color:var(--mute)">Paste the 14 digits of an Egyptian national ID.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap">
     <button type="button" id="copy">Copy the result</button>
     <button type="button" id="clear">Clear</button>
    </div>
   </div>
   <div id="res" style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:none;gap:12px">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px">
     <div><div style="color:var(--mute);font-size:.85rem">Birth date</div><div id="r-date" style="font-weight:600;font-size:1.05rem"></div></div>
     <div><div style="color:var(--mute);font-size:.85rem">Age</div><div id="r-age" style="font-weight:600;font-size:1.05rem"></div></div>
     <div><div style="color:var(--mute);font-size:.85rem">Gender</div><div id="r-sex" style="font-weight:600;font-size:1.05rem"></div></div>
     <div><div style="color:var(--mute);font-size:.85rem">Governorate</div><div id="r-gov" style="font-weight:600;font-size:1.05rem"></div></div>
    </div>
    <p id="r-note" style="margin:0;color:var(--mute);font-size:.85rem"></p>
   </div>
  </div>`;
  const inp=$("#in",el),st=$("#st",el),res=$("#res",el);
  let last=null;
  const run=()=>{
    inp.value=inp.value.replace(/\D/g,"").slice(0,14);
    if(!inp.value){res.style.display="none";st.textContent=T("الصق الـ 14 رقم بتوع الرقم القومي المصري.","Paste the 14 digits of an Egyptian national ID.");last=null;return}
    const r=read(inp.value);
    if(r.err){res.style.display="none";st.textContent=r.err;last=null;return}
    last=r;res.style.display="grid";
    $("#r-date",el).textContent=pretty(r)+" ("+iso(r)+")";
    $("#r-age",el).textContent=r.age+" "+T("سنة","years");
    $("#r-sex",el).textContent=r.male?T("ذكر","Male"):T("أنثى","Female");
    $("#r-gov",el).textContent=isAr()?r.gov[0]:r.gov[1];
    $("#r-note",el).textContent=T("الرقم الأخير خانة تحقق من السجل المدني، ومش بنتحقق منها هنا.","The last digit is a civil-registry check digit; it is not verified here.");
    st.textContent=T("الرقم سليم من ناحية التاريخ والمحافظة.","The number reads as a valid date and governorate.");
  };
  inp.addEventListener("input",run);
  $("#clear",el).addEventListener("click",()=>{inp.value="";run();inp.focus()});
  $("#copy",el).addEventListener("click",async()=>{
    if(!last){st.textContent=T("مفيش نتيجة تنسخها لسه.","Nothing to copy yet.");return}
    const txt=[pretty(last)+" ("+iso(last)+")",last.age+" "+T("سنة","years"),last.male?T("ذكر","Male"):T("أنثى","Female"),isAr()?last.gov[0]:last.gov[1]].join(" · ");
    let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(e){}
    st.textContent=ok?T("اتنسخ.","Copied."):T("مش قادر أنسخ. حدد النص وانسخه بنفسك.","Could not copy. Select the text and copy it yourself.");
  });
  run();
};
})();
