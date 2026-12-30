/* piclabs tools - batch 65: json to code, file splitter, text encoding converter.
   Original code, MIT. Everything runs in the tab. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const outBox=(id,extra="")=>`<div id="${id}" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word;${extra}" dir="auto"></div>`;
const copyBtn=id=>`<button type="button" id="${id}" style="justify-self:start">${T("انسخ الناتج","Copy the result")}</button>`;
const hookCopy=(el,btn,getText)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(getText());b.textContent=T("اتنسخ ✓","Copied ✓");}
    catch(e){b.textContent=T("انسخ يدوي","Copy manually");}
    setTimeout(()=>{b.textContent=T("انسخ الناتج","Copy the result")},1400);
  });
};
const dl=(blob,name)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)};

/* ---------------- 1. JSON to code ---------------- */
I["json-to-code"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Paste JSON")}<textarea id="jc-in" rows="6" dir="ltr" placeholder='{"id":1,"name":"Cairo","tags":["a"],"meta":{"ok":true}}'></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <label style="flex:1 1 150px">${TXT("Language")}<select id="jc-lang">
        <option value="go">Go</option><option value="python">Python</option><option value="rust">Rust</option>
        <option value="php">PHP</option><option value="typescript">TypeScript</option>
      </select></label>
      <label style="flex:0 1 160px">${TXT("Root type name")}<input type="text" id="jc-name" value="Root" dir="ltr"></label>
    </div>
    ${outBox("jc-out","font-size:.82rem;font-family:ui-monospace,monospace")}
    ${copyBtn("jc-copy")}
  `)}
  ${note(TXT("Reads a sample of your JSON and writes the matching structs or classes. Numbers become int or float by whether they have a decimal point; null and mixed types fall back to a general type, so check those fields by eye."))}
  </div>`;
  const inp=$("#jc-in",el),lang=$("#jc-lang",el),nameIn=$("#jc-name",el),out=$("#jc-out",el);
  const cap=s=>s.replace(/(^|_|-|\s)([a-z])/g,(m,a,b)=>b.toUpperCase()).replace(/[^A-Za-z0-9]/g,"");
  const snake=s=>s.replace(/([a-z0-9])([A-Z])/g,"$1_$2").replace(/[^A-Za-z0-9]+/g,"_").toLowerCase();
  const camel=s=>s.replace(/[^A-Za-z0-9]+(.)/g,(m,c)=>c.toUpperCase()).replace(/^./,c=>c.toLowerCase());
  const kind=v=>v===null?"null":Array.isArray(v)?"array":typeof v;
  const typeOf=(langName,t)=>{
    const m={go:{string:"string",number:"float64",boolean:"bool",array:"[]interface{}",object:"map[string]interface{}",null:"interface{}"},
             python:{string:"str",number:"float",boolean:"bool",array:"list",object:"dict",null:"None"},
             rust:{string:"String",number:"f64",boolean:"bool",array:"Vec<Value>",object:"Value",null:"Option<Value>"},
             php:{string:"string",number:"float",boolean:"bool",array:"array",object:"array",null:"mixed"},
             typescript:{string:"string",number:"number",boolean:"boolean",array:"unknown[]",object:"Record<string, unknown>",null:"null"}};
    return m[langName][t]||"any";
  };
  const run=()=>{
    let data;
    try{data=JSON.parse(inp.value)}catch(e){out.textContent=T("JSON غير صالح: ","Invalid JSON: ")+e.message;return}
    const L=lang.value, root=cap(nameIn.value||"Root")||"Root";
    const structs=[];
    const fieldsOf=obj=>{
      const arr=Array.isArray(obj)?obj:[obj];
      const keys=[];
      arr.forEach(o=>{if(o&&typeof o==="object")Object.keys(o).forEach(k=>{if(!keys.includes(k))keys.push(k)})});
      return keys.map(k=>{
        let t="null", sub=null, isArr=false;
        for(const o of arr){
          const v=o?o[k]:undefined;
          if(v===undefined)continue;
          const kd=kind(v);
          if(kd==="null")continue;
          if(kd==="array"){
            const first=v.find(x=>x!==null&&x!==undefined);
            t="array";
            if(first&&typeof first==="object"){sub=cap(k);isArr=true;}
            else if(first!==undefined){t="array:"+kind(first);}
          } else if(kd==="object"){t="object";sub=cap(k);isArr=false;}
          else if(kd==="number"){t=Number.isInteger(v)?"int":"float";}
          else t=kd;
          break;
        }
        return {key:k,type:t,sub,isArr};
      });
    };
    const build=(obj,typeName)=>{
      const fields=fieldsOf(obj);
      fields.forEach(f=>{
        if(f.sub){
          const sample=Array.isArray(obj)?obj.find(o=>o&&typeof o[f.key]==="object"):(obj?obj[f.key]:null);
          if(sample&&typeof sample==="object"&&!structs.find(s=>s.name===f.sub)) build(Array.isArray(sample)?sample:[sample], f.sub);
        }
      });
      structs.push({name:typeName,fields});
    };
    if(Array.isArray(data)){ build(data, root); } else if(data&&typeof data==="object"){ build(data, root); }
    else { out.textContent=T("محتاج object أو array في الجذر.","The root needs to be an object or an array."); return; }

    let code="";
    if(L==="go"){
      code=structs.slice().reverse().map(st=>{
        const lines=st.fields.map(f=>{
          let t="";
          if(f.sub) t=f.isArr?"[]"+f.sub:f.sub;
          else if(f.type==="int") t="int64";
          else if(f.type==="float") t="float64";
          else t=f.type.startsWith("array:")?"[]"+typeOf("go",f.type.slice(6)):typeOf("go",f.type);
          return "\t"+cap(f.key)+" "+t+' `json:"'+f.key+'"`';
        }).join("\n");
        return "type "+st.name+" struct {\n"+lines+"\n}";
      }).join("\n\n");
    } else if(L==="python"){
      code=structs.slice().reverse().map(st=>{
        const lines=st.fields.map(f=>{
          const t=f.sub?(f.isArr?"list["+f.sub+"]":f.sub):(f.type==="int"?"int":(f.type==="float"?"float":(f.type.startsWith("array:")?"list["+typeOf("python",f.type.slice(6))+"]":typeOf("python",f.type))));
          return "    "+snake(f.key)+": "+t;
        }).join("\n");
        return "@dataclass\nclass "+st.name+":\n"+lines;
      }).join("\n\n");
      code="from dataclasses import dataclass\n\n"+code;
    } else if(L==="rust"){
      code="use serde::Deserialize;\n\n"+structs.slice().reverse().map(st=>{
        const lines=st.fields.map(f=>{
          const t=f.sub?(f.isArr?"Vec<"+f.sub+">":f.sub):(f.type==="int"?"i64":(f.type==="float"?"f64":(f.type.startsWith("array:")?"Vec<"+typeOf("rust",f.type.slice(6))+">":typeOf("rust",f.type))));
          return "    pub "+snake(f.key)+": "+t+",";
        }).join("\n");
        return "#[derive(Debug, Deserialize)]\n#[serde(rename_all = \"camelCase\")]\npub struct "+st.name+" {\n"+lines+"\n}";
      }).join("\n\n");
    } else if(L==="php"){
      code="<?php\n\n"+structs.slice().reverse().map(st=>{
        const lines=st.fields.map(f=>"    public "+(f.sub?"array":"")+ (f.sub?"":"")+"$"+snake(f.key)+";").join("\n");
        return "class "+st.name+"\n{\n"+lines+"\n}";
      }).join("\n\n");
    } else {
      code=structs.slice().reverse().map(st=>{
        const lines=st.fields.map(f=>{
          const t=f.sub?(f.isArr?f.sub+"[]":f.sub):(f.type==="int"?"number":(f.type==="float"?"number":(f.type.startsWith("array:")?typeOf("typescript",f.type.slice(6))+"[]":typeOf("typescript",f.type))));
          return "  "+camel(f.key)+": "+t+";";
        }).join("\n");
        return "export interface "+st.name+" {\n"+lines+"\n}";
      }).join("\n\n");
    }
    out.textContent=code;
  };
  [inp,lang,nameIn].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"jc-copy",()=>out.textContent);
  run();
};

/* ---------------- 2. file splitter ---------------- */
I["file-splitter"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label style="display:inline-flex;align-items:center;gap:10px;cursor:pointer">
      <input type="file" id="fs-file" style="display:none">
      <span style="display:inline-block;padding:9px 16px;border-radius:999px;background:var(--brand);color:#fff;font-weight:600;font-size:.95rem">${T("اختار ملف","Pick a file")}</span>
      <span id="fs-info" style="color:var(--mute);font-size:.9rem">${T("مفيش ملف","No file")}</span>
    </label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
      <label style="flex:0 1 150px">${TXT("Part size (MB)")}<input type="number" id="fs-size" value="5" min="0.1" step="0.1" dir="ltr"></label>
      <label style="flex:0 1 150px">${TXT("or number of parts")}<input type="number" id="fs-parts" min="2" step="1" placeholder="—" dir="ltr"></label>
      <button type="button" id="fs-go" disabled>${T("قسّم الملف","Split the file")}</button>
    </div>
    <div id="fs-list" style="display:grid;gap:8px"></div>
  `)}
  ${note(TXT("Splits a file into parts that fit a limit: an email attachment, a chat upload, a USB stick. The parts are cut in the tab and saved one by one; nothing is uploaded. To put them back together, join them in order with any binary join tool."))}
  </div>`;
  const file=$("#fs-file",el),info=$("#fs-info",el),size=$("#fs-size",el),parts=$("#fs-parts",el),go=$("#fs-go",el),list=$("#fs-list",el);
  let cur=null;
  const mb=n=>(n/1048576).toFixed(n<10485760?2:1)+" MB";
  file.addEventListener("change",()=>{
    cur=file.files&&file.files[0]||null;
    if(cur){info.textContent=cur.name+" · "+mb(cur.size);go.disabled=false}
    else{info.textContent=T("مفيش ملف","No file");go.disabled=true}
    list.innerHTML="";
  });
  go.addEventListener("click",async()=>{
    if(!cur)return;
    let chunk;
    const n=parseInt(parts.value,10);
    if(n>1) chunk=Math.ceil(cur.size/n);
    else chunk=Math.max(1024,Math.round(parseFloat(size.value||"5")*1048576));
    const total=Math.ceil(cur.size/chunk);
    list.innerHTML="";
    if(total<2){list.innerHTML='<p style="margin:0;color:var(--mute)">'+T("الملف أصغر من الحجم ده، مش محتاج تقسيم.","The file is smaller than that, so it does not need splitting.")+'</p>';return}
    const base=cur.name.replace(/\.[^.]+$/,"");
    const ext=(cur.name.match(/\.[^.]+$/)||[""])[0];
    for(let i=0;i<total;i++){
      const blob=cur.slice(i*chunk,Math.min(cur.size,(i+1)*chunk));
      const name=base+".part"+(i+1)+"of"+total+ext;
      const row=document.createElement("div");
      row.style.cssText="display:flex;gap:12px;align-items:center;flex-wrap:wrap";
      row.innerHTML='<span style="min-width:210px;font-size:.9rem">'+name+'</span><span style="color:var(--mute);font-size:.85rem">'+mb(blob.size)+'</span>';
      const b=document.createElement("button");
      b.type="button";b.textContent=T("نزّل","Download");
      b.addEventListener("click",()=>dl(blob,name));
      row.appendChild(b);
      list.appendChild(row);
    }
  });
};

/* ---------------- 3. text encoding converter ---------------- */
I["text-encoding-converter"]=el=>{
  el.className="stage live";
  const ENCS=[["utf-8","UTF-8"],["windows-1256","Windows-1256 (Arabic)"],["windows-1252","Windows-1252 (Western)"],
              ["iso-8859-1","ISO-8859-1"],["utf-16le","UTF-16 LE"],["utf-16be","UTF-16 BE"]];
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label style="display:inline-flex;align-items:center;gap:10px;cursor:pointer">
      <input type="file" id="te-file" style="display:none">
      <span style="display:inline-block;padding:9px 16px;border-radius:999px;background:var(--brand);color:#fff;font-weight:600;font-size:.95rem">${T("اختار ملف نصي","Pick a text file")}</span>
      <span id="te-info" style="color:var(--mute);font-size:.9rem">${T("مفيش ملف","No file")}</span>
    </label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
      <label style="flex:1 1 170px">${TXT("The file is in")}<select id="te-src">${ENCS.map(e=>'<option value="'+e[0]+'">'+e[1]+'</option>').join("")}</select></label>
      <label style="flex:1 1 170px">${TXT("Save it as")}<select id="te-dst">${ENCS.map(e=>'<option value="'+e[0]+'">'+e[1]+'</option>').join("")}</select></label>
      <button type="button" id="te-go" disabled>${T("حوّل ونزّل","Convert and download")}</button>
    </div>
    ${outBox("te-preview","max-height:220px;overflow:auto")}
  `)}
  ${note(TXT("Reads a text file in one encoding and saves it in another: the usual case is an old Arabic file in Windows-1256 that opens as rubbish in UTF-8, or the other way round. The preview shows the first lines as the chosen encoding reads them, so you can pick the one that looks right."))}
  </div>`;
  const file=$("#te-file",el),info=$("#te-info",el),src=$("#te-src",el),dst=$("#te-dst",el),go=$("#te-go",el),prev=$("#te-preview",el);
  let cur=null,buf=null;
  src.value="windows-1256"; dst.value="utf-8";
  const decode=()=>{
    if(!buf){prev.textContent="";return}
    try{
      const txt=new TextDecoder(src.value,{fatal:false}).decode(buf);
      prev.textContent=txt.slice(0,600)+(txt.length>600?"\n…":"");
    }catch(e){prev.textContent=T("المتصفح مش عارف الترميز ده.","This browser does not know that encoding.")}
  };
  file.addEventListener("change",async()=>{
    cur=file.files&&file.files[0]||null;
    if(!cur){info.textContent=T("مفيش ملف","No file");go.disabled=true;buf=null;decode();return}
    info.textContent=cur.name+" · "+Math.round(cur.size/1024)+" KB";
    buf=new Uint8Array(await cur.arrayBuffer());
    go.disabled=false; decode();
  });
  src.addEventListener("change",decode);
  go.addEventListener("click",()=>{
    if(!buf)return;
    const txt=new TextDecoder(src.value,{fatal:false}).decode(buf);
    let outBytes;
    if(dst.value==="utf-8"){
      outBytes=new TextEncoder().encode(txt);
    } else {
      const table=buildTable(dst.value);
      const arr=new Uint8Array(txt.length*2);
      let n=0;
      for(const ch of txt){
        const code=ch.codePointAt(0);
        if(code<128){arr[n++]=code;continue}
        const b=table.get(code);
        if(b!==undefined){arr[n++]=b;continue}
        arr[n++]=63; // '?'
      }
      outBytes=arr.slice(0,n);
    }
    const base=cur.name.replace(/\.[^.]+$/,"");
    dl(new Blob([outBytes],{type:"text/plain;charset="+dst.value}), base+"-"+dst.value+".txt");
  });
  function buildTable(enc){
    const map=new Map();
    const dec=new TextDecoder(enc,{fatal:false});
    for(let i=128;i<256;i++){
      const ch=dec.decode(new Uint8Array([i]));
      if(ch&&ch!=="\uFFFD") map.set(ch.codePointAt(0),i);
    }
    return map;
  }
};
})();
