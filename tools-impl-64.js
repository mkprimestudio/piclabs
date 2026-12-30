/* piclabs tools - epub-reader (original implementation, MIT).
   Reads an EPUB in the tab: the zip is opened with the browser's own DecompressionStream,
   the OPF gives the spine and the TOC, and chapters are rendered into a styled container.
   Nothing is uploaded and nothing is stored anywhere except the reading position in localStorage. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);

const TD=new TextDecoder("utf-8");

async function unzip(buf){
  const dv=new DataView(buf), u8=new Uint8Array(buf);
  let eocd=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-66000);i--){ if(dv.getUint32(i,true)===0x06054b50){eocd=i;break} }
  if(eocd<0) throw new Error("NOT_ZIP");
  const count=dv.getUint16(eocd+10,true);
  let off=dv.getUint32(eocd+16,true);
  const entries={};
  for(let i=0;i<count;i++){
    if(off+46>u8.length||dv.getUint32(off,true)!==0x02014b50) break;
    const method=dv.getUint16(off+10,true);
    const csize=dv.getUint32(off+20,true);
    const nlen=dv.getUint16(off+28,true), elen=dv.getUint16(off+30,true), clen=dv.getUint16(off+32,true);
    const lho=dv.getUint32(off+42,true);
    const name=TD.decode(u8.subarray(off+46,off+46+nlen));
    entries[name]={method,csize,lho};
    off+=46+nlen+elen+clen;
  }
  const read=async name=>{
    const e=entries[name]; if(!e) return null;
    const lho=e.lho;
    const nlen2=dv.getUint16(lho+26,true), elen2=dv.getUint16(lho+28,true);
    const start=lho+30+nlen2+elen2;
    const data=u8.subarray(start,start+e.csize);
    if(e.method===0) return data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);
    if(e.method===8){
      if(typeof DecompressionStream==="undefined") throw new Error("NO_DEFLATE");
      const st=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
      return await new Response(st).arrayBuffer();
    }
    throw new Error("METHOD_"+e.method);
  };
  const text=async name=>{const b=await read(name);return b?TD.decode(new Uint8Array(b)):null};
  return {entries,read,text};
}

const dirOf=p=>{const i=p.lastIndexOf("/");return i<0?"":p.slice(0,i+1)};
const resolve=(base,rel)=>{
  if(/^[a-z]+:/i.test(rel)||rel.startsWith("#")) return rel;
  const parts=(base+rel).split("/"); const out=[];
  for(const p of parts){ if(p==="."||p==="") continue; if(p==="..") out.pop(); else out.push(p); }
  return out.join("/");
};

function parseOPF(xml, opfPath){
  const doc=new DOMParser().parseFromString(xml,"application/xml");
  const base=dirOf(opfPath);
  const md={};
  const pick=(tag)=>{const e=doc.getElementsByTagName("dc:"+tag)[0]||doc.getElementsByTagName(tag)[0];return e?e.textContent.trim():""};
  md.title=pick("title"); md.creator=pick("creator"); md.language=pick("language"); md.publisher=pick("publisher");
  const manifest={};
  const items=doc.getElementsByTagName("item");
  for(const it of items){
    const id=it.getAttribute("id"), href=it.getAttribute("href"), type=it.getAttribute("media-type"), props=it.getAttribute("properties")||"";
    if(id&&href) manifest[id]={href:resolve(base,href),type,props};
  }
  const spine=[];
  const refs=doc.getElementsByTagName("itemref");
  for(const r of refs){ const id=r.getAttribute("idref"); if(manifest[id]) spine.push({...manifest[id],linear:r.getAttribute("linear")!=="no"}); }
  let navHref="", ncxHref="";
  for(const id in manifest){ if(manifest[id].props.includes("nav")) navHref=manifest[id].href; if(manifest[id].type==="application/x-dtbncx+xml") ncxHref=manifest[id].href; }
  return {md,manifest,spine,navHref,ncxHref,base};
}

function parseNav(html, navPath){
  const doc=new DOMParser().parseFromString(html,"text/html");
  const base=dirOf(navPath);
  const out=[];
  const nav=doc.querySelector('nav[epub\\:type="toc"], nav#toc, nav') || doc.body;
  nav.querySelectorAll("a[href]").forEach(a=>{
    out.push({label:(a.textContent||"").replace(/\s+/g," ").trim(), href:resolve(base,a.getAttribute("href").split("#")[0]), hash:(a.getAttribute("href").split("#")[1]||"")});
  });
  return out;
}
function parseNCX(xml, ncxPath){
  const doc=new DOMParser().parseFromString(xml,"application/xml");
  const base=dirOf(ncxPath);
  const out=[];
  doc.querySelectorAll("navPoint").forEach(np=>{
    const a=np.querySelector("navLabel text, text");
    const c=np.querySelector("content");
    if(c&&c.getAttribute("src")) out.push({label:(a?a.textContent:"").trim(), href:resolve(base,c.getAttribute("src").split("#")[0]), hash:(c.getAttribute("src").split("#")[1]||"")});
  });
  return out;
}

I["epub-reader"]=el=>{
  el.className="stage live";
  el.innerHTML=`
  <div style="display:grid;gap:14px">
    <div id="ep-bar" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--panel)">
      <label class="pl-file" style="display:inline-flex;align-items:center;gap:8px;cursor:pointer">
        <input type="file" id="ep-file" accept=".epub,application/epub+zip" style="display:none">
        <span style="display:inline-block;padding:9px 16px;border-radius:999px;background:var(--brand);color:#fff;font-weight:600;font-size:.95rem">${T("افتح ملف EPUB","Open an EPUB")}</span>
      </label>
      <button type="button" id="ep-prev" disabled>${T("السابق","Previous")}</button>
      <span id="ep-pos" style="color:var(--mute);font-size:.9rem">—</span>
      <button type="button" id="ep-next" disabled>${T("التالي","Next")}</button>
      <span style="flex:1"></span>
      <button type="button" id="ep-toc-btn" disabled>${T("الفهرس","Contents")}</button>
      <button type="button" id="ep-night" title="${T("وضع ليلي","Night mode")}">${T("ليلي","Night")}</button>
      <button type="button" id="ep-fs-down" title="${T("خط أصغر","Smaller text")}">A−</button>
      <button type="button" id="ep-fs-up" title="${T("خط أكبر","Bigger text")}">A+</button>
    </div>
    <div id="ep-toc" hidden style="max-height:260px;overflow:auto;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--panel)"></div>
    <div id="ep-stage" style="border:1px solid var(--line);border-radius:14px;background:#fff;color:#111;padding:22px 26px;min-height:420px;max-height:70vh;overflow:auto;line-height:1.75;font-size:18px" dir="auto">
      <p style="color:#666">${T("اختار ملف EPUB من جهازك. الملف بيفضل على جهازك ومبيترفعش لأي سيرفر.","Pick an EPUB from your device. The file stays on your device and is never uploaded.")}</p>
    </div>
  </div>`;

  const file=$("#ep-file",el),stage=$("#ep-stage",el),pos=$("#ep-pos",el),prev=$("#ep-prev",el),next=$("#ep-next",el),
        tocBtn=$("#ep-toc-btn",el),tocBox=$("#ep-toc",el),night=$("#ep-night",el),up=$("#ep-fs-up",el),down=$("#ep-fs-down",el);

  let book=null, idx=0, fs=18, dark=false, blobs=[];
  const key=()=>book?"pl_epub_"+(book.md.title||"")+"_"+book.size:"";
  const clearBlobs=()=>{blobs.forEach(u=>URL.revokeObjectURL(u));blobs=[]};

  const styles=`
    .ep-chapter img{max-width:100%;height:auto}
    .ep-chapter p{margin:0 0 1em}
    .ep-chapter h1,.ep-chapter h2,.ep-chapter h3{line-height:1.3;margin:1.2em 0 .6em}
    .ep-chapter blockquote{margin:0 0 1em;padding-inline-start:14px;border-inline-start:3px solid #ddd;color:#444}
    .ep-chapter a{color:#2b4eff}
    .ep-chapter table{max-width:100%;border-collapse:collapse}
    .ep-chapter td,.ep-chapter th{border:1px solid #ddd;padding:4px 8px}
  `;
  const st=document.createElement("style"); st.textContent=styles; el.appendChild(st);

  const applyTheme=()=>{
    stage.style.background=dark?"#14161a":"#fff";
    stage.style.color=dark?"#e7e6e2":"#111";
    stage.style.fontSize=fs+"px";
    night.textContent=dark?T("نهاري","Day"):T("ليلي","Night");
  };

  const renderChapter=async i=>{
    if(!book||!book.spine.length) return;
    idx=Math.max(0,Math.min(book.spine.length-1,i));
    const item=book.spine[idx];
    const html=await book.text(item.href);
    if(html==null){ stage.innerHTML="<p>"+T("مش قادر أقرا الفصل ده.","This chapter could not be read.")+"</p>"; return; }
    const doc=new DOMParser().parseFromString(html,"text/html");
    doc.querySelectorAll("script,style,link").forEach(n=>n.remove());
    const body=doc.body||doc.documentElement;
    body.querySelectorAll("*").forEach(n=>{
      [...n.attributes].forEach(a=>{ if(/^on/i.test(a.name)) n.removeAttribute(a.name); });
    });
    // images and internal links -> blob urls / chapter jumps
    const base=dirOf(item.href);
    body.querySelectorAll("img[src],image[*|href],source[src]").forEach(img=>{
      const src=img.getAttribute("src")||img.getAttribute("xlink:href")||img.getAttribute("href");
      if(!src) return;
      const full=resolve(base,src);
      const e=book.entries[full];
      if(!e) return;
      book.read(full).then(buf=>{
        const type=full.endsWith(".png")?"image/png":full.endsWith(".jpg")||full.endsWith(".jpeg")?"image/jpeg":full.endsWith(".gif")?"image/gif":full.endsWith(".svg")?"image/svg+xml":"image/jpeg";
        const url=URL.createObjectURL(new Blob([buf],{type}));
        blobs.push(url);
        if(img.tagName.toLowerCase()==="image"){ img.setAttribute("href",url); img.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",url); }
        else img.setAttribute("src",url);
      }).catch(()=>{});
    });
    body.querySelectorAll("a[href]").forEach(a=>{
      const h=a.getAttribute("href");
      if(/^[a-z]+:/i.test(h)||h.startsWith("#")) return;
      a.addEventListener("click",ev=>{
        ev.preventDefault();
        const full=resolve(base,h.split("#")[0]);
        const j=book.spine.findIndex(s=>s.href===full);
        if(j>=0) renderChapter(j);
      });
    });
    stage.innerHTML="";
    const wrap=document.createElement("div");
    wrap.className="ep-chapter";
    wrap.setAttribute("dir",book.rtl?"rtl":"ltr");
    wrap.innerHTML=body.innerHTML;
    stage.appendChild(wrap);
    stage.scrollTop=0;
    pos.textContent=(idx+1)+" / "+book.spine.length;
    prev.disabled=idx===0; next.disabled=idx===book.spine.length-1;
    tocBox.querySelectorAll("a").forEach(a=>a.style.fontWeight=a.dataset.i===String(idx)?"700":"400");
    try{ localStorage.setItem(key(),String(idx)); }catch(e){}
  };

  const load=async f=>{
    clearBlobs();
    stage.innerHTML="<p>"+T("بفتح الملف…","Opening the file…")+"</p>";
    try{
      const buf=await f.arrayBuffer();
      const zip=await unzip(buf);
      const container=await zip.text("META-INF/container.xml");
      let opfPath="";
      if(container){
        const d=new DOMParser().parseFromString(container,"application/xml");
        const rf=d.querySelector("rootfile");
        if(rf) opfPath=rf.getAttribute("full-path");
      }
      if(!opfPath){ const cand=Object.keys(zip.entries).find(n=>n.toLowerCase().endsWith(".opf")); opfPath=cand||""; }
      if(!opfPath) throw new Error("NO_OPF");
      const opf=parseOPF(await zip.text(opfPath),opfPath);
      let toc=[];
      if(opf.navHref){ const navHtml=await zip.text(opf.navHref); if(navHtml) toc=parseNav(navHtml,opf.navHref); }
      if(!toc.length&&opf.ncxHref){ const ncx=await zip.text(opf.ncxHref); if(ncx) toc=parseNCX(ncx,opf.ncxHref); }
      book={...opf, entries:zip.entries, read:zip.read, text:zip.text, size:f.size,
            rtl:/^(ar|he|fa|ur)\b/i.test(opf.md.language||"")};
      book.spine=opf.spine.filter(s=>s.linear!==false);
      if(!book.spine.length) throw new Error("EMPTY_SPINE");
      tocBox.innerHTML="";
      if(toc.length){
        tocBox.innerHTML='<div style="display:grid;gap:6px">'+toc.map(t=>{
          const j=book.spine.findIndex(s=>s.href===t.href);
          return '<a href="#" data-i="'+j+'" style="text-decoration:none;color:inherit;padding:4px 0">'+t.label.replace(/[<>&]/g,"")+'</a>';
        }).join("")+'</div>';
        tocBox.querySelectorAll("a").forEach(a=>a.addEventListener("click",ev=>{
          ev.preventDefault(); const j=parseInt(a.dataset.i,10); if(j>=0) renderChapter(j);
        }));
      } else {
        tocBox.innerHTML='<p style="color:var(--mute);margin:0">'+T("الكتاب ده ملهوش فهرس.","This book has no table of contents.")+'</p>';
      }
      tocBtn.disabled=false;
      let saved=0; try{ saved=parseInt(localStorage.getItem(key())||"0",10)||0; }catch(e){}
      await renderChapter(saved);
    }catch(err){
      const m=String(err&&err.message||err);
      const msg=m==="NO_DEFLATE"?T("المتصفح ده مش بيفك ضغط الملفات. جرّب Chrome أو Firefox حديث.","This browser cannot decompress the file here. Try a recent Chrome or Firefox.")
        :m==="NOT_ZIP"?T("الملف مش EPUB صالح (مش zip).","That file is not a valid EPUB (not a zip).")
        :m==="NO_OPF"?T("جوه الملف مفيش OPF، فمش قادر أقراه ككتاب.","The file has no OPF inside, so it cannot be read as a book.")
        :T("حصل خطأ وأنا بفتح الملف: ","Something went wrong opening the file: ")+m;
      stage.innerHTML='<p style="color:#b00">'+msg+'</p>';
    }
  };

  file.addEventListener("change",()=>{ const f=file.files&&file.files[0]; if(f) load(f); });
  prev.addEventListener("click",()=>renderChapter(idx-1));
  next.addEventListener("click",()=>renderChapter(idx+1));
  tocBtn.addEventListener("click",()=>{ tocBox.hidden=!tocBox.hidden; });
  night.addEventListener("click",()=>{ dark=!dark; applyTheme(); });
  up.addEventListener("click",()=>{ fs=Math.min(28,fs+2); applyTheme(); });
  down.addEventListener("click",()=>{ fs=Math.max(12,fs-2); applyTheme(); });
  el.addEventListener("keydown",e=>{ if(e.key==="ArrowRight")renderChapter(idx+1); if(e.key==="ArrowLeft")renderChapter(idx-1); });
  applyTheme();
};
})();
