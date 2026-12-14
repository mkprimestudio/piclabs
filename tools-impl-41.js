/* piclabs tools - batch 41: Subtitle Studio
   SRT, VTT and ASS in and out, a time shift, merging several files, splitting one
   file into parts, and a cleanup pass - all in the page, nothing uploaded. */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(ar,en)=>isAr()?ar:en;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------------- time ---------------- */
const t2ms=s=>{
  if(s==null)return null;
  const m=String(s).trim().replace(",",".").match(/^(?:(\d+):)?(\d{1,2}):(\d{1,2})(?:\.(\d{1,3}))?$/);
  if(!m)return null;
  const h=m[1]?parseInt(m[1],10):0,mi=parseInt(m[2],10),se=parseInt(m[3],10);
  const fr=((m[4]||"0")+"000").slice(0,3);
  return ((h*60+mi)*60+se)*1000+parseInt(fr,10);
};
const pad=(n,l)=>String(n).padStart(l||2,"0");
const clamp0=n=>n<0?0:n;
const srtTime=ms=>{ms=Math.max(0,Math.round(ms));const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60,x=ms%1000;return pad(h)+":"+pad(m)+":"+pad(s)+","+pad(x,3)};
const vttTime=ms=>{ms=Math.max(0,Math.round(ms));const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60,x=ms%1000;return pad(h)+":"+pad(m)+":"+pad(s)+"."+pad(x,3)};
const assTime=ms=>{ms=Math.max(0,Math.round(ms/10)*10);const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60,x=Math.floor((ms%1000)/10);return h+":"+pad(m)+":"+pad(s)+"."+pad(x)};
const human=ms=>{ms=Math.max(0,Math.round(ms));const h=Math.floor(ms/3600000),m=Math.floor(ms/60000)%60,s=Math.floor(ms/1000)%60;return (h?h+":"+pad(m):m)+":"+pad(s)};

/* ---------------- detection ---------------- */
const detect=(name,text)=>{
  const ext=(String(name||"").split(".").pop()||"").toLowerCase();
  const head=String(text||"").replace(/^\uFEFF/,"").slice(0,4000);
  if(/^WEBVTT/.test(head))return "vtt";
  if(/\[Script Info\]|\[Events\]|^\s*Dialogue\s*:/im.test(head))return "ass";
  if(ext==="vtt")return "vtt";
  if(ext==="ass"||ext==="ssa")return "ass";
  if(ext==="srt")return "srt";
  if(/\d{1,2}:\d{2}:\d{2},\d{1,3}\s*-->/.test(head))return "srt";
  if(/\d{1,2}:\d{2}:\d{2}\.\d{1,3}\s*-->/.test(head))return "vtt";
  return "srt";
};

/* ---------------- parsers ---------------- */
const cleanLines=t=>t.replace(/\uFEFF/g,"").replace(/\r\n?/g,"\n");

const parseSRT=txt=>{
  const cues=[];
  const blocks=cleanLines(txt).split(/\n{2,}/);
  for(const b of blocks){
    const lines=b.split("\n").filter(l=>l.trim()!=="");
    if(!lines.length)continue;
    let i=0;
    if(/^\d+$/.test(lines[0].trim())&&lines.length>1)i=1;
    const tm=(lines[i]||"").match(/^\s*([\d:.,]+)\s*-->\s*([\d:.,]+)/);
    if(!tm)continue;
    const st=t2ms(tm[1]),en=t2ms(tm[2]);
    if(st==null||en==null)continue;
    cues.push({start:st,end:en,text:lines.slice(i+1).join("\n").trim()});
  }
  return cues;
};

const parseVTT=txt=>{
  const cues=[];
  const blocks=cleanLines(txt).split(/\n{2,}/);
  for(const b of blocks){
    const lines=b.split("\n");
    const first=(lines[0]||"").trim();
    if(/^WEBVTT|^NOTE\b|^STYLE\b|^REGION\b/.test(first))continue;
    const at=lines.findIndex(l=>l.indexOf("-->")>0);
    if(at<0)continue;
    const tm=lines[at].match(/^\s*([\d:.]+)\s*-->\s*([\d:.]+)/);
    if(!tm)continue;
    const st=t2ms(tm[1]),en=t2ms(tm[2]);
    if(st==null||en==null)continue;
    const text=lines.slice(at+1).join("\n").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&amp;/g,"&").trim();
    cues.push({start:st,end:en,text});
  }
  return cues;
};

const splitFields=(line,n)=>{
  const out=[];let cur="",i=0;
  while(i<line.length&&out.length<n-1){
    if(line[i]===","){out.push(cur);cur="";i++;continue}
    cur+=line[i];i++;
  }
  out.push(cur+line.slice(i));
  return out;
};

const assTextToPlain=s=>String(s||"")
  .replace(/\{[^}]*\}/g,"")
  .replace(/\\N/gi,"\n").replace(/\\n/gi,"\n")
  .replace(/\\h/g," ")
  .replace(/\\\{/g,"{").replace(/\\\}/g,"}")
  .trim();

const parseASS=txt=>{
  const cues=[];
  let inEvents=false,fmt=null;
  for(const raw of cleanLines(txt).split("\n")){
    const l=raw.trim();
    if(/^\[.*\]$/.test(l)){inEvents=/^\[events\]$/i.test(l);continue}
    if(!inEvents)continue;
    if(/^Format\s*:/i.test(l)){
      fmt=l.slice(l.indexOf(":")+1).split(",").map(s=>s.trim().toLowerCase());
      continue;
    }
    if(/^Dialogue\s*:/i.test(l)){
      const body=l.slice(l.indexOf(":")+1).replace(/^ /,"");
      const n=fmt?fmt.length:10;
      const f=splitFields(body,n);
      const idx=k=>fmt?fmt.indexOf(k):-1;
      const start=t2ms(f[idx("start")>=0?idx("start"):1]);
      const end=t2ms(f[idx("end")>=0?idx("end"):2]);
      const textField=f[idx("text")>=0?idx("text"):n-1];
      if(start==null||end==null)continue;
      cues.push({start,end,text:assTextToPlain(textField)});
    }
  }
  return cues;
};

const parse=(fmt,txt)=>fmt==="vtt"?parseVTT(txt):fmt==="ass"?parseASS(txt):parseSRT(txt);

/* ---------------- writers ---------------- */
const toSRT=cues=>cues.map((c,i)=>`${i+1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}`).join("\n\n")+"\n";

const toVTT=cues=>{
  const body=cues.map((c,i)=>`${i+1}\n${vttTime(c.start)} --> ${vttTime(c.end)}\n${esc(c.text)}`).join("\n\n");
  return "WEBVTT\n\n"+body+"\n";
};

const assEscape=s=>String(s).replace(/\\/g,"\\\\").replace(/\{/g,"\\{").replace(/\}/g,"\\}").replace(/\n/g,"\\N");

const toASS=cues=>{
  const head=[
    "[Script Info]",
    "; Made with piclabs tools - Subtitle Studio",
    "Title: Subtitles",
    "ScriptType: v4.00+",
    "WrapStyle: 0",
    "ScaledBorderAndShadow: yes",
    "PlayResX: 1920",
    "PlayResY: 1080",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    "Style: Default,Arial,58,&H00FFFFFF,&H000000FF,&H00000000,&H64000000,0,0,0,0,100,100,0,0,1,3,1,2,60,60,60,1",
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
  ];
  const rows=cues.map(c=>`Dialogue: 0,${assTime(c.start)},${assTime(c.end)},Default,,0,0,0,,${assEscape(c.text)}`);
  return head.concat(rows).join("\n")+"\n";
};

const write=(fmt,cues)=>fmt==="vtt"?toVTT(cues):fmt==="ass"?toASS(cues):toSRT(cues);

/* ---------------- operations ---------------- */
const shift=(cues,ms)=>cues
  .map(c=>({start:c.start+ms,end:c.end+ms,text:c.text}))
  .filter(c=>c.end>0)
  .map(c=>({start:clamp0(c.start),end:clamp0(c.end),text:c.text}));

const cleanCues=(cues,opt)=>{
  let out=cues.map(c=>({start:c.start,end:c.end,text:String(c.text||"").replace(/[ \t]+$/gm,"").replace(/\n{2,}/g,"\n").trim()}));
  if(opt.empty)out=out.filter(c=>c.text!=="");
  if(opt.fix)out=out.map(c=>c.end<=c.start?{start:c.start,end:c.start+1000,text:c.text}:c);
  if(opt.dupes){
    const seen=new Set();
    out=out.filter(c=>{const k=c.start+"|"+c.end+"|"+c.text;if(seen.has(k))return false;seen.add(k);return true});
  }
  if(opt.overlap){
    out.sort((a,b)=>a.start-b.start);
    for(let i=0;i<out.length-1;i++){
      if(out[i].end>out[i+1].start&&out[i+1].start>out[i].start)out[i].end=out[i+1].start;
    }
  }
  return out;
};

const mergeCues=list=>{
  const all=[];
  for(const item of list)for(const c of item.cues)all.push(c);
  all.sort((a,b)=>a.start-b.start||a.end-b.end);
  return all;
};

const splitCues=(cues,how,val)=>{
  if(how==="parts"){
    const n=Math.max(2,Math.min(50,parseInt(val,10)||2));
    const per=Math.ceil(cues.length/n);
    const parts=[];
    for(let i=0;i<cues.length;i+=per)parts.push(cues.slice(i,i+per));
    return parts.filter(p=>p.length);
  }
  const cut=t2ms(val);
  if(cut==null)return [cues];
  return [cues.filter(c=>c.start<cut),cues.filter(c=>c.start>=cut)].filter(p=>p.length);
};

/* exposed for testing */
window.PLSUB={t2ms,srtTime,vttTime,assTime,detect,parseSRT,parseVTT,parseASS,parse,toSRT,toVTT,toASS,write,shift,cleanCues,mergeCues,splitCues};

/* ---------------- UI ---------------- */
const css={
  box:"padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px",
  grid:"display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px",
  note:"margin:0;color:var(--mute);font-size:.85rem",
  chip:"display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border-radius:999px;border:1px solid var(--line);font-size:.8rem"
};

const SAMPLES={
  en:{name:"sample-en.srt",text:"1\n00:00:01,000 --> 00:00:03,400\nWelcome back to the channel.\n\n2\n00:00:03,600 --> 00:00:06,900\nToday we turn a Word file into a PDF,\nand it takes one second.\n\n3\n00:00:07,200 --> 00:00:10,500\nOpen piclabs.app and drop the file in.\n"},
  ar:{name:"sample-ar.srt",text:"1\n00:00:01,000 --> 00:00:03,400\nأهلاً بيكم تاني في القناة.\n\n2\n00:00:03,600 --> 00:00:06,900\nالنهاردة هنحوّل ملف وورد لـ PDF،\nوالعملية بتاخد ثانية واحدة.\n\n3\n00:00:07,200 --> 00:00:10,500\nافتح piclabs.app وحط الملف.\n"}
};

I["subtitle-studio"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:16px">
    <div style="${css.box}">
      <label style="display:grid;gap:6px">
        <span style="font-weight:600">${T("ملفات الترجمة","Subtitle files")}</span>
        <input id="s-file" type="file" multiple accept=".srt,.vtt,.ass,.ssa,text/plain" style="padding:10px;border:1px dashed var(--line);border-radius:12px;background:transparent;width:100%">
      </label>
      <div id="s-files" style="display:grid;gap:8px"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="button" id="s-s-en" style="font-size:.85rem">${T("جرّب مثال إنجليزي","Try an English sample")}</button>
        <button type="button" id="s-s-ar" style="font-size:.85rem">${T("جرّب مثال عربي","Try an Arabic sample")}</button>
        <button type="button" id="s-clear" hidden style="font-size:.85rem">${T("شيل الكل","Clear all")}</button>
      </div>
    </div>

    <div style="${css.box}">
      <div style="${css.grid}">
        <label>${T("الصيغة الناتجة","Output format")}<select id="s-fmt"><option value="srt">SRT</option><option value="vtt">WebVTT</option><option value="ass">ASS</option></select></label>
        <label>${T("إزاحة التوقيت (ثانية)","Time shift (seconds)")}<input id="s-shift" type="number" step="0.1" value="0" dir="ltr" inputmode="decimal"></label>
        <label>${T("التقسيم","Split")}<select id="s-split">
          <option value="none">${T("بدون تقسيم","No split")}</option>
          <option value="parts">${T("عدد أجزاء","Into parts")}</option>
          <option value="time">${T("عند وقت معيّن","At a time")}</option>
        </select></label>
        <label id="s-partsWrap" style="display:none">${T("عدد الأجزاء","Parts")}<input id="s-parts" type="number" min="2" max="50" value="2" dir="ltr"></label>
        <label id="s-atWrap" style="display:none">${T("وقت القص","Cut at")}<input id="s-at" type="text" placeholder="00:05:00" dir="ltr"></label>
        <label>${T("الترميز","Encoding")}<select id="s-enc"><option value="utf8">UTF-8</option><option value="bom">UTF-8 + BOM</option></select></label>
      </div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:.9rem">
        <label style="display:flex;gap:6px;align-items:center"><input id="s-empty" type="checkbox" checked> ${T("شيل الأسطر الفاضية","Remove empty cues")}</label>
        <label style="display:flex;gap:6px;align-items:center"><input id="s-trim" type="checkbox" checked> ${T("نضّف المسافات","Trim spaces")}</label>
        <label style="display:flex;gap:6px;align-items:center"><input id="s-dupes" type="checkbox" checked> ${T("شيل المكرر","Remove duplicates")}</label>
        <label style="display:flex;gap:6px;align-items:center"><input id="s-fix" type="checkbox" checked> ${T("صلّح التوقيت المقلوب","Fix reversed times")}</label>
        <label style="display:flex;gap:6px;align-items:center"><input id="s-overlap" type="checkbox"> ${T("امنع التداخل","Remove overlaps")}</label>
      </div>
    </div>

    <div id="s-summary" style="display:flex;gap:8px;flex-wrap:wrap"></div>
    <div id="s-out" style="display:grid;gap:10px"></div>
    <div id="s-tableWrap"></div>
    <p style="${css.note}">${T("كل حاجة بتتم جوه متصفحك، مفيش أي ملف بيترفع. الترميز UTF-8، والعربي والإنجليزي شغالين في التلات صيغ.","Everything runs in your browser and nothing is uploaded. Files are written as UTF-8, and Arabic and English both work in all three formats.")}</p>
  </div>`;

  const fileInput=$("#s-file",el),fileList=$("#s-files",el),summary=$("#s-summary",el),out=$("#s-out",el),tableWrap=$("#s-tableWrap",el);
  const fmtSel=$("#s-fmt",el),shiftIn=$("#s-shift",el),splitSel=$("#s-split",el),partsWrap=$("#s-partsWrap",el),atWrap=$("#s-atWrap",el),
        partsIn=$("#s-parts",el),atIn=$("#s-at",el),encSel=$("#s-enc",el);
  const opt={get empty(){return $("#s-empty",el).checked},get dupes(){return $("#s-dupes",el).checked},get fix(){return $("#s-fix",el).checked},get overlap(){return $("#s-overlap",el).checked},get trim(){return $("#s-trim",el).checked}};

  let files=[];      /* {name,fmt,cues,offset} */

  const readFile=f=>new Promise((ok,no)=>{
    const r=new FileReader();
    r.onload=()=>ok(String(r.result||""));
    r.onerror=()=>no(new Error("read failed"));
    r.readAsText(f,"utf-8");
  });

  const addFiles=async(list)=>{
    for(const f of list){
      try{
        const txt=await readFile(f);
        const fmt=detect(f.name,txt);
        const cues=parse(fmt,txt);
        if(!cues.length)throw new Error(T("مفيش ترجمة مفهومة في الملف ده.","No subtitles could be read from this file."));
        files.push({name:f.name,fmt,cues,offset:0});
      }catch(e){
        files.push({name:f.name,fmt:"?",cues:[],offset:0,error:e.message||String(e)});
      }
    }
    render();
  };

  const renderFileList=()=>{
    if(!files.length){fileList.innerHTML=`<span style="${css.note}">${T("اختار ملف SRT أو VTT أو ASS، أو أكتر من ملف لو عايز تدمجهم.","Choose an SRT, VTT or ASS file, or several files to merge.")}</span>`;return}
    fileList.innerHTML=files.map((f,i)=>{
      const dur=f.cues.length?human(f.cues[f.cues.length-1].end):"—";
      const err=f.error?`<span style="color:#e5484d">${esc(f.error)}</span>`:`<span style="color:var(--mute)">${f.cues.length} ${T("سطر","cues")} · ${dur}</span>`;
      return `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border:1px solid var(--line);border-radius:12px;padding:8px 10px">
        <span style="${css.chip}">${esc(f.fmt.toUpperCase())}</span>
        <b style="font-size:.92rem;word-break:break-all">${esc(f.name)}</b>
        ${err}
        ${files.length>1?`<label style="margin-inline-start:auto;font-size:.85rem">${T("إزاحة","Shift")} <input data-off="${i}" type="number" step="0.1" value="${f.offset}" dir="ltr" style="width:80px"></label>`:""}
        <button type="button" data-del="${i}" aria-label="${T("شيل","Remove")}" style="margin-inline-start:${files.length>1?"0":"auto"};font-size:.85rem">✕</button>
      </div>`;
    }).join("");
    const clr=$("#s-clear",el);if(clr)clr.hidden=files.length===0;
    fileList.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",()=>{files.splice(+b.dataset.del,1);render()}));
    fileList.querySelectorAll("[data-off]").forEach(inp=>inp.addEventListener("input",()=>{files[+inp.dataset.off].offset=parseFloat(inp.value)||0;run()}));
  };

  const build=()=>{
    const g=(parseFloat(shiftIn.value)||0)*1000;
    const usable=files.filter(f=>!f.error&&f.cues.length);
    if(!usable.length)return null;
    const shifted=usable.map(f=>({name:f.name,cues:shift(f.cues,g+f.offset*1000)}));
    const merged=mergeCues(shifted);
    return cleanCues(merged,opt);
  };

  const baseName=()=>{
    const n=(files.find(f=>!f.error)||{}).name||"subtitles";
    return n.replace(/\.[^.]+$/,"")||"subtitles";
  };

  const download=(text,name,mime)=>{
    const blob=new Blob([text],{type:mime||"text/plain;charset=utf-8"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download=name;
    a.textContent=T("تحميل ","Download ")+name+" ("+(blob.size<1024?blob.size+" B":Math.round(blob.size/1024)+" KB")+")";
    return a;
  };

  const renderTable=(cues)=>{
    if(!cues.length){tableWrap.innerHTML="";return}
    const rows=cues.slice(0,200).map((c,i)=>`<tr>
      <td style="color:var(--mute);font-variant-numeric:tabular-nums" dir="ltr">${i+1}</td>
      <td style="font-variant-numeric:tabular-nums;white-space:nowrap" dir="ltr">${srtTime(c.start).replace(",",".")}</td>
      <td style="font-variant-numeric:tabular-nums;white-space:nowrap" dir="ltr">${srtTime(c.end).replace(",",".")}</td>
      <td dir="auto" style="line-height:1.45">${esc(c.text).replace(/\n/g,"<br>")}</td>
    </tr>`).join("");
    tableWrap.innerHTML=`<div style="${css.box};overflow:auto">
      <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <b>${T("معاينة الأسطر","Cue preview")}</b>
        <span style="${css.note}">${cues.length}${cues.length>200?T(" (أول 200 ظاهرين)"," (first 200 shown)"):""}</span>
      </div>
      <table style="width:100%;min-width:520px;border-collapse:collapse;font-size:.9rem">
        <thead><tr>
          <th style="text-align:start;padding:4px 6px;color:var(--mute);font-weight:500">#</th>
          <th style="text-align:start;padding:4px 6px;color:var(--mute);font-weight:500">${T("من","Start")}</th>
          <th style="text-align:start;padding:4px 6px;color:var(--mute);font-weight:500">${T("إلى","End")}</th>
          <th style="text-align:start;padding:4px 6px;color:var(--mute);font-weight:500">${T("النص","Text")}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  };

  const run=()=>{
    renderFileList();
    const cues=build();
    out.innerHTML="";
    if(!cues||!cues.length){
      summary.innerHTML="";
      tableWrap.innerHTML="";
      return;
    }
    const fmt=fmtSel.value;
    const parts=splitSel.value==="none"?[cues]:splitCues(cues,splitSel.value,splitSel.value==="parts"?partsIn.value:atIn.value);
    const withBom=encSel.value==="bom";
    const bom="\uFEFF";
    const total=cues.length;
    const last=cues[total-1].end;
    summary.innerHTML=`
      <span style="${css.chip}">${T("الأسطر","Cues")}: <b>${total}</b></span>
      <span style="${css.chip}">${T("المدة","Duration")}: <b dir="ltr">${human(last)}</b></span>
      <span style="${css.chip}">${T("الناتج","Output")}: <b>${fmt.toUpperCase()}</b></span>
      ${parts.length>1?`<span style="${css.chip}">${T("أجزاء","Parts")}: <b>${parts.length}</b></span>`:""}`;

    const base=baseName();
    parts.forEach((p,i)=>{
      const text=(withBom?bom:"")+write(fmt,p);
      const name=parts.length>1?`${base}.part${i+1}.${fmt}`:`${base}.${fmt}`;
      const row=document.createElement("div");
      row.style.cssText="display:flex;gap:10px;align-items:center;flex-wrap:wrap";
      row.append(download(text,name));
      const n=document.createElement("span");
      n.style.cssText=css.note;
      n.textContent=`${p.length} ${T("سطر","cues")}`;
      row.append(n);
      out.append(row);
    });

    const first=(withBom?bom:"")+write(fmt,parts[0]);
    const pre=document.createElement("textarea");
    pre.value=first.length>20000?first.slice(0,20000)+"\n…":first;
    pre.readOnly=true;
    pre.dir="ltr";
    pre.setAttribute("aria-label",T("الناتج كنص","Output as text"));
    pre.style.cssText="width:100%;min-height:150px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.8rem;line-height:1.5;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--bg);white-space:pre;overflow:auto";
    out.append(pre);
    renderTable(cues);
  };

  const render=()=>run();

  fileInput.addEventListener("change",()=>{if(fileInput.files&&fileInput.files.length)addFiles([...fileInput.files]);fileInput.value=""});
  fmtSel.addEventListener("change",run);
  shiftIn.addEventListener("input",run);
  encSel.addEventListener("change",run);
  splitSel.addEventListener("change",()=>{
    partsWrap.style.display=splitSel.value==="parts"?"":"none";
    atWrap.style.display=splitSel.value==="time"?"":"none";
    run();
  });
  partsIn.addEventListener("input",run);
  atIn.addEventListener("input",run);
  ["s-empty","s-trim","s-dupes","s-fix","s-overlap"].forEach(id=>$("#"+id,el).addEventListener("change",run));

  const loadSample=k=>{
    const s=SAMPLES[k];
    files.push({name:s.name,fmt:"srt",cues:parseSRT(s.text),offset:0});
    render();
  };
  $("#s-clear",el).addEventListener("click",()=>{files=[];fileInput.value="";render()});
  $("#s-s-en",el).addEventListener("click",()=>loadSample("en"));
  $("#s-s-ar",el).addEventListener("click",()=>loadSample("ar"));

  render();
};
})();
