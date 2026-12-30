/* piclabs tools - batch 7: data tools (CSV, JSON, statistics) */
(()=>{
const{E,fmt,m2,N,text,form}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s),S=(k,l,v,o)=>({k,l,v,o});
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"text/plain"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${Math.max(1,Math.round(b.size/1024))} KB)`;out.append(a)};
const dl=(name,text,type="text/csv")=>({name,bytes:new Blob([text],{type}),type});
/* ---- CSV core ---- */
const parse=(txt,d=",")=>{const out=[];let row=[],cell="",q=false;txt=txt.replace(/\r\n?/g,"\n");
 for(let i=0;i<txt.length;i++){const c=txt[i];
  if(q){if(c=='"'){if(txt[i+1]=='"'){cell+='"';i++}else q=false}else cell+=c}
  else if(c=='"')q=true;else if(c===d){row.push(cell);cell=""}else if(c=="\n"){row.push(cell);out.push(row);row=[];cell=""}else cell+=c}
 if(cell||row.length){row.push(cell);out.push(row)}
 return out.filter((r,i)=>!(r.length==1&&r[0]===""&&i==out.length-1))};
const toCSV=(rowsA,d=",")=>rowsA.map(r=>r.map(c=>{c=c==null?"":String(c);return /["\n\r]|^\s|\s$/.test(c)||c.includes(d)?'"'+c.replace(/"/g,'""')+'"':c}).join(d)).join("\r\n");
const sniff=t=>{const line=t.split("\n")[0]||"";const c={",":(line.match(/,/g)||[]).length,";":(line.match(/;/g)||[]).length,"\t":(line.match(/\t/g)||[]).length,"|":(line.match(/\|/g)||[]).length};return Object.entries(c).sort((a,b)=>b[1]-a[1])[0][1]?Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]:","};
const isNum=v=>v!==""&&!isNaN(+v)&&/^-?\d*\.?\d+([eE][-+]?\d+)?$/.test(String(v).trim());
const colStats=(rowsA,ci)=>{const v=rowsA.map(r=>r[ci]).filter(x=>x!==""&&x!=null);const nums=v.filter(isNum).map(Number);const empty=rowsA.length-v.length;
 const uniq=new Set(v).size;
 const r={count:v.length,empty,unique:uniq,type:nums.length===v.length&&v.length?"number":v.every(x=>/^\d{4}-\d{2}-\d{2}/.test(x))?"date":"text"};
 if(r.type=="number"&&nums.length){const s=[...nums].sort((a,b)=>a-b),mean=nums.reduce((a,b)=>a+b,0)/nums.length,med=s.length%2?s[(s.length-1)/2]:(s[s.length/2-1]+s[s.length/2])/2;
  const sd=Math.sqrt(nums.reduce((a,b)=>a+(b-mean)**2,0)/nums.length),q1=s[Math.floor(s.length*.25)],q3=s[Math.floor(s.length*.75)],iqr=q3-q1;
  Object.assign(r,{min:s[0],max:s[s.length-1],mean,median:med,sd,outliers:nums.filter(x=>x<q1-1.5*iqr||x>q3+1.5*iqr).length})}
 return r};
const readFile=f=>f.text();
const csvTool=(fs,btn,run)=>el=>{stage(el,`<label>Choose a CSV file<input type="file" id="f" accept=".csv,.tsv,.txt,text/csv,text/plain"></label><label style="display:block">…or paste data<textarea id="ta" rows="5" spellcheck="false" placeholder="a,b,c&#10;1,2,3"></textarea></label><div class="grid" id="fl"></div><button id="go">${btn}</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 const box=$("#fl",el);window.H.mk(box,fs||[]);
 $("#go",el).onclick=async()=>{const out=$("#out",el),res=$("#res",el);out.innerHTML="";res.innerHTML="";out.textContent=PLTXT("Working…");
  try{const f=$("#f",el).files[0];const txt=f?await readFile(f):$("#ta",el).value;if(!txt.trim())throw Error("Pick a file or paste some data.");
   const v=window.H.vals(box,fs||[]);const r=await run(txt,v,f);out.innerHTML="";
   for(const x of r){if(x.bytes)link(out,x);if(x.rows)rows(res,x.rows);if(x.html)$("#out",el).insertAdjacentHTML("beforebegin",x.html)}
  }catch(e){out.textContent=PLE(e)}}};
Object.assign(I,{
"csv-validator":csvTool([],"Run",txt=>{const d=sniff(txt),r=parse(txt,d),head=r[0]||[],body=r.slice(1);const issues=[];const seen={};
 head.forEach((h,i)=>{const k=h.trim().toLowerCase();if(!k)issues.push(PLT(`Column ${i+1} has an empty header`,`العمود ${i+1} ترويسته فاضية`));else if(seen[k])issues.push(PLT(`Duplicate header "${h}"`,`ترويسة مكررة "${h}"`));seen[k]=1});
 body.forEach((row,i)=>{if(row.length!==head.length)issues.push(PLT(`Row ${i+2} has ${row.length} cells, header has ${head.length}`,`السطر ${i+2} فيه ${row.length} خلية والترويسة فيها ${head.length}`))});
 const blank=body.filter(r=>r.every(c=>!c.trim())).length;if(blank)issues.push(PLT(`${blank} completely empty row(s)`,`${blank} صف فاضي بالكامل`));
 return[{rows:[["Delimiter",d=="\t"?PLT("tab","تاب"):d],["Columns",head.length],["Data rows",body.length],["Issues",issues.length],...issues.slice(0,60).map((x,i)=>[PLT(`Issue ${i+1}`,`مشكلة ${i+1}`),x])]}]}),
"csv-formatter":csvTool([S("d","Delimiter","auto",["auto","comma","semicolon","tab","pipe"]),S("q","Quoting","as needed",["as needed","always","never"]),S("t","Trim cells","yes",["yes","no"])],"Run",(txt,v)=>{
 const d=v.d=="auto"?sniff(txt):v.d=="comma"?",":v.d=="semicolon"?";":v.d=="tab"?"\t":"|";let r=parse(txt,d);if(v.t=="yes")r=r.map(row=>row.map(c=>c.trim()));
 const out=v.q=="always"?r.map(row=>row.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(d)).join("\r\n"):v.q=="never"?r.map(row=>row.map(c=>String(c).replace(/["\n]/g,"")).join(d)).join("\r\n"):toCSV(r,d);
 return[dl("formatted.csv",out)]}),
"csv-delimiter-converter":csvTool([S("d","Convert to","semicolon",["comma","semicolon","tab","pipe"])],"Run",(txt,v)=>{const d=v.d=="comma"?",":v.d=="semicolon"?";":v.d=="tab"?"\t":"|";const r=parse(txt,sniff(txt));return[dl(`converted${d=="\t"?".tsv":".csv"}`,toCSV(r,d))]}),
"csv-to-tsv":csvTool([],"Run",txt=>{const r=parse(txt,sniff(txt));return[dl("data.tsv",toCSV(r,"\t"),"text/tab-separated-values")]}),
"tsv-to-csv":csvTool([],"Run",txt=>{const r=parse(txt,"\t");return[dl("data.csv",toCSV(r,","))]}),
"csv-analyzer":csvTool([],"Run",txt=>{const d=sniff(txt),r=parse(txt,d),head=r[0],body=r.slice(1);const out=[["Rows",body.length],["Columns",head.length],["Delimiter",d=="\t"?"tab":d]];
 head.forEach((h,i)=>{const st=colStats(body,i);out.push([h,`${st.type} · ${st.count} filled, ${st.empty} empty, ${st.unique} unique`+(st.type=="number"?` · min ${fmt(st.min)}, max ${fmt(st.max)}, mean ${m2(st.mean)}, median ${fmt(st.median)}, outliers ${st.outliers}`:"")])});
 return[{rows:out}]}),
"csv-missing":csvTool([],"Run",txt=>{const d=sniff(txt),r=parse(txt,d),head=r[0],body=r.slice(1);const out=[["Total rows",body.length]];
 head.forEach((h,i)=>{const miss=body.filter(x=>!x[i]||!String(x[i]).trim()).length;out.push([h||`Column ${i+1}`,`${miss} empty (${Math.round(miss/Math.max(1,body.length)*100)}%)`])});return[{rows:out}]}),
"csv-duplicates":csvTool([S("a","Action","remove duplicates",["remove duplicates","count only"])],"Run",(txt,v)=>{const d=sniff(txt),r=parse(txt,d),head=r[0],body=r.slice(1);const seen=new Map();const keep=[];let dup=0;
 body.forEach(row=>{const k=row.join("\u0001");if(seen.has(k)){dup++}else{seen.set(k,1);keep.push(row)}});
 const res=[{rows:[["Data rows",body.length],["Duplicate rows",dup],["Unique rows",keep.length]]}];
 if(v.a=="remove duplicates")res.push(dl("deduped.csv",toCSV([head,...keep],d)));return res}),
"csv-merge-columns":csvTool([S("a","First column","1"),S("b","Second column","2"),S("s","Separator"," ")],"Run",(txt,v)=>{const d=sniff(txt),r=parse(txt,d);const a=+v.a-1,b=+v.b-1;const out=r.map(row=>[...row,String(row[a]??"")+v.s+String(row[b]??"")]);return[dl("merged.csv",toCSV(out,d)),{rows:[["Columns now",out[0].length]]}]}),
"csv-split-column":csvTool([S("c","Column number","1"),S("s","Split on",",")],"Run",(txt,v)=>{const d=sniff(txt),r=parse(txt,d),ci=+v.c-1;const parts=r.map(row=>{const c=String(row[ci]??"").split(v.s);return [...row.slice(0,ci),...c,...row.slice(ci+1)]});const max=Math.max(...parts.map(p=>p.length));return[dl("split.csv",toCSV(parts,d)),{rows:[["Widest row",max+" cells"]]}]}),
"csv-cleaner":csvTool([S("t","Trim cells","yes",["yes","no"]),S("e","Drop empty rows","yes",["yes","no"]),S("d","Remove duplicates","yes",["yes","no"]),S("h","First row is a header","yes",["yes","no"])],"Run",(txt,v)=>{const d=sniff(txt);let r=parse(txt,d);const head=v.h=="yes"?r[0]:null;let body=v.h=="yes"?r.slice(1):r;
 if(v.t=="yes")body=body.map(row=>row.map(c=>c.trim()));if(v.e=="yes")body=body.filter(row=>row.some(c=>c!==""));let removed=0;
 if(v.d=="yes"){const seen=new Set();const k=[];body.forEach(row=>{const key=row.join("\u0001");if(seen.has(key))removed++;else{seen.add(key);k.push(row)}});body=k}
 return[dl("clean.csv",toCSV(head?[head,...body]:body,d)),{rows:[["Rows kept",body.length],["Duplicates removed",removed],["Columns",(head||body[0]||[]).length]]}]}),
"csv-sort-filter":csvTool([S("s","Sort by column (number)","1"),S("o","Order","ascending",["ascending","descending"]),S("q","Only rows containing","")],"Run",(txt,v)=>{const d=sniff(txt),r=parse(txt,d);const head=r[0],body=r.slice(1);const ci=+v.s-1;
 let out=body.filter(row=>!v.q||row.join(" ").toLowerCase().includes(v.q.toLowerCase()));
 out.sort((a,b)=>{const x=a[ci]??"",y=b[ci]??"";const n=isNum(x)&&isNum(y)?+x-+y:String(x).localeCompare(String(y));return v.o=="descending"?-n:n});
 return[dl("sorted.csv",toCSV([head,...out],d)),{rows:[["Rows",out.length],["Sorted by",head[ci]||("column "+v.s)]]}]}),
"csv-to-sql":csvTool([S("t","Table name","my_table")],"Run",(txt,v)=>{const d=sniff(txt),r=parse(txt,d),head=r[0].map(h=>h.trim().replace(/[^\w]/g,"_").toLowerCase()),body=r.slice(1);
 const col=c=>/^-?\d+(\.\d+)?$/.test(c)?c:"'"+String(c).replace(/'/g,"''")+"'";
 const create=`CREATE TABLE ${v.t} (\n${head.map(h=>`  ${h} TEXT`).join(",\n")}\n);\n`;
 const ins=`INSERT INTO ${v.t} (${head.join(", ")}) VALUES\n`+body.map(row=>"("+head.map((_,i)=>col(row[i]??"")).join(", ")+")").join(",\n")+";";
 return[dl("data.sql",create+"\n"+ins,"text/plain"),{rows:[["Columns",head.length],["Rows",body.length]]}]}),
"csv-chart":csvTool([S("t","Chart","bar",["bar","line","histogram","scatter","pie"]),S("x","X column (number)","1"),S("y","Y column (number)","2"),S("ti","Title","")],"Run",(txt,v)=>{const d=sniff(txt),r=parse(txt,d),head=r[0],body=r.slice(1);const xi=+v.x-1,yi=+v.y-1;
 let data=body.map(row=>({x:row[xi],y:row[yi]})).filter(p=>p.x!==""&&p.y!=="");
 const numeric=data.every(p=>isNum(p.x)&&isNum(p.y));
 if(numeric)data=data.map(p=>({x:+p.x,y:+p.y}));
 const W=760,H=380,pad=54,c=document.createElement("canvas");c.width=W;c.height=H;c.style.cssText="width:100%;max-width:760px;background:var(--panel);border:1px solid var(--line);border-radius:8px";const g=c.getContext("2d");
 g.fillStyle="#fff";g.fillRect(0,0,W,H);g.fillStyle="#16181d";g.font="600 15px sans-serif";g.fillText(v.ti||`${head[yi]} by ${head[xi]}`,pad,26);
 const xs=data.map(p=>p.x),ys=data.map(p=>p.y);const minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 const px=x=>pad+(x-minX)/(maxX-minX||1)*(W-pad*2),py=y=>H-pad-(y-minY)/(maxY-minY||1)*(H-pad*1.7);
 g.strokeStyle="#d9d6cd";g.lineWidth=1;for(let i=0;i<=4;i++){const y=H-pad-(H-pad*1.7)*i/4;g.beginPath();g.moveTo(pad,y);g.lineTo(W-pad,y);g.stroke();g.fillStyle="#5d6470";g.font="11px sans-serif";g.fillText(fmt(minY+(maxY-minY)*i/4),6,y+4)}
 g.fillStyle="#2b4eff";
 if(v.t=="line"){g.strokeStyle="#2b4eff";g.lineWidth=2;g.beginPath();data.forEach((p,i)=>i?g.lineTo(px(p.x),py(p.y)):g.moveTo(px(p.x),py(p.y)));g.stroke()}
 else if(v.t=="scatter"||v.t=="histogram"){data.forEach(p=>{g.beginPath();g.arc(px(p.x),py(p.y),v.t=="histogram"?4:3.5,0,7);g.fill()})}
 else if(v.t=="pie"){const total=ys.reduce((a,b)=>a+b,0)||1;let a=-Math.PI/2;const cols=["#2b4eff","#ff3d81","#12a594","#f76b15","#8e4ec6","#30a46c","#e5484d","#ab6400"];data.slice(0,8).forEach((p,i)=>{const ang=p.y/total*Math.PI*2;g.beginPath();g.moveTo(W/2,H/2+20);g.arc(W/2,H/2+20,Math.min(W,H)/2-70,a,a+ang);g.closePath();g.fillStyle=cols[i%8];g.fill();a+=ang})}
 else{const bw=(W-pad*2)/Math.max(1,data.length);data.forEach((p,i)=>{const h=(H-pad*1.7)-(py(p.y)-pad);g.fillRect(pad+i*bw+1,py(p.y),Math.max(1,bw-2),H-pad-py(p.y))})}
 const holder=document.createElement("div");holder.append(c);
 return[{rows:[["Points",data.length],["Range",`${head[yi]}: ${fmt(minY)} → ${fmt(maxY)}`],["X",`${head[xi]}: ${fmt(minX)} → ${fmt(maxX)}`]],html:holder.innerHTML}]}),
"csv-studio":csvTool([],"Run",txt=>{const d=sniff(txt),r=parse(txt,d),head=r[0],body=r.slice(1);const out=[["Rows",body.length],["Columns",head.length],["Delimiter",d=="\t"?"tab":d],["File size",fmt(txt.length)+" chars"]];
 head.forEach((h,i)=>{const st=colStats(body,i);out.push([h,`${st.type} · ${st.unique} unique · ${st.empty} empty`+(st.type=="number"?` · mean ${m2(st.mean)} · min ${fmt(st.min)} · max ${fmt(st.max)}`:"")])});
 return[{rows:out},dl("clean.csv",toCSV([head,...body.map(x=>x.map(c=>c.trim()))],d)),dl("profile.json",JSON.stringify({rows:body.length,columns:head.map((h,i)=>Object.assign({name:h},colStats(body,i)))},null,2),"application/json")]}),
"json-studio":text(s=>{let v;try{v=JSON.parse(s)}catch(e){throw Error("Invalid JSON: "+e.message)}
 const pretty=JSON.stringify(v,null,2),mini=JSON.stringify(v);const keys=[];const walk=(o,p="")=>{if(Array.isArray(o)){o.forEach((x,i)=>walk(x,p+"["+i+"]"))}else if(o&&typeof o=="object"){for(const k in o){keys.push(p?p+"."+k:k);walk(o[k],p?p+"."+k:k)}}};walk(v);
 return `Valid JSON.\nSize: ${s.length} chars → ${mini.length} minified\nType: ${Array.isArray(v)?"array of "+v.length:v&&typeof v=="object"?"object with "+Object.keys(v).length+" keys":typeof v}\nDepth paths: ${keys.length}\n\n${pretty.slice(0,4000)}`}),
"json-viewer":text(s=>{const v=JSON.parse(s);const out=[];const walk=(o,d)=>{const pad="  ".repeat(d);if(Array.isArray(o)){out.push(pad+"["+o.length+"]");o.forEach((x,i)=>{if(x&&typeof x=="object"){out.push(pad+"  "+i+":");walk(x,d+2)}else out.push(pad+"  "+i+": "+JSON.stringify(x))})}else if(o&&typeof o=="object"){for(const k in o){const x=o[k];if(x&&typeof x=="object"){out.push(pad+k+":");walk(x,d+1)}else out.push(pad+k+": "+JSON.stringify(x))}}};walk(v,0);return out.join("\n")}),
"json-diff":el=>{stage(el,`<div class="grid"><label>JSON A<textarea id="t0" rows="8" spellcheck="false"></textarea></label><label>JSON B<textarea id="t1" rows="8" spellcheck="false"></textarea></label></div><button id="go">Compare</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:60px"></pre>`);
 $("#go",el).onclick=()=>{try{const a=JSON.parse($("#t0",el).value),b=JSON.parse($("#t1",el).value);const out=[];
  const walk=(x,y,p)=>{if(x===y)return;const tx=Array.isArray(x)?"array":x===null?"null":typeof x,ty=Array.isArray(y)?"array":y===null?"null":typeof y;
   if(tx!==ty){out.push(`~ ${p||"root"}: ${tx} → ${ty} (${JSON.stringify(x)} → ${JSON.stringify(y)})`);return}
   if(tx=="object"||tx=="array"){const kx=Object.keys(x),ky=Object.keys(y);kx.forEach(k=>{if(!(k in y))out.push(`- ${p}${p?".":""}${k}: ${JSON.stringify(x[k])}`)});ky.forEach(k=>{if(!(k in x))out.push(`+ ${p}${p?".":""}${k}: ${JSON.stringify(y[k])}`)});kx.filter(k=>k in y).forEach(k=>walk(x[k],y[k],`${p}${p?".":""}${k}`));return}
   out.push(`~ ${p}: ${JSON.stringify(x)} → ${JSON.stringify(y)}`)};
  walk(a,b,"");$("#o",el).textContent=out.length?out.join("\n"):"The two documents are identical (key order ignored)."}catch(e){$("#o",el).textContent=PLE(e)}}},
"json-schema":text(s=>{const v=JSON.parse(s);const type=o=>Array.isArray(o)?"array":o===null?"null":typeof o;
 const build=o=>{const t=type(o);if(t=="object"){const props={},req=[];for(const k in o){props[k]=build(o[k]);req.push(k)}return{type:"object",properties:props,required:req}}
  if(t=="array")return{type:"array",items:o.length?build(o[0]):{}};if(t=="number")return{type:Number.isInteger(o)?"integer":"number"};if(t=="string")return{type:"string"};if(t=="boolean")return{type:"boolean"};return{type:"null"}};
 return JSON.stringify(Object.assign({"$schema":"https://json-schema.org/draft/2020-12/schema",title:"Generated schema"},build(v)),null,2)}),
"json-to-sql":el=>{stage(el,`<label style="display:block">JSON array of objects<textarea id="t0" rows="8" spellcheck="false">[{"id":1,"name":"Ali","active":true},{"id":2,"name":"Sara","active":false}]</textarea></label><div class="grid"><label>Table name<input id="tb" value="my_table"></label></div><button id="go">Generate</button><div class="outs" id="out"></div><dl id="res"></dl><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;max-height:300px;overflow:auto"></pre>`);
 $("#go",el).onclick=()=>{try{const arr=JSON.parse($("#t0",el).value);if(!Array.isArray(arr)||!arr.length)throw Error("Give an array with at least one object");
  const cols=[...new Set(arr.flatMap(o=>Object.keys(o)))];const val=v=>v==null?"NULL":typeof v=="number"?v:typeof v=="boolean"?(v?1:0):"'"+String(v).replace(/'/g,"''")+"'";
  const sql=`INSERT INTO ${$("#tb",el).value} (${cols.join(", ")}) VALUES\n`+arr.map(o=>"("+cols.map(c=>val(o[c])).join(", ")+")").join(",\n")+";";
  $("#o",el).textContent=sql;$("#res",el).innerHTML=`<dt>Rows</dt><dd>${arr.length}</dd><dt>Columns</dt><dd>${cols.length}</dd>`;$("#out",el).innerHTML="";link($("#out",el),dl("data.sql",sql,"text/plain"))}catch(e){$("#o",el).textContent=PLE(e)}}},
"json-path":el=>{stage(el,`<label style="display:block">JSON<textarea id="t0" rows="7" spellcheck="false">{"store":{"book":[{"title":"A","price":8},{"title":"B","price":12}]}}</textarea></label><div class="grid"><label>JSONPath (e.g. $.store.book[*].title)<input id="p" value="$.store.book[*].title"></label></div><button id="go">Query</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:50px"></pre><p class="msg" style="color:var(--mute)">Supports $ root, .key, [n], [*], ..key and [?(@.key comparison)].</p>`);
 $("#go",el).onclick=()=>{try{const data=JSON.parse($("#t0",el).value);const p=$("#p",el).value.trim();
  let cur=[data];const parts=p.replace(/^\$/,"").match(/\.\.?[\w-]+|\[\*\]|\[\d+\]|\[\?\([^\]]+\)\]/g)||[];
  for(const part of parts){const next=[];
   if(part=="[*]")cur.forEach(v=>{if(Array.isArray(v))next.push(...v);else if(v&&typeof v=="object")next.push(...Object.values(v))});
   else if(/^\[\d+\]$/.test(part)){const i=+part.slice(1,-1);cur.forEach(v=>{if(Array.isArray(v)&&v[i]!==undefined)next.push(v[i])})}
   else if(part.startsWith("..")){const key=part.slice(2);const deep=v=>{if(Array.isArray(v))v.forEach(deep);else if(v&&typeof v=="object"){for(const k in v){if(k===key)next.push(v[k]);deep(v[k])}}};cur.forEach(deep)}
   else if(part.startsWith("[?(")){const expr=part.slice(3,-2);cur.forEach(v=>{if(Array.isArray(v))v.forEach(item=>{const m=expr.match(/@\.([\w-]+)\s*(==|!=|>|<|>=|<=)\s*(.+)/);if(m){const left=item[m[1]],right=m[3].trim().replace(/^['"]|['"]$/g,"");const num=!isNaN(+right);const a=num?+left:left,b=num?+right:right;const ok={"==":a===b,"!=":a!==b,">":a>b,"<":a<b,">=":a>=b,"<=":a<=b}[m[2]];if(ok)next.push(item)}})})}
   else{const key=part.slice(1);cur.forEach(v=>{if(v&&typeof v=="object"&&key in v)next.push(v[key])})}
   cur=next}
  $("#o",el).textContent=cur.length?JSON.stringify(cur.length==1?cur[0]:cur,null,2):"No matches."}catch(e){$("#o",el).textContent=PLE(e)}}},
"yaml-json":el=>{stage(el,`<div class="grid"><label>Input<select id="m"><option>YAML → JSON</option><option>JSON → YAML</option></select></label></div><label style="display:block">Paste<textarea id="i" rows="8" spellcheck="false"></textarea></label><button id="go">Convert</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:50px"></pre>`);
 const loadY=async()=>{if(window.jsyaml)return jsyaml;await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/js-yaml/4.1.0/js-yaml.min.js";s.onload=ok;s.onerror=()=>no(Error("Could not load the YAML parser."));document.head.append(s)});return jsyaml};
 $("#go",el).onclick=async()=>{try{const Y=await loadY(),t=$("#i",el).value;
  $("#o",el).textContent=$("#m",el).value.startsWith("YAML")?JSON.stringify(Y.load(t),null,2):Y.dump(JSON.parse(t),{indent:2,lineWidth:120})}catch(e){$("#o",el).textContent=PLE(e)}}},
"mock-csv":el=>{stage(el,`<div class="grid"><label>Rows<input type="number" id="n" value="20"></label><label>Columns (name:type)<input id="c" value="id:int,name:name,email:email,age:int,city:city,active:bool"></label></div><button id="go">Generate</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;max-height:280px;overflow:auto"></pre><p class="msg" style="color:var(--mute)">Types: int, float, name, first, last, email, phone, city, country, date, bool, uuid, word, sentence.</p>`);
 const R=(a)=>a[Math.floor(Math.random()*a.length)];
 const GEN={int:()=>Math.floor(Math.random()*1000),float:()=>Math.round(Math.random()*100000)/100,name:()=>R(["Ali Hassan","Sara Nabil","Omar Adel","Nour Salem","Hana Fouad","Youssef Kamal"]),first:()=>R(["Ali","Sara","Omar","Nour","Hana","Youssef"]),last:()=>R(["Hassan","Nabil","Adel","Salem","Fouad","Kamal"]),email:()=>R(["ali","sara","omar","nour","hana"])+"@"+R(["example.com","mail.com","test.org"]),phone:()=>"+2010"+Math.floor(1e7+Math.random()*9e7),city:()=>R(["Cairo","Alexandria","Giza","Luxor","Aswan"]),country:()=>R(["Egypt","Saudi Arabia","UAE","Morocco"]),date:()=>new Date(Date.now()-Math.random()*3e10).toISOString().slice(0,10),bool:()=>Math.random()>.5,uuid:()=>crypto.randomUUID(),word:()=>R(["alpha","beta","gamma","delta","omega"]),sentence:()=>"The quick brown fox jumps over the lazy dog"};
 $("#go",el).onclick=()=>{const n=Math.min(500,Math.max(1,+$("#n",el).value||1)),cols=$("#c",el).value.split(",").map(x=>x.trim()).filter(Boolean).map(x=>{const[a,b]=x.split(":");return{name:a.trim(),type:(b||"word").trim()}});
  const data=[cols.map(c=>c.name),...[...Array(n)].map(()=>cols.map(c=>(GEN[c.type]||GEN.word)()))];const csv=toCSV(data,",");
  $("#o",el).textContent=csv.split("\r\n").slice(0,8).join("\n")+(n>7?`\n… ${n-7} more rows`:"");$("#out",el).innerHTML="";link($("#out",el),dl("mock.csv",csv))}},
"mock-data-generator":el=>{stage(el,`<div class="grid"><label>Kind<select id="k"><option>users</option><option>orders</option><option>products</option></select></label><label>Records<input type="number" id="n" value="10"></label><label>Format<select id="f"><option>JSON</option><option>CSV</option><option>SQL</option><option>TypeScript</option></select></label></div><button id="go">Generate</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;max-height:300px;overflow:auto"></pre>`);
 const R=a=>a[Math.floor(Math.random()*a.length)],names=["Ali Hassan","Sara Nabil","Omar Adel","Nour Salem","Hana Fouad","Youssef Kamal","Mona Farid","Khaled Sami"];
 const make=(k,i)=>k=="users"?{id:i+1,name:R(names),email:R(["ali","sara","omar","nour","hana","mona"]).toLowerCase()+"."+(i+1)+"@example.com",age:18+Math.floor(Math.random()*45),city:R(["Cairo","Alexandria","Giza","Luxor"]),active:Math.random()>.3,createdAt:new Date(Date.now()-Math.random()*3e10).toISOString().slice(0,10)}
  :k=="orders"?{id:1000+i,userId:1+Math.floor(Math.random()*20),total:Math.round(Math.random()*200000)/100,status:R(["pending","paid","shipped","cancelled"]),items:1+Math.floor(Math.random()*5),createdAt:new Date(Date.now()-Math.random()*1e10).toISOString().slice(0,10)}
  :{id:"SKU-"+String(100+i),title:R(["Wireless Mouse","USB-C Cable","Notebook A5","Desk Lamp","Phone Stand"])+" "+i,price:Math.round(Math.random()*90000)/100,stock:Math.floor(Math.random()*200),category:R(["office","electronics","stationery"])};
 $("#go",el).onclick=()=>{const n=Math.min(500,Math.max(1,+$("#n",el).value||1)),k=$("#k",el).value,f=$("#f",el).value;const data=[...Array(n)].map((_,i)=>make(k,i));
  let out="";if(f=="JSON")out=JSON.stringify(data,null,2);else if(f=="CSV"){const cols=Object.keys(data[0]);out=toCSV([cols,...data.map(o=>cols.map(c=>o[c]))],",")}
  else if(f=="SQL"){const cols=Object.keys(data[0]);out=`INSERT INTO ${k} (${cols.join(", ")}) VALUES\n`+data.map(o=>"("+cols.map(c=>typeof o[c]=="number"?o[c]:"'"+String(o[c]).replace(/'/g,"''")+"'").join(", ")+")").join(",\n")+";"}
  else{const cols=Object.keys(data[0]);out=`export interface ${k[0].toUpperCase()+k.slice(1)} {\n`+cols.map(c=>`  ${c}: ${typeof data[0][c]=="number"?"number":typeof data[0][c]=="boolean"?"boolean":"string"};`).join("\n")+"\n}"}
  $("#o",el).textContent=out;$("#out",el).innerHTML="";const ext=f=="JSON"?"json":f=="CSV"?"csv":f=="SQL"?"sql":"ts";link($("#out",el),dl(`mock-${k}.${ext}`,out,"text/plain"))}},
"statistics-calculator":text(s=>{const a=(s.match(/-?\d+(\.\d+)?([eE][-+]?\d+)?/g)||[]).map(Number);if(!a.length)return "Add some numbers.";
 const n=a.length,sum=a.reduce((x,y)=>x+y,0),mean=sum/n,sorted=[...a].sort((x,y)=>x-y),median=n%2?sorted[(n-1)/2]:(sorted[n/2-1]+sorted[n/2])/2;
 const counts={};a.forEach(x=>counts[x]=(counts[x]||0)+1);const maxC=Math.max(...Object.values(counts));const mode=Object.keys(counts).filter(k=>counts[k]===maxC);
 const varS=a.reduce((x,y)=>x+(y-mean)**2,0)/(n-1||1),varP=a.reduce((x,y)=>x+(y-mean)**2,0)/n;
 const p=q=>{const idx=(n-1)*q,lo=Math.floor(idx),hi=Math.ceil(idx);return sorted[lo]+(sorted[hi]-sorted[lo])*(idx-lo)};
 const q1=p(.25),q3=p(.75),iqr=q3-q1,out=a.filter(x=>x<q1-1.5*iqr||x>q3+1.5*iqr);
 return [`Count: ${n}`,`Sum: ${fmt(sum)}`,`Mean: ${fmt(mean)}`,`Median: ${fmt(median)}`,`Mode: ${maxC>1?mode.join(", "):"none"}`,`Min: ${fmt(sorted[0])}`,`Max: ${fmt(sorted[n-1])}`,`Range: ${fmt(sorted[n-1]-sorted[0])}`,`Sample SD: ${fmt(Math.sqrt(varS))}`,`Population SD: ${fmt(Math.sqrt(varP))}`,`Sample variance: ${fmt(varS)}`,`Q1: ${fmt(q1)}`,`Q3: ${fmt(q3)}`,`IQR: ${fmt(iqr)}`,`Outliers (1.5×IQR): ${out.length?out.join(", "):"none"}`].join("\n")}),
"standard-deviation":text(s=>{const a=(s.match(/-?\d+(\.\d+)?/g)||[]).map(Number);if(a.length<2)throw Error("Add at least two numbers.");
 const n=a.length,mean=a.reduce((x,y)=>x+y,0)/n,ss=a.reduce((x,y)=>x+(y-mean)**2,0);
 return [`Count: ${n}`,`Mean: ${fmt(mean)}`,`Sum of squares: ${fmt(ss)}`,`Sample variance (n-1): ${fmt(ss/(n-1))}`,`Sample SD: ${fmt(Math.sqrt(ss/(n-1)))}`,`Population variance (n): ${fmt(ss/n)}`,`Population SD: ${fmt(Math.sqrt(ss/n))}`,`Coefficient of variation: ${fmt(Math.sqrt(ss/(n-1))/mean*100)}%`].join("\n")}),
"percentile-calculator":text(s=>{const a=(s.match(/-?\d+(\.\d+)?/g)||[]).map(Number).sort((x,y)=>x-y);if(!a.length)throw Error("Add some numbers.");
 const n=a.length,p=q=>{const i=(n-1)*q/100,lo=Math.floor(i),hi=Math.ceil(i);return a[lo]+(a[hi]-a[lo])*(i-lo)};
 const out=[];for(const q of[1,5,10,25,50,75,90,95,99])out.push(`P${q}: ${fmt(p(q))}`);out.push(`Min: ${fmt(a[0])}`,`Max: ${fmt(a[n-1])}`,`Count: ${n}`,`IQR: ${fmt(p(75)-p(25))}`);return out.join("\n")})
});
})();
