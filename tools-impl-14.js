/* piclabs tools - batch 14: the image tools that were still missing */
(()=>{
"use strict";
const I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ui=(el,h)=>{el.className="stage live";el.innerHTML=h};
const cv=(w,h)=>Object.assign(document.createElement("canvas"),{width:Math.max(1,Math.round(w)),height:Math.max(1,Math.round(h))});
const kb=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(1)+" KB":(n/1048576).toFixed(2)+" MB";
const blobOf=(c,mime,q)=>new Promise(r=>c.toBlob(r,mime,q||0.92));
const link=(blob,name)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.textContent="Download "+name+" ("+kb(blob.size)+")";return a};
const field=(l,inner)=>`<label>${l}${inner}</label>`;
const num=(id,l,v,min,max,step)=>field(l,`<input id="${id}" type="number" value="${v}"${min!==undefined?` min="${min}"`:""}${max!==undefined?` max="${max}"`:""} step="${step||1}">`);
const picker=(id,l,opts,v)=>field(l,`<select id="${id}">${opts.map(o=>`<option${o===v?" selected":""}>${o}</option>`).join("")}</select>`);
const note=s=>`<p class="msg">${s}</p>`;
const loadJS=(url,name)=>new Promise((res,rej)=>{
  if(window[name])return res(window[name]);
  const s=document.createElement("script");s.src=url;s.onload=()=>window[name]?res(window[name]):rej(Error("Could not load the library."));s.onerror=()=>rej(Error("Could not load the library. Check your connection and try again."));document.head.append(s);
});
const PDFLIB=()=>loadJS("https://cdn.jsdelivr.net/npm/@cantoo/pdf-lib@2.2.1/dist/pdf-lib.min.js","PDFLib");
const ZIP=()=>loadJS("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","JSZip");

/* ---------- 1. image dimensions ---------- */
I["image-dimensions"]=el=>{
  ui(el,`${field("Choose images",'<input id="f" type="file" accept="image/*" multiple>')}
   <div id="o" style="margin-top:14px"></div><p class="msg" id="m">Pick one or more images to see their pixel size.</p>
   <button id="csv" hidden>Copy as CSV</button>`);
  const out=$("#o",el),m=$("#m",el),btn=$("#csv",el);
  $("#f",el).onchange=async e=>{
    const files=[...e.target.files];if(!files.length)return;
    const rows=[];
    for(const f of files){const bm=await createImageBitmap(f).catch(()=>null);rows.push([f.name,f.type||"—",f.size,bm?bm.width:0,bm?bm.height:0]);if(bm)bm.close&&bm.close()}
    out.innerHTML=`<table style="width:100%;border-collapse:collapse;font-size:.95rem"><thead><tr style="text-align:left;color:var(--mute)"><th style="padding:6px 8px">File</th><th>Type</th><th>Size</th><th>Pixels</th><th>Megapixels</th></tr></thead><tbody>${rows.map(r=>`<tr style="border-top:1px solid var(--line)"><td style="padding:6px 8px">${E(r[0])}</td><td>${E(r[1])}</td><td>${kb(r[2])}</td><td>${r[3]?r[3]+" × "+r[4]:"unreadable"}</td><td>${r[3]?(r[3]*r[4]/1e6).toFixed(2):"—"}</td></tr>`).join("")}</tbody></table>`;
    m.textContent=rows.length+" image"+(rows.length>1?"s":"")+" read.";
    btn.hidden=false;btn.onclick=()=>navigator.clipboard.writeText("file,type,bytes,width,height\n"+rows.map(r=>[r[0],r[1],r[2],r[3],r[4]].join(",")).join("\n")).then(()=>m.textContent=PLTXT("Copied the table as CSV."));
  };
};

/* ---------- 2. image metadata (EXIF) ---------- */
const exifTags=buf=>{
  const dv=new DataView(buf);if(dv.getUint16(0)!==0xffd8)return{};
  let off=2;
  while(off<dv.byteLength-4){
    if(dv.getUint16(off)!==0xffe1){off+=2+dv.getUint16(off+2);continue}
    if(dv.getUint32(off+4)!==0x45786966)return{};
    const tiff=off+10,le=dv.getUint16(tiff)===0x4949,t=dv;
    const u16=p=>le?t.getUint16(p,true):t.getUint16(p,false);
    const u32=p=>le?t.getUint32(p,true):t.getUint32(p,false);
    const TAGS={0x010f:"Make",0x0110:"Model",0x0112:"Orientation",0x0131:"Software",0x0132:"DateTime",0x8769:"ExifIFD",0x8825:"GPSIFD",0x9003:"DateTimeOriginal",0x829a:"ExposureTime",0x829d:"FNumber",0x8827:"ISO",0x920a:"FocalLength",0xa002:"PixelXDimension",0xa003:"PixelYDimension",0xa434:"LensModel",0x0100:"ImageWidth",0x0101:"ImageHeight"};
    const out={};
    const readIFD=p=>{
      const n=u16(p),base=p+2;
      for(let i=0;i<n;i++){
        const e=base+i*12,id=u16(e),type=u16(e+2),count=u32(e+4);
        const name=TAGS[id];if(!name)continue;
        const sz=type===3?2:type===4?4:type===5?8:1,vp=e+8;
        const val=type===3?u16(vp):type===4?u32(vp):type===5?u32(vp)/Math.max(1,u32(vp+4)):null;
        if(type===2){const base2=count<=4?vp:tiff+u32(vp);let s="";for(let k=0;k<count;k++){const ch=t.getUint8(base2+k);if(!ch)break;s+=String.fromCharCode(ch)}out[name]=s.trim()}
        else if(val!==null)out[name]=type===5?(Math.round(val*10)/10):val;
        if(name==="ExifIFD"&&val)readIFD(tiff+val);
      }
    };
    readIFD(tiff+u32(tiff+4));
    if(out.Orientation){const o=+out.Orientation;out.Orientation=["normal","flipped","rotated 180°","rotated 180° flipped","rotated 90° flipped","rotated 90°","rotated 270° flipped","rotated 270°"][o-1]||o}
    if(out.ExposureTime){const v=out.ExposureTime;out.ExposureTime=v<1?"1/"+Math.round(1/v)+" s":v+" s"}
    if(out.FNumber)out.Aperture="f/"+out.FNumber;
    if(out.FocalLength)out.FocalLength=out.FocalLength+" mm";
    if(out.Make||out.Model)out.Camera=[out.Make,out.Model].filter(Boolean).join(" ");
    delete out.Make;delete out.Model;delete out.FNumber;
    return out;
  }
  return{};
};
I["image-metadata"]=el=>{
  ui(el,`${field("Choose an image",'<input id="f" type="file" accept="image/*">')}<div id="o" style="margin-top:14px"></div><p class="msg" id="m">Works best on photos straight from a phone or camera. Screenshots carry no EXIF data.</p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#f",el).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    const bm=await createImageBitmap(f).catch(()=>null);
    let ex={};try{ex=exifTags(await f.arrayBuffer())}catch(_){}
    const rows=[["File name",f.name],["File type",f.type||"unknown"],["File size",kb(f.size)],["Last modified",f.lastModified?new Date(f.lastModified).toLocaleString():"—"]];
    if(bm)rows.push(["Pixel size",bm.width+" × "+bm.height],["Megapixels",(bm.width*bm.height/1e6).toFixed(2)+" MP"],["Aspect ratio",(bm.width/bm.height).toFixed(3)+" : 1"]);
    for(const k of ["Camera","LensModel","DateTime","DateTimeOriginal","Orientation","ExposureTime","Aperture","ISO","FocalLength","Software","ImageWidth","ImageHeight"])if(ex[k])rows.push([k,ex[k]]);
    out.innerHTML=`<dl>${rows.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("")}</dl>`;
    m.textContent=Object.keys(ex).length?"EXIF data found.":"No EXIF data in this file - showing basic file information.";
    if(bm)bm.close&&bm.close();
  };
};

/* ---------- 3. image palette ---------- */
I["image-palette"]=el=>{
  ui(el,`${field("Choose an image",'<input id="f" type="file" accept="image/*">')}<div class="grid" style="margin-top:12px">${num("n","Number of colours",6,2,16)}${num("q","Quality (1-100)",85)}</div><button id="go">Extract palette</button><div id="o" style="margin-top:14px"></div><p class="msg" id="m"></p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0];if(!f)return m.textContent=PLTXT("Choose an image first.");
    const n=Math.max(2,Math.min(16,+$("#n",el).value||6));
    const bm=await createImageBitmap(f);
    const s=Math.min(1,220/Math.max(bm.width,bm.height));
    const c=cv(bm.width*s,bm.height*s),x=c.getContext("2d");x.drawImage(bm,0,0,c.width,c.height);
    const d=x.getImageData(0,0,c.width,c.height).data;
    const map=new Map();
    for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const k=(d[i]>>4<<8)|(d[i+1]>>4<<4)|(d[i+2]>>4);const e=map.get(k)||[0,0,0,0];e[0]+=d[i];e[1]+=d[i+1];e[2]+=d[i+2];e[3]++;map.set(k,e)}
    const all=[...map.values()].map(([r,g,b,c2])=>({r:Math.round(r/c2),g:Math.round(g/c2),b:Math.round(b/c2),n:c2})).sort((a,b)=>b.n-a.n);
    const groups=[];
    for(const col of all){
      let best=null,bd=1e9;
      for(const g of groups){const dd=(g.r-col.r)**2+(g.g-col.g)**2+(g.b-col.b)**2;if(dd<bd){bd=dd;best=g}}
      if(best&&bd<2600){const t=best.n+col.n;best.r=(best.r*best.n+col.r*col.n)/t;best.g=(best.g*best.n+col.g*col.n)/t;best.b=(best.b*best.n+col.b*col.n)/t;best.n=t}
      else groups.push({r:col.r,g:col.g,b:col.b,n:col.n});
    }
    const top=groups.sort((a,b)=>b.n-a.n).slice(0,n);
    const total=top.reduce((a,g)=>a+g.n,0)||1;
    const hex=g=>"#"+[g.r,g.g,g.b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
    out.innerHTML=top.map(g=>`<div style="display:flex;align-items:center;gap:12px;padding:8px 0;border-bottom:1px solid var(--line)"><span style="width:44px;height:44px;border-radius:10px;border:1px solid var(--line);background:${hex(g)}"></span><b style="font-family:ui-monospace,monospace">${hex(g)}</b><span style="color:var(--mute)">rgb(${Math.round(g.r)}, ${Math.round(g.g)}, ${Math.round(g.b)}) · ${(g.n/total*100).toFixed(1)}%</span></div>`).join("")+`<button id="cp" style="margin-top:12px">Copy hex codes</button>`;
    $("#cp",el).onclick=()=>navigator.clipboard.writeText(top.map(hex).join("\n")).then(()=>m.textContent=PLTXT("Copied."));
    m.textContent=top.length+" dominant colours.";
  };
};

/* ---------- 4. colour picker from image ---------- */
I["color-extractor"]=el=>{
  ui(el,`${field("Choose an image",'<input id="f" type="file" accept="image/*">')}<div id="w" style="margin-top:12px;position:relative;display:inline-block"></div><div id="o" style="margin-top:12px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"></div><p class="msg">Tap or click any spot in the picture to read its colour.</p>`);
  const w=$("#w",el),out=$("#o",el);
  $("#f",el).onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    const bm=await createImageBitmap(f);
    const c=cv(bm.width,bm.height);c.getContext("2d").drawImage(bm,0,0);
    c.style.cssText="max-width:100%;height:auto;border-radius:12px;cursor:crosshair;display:block";
    w.innerHTML="";w.append(c);
    const read=ev=>{
      const r=c.getBoundingClientRect(),sx=Math.round((ev.clientX-r.left)/r.width*c.width),sy=Math.round((ev.clientY-r.top)/r.height*c.height);
      if(sx<0||sy<0||sx>=c.width||sy>=c.height)return;
      const d=c.getContext("2d").getImageData(sx,sy,1,1).data;
      const hex="#"+[d[0],d[1],d[2]].map(v=>v.toString(16).padStart(2,"0")).join("");
      const mx=Math.max(d[0],d[1],d[2]),mn=Math.min(d[0],d[1],d[2]),l=(mx+mn)/2/255;
      let h=0,s=0;if(mx!==mn){const dd=mx-mn;s=l>.5?dd/(510-mx-mn):dd/(mx+mn);h=mx===d[0]?((d[1]-d[2])/dd+(d[1]<d[2]?6:0)):mx===d[1]?(d[2]-d[0])/dd+2:(d[0]-d[1])/dd+4;h=((Math.round(h*60))%360+360)%360}
      out.innerHTML=`<span style="width:56px;height:56px;border-radius:12px;border:1px solid var(--line);background:${hex}"></span><b style="font-family:ui-monospace,monospace;font-size:1.1rem">${hex}</b><span style="color:var(--mute)">rgb(${d[0]}, ${d[1]}, ${d[2]}) · hsl(${h}, ${Math.round(s*100)}%, ${Math.round(l*100)}%) · pixel ${sx}, ${sy}</span><button id="cp">Copy</button>`;
      $("#cp",el).onclick=()=>navigator.clipboard.writeText(hex);
    };
    c.onclick=read;c.onmousemove=ev=>{if(ev.buttons===1)read(ev)};
  };
};

/* ---------- 5/6. combine + screenshot stitching ---------- */
const combine=(fixedDir)=>el=>{
  const dirField=fixedDir?`<input type="hidden" id="dir" value="${fixedDir}">`:`<select id="dir"><option value="vertical">Stack vertically</option><option value="horizontal">Side by side</option></select>`;
  ui(el,`${field("Choose images (in order)",'<input id="f" type="file" accept="image/*" multiple>')}
   <div class="grid" style="margin-top:12px">${field("Direction",dirField)}${num("g","Gap between images (px)",0,0,200)}${field("Background",'<input id="bg" type="color" value="#ffffff">')}${num("q","JPG quality (1-100)",92,1,100)}${picker("fmt","Output format",["png","jpg"],"png")}</div>
   <button id="go">Combine</button><div class="outs" id="o"></div><p class="msg" id="m"></p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const files=[...$("#f",el).files];if(files.length<2)return m.textContent=PLTXT("Pick at least two images.");
    const dir=fixedDir||$("#dir",el).value,gap=+$("#g",el).value||0,fmt=$("#fmt",el).value;
    const bms=[];for(const f of files)bms.push(await createImageBitmap(f));
    let W,H;
    if(dir==="vertical"){W=Math.max(...bms.map(b=>b.width));H=bms.reduce((a,b)=>a+Math.round(b.height*W/b.width),0)+gap*(bms.length-1)}
    else{H=Math.max(...bms.map(b=>b.height));W=bms.reduce((a,b)=>a+Math.round(b.width*H/b.height),0)+gap*(bms.length-1)}
    const c=cv(W,H),x=c.getContext("2d");x.fillStyle=$("#bg",el).value;x.fillRect(0,0,W,H);
    let o=0;for(const bm of bms){if(dir==="vertical"){const h=Math.round(bm.height*W/bm.width);x.drawImage(bm,0,o,W,h);o+=h+gap}else{const w=Math.round(bm.width*H/bm.height);x.drawImage(bm,o,0,w,H);o+=w+gap}}
    const mime=fmt==="png"?"image/png":"image/jpeg";
    const b=await blobOf(c,mime,0.92);
    out.innerHTML="";out.append(link(b,(fixedDir?"stitched-":"combined-")+W+"x"+H+"."+fmt));
    m.textContent=`${bms.length} images → ${W} × ${H} px.`;
  };
};
I["image-combine"]=combine(null);
I["screenshot-stitch-vertical"]=combine("vertical");
I["screenshot-stitch-horizontal"]=combine("horizontal");

/* ---------- 7. contact sheet ---------- */
I["contact-sheet"]=el=>{
  ui(el,`${field("Choose images",'<input id="f" type="file" accept="image/*" multiple>')}
   <div class="grid" style="margin-top:12px">${num("c","Columns",4,1,12)}${num("s","Cell size (px)",260,60,900)}${num("g","Gap (px)",10,0,80)}${field("Background",'<input id="bg" type="color" value="#ffffff">')}${field("Labels",'<select id="lb"><option value="1">Show file names</option><option value="0">No labels</option></select>')}</div>
   <button id="go">Build sheet</button><div class="outs" id="o"></div><p class="msg" id="m"></p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const files=[...$("#f",el).files];if(!files.length)return m.textContent=PLTXT("Pick some images first.");
    const cols=Math.max(1,+$("#c",el).value||4),cell=+$("#s",el).value||260,gap=+$("#g",el).value||0,bg=$("#bg",el).value,lb=$("#lb",el).value==="1";
    const rows=Math.ceil(files.length/cols),labelH=lb?26:0;
    const W=cols*cell+(cols+1)*gap,H=rows*(cell+labelH)+(rows+1)*gap;
    const c=cv(W,H),x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);
    let i=0;
    for(const f of files){
      const col=i%cols,row=Math.floor(i/cols),bx=gap+col*(cell+gap),by=gap+row*(cell+labelH+gap);
      const bm=await createImageBitmap(f).catch(()=>null);
      if(bm){const s=Math.min(cell/bm.width,(cell)/bm.height),w=bm.width*s,h=bm.height*s;x.drawImage(bm,bx+(cell-w)/2,by+(cell-h)/2,w,h)}
      if(lb){x.fillStyle="#333";x.font="14px system-ui,sans-serif";x.textAlign="center";const name=f.name.length>34?f.name.slice(0,31)+"…":f.name;x.fillText(name,bx+cell/2,by+cell+18)}
      i++;
    }
    const b=await blobOf(c,"image/png");
    out.innerHTML="";out.append(link(b,"contact-sheet-"+W+"x"+H+".png"));
    m.textContent=`${files.length} images on ${cols} columns.`;
  };
};

/* ---------- 8. split image ---------- */
I["image-split"]=el=>{
  ui(el,`${field("Choose an image",'<input id="f" type="file" accept="image/*">')}
   <div class="grid" style="margin-top:12px">${field("Split by",'<select id="mode"><option value="grid">Rows and columns</option><option value="size">Tile size in pixels</option></select>')}${num("r","Rows",2,1,20)}${num("c","Columns",2,1,20)}${num("t","Tile width (px)",1080,16,8000)}${field("Format",'<select id="fmt"><option value="png">PNG</option><option value="jpg">JPG</option></select>')}</div>
   <button id="go">Split image</button><div class="outs" id="o"></div><p class="msg" id="m"></p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0];if(!f)return m.textContent=PLTXT("Choose an image first.");
    const bm=await createImageBitmap(f),mode=$("#mode",el).value,fmt=$("#fmt",el).value,mime=fmt==="png"?"image/png":"image/jpeg";
    const tiles=[];
    if(mode==="grid"){
      const r=Math.max(1,+$("#r",el).value||2),c2=Math.max(1,+$("#c",el).value||2);
      const tw=Math.ceil(bm.width/c2),th=Math.ceil(bm.height/r);
      for(let y=0;y<r;y++)for(let x2=0;x2<c2;x2++)tiles.push([x2*tw,y*th,Math.min(tw,bm.width-x2*tw),Math.min(th,bm.height-y*th),`r${y+1}c${x2+1}`]);
    }else{
      const tw=Math.max(16,+$("#t",el).value||1080),th=tw;
      for(let y=0,n=0;y<bm.height;y+=th)for(let x2=0;x2<bm.width;x2+=tw,n++)tiles.push([x2,y,Math.min(tw,bm.width-x2),Math.min(th,bm.height-y),String(n+1).padStart(2,"0")]);
    }
    out.innerHTML="";const parts=[];
    for(const [sx,sy,w,h,name] of tiles){
      const c=cv(w,h),x=c.getContext("2d");if(mime==="image/jpeg"){x.fillStyle="#fff";x.fillRect(0,0,w,h)}
      x.drawImage(bm,sx,sy,w,h,0,0,w,h);
      const b=await blobOf(c,mime,0.92);parts.push({name:f.name.replace(/\.[^.]+$/,"")+"-"+name+"."+fmt,blob:b});
      out.append(link(b,parts[parts.length-1].name));out.append(document.createElement("br"));
    }
    if(parts.length>1){
      const btn=document.createElement("button");btn.textContent=PLTXT("Download all as ZIP");btn.style.marginTop="12px";
      btn.onclick=async()=>{btn.disabled=true;btn.textContent=PLTXT("Zipping…");try{const Z=await ZIP(),zip=new Z();for(const p of parts)zip.file(p.name,p.blob);const b=await zip.generateAsync({type:"blob"});out.append(link(b,f.name.replace(/\.[^.]+$/,"")+"-tiles.zip"))}catch(e){m.textContent=e.message}btn.remove()};
      out.append(btn);
    }
    m.textContent=tiles.length+" tiles, each "+tiles[0][2]+" × "+tiles[0][3]+" px.";
  };
};

/* ---------- 9. image to ico ---------- */
I["image-to-ico"]=el=>{
  ui(el,`${field("Choose an image",'<input id="f" type="file" accept="image/*">')}
   <div class="grid" style="margin-top:12px">${field("Sizes",'<label style="font-weight:400;display:flex;gap:14px;flex-wrap:wrap"><span><input type="checkbox" id="s16" checked> 16</span><span><input type="checkbox" id="s32" checked> 32</span><span><input type="checkbox" id="s48" checked> 48</span><span><input type="checkbox" id="s64"> 64</span><span><input type="checkbox" id="s128"> 128</span><span><input type="checkbox" id="s256" checked> 256</span></label>')}</div>
   <button id="go">Make .ico</button><div class="outs" id="o"></div><p class="msg" id="m">Square images work best. Each size is stored as a PNG inside the icon file.</p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0];if(!f)return m.textContent=PLTXT("Choose an image first.");
    const sizes=[16,32,48,64,128,256].filter(s=>$("#s"+s,el).checked);
    if(!sizes.length)return m.textContent=PLTXT("Tick at least one size.");
    const bm=await createImageBitmap(f);
    const pngs=[];
    for(const s of sizes){
      const c=cv(s,s),x=c.getContext("2d");x.imageSmoothingQuality="high";
      const side=Math.min(bm.width,bm.height);
      x.drawImage(bm,(bm.width-side)/2,(bm.height-side)/2,side,side,0,0,s,s);
      pngs.push({s,bytes:new Uint8Array(await (await blobOf(c,"image/png")).arrayBuffer())});
    }
    const head=6+16*pngs.length,total=head+pngs.reduce((a,p)=>a+p.bytes.length,0);
    const buf=new Uint8Array(total),dv=new DataView(buf.buffer);
    dv.setUint16(0,0,true);dv.setUint16(2,1,true);dv.setUint16(4,pngs.length,true);
    let off=head;
    pngs.forEach((p,i)=>{
      const e=6+i*16;dv.setUint8(e,p.s>=256?0:p.s);dv.setUint8(e+1,p.s>=256?0:p.s);dv.setUint8(e+2,0);dv.setUint8(e+3,0);
      dv.setUint16(e+4,1,true);dv.setUint16(e+6,32,true);dv.setUint32(e+8,p.bytes.length,true);dv.setUint32(e+12,off,true);
      buf.set(p.bytes,off);off+=p.bytes.length;
    });
    const b=new Blob([buf],{type:"image/x-icon"});
    out.innerHTML="";out.append(link(b,f.name.replace(/\.[^.]+$/,"")+".ico"));
    m.textContent="Icon built with "+sizes.join(", ")+" px layers.";
  };
};

/* ---------- 10. svg to png ---------- */
I["svg-to-png"]=el=>{
  ui(el,`${field("Choose an SVG file",'<input id="f" type="file" accept=".svg,image/svg+xml">')}
   <div class="grid" style="margin-top:12px">${num("w","Width (px, 0 = natural size)",0,0,8000)}${num("sc","Scale multiplier",2,1,8,0.5)}${field("Background",'<select id="bg"><option value="transparent">Transparent</option><option value="white">White</option></select>')}</div>
   <button id="go">Convert to PNG</button><div class="outs" id="o"></div><p class="msg" id="m"></p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0];if(!f)return m.textContent=PLTXT("Choose an SVG file first.");
    const text=await f.text();
    if(!/<svg[\s>]/i.test(text))return m.textContent=PLTXT("That file does not look like an SVG.");
    const url=URL.createObjectURL(new Blob([text],{type:"image/svg+xml"}));
    const im=new Image();
    try{await new Promise((res,rej)=>{im.onload=res;im.onerror=()=>rej(Error("This SVG could not be rendered. Files that reference outside images or scripts are blocked by the browser."));im.src=url})}
    catch(e){URL.revokeObjectURL(url);return m.textContent=e.message}
    let w=+$("#w",el).value||im.naturalWidth||1024,h=0;
    if(!h)h=im.naturalHeight?Math.round(w*im.naturalHeight/im.naturalWidth):w;
    const sc=+$("#sc",el).value||1;
    const c=cv(w*sc,h*sc),x=c.getContext("2d");
    if($("#bg",el).value==="white"){x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height)}
    x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
    const b=await blobOf(c,"image/png");
    out.innerHTML="";out.append(link(b,f.name.replace(/\.[^.]+$/,"")+".png"));
    m.textContent=`Rendered at ${c.width} × ${c.height} px.`;
  };
};

/* ---------- 11. page numbers on a PDF ---------- */
I["pdf-page-numbers"]=el=>{
  ui(el,`${field("Choose a PDF",'<input id="f" type="file" accept="application/pdf">')}
   <div class="grid" style="margin-top:12px">${picker("pos","Position",["bottom center","bottom right","bottom left","top center","top right","top left"],"bottom center")}${picker("fmt","Format",["1","Page 1","1 / N","Page 1 of N","- 1 -"],"1")}${num("start","Start at",1,-999,99999)}${num("size","Font size",10,4,48)}${num("mg","Margin (pt)",28,4,120)}${field("Skip the first page",'<select id="skip"><option value="0">No, number every page</option><option value="1">Yes, it is a cover</option></select>')}</div>
   <button id="go">Add page numbers</button><div class="outs" id="o"></div><p class="msg" id="m"></p>`);
  const out=$("#o",el),m=$("#m",el);
  $("#go",el).onclick=async()=>{
    const f=$("#f",el).files[0];if(!f)return m.textContent=PLTXT("Choose a PDF first.");
    m.textContent=PLTXT("Working…");out.innerHTML="";
    try{
      const L=await PDFLIB(),doc=await L.PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true});
      const pages=doc.getPages(),pos=$("#pos",el).value,fmt=$("#fmt",el).value,start=+$("#start",el).value||1,size=+$("#size",el).value||10,mg=+$("#mg",el).value||28,skip=$("#skip",el).value==="1";
      const font=await doc.embedFont(L.StandardFonts.Helvetica);
      const total=pages.length;
      pages.forEach((p,i)=>{
        if(skip&&i===0)return;
        const n=start+i;
        const text=fmt==="1"?String(n):fmt==="Page 1"?"Page "+n:fmt==="1 / N"?n+" / "+total:fmt==="Page 1 of N"?"Page "+n+" of "+total:"- "+n+" -";
        const {width,height}=p.getSize();
        const tw=L.rgb(0.25,0.25,0.28);
        const wOf=s=>font.widthOfTextAtSize(s,size);
        let x=width/2-wOf(text)/2, y=mg;
        if(pos.includes("right"))x=width-mg-wOf(text);
        if(pos.includes("left"))x=mg;
        if(pos.includes("top"))y=height-mg-size;
        p.drawText(text,{x,y,size,color:tw,font});
      });
      const bytes=await doc.save();
      const b=new Blob([bytes],{type:"application/pdf"});
      out.append(link(b,f.name.replace(/\.[^.]+$/,"")+"-numbered.pdf"));
      m.textContent="Numbered "+(skip?total-1:total)+" of "+total+" pages.";
    }catch(e){m.textContent=e.message}
  };
};
})();
