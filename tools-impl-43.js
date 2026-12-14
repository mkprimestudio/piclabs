/* piclabs tools - batch 43: three tools built on open-source libraries, bundled locally.
   document-scanner  jscanify 1.4.3 (MIT) + OpenCV.js 4.10 (Apache-2.0), in /vendor/jscanify
   heic-to-jpg       heic2any 0.0.4 (MIT), in /vendor/heic2any
   excel-to-json     SheetJS 0.20.3 community build (Apache-2.0), in /vendor/sheetjs
   Nothing is fetched from a third party at runtime. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const field=(label,inner)=>`<label style="display:grid;gap:6px;font-size:.9rem;color:var(--mute)">${label}${inner}</label>`;
const dl=(name,blob)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const kb=n=>n<1024?n+" B":n<1048576?(n/1024).toFixed(0)+" KB":(n/1048576).toFixed(1)+" MB";
const loadOnce=(src)=>new Promise((res,rej)=>{
  const done=document.querySelector('script[data-pl="'+src+'"]');
  if(done){if(done.dataset.ok==="1")return res();done.addEventListener("load",()=>res());done.addEventListener("error",()=>rej(new Error(src)));return}
  const s=document.createElement("script");
  s.src=src;s.dataset.pl=src;
  s.onload=()=>{s.dataset.ok="1";res()};
  s.onerror=()=>rej(new Error(T("مش قادر أحمّل "+src,"Could not load "+src)));
  document.head.append(s);
});

/* ---------------- 1. document scanner ---------------- */
I["document-scanner"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  const KEYS=["tl","tr","br","bl"];
  let work=null,corners=null,busy=false,outCanvas=null,loadedEngine=false;
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    ${field(T("صورة الورقة","Photo of the page"),`<input id="ds-file" type="file" accept="image/*">`)}
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button type="button" id="ds-detect">${T("لاقي الورقة","Find the page")}</button>
      <button type="button" id="ds-go" disabled>${T("استخرج المستند","Extract the scan")}</button>
      <label style="display:flex;gap:6px;align-items:center;font-size:.85rem;color:var(--mute)"><input type="checkbox" id="ds-clean" checked style="width:auto">${T("بيّض الخلفية","Clean the background")}</label>
      <button type="button" id="ds-dl">${T("نزّل الصورة","Download the scan")}</button>
    </div>
    <div id="ds-progress" hidden style="display:flex;gap:10px;align-items:center;color:var(--mute);font-size:.85rem">
      <span class="ds-spin" style="width:16px;height:16px;border:2px solid var(--line);border-top-color:var(--brand, #2b4eff);border-radius:50%;display:inline-block;animation:ds-spin .8s linear infinite"></span>
      <span id="ds-progresstext"></span>
    </div>
    <div id="ds-msg" style="display:grid;gap:6px"></div>
  `)}
  <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">
    ${card(`<div style="color:var(--mute);font-size:.85rem">${T("قبل: صورتك، والزوايا اللي هتتقص عليها","Before: your photo and the corners it will use")}</div>
      <div id="ds-in" style="display:grid;place-items:center;min-height:120px">
        <div id="ds-editor" style="position:relative;display:none;line-height:0">
          <canvas id="ds-canvas" style="max-width:100%;border-radius:10px;display:block"></canvas>
          <svg id="ds-svg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
            <polygon id="ds-poly" fill="rgba(255,61,129,.14)" stroke="#ff3d81" stroke-width="2"></polygon>
          </svg>
          <div class="ds-h" data-k="tl" style="position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#ff3d81;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);cursor:grab;touch-action:none"></div>
          <div class="ds-h" data-k="tr" style="position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#ff3d81;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);cursor:grab;touch-action:none"></div>
          <div class="ds-h" data-k="br" style="position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#ff3d81;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);cursor:grab;touch-action:none"></div>
          <div class="ds-h" data-k="bl" style="position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#ff3d81;border:3px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);cursor:grab;touch-action:none"></div>
        </div>
      </div>
      <div id="ds-hint" style="color:var(--mute);font-size:.8rem"></div>`)}
    ${card(`<div style="color:var(--mute);font-size:.85rem">${T("بعد: المستند","After: the scan")}</div><div id="ds-out" style="display:grid;place-items:center;min-height:120px"></div>`)}
  </div>
  <style>@keyframes ds-spin{to{transform:rotate(360deg)}}</style>
  ${note(T("الزوايا الأربعة بتتظبط تلقائيًا، وتقدر تسحب أي نقطة بمصبعك أو بالماوس لو مش مظبوطة، وبعدين تستخرج. محرك الصور (OpenCV) بينزل مرة واحدة أول ما تضغط «لاقي الورقة» — حوالي ٩ ميجا — وبعد كده بقية الصور فورية. الصورة مش بتترفع لأي مكان.","The four corners are found automatically, and you can drag any of them with your finger or mouse if they are off, then extract. The image engine (OpenCV) downloads once when you press find the page, about 9 MB, and after that the next photos are instant. The photo is never uploaded."))}
  </div>`;
  const msg=(t,kind)=>{g("ds-msg").innerHTML=t?`<p style="margin:0;font-size:.85rem;color:${kind==="ok"?"var(--ok, #1b7f3b)":"var(--err, #b00020)"}">${E(t)}</p>`:""};
  const prog=(t)=>{const p=g("ds-progress");if(!t){p.hidden=true;g("ds-progresstext").textContent="";return}p.hidden=false;g("ds-progresstext").textContent=t};
  const paint=()=>{
    const cv=g("ds-canvas");
    if(!corners||!cv.width)return;
    const W=cv.width,H=cv.height;
    const pts=KEYS.map(k=>{
      const c=corners[k];
      return `${Math.max(0,Math.min(100,(c.x/W)*100))}%,${Math.max(0,Math.min(100,(c.y/H)*100))}%`;
    });
    g("ds-poly").setAttribute("points",pts.join(" "));
    g("ds-svg").setAttribute("viewBox","0 0 100 100");
    g("ds-svg").setAttribute("preserveAspectRatio","none");
    el.querySelectorAll(".ds-h").forEach(hd=>{
      const c=corners[hd.dataset.k];
      hd.style.left=Math.max(0,Math.min(100,(c.x/W)*100))+"%";
      hd.style.top=Math.max(0,Math.min(100,(c.y/H)*100))+"%";
    });
  };
  const wireHandles=()=>{
    el.querySelectorAll(".ds-h").forEach(hd=>{
      const move=ev2=>{
        const cv=g("ds-canvas"),r=cv.getBoundingClientRect();
        const x=Math.max(0,Math.min(r.width,ev2.clientX-r.left));
        const y=Math.max(0,Math.min(r.height,ev2.clientY-r.top));
        corners[hd.dataset.k]={x:x*(cv.width/r.width),y:y*(cv.height/r.height)};
        paint();
      };
      hd.addEventListener("pointerdown",ev2=>{
        ev2.preventDefault();
        hd.setPointerCapture(ev2.pointerId);
        const up=()=>{hd.removeEventListener("pointermove",move);hd.removeEventListener("pointerup",up);hd.removeEventListener("pointercancel",up)};
        hd.addEventListener("pointermove",move);
        hd.addEventListener("pointerup",up);
        hd.addEventListener("pointercancel",up);
      });
    });
  };
  g("ds-file").onchange=e=>{
    const f=e.target.files&&e.target.files[0];
    if(!f)return;
    outCanvas=null;g("ds-out").innerHTML="";g("ds-go").disabled=true;corners=null;
    const url=URL.createObjectURL(f);
    const im=new Image();
    im.onload=()=>{
      const c=document.createElement("canvas");
      const max=1500,sc=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));
      c.width=Math.round(im.naturalWidth*sc);c.height=Math.round(im.naturalHeight*sc);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);
      work=c;
      const cv=g("ds-canvas");cv.width=c.width;cv.height=c.height;
      cv.getContext("2d").drawImage(c,0,0);
      g("ds-editor").style.display="block";
      requestAnimationFrame(()=>{try{paint()}catch(e){}});
      msg(T("اضغط «لاقي الورقة» وهتلاقي الزوايا ظهرت، وتقدر تسحبها.","Press find the page, the corners appear and you can drag them."));
      g("ds-hint").textContent="";
    };
    im.src=url;
  };
  const waitCv=()=>new Promise((res,rej)=>{
    let n=0;
    const t=setInterval(()=>{
      try{
        if(window.cv&&typeof window.cv==="function"&&!window.cv.Mat){
          const p=window.cv();
          if(p&&typeof p.then==="function")p.then(m=>{window.cv=m});
        }
        if(window.cv&&window.cv.Mat){clearInterval(t);return res()}
      }catch(e){}
      if(++n>1200){clearInterval(t);rej(new Error(T("محرك الصور اتأخر في التحميل. جرّب تحدّث الصفحة.","The image engine took too long. Try reloading the page.")))}
    },100);
  });
  const trimBlack=cv2=>{
    const ctx=cv2.getContext("2d"),{width:w,height:h}=cv2;
    const d=ctx.getImageData(0,0,w,h).data;
    const lum=(x,y)=>{const i=(y*w+x)*4;return (d[i]+d[i+1]+d[i+2])/3};
    let top=0,bottom=h-1,left=0,right=w-1;
    const rowEmpty=y=>{for(let x=0;x<w;x+=3)if(lum(x,y)>30)return false;return true};
    const colEmpty=x=>{for(let y=0;y<h;y+=3)if(lum(x,y)>30)return false;return true};
    while(top<bottom&&rowEmpty(top))top++;
    while(bottom>top&&rowEmpty(bottom))bottom--;
    while(left<right&&colEmpty(left))left++;
    while(right>left&&colEmpty(right))right--;
    const nw=right-left+1,nh=bottom-top+1;
    if(nw<20||nh<20||(nw===w&&nh===h))return cv2;
    const o2=document.createElement("canvas");o2.width=nw;o2.height=nh;
    o2.getContext("2d").drawImage(cv2,left,top,nw,nh,0,0,nw,nh);
    return o2;
  };
  const cleanCanvas=cv2=>{
    const ctx=cv2.getContext("2d"),d=ctx.getImageData(0,0,cv2.width,cv2.height),p=d.data;
    const hist=[[],[],[]];
    for(let i=0;i<p.length;i+=4){hist[0].push(p[i]);hist[1].push(p[i+1]);hist[2].push(p[i+2])}
    const pct=arr=>{arr.sort((a,b)=>a-b);return arr[Math.min(arr.length-1,Math.floor(arr.length*0.97))]||255};
    const hi=[pct(hist[0]),pct(hist[1]),pct(hist[2])];
    for(let i=0;i<p.length;i+=4){
      for(let k=0;k<3;k++){
        let v=p[i+k]*(255/Math.max(40,hi[k]));
        v=Math.max(0,Math.min(255,(v-6)*1.06));
        p[i+k]=v;
      }
    }
    ctx.putImageData(d,0,0);
  };
  g("ds-detect").onclick=async()=>{
    if(!work){msg(T("اختار صورة الأول.","Choose a photo first."));return}
    if(busy)return;busy=true;
    const btn=g("ds-detect");const label=btn.textContent;btn.disabled=true;
    try{
      if(!loadedEngine){
        prog(T("بنجهّز محرك الصور أول مرة (حوالي ٩ ميجا)…","Loading the image engine for the first time (about 9 MB)…"));
      }else prog(T("بندوّر على الورقة…","Looking for the page…"));
      await loadOnce("/vendor/jscanify/opencv.js");
      prog(T("بنجهّز محرك الصور…","Starting the image engine…"));
      await waitCv();
      await loadOnce("/vendor/jscanify/jscanify.js");
      loadedEngine=true;
      prog(T("بندوّر على حدود الورقة…","Looking for the page outline…"));
      const scanner=new window.jscanify();
      const mat=cv.imread(work);
      const contour=scanner.findPaperContour(mat);
      let found=null;
      if(contour){
        const c=scanner.getCornerPoints(contour,mat);
        if(c&&c.topLeftCorner&&c.topRightCorner&&c.bottomRightCorner&&c.bottomLeftCorner){
          found={tl:c.topLeftCorner,tr:c.topRightCorner,br:c.bottomRightCorner,bl:c.bottomLeftCorner};
        }
        contour.delete();
      }
      mat.delete();
      const w=work.width,h=work.height;
      if(found)corners=found;
      else corners={tl:{x:w*0.1,y:h*0.1},tr:{x:w*0.9,y:h*0.1},br:{x:w*0.9,y:h*0.9},bl:{x:w*0.1,y:h*0.9}};
      paint();wireHandles();
      g("ds-go").disabled=false;
      if(found){
        msg(T("لقيت الورقة. لو الزوايا مش مظبوطة اسحب النقط، وبعدين اضغط «استخرج المستند».","Found the page. If the corners are off, drag the points, then press extract."),"ok");
      }else{
        msg(T("مالقيتش حدود واضحة، فحطيت لك مستطيل تقدّر تسحبه على الورقة بنفسك.","I could not find a clear outline, so here is a rectangle you can drag onto the page yourself."));
      }
    }catch(e){
      msg(T("محرك الصور مش راضي يتحمّل: ","The image engine would not load: ")+(e.message||e));
    }
    prog(null);busy=false;btn.disabled=false;btn.textContent=label;
  };
  g("ds-go").onclick=async()=>{
    if(!work||!corners){msg(T("لاقي الورقة الأول.","Find the page first."));return}
    if(busy)return;busy=true;
    const btn=g("ds-go");btn.disabled=true;
    try{
      prog(T("بقص وأعدّل…","Cropping and straightening…"));
      await loadOnce("/vendor/jscanify/jscanify.js");
      const scanner=new window.jscanify();
      const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
      const w=Math.round(Math.max(dist(corners.tl,corners.tr),dist(corners.bl,corners.br)));
      const h=Math.round(Math.max(dist(corners.tl,corners.bl),dist(corners.tr,corners.br)));
      if(!w||!h||w<40||h<40){msg(T("الزوايا قريبة من بعضها. وسّعها.","The corners are too close together. Spread them out."));prog(null);busy=false;btn.disabled=false;return}
      const jc={topLeftCorner:corners.tl,topRightCorner:corners.tr,bottomLeftCorner:corners.bl,bottomRightCorner:corners.br};
      let out=scanner.extractPaper(work,w,h,jc);
      if(out)out=trimBlack(out);
      if(!out){msg(T("مقدرتش أعدّل الصورة. جرّب زوايا تانية.","I could not straighten that one. Try other corners."));prog(null);busy=false;btn.disabled=false;return}
      if(g("ds-clean").checked)cleanCanvas(out);
      outCanvas=out;
      out.style.maxWidth="100%";out.style.borderRadius="10px";out.style.background="#fff";
      g("ds-out").innerHTML="";g("ds-out").append(out);
      msg(T(`تم: ${w}×${h} بكسل.`,`Done: ${w}×${h} pixels.`),"ok");
    }catch(e){msg(e.message||String(e))}
    prog(null);busy=false;btn.disabled=false;
  };
  g("ds-dl").onclick=()=>{
    if(!outCanvas){msg(T("استخرج المستند الأول.","Extract the scan first."));return}
    outCanvas.toBlob(b=>{if(b)dl("scan.jpg",b)},"image/jpeg",0.92);
  };
  window.addEventListener("resize",()=>{try{paint()}catch(e){}});
};

/* ---------------- 2. HEIC to JPG ---------------- */
I["heic-to-jpg"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  let results=[],busy=false;
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    ${field(T("صور HEIC / HEIF","HEIC / HEIF photos"),`<input id="hc-file" type="file" accept=".heic,.heif,image/heic,image/heif" multiple>`)}
    <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:end">
      ${field(T("الصيغة الناتجة","Output format"),`<select id="hc-fmt"><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select>`)}
      <div id="hc-qwrap" style="display:grid;gap:6px;font-size:.9rem;color:var(--mute)">${T("الجودة","Quality")}<input id="hc-q" type="range" min="0.5" max="1" step="0.05" value="0.9" style="width:160px"></div>
      <button type="button" id="hc-go">${T("حوّل","Convert")}</button>
      <button type="button" id="hc-all">${T("نزّل الكل","Download all")}</button>
    </div>
    <div id="hc-msg" style="display:grid;gap:6px"></div>
  `)}
  <div id="hc-list" style="display:grid;gap:12px"></div>
  ${note(T("صور الآيفون بتيجي HEIC وكتير من الأجهزة والبرامج مابتفتحهاش. التحويل بيحصل جوه المتصفح، وصورك مش بتترفع لأي مكان.","iPhone photos come as HEIC and plenty of devices and apps will not open them. The conversion happens in your browser and your photos are never uploaded.")+" "+T("خد بالك: الملف الناتج بيحمل الصورة نفسها، لكن بيانات مثل تاريخ التصوير واسم الكاميرا وموقع GPS مش بتتنقل — لو محتاجها استخدم صورة JPG أصلية من الجهاز.","Note: the converted file carries the image itself, but data such as the capture date, the camera model and GPS location is not carried over. If you need those, use an original JPG from the device."))}
  </div>`;
  const msg=(t,ok)=>{g("hc-msg").innerHTML=t?`<p style="margin:0;font-size:.85rem;color:${ok?"var(--ok, #1b7f3b)":"var(--err, #b00020)"}">${E(t)}</p>`:""};
  const syncQ=()=>{
    const png=g("hc-fmt").value==="image/png";
    g("hc-qwrap").style.opacity=png?"0.45":"1";
    g("hc-q").disabled=png;
  };
  const render=()=>{
    g("hc-list").innerHTML=results.map((r,i)=>`<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--panel)">
      ${r.url?`<img src="${r.url}" alt="" style="width:72px;height:72px;object-fit:cover;border-radius:8px;background:#fff">`:`<div style="width:72px;height:72px;border-radius:8px;background:var(--soft, #f3f1ec);display:grid;place-items:center;color:var(--mute)">!</div>`}
      <div style="display:grid;gap:2px;min-width:170px">
        <b style="font-size:.9rem">${E(r.name)}</b>
        <span style="color:${r.error?"var(--err, #b00020)":"var(--mute)"};font-size:.8rem">${r.error?E(T("فشل: ","Failed: ")+r.error):kb(r.inSize)+" → "+kb(r.outSize)+(r.w?" · "+r.w+"×"+r.h:"")}</span>
      </div>
      <span style="margin-inline-start:auto;font-size:.8rem;color:${r.error?"var(--err, #b00020)":"var(--ok, #1b7f3b)"}">${r.error?"✕ "+T("فشل","failed"):"✓ "+T("تم","done")}</span>
      ${r.blob?`<button type="button" data-dl="${i}">${T("نزّل","Download")}</button>`:""}
    </div>`).join("");
    g("hc-list").querySelectorAll("[data-dl]").forEach(b=>b.onclick=()=>{
      const r=results[+b.dataset.dl];if(r&&r.blob)dl(r.outName,r.blob);
    });
  };
  g("hc-fmt").onchange=syncQ;
  g("hc-go").onclick=async()=>{
    if(busy)return;
    const files=[...(g("hc-file").files||[])];
    if(!files.length){msg(T("اختار صورة أو أكتر.","Choose one or more photos."));return}
    busy=true;g("hc-go").disabled=true;
    msg(T("بحوّل…","Converting…"));
    const fmt=g("hc-fmt").value,q=parseFloat(g("hc-q").value)||0.9;
    const prev=results;
    results=[];
    try{
      await loadOnce("/vendor/heic2any/heic2any.min.js");
      if(typeof window.heic2any!=="function")throw new Error(T("مكتبة التحويل مش موجودة","The converter is not available"));
      for(const f of files){
        try{
          const out=await window.heic2any({blob:f,toType:fmt,quality:q,multiple:false});
          const blob=Array.isArray(out)?out[0]:out;
          const url=URL.createObjectURL(blob);
          const dim=await new Promise(res=>{const im=new Image();im.onload=()=>res([im.naturalWidth,im.naturalHeight]);im.onerror=()=>res([0,0]);im.src=url});
          results.push({name:f.name,blob,url,inSize:f.size,outSize:blob.size,w:dim[0],h:dim[1],
            outName:f.name.replace(/\.(heic|heif)$/i,"")+(fmt==="image/png"?".png":".jpg")});
        }catch(err){
          results.push({name:f.name,inSize:f.size,error:(err&&err.message)||T("الملف مش HEIC صالح","not a valid HEIC file")});
        }
        render();
      }
      const okN=results.filter(r=>!r.error).length,failN=results.length-okN;
      msg(failN?T(`تم ${okN} وفشل ${failN}.`,`${okN} converted, ${failN} failed.`):T(`تم تحويل ${okN} صورة.`,`Converted ${okN} photo${okN>1?"s":""}.`),failN===0);
    }catch(e){
      results=prev;
      msg(T("مش قادر أحمّل مكتبة التحويل: ","Could not load the converter: ")+(e.message||e));
    }
    render();
    busy=false;g("hc-go").disabled=false;
  };
  g("hc-all").onclick=()=>{results.forEach(r=>{if(r.blob)dl(r.outName,r.blob)})};
  syncQ();
};

/* ---------------- 3. Excel to JSON ---------------- */
I["excel-to-json"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  let wb=null;
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    ${field(T("ملف Excel أو CSV","Excel or CSV file"),`<input id="xj-file" type="file" accept=".xlsx,.xls,.xlsm,.csv,.tsv,.ods">`)}
    <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">
      ${field(T("الورقة","Sheet"),`<select id="xj-sheet"><option value="">—</option></select>`)}
      ${field(T("الناتج","Output"),`<select id="xj-fmt"><option value="json">JSON (${T("مصفوفة كائنات","array of objects")})</option><option value="ndjson">NDJSON</option><option value="csv">CSV</option><option value="keys">${T("أسماء الأعمدة بس","Column names only")}</option></select>`)}
      ${field(T("قيمة الخلية","Cell value"),`<select id="xj-val"><option value="shown">${T("المعروضة زي ما الشيت منسّقها","As displayed, formatted")}</option><option value="raw">${T("المخزنة زي ما هي في الملف","As stored, raw")}</option></select>`)}
      ${field(T("المعادلات","Formulas"),`<select id="xj-formula"><option value="value">${T("النتيجة","The result")}</option><option value="formula">${T("الصيغة نفسها","The formula text")}</option></select>`)}
      ${field(T("الخلايا الفاضية","Empty cells"),`<select id="xj-empty"><option value="null">null</option><option value="omit">${T("احذف المفتاح","Omit the key")}</option><option value="blank">""</option></select>`)}
    </div>
    <label style="display:flex;gap:6px;align-items:center;font-size:.85rem;color:var(--mute)"><input type="checkbox" id="xj-head" checked style="width:auto">${T("أول صف عناوين","First row is headers")}</label>
    <div id="xj-msg" style="display:grid;gap:6px"></div>
  `)}
  ${card(`
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" id="xj-copy">${T("انسخ الناتج","Copy the result")}</button><button type="button" id="xj-dl">${T("نزّل الملف","Download the file")}</button></div>
    <textarea id="xj-out" rows="14" dir="ltr" readonly style="text-align:left" placeholder="${T("الناتج هنا…","The result appears here…")}"></textarea>
  `)}
  ${card(`
    <div style="color:var(--mute);font-size:.85rem">${T("عايز العكس؟ الصق JSON وطلّع ملف Excel","Need the other way? Paste JSON and get a spreadsheet")}</div>
    <textarea id="xj-in" rows="6" dir="ltr" style="text-align:left" placeholder='[{"name":"Ahmed","total":120}]'></textarea>
    <button type="button" id="xj-make" style="justify-self:start">${T("اعمل ملف Excel","Build the spreadsheet")}</button>
    <div id="xj-msg2" style="display:grid;gap:6px"></div>
  `)}
  ${note(T("القيم المعروضة هي اللي بتشوفها في الشيت (تاريخ 2026-01-05، نسبة 25%)، والمخزنة هي اللي Excel حافظها جوه الملف (رقم مثل 46027، أو 0.25). الخلية الفاضية بتطلع null، والصفر بيفضل 0، وfalse بيفضل false. العناوين المكررة بتتسمى مرة بـ_2 و_3، والفاضي بياخد column1. المعادلات: SheetJS بيقرا النتيجة المحفوظة جوه الملف، ومابيعيدش الحساب — لو الملف متخزّن من غير حساب آخر، اختار «الصيغة نفسها» وهتطلع لك نص الصيغة. كله على جهازك.","Displayed values are what you see in the sheet (a date as 2026-01-05, a ratio as 25%); stored values are what Excel keeps inside the file (a serial number like 46027, or 0.25). An empty cell comes out as null, zero stays 0 and false stays false. Repeated headers become name_2 and name_3, and a blank header becomes column1. On formulas: the reader takes the result Excel saved in the file and does not recalculate, so if the file was saved without the last calculation, choose the formula text and you get the formula itself. Everything runs on your device."))}
  </div>`;
  const msg=(id,t,ok)=>{g(id).innerHTML=t?`<p style="margin:0;font-size:.85rem;color:${ok?"var(--ok, #1b7f3b)":"var(--err, #b00020)"}">${E(t)}</p>`:""};
  const isoDate=v=>{
    if(!(v instanceof Date))return v;
    const p=n=>String(n).padStart(2,"0");
    const base=`${v.getUTCFullYear()}-${p(v.getUTCMonth()+1)}-${p(v.getUTCDate())}`;
    return (v.getUTCHours()||v.getUTCMinutes()||v.getUTCSeconds())?`${base}T${p(v.getUTCHours())}:${p(v.getUTCMinutes())}:${p(v.getUTCSeconds())}`:base;
  };
  const makeKeys=(hdr,n)=>{
    const seen=new Map();
    return Array.from({length:n},(_,i)=>{
      let base=(hdr&&hdr[i]!=null)?String(hdr[i]).trim().replace(/\s+/g," "):"";
      if(!base)base="column"+(i+1);
      const c=seen.get(base)||0;seen.set(base,c+1);
      return c?base+"_"+(c+1):base;
    });
  };
  const valOf=(cell,useFormula,shown)=>{
    if(!cell)return {empty:true};
    if(useFormula&&cell.f)return {v:"="+cell.f};
    if(cell.t==="z")return {empty:true};
    if(shown){
      try{const txt=XLSX.utils.format_cell(cell);return {v:txt===undefined?null:txt}}catch(e){return {v:cell.v===undefined?null:cell.v}}
    }
    let v=cell.v;
    if(v instanceof Date)v=isoDate(v);
    if(v===undefined)v=null;
    return {v};
  };
  const build=()=>{
    if(!wb)return;
    const name=g("xj-sheet").value;
    const ws=wb.Sheets[name];if(!ws){g("xj-out").value="";return}
    const shown=g("xj-val").value!=="raw";
    const useFormula=g("xj-formula").value==="formula";
    const empty=g("xj-empty").value;
    const head=g("xj-head").checked;
    const fmt=g("xj-fmt").value;
    const range=XLSX.utils.decode_range(ws["!ref"]||"A1");
    if(fmt==="csv"){
      g("xj-out").value=XLSX.utils.sheet_to_csv(ws,{blankrows:false,raw:!shown});
      msg("xj-msg",T("تم: CSV زي ما الشيت منسّقها.","Done: CSV as the sheet has it."),true);
      return;
    }
    const sheetRows=[];
    for(let r=range.s.r;r<=range.e.r;r++){
      const row=[];
      for(let c=range.s.c;c<=range.e.c;c++)row.push(ws[XLSX.utils.encode_cell({r,c})]||null);
      sheetRows.push(row);
    }
    const nonEmpty=sheetRows.filter(row=>row.some(cell=>cell&&cell.t!=="z"&&!(cell.v===undefined&&!cell.f)));
    if(!nonEmpty.length){g("xj-out").value="";msg("xj-msg",T("الورقة فاضية.","That sheet is empty."));return}
    const ncols=range.e.c-range.s.c+1;
    const headerCells=head?nonEmpty[0]:null;
    const keys=makeKeys(headerCells?headerCells.map(c=>c?(c.w!==undefined?c.w:c.v):null):null,ncols);
    if(fmt==="keys"){g("xj-out").value=keys.join("\n");msg("xj-msg",T(keys.length+" عمود.",keys.length+" columns."),true);return}
    const body=head?nonEmpty.slice(1):nonEmpty;
    let nulls=0,formulas=0;
    const objs=body.map(row=>{
      const o={};
      keys.forEach((k,ci)=>{
        const cell=row[ci];
        const got=valOf(cell,useFormula,shown);
        if(got.empty){
          nulls++;
          if(empty==="omit")return;
          o[k]=empty==="blank"?"":null;
          return;
        }
        if(useFormula&&cell&&cell.f)formulas++;
        o[k]=got.v;
      });
      return o;
    });
    g("xj-out").value=fmt==="ndjson"?objs.map(o=>JSON.stringify(o)).join("\n"):JSON.stringify(objs,null,2);
    const extra=[];
    if(nulls)extra.push(T(nulls+" خلية فاضية",nulls+" empty cells"));
    if(useFormula&&formulas)extra.push(T(formulas+" معادلة",formulas+" formulas"));
    msg("xj-msg",T("تم: "+objs.length+" صف × "+keys.length+" عمود","Done: "+objs.length+" rows × "+keys.length+" columns")+(extra.length?" · "+extra.join(" · "):"")+".",true);
  };
  g("xj-file").onchange=async e=>{
    const f=e.target.files&&e.target.files[0];if(!f)return;
    try{
      await loadOnce("/vendor/sheetjs/xlsx.full.min.js");
      const buf=await f.arrayBuffer();
      wb=XLSX.read(buf,{type:"array",cellDates:true,cellFormula:true,sheetStubs:true,cellNF:true});
      g("xj-sheet").innerHTML=wb.SheetNames.map(n=>`<option value="${E(n)}">${E(n)}</option>`).join("");
      build();
    }catch(err){msg("xj-msg",T("مش قادر أقرا الملف ده: ","Could not read that file: ")+(err.message||err))}
  };
  ["xj-sheet","xj-fmt","xj-val","xj-formula","xj-empty","xj-head"].forEach(id=>{g(id).onchange=build;g(id).addEventListener("change",build)});
  g("xj-copy").onclick=async()=>{const v=g("xj-out").value;if(!v)return;try{await navigator.clipboard.writeText(v);g("xj-copy").textContent=T("اتنسخ ✓","Copied ✓")}catch(e){g("xj-out").select()}};
  g("xj-dl").onclick=()=>{
    const v=g("xj-out").value;if(!v)return;
    const fmt=g("xj-fmt").value;
    const ext=fmt==="csv"?"csv":(fmt==="keys"?"txt":"json");
    dl("data."+ext,new Blob([v],{type:fmt==="csv"?"text/csv":"application/json"}));
  };
  g("xj-make").onclick=async()=>{
    try{
      await loadOnce("/vendor/sheetjs/xlsx.full.min.js");
      const txt=g("xj-in").value.trim();
      if(!txt){msg("xj-msg2",T("الصق JSON الأول.","Paste some JSON first."));return}
      const data=JSON.parse(txt);
      const arr=Array.isArray(data)?data:[data];
      const ws=XLSX.utils.json_to_sheet(arr);
      const wb2=XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb2,ws,"Sheet1");
      const out=XLSX.write(wb2,{bookType:"xlsx",type:"array"});
      dl("data.xlsx",new Blob([out],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
      msg("xj-msg2",T(`تم: ${arr.length} صف.`,`Done: ${arr.length} rows.`),true);
    }catch(e){msg("xj-msg2",T("الـ JSON مش سليم: ","That JSON is not valid: ")+(e.message||e))}
  };
};
})();
