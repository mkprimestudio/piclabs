/* piclabs tools - batch 63: html table to csv, email signature, svg to jsx.
   Original code, MIT. No libraries, nothing leaves the browser. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const outBox=(id,extra="")=>`<div id="${id}" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word;${extra}" dir="auto"></div>`;
const copyBtn=(id)=>`<button type="button" id="${id}" style="justify-self:start">${T("انسخ الناتج","Copy the result")}</button>`;
const hookCopy=(el,btn,getText,getHtml)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    const html=getHtml?getHtml():null;
    try{
      if(html&&window.ClipboardItem&&navigator.clipboard.write){
        await navigator.clipboard.write([new ClipboardItem({"text/html":new Blob([html],{type:"text/html"}),"text/plain":new Blob([getText()],{type:"text/plain"})})]);
      } else { await navigator.clipboard.writeText(getText()); }
      b.textContent=T("اتنسخ ✓","Copied ✓");
    }catch(e){ b.textContent=T("انسخ يدوي","Copy manually"); }
    setTimeout(()=>{b.textContent=T("انسخ الناتج","Copy the result")},1500);
  });
};

/* ---------------- 1. HTML table to CSV ---------------- */
I["html-table-to-csv"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("Paste the table or the whole page HTML")}<textarea id="ht-in" rows="6" dir="ltr" placeholder="&lt;table&gt;…&lt;/table&gt;"></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <label style="flex:1 1 160px">${TXT("Output")}<select id="ht-fmt">
        <option value="csv">CSV</option><option value="tsv">TSV</option><option value="json">JSON</option>
      </select></label>
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="ht-head" checked style="width:auto"> ${TXT("First row is a header")}</label>
      <span id="ht-info" style="color:var(--mute);font-size:.9rem"></span>
    </div>
    ${outBox("ht-out")}
    ${copyBtn("ht-copy")}
  `)}
  ${note(TXT("Reads every table in the pasted HTML and takes the biggest one. Colspan and rowspan are expanded, so the rows line up. Nothing is uploaded: the parsing happens in this tab."))}
  </div>`;
  const inp=$("#ht-in",el),fmt=$("#ht-fmt",el),head=$("#ht-head",el),out=$("#ht-out",el),info=$("#ht-info",el);
  const parse=src=>{
    const doc=new DOMParser().parseFromString(src,"text/html");
    const tables=[...doc.querySelectorAll("table")];
    if(!tables.length) return null;
    let best=null,bestScore=0;
    for(const t of tables){
      const rows=[...t.querySelectorAll("tr")];
      let cells=0; rows.forEach(r=>cells+=r.children.length);
      const score=rows.length*100+cells;
      if(score>bestScore){bestScore=score;best=t;}
    }
    const grid=[];
    [...best.querySelectorAll("tr")].forEach((tr,ri)=>{
      grid[ri]=grid[ri]||[];
      let ci=0;
      [...tr.children].forEach(td=>{
        while(grid[ri][ci]!==undefined) ci++;
        const text=(td.textContent||"").replace(/\s+/g," ").trim();
        const cs=Math.max(1,parseInt(td.getAttribute("colspan")||"1",10));
        const rs=Math.max(1,parseInt(td.getAttribute("rowspan")||"1",10));
        for(let r=0;r<rs;r++){
          grid[ri+r]=grid[ri+r]||[];
          for(let c=0;c<cs;c++) grid[ri+r][ci+c]=text;
        }
        ci+=cs;
      });
    });
    const width=grid.reduce((m,r)=>Math.max(m,r.length),0);
    return grid.map(r=>{const row=[];for(let i=0;i<width;i++)row.push(r[i]===undefined?"":r[i]);return row;});
  };
  const run=()=>{
    const grid=parse(inp.value);
    if(!grid||!grid.length){out.textContent="";info.textContent=T("مفيش جدول في النص","No table found");return}
    info.textContent=T(grid.length+" صف × "+grid[0].length+" عمود",grid.length+" rows × "+grid[0].length+" columns");
    if(fmt.value==="json"){
      const useHead=head.checked&&grid.length>1;
      const keys=useHead?grid[0].map((k,i)=>k||("col"+(i+1))):grid[0].map((_,i)=>"col"+(i+1));
      const rows=(useHead?grid.slice(1):grid).map(r=>{const o={};keys.forEach((k,i)=>o[k]=r[i]||"");return o});
      out.textContent=JSON.stringify(rows,null,2);
    } else {
      const sep=fmt.value==="tsv"?"\t":",";
      const esc=v=>fmt.value==="tsv"?v:(/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v);
      out.textContent=grid.map(r=>r.map(esc).join(sep)).join("\n");
    }
  };
  [inp,fmt,head].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"ht-copy",()=>out.textContent);
  run();
};

/* ---------------- 2. email signature generator ---------------- */
I["email-signature-generator"]=el=>{
  el.className="stage live";
  const F=[["sig-name","Full name","الاسم بالكامل"],["sig-title","Job title","المسمى الوظيفي"],
           ["sig-company","Company","الشركة"],["sig-phone","Phone","التليفون"],
           ["sig-email","Email","البريد"],["sig-site","Website","الموقع"],
           ["sig-photo","Photo URL (optional)","لينك صورة (اختياري)"]];
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      ${F.map(([id,en,ar])=>`<label>${TXT(ar,en)}<input type="text" id="${id}" dir="auto"></label>`).join("")}
    </div>
    <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="sig-line" checked style="width:auto"> ${TXT("خط فاصل فوق التوقيع","Rule above the signature")}</label>
    <div style="border:1px dashed var(--line);border-radius:12px;padding:16px;background:var(--bg)">
      <div id="sig-preview" style="font-size:14px;line-height:1.5"></div>
    </div>
    ${copyBtn("sig-copy")}
    ${outBox("sig-code","font-size:.8rem;font-family:ui-monospace,monospace")}
  `)}
  ${note(TXT("Builds a table-based HTML signature that survives Gmail, Outlook and Apple Mail, and copies it with its formatting. Fill what you have; empty fields are left out."))}
  </div>`;
  const get=id=>($("#"+id,el).value||"").trim();
  const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const build=()=>{
    const name=get("sig-name"),title=get("sig-title"),co=get("sig-company"),ph=get("sig-phone"),
          em=get("sig-email"),site=get("sig-site"),photo=get("sig-photo");
    const siteHref=site?(/^https?:\/\//i.test(site)?site:"https://"+site):"";
    const lines=[];
    if(name) lines.push(`<div style="font-weight:700;font-size:15px;color:#111">${esc(name)}</div>`);
    if(title) lines.push(`<div style="color:#555">${esc(title)}</div>`);
    if(co) lines.push(`<div style="color:#555">${esc(co)}</div>`);
    const contact=[];
    if(ph) contact.push(`<a href="tel:${esc(ph.replace(/\s+/g,""))}" style="color:#2b4eff;text-decoration:none">${esc(ph)}</a>`);
    if(em) contact.push(`<a href="mailto:${esc(em)}" style="color:#2b4eff;text-decoration:none">${esc(em)}</a>`);
    if(siteHref) contact.push(`<a href="${esc(siteHref)}" style="color:#2b4eff;text-decoration:none">${esc(site.replace(/^https?:\/\//i,""))}</a>`);
    if(contact.length) lines.push(`<div style="margin-top:6px;color:#555">${contact.join(' <span style="color:#bbb">·</span> ')}</div>`);
    const photoCell=photo?`<td style="padding-right:14px;vertical-align:top"><img src="${esc(photo)}" alt="" width="64" height="64" style="border-radius:50%;display:block"></td>`:"";
    const rule=$("#sig-line",el).checked?'border-top:1px solid #ddd;padding-top:12px;':"";
    const html=`<table cellpadding="0" cellspacing="0" border="0" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#333"><tr>${photoCell}<td style="${rule}">${lines.join("")}</td></tr></table>`;
    return html;
  };
  const run=()=>{
    const html=build();
    $("#sig-preview",el).innerHTML=html;
    $("#sig-code",el).textContent=html;
  };
  el.querySelectorAll("input").forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"sig-copy",()=>$("#sig-preview",el).innerText,()=>build());
  run();
};

/* ---------------- 3. svg to jsx ---------------- */
I["svg-to-jsx"]=el=>{
  el.className="stage live";
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <label>${TXT("SVG markup")}<textarea id="sj-in" rows="6" dir="ltr" placeholder="&lt;svg viewBox=&quot;0 0 24 24&quot;&gt;…&lt;/svg&gt;"></textarea></label>
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
      <label style="flex:1 1 160px">${TXT("Component name")}<input type="text" id="sj-name" value="Icon" dir="ltr"></label>
      <label style="display:flex;gap:8px;align-items:center;font-size:.9rem"><input type="checkbox" id="sj-wrap" checked style="width:auto"> ${TXT("Wrap in a component")}</label>
    </div>
    ${outBox("sj-out","font-size:.82rem;font-family:ui-monospace,monospace")}
    ${copyBtn("sj-copy")}
  `)}
  ${note(TXT("Turns SVG attributes into JSX: class becomes className, stroke-width becomes strokeWidth, style strings become objects, and empty tags close themselves. Works for React, Preact and Solid."))}
  </div>`;
  const inp=$("#sj-in",el),name=$("#sj-name",el),wrap=$("#sj-wrap",el),out=$("#sj-out",el);
  const toCamel=a=>a.replace(/-([a-z])/g,(m,c)=>c.toUpperCase());
  const styleObj=s=>{
    const o={};
    s.split(";").forEach(p=>{
      const i=p.indexOf(":");if(i<0)return;
      const k=p.slice(0,i).trim(),v=p.slice(i+1).trim();
      if(!k)return;
      o[toCamel(k)]=v;
    });
    return "{{"+Object.keys(o).map(k=>JSON.stringify(k)+": "+JSON.stringify(o[k])).join(", ")+"}}";
  };
  const run=()=>{
    let src=inp.value.trim();
    if(!src){out.textContent="";return}
    src=src.replace(/<!--[\s\S]*?-->/g,"")
      .replace(/<\?xml[\s\S]*?\?>/g,"")
      .replace(/<!DOCTYPE[^>]*>/gi,"");
    src=src.replace(/<([a-zA-Z][\w:-]*)((?:\s+[^<>]*?)?)(\/?)>/g,(m,tag,attrs,selfClose)=>{
      const A=attrs.replace(/\s+([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g,(mm,an,val,d1,d2)=>{
        const v=(d1!==undefined?d1:d2)||"";
        let n=an==="class"?"className":an==="for"?"htmlFor":an==="xlink:href"?"xlinkHref":toCamel(an);
        if(an==="style") return " style="+styleObj(v);
        if(/^(width|height|x|y|cx|cy|r|rx|ry|opacity|stroke-width|stroke-opacity|fill-opacity|offset|stop-opacity|font-size|stroke-dasharray)$/.test(an)&&/^-?\d+(\.\d+)?$/.test(v))
          return " "+n+"={"+v+"}";
        return " "+n+'="'+v.replace(/"/g,"&quot;")+'"';
      });
      return "<"+tag+A+(selfClose?" /":"" )+">";
    });
    src=src.replace(/<\/([a-zA-Z][\w:-]*)>/g,"</$1>");
    src=src.replace(/\n\s*\n/g,"\n").trim();
    if(wrap.checked){
      const nm=(name.value||"Icon").replace(/[^A-Za-z0-9_]/g,"")||"Icon";
      out.textContent="export default function "+nm+"(props) {\n  return (\n    "+src.replace(/\n/g,"\n    ")+"\n  );\n}\n";
    } else out.textContent=src;
  };
  [inp,name,wrap].forEach(n=>n.addEventListener("input",run));
  hookCopy(el,"sj-copy",()=>out.textContent);
  run();
};
})();
