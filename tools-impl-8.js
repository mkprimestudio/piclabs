/* piclabs tools - batch 8: text, files and security tools */
(()=>{
const{E,fmt,N,text,form}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s),S=(k,l,v,o)=>({k,l,v,o});
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/octet-stream"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${b.size<1024?b.size+" B":Math.round(b.size/1024)+" KB"})`;out.append(a)};
const kb=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
const loadJSZip=async()=>{if(window.JSZip)return JSZip;await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";s.onload=ok;s.onerror=()=>no(Error("Could not load the ZIP engine. Check your connection."));document.head.append(s)});return JSZip};
const loadQR=async()=>{if(window.qrcode)return qrcode;await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js";s.onload=ok;s.onerror=()=>no(Error("Could not load the QR engine."));document.head.append(s)});return qrcode};
const md2html=md=>{const inl=s=>E(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>").replace(/(^|[^*])\*([^*]+)\*/g,"$1<em>$2</em>").replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g,'<a href="$2" rel="noopener noreferrer">$1</a>');
 const out=[];let code=false,list=null;
 for(const line of md.replace(/\r/g,"").split("\n")){
  if(/^```/.test(line)){out.push(code?"</pre>":"<pre>");code=!code;continue}
  if(code){out.push(E(line));continue}
  const h=line.match(/^(#{1,6})\s+(.*)$/),li=line.match(/^\s*([-*+]|\d+[.)])\s+(.*)$/);
  if(list&&!li){out.push(list=="ol"?"</ol>":"</ul>");list=null}
  if(h)out.push(`<h${h[1].length} id="${h[2].toLowerCase().replace(/[^\w\u0600-\u06FF]+/g,"-").replace(/^-|-$/g,"")}">${inl(h[2])}</h${h[1].length}>`);
  else if(li){const t=/^\d/.test(li[1])?"ol":"ul";if(list!=t){if(list)out.push(list=="ol"?"</ol>":"</ul>");out.push("<"+t+">");list=t}out.push(`<li>${inl(li[2])}</li>`)}
  else if(/^>\s?/.test(line))out.push(`<blockquote>${inl(line.replace(/^>\s?/,""))}</blockquote>`);
  else if(/^(-{3,}|\*{3,})$/.test(line.trim()))out.push("<hr>");
  else if(!line.trim())out.push("");
  else out.push(`<p>${inl(line)}</p>`)}
 if(list)out.push(list=="ol"?"</ol>":"</ul>");if(code)out.push("</pre>");
 return out.join("\n")};
const diffLines=(a,b)=>{const A=a.split("\n"),B=b.split("\n"),n=Math.max(A.length,B.length),out=[];let add=0,del=0;
 for(let i=0;i<n;i++){if(A[i]===B[i]){if(A[i]!==undefined)out.push("  "+A[i])}else{if(A[i]!==undefined){out.push("- "+A[i]);del++}if(B[i]!==undefined){out.push("+ "+B[i]);add++}}}
 return `- ${del} line(s) removed, + ${add} line(s) added\n\n`+out.join("\n")};
const pair=(labels,btn,fn)=>el=>{stage(el,`<div class="grid">${labels.map((l,i)=>`<label>${l}<textarea id="t${i}" rows="6" spellcheck="false"></textarea></label>`).join("")}</div><button id="go">${btn}</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:40px;overflow:auto"></pre><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const v=labels.map((_,i)=>$("#t"+i,el).value);const r=await fn(...v);if(typeof r=="string")$("#o",el).textContent=r;else if(Array.isArray(r))rows($("#res",el),r);else if(r&&r.rows)rows($("#res",el),r.rows)}catch(e){$("#o",el).textContent=PLE(e)}}};
const W=s=>s.replace(/([a-z0-9])([A-Z])/g,"$1 $2").split(/[^A-Za-z0-9]+/).filter(Boolean);
Object.assign(I,{
"duplicate-word-finder":text(s=>{const words=s.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[];const count={};words.forEach(w=>count[w]=(count[w]||0)+1);
 const doubles=[];for(let i=1;i<words.length;i++)if(words[i]===words[i-1])doubles.push(words[i]);
 const over=Object.entries(count).filter(([w,c])=>c>1&&w.length>2).sort((a,b)=>b[1]-a[1]).slice(0,25);
 return [`Words: ${words.length}`,`Repeated back to back: ${doubles.length?[...new Set(doubles)].join(", "):"none"}`,`Unique words: ${Object.keys(count).length}`,"","Most used:",...over.map(([w,c])=>`  ${w}: ${c}`)].join("\n")}),
"repeated-phrase-finder":text(s=>{const w=s.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[];const found=new Map();
 for(let n=2;n<=5;n++)for(let i=0;i+n<=w.length;i++){const p=w.slice(i,i+n).join(" ");found.set(p,(found.get(p)||0)+1)}
 const rep=[...found.entries()].filter(([p,c])=>c>1&&p.split(" ").length>=2).sort((a,b)=>b[1]-a[1]||b[0].length-a[0].length).slice(0,30);
 return rep.length?rep.map(([p,c])=>`${c}×  ${p}`).join("\n"):"No phrase repeats more than once."}),
"extract-phone-numbers":text(s=>{const src=window.PLAR?window.PLAR.toDigits(s,"latin"):s;const m=src.match(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{2,4}/g)||[];
 const clean=[...new Set(m.map(x=>x.trim()).filter(x=>x.replace(/\D/g,"").length>=7))];return clean.length?clean.join("\n"):"No phone numbers found."},
 v=>/[\u0660-\u0669\u06F0-\u06F9]/.test(v)?PLT("Those numbers were written with Arabic-Indic digits, so they are listed here in 0-9.","الأرقام دي كانت مكتوبة بأرقام هندية، فاتعرضت هنا بالأرقام اللاتينية 0-9."):""),
"fancy-to-plain-text":text(s=>{let o="";for(const ch of s){const c=ch.codePointAt(0);let out=ch;
  const map=(base,start,count,to)=>{if(c>=base&&c<base+count)out=String.fromCharCode(to+c-base)};
  map(0x1D400,0,26,65);map(0x1D41A,0,26,97);map(0x1D5A0,0,26,65);map(0x1D5BA,0,26,97);map(0x1D670,0,26,65);map(0x1D68A,0,26,97);
  map(0x1D7CE,0,10,48);map(0x1D7D8,0,10,48);map(0x24B6,0,26,65);map(0x24D0,0,26,97);map(0x1D4D0,0,26,65);map(0x1D4EA,0,26,97);
  if(ch==="\u0336")out="";o+=out}
 /* the Arabic styles this site adds use Unicode presentation forms and tatweel, so the plain
    text path strips those too and the result is ordinary Arabic letters again */
 const plain=window.PLAR?window.PLAR.fromPresentation(o):o;
 return plain.replace(/\u0640/g,"")}),
"find-replace":el=>{stage(el,`<label style="display:block">Text<textarea id="t0" rows="6" spellcheck="false"></textarea></label><div class="grid"><label>Find<input id="find" placeholder="text or pattern"></label><label>Replace with<input id="rep"></label><label>Mode<select id="mode"><option>Plain text</option><option>Regex</option><option>Case insensitive</option></select></label></div><button id="go">Replace</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:40px"></pre><dl id="res"></dl>`);
 $("#go",el).onclick=()=>{try{const t=$("#t0",el).value,f=$("#find",el).value,r=$("#rep",el).value,m=$("#mode",el).value;if(!f)throw Error("Type something to find.");
  const re=m=="Regex"?new RegExp(f,"g"):m=="Case insensitive"?new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi"):new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"g");
  const count=(t.match(re)||[]).length;$("#o",el).textContent=t.replace(re,r);rows($("#res",el),[["Replacements",count]])}catch(e){$("#o",el).textContent=PLE(e)}}},
"html-to-markdown":text(s=>{const d=new DOMParser().parseFromString(s,"text/html");d.querySelectorAll("script,style,noscript").forEach(n=>n.remove());
 const walk=(n,list=false)=>{let out="";for(const c of n.childNodes){
  if(c.nodeType===3){const t=c.textContent.replace(/\s+/g," ");if(t.trim())out+=t;continue}
  if(c.nodeType!==1)continue;const tag=c.tagName.toLowerCase();
  if(/^h[1-6]$/.test(tag))out+=`\n${"#".repeat(+tag[1])} ${c.textContent.trim()}\n\n`;
  else if(tag=="p")out+=`\n${walk(c).trim()}\n\n`;
  else if(tag=="br")out+="  \n";
  else if(tag=="strong"||tag=="b")out+=`**${walk(c).trim()}**`;
  else if(tag=="em"||tag=="i")out+=`*${walk(c).trim()}*`;
  else if(tag=="code")out+=`\`${c.textContent}\``;
  else if(tag=="pre")out+=`\n\`\`\`\n${c.textContent.trim()}\n\`\`\`\n\n`;
  else if(tag=="a")out+=`[${walk(c).trim()}](${c.getAttribute("href")||""})`;
  else if(tag=="img")out+=`![${c.getAttribute("alt")||""}](${c.getAttribute("src")||""})`;
  else if(tag=="li")out+=`- ${walk(c).trim()}\n`;
  else if(tag=="ul"||tag=="ol")out+=`\n${walk(c)}\n`;
  else if(tag=="blockquote")out+=`\n> ${walk(c).trim()}\n\n`;
  else if(tag=="hr")out+="\n---\n\n";
  else if(tag=="table"){out+="\n";c.querySelectorAll("tr").forEach((tr,i)=>{const cells=[...tr.children].map(td=>td.textContent.trim().replace(/\|/g,"\\|"));out+="| "+cells.join(" | ")+" |\n";if(i===0)out+="| "+cells.map(()=>"---").join(" | ")+" |\n"});out+="\n"}
  else out+=walk(c)}
 return out};
 return walk(d.body).replace(/\n{3,}/g,"\n\n").trim()}),
"markdown-diff":pair(["Markdown A","Markdown B"],"Compare",async(a,b)=>diffLines(a,b)),
"text-diff":pair(["Text A","Text B"],"Compare",async(a,b)=>diffLines(a,b)),
"markdown-editor":el=>{stage(el,`<div style="display:flex;gap:14px;flex-wrap:wrap"><label style="flex:1;min-width:280px">Markdown<textarea id="i" rows="16" spellcheck="false"># Title

Some **bold** text and a [link](https://piclabs.app).

- one
- two

\`\`\`js
console.log("hi");
\`\`\`</textarea></label><div style="flex:1;min-width:280px"><div class="msg" style="margin:0 0 6px;color:var(--mute)">Preview</div><div id="pv" style="background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:14px;min-height:320px;overflow:auto"></div></div></div><div class="outs" id="out" style="margin-top:10px"></div>`);
 const draw=()=>{$("#pv",el).innerHTML=md2html($("#i",el).value);$("#out",el).innerHTML="";link($("#out",el),{name:"document.html",bytes:new Blob([`<!doctype html><meta charset="utf-8"><title>Document</title><body style="font:16px/1.6 Georgia,serif;max-width:42rem;margin:2rem auto;padding:0 1rem">${md2html($("#i",el).value)}`],{type:"text/html"}),type:"text/html"})};
 $("#i",el).oninput=draw;draw()},
"markdown-preview":el=>{stage(el,`<label>Choose a Markdown file<input type="file" id="f" accept=".md,.markdown,text/plain"></label><label style="display:block;margin-top:8px">…or paste<textarea id="i" rows="8" spellcheck="false"></textarea></label><div id="pv" style="background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:18px;margin-top:10px;min-height:200px"></div>`);
 const draw=()=>{$("#pv",el).innerHTML=md2html($("#i",el).value)};
 $("#i",el).oninput=draw;$("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(f){$("#i",el).value=await f.text();draw()}}},
"markdown-formatter":text(s=>{const out=[];let blank=0;
 for(const raw of s.replace(/\r/g,"").split("\n")){let line=raw.replace(/\s+$/,"");
  if(!line.trim()){blank++;if(blank>1)continue}else blank=0;
  line=line.replace(/^(#{1,6})([^#\s])/,"$1 $2").replace(/^(\s*)[-*+]\s+/,"$1- ").replace(/^(\s*)(\d+)[.)]\s+/,"$1$2. ").replace(/^\s*>\s?/,"> ").replace(/\s*\|\s*/g,m=>m.includes("|")?" | ":"");
  out.push(line)}
 return out.join("\n").trim()+"\n"}),
"markdown-link-extractor":text(s=>{const links=[],images=[];
 for(const m of s.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g))images.push([m[1]||"(no alt)",m[2]]);
 for(const m of s.matchAll(/(?<!!)\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g))links.push([m[1],m[2]]);
 const refs=[...s.matchAll(/^\[([^\]]+)\]:\s*(\S+)/gm)].map(m=>[m[1],m[2]]);
 return [`Links: ${links.length}`,`Images: ${images.length}`,`Reference definitions: ${refs.length}`,"",...links.map(([t,u])=>`${t} → ${u}`),...images.map(([t,u])=>`[image] ${t} → ${u}`),...refs.map(([k,u])=>`[${k}] → ${u}`)].join("\n")}),
"markdown-toc":text(s=>{const heads=[...s.matchAll(/^(#{1,6})\s+(.+)$/gm)].map(m=>({level:m[1].length,text:m[2].trim()}));
 if(!heads.length)throw Error("No headings found. Start lines with #.");
 const slug=t=>t.toLowerCase().replace(/[^\w\u0600-\u06FF]+/g,"-").replace(/^-|-$/g,"");
 return heads.map(h=>`${"  ".repeat(h.level-1)}- [${h.text}](#${slug(h.text)})`).join("\n")}),
"text-cleaner":el=>{stage(el,`<label style="display:block">Text<textarea id="i" rows="8" spellcheck="false"></textarea></label><div class="grid"><label>Operation<select id="op"><option>Trim lines</option><option>Remove extra spaces</option><option>Remove empty lines</option><option>Remove duplicate lines</option><option>Sort lines</option><option>Reverse lines</option><option>Remove line breaks</option><option>Number lines</option></select></label></div><button id="go">Clean</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:60px"></pre>`);
 $("#go",el).onclick=()=>{const t=$("#i",el).value,op=$("#op",el).value;let out=t;
  if(op=="Trim lines")out=t.split("\n").map(x=>x.trim()).join("\n");
  else if(op=="Remove extra spaces")out=t.replace(/[ \t]+/g," ").replace(/ *\n */g,"\n");
  else if(op=="Remove empty lines")out=t.split("\n").filter(x=>x.trim()).join("\n");
  else if(op=="Remove duplicate lines")out=[...new Set(t.split("\n"))].join("\n");
  else if(op=="Sort lines")out=t.split("\n").sort((a,b)=>a.localeCompare(b)).join("\n");
  else if(op=="Reverse lines")out=t.split("\n").reverse().join("\n");
  else if(op=="Remove line breaks")out=t.replace(/\s*\n\s*/g," ").trim();
  else out=t.split("\n").map((x,i)=>`${i+1}. ${x}`).join("\n");
  $("#o",el).textContent=out}},
"unicode-inspector":text(s=>{const out=[];for(const ch of [...s].slice(0,400)){const cp=ch.codePointAt(0);const utf8=[...new TextEncoder().encode(ch)].map(b=>b.toString(16).padStart(2,"0")).join(" ");
 const name=/[\u0600-\u06FF]/.test(ch)?"Arabic":/\s/.test(ch)?(ch=="\n"?"line feed":ch=="\t"?"tab":"space"):/[\u0000-\u001F]/.test(ch)?"control":/[\u4E00-\u9FFF]/.test(ch)?"CJK":/[\u0400-\u04FF]/.test(ch)?"Cyrillic":/[A-Za-z]/.test(ch)?"Latin letter":/\d/.test(ch)?"digit":/\p{Emoji}/u.test(ch)?"emoji":"symbol";
 out.push(`${JSON.stringify(ch)}  U+${cp.toString(16).toUpperCase().padStart(4,"0")}  dec ${cp}  UTF-8 ${utf8}  ${name}`)}
 return out.join("\n")+(s.length>400?"\n… first 400 characters only":"")}),
"whitespace-visualizer":text(s=>s.replace(/\t/g,"→   ").replace(/ /g,"·").replace(/\u00a0/g,"⍽").replace(/\r/g,"␍").replace(/\n/g,"⏎\n")),
"zip-browser":el=>{stage(el,`<label>Choose a ZIP file<input type="file" id="f" accept=".zip,application/zip"></label><div id="tree" style="margin-top:12px"></div><dl id="res"></dl>`);
 $("#f",el).onchange=async()=>{try{const Z=await loadJSZip(),z=await Z.loadAsync(await $("#f",el).files[0].arrayBuffer());const files=Object.values(z.files).filter(f=>!f.dir);
  let total=0;const list=files.map(f=>{const s=f._data?f._data.uncompressedSize:0;total+=s;return[f.name,kb(s)]});
  $("#tree",el).innerHTML=`<table style="width:100%;border-collapse:collapse">${list.slice(0,400).map(([n,s])=>`<tr><td style="padding:4px 6px;border-bottom:1px solid var(--line);word-break:break-all">${E(n)}</td><td style="padding:4px 6px;border-bottom:1px solid var(--line);text-align:right;white-space:nowrap">${s}</td></tr>`).join("")}</table>`;
  rows($("#res",el),[["Files",files.length],["Uncompressed total",kb(total)],["Archive size",kb($("#f",el).files[0].size)]])}catch(e){$("#tree",el).textContent=PLE(e)}}},
"zip-tool":el=>{stage(el,`<label>Choose a ZIP file<input type="file" id="f" accept=".zip,application/zip"></label><div id="tree" style="margin-top:10px"></div><button id="go">Extract selected</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 let z=null;const boxes=()=>[...el.querySelectorAll("input[type=checkbox]")];
 $("#f",el).onchange=async()=>{try{const Z=await loadJSZip();z=await Z.loadAsync(await $("#f",el).files[0].arrayBuffer());
  $("#tree",el).innerHTML=Object.values(z.files).filter(f=>!f.dir).map(f=>`<label style="display:block;font-size:.9rem"><input type="checkbox" data-n="${E(f.name)}" checked> ${E(f.name)}</label>`).join("")||"<p>This ZIP is empty.</p>"}catch(e){$("#tree",el).textContent=PLE(e)}};
 $("#go",el).onclick=async()=>{try{if(!z)throw Error("Pick a ZIP first.");const sel=boxes().filter(b=>b.checked).map(b=>b.dataset.n);if(!sel.length)throw Error("Select at least one file.");
  $("#out",el).innerHTML="";let n=0;for(const name of sel){const b=await z.file(name).async("blob");link($("#out",el),{name:name.split("/").pop(),bytes:b});n++}
  rows($("#res",el),[["Extracted",n]])}catch(e){$("#out",el).textContent=PLE(e)}}},
"zip-create":el=>{stage(el,`<label>Choose files (any type)<input type="file" id="f" multiple></label><label>…or a folder<input type="file" id="d" webkitdirectory multiple></label><div class="grid"><label>Archive name<input id="n" value="archive.zip"></label><label>Compression<select id="c"><option>Balanced</option><option>Fastest</option><option>Smallest</option></select></label></div><button id="go">Create ZIP</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const Z=await loadJSZip(),z=new Z();const files=[...$("#f",el).files,...$("#d",el).files];if(!files.length)throw Error("Choose files or a folder first.");
  const level=$("#c",el).value=="Fastest"?1:$("#c",el).value=="Smallest"?9:6;
  for(const f of files)z.file(f.webkitRelativePath||f.name,await f.arrayBuffer(),{compression:"DEFLATE",compressionOptions:{level}});
  const b=await z.generateAsync({type:"blob"});$("#out",el).innerHTML="";link($("#out",el),{name:$("#n",el).value||"archive.zip",bytes:b,type:"application/zip"});
  rows($("#res",el),[["Files",files.length],["Archive size",kb(b.size)]])}catch(e){$("#out",el).textContent=PLE(e)}}},
"batch-rename":el=>{stage(el,`<label>Choose files<input type="file" id="f" multiple></label><div class="grid"><label>Pattern ({name}, {n}, {ext})<input id="p" value="{name}-{n}.{ext}"></label><label>Start number<input id="s" type="number" value="1"></label></div><button id="go">Rename & download ZIP</button><div id="tree" style="margin-top:10px"></div><div class="outs" id="out"></div>`);
 const preview=()=>{const files=[...$("#f",el).files],p=$("#p",el).value,s=+$("#s",el).value||1;return files.map((f,i)=>{const base=f.name.replace(/\.[^.]+$/,""),ext=(f.name.match(/\.([^.]+)$/)||[,""])[1];return{f,newName:p.replace(/\{name\}/g,base).replace(/\{n\}/g,String(s+i).padStart(2,"0")).replace(/\{ext\}/g,ext)}})};
 const draw=()=>{$("#tree",el).innerHTML=preview().map(x=>`<div style="font-size:.9rem">${E(x.f.name)} → <b>${E(x.newName)}</b></div>`).join("")};
 $("#f",el).onchange=draw;$("#p",el).oninput=draw;
 $("#go",el).onclick=async()=>{try{const Z=await loadJSZip(),z=new Z(),list=preview();if(!list.length)throw Error("Choose files first.");
  for(const x of list)z.file(x.newName,await x.f.arrayBuffer());const b=await z.generateAsync({type:"blob"});$("#out",el).innerHTML="";link($("#out",el),{name:"renamed.zip",bytes:b,type:"application/zip"})}catch(e){$("#out",el).textContent=PLE(e)}}},
"encrypt-file":el=>{stage(el,`<label>Choose a file<input type="file" id="f"></label><div class="grid"><label>Password<input id="p" type="password" autocomplete="new-password"></label></div><button id="go">Encrypt</button><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" style="color:var(--mute)">AES-256-GCM with a PBKDF2 key (310,000 rounds). The password is never stored — lose it and the file cannot be opened.</p>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a file first.");const pw=$("#p",el).value;if(pw.length<6)throw Error("Use a password of at least 6 characters.");
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},key,{name:"AES-GCM",length:256},false,["encrypt"]);
  const ct=await crypto.subtle.encrypt({name:"AES-GCM",iv},k,await f.arrayBuffer());
  const out=new Uint8Array(32+f.name.length+ct.byteLength);out.set(salt,0);out.set(iv,16);new DataView(out.buffer).setUint32(28,f.name.length);out.set(new TextEncoder().encode(f.name),32);out.set(new Uint8Array(ct),32+f.name.length);
  $("#out",el).innerHTML="";link($("#out",el),{name:f.name+".enc",bytes:new Blob([out])});rows($("#res",el),[["Algorithm","AES-256-GCM"],["Original size",kb(f.size)],["Encrypted size",kb(out.length)]])}catch(e){$("#out",el).textContent=PLE(e)}}},
"decrypt-file":el=>{stage(el,`<label>Choose a .enc file<input type="file" id="f" accept=".enc"></label><div class="grid"><label>Password<input id="p" type="password" autocomplete="current-password"></label></div><button id="go">Decrypt</button><div class="outs" id="out"></div><p class="msg" style="color:var(--mute)">Only files encrypted by this tool can be opened.</p>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a .enc file first.");const buf=new Uint8Array(await f.arrayBuffer());
  if(buf.length<36)throw Error("This does not look like a file encrypted here.");const salt=buf.slice(0,16),iv=buf.slice(16,28),nameLen=new DataView(buf.buffer).getUint32(28),name=new TextDecoder().decode(buf.slice(32,32+nameLen)),data=buf.slice(32+nameLen);
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode($("#p",el).value),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},key,{name:"AES-GCM",length:256},false,["decrypt"]);
  let pt;try{pt=await crypto.subtle.decrypt({name:"AES-GCM",iv},k,data)}catch(e){throw Error("Wrong password, or the file is damaged.")}
  $("#out",el).innerHTML="";link($("#out",el),{name:name||"decrypted.bin",bytes:new Blob([pt])})}catch(e){$("#out",el).textContent=PLE(e)}}},
"duplicate-files":el=>{stage(el,`<label>Choose files<input type="file" id="f" multiple></label><button id="go">Find duplicates</button><div id="tree" style="margin-top:10px"></div><dl id="res"></dl>`);
 const sha=async b=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",b))].map(x=>x.toString(16).padStart(2,"0")).join("");
 $("#go",el).onclick=async()=>{try{const files=[...$("#f",el).files];if(files.length<2)throw Error("Choose at least two files.");
  const byHash=new Map();for(const f of files){const h=await sha(await f.arrayBuffer());if(!byHash.has(h))byHash.set(h,[]);byHash.get(h).push(f)}
  const dups=[...byHash.values()].filter(g=>g.length>1);const waste=dups.reduce((a,g)=>a+g.slice(1).reduce((x,f)=>x+f.size,0),0);
  $("#tree",el).innerHTML=dups.length?dups.map(g=>`<div style="margin:6px 0"><b>${g.length} identical files</b><br>${g.map(f=>E(f.name)+" ("+kb(f.size)+")").join("<br>")}</div>`).join(""):"<p>No duplicates.</p>";
  rows($("#res",el),[["Files checked",files.length],["Duplicate groups",dups.length],["Space you could free",kb(waste)]])}catch(e){$("#tree",el).textContent=PLE(e)}}},
"file-compare":el=>{stage(el,`<div class="grid"><label>First file<input type="file" id="a"></label><label>Second file<input type="file" id="b"></label></div><button id="go">Compare</button><dl id="res"></dl><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;min-height:40px"></pre>`);
 $("#go",el).onclick=async()=>{try{const a=$("#a",el).files[0],b=$("#b",el).files[0];if(!a||!b)throw Error("Choose both files.");
  const ba=new Uint8Array(await a.arrayBuffer()),bb=new Uint8Array(await b.arrayBuffer());const same=ba.length===bb.length&&ba.every((x,i)=>x===bb[i]);
  let first=-1;if(!same)for(let i=0;i<Math.min(ba.length,bb.length);i++)if(ba[i]!==bb[i]){first=i;break}
  rows($("#res",el),[["Identical",same?"yes":"no"],["Sizes",`${kb(a.size)} vs ${kb(b.size)}`],["First difference",first<0?"—":"byte "+first]]);
  $("#o",el).textContent=first<0?"Files match byte for byte.":`Around byte ${first}:\nA: ${[...ba.slice(Math.max(0,first-8),first+8)].map(x=>x.toString(16).padStart(2,"0")).join(" ")}\nB: ${[...bb.slice(Math.max(0,first-8),first+8)].map(x=>x.toString(16).padStart(2,"0")).join(" ")}`}catch(e){$("#o",el).textContent=PLE(e)}}},
"file-type-detector":el=>{stage(el,`<label>Choose a file<input type="file" id="f"></label><div id="tree"></div><dl id="res"></dl>`);
 const SIG=[[[0x25,0x50,0x44,0x46],"PDF document"],[[0x89,0x50,0x4E,0x47],"PNG image"],[[0xFF,0xD8,0xFF],"JPEG image"],[[0x47,0x49,0x46,0x38],"GIF image"],[[0x52,0x49,0x46,0x46],"RIFF (WebP, WAV or AVI)"],[[0x50,0x4B,0x03,0x04],"ZIP container (also DOCX, XLSX, PPTX, APK)"],[[0x1F,0x8B],"GZIP archive"],[[0x42,0x4D],"BMP image"],[[0x00,0x00,0x01,0x00],"ICO icon"],[[0x49,0x44,0x33],"MP3 audio"],[[0x4F,0x67,0x67,0x53],"OGG media"],[[0x66,0x74,0x79,0x70],"MP4 or MOV video"],[[0x1A,0x45,0xDF,0xA3],"Matroska (MKV or WebM)"],[[0x7F,0x45,0x4C,0x46],"ELF executable"],[[0x4D,0x5A],"Windows executable"],[[0x52,0x61,0x72,0x21],"RAR archive"],[[0x37,0x7A,0xBC,0xAF],"7-Zip archive"],[[0x77,0x4F,0x46,0x46],"WOFF font"],[[0x00,0x01,0x00,0x00],"TrueType font"]];
 $("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(!f)return;const head=new Uint8Array(await f.slice(0,16).arrayBuffer());
  const hit=SIG.find(s=>s[0].every((b,i)=>head[i]===b));const isText=!/[\x00-\x08]/.test(new TextDecoder("latin1").decode(head));
  rows($("#res",el),[["Name",f.name],["Size",kb(f.size)],["Detected",hit?hit[1]:(isText?"Plain text":"Unknown binary")],["Declared type",f.type||"—"],["First bytes",[...head.slice(0,8)].map(x=>x.toString(16).padStart(2,"0")).join(" ")]]);
  const ext=(f.name.match(/\.([^.]+)$/)||[,""])[1].toLowerCase();
  const bad=hit&&((/PNG/.test(hit[1])&&ext!="png")||(/JPEG/.test(hit[1])&&!["jpg","jpeg"].includes(ext))||(/PDF/.test(hit[1])&&ext!="pdf"));
  $("#tree",el).innerHTML=bad?`<p class="msg">The bytes say ${E(hit[1])} but the name ends in .${E(ext)} — the extension looks wrong.</p>`:""};
},
"file-inspector":el=>{stage(el,`<label>Choose a file<input type="file" id="f"></label><div id="tree"></div><dl id="res"></dl><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;min-height:40px"></pre>`);
 const SIG=[[[0x25,0x50,0x44,0x46],"PDF document"],[[0x89,0x50,0x4E,0x47],"PNG image"],[[0xFF,0xD8,0xFF],"JPEG image"],[[0x47,0x49,0x46,0x38],"GIF image"],[[0x50,0x4B,0x03,0x04],"ZIP container"],[[0x1F,0x8B],"GZIP archive"],[[0x42,0x4D],"BMP image"],[[0x4F,0x67,0x67,0x53],"OGG media"],[[0x66,0x74,0x79,0x70],"MP4 or MOV"],[[0x1A,0x45,0xDF,0xA3],"Matroska"],[[0x52,0x49,0x46,0x46],"RIFF (WAV, WebP or AVI)"],[[0x00,0x01,0x00,0x00],"TrueType font"],[[0x77,0x4F,0x46,0x46],"WOFF font"],[[0x7F,0x45,0x4C,0x46],"ELF executable"],[[0x4D,0x5A],"Windows executable"]];
 $("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(!f)return;const buf=new Uint8Array(await f.slice(0,512).arrayBuffer());
  const hit=SIG.find(s=>s[0].every((b,i)=>buf[i]===b));const isText=!/[\x00-\x08]/.test(new TextDecoder("latin1").decode(buf.slice(0,64)));
  rows($("#res",el),[["Name",f.name],["Size",kb(f.size)+" ("+f.size.toLocaleString()+" bytes)"],["Declared type",f.type||"—"],["Detected type",hit?hit[1]:(isText?"Plain text":"Unknown binary")],["Last modified",new Date(f.lastModified).toLocaleString()],["Extension",(f.name.match(/\.([^.]+)$/)||[,"none"])[1]]]);
  $("#o",el).textContent=[...buf.slice(0,64)].map((b,i)=>b.toString(16).padStart(2,"0")+(i%16==15?"\n":" ")).join("").trim()+"\n\n(first 64 bytes)";
  $("#tree",el).innerHTML="";if(f.type.startsWith("image/")){const img=new Image();img.src=URL.createObjectURL(f);img.style.maxWidth="220px";img.style.borderRadius="8px";$("#tree",el).append(img)}}},
"file-size-analyzer":el=>{stage(el,`<label>Choose files<input type="file" id="f" multiple></label><label style="display:block;margin-top:8px">…or a folder<input type="file" id="d" webkitdirectory multiple></label><div id="tree" style="margin-top:12px"></div><dl id="res"></dl>`);
 const draw=()=>{const files=[...$("#f",el).files,...$("#d",el).files];if(!files.length)return;const total=files.reduce((a,f)=>a+f.size,0);
  const sorted=files.slice().sort((a,b)=>b.size-a.size);
  $("#tree",el).innerHTML=sorted.slice(0,60).map(f=>`<div style="margin:6px 0;font-size:.88rem"><div style="display:flex;justify-content:space-between"><span style="word-break:break-all">${E(f.webkitRelativePath||f.name)}</span><span style="white-space:nowrap;margin-left:10px">${kb(f.size)}</span></div><div style="height:6px;background:var(--line);border-radius:3px;overflow:hidden"><div style="height:100%;width:${Math.max(2,Math.round(f.size/Math.max(1,sorted[0].size)*100))}%;background:var(--brand,#4f7cff)"></div></div></div>`).join("");
  rows($("#res",el),[["Files",files.length],["Total size",kb(total)],["Largest file",sorted[0].name+" ("+kb(sorted[0].size)+")"],["Average",kb(Math.round(total/files.length))]])};
 $("#f",el).onchange=draw;$("#d",el).onchange=draw},
"folder-inspector":el=>{stage(el,`<label>Choose a folder<input type="file" id="d" webkitdirectory multiple></label><div id="tree" style="margin-top:12px"></div><dl id="res"></dl>`);
 $("#d",el).onchange=()=>{const files=[...$("#d",el).files];if(!files.length)return;const byExt=new Map();
  for(const f of files){const ext=(f.name.match(/\.([^.]+)$/)||[,"(none)"])[1].toLowerCase();const e=byExt.get(ext)||{n:0,s:0};e.n++;e.s+=f.size;byExt.set(ext,e)}
  const list=[...byExt.entries()].sort((a,b)=>b[1].s-a[1].s);const total=files.reduce((a,f)=>a+f.size,0);
  $("#tree",el).innerHTML=`<table style="width:100%;border-collapse:collapse">${list.map(([ext,e])=>`<tr><td style="padding:5px 6px;border-bottom:1px solid var(--line)">.${E(ext)}</td><td style="padding:5px 6px;border-bottom:1px solid var(--line);text-align:right">${e.n}</td><td style="padding:5px 6px;border-bottom:1px solid var(--line);text-align:right">${kb(e.s)}</td><td style="padding:5px 6px;border-bottom:1px solid var(--line);text-align:right">${total?Math.round(e.s/total*100):0}%</td></tr>`).join("")}</table>`;
  rows($("#res",el),[["Files",files.length],["Total size",kb(total)],["File types",list.length]])}},
"hex-viewer":el=>{stage(el,`<label>Choose a file<input type="file" id="f"></label><label style="display:block;margin-top:8px">Search bytes or text<input id="q" placeholder="e.g. 25 50 or PDF"></label><div class="outs" id="out"></div><pre id="o" style="white-space:pre;overflow:auto;max-height:420px;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace"></pre>`);
 let bytes=null,text="";
 const dump=(filter)=>{const lines=[];const dec=new TextDecoder("latin1");
  for(let off=0;off<bytes.length;off+=16){const chunk=bytes.subarray(off,off+16);const ascii=[...chunk].map(b=>b>=32&&b<127?String.fromCharCode(b):".").join("");
   const hex=[...chunk].map(b=>b.toString(16).padStart(2,"0")).join(" ").padEnd(47," ");
   const row=`${off.toString(16).padStart(8,"0")}  ${hex}  |${ascii}|`;
   if(!filter||row.toLowerCase().includes(filter))lines.push(row);if(lines.length>800)break}
  $("#o",el).textContent=lines.length?lines.join("\n"):"No matches."};
 $("#f",el).onchange=async()=>{bytes=new Uint8Array(await $("#f",el).files[0].arrayBuffer());text=bytes.length;dump($("#q",el).value.trim().toLowerCase())};
 $("#q",el).oninput=()=>{if(bytes)dump($("#q",el).value.trim().toLowerCase())}},
"mime-lookup":el=>{stage(el,`<label>Extension or MIME type<input id="q" placeholder="webp, .json, application/pdf"></label><div id="tree" style="margin-top:10px"></div>`);
 const M={pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",svg:"image/svg+xml",bmp:"image/bmp",ico:"image/x-icon",avif:"image/avif",heic:"image/heic",mp3:"audio/mpeg",wav:"audio/wav",ogg:"audio/ogg",m4a:"audio/mp4",flac:"audio/flac",mp4:"video/mp4",webm:"video/webm",mov:"video/quicktime",avi:"video/x-msvideo",mkv:"video/x-matroska",txt:"text/plain",csv:"text/csv",html:"text/html",htm:"text/html",css:"text/css",js:"text/javascript",mjs:"text/javascript",json:"application/json",xml:"application/xml",yaml:"application/yaml",yml:"application/yaml",md:"text/markdown",zip:"application/zip",gz:"application/gzip",rar:"application/vnd.rar","7z":"application/x-7z-compressed",tar:"application/x-tar",doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",epub:"application/epub+zip",rtf:"application/rtf",woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf",otf:"font/otf",wasm:"application/wasm",bin:"application/octet-stream"};
 $("#q",el).oninput=()=>{let q=$("#q",el).value.trim().toLowerCase().replace(/^\./,"");if(!q){$("#tree",el).innerHTML="";return}
  const byExt=M[q]?[[q,M[q]]]:[];
  const byMime=Object.entries(M).filter(([k,v])=>v===q||v.endsWith("/"+q));
  $("#tree",el).innerHTML=byExt.length?`<p class="msg"><b>.${E(q)}</b> → <code>${E(M[q])}</code></p>`:byMime.length?`<p class="msg"><code>${E(q)}</code> → ${byMime.map(([k])=>"."+E(k)).join(", ")}</p>`:"<p class='msg'>Not in the built-in table. Try the extension without the dot, or the full MIME type.</p>"}},
"totp-generator":el=>{stage(el,`<label>Secret (Base32) or otpauth:// link<input id="s" placeholder="JBSWY3DPEHPK3PXP"></label><div class="grid"><label>Digits<select id="d"><option>6</option><option>8</option></select></label><label>Period (s)<input id="p" type="number" value="30"></label></div><button id="go">Start</button><div id="tree" style="margin-top:14px"></div><pre id="o" style="font:600 34px ui-monospace,monospace;letter-spacing:6px;padding:12px"></pre>`);
 const B32="ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
 const dec32=s=>{s=s.replace(/[\s=]/g,"").toUpperCase();let bits="";for(const c of s){const v=B32.indexOf(c);if(v<0)throw Error("That secret is not valid Base32.");bits+=v.toString(2).padStart(5,"0")}
  const out=[];for(let i=0;i+8<=bits.length;i+=8)out.push(parseInt(bits.slice(i,i+8),2));return new Uint8Array(out)};
 let key=null,digits=6,period=30,timer=null;
 const code=async()=>{const ctr=Math.floor(Date.now()/1000/period);const buf=new ArrayBuffer(8);new DataView(buf).setUint32(4,ctr);
  const k=await crypto.subtle.importKey("raw",key,{name:"HMAC",hash:"SHA-1"},false,["sign"]);const h=new Uint8Array(await crypto.subtle.sign("HMAC",k,buf));
  const off=h[h.length-1]&15;const num=((h[off]&127)<<24|h[off+1]<<16|h[off+2]<<8|h[off+3])%Math.pow(10,digits);return String(num).padStart(digits,"0")};
 const tick=async()=>{if(!key)return;const c=await code();const left=period-Math.floor(Date.now()/1000)%period;$("#o",el).textContent=c.replace(/(\d{3})(?=\d)/g,"$1 ")+"   ("+left+"s)"};
 $("#go",el).onclick=async()=>{try{clearInterval(timer);let raw=$("#s",el).value.trim();if(!raw)throw Error("Enter a Base32 secret or an otpauth:// link.");
  let label="";if(/^otpauth:/i.test(raw)){const u=new URL(raw);raw=u.searchParams.get("secret")||"";label=decodeURIComponent(u.pathname.replace(/^\/totp\//,""));if(u.searchParams.get("digits"))$("#d",el).value=u.searchParams.get("digits");if(u.searchParams.get("period"))$("#p",el).value=u.searchParams.get("period")}
  digits=+$("#d",el).value;period=+$("#p",el).value||30;key=dec32(raw);await tick();timer=setInterval(tick,1000);
  const q=await loadQR();const qr=q(0,"M");qr.addData(new URL("otpauth://totp/"+(label||"account")+"?secret="+raw+"&digits="+digits+"&period="+period).href);qr.make();
  $("#tree",el).innerHTML=`<div style="background:var(--panel);padding:8px;border-radius:8px;display:inline-block">${qr.createSvgTag({cellSize:4,margin:0})}</div><p class="msg" style="color:var(--mute)">Scan with an authenticator app, or type the secret manually.</p>`}
  catch(e){$("#o",el).textContent="";$("#tree",el).textContent=PLE(e)}}},
"base64":el=>{stage(el,`<div class="grid"><label>Mode<select id="m"><option>Text to Base64</option><option>Base64 to text</option><option>File to Base64 / data URL</option></select></label></div><label>Text<textarea id="i" rows="6" spellcheck="false"></textarea></label><label>File<input type="file" id="f"></label><button id="go">Convert</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:50px"></pre>`);
 const b64=b=>{let s="";const u=new Uint8Array(b);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
 $("#go",el).onclick=async()=>{try{const m=$("#m",el).value;$("#out",el).innerHTML="";let res="";
  if(m=="Text to Base64")res=b64(new TextEncoder().encode($("#i",el).value));
  else if(m=="Base64 to text"){const clean=$("#i",el).value.trim().replace(/^data:[^,]*,/,"").replace(/\s/g,"");if(!clean)throw Error("Paste Base64 text first.");const bin=atob(clean);res=new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0)))}
  else{const f=$("#f",el).files[0];if(!f)throw Error("Choose a file first.");const b=await f.arrayBuffer();const enc=b64(b);res=enc;
   $("#out",el).innerHTML="";link($("#out",el),{name:f.name+".base64.txt",bytes:new Blob([enc],{type:"text/plain"})});
   $("#o",el).textContent="data:"+(f.type||"application/octet-stream")+";base64,"+enc.slice(0,80)+"…"}
  $("#o",el).textContent=res}catch(e){$("#o",el).textContent=PLE(e)}}},
"encrypt-text":el=>{stage(el,`<label>Message<textarea id="i" rows="6" spellcheck="false"></textarea></label><label>Password<input id="p" type="password" autocomplete="new-password"></label><button id="go">Encrypt</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:50px"></pre><p class="msg" style="color:var(--mute)">AES-256-GCM, key stretched with PBKDF2 (310,000 rounds). Send the password separately.</p>`);
 $("#go",el).onclick=async()=>{try{const t=$("#i",el).value,pw=$("#p",el).value;if(!t.trim())throw Error("Type a message first.");if(pw.length<6)throw Error("Use a password of at least 6 characters.");
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt"]);
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(t)));
  const all=new Uint8Array(28+ct.length);all.set(salt,0);all.set(iv,16);all.set(ct,28);
  let s="";for(const b of all)s+=String.fromCharCode(b);
  const out="PIC1:"+btoa(s);$("#o",el).textContent=out;$("#out",el).innerHTML="";link($("#out",el),{name:"encrypted-message.txt",bytes:new Blob([out],{type:"text/plain"})})}catch(e){$("#o",el).textContent=PLE(e)}}},
"decrypt-text":el=>{stage(el,`<label>Encrypted message<textarea id="i" rows="6" spellcheck="false" placeholder="PIC1:…"></textarea></label><label>Password<input id="p" type="password" autocomplete="current-password"></label><button id="go">Decrypt</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:50px"></pre>`);
 $("#go",el).onclick=async()=>{try{let t=$("#i",el).value.trim();if(!t.startsWith("PIC1:"))throw Error("This does not look like a message encrypted here (it should start with PIC1:).");
  const bin=atob(t.slice(5).replace(/\s/g,""));const all=Uint8Array.from(bin,c=>c.charCodeAt(0));const salt=all.slice(0,16),iv=all.slice(16,28),data=all.slice(28);
  const base=await crypto.subtle.importKey("raw",new TextEncoder().encode($("#p",el).value),"PBKDF2",false,["deriveKey"]);
  const k=await crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:310000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["decrypt"]);
  let pt;try{pt=await crypto.subtle.decrypt({name:"AES-GCM",iv},k,data)}catch(e){throw Error("Wrong password, or the message was altered.")}
  $("#o",el).textContent=new TextDecoder().decode(pt)}catch(e){$("#o",el).textContent=PLE(e)}}},
"exif-viewer":el=>{stage(el,`<label>Choose a photo<input type="file" id="f" accept="image/*"></label><div id="tree" style="margin-top:10px"></div><dl id="res"></dl>`);
 const TAGS={0x010F:"Camera make",0x0110:"Camera model",0x0112:"Orientation",0x0131:"Software",0x0132:"Date and time",0x9003:"Date taken",0x829A:"Exposure time",0x829D:"F-number",0x8827:"ISO",0x920A:"Focal length",0xA002:"Width",0xA003:"Height",0x010E:"Description",0x013B:"Artist",0x8298:"Copyright",0x9286:"User comment",0xA430:"Camera owner",0xA431:"Body serial",0xA434:"Lens model"};
 $("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(!f)return;const b=new Uint8Array(await f.arrayBuffer());const out=[];let gps=null;
  try{
   if(b[0]==0xFF&&b[1]==0xD8){let i=2;while(i<b.length-1){if(b[i]!==0xFF){i++;continue}const mk=b[i+1];const len=(b[i+2]<<8)|b[i+3];
    if(mk===0xE1&&String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7])=="Exif"){const tiff=i+10;const le=b[tiff]=="I".charCodeAt(0);const rd=(o,n)=>{let v=0;for(let k=0;k<n;k++){const byte=b[tiff+o+(le?n-1-k:k)];v=(v<<8)|byte}return v};
     const ifd=tiff+rd(4,4);const cnt=rd(ifd-tiff,2);
     for(let e=0;e<cnt;e++){const base=ifd+2+e*12;const tag=rd(base-tiff,2),type=rd(base-tiff+2,2),num=rd(base-tiff+4,4);const vo=rd(base-tiff+8,4);
      if(type===2){let s="";for(let k=0;k<num;k++){const c=b[tiff+vo+k];if(!c)break;s+=String.fromCharCode(c)}if(TAGS[tag])out.push([TAGS[tag],s.trim()])}
      else if(tag===0x0112)out.push(["Orientation",String(rd(base-tiff+8,2))]);
      else if(tag===0x8827)out.push(["ISO",String(vo)]);
      else if(tag===0x829A)out.push(["Exposure",rd(base-tiff+8,4)+"/"+rd(base-tiff+12,4)+" s"]);
      else if(tag===0x829D)out.push(["F-number","f/"+rd(base-tiff+8,4)/rd(base-tiff+12,4)]);
      if(tag===0x8825)gps=vo}
     if(gps){const gc=rd(gps,2);const vals={};for(let e=0;e<gc;e++){const base=tiff+gps+2+e*12;const tag=rd(base-tiff,2),vo=rd(base-tiff+8,4);vals[tag]=vo}
      const rat=o=>{const a=rd(o,4),d=rd(o+4,4);return d?a/d:0};
      const dms=o=>rat(o)+rat(o+8)/60+rat(o+16)/3600;
      if(vals[2]!==undefined&&vals[4]!==undefined){const lat=dms(vals[2]),lon=dms(vals[4]);const ns=b[tiff+vals[1]],ew=b[tiff+vals[3]];const la=lat*(ns=="S".charCodeAt(0)?-1:1),lo=lon*(ew=="W".charCodeAt(0)?-1:1);
       out.push(["GPS latitude",la.toFixed(6)]);out.push(["GPS longitude",lo.toFixed(6)]);
       $("#tree",el).innerHTML=`<a href="https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=15/${la}/${lo}" target="_blank" rel="noopener noreferrer">Where this photo was taken</a>`}}}
    i+=2+len}
   } else if(b[0]==0x89&&b[1]==0x50){let i=8;while(i<b.length){const len=(b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3];const type=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);
    if(type=="tEXt"){const s=new TextDecoder().decode(b.slice(i+8,i+8+len)).split("\0");out.push([s[0],s[1]||""])}if(type=="eXIf")out.push(["EXIF chunk","present ("+len+" bytes)"]);
    if(type=="IEND")break;i+=12+len}}
  }catch(e){out.push(["Error","Could not read the metadata: "+e.message])}
  rows($("#res",el),[["File",f.name],["Size",kb(f.size)],["Metadata fields",out.length]]);
  if(!out.length)$("#tree",el).innerHTML="<p class='msg'>No EXIF metadata found — this photo carries no camera or location data.</p>";
  else $("#tree",el).innerHTML+="<table style='width:100%;border-collapse:collapse;margin-top:8px'>"+out.map(([k,v])=>`<tr><td style="padding:4px 6px;border-bottom:1px solid var(--line);color:var(--mute)">${E(k)}</td><td style="padding:4px 6px;border-bottom:1px solid var(--line);word-break:break-all">${E(v)}</td></tr>`).join("")+"</table>"}},
"exif-remover":el=>{stage(el,`<label>Choose a JPEG or PNG<input type="file" id="f" accept="image/jpeg,image/png"></label><button id="go">Remove metadata</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a photo first.");const b=new Uint8Array(await f.arrayBuffer());const parts=[];let removed=0;
  if(b[0]==0xFF&&b[1]==0xD8){parts.push(b.slice(0,2));let i=2;
   while(i<b.length-1){if(b[i]!==0xFF){parts.push(b.slice(i));break}const mk=b[i+1];if(mk===0xD8||mk===0x01||(mk>=0xD0&&mk<=0xD7)){parts.push(b.slice(i,i+2));i+=2;continue}
    if(mk===0xDA){parts.push(b.slice(i));break}const len=(b[i+2]<<8)|b[i+3];
    if(mk===0xE1||mk===0xE2||mk===0xEC||mk===0xED||mk===0xFE)removed+=len+2;else parts.push(b.slice(i,i+2+len));
    i+=2+len}
  } else if(b[0]==0x89&&b[1]==0x50){parts.push(b.slice(0,8));let i=8;
   while(i<b.length){const len=(b[i]<<24)|(b[i+1]<<16)|(b[i+2]<<8)|b[i+3];const type=String.fromCharCode(b[i+4],b[i+5],b[i+6],b[i+7]);const whole=b.slice(i,i+12+len);
    if(["eXIf","tEXt","iTXt","zTXt"].includes(type))removed+=whole.length;else parts.push(whole);
    i+=12+len;if(type=="IEND")break}
  } else throw Error("This works on JPEG and PNG files.");
  const total=parts.reduce((a,p)=>a+p.length,0);const outB=new Uint8Array(total);let o=0;for(const p of parts){outB.set(p,o);o+=p.length}
  $("#out",el).innerHTML="";link($("#out",el),{name:"clean-"+f.name,bytes:new Blob([outB],{type:f.type})});
  rows($("#res",el),[["Original size",kb(f.size)],["Cleaned size",kb(total)],["Metadata bytes removed",kb(removed)]])}catch(e){$("#out",el).textContent=PLE(e)}}},
"jwt-generator":el=>{stage(el,`<label>Algorithm<select id="a"><option>HS256</option><option>HS384</option><option>HS512</option><option>RS256</option><option>ES256</option></select></label><label>Secret (HMAC) or private key PEM (RSA / EC)<textarea id="k" rows="4" spellcheck="false" placeholder="for HS256 a passphrase is enough"></textarea></label><label>Payload (JSON)<textarea id="p" rows="7" spellcheck="false">{"sub":"1234567890","name":"Test User","iat":1700000000}</textarea></label><button id="go">Sign</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;min-height:50px"></pre>`);
 const b64u=b=>{let s="";const u=new Uint8Array(b);for(const x of u)s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
 const pem2buf=pem=>{const b64=pem.replace(/-----[^-]+-----/g,"").replace(/\s/g,"");const bin=atob(b64);return Uint8Array.from(bin,c=>c.charCodeAt(0))};
 $("#go",el).onclick=async()=>{try{const alg=$("#a",el).value,key=$("#k",el).value.trim();
  let payload;try{payload=JSON.parse($("#p",el).value)}catch(e){throw Error("The payload is not valid JSON.")}
  const header={alg,typ:"JWT"};const h=b64u(new TextEncoder().encode(JSON.stringify(header))),p=b64u(new TextEncoder().encode(JSON.stringify(payload)));const data=h+"."+p;
  let sig;
  if(alg.startsWith("HS")){if(!key)throw Error("Enter a secret.");const hash="SHA-"+alg.slice(2);
   const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(key),{name:"HMAC",hash},false,["sign"]);
   sig=b64u(await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(data)))}
  else{if(!/-----BEGIN/.test(key))throw Error("Paste a private key in PEM format for "+alg+".");const buf=pem2buf(key);
   const params=alg=="RS256"?{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"}:{name:"ECDSA",namedCurve:"P-256"};
   const k=await crypto.subtle.importKey("pkcs8",buf,params,false,["sign"]);
   sig=b64u(await crypto.subtle.sign(params,alg=="ES256"?{name:"ECDSA",hash:"SHA-256"}:k,new TextEncoder().encode(data)))}
  const out=data+"."+sig;$("#o",el).textContent=out;$("#out",el).innerHTML="";link($("#out",el),{name:"token.txt",bytes:new Blob([out],{type:"text/plain"})})}catch(e){$("#o",el).textContent=PLE(e)}}},
"jwt-inspect":el=>{stage(el,`<label>JWT<textarea id="i" rows="4" spellcheck="false" placeholder="eyJhbGciOi…"></textarea></label><button id="go">Inspect</button><div id="tree"></div><dl id="res"></dl>`);
 $("#go",el).onclick=()=>{try{const t=$("#i",el).value.trim().replace(/^Bearer\s+/i,"");const parts=t.split(".");if(parts.length<2)throw Error("That is not a JWT (it should have three dot-separated parts).");
  const dec=s=>{s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))))};
  const head=dec(parts[0]),body=dec(parts[1]);const now=Math.floor(Date.now()/1000);
  const stat=[];
  if(body.exp){const d=body.exp-now;stat.push(["Expires",new Date(body.exp*1000).toLocaleString()+(d<0?" — EXPIRED":" — valid for "+Math.floor(d/60)+" more minutes")])}
  if(body.iat)stat.push(["Issued",new Date(body.iat*1000).toLocaleString()]);
  if(body.nbf)stat.push(["Not before",new Date(body.nbf*1000).toLocaleString()]);
  rows($("#res",el),[["Algorithm",head.alg||"—"],["Type",head.typ||"—"],["Signature",parts[2]?"present (not verified)":"MISSING"],...stat]);
  $("#tree",el).innerHTML=`<h4 style="margin:12px 0 4px">Header</h4><pre style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(JSON.stringify(head,null,2))}</pre><h4 style="margin:12px 0 4px">Payload</h4><pre style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(JSON.stringify(body,null,2))}</pre>`}catch(e){$("#tree",el).textContent=PLE(e)}}},
"key-pair-generator":el=>{stage(el,`<label>Type<select id="t"><option>Ed25519</option><option>ECDSA P-256</option><option>RSA 2048</option><option>RSA 4096</option></select></label><button id="go">Generate</button><div class="outs" id="out"></div><div id="tree"></div>`);
 const b64u=b=>{let s="";for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
 const b64=b=>{let s="";for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)};
 const pem=(buf,label)=>{const b=b64(buf).replace(/(.{64})/g,"$1\n").trim();return `-----BEGIN ${label}-----\n${b}\n-----END ${label}-----`};
 const sshPub=async(key,type)=>{const raw=new Uint8Array(await crypto.subtle.exportKey("raw",key));const name=new TextEncoder().encode(type);
  const len=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n);return b};
  const all=new Uint8Array(4+name.length+4+raw.length);let o=0;all.set(len(name.length),0);o=4;all.set(name,o);o+=name.length;all.set(len(raw.length),o);o+=4;all.set(raw,o);
  return type+" "+b64(all)};
 $("#go",el).onclick=async()=>{try{const t=$("#t",el).value;let alg,pub,priv,type;
  if(t=="Ed25519"){alg={name:"Ed25519"};type="ssh-ed25519";const kp=await crypto.subtle.generateKey(alg,true,["sign","verify"]);pub=kp.publicKey;priv=kp.privateKey}
  else if(t.startsWith("ECDSA")){alg={name:"ECDSA",namedCurve:"P-256"};type="ecdsa-sha2-nistp256";const kp=await crypto.subtle.generateKey(alg,true,["sign","verify"]);pub=kp.publicKey;priv=kp.privateKey}
  else{alg={name:"RSA-PSS",modulusLength:t.includes("4096")?4096:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"};type="ssh-rsa";
   const kp=await crypto.subtle.generateKey(alg,true,["sign","verify"]);pub=kp.publicKey;priv=kp.privateKey}
  const spki=await crypto.subtle.exportKey("spki",pub),pkcs8=await crypto.subtle.exportKey("pkcs8",priv);
  const jwk=await crypto.subtle.exportKey("jwk",pub);
  const pubPem=pem(spki,"PUBLIC KEY"),privPem=pem(pkcs8,"PRIVATE KEY");
  const ssh=type=="ssh-rsa"?"ssh-rsa "+b64(spki.slice(spki.byteLength-0))+" (use the PEM below for RSA)":await sshPub(pub,type);
  $("#tree",el).innerHTML=`<h4 style="margin:10px 0 4px">Public key (PEM)</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(pubPem)}</pre><h4 style="margin:10px 0 4px">Private key (PKCS#8, keep secret)</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(privPem)}</pre><h4 style="margin:10px 0 4px">Public key (JWK)</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(JSON.stringify(jwk,null,2))}</pre>`;
  $("#out",el).innerHTML="";link($("#out",el),{name:"public.pem",bytes:new Blob([pubPem],{type:"text/plain"})});link($("#out",el),{name:"private.pem",bytes:new Blob([privPem],{type:"text/plain"})})}catch(e){$("#tree",el).textContent=PLE(e)}}},
"rsa-key-generator":el=>{stage(el,`<label>Key size<select id="b"><option>2048</option><option>3072</option><option>4096</option></select></label><button id="go">Generate</button><div class="outs" id="out"></div><div id="tree"></div>`);
 const b64=b=>{let s="";for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)};
 const pem=(buf,label)=>{const b=b64(buf).replace(/(.{64})/g,"$1\n").trim();return `-----BEGIN ${label}-----\n${b}\n-----END ${label}-----`};
 $("#go",el).onclick=async()=>{try{const bits=+$("#b",el).value;$("#tree",el).innerHTML="Generating a "+bits+"-bit key, this can take a few seconds…";
  const kp=await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:bits,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
  const pub=pem(await crypto.subtle.exportKey("spki",kp.publicKey),"PUBLIC KEY"),priv=pem(await crypto.subtle.exportKey("pkcs8",kp.privateKey),"PRIVATE KEY");
  $("#tree",el).innerHTML=`<h4 style="margin:10px 0 4px">Public key (SPKI)</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(pub)}</pre><h4 style="margin:10px 0 4px">Private key (PKCS#8)</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(priv)}</pre>`;
  $("#out",el).innerHTML="";link($("#out",el),{name:"rsa-public.pem",bytes:new Blob([pub],{type:"text/plain"})});link($("#out",el),{name:"rsa-private.pem",bytes:new Blob([priv],{type:"text/plain"})})}catch(e){$("#tree",el).textContent=PLE(e)}}},
"ssh-key-generator":el=>{stage(el,`<label>Type<select id="t"><option>Ed25519 (id_ed25519)</option><option>RSA 4096 (id_rsa)</option></select></label><label>Comment (optional)<input id="c" placeholder="me@laptop"></label><button id="go">Generate</button><div class="outs" id="out"></div><div id="tree"></div><p class="msg" style="color:var(--mute)">The private key is written as PKCS#8 PEM. GitHub accepts the .pub line directly; for ssh itself run ssh-keygen -p -f key to convert.</p>`);
 const b64=b=>{let s="";for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s)};
 const pem=(buf,label)=>{const b=b64(buf).replace(/(.{64})/g,"$1\n").trim();return `-----BEGIN ${label}-----\n${b}\n-----END ${label}-----`};
 const wire=(name,raw)=>{const enc=new TextEncoder().encode(name);const len=n=>{const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n);return b};
  const all=new Uint8Array(4+enc.length+4+raw.length);all.set(len(enc.length),0);all.set(enc,4);all.set(len(raw.length),4+enc.length);all.set(raw,8+enc.length);return all};
 $("#go",el).onclick=async()=>{try{const ed=$("#t",el).value.startsWith("Ed25519"),cm=$("#c",el).value.trim();
  const kp=ed?await crypto.subtle.generateKey({name:"Ed25519"},true,["sign","verify"]):await crypto.subtle.generateKey({name:"RSASSA-PKCS1-v1_5",modulusLength:4096,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["sign","verify"]);
  const spki=new Uint8Array(await crypto.subtle.exportKey("spki",kp.publicKey));
  let line;
  if(ed){const raw=spki.slice(spki.length-32);line="ssh-ed25519 "+b64(wire("ssh-ed25519",raw))+(cm?" "+cm:"")}
  else{line="ssh-rsa "+b64(spki)+(cm?" "+cm:"")}
  const privPem=pem(await crypto.subtle.exportKey("pkcs8",kp.privateKey),"PRIVATE KEY");
  const pubPem=pem(spki.buffer,"PUBLIC KEY");
  $("#tree",el).innerHTML=`<h4 style="margin:10px 0 4px">${ed?"id_ed25519.pub":"id_rsa.pub"}</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(line)}</pre><h4 style="margin:10px 0 4px">Private key</h4><pre style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:10px;font:12px ui-monospace,monospace">${E(privPem)}</pre>`;
  $("#out",el).innerHTML="";link($("#out",el),{name:ed?"id_ed25519.pub":"id_rsa.pub",bytes:new Blob([line+"\n"],{type:"text/plain"})});link($("#out",el),{name:ed?"id_ed25519":"id_rsa",bytes:new Blob([privPem+"\n"],{type:"text/plain"})});link($("#out",el),{name:"public.pem",bytes:new Blob([pubPem],{type:"text/plain"})})}catch(e){$("#tree",el).textContent=PLE(e)}}},
"random-string":el=>{stage(el,`<div class="grid"><label>Length<input id="l" type="number" value="24" min="1" max="4096"></label><label>How many<input id="n" type="number" value="5" min="1" max="200"></label></div><label>Character set<select id="s"><option>Letters and digits</option><option>Letters, digits and symbols</option><option>Lowercase hex</option><option>Uppercase hex</option><option>Digits only</option><option>Custom</option></select></label><label>Custom characters<input id="c" placeholder="abc123!@#"></label><button id="go">Generate</button><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:13px ui-monospace,monospace;min-height:60px"></pre>`);
 $("#go",el).onclick=()=>{try{const sets={"Letters and digits":"ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789","Letters, digits and symbols":"ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*()-_=+[]{};:,.?/","Lowercase hex":"0123456789abcdef","Uppercase hex":"0123456789ABCDEF","Digits only":"0123456789"};
  const set=$("#s",el).value=="Custom"?$("#c",el).value:sets[$("#s",el).value];if(!set||set.length<2)throw Error("Pick a character set with at least two characters.");
  const len=Math.max(1,Math.min(4096,+$("#l",el).value||24)),n=Math.max(1,Math.min(200,+$("#n",el).value||1));const out=[];
  for(let k=0;k<n;k++){let s="";const rnd=crypto.getRandomValues(new Uint32Array(len));for(let i=0;i<len;i++)s+=set[rnd[i]%set.length];out.push(s)}
  $("#o",el).textContent=out.join("\n")}catch(e){$("#o",el).textContent=PLE(e)}}},
"secret-generator":el=>{stage(el,`<div class="grid"><label>Bits<select id="b"><option>128</option><option>192</option><option selected>256</option><option>512</option></select></label><label>Format<select id="f"><option>Hex</option><option>Base64</option><option>Base64URL</option></select></label></div><button id="go">Generate</button><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:13px ui-monospace,monospace;min-height:50px"></pre>`);
 $("#go",el).onclick=()=>{const bits=+$("#b",el).value,n=bits/8;const u=crypto.getRandomValues(new Uint8Array(n));
  let s="";for(const x of u)s+=String.fromCharCode(x);
  const out=$("#f",el).value=="Hex"?[...u].map(x=>x.toString(16).padStart(2,"0")).join(""):$("#f",el).value=="Base64"?btoa(s):btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  $("#o",el).textContent=out+"\n\n"+bits+" bits of randomness from the browser's secure generator."}},
"text-redactor":el=>{stage(el,`<label>Text to redact<textarea id="i" rows="8" spellcheck="false"></textarea></label><div class="grid"><label><input type="checkbox" id="e" checked> Emails</label><label><input type="checkbox" id="p" checked> Phone numbers</label><label><input type="checkbox" id="c" checked> Card numbers</label><label><input type="checkbox" id="u" checked> URLs</label></div><label>Extra words or names (comma separated)<input id="w" placeholder="Ahmed, Cairo Office"></label><button id="go">Redact</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:50px"></pre><dl id="res"></dl>`);
 $("#go",el).onclick=()=>{try{let t=$("#i",el).value;if(!t.trim())throw Error("Paste the text you want to redact.");const counts=[];
  const sub=(re,label)=>{let n=0;t=t.replace(re,m=>{n++;return "["+label+"]"});if(n)counts.push([label,n])};
  if($("#e",el).checked)sub(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,"email");
  if($("#c",el).checked)sub(/\b(?:\d[ -]?){13,19}\b/g,"card");
  if($("#p",el).checked)sub(/(?:\+?\d[\d\s().-]{7,}\d)/g,"phone");
  if($("#u",el).checked)sub(/https?:\/\/[^\s<>"']+/g,"link");
  const words=$("#w",el).value.split(",").map(s=>s.trim()).filter(Boolean);
  for(const w of words){const re=new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"gi");let n=0;t=t.replace(re,()=>{n++;return "[redacted]"});if(n)counts.push([w,n])}
  $("#o",el).textContent=t;rows($("#res",el),counts.length?counts:[["Nothing matched","check the boxes or add names"]]);
  $("#out",el).innerHTML="";link($("#out",el),{name:"redacted.txt",bytes:new Blob([t],{type:"text/plain"})})}catch(e){$("#o",el).textContent=PLE(e)}}},
"url-cleaner":el=>{stage(el,`<label>Links (one per line)<textarea id="i" rows="7" spellcheck="false"></textarea></label><label><input type="checkbox" id="r" checked> Also remove the tracking parameters listed below</label><button id="go">Clean links</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;min-height:50px"></pre><dl id="res"></dl>`);
 const TRACK=["utm_source","utm_medium","utm_campaign","utm_term","utm_content","utm_id","utm_name","fbclid","gclid","dclid","gbraid","wbraid","msclkid","mc_cid","mc_eid","igshid","yclid","_hsenc","_hsmi","ref","ref_src","spm","scid","twclid","si","s_kwcid","vero_id","oly_anon_id","oly_enc_id","mkt_tok"];
 $("#go",el).onclick=()=>{try{const lines=$("#i",el).value.split("\n").map(s=>s.trim()).filter(Boolean);if(!lines.length)throw Error("Paste at least one link.");
  const out=[];let removedTotal=0;
  for(const line of lines){try{const u=new URL(/^https?:\/\//i.test(line)?line:"https://"+line);let removed=[];
   if($("#r",el).checked){for(const k of [...u.searchParams.keys()]){if(TRACK.includes(k.toLowerCase())){u.searchParams.delete(k);removed.push(k)}}}
   removedTotal+=removed.length;out.push(u.href+(removed.length?"   (removed "+removed.join(", ")+")":""))}
   catch(e){out.push(line+"   (not a valid link)")}}
  $("#o",el).textContent=out.join("\n");rows($("#res",el),[["Links",lines.length],["Parameters removed",removedTotal]])}catch(e){$("#o",el).textContent=PLE(e)}}}
});
})();
