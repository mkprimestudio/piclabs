/* piclabs tools - batch 48: three tools that work on your own device.
   ICS writer follows RFC 5545 (reference: adamgibbons/ics, ISC).
   Markdown tables follow the GFM table rules (reference: wooorm/markdown-table, MIT).
   Image comparison uses the pixel-diff threshold idea from mapbox/pixelmatch (ISC).
   No third-party code runs here: everything below is plain browser JavaScript. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(ar,en)=>isAr()?ar:en;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const note=h=>`<p style="margin:12px 0 0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const mono='font-family:ui-monospace,SFMono-Regular,Menlo,monospace;direction:ltr;text-align:left';
const dl=(name,text,type)=>{const b=new Blob([text],{type:type||"text/plain;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const say=(el,id)=>(t,kind)=>{const m=$("#"+id,el);if(!m)return;m.innerHTML=t?`<p style="margin:10px 0 0;font-size:.88rem;color:${kind==="err"?"var(--err,#b00020)":kind==="ok"?"var(--ok,#1b7f3b)":"var(--mute)"}">${E(t)}</p>`:""};

/* ------------------------------------------------------------------ 1. ICS */
I["ics"]=el=>{
  el.className="stage live";
  const iso=d=>d.toISOString().slice(0,10);
  el.innerHTML=`<div class="grid">
    <label>${T("اسم الحدث","Event title")}<input id="ic-t" type="text" placeholder="${T("اجتماع، عيد ميلاد…","Meeting, birthday…")}"></label>
    <label>${T("المكان","Location")}<input id="ic-loc" type="text"></label>
    <label>${T("التاريخ","Date")}<input id="ic-d" type="date" value="${iso(new Date())}"></label>
    <label>${T("من","Starts")}<input id="ic-s" type="time" value="09:00"></label>
    <label>${T("إلى","Ends")}<input id="ic-e" type="time" value="10:00"></label>
  </div>
  <label style="display:flex;gap:8px;align-items:center;margin:12px 0"><input id="ic-all" type="checkbox"> ${T("اليوم كله","All day")}</label>
  <label style="display:grid;gap:6px">${T("تفاصيل (اختياري)","Details (optional)")}<textarea id="ic-desc" rows="3"></textarea></label>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">
    <button type="button" id="ic-go">${T("جهّز الملف","Build the file")}</button>
    <button type="button" id="ic-dl" disabled>${T("نزّل ملف التقويم (.ics)","Download the calendar file (.ics)")}</button>
  </div>
  <div id="ic-msg"></div>
  <pre id="ic-out" style="margin:14px 0 0;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--panel);font-size:.8rem;${mono};white-space:pre-wrap;word-break:break-all;max-height:240px;overflow:auto"></pre>
  ${note(T("الملف الناتج بيفتح في Google Calendar وApple Calendar وOutlook. بيتعمل جوه المتصفح، ومفيش أي بيانات بتترفع.","The file opens in Google Calendar, Apple Calendar and Outlook. It is built in your browser and nothing is uploaded."))}`;
  const msg=say(el,"ic-msg"),out=$("#ic-out",el),btn=$("#ic-dl",el);
  let ics="";
  const pad=n=>String(n).padStart(2,"0");
  const esc=s=>String(s||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n");
  const stamp=()=>{const d=new Date();return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+"T"+pad(d.getUTCHours())+pad(d.getUTCMinutes())+pad(d.getUTCSeconds())+"Z"};
  $("#ic-all",el).addEventListener("change",e=>{$("#ic-s",el).disabled=e.target.checked;$("#ic-e",el).disabled=e.target.checked});
  $("#ic-go",el).addEventListener("click",()=>{
    const title=$("#ic-t",el).value.trim(),loc=$("#ic-loc",el).value.trim(),desc=$("#ic-desc",el).value.trim();
    const date=$("#ic-d",el).value,allDay=$("#ic-all",el).checked;
    const s=$("#ic-s",el).value||"09:00",e2=$("#ic-e",el).value||"10:00";
    if(!title)return msg(T("اكتب اسم الحدث الأول","Write the event title first"),"err");
    if(!date)return msg(T("اختار التاريخ","Pick a date"),"err");
    const d=date.replace(/-/g,"");
    let dtStart,dtEnd;
    if(allDay){
      const nd=new Date(date+"T00:00:00");nd.setDate(nd.getDate()+1);
      dtStart=`DTSTART;VALUE=DATE:${d}`;
      dtEnd=`DTEND;VALUE=DATE:${iso(nd).replace(/-/g,"")}`;
    }else{
      if(e2<=s)return msg(T("وقت النهاية لازم يكون بعد البداية","The end time has to be after the start"),"err");
      dtStart=`DTSTART:${d}T${s.replace(":","")}00`;
      dtEnd=`DTEND:${d}T${e2.replace(":","")}00`;
    }
    ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//piclabs tools//ICS writer//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH",
      "BEGIN:VEVENT","UID:"+Date.now().toString(36)+"@piclabs.app","DTSTAMP:"+stamp(),dtStart,dtEnd,
      "SUMMARY:"+esc(title),loc?"LOCATION:"+esc(loc):"",desc?"DESCRIPTION:"+esc(desc):"","END:VEVENT","END:VCALENDAR"]
      .filter(Boolean).join("\r\n")+"\r\n";
    out.textContent=ics;btn.disabled=false;
    msg(T("الملف جاهز، نزّله وافتحه.","Ready. Download it and open it."),"ok");
  });
  btn.addEventListener("click",()=>{if(!ics)return;dl(($("#ic-t",el).value.trim()||"event").replace(/[^\w\u0600-\u06FF -]/g,"")+".ics",ics,"text/calendar;charset=utf-8")});
};

/* -------------------------------------------------------- 2. markdown table */
I["markdown-table"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div class="grid">
    <label>${T("الاتجاه","Direction")}<select id="mt-dir"><option value="to-md">${T("من CSV إلى Markdown","CSV to Markdown")}</option><option value="to-csv">${T("من Markdown إلى CSV","Markdown to CSV")}</option></select></label>
    <label>${T("الفاصل","Delimiter")}<select id="mt-delim"><option value="auto">${T("تلقائي","Auto")}</option><option value=",">,</option><option value=";">;</option><option value="tab">Tab</option></select></label>
    <label>${T("المحاذاة","Alignment")}<select id="mt-align"><option value="left">${T("يسار","Left")}</option><option value="center">${T("وسط","Center")}</option><option value="right">${T("يمين","Right")}</option></select></label>
  </div>
  <label style="display:grid;gap:6px;margin-top:12px">${T("الصق الجدول هنا","Paste the table here")}<textarea id="mt-in" rows="7" style="${mono}"></textarea></label>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
    <button type="button" id="mt-go">${T("حوّل","Convert")}</button>
    <button type="button" id="mt-copy" disabled>${T("انسخ","Copy")}</button>
    <button type="button" id="mt-dl" disabled>${T("نزّل","Download")}</button>
  </div>
  <div id="mt-msg"></div>
  <label style="display:grid;gap:6px;margin-top:12px">${T("الناتج","Result")}<textarea id="mt-out" rows="9" readonly style="${mono}"></textarea></label>
  ${note(T("الصق جدول من Excel أو Google Sheets أو CSV، والأداة تطلعلك جدول Markdown نضيف جاهز للصق في README أو Notion. وبتشتغل بالعكس كمان.","Paste a table from Excel, Google Sheets or a CSV and get a clean Markdown table for a README or Notion. It works the other way round too."))}`;
  const msg=say(el,"mt-msg"),out=$("#mt-out",el),cp=$("#mt-copy",el),dn=$("#mt-dl",el);
  const splitRows=txt=>txt.replace(/\r/g,"").split("\n").filter(r=>r.trim()!=="");
  const pickDelim=(rows,sel)=>{
    if(sel!=="auto")return sel==="tab"?"\t":sel;
    for(const c of ["\t",";",","]){if(rows[0].split(c).length>1)return c}
    return ",";
  };
  const parseLine=(line,d)=>{
    const out=[];let cur="",q=false;
    for(let i=0;i<line.length;i++){const ch=line[i];
      if(ch==='"'){if(q&&line[i+1]==='"'){cur+='"';i++}else q=!q}
      else if(ch===d&&!q){out.push(cur);cur=""}
      else cur+=ch;
    }
    out.push(cur);return out.map(s=>s.trim());
  };
  $("#mt-go",el).addEventListener("click",()=>{
    const dir=$("#mt-dir",el).value,src=$("#mt-in",el).value;
    if(!src.trim())return msg(T("الصق حاجة الأول","Paste something first"),"err");
    const rows=splitRows(src);
    if(dir==="to-md"){
      const d=pickDelim(rows,$("#mt-delim",el).value);
      const cells=rows.map(r=>parseLine(r,d));
      const width=Math.max(...cells.map(r=>r.length));
      const padded=cells.map(r=>{const c=r.slice();while(c.length<width)c.push("");return c});
      const head=padded[0],body=padded.slice(1);
      const align=$("#mt-align",el).value;
      const sep=head.map(()=>align==="center"?":---:":align==="right"?"---:":":---");
      const line=r=>"| "+r.map(c=>c.replace(/\|/g,"\\|")).join(" | ")+" |";
      out.value=[line(head),line(sep),...body.map(line)].join("\n");
      msg(T("جاهز — "+body.length+" صف.","Done — "+body.length+" rows."),"ok");
    }else{
      const md=rows.filter(r=>r.trim().startsWith("|"));
      if(md.length<2)return msg(T("مفيش جدول Markdown هنا","No Markdown table found"),"err");
      const cells=md.map(r=>r.trim().replace(/^\|/,"").replace(/\|$/,"").split("|").map(c=>c.trim()));
      const body=cells.filter((r,i)=>i!==1);
      const d=$("#mt-delim",el).value==="tab"?"\t":$("#mt-delim",el).value==="auto"?",":$("#mt-delim",el).value;
      out.value=body.map(r=>r.map(c=>/[",\n]/.test(c)?'"'+c.replace(/"/g,'""')+'"':c).join(d)).join("\n");
      msg(T("جاهز — "+body.length+" صف.","Done — "+body.length+" rows."),"ok");
    }
    cp.disabled=dn.disabled=!out.value;
  });
  cp.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(out.value);msg(T("اتنسخ.","Copied."),"ok")}catch(e){out.select();msg(T("اختار النص وانسخه.","Select the text and copy it."))}});
  dn.addEventListener("click",()=>{const isMd=$("#mt-dir",el).value==="to-md";dl(isMd?"table.md":"table.csv",out.value,isMd?"text/markdown":"text/csv")});
};

/* ------------------------------------------------------------ 3. image diff */
I["image-diff"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div class="grid">
    <label>${T("الصورة الأصلية","The original")}<input id="id-a" type="file" accept="image/*"></label>
    <label>${T("الصورة المعدّلة","The changed one")}<input id="id-b" type="file" accept="image/*"></label>
  </div>
  <div class="grid" style="margin-top:12px">
    <label>${T("حساسية المقارنة","Sensitivity")}<input id="id-t" type="range" min="0" max="40" value="10"></label>
    <label>&nbsp;<button type="button" id="id-go">${T("قارن","Compare")}</button></label>
  </div>
  <div id="id-msg"></div>
  <div id="id-sum" class="grid" style="margin-top:12px"></div>
  <div class="grid" style="margin-top:14px">
    <div><div style="font-size:.85rem;color:var(--mute);margin-bottom:6px">${T("الأصلية","Original")}</div><canvas id="id-ca" style="max-width:100%;border:1px solid var(--line);border-radius:10px"></canvas></div>
    <div><div style="font-size:.85rem;color:var(--mute);margin-bottom:6px">${T("الفروق","Difference")}</div><canvas id="id-cc" style="max-width:100%;border:1px solid var(--line);border-radius:10px"></canvas></div>
  </div>
  ${note(T("بتقارن صورتين بكسل بكسل وتوضّح الفروق بالأحمر، وتقولك كام بكسل اتغير ونسبتهم. الصور بتتقرا على جهازك ومش بتترفع.","Compares two images pixel by pixel, marks what changed in red, and tells you how many pixels differ and what share of the image that is. The images stay on your device."))}`;
  const msg=say(el,"id-msg"),sum=$("#id-sum",el);
  const load=f=>new Promise((res,rej)=>{const img=new Image();const u=URL.createObjectURL(f);img.onload=()=>{res(img);URL.revokeObjectURL(u)};img.onerror=()=>{URL.revokeObjectURL(u);rej(new Error(T("الصورة دي مش بتفتح في المتصفح ده","That image cannot be opened in this browser")))};img.src=u});
  const chip=(t,v)=>`<div style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--panel)"><div style="font-size:.78rem;color:var(--mute)">${E(t)}</div><div style="font-size:1.1rem;font-weight:600">${E(v)}</div></div>`;
  $("#id-go",el).addEventListener("click",async()=>{
    const fa=$("#id-a",el).files[0],fb=$("#id-b",el).files[0];
    sum.innerHTML="";
    if(!fa||!fb)return msg(T("اختار الصورتين","Pick both images"),"err");
    msg(T("بقرا الصورتين…","Reading both images…"));
    try{
      const [ia,ib]=await Promise.all([load(fa),load(fb)]);
      const w=Math.min(ia.width,ib.width),h=Math.min(ia.height,ib.height);
      const ca=$("#id-ca",el),cc=$("#id-cc",el);
      ca.width=w;ca.height=h;cc.width=w;cc.height=h;
      const xa=ca.getContext("2d",{willReadFrequently:true}),xc=cc.getContext("2d",{willReadFrequently:true});
      xa.drawImage(ia,0,0);xc.drawImage(ib,0,0);
      const da=xa.getImageData(0,0,w,h).data,db=xc.getImageData(0,0,w,h).data;
      const out=xc.createImageData(w,h),o=out.data;
      const thr=+$("#id-t",el).value||0;
      let diff=0;
      for(let i=0;i<da.length;i+=4){
        const d=Math.abs(da[i]-db[i])+Math.abs(da[i+1]-db[i+1])+Math.abs(da[i+2]-db[i+2])+Math.abs(da[i+3]-db[i+3]);
        if(d>thr){diff++;o[i]=255;o[i+1]=40;o[i+2]=40;o[i+3]=255}
        else{const g=(da[i]*0.3+da[i+1]*0.59+da[i+2]*0.11)*0.25+180;o[i]=g;o[i+1]=g;o[i+2]=g;o[i+3]=255}
      }
      xc.putImageData(out,0,0);
      const total=w*h,pct=(diff/total*100);
      sum.innerHTML=chip(T("بكسلات مختلفة","Different pixels"),diff.toLocaleString())+
        chip(T("نسبة التغيير","Share of the image"),pct.toFixed(2)+"%")+
        chip(T("المقاس","Size"),w+"×"+h);
      msg(diff===0?T("الصورتين متطابقتين في الحدود اللي اتقارنت.","The images match in the area compared."):T("اتقارنت. الفروق بالأحمر.","Compared. Differences are in red."),"ok");
    }catch(e){msg(e.message,"err")}
  });
};
})();
