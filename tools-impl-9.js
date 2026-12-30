/* piclabs tools - batch 9: images, social and design tools */
(()=>{
const{E,img,cv,draw,ui,text,form,N,mk,vals,fmt,m2}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/octet-stream"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${b.size<1024?b.size+" B":Math.round(b.size/1024)+" KB"})`;out.append(a);return a};
const blob=c=>new Promise(r=>c.toBlob(r,"image/png"));
const loadJS=async(url,key)=>{if(window[key])return window[key];await new Promise((ok,no)=>{const s=document.createElement("script");s.src=url;s.onload=ok;s.onerror=()=>no(Error("Could not load the image engine. Check your connection."));document.head.append(s)});return window[key]};
const picker=(el,label="Choose an image")=>{stage(el,`<label>${label}<input type="file" id="f" accept="image/*"></label><div class="grid" id="opts"></div><button id="go">Apply</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);return $("#opts",el)};
/* single-image pixel pipeline: runs on file pick, re-runs when options change */
const fx=(el,fields,fn,name)=>{const box=picker(el);if(fields&&fields.length)mk(box,fields);
 const run=async()=>{const f=$("#f",el).files[0];if(!f)return;const v=fields?vals(box,fields):{};
  try{const bm=await createImageBitmap(f);const[c,x]=draw(bm,bm.width,bm.height,"image/png");const d=x.getImageData(0,0,c.width,c.height);const extra=fn(d.data,c.width,c.height,v,x,c)||{};x.putImageData(d,0,0);
   $("#out",el).innerHTML="";link($("#out",el),{name:f.name.replace(/\.[^.]+$/,"")+"-"+(name||"out")+".png",bytes:await blob(c)});
   rows($("#res",el),[["Size",c.width+"×"+c.height],["Effect",extra.label||name||"applied"]])}catch(e){$("#out",el).textContent=PLE(e)}};
 $("#f",el).onchange=run;if(fields&&fields.length){box.oninput=box.onchange=run}$("#go",el).onclick=run};
const luma=(r,g,b)=>.299*r+.587*g+.114*b;
I["image-effects"]=el=>fx(el,[{k:"e",l:"Effect",v:"duotone",o:["duotone","halftone","sketch","emboss","edges","posterize","threshold","pixelate","vignette","sepia","grayscale","invert","solarize","warm","cool","vintage","sharpen","blur","noise","chromatic","mosaic"]}],(a,w,h,v)=>{
 const e=v.e;
 if(e=="duotone"){for(let i=0;i<a.length;i+=4){const l=luma(a[i],a[i+1],a[i+2])/255;a[i]=Math.round(30+l*225);a[i+1]=Math.round(20+l*180);a[i+2]=Math.round(80+l*120)}}
 else if(e=="posterize"){for(let i=0;i<a.length;i+=4){a[i]=Math.round(a[i]/64)*64;a[i+1]=Math.round(a[i+1]/64)*64;a[i+2]=Math.round(a[i+2]/64)*64}}
 else if(e=="threshold"){for(let i=0;i<a.length;i+=4){const l=luma(a[i],a[i+1],a[i+2])>128?255:0;a[i]=a[i+1]=a[i+2]=l}}
 else if(e=="sepia"){for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];a[i]=Math.min(255,.393*r+.769*g+.189*b);a[i+1]=Math.min(255,.349*r+.686*g+.168*b);a[i+2]=Math.min(255,.272*r+.534*g+.131*b)}}
 else if(e=="grayscale"){for(let i=0;i<a.length;i+=4){const l=luma(a[i],a[i+1],a[i+2]);a[i]=a[i+1]=a[i+2]=l}}
 else if(e=="invert"){for(let i=0;i<a.length;i+=4){a[i]=255-a[i];a[i+1]=255-a[i+1];a[i+2]=255-a[i+2]}}
 else if(e=="solarize"){for(let i=0;i<a.length;i+=4){if(a[i]>128)a[i]=255-a[i];if(a[i+1]>128)a[i+1]=255-a[i+1];if(a[i+2]>128)a[i+2]=255-a[i+2]}}
 else if(e=="warm"){for(let i=0;i<a.length;i+=4){a[i]=Math.min(255,a[i]*1.12);a[i+2]=a[i+2]*.9}}
 else if(e=="cool"){for(let i=0;i<a.length;i+=4){a[i]=a[i]*.9;a[i+2]=Math.min(255,a[i+2]*1.15)}}
 else if(e=="vintage"){for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];a[i]=Math.min(255,.393*r+.769*g+.189*b);a[i+1]=Math.min(255,.349*r+.686*g+.168*b);a[i+2]=Math.min(255,.272*r+.534*g+.131*b);a[i]=Math.min(255,a[i]*1.05+10)}}
 else if(e=="sharpen"){const c=Uint8ClampedArray.from(a);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;for(let k=0;k<3;k++)a[i+k]=Math.min(255,5*c[i+k]-c[i-4+k]-c[i+4+k]-c[i-w*4+k]-c[i+w*4+k])}}
 else if(e=="emboss"){const c=Uint8ClampedArray.from(a);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;for(let k=0;k<3;k++)a[i+k]=Math.min(255,128+c[i+k]-c[i-w*4-4+k])}}
 else if(e=="edges"){const c=Uint8ClampedArray.from(a);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;const gx=-c[i-4]-2*c[i-w*4-4]-c[i+w*4-4]+c[i+4]+2*c[i+w*4+4]+c[i+w*4+4];const gy=-c[i-w*4-4]-2*c[i-w*4]-c[i-w*4+4]+c[i+w*4-4]+2*c[i+w*4]+c[i+w*4+4];const m=Math.min(255,Math.hypot(gx,gy));a[i]=a[i+1]=a[i+2]=m}}
 else if(e=="sketch"){for(let i=0;i<a.length;i+=4){const l=luma(a[i],a[i+1],a[i+2]);const v2=255-Math.min(255,Math.max(0,(255-l)*1.6));a[i]=a[i+1]=a[i+2]=v2}}
 else if(e=="halftone"||e=="mosaic"||e=="pixelate"){const s=e=="pixelate"?8:e=="mosaic"?12:6;const c=x=>x;const tmp=new Uint8ClampedArray(a);
  for(let y=0;y<h;y+=s)for(let xx=0;xx<w;xx+=s){let r=0,g=0,b=0,n=0;for(let dy=0;dy<s&&y+dy<h;dy++)for(let dx=0;dx<s&&xx+dx<w;dx++){const i=((y+dy)*w+xx+dx)*4;r+=tmp[i];g+=tmp[i+1];b+=tmp[i+2];n++}
   r/=n;g/=n;b/=n;for(let dy=0;dy<s&&y+dy<h;dy++)for(let dx=0;dx<s&&xx+dx<w;dx++){const i=((y+dy)*w+xx+dx)*4;a[i]=r;a[i+1]=g;a[i+2]=b}}}
 else if(e=="vignette"){for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;const d=Math.hypot(xx/w-.5,y/h-.5)*1.7;const f=Math.max(.25,1-d*.9);a[i]*=f;a[i+1]*=f;a[i+2]*=f}}
 else if(e=="noise"){for(let i=0;i<a.length;i+=4){const n=(Math.random()-.5)*40;a[i]=Math.max(0,Math.min(255,a[i]+n));a[i+1]=Math.max(0,Math.min(255,a[i+1]+n));a[i+2]=Math.max(0,Math.min(255,a[i+2]+n))}}
 else if(e=="chromatic"){const c=Uint8ClampedArray.from(a);for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;const s=Math.max(0,xx-3)*4;a[i]=c[i];a[i+1]=c[i+1];a[i+2]=c[(y*w+Math.min(w-1,xx+3))*4+2]}}
 else if(e=="blur"){const c=Uint8ClampedArray.from(a);for(let y=1;y<h-1;y++)for(let xx=1;xx<w-1;xx++){const i=(y*w+xx)*4;for(let k=0;k<3;k++){let s=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)s+=c[((y+dy)*w+xx+dx)*4+k];a[i+k]=s/9}}}
 return{label:e}},"effect");
I["image-filters"]=el=>fx(el,[{k:"f",l:"Look",v:"noir",o:["noir","warm","matte","fade","punch","cold","vivid"]}],(a,w,h,v)=>{
 const f=v.f;
 for(let i=0;i<a.length;i+=4){let r=a[i],g=a[i+1],b=a[i+2];
  if(f=="noir"){const l=luma(r,g,b);r=l*1.05;g=l*1.05;b=l*1.1}
  else if(f=="warm"){r=r*1.1+8;g=g*1.02;b=b*.9}
  else if(f=="matte"){r=r*.85+30;g=g*.85+28;b=b*.85+26}
  else if(f=="fade"){r=r*.75+45;g=g*.75+45;b=b*.75+50}
  else if(f=="punch"){r=(r-128)*1.25+128;g=(g-128)*1.25+128;b=(b-128)*1.25+128}
  else if(f=="cold"){r=r*.9;g=g*1.02;b=b*1.12+6}
  else {r=(r-128)*1.15+128+4;g=(g-128)*1.1+128;b=(b-128)*1.2+128}
  a[i]=Math.max(0,Math.min(255,r));a[i+1]=Math.max(0,Math.min(255,g));a[i+2]=Math.max(0,Math.min(255,b))}
 return{label:f}},"look");
I["solarize-image"]=el=>fx(el,[N("t","Threshold",128)],(a,w,h,v)=>{const t=v.t;for(let i=0;i<a.length;i+=4){if(a[i]>t)a[i]=255-a[i];if(a[i+1]>t)a[i+1]=255-a[i+1];if(a[i+2]>t)a[i+2]=255-a[i+2]}return{label:"solarized"}},"solarize");
I["photo-to-sketch"]=el=>fx(el,[N("s","Strength",60)],(a,w,h,v)=>{const k=1+v.s/100;const g=new Uint8ClampedArray(a.length);
 for(let i=0;i<a.length;i+=4){const l=luma(a[i],a[i+1],a[i+2]);g[i]=g[i+1]=g[i+2]=l}
 for(let i=0;i<a.length;i+=4){const l=Math.min(255,255-(255-g[i])*k);a[i]=a[i+1]=a[i+2]=l}return{label:"pencil sketch"}},"sketch");
I["halftone-generator"]=el=>fx(el,[N("d","Dot size",6),N("a","Angle",15)],(a,w,h,v)=>{const s=Math.max(2,v.d|0);const tmp=new Uint8ClampedArray(a);
 for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s){let sum=0,n=0;for(let dy=0;dy<s&&y+dy<h;dy++)for(let dx=0;dx<s&&x+dx<w;dx++){const i=((y+dy)*w+x+dx)*4;sum+=luma(tmp[i],tmp[i+1],tmp[i+2]);n++}
  const dark=1-(sum/n)/255;const r=s/2*Math.sqrt(dark);
  for(let dy=0;dy<s&&y+dy<h;dy++)for(let dx=0;dx<s&&x+dx<w;dx++){const i=((y+dy)*w+x+dx)*4;const d=Math.hypot(dx-s/2+0.5,dy-s/2+0.5);const vv=d<=r?0:255;a[i]=a[i+1]=a[i+2]=vv}}
 return{label:"halftone dots"}},"halftone");
I["signature-extractor"]=el=>fx(el,[N("t","Paper threshold",200)],(a,w,h,v)=>{const t=v.t;
 for(let i=0;i<a.length;i+=4){const l=luma(a[i],a[i+1],a[i+2]);if(l>t)a[i+3]=0;else{const ink=Math.max(0,Math.min(255,(t-l)*3));a[i]=a[i+1]=a[i+2]=0;a[i+3]=ink}}
 return{label:"transparent signature"}},"signature");
I["image-color-blindness"]=el=>{stage(el,`<label>Choose an image<input type="file" id="f" accept="image/*"></label><div id="grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px;margin-top:12px"></div><div class="outs" id="out"></div>`);
 const M={Protanopia:[[0.567,0.433,0],[0.558,0.442,0],[0,0.242,0.758]],Deuteranopia:[[0.625,0.375,0],[0.7,0.3,0],[0,0.3,0.7]],Tritanopia:[[0.95,0.05,0],[0,0.433,0.567],[0,0.475,0.525]],Achromatopsia:[[0.299,0.587,0.114],[0.299,0.587,0.114],[0.299,0.587,0.114]]};
 $("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(!f)return;const bm=await createImageBitmap(f);const W=Math.min(520,bm.width),H=Math.round(bm.height*W/bm.width);
  $("#grid",el).innerHTML="";$("#out",el).innerHTML="";
  for(const[name,m]of Object.entries(M)){const[c,x]=draw(bm,W,H,"image/png");const d=x.getImageData(0,0,c.width,c.height);const a=d.data;
   for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];a[i]=Math.min(255,m[0][0]*r+m[0][1]*g+m[0][2]*b);a[i+1]=Math.min(255,m[1][0]*r+m[1][1]*g+m[1][2]*b);a[i+2]=Math.min(255,m[2][0]*r+m[2][1]*g+m[2][2]*b)}
   x.putImageData(d,0,0);const box=document.createElement("div");box.innerHTML=`<div style="font:600 13px system-ui;margin-bottom:4px">${name}</div>`;box.append(c);$("#grid",el).append(box);
   const b2=await blob(c);const wrap=document.createElement("div");$("#out",el).append(wrap);link(wrap,{name:"vision-"+name.toLowerCase()+".png",bytes:b2})}}}
I["color-blindness-simulator"]=el=>{stage(el,`<label>Choose an image<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Type<select id="t"><option>Protanopia</option><option>Deuteranopia</option><option>Tritanopia</option><option>Achromatopsia</option></select></label></div><button id="go">Simulate</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 const M={Protanopia:[[0.567,0.433,0],[0.558,0.442,0],[0,0.242,0.758]],Deuteranopia:[[0.625,0.375,0],[0.7,0.3,0],[0,0.3,0.7]],Tritanopia:[[0.95,0.05,0],[0,0.433,0.567],[0,0.475,0.525]],Achromatopsia:[[0.299,0.587,0.114],[0.299,0.587,0.114],[0.299,0.587,0.114]]};
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose an image first.");const m=M[$("#t",el).value];
  const bm=await createImageBitmap(f);const[c,x]=draw(bm,bm.width,bm.height,"image/png");const d=x.getImageData(0,0,c.width,c.height);const a=d.data;
  for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];a[i]=m[0][0]*r+m[0][1]*g+m[0][2]*b;a[i+1]=m[1][0]*r+m[1][1]*g+m[1][2]*b;a[i+2]=m[2][0]*r+m[2][1]*g+m[2][2]*b}
  x.putImageData(d,0,0);$("#out",el).innerHTML="";link($("#out",el),{name:"simulated-"+$("#t",el).value.toLowerCase()+".png",bytes:await blob(c)});rows($("#res",el),[["Type",$("#t",el).value]])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["placeholder-image"]=el=>{stage(el,`<div class="grid"><label>Width<input id="w" type="number" value="1200"></label><label>Height<input id="h" type="number" value="630"></label><label>Text<input id="t" value="1200 × 630"></label><label>Background<input id="b" type="color" value="#eef2ff"></label><label>Text colour<input id="c" type="color" value="#334155"></label></div><button id="go">Make image</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const w=Math.max(1,Math.min(6000,+$("#w",el).value||1200)),h=Math.max(1,Math.min(6000,+$("#h",el).value||630));
  const c=cv(w,h),x=c.getContext("2d");x.fillStyle=$("#b",el).value;x.fillRect(0,0,w,h);
  x.fillStyle=$("#c",el).value;x.font=`600 ${Math.round(Math.min(w,h)/7)}px system-ui,sans-serif`;x.textAlign="center";x.textBaseline="middle";
  const t=$("#t",el).value||w+" × "+h;x.fillText(t,w/2,h/2);
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";c.style.borderRadius="8px";$("#pv",el).append(c);
  $("#out",el).innerHTML="";link($("#out",el),{name:"placeholder-"+w+"x"+h+".png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["background-generator"]=el=>{stage(el,`<div class="grid"><label>Width<input id="w" type="number" value="1600"></label><label>Height<input id="h" type="number" value="900"></label><label>Style<select id="s"><option>Linear gradient</option><option>Radial glow</option><option>Mesh blobs</option><option>Noise</option><option>Grid</option></select></label><label>Colour 1<input id="c1" type="color" value="#4f46e5"></label><label>Colour 2<input id="c2" type="color" value="#ec4899"></label></div><button id="go">Generate</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const w=Math.max(16,Math.min(4000,+$("#w",el).value||1600)),h=Math.max(16,Math.min(4000,+$("#h",el).value||900)),s=$("#s",el).value,c1=$("#c1",el).value,c2=$("#c2",el).value;
  const c=cv(w,h),x=c.getContext("2d");
  if(s=="Linear gradient"){const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h)}
  else if(s=="Radial glow"){x.fillStyle=c1;x.fillRect(0,0,w,h);const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)*.7);g.addColorStop(0,c2);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,w,h)}
  else if(s=="Mesh blobs"){x.fillStyle=c1;x.fillRect(0,0,w,h);x.filter="blur("+Math.round(Math.min(w,h)/8)+"px)";for(let i=0;i<6;i++){x.beginPath();x.fillStyle=i%2?c2:c1;x.globalAlpha=.65;x.arc(Math.random()*w,Math.random()*h,Math.random()*Math.min(w,h)/2.2,0,7);x.fill()}x.globalAlpha=1}
  else if(s=="Noise"){const d=x.createImageData(w,h);for(let i=0;i<d.data.length;i+=4){const n=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=n;d.data[i+3]=255}x.putImageData(d,0,0)}
  else{x.fillStyle=c1;x.fillRect(0,0,w,h);x.strokeStyle=c2;x.lineWidth=1;for(let i=0;i<w;i+=40){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=0;i<h;i+=40){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"background-"+w+"x"+h+".png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["mesh-gradient-generator"]=el=>{stage(el,`<div class="grid"><label>Width<input id="w" type="number" value="1600"></label><label>Height<input id="h" type="number" value="1000"></label><label>Blur<input id="b" type="number" value="140"></label></div><button id="go">New mesh</button><div class="outs" id="out"></div><div id="pv" style="margin-top:12px"></div>`);
 $("#go",el).onclick=async()=>{try{const w=+$("#w",el).value||1600,h=+$("#h",el).value||1000,bl=+$("#b",el).value||140;
  const c=cv(w,h),x=c.getContext("2d");x.fillStyle="#0f172a";x.fillRect(0,0,w,h);x.filter=`blur(${bl}px)`;
  const pal=["#4f46e5","#ec4899","#22d3ee","#f59e0b","#10b981","#8b5cf6"];
  for(let i=0;i<7;i++){x.beginPath();x.fillStyle=pal[i%pal.length];x.globalAlpha=.85;x.arc(Math.random()*w,Math.random()*h,Math.min(w,h)*(.2+Math.random()*.3),0,7);x.fill()}
  x.globalAlpha=1;x.filter="none";$("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"mesh-gradient.png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["noise-texture-generator"]=el=>{stage(el,`<div class="grid"><label>Width<input id="w" type="number" value="1200"></label><label>Height<input id="h" type="number" value="1200"></label><label>Style<select id="s"><option>Fine grain</option><option>Coarse</option><option>Coloured</option></select></label></div><button id="go">Generate</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const w=+$("#w",el).value||1200,h=+$("#h",el).value||1200,st=$("#s",el).value;
  const c=cv(w,h),x=c.getContext("2d"),d=x.createImageData(w,h);const step=st=="Coarse"?3:1;
  for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;const base=Math.random()*255;const n=Math.floor(base/step)*step;
   if(st=="Coloured"){d.data[i]=Math.random()*255;d.data[i+1]=Math.random()*255;d.data[i+2]=Math.random()*255}else{d.data[i]=d.data[i+1]=d.data[i+2]=n}d.data[i+3]=255}
  x.putImageData(d,0,0);$("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"noise-texture.png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["pattern-generator"]=el=>{stage(el,`<div class="grid"><label>Pattern<select id="s"><option>Dots</option><option>Grid</option><option>Stripes</option><option>Waves</option><option>Checks</option><option>Triangles</option></select></label><label>Size<input id="z" type="number" value="600"></label><label>Spacing<input id="g" type="number" value="28"></label><label>Colour<input id="c1" type="color" value="#111827"></label><label>Background<input id="c2" type="color" value="#f8fafc"></label></div><button id="go">Generate</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const s=$("#s",el).value,z=+$("#z",el).value||600,g=Math.max(4,+$("#g",el).value||28),c1=$("#c1",el).value,c2=$("#c2",el).value;
  const c=cv(z,z),x=c.getContext("2d");x.fillStyle=c2;x.fillRect(0,0,z,z);x.fillStyle=c1;x.strokeStyle=c1;
  if(s=="Dots"){for(let y=g/2;y<z;y+=g)for(let xx=g/2;xx<z;xx+=g){x.beginPath();x.arc(xx,y,g/4,0,7);x.fill()}}
  else if(s=="Grid"){x.lineWidth=1.5;for(let i=0;i<=z;i+=g){x.beginPath();x.moveTo(i,0);x.lineTo(i,z);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(z,i);x.stroke()}}
  else if(s=="Stripes"){x.save();x.translate(z/2,z/2);x.rotate(Math.PI/4);for(let i=-z*2;i<z*2;i+=g*1.6)x.fillRect(i,-z*2,g,z*4);x.restore()}
  else if(s=="Waves"){x.lineWidth=2;for(let y=0;y<z;y+=g){x.beginPath();for(let xx=0;xx<=z;xx+=4)x.lineTo(xx,y+Math.sin(xx/g*Math.PI*2)*g/3);x.stroke()}}
  else if(s=="Checks"){for(let y=0;y<z;y+=g)for(let xx=0;xx<z;xx+=g)if(((xx/g|0)+(y/g|0))%2==0)x.fillRect(xx,y,g,g)}
  else{for(let y=0;y<z;y+=g)for(let xx=0;xx<z;xx+=g){x.beginPath();x.moveTo(xx+g/2,y);x.lineTo(xx+g,y+g);x.lineTo(xx,y+g);x.closePath();x.fill()}}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"pattern-"+s.toLowerCase()+".png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["css-pattern-generator"]=el=>{stage(el,`<div class="grid"><label>Pattern<select id="s"><option>Dots</option><option>Grid</option><option>Stripes</option><option>Checks</option></select></label><label>Size (px)<input id="z" type="number" value="24"></label><label>Colour<input id="c1" type="color" value="#111827"></label><label>Background<input id="c2" type="color" value="#ffffff"></label></div><div id="pv" style="height:180px;border:1px solid var(--line);border-radius:10px;margin-top:12px"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`);
 const run=()=>{const s=$("#s",el).value,z=+$("#z",el).value||24,c1=$("#c1",el).value,c2=$("#c2",el).value;
  let css="";if(s=="Dots")css=`background-color: ${c2};\nbackground-image: radial-gradient(${c1} 1.5px, transparent 1.5px);\nbackground-size: ${z}px ${z}px;`;
  else if(s=="Grid")css=`background-color: ${c2};\nbackground-image: linear-gradient(${c1} 1px, transparent 1px), linear-gradient(90deg, ${c1} 1px, transparent 1px);\nbackground-size: ${z}px ${z}px;`;
  else if(s=="Stripes")css=`background: repeating-linear-gradient(45deg, ${c1}, ${c1} ${z/3}px, ${c2} ${z/3}px, ${c2} ${z*2/3}px);`;
  else css=`background-color: ${c2};\nbackground-image: linear-gradient(45deg, ${c1} 25%, transparent 25%, transparent 75%, ${c1} 75%), linear-gradient(45deg, ${c1} 25%, transparent 25%, transparent 75%, ${c1} 75%);\nbackground-size: ${z}px ${z}px;\nbackground-position: 0 0, ${z/2}px ${z/2}px;`;
  $("#pv",el).style.cssText=`height:180px;border:1px solid var(--line);border-radius:10px;margin-top:12px;${css.replace(/\n/g," ")}`;$("#o",el).textContent=css};
 ["#s","#z","#c1","#c2"].forEach(s=>{$(s,el).oninput=$(s,el).onchange=run});run()}
I["text-favicon"]=el=>{stage(el,`<div class="grid"><label>Letter or emoji<input id="t" value="P" maxlength="2"></label><label>Background<input id="b" type="color" value="#2b4eff"></label><label>Text colour<input id="c" type="color" value="#ffffff"></label><label>Size<input id="s" type="number" value="512"></label></div><button id="go">Generate</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const s=Math.max(16,Math.min(1024,+$("#s",el).value||512));const c=cv(s,s),x=c.getContext("2d");
  x.fillStyle=$("#b",el).value;x.beginPath();x.roundRect?x.roundRect(0,0,s,s,s*.22):x.rect(0,0,s,s);x.fill();
  x.fillStyle=$("#c",el).value;x.font=`700 ${s*.58}px system-ui,-apple-system,Segoe UI,sans-serif`;x.textAlign="center";x.textBaseline="middle";
  x.fillText($("#t",el).value||"P",s/2,s*.54);$("#pv",el).innerHTML="";c.style.maxWidth="120px";c.style.borderRadius="12px";$("#pv",el).append(c);
  $("#out",el).innerHTML="";link($("#out",el),{name:"favicon-"+s+".png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["favicon-generator"]=el=>{stage(el,`<label>Logo image (optional)<input type="file" id="f" accept="image/*"></label><div class="grid"><label>…or a letter<input id="t" maxlength="2" placeholder="P"></label><label>Background<input id="b" type="color" value="#2b4eff"></label></div><button id="go">Generate favicons</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 const ico=async(c)=>{const png=new Uint8Array(await (await blob(c)).arrayBuffer());const head=new Uint8Array(22);const dv=new DataView(head.buffer);
  dv.setUint16(2,1,true);dv.setUint16(4,1,true);head[6]=c.width>=256?0:c.width;head[7]=c.height>=256?0:c.height;dv.setUint16(10,1,true);dv.setUint16(12,32,true);dv.setUint32(14,png.length,true);dv.setUint32(18,22,true);
  return new Blob([head,png],{type:"image/x-icon"})};
 const drawIcon=async(size)=>{const c=cv(size,size),x=c.getContext("2d");const f=$("#f",el).files[0];
  if(f){const bm=await createImageBitmap(f);const s=Math.min(size/bm.width,size/bm.height);const w=bm.width*s,h=bm.height*s;x.drawImage(bm,(size-w)/2,(size-h)/2,w,h)}
  else{x.fillStyle=$("#b",el).value;x.beginPath();x.roundRect?x.roundRect(0,0,size,size,size*.22):x.rect(0,0,size,size);x.fill();
   x.fillStyle="#fff";x.font=`700 ${size*.58}px system-ui,sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText($("#t",el).value||"P",size/2,size*.54)}
  return c};
 $("#go",el).onclick=async()=>{try{if(!$("#f",el).files[0]&&!$("#t",el).value)throw Error("Choose a logo or type a letter.");
  $("#out",el).innerHTML="";$("#pv",el).innerHTML="";
  for(const size of [16,32,48,180,192,512]){const c=await drawIcon(size);if(size<=48){$("#pv",el).append(c);c.style.marginRight="8px"}
   link($("#out",el),{name:`favicon-${size}x${size}.png`,bytes:await blob(c)})}
  const c32=await drawIcon(32);link($("#out",el),{name:"favicon.ico",bytes:await ico(c32)});
  const apple=await drawIcon(180);link($("#out",el),{name:"apple-touch-icon.png",bytes:await blob(apple)});
  rows($("#res",el),[["Files","7 (16, 32, 48, 180, 192, 512 PNG + favicon.ico)"],["HTML",'<link rel="icon" href="/favicon.ico">']])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["app-icon-generator"]=el=>{stage(el,`<label>Source image<input type="file" id="f" accept="image/*"></label><label>Background for transparency<input id="b" type="color" value="#ffffff"></label><button id="go">Generate iOS + Android icons</button><div class="outs" id="out"></div><dl id="res"></dl>`);
 const IOS=[20,29,40,58,60,76,80,87,120,152,167,180,1024],AND=[48,72,96,144,192,512];
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a square logo image first.");
  const Z=await loadJS("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","JSZip");const zip=new Z();const bm=await createImageBitmap(f);const bg=$("#b",el).value;
  const make=async(size)=>{const c=cv(size,size),x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,size,size);const s=Math.min(size/bm.width,size/bm.height);const w=bm.width*s,h=bm.height*s;x.drawImage(bm,(size-w)/2,(size-h)/2,w,h);return c};
  for(const s of IOS)zip.file(`ios/icon-${s}.png`,await (await blob(await make(s))).arrayBuffer());
  for(const s of AND)zip.file(`android/mipmap/ic_launcher-${s}.png`,await (await blob(await make(s))).arrayBuffer());
  zip.file("README.txt","iOS: drop icon-1024.png into AppIcon.appiconset. Android: place the mipmap files in res/mipmap-*dpi (48=mdpi, 72=hdpi, 96=xhdpi, 144=xxhdpi, 192=xxxhdpi).");
  const z=await zip.generateAsync({type:"blob"});$("#out",el).innerHTML="";link($("#out",el),{name:"app-icons.zip",bytes:z});
  rows($("#res",el),[["iOS icons",IOS.length],["Android icons",AND.length],["Archive",Math.round(z.size/1024)+" KB"]])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["gif-frames"]=el=>{stage(el,`<label>Animated GIF<input type="file" id="f" accept="image/gif"></label><button id="go">Extract frames</button><div id="pv" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a GIF first.");
  if(!("ImageDecoder" in window))throw Error("This browser cannot decode GIF frames. Try Chrome.");
  const data=await f.arrayBuffer();const dec=new ImageDecoder({data:data,type:"image/gif"});await dec.tracks.ready;
  const total=dec.tracks.selectedTrack.frameCount;const Z=await loadJS("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","JSZip");const zip=new Z();
  $("#pv",el).innerHTML="";$("#out",el).innerHTML="";
  for(let i=0;i<Math.min(total,60);i++){const{image}=await dec.decode({frameIndex:i});const c=cv(image.displayWidth,image.displayHeight);c.getContext("2d").drawImage(image,0,0);
   const b=await blob(c);if(i<6){c.style.maxWidth="110px";$("#pv",el).append(c)}zip.file(`frame-${String(i+1).padStart(3,"0")}.png`,await b.arrayBuffer());image.close()}
  const z=await zip.generateAsync({type:"blob"});link($("#out",el),{name:"gif-frames.zip",bytes:z});rows($("#res",el),[["Frames",Math.min(total,60)],["Archive",Math.round(z.size/1024)+" KB"]])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["gif-maker"]=el=>{stage(el,`<label>Frames (in order)<input type="file" id="f" accept="image/*" multiple></label><div class="grid"><label>Frame delay (ms)<input id="d" type="number" value="120"></label><label>Width (px)<input id="w" type="number" value="480"></label><label>Loop<select id="l"><option>Forever</option><option>Once</option></select></label></div><button id="go">Make GIF</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const files=[...$("#f",el).files];if(files.length<2)throw Error("Choose at least two frames.");
  const gifenc=await import("https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js");const{GIFEncoder,quantize,applyPalette}=gifenc;
  const W=Math.max(16,Math.min(1200,+$("#w",el).value||480));const delay=Math.max(20,+$("#d",el).value||120);
  const enc=GIFEncoder();let H=0;
  for(const f of files){const bm=await createImageBitmap(f);const h=Math.round(bm.height*W/bm.width);H=h;const c=cv(W,h);const x=c.getContext("2d");x.drawImage(bm,0,0,W,h);
   const data=x.getImageData(0,0,W,h).data;const pal=quantize(data,256);const idx=applyPalette(data,pal);enc.writeFrame(idx,W,h,{palette:pal,delay})}
  enc.finish();const out=new Blob([enc.bytes()],{type:"image/gif"});$("#pv",el).innerHTML="";const im=new Image();im.src=URL.createObjectURL(out);im.style.maxWidth="100%";$("#pv",el).append(im);
  $("#out",el).innerHTML="";link($("#out",el),{name:"animation.gif",bytes:out});rows($("#res",el),[["Frames",files.length],["Size",W+"×"+H],["File",Math.round(out.size/1024)+" KB"]])}catch(e){$("#out",el).textContent=PLE(e)}}}
const frame=(el,kind)=>{stage(el,`<label>Screenshot<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Background<input id="bg" type="color" value="#f1f5f9"></label><label>Padding<input id="pad" type="number" value="60"></label><label>URL / title<input id="u" value="piclabs.app"></label></div><button id="go">Frame it</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a screenshot first.");const bm=await createImageBitmap(f);
  const pad=Math.max(0,+$("#pad",el).value||60);const maxW=1400;const sc=Math.min(1,(maxW-pad*2)/bm.width);const iw=Math.round(bm.width*sc),ih=Math.round(bm.height*sc);
  const extra=kind=="browser"?72:kind=="phone"?110:kind=="laptop"?90:kind=="win"?46:kind=="mac"?46:0;
  const W=iw+pad*2+(kind=="phone"?60:0),H=ih+pad*2+extra+(kind=="laptop"?36:0);
  const c=cv(W,H),x=c.getContext("2d");x.fillStyle=$("#bg",el).value;x.fillRect(0,0,W,H);
  const ox=pad+(kind=="phone"?30:0),oy=pad;
  const round=(rx,ry,rw,rh,r)=>{x.beginPath();x.roundRect?x.roundRect(rx,ry,rw,rh,r):x.rect(rx,ry,rw,rh);x.fill()};
  if(kind=="browser"){x.fillStyle="#e2e8f0";round(ox,oy,iw,extra,12);x.fillStyle="#cbd5e1";round(ox,oy,iw,44,12);
   ["#ef4444","#f59e0b","#22c55e"].forEach((col,i)=>{x.fillStyle=col;x.beginPath();x.arc(ox+24+i*20,oy+22,6,0,7);x.fill()});
   x.fillStyle="#fff";round(ox+90,oy+11,iw-120,22,11);x.fillStyle="#64748b";x.font="13px system-ui";x.textAlign="left";x.textBaseline="middle";x.fillText($("#u",el).value||"piclabs.app",ox+104,oy+23);
   x.drawImage(bm,ox,oy+44,iw,ih)}
  else if(kind=="mac"){x.fillStyle="#e5e7eb";round(ox,oy,iw,extra,10);["#ef4444","#f59e0b","#22c55e"].forEach((col,i)=>{x.fillStyle=col;x.beginPath();x.arc(ox+22+i*20,oy+23,6,0,7);x.fill()});
   x.drawImage(bm,ox,oy+extra,iw,ih)}
  else if(kind=="win"){x.fillStyle="#1f2937";round(ox,oy,iw,extra,6);x.fillStyle="#e5e7eb";x.font="13px Segoe UI,system-ui";x.textAlign="left";x.textBaseline="middle";x.fillText($("#u",el).value||"piclabs.app",ox+16,oy+23);
   x.fillStyle="#9ca3af";x.font="16px system-ui";x.textAlign="right";x.fillText("—  □  ✕",ox+iw-16,oy+23);x.drawImage(bm,ox,oy+extra,iw,ih)}
  else if(kind=="laptop"){x.fillStyle="#111827";round(ox-24,oy-24,iw+48,ih+48,18);x.drawImage(bm,ox,oy,iw,ih);
   x.fillStyle="#1f2937";round(ox-60,oy+ih+28,iw+120,20,8);x.fillStyle="#374151";round(ox+iw/2-40,oy+ih+28,80,6,3)}
  else if(kind=="phone"){x.fillStyle="#0f172a";round(ox-26,oy-26,iw+52,ih+52+extra,42);x.drawImage(bm,ox,oy,iw,ih);
   x.fillStyle="#0f172a";round(ox+iw/2-45,oy+ih+18,90,8,4)}
  else{x.drawImage(bm,ox,oy,iw,ih)}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";c.style.borderRadius="8px";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:kind+"-mockup.png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}};
I["browser-mockup"]=el=>frame(el,"browser");
I["laptop-mockup"]=el=>frame(el,"laptop");
I["phone-mockup"]=el=>frame(el,"phone");
I["windows-window-frame"]=el=>frame(el,"win");
I["macos-window-frame"]=el=>frame(el,"mac");
I["screenshot-studio"]=el=>{stage(el,`<label>Screenshot<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Background<input id="bg" type="color" value="#eef2ff"></label><label>Padding<input id="pad" type="number" value="80"></label><label>Corner radius<input id="r" type="number" value="16"></label><label>Shadow<select id="sh"><option>Soft</option><option>None</option><option>Hard</option></select></label></div><button id="go">Export</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a screenshot first.");const bm=await createImageBitmap(f);
  const pad=Math.max(0,+$("#pad",el).value||80),r=Math.max(0,+$("#r",el).value||16),sh=$("#sh",el).value;
  const W=bm.width+pad*2,H=bm.height+pad*2;const c=cv(W,H),x=c.getContext("2d");x.fillStyle=$("#bg",el).value;x.fillRect(0,0,W,H);
  if(sh!="None"){x.save();x.shadowColor=sh=="Hard"?"rgba(0,0,0,.55)":"rgba(15,23,42,.25)";x.shadowBlur=sh=="Hard"?0:40;x.shadowOffsetY=sh=="Hard"?18:14;x.fillStyle="#fff";x.beginPath();x.roundRect?x.roundRect(pad,pad,bm.width,bm.height,r):x.rect(pad,pad,bm.width,bm.height);x.fill();x.restore()}
  x.save();x.beginPath();x.roundRect?x.roundRect(pad,pad,bm.width,bm.height,r):x.rect(pad,pad,bm.width,bm.height);x.clip();x.drawImage(bm,pad,pad);x.restore();
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"framed.png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["image-compare"]=el=>{stage(el,`<div class="grid"><label>Image A<input type="file" id="a" accept="image/*"></label><label>Image B<input type="file" id="b" accept="image/*"></label></div><div class="grid"><label>View<select id="m"><option>Slider</option><option>Side by side</option><option>Difference</option></select></label></div><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 const run=async()=>{const fa=$("#a",el).files[0],fb=$("#b",el).files[0];if(!fa||!fb)return;const A=await createImageBitmap(fa),B=await createImageBitmap(fb);
  const m=$("#m",el).value;const W=Math.min(720,A.width),H=Math.round(A.height*W/A.width);const c=cv(W,H),x=c.getContext("2d");
  $("#pv",el).innerHTML="";$("#out",el).innerHTML="";
  if(m=="Difference"){const ca=cv(W,H),xa=ca.getContext("2d");xa.drawImage(A,0,0,W,H);const da=xa.getImageData(0,0,W,H);
   const cb=cv(W,H),xb=cb.getContext("2d");xb.drawImage(B,0,0,W,H);const db=xb.getImageData(0,0,W,H);
   for(let i=0;i<da.data.length;i+=4){const d=Math.abs(da.data[i]-db.data[i])+Math.abs(da.data[i+1]-db.data[i+1])+Math.abs(da.data[i+2]-db.data[i+2]);da.data[i]=da.data[i+1]=da.data[i+2]=Math.min(255,d);da.data[i+3]=255}
   x.putImageData(da,0,0);$("#pv",el).append(c);link($("#out",el),{name:"difference.png",bytes:await blob(c)})}
  else if(m=="Side by side"){const c2=cv(W*2,H),x2=c2.getContext("2d");x2.drawImage(A,0,0,W,H);x2.drawImage(B,W,0,W,H);c2.style.maxWidth="100%";$("#pv",el).append(c2);link($("#out",el),{name:"side-by-side.png",bytes:await blob(c2)})}
  else{x.drawImage(A,0,0,W,H);const half=W/2;const cb=cv(W,H),xb=cb.getContext("2d");xb.drawImage(B,0,0,W,H);x.save();x.beginPath();x.rect(half,0,W-half,H);x.clip();x.drawImage(cb,0,0);x.restore();
   x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(half,0);x.lineTo(half,H);x.stroke();c.style.maxWidth="100%";$("#pv",el).append(c);
   const rg=document.createElement("input");rg.type="range";rg.min=0;rg.max=W;rg.value=half;rg.style.width="100%";rg.oninput=()=>{const hv=+rg.value;x.clearRect(0,0,W,H);x.drawImage(A,0,0,W,H);x.save();x.beginPath();x.rect(hv,0,W-hv,H);x.clip();x.drawImage(cb,0,0);x.restore();x.strokeStyle="#fff";x.lineWidth=3;x.beginPath();x.moveTo(hv,0);x.lineTo(hv,H);x.stroke()};
   $("#pv",el).append(rg);link($("#out",el),{name:"compare.png",bytes:await blob(c)})}};
 $("#a",el).onchange=run;$("#b",el).onchange=run;$("#m",el).onchange=run}
I["image-viewer"]=el=>{stage(el,`<label>Images<input type="file" id="f" accept="image/*" multiple></label><div style="margin-top:10px;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden"><div id="pv" style="display:flex;justify-content:center;align-items:center;min-height:300px;overflow:auto"></div><div style="display:flex;gap:8px;padding:8px;border-top:1px solid var(--line)"><button id="prev">‹ Prev</button><button id="next">Next ›</button><button id="zi">Zoom +</button><button id="zo">Zoom −</button><span id="meta" style="margin-left:auto;font-size:.85rem;color:var(--mute)"></span></div></div><div class="outs" id="out"></div>`);
 let list=[],i=0,z=1;
 const show=async()=>{if(!list.length)return;const im=document.createElement("img");im.src=list[i];im.style.transform=`scale(${z})`;im.style.maxWidth=z==1?"100%":"none";im.style.transition="transform .15s";$("#pv",el).innerHTML="";$("#pv",el).append(im);$("#meta",el).textContent=`${i+1} / ${list.length}`;$("#out",el).innerHTML="";link($("#out",el),{name:"image-"+(i+1)+".png",bytes:await (await fetch(list[i])).blob()})};
 $("#f",el).onchange=()=>{list=[...$("#f",el).files].map(f=>URL.createObjectURL(f));i=0;z=1;show()};
 $("#prev",el).onclick=()=>{i=(i-1+list.length)%Math.max(1,list.length);show()};
 $("#next",el).onclick=()=>{i=(i+1)%Math.max(1,list.length);show()};
 $("#zi",el).onclick=()=>{z=Math.min(4,z+.25);show()};$("#zo",el).onclick=()=>{z=Math.max(.25,z-.25);show()}}
I["image-to-ascii"]=el=>{stage(el,`<label>Image<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Width (characters)<input id="w" type="number" value="110"></label><label>Style<select id="s"><option>Plain</option><option>Unicode blocks</option></select></label><label>Invert<select id="v"><option>no</option><option>yes</option></select></label></div><button id="go">Convert</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre;overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:10px/1.05 ui-monospace,monospace;max-height:520px"></pre>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose an image first.");
  const cols=Math.max(20,Math.min(300,+$("#w",el).value||110));const bm=await createImageBitmap(f);const rowsN=Math.max(1,Math.round(bm.height/bm.width*cols*.5));
  const c=cv(cols,rowsN),x=c.getContext("2d");x.drawImage(bm,0,0,cols,rowsN);const d=x.getImageData(0,0,cols,rowsN).data;
  const plain="$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,\"^`'. ";const blocks=" .:-=+*#%@";
  const set=$("#s",el).value=="Plain"?plain:blocks;const inv=$("#v",el).value=="yes";const out=[];
  for(let y=0;y<rowsN;y++){let line="";for(let xx=0;xx<cols;xx++){const i=(y*cols+xx)*4;const l=(.299*d[i]+.587*d[i+1]+.114*d[i+2])/255;const v=inv?1-l:l;line+=set[Math.min(set.length-1,Math.floor(v*set.length))]}out.push(line)}
  const art=out.join("\n");$("#o",el).textContent=art;$("#out",el).innerHTML="";link($("#out",el),{name:"ascii-art.txt",bytes:new Blob([art],{type:"text/plain"})})}catch(e){$("#o",el).textContent=PLE(e)}}}
I["sprite-sheet-generator"]=el=>{stage(el,`<label>Images or frames<input type="file" id="f" accept="image/*" multiple></label><div class="grid"><label>Columns<input id="c" type="number" value="0" placeholder="0 = auto"></label><label>Cell size (px)<input id="s" type="number" value="0" placeholder="0 = largest"></label></div><button id="go">Pack sheet</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;max-height:260px;overflow:auto"></pre>`);
 $("#go",el).onclick=async()=>{try{const files=[...$("#f",el).files];if(!files.length)throw Error("Choose at least one image.");
  const bms=await Promise.all(files.map(f=>createImageBitmap(f)));const cell=+$("#s",el).value||Math.max(...bms.map(b=>Math.max(b.width,b.height)));
  const cols=+$("#c",el).value||Math.ceil(Math.sqrt(files.length));const rowsN=Math.ceil(files.length/cols);
  const c=cv(cell*cols,cell*rowsN),x=c.getContext("2d");
  const frames=[];bms.forEach((bm,i)=>{const cx=(i%cols)*cell,cy=Math.floor(i/cols)*cell;x.drawImage(bm,cx,cy);frames.push({name:files[i].name.replace(/\.[^.]+$/,""),x:cx,y:cy,w:cell,h:cell})});
  const css=frames.map((f,i)=>`.sprite-${f.name}{background-position:-${f.x}px -${f.y}px;width:${f.w}px;height:${f.h}px}`).join("\n");
  const json=JSON.stringify({image:"sprite-sheet.png",frames},null,2);
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#o",el).textContent=css+"\n\n"+json;
  $("#out",el).innerHTML="";link($("#out",el),{name:"sprite-sheet.png",bytes:await blob(c)});link($("#out",el),{name:"sprite.css",bytes:new Blob([css],{type:"text/css"})});link($("#out",el),{name:"sprite.json",bytes:new Blob([json],{type:"application/json"})})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["photo-editor"]=el=>{stage(el,`<label>Photo<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Brightness<input id="br" type="range" min="0" max="200" value="100"></label><label>Contrast<input id="ct" type="range" min="0" max="200" value="100"></label><label>Saturation<input id="sa" type="range" min="0" max="200" value="100"></label><label>Rotate<select id="ro"><option>0</option><option>90</option><option>180</option><option>270</option></select></label><label>Filter<select id="fi"><option>none</option><option>noir</option><option>warm</option><option>matte</option></select></label><label>Crop<select id="cr"><option>none</option><option>square</option><option>16:9</option><option>4:3</option></select></label></div><button id="go">Apply & download</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 const run=async()=>{const f=$("#f",el).files[0];if(!f)return;const bm=await createImageBitmap(f);
  let w=bm.width,h=bm.height,cx=0,cy=0;const cr=$("#cr",el).value;
  if(cr=="square"){const s=Math.min(w,h);cx=(w-s)/2;cy=(h-s)/2;w=s;h=s}
  else if(cr=="16:9"){const nh=Math.round(w*9/16);if(nh<=h){cy=(h-nh)/2;h=nh}}
  else if(cr=="4:3"){const nh=Math.round(w*3/4);if(nh<=h){cy=(h-nh)/2;h=nh}}
  const rot=+$("#ro",el).value;const c=cv(rot%180?h:w,rot%180?w:h),x=c.getContext("2d");
  x.filter=`brightness(${$("#br",el).value}%) contrast(${$("#ct",el).value}%) saturate(${$("#sa",el).value}%)`;
  x.translate(c.width/2,c.height/2);x.rotate(rot*Math.PI/180);x.drawImage(bm,cx,cy,w,h,-w/2,-h/2,w,h);x.filter="none";
  const fi=$("#fi",el).value;
  if(fi!="none"){const d=x.getImageData(0,0,c.width,c.height);const a=d.data;for(let i=0;i<a.length;i+=4){let r=a[i],g=a[i+1],b=a[i+2];const l=luma(r,g,b);
    if(fi=="noir"){r=g=b=l*1.05}else if(fi=="warm"){r=r*1.1+8;b=b*.9}else{r=r*.85+30;g=g*.85+28;b=b*.85+26}
    a[i]=Math.max(0,Math.min(255,r));a[i+1]=Math.max(0,Math.min(255,g));a[i+2]=Math.max(0,Math.min(255,b))}x.putImageData(d,0,0)}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"edited.png",bytes:await blob(c)})};
 $("#f",el).onchange=run;["#br","#ct","#sa","#ro","#fi","#cr"].forEach(s=>{$(s,el).oninput=$(s,el).onchange=()=>{$("#go",el).onclick=run}});$("#go",el).onclick=run}
I["webcam-photo"]=el=>{stage(el,`<div class="grid"><label>Countdown (s)<input id="d" type="number" value="3"></label></div><button id="on">Start camera</button><button id="go">Take photo</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" style="color:var(--mute)">The camera feed stays in your browser. Nothing is uploaded.</p>`);
 let stream=null;
 $("#on",el).onclick=async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{width:1280,height:720}});const v=document.createElement("video");v.autoplay=true;v.playsInline=true;v.srcObject=stream;v.style.maxWidth="100%";v.style.borderRadius="10px";$("#pv",el).innerHTML="";$("#pv",el).append(v)}catch(e){$("#pv",el).textContent=PLTXT("Camera error: ")+e.message}};
 $("#go",el).onclick=async()=>{try{if(!stream)throw Error("Start the camera first.");const v=$("#pv video",el);let left=+$("#d",el).value||0;
  if(left>0){const t=$("#res",el);for(let i=left;i>0;i--){t.innerHTML=`<dt>Countdown</dt><dd>${i}</dd>`;await new Promise(r=>setTimeout(r,1000))}}
  const c=cv(v.videoWidth,v.videoHeight);c.getContext("2d").drawImage(v,0,0);const b=await blob(c);
  $("#pv",el).innerHTML="";const im=document.createElement("img");im.src=URL.createObjectURL(b);im.style.maxWidth="100%";$("#pv",el).append(im);
  $("#out",el).innerHTML="";link($("#out",el),{name:"webcam-photo.png",bytes:b});rows($("#res",el),[["Resolution",c.width+"×"+c.height]])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["image-redact"]=el=>{stage(el,`<label>Image<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Brush size<input id="b" type="range" min="8" max="120" value="40"></label><label>Mode<select id="m"><option>Blur</option><option>Black box</option></select></label></div><p class="msg" style="color:var(--mute)">Drag on the image to hide anything private, then download.</p><div id="pv" style="margin-top:10px"></div><div class="outs" id="out"></div>`);
 let img=null,ctx=null,drawing=false;
 $("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(!f)return;const bm=await createImageBitmap(f);img=cv(bm.width,bm.height);ctx=img.getContext("2d");ctx.drawImage(bm,0,0);
  const view=cv(bm.width,bm.height);view.style.maxWidth="100%";view.style.cursor="crosshair";$("#pv",el).innerHTML="";$("#pv",el).append(view);
  const vx=view.getContext("2d");const sync=()=>{vx.clearRect(0,0,view.width,view.height);vx.drawImage(img,0,0)};
  const pos=e=>{const r=view.getBoundingClientRect();const s=view.width/r.width;return[(e.clientX-r.left)*s,(e.clientY-r.top)*s]};
  const paint=(x,y)=>{const r=(+$("#b",el).value||40)/2;const mode=$("#m",el).value;
   if(mode=="Black box"){ctx.fillStyle="#000";ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
   else{const d=ctx.getImageData(Math.max(0,x-r),Math.max(0,y-r),r*2,r*2);const a=d.data;for(let i=0;i<a.length;i+=4){const n=(a[i]+a[i+1]+a[i+2])/3;a[i]=a[i+1]=a[i+2]=n}ctx.putImageData(d,Math.max(0,x-r),Math.max(0,y-r))}
   sync()};
  view.onpointerdown=e=>{drawing=true;const[x,y]=pos(e);paint(x,y);view.setPointerCapture(e.pointerId)};
  view.onpointermove=e=>{if(!drawing)return;const[x,y]=pos(e);paint(x,y)};
  view.onpointerup=()=>{drawing=false;};
  view.onpointerleave=()=>{drawing=false};
  $("#out",el).innerHTML="";link($("#out",el),{name:"redacted.png",bytes:await blob(img)})}}
const card=(el,cfg)=>{const[W,H]=cfg.size;
 stage(el,`<label>Photo (optional)<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Headline<textarea id="h" rows="2">${E(cfg.head||"Your headline here")}</textarea></label><label>Sub-line<input id="s" value="${E(cfg.sub||"piclabs.app")}"></label><label>Background<input id="bg" type="color" value="#0f172a"></label><label>Text colour<input id="tc" type="color" value="#ffffff"></label><label>Photo fit<select id="fit"><option>Cover</option><option>Contain</option><option>None</option></select></label></div><button id="go">Export ${W}×${H}</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 const drawCard=async()=>{const c=cv(W,H),x=c.getContext("2d");x.fillStyle=$("#bg",el).value;x.fillRect(0,0,W,H);
  const f=$("#f",el).files[0];const fit=$("#fit",el).value;
  if(f&&fit!="None"){const bm=await createImageBitmap(f);const s=fit=="Cover"?Math.max(W/bm.width,H/bm.height):Math.min(W/bm.width,H/bm.height);
   const w=bm.width*s,h=bm.height*s;x.drawImage(bm,(W-w)/2,(H-h)/2,w,h);
   const g=x.createLinearGradient(0,H*.35,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.72)");x.fillStyle=g;x.fillRect(0,H*.35,W,H*.65)}
  const tc=$("#tc",el).value;x.fillStyle=tc;x.textBaseline="alphabetic";x.textAlign="left";
  const head=$("#h",el).value||"";const sub=$("#s",el).value||"";
  const hSize=Math.round(Math.min(W,H)*(cfg.headScale||.09));x.font=`800 ${hSize}px "Bricolage Grotesque",system-ui,sans-serif`;
  const words=head.split(/\s+/);const lines=[];let line="";
  for(const w of words){const t=line?line+" "+w:w;if(x.measureText(t).width>W*.82&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);
  const pad=Math.round(Math.min(W,H)*.08);let y=H-pad-(sub?Math.round(hSize*.75):0);
  for(let i=lines.length-1;i>=0;i--){x.fillText(lines[i],pad,y);y-=hSize*1.12}
  if(sub){x.font=`600 ${Math.round(hSize*.42)}px "Figtree",system-ui,sans-serif`;x.globalAlpha=.85;x.fillText(sub,pad,H-pad);x.globalAlpha=1}
  if(cfg.safe){x.strokeStyle="rgba(255,255,255,.55)";x.setLineDash([10,8]);x.lineWidth=2;const sx=W*.06,sy=H*.08;x.strokeRect(sx,sy,W-sx*2,H-sy*2);x.setLineDash([]);
   x.fillStyle="rgba(0,0,0,.5)";x.fillRect(sx,H-sy-26,W-sx*2,26);x.fillStyle="#fff";x.font="600 14px system-ui";x.fillText("safe area",sx+8,H-sy-8)}
  return c};
 const show=async()=>{const c=await drawCard();$("#pv",el).innerHTML="";c.style.maxWidth="100%";c.style.borderRadius="8px";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:(cfg.name||"social")+"-"+W+"x"+H+".png",bytes:await blob(c)});rows($("#res",el),[["Size",W+"×"+H],["Ratio",(W/H).toFixed(2)+":1"]])};
 $("#go",el).onclick=show;$("#f",el).onchange=show};
I["instagram-post-image"]=el=>card(el,{size:[1080,1080],name:"instagram-post",head:"New drop",sub:"piclabs.app"});
I["instagram-story-image"]=el=>card(el,{size:[1080,1920],name:"instagram-story",head:"Swipe up",sub:"piclabs.app",safe:true,headScale:.08});
I["linkedin-banner-image"]=el=>card(el,{size:[1584,396],name:"linkedin-banner",head:"Build faster",sub:"piclabs.app",headScale:.11});
I["linkedin-post-image"]=el=>card(el,{size:[1200,627],name:"linkedin-post",head:"A better way to work",sub:"piclabs.app"});
I["og-image-maker"]=el=>card(el,{size:[1200,630],name:"og-image",head:"Your page title",sub:"example.com"});
I["x-header-image"]=el=>card(el,{size:[1500,500],name:"x-header",head:"Header",sub:"piclabs.app",headScale:.1,safe:true});
I["x-post-image"]=el=>card(el,{size:[1600,900],name:"x-post",head:"Thread opener",sub:"@yourhandle"});
I["youtube-banner-image"]=el=>card(el,{size:[2560,1440],name:"youtube-banner",head:"Channel art",sub:"piclabs.app",headScale:.07,safe:true});
I["youtube-thumbnail-image"]=el=>card(el,{size:[1280,720],name:"youtube-thumbnail",head:"BIG TITLE",sub:"",headScale:.13});
I["social-image-maker"]=el=>{stage(el,`<label>Photo (optional)<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Platform<select id="p"><option value="1080x1080">Instagram post 1080×1080</option><option value="1080x1920">Instagram story 1080×1920</option><option value="1200x630">Open Graph 1200×630</option><option value="1280x720">YouTube thumbnail 1280×720</option><option value="1500x500">X header 1500×500</option><option value="1584x396">LinkedIn banner 1584×396</option></select></label><label>Headline<textarea id="h" rows="2">Your headline</textarea></label><label>Sub-line<input id="s" value="piclabs.app"></label><label>Background<input id="bg" type="color" value="#111827"></label></div><button id="go">Export</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const[W,H]=$("#p",el).value.split("x").map(Number);const c=cv(W,H),x=c.getContext("2d");
  x.fillStyle=$("#bg",el).value;x.fillRect(0,0,W,H);const f=$("#f",el).files[0];
  if(f){const bm=await createImageBitmap(f);const s=Math.max(W/bm.width,H/bm.height);x.drawImage(bm,(W-bm.width*s)/2,(H-bm.height*s)/2,bm.width*s,bm.height*s);const g=x.createLinearGradient(0,H*.3,0,H);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.75)");x.fillStyle=g;x.fillRect(0,H*.3,W,H*.7)}
  x.fillStyle="#fff";const pad=Math.round(Math.min(W,H)*.08);const hSize=Math.round(Math.min(W,H)*.09);x.font=`800 ${hSize}px system-ui,sans-serif`;x.textBaseline="alphabetic";
  const words=($("#h",el).value||"").split(/\s+/);const lines=[];let line="";for(const w of words){const t=line?line+" "+w:w;if(x.measureText(t).width>W*.82&&line){lines.push(line);line=w}else line=t}if(line)lines.push(line);
  let y=H-pad-(($("#s",el).value)?Math.round(hSize*.8):0);for(let i=lines.length-1;i>=0;i--){x.fillText(lines[i],pad,y);y-=hSize*1.12}
  if($("#s",el).value){x.font=`600 ${Math.round(hSize*.4)}px system-ui,sans-serif`;x.fillText($("#s",el).value,pad,H-pad)}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:`social-${W}x${H}.png`,bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["social-image-resizer"]=el=>{stage(el,`<label>Photo<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Target<select id="p"><option value="1080x1080">1080×1080</option><option value="1080x1920">1080×1920</option><option value="1200x630">1200×630</option><option value="1280x720">1280×720</option><option value="1600x900">1600×900</option><option value="2048x2048">2048×2048</option></select></label><label>Fit<select id="m"><option>Cover (fill, crop)</option><option>Contain (letterbox)</option></select></label><label>Background<input id="bg" type="color" value="#ffffff"></label><label>Show safe areas<select id="sa"><option>no</option><option>yes</option></select></label></div><button id="go">Resize</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a photo first.");const[W,H]=$("#p",el).value.split("x").map(Number);
  const bm=await createImageBitmap(f);const c=cv(W,H),x=c.getContext("2d");x.fillStyle=$("#bg",el).value;x.fillRect(0,0,W,H);
  const cover=$("#m",el).value.startsWith("Cover");const s=cover?Math.max(W/bm.width,H/bm.height):Math.min(W/bm.width,H/bm.height);
  x.drawImage(bm,(W-bm.width*s)/2,(H-bm.height*s)/2,bm.width*s,bm.height*s);
  if($("#sa",el).value=="yes"){x.strokeStyle="rgba(239,68,68,.8)";x.setLineDash([12,8]);x.lineWidth=3;x.strokeRect(W*.06,H*.08,W*.88,H*.84);x.setLineDash([])}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:`resized-${W}x${H}.png`,bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["profile-picture-maker"]=el=>{stage(el,`<label>Photo<input type="file" id="f" accept="image/*"></label><div class="grid"><label>Shape<select id="s"><option>Circle</option><option>Rounded square</option><option>Square</option></select></label><label>Background<input id="bg" type="color" value="#ffffff"></label><label>Zoom<input id="z" type="range" min="100" max="220" value="100"></label></div><button id="go">Export avatars</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 const make=async(size)=>{const f=$("#f",el).files[0];const bm=await createImageBitmap(f);const c=cv(size,size),x=c.getContext("2d");
  x.fillStyle=$("#bg",el).value;x.fillRect(0,0,size,size);const shape=$("#s",el).value;
  x.save();x.beginPath();if(shape=="Circle")x.arc(size/2,size/2,size/2,0,7);else if(shape=="Rounded square")x.roundRect(0,0,size,size,size*.18);else x.rect(0,0,size,size);x.clip();
  const z=(+$("#z",el).value||100)/100;const s=Math.max(size/bm.width,size/bm.height)*z;x.drawImage(bm,(size-bm.width*s)/2,(size-bm.height*s)/2,bm.width*s,bm.height*s);x.restore();return c};
 $("#go",el).onclick=async()=>{try{if(!$("#f",el).files[0])throw Error("Choose a photo first.");$("#out",el).innerHTML="";$("#pv",el).innerHTML="";
  for(const s of [1024,512,256,128]){const c=await make(s);if(s==1024){c.style.maxWidth="180px";c.style.borderRadius="12px";$("#pv",el).append(c)}link($("#out",el),{name:`avatar-${s}.png`,bytes:await blob(c)})}}catch(e){$("#out",el).textContent=PLE(e)}}}
const cssTool=(el,html,fn)=>{stage(el,html);const run=()=>{try{const out=fn();if(out&&out.html!=null)$("#pv",el).innerHTML=out.html;if(out&&out.preview)$("#pv",el).style.cssText="margin-top:14px;"+out.preview;$("#o",el).textContent=out.css}catch(e){$("#o",el).textContent=PLE(e)}};
 el.querySelectorAll("input,select,textarea").forEach(x=>{x.oninput=x.onchange=run});run()};
I["css-blob-generator"]=el=>cssTool(el,`<div class="grid"><label>Roundness<input id="a" type="range" min="20" max="80" value="58"></label><label>Wobble<input id="b" type="range" min="0" max="40" value="22"></label><label>Size<input id="s" type="number" value="240"></label><label>Colour<input id="c" type="color" value="#4f46e5"></label></div><div id="pv" style="height:280px;display:flex;align-items:center;justify-content:center;background:var(--panel);border-radius:10px"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const a=+$("#a",el).value,b=+$("#b",el).value,s=+$("#s",el).value,c=$("#c",el).value;
 const br=`${a+b}% ${100-a}% ${a}% ${100-a-b}% / ${100-a}% ${a+b}% ${100-a}% ${a}%`;
 return{preview:"",html:`<div style="width:${s}px;height:${s}px;background:${c};border-radius:${br};box-shadow:0 20px 40px -20px ${c}"></div>`,css:`.blob {\n  width: ${s}px;\n  height: ${s}px;\n  background: ${c};\n  border-radius: ${br};\n}`}});
I["css-button-generator"]=el=>cssTool(el,`<div class="grid"><label>Style<select id="st"><option>Solid</option><option>Outline</option><option>Soft</option><option>Neo-brutal</option></select></label><label>Colour<input id="c" type="color" value="#2b4eff"></label><label>Text<input id="t" value="Get started"></label><label>Radius<input id="r" type="number" value="10"></label><label>Padding<input id="p" type="number" value="14"></label></div><div id="pv" style="padding:26px;background:var(--panel);border-radius:10px;text-align:center"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const st=$("#st",el).value,c=$("#c",el).value,t=$("#t",el).value,r=+$("#r",el).value,p=+$("#p",el).value;
 let base="",hover="";
 if(st=="Solid"){base=`background:${c};color:#fff;border:2px solid ${c};`;hover=`filter:brightness(1.1);`}
 else if(st=="Outline"){base=`background:transparent;color:${c};border:2px solid ${c};`;hover=`background:${c};color:#fff;`}
 else if(st=="Soft"){base=`background:${c}1a;color:${c};border:2px solid transparent;`;hover=`background:${c}33;`}
 else{base=`background:${c};color:var(--ink);border:3px solid #0f172a;box-shadow:5px 5px 0 #0f172a;font-weight:800;`;hover=`transform:translate(3px,3px);box-shadow:2px 2px 0 #0f172a;`}
 return{html:`<style>.btnx{font:600 16px system-ui;padding:${p}px ${p*1.8}px;border-radius:${r}px;cursor:pointer;transition:.15s;${base}}.btnx:hover{${hover}}</style><button class="btnx">${E(t)}</button>`,
  css:`.button {\n  font: 600 16px system-ui, sans-serif;\n  padding: ${p}px ${Math.round(p*1.8)}px;\n  border-radius: ${r}px;\n  cursor: pointer;\n  transition: all .15s ease;\n  ${base.replace(/;/g,";\n  ").trim()}\n}\n.button:hover {\n  ${hover.replace(/;/g,";\n  ").trim()}\n}`}});
I["css-formatter"]=el=>{stage(el,`<label>CSS<textarea id="i" rows="10" spellcheck="false">.a{color:red;margin:0 auto}@media(max-width:600px){.a{padding:4px}}</textarea></label><button id="go">Format</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;min-height:60px"></pre>`);
 $("#go",el).onclick=()=>{try{let s=$("#i",el).value.replace(/\/\*[\s\S]*?\*\//g,"").replace(/\s+/g," ").replace(/\s*([{};:,>])\s*/g,"$1").trim();
  let out="",ind=0;for(let i=0;i<s.length;i++){const ch=s[i];if(ch=="{"){out+=" {\n";ind++;out+="  ".repeat(ind)}else if(ch=="}"){ind=Math.max(0,ind-1);out=out.replace(/\s+$/,"")+"\n"+"  ".repeat(ind)+"}\n\n"}else if(ch==";"){out+=";\n"+"  ".repeat(ind)}else if(ch==","){out+=", "}else out+=ch}
  out=out.replace(/\n{3,}/g,"\n\n").trim();$("#o",el).textContent=out;$("#out",el).innerHTML="";link($("#out",el),{name:"formatted.css",bytes:new Blob([out],{type:"text/css"})})}catch(e){$("#o",el).textContent=PLE(e)}}}
I["css-noise-generator"]=el=>cssTool(el,`<div class="grid"><label>Base frequency<input id="f" type="number" step="0.05" value="0.8"></label><label>Octaves<input id="o2" type="number" value="3"></label><label>Opacity<input id="a" type="number" step="0.05" value="0.35"></label><label>Blend<select id="b"><option>overlay</option><option>multiply</option><option>soft-light</option></select></label></div><div id="pv" style="height:180px;border-radius:10px;border:1px solid var(--line);background:var(--soft)"></div><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const f=$("#f",el).value,o2=$("#o2",el).value,a=$("#a",el).value,b=$("#b",el).value;
 const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${f}' numOctaves='${o2}' stitchTiles='stitch'/></filter><rect width='120' height='120' filter='url(%23n)' opacity='${a}'/></svg>`;
 const uri=`url("data:image/svg+xml,${svg.replace(/#/g,"%23").replace(/"/g,"'")}")`;
 return{preview:`background:var(--soft);background-image:${uri};background-blend-mode:${b};`,css:`.grain {\n  background-image: ${uri};\n  background-blend-mode: ${b};\n}`}});
I["css-playground"]=el=>{stage(el,`<div class="grid"><label>HTML<textarea id="h" rows="6" spellcheck="false">&lt;div class="box"&gt;Hello&lt;/div&gt;</textarea></label><label>CSS<textarea id="c" rows="6" spellcheck="false">.box{padding:24px;border-radius:12px;background:var(--soft);font:600 18px system-ui}</textarea></label></div><div id="pv" style="margin-top:12px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--panel)"></div><div class="outs" id="out"></div>`);
 const run=()=>{const f=document.createElement("iframe");f.style.cssText="width:100%;height:300px;border:0";f.srcdoc=`<!doctype html><meta charset="utf-8"><style>${$("#c",el).value}</style>${$("#h",el).value}`;$("#pv",el).innerHTML="";$("#pv",el).append(f)};
 const run2=run;$("#h",el).oninput=()=>{run();dl()};$("#c",el).oninput=()=>{run();dl()};
 const dl=()=>{const html=`<!doctype html><meta charset="utf-8"><style>${$("#c",el).value}</style>${$("#h",el).value}`;$("#out",el).innerHTML="";link($("#out",el),{name:"playground.html",bytes:new Blob([html],{type:"text/html"})})};
 run2();dl()}
I["code-to-image"]=el=>{stage(el,`<div class="grid"><label>Language<select id="l"><option>JavaScript</option><option>CSS</option><option>Python</option><option>Plain</option></select></label><label>Theme<select id="t"><option>Midnight</option><option>Paper</option></select></label><label>Padding<input id="p" type="number" value="40"></label><label>Font size<input id="s" type="number" value="18"></label></div><label>Code<textarea id="i" rows="8" spellcheck="false">const greet = (name) => {
  return 'Hello, ' + name + '!';
};</textarea></label><button id="go">Render PNG</button><div class="outs" id="out"></div><div id="pv" style="margin-top:12px"></div>`);
 $("#go",el).onclick=async()=>{try{const code=$("#i",el).value,fs=Math.max(8,+$("#s",el).value||18),pad=Math.max(0,+$("#p",el).value||40),dark=$("#t",el).value=="Midnight";
  const lines=code.split("\n");const c=cv(10,10),x=c.getContext("2d");x.font=`${fs}px ui-monospace,SFMono-Regular,Menlo,monospace`;
  const w=Math.max(...lines.map(l=>x.measureText(l).width))+pad*2;const h=lines.length*fs*1.55+pad*2;
  c.width=Math.ceil(w);c.height=Math.ceil(h);const g=c.getContext("2d");
  g.fillStyle=dark?"#0f172a":"#fbfbfd";g.fillRect(0,0,c.width,c.height);
  g.fillStyle=dark?"#e2e8f0":"#1f2937";g.font=`${fs}px ui-monospace,SFMono-Regular,Menlo,monospace`;g.textBaseline="top";
  const kw=/\b(const|let|var|function|return|if|else|for|while|class|new|await|async|import|from|export|def|in|of|true|false|null)\b/g;
  lines.forEach((l,i)=>{const y=pad+i*fs*1.55;
   if(dark){const parts=[];let last=0,m;kw.lastIndex=0;while((m=kw.exec(l))){parts.push([last,m.index,"#e2e8f0"]);parts.push([m.index,m.index+m[0].length,"#c084fc"]);last=m.index+m[0].length}parts.push([last,l.length,"#e2e8f0"]);
    for(const[s,e,col]of parts){g.fillStyle=col;g.fillText(l.slice(s,e),pad+x.measureText(l.slice(0,s)).width,y)}}
   else g.fillText(l,pad,y)});
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);$("#out",el).innerHTML="";link($("#out",el),{name:"code.png",bytes:await blob(c)})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["dpi-calculator"]=form([N("px","Pixels",3000),N("dpi","DPI",300)],x=>{const inch=x.px/x.dpi;return[["Print size (inches)",fmt(Math.round(inch*100)/100)+" in"],["Print size (cm)",fmt(Math.round(inch*2.54*100)/100)+" cm"],["At 150 DPI",fmt(Math.round(x.px/150*100)/100)+" in"],["At 72 DPI (screen)",fmt(Math.round(x.px/72*100)/100)+" in"]]})
I["responsive-font-calculator"]=el=>cssTool(el,`<div class="grid"><label>Min font size (px)<input id="mn" type="number" value="16"></label><label>Max font size (px)<input id="mx" type="number" value="24"></label><label>Viewport min (px)<input id="vn" type="number" value="360"></label><label>Viewport max (px)<input id="vx" type="number" value="1280"></label></div><div id="pv" style="padding:20px;background:var(--panel);border-radius:10px"><span id="demo">Resize the window to see the size change</span></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const mn=+$("#mn",el).value,mx=+$("#mx",el).value,vn=+$("#vn",el).value,vx=+$("#vx",el).value;
 const slope=(mx-mn)/(vx-vn)*100;const intercept=mn-slope*vn/100;
 const cl=`clamp(${mn}px, ${fmt(Math.round(intercept*100)/100)}px + ${fmt(Math.round(slope*1000)/1000)}vw, ${mx}px)`;
 $("#demo",el).style.fontSize=cl;
 return{html:null,preview:"padding:20px;background:var(--panel);border-radius:10px",css:`h1 {\n  font-size: ${cl};\n}`}});
I["spacing-calculator"]=el=>cssTool(el,`<div class="grid"><label>Value<input id="v" type="number" step="0.25" value="16"></label><label>Unit<select id="u"><option>px</option><option>rem</option></select></label><label>Root font size<input id="r" type="number" value="16"></label><label>Scale steps<input id="n" type="number" value="8"></label></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace"></pre>`,()=>{
 const v=+$("#v",el).value,u=$("#u",el).value,r=+$("#r",el).value||16,n=Math.min(24,+$("#n",el).value||8);
 const px=u=="rem"?v*r:v;const rem=px/r;
 let css=`:root {\n  --space-base: ${px}px;\n`;for(let i=1;i<=n;i++)css+=`  --space-${i}: ${fmt(Math.round(px*i*100)/100)}px;\n`;css+=`}\n\n/* ${px}px = ${fmt(Math.round(rem*10000)/10000)}rem at a ${r}px root */`;
 return{css}});
I["type-scale"]=el=>cssTool(el,`<div class="grid"><label>Base size (px)<input id="b" type="number" value="16"></label><label>Ratio<select id="r"><option value="1.125">1.125 (major second)</option><option value="1.2">1.2 (minor third)</option><option value="1.25" selected>1.25 (major third)</option><option value="1.333">1.333 (perfect fourth)</option><option value="1.5">1.5 (perfect fifth)</option><option value="1.618">1.618 (golden)</option></select></label><label>Steps up<input id="u" type="number" value="6"></label></div><div id="pv" style="background:var(--panel);border-radius:10px;padding:16px;margin-top:12px"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const b=+$("#b",el).value,r=+$("#r",el).value,u=Math.min(10,+$("#u",el).value||6);let css=":root {\n";const demo=[];
 for(let i=u;i>=-1;i--){const size=Math.round(b*Math.pow(r,i)*100)/100;const name=i===0?"base":i>0?"up-"+i:"sm-"+Math.abs(i);css+=`  --text-${name}: ${size}px;\n`;demo.push(`<div style="font-size:${size}px;line-height:1.25">${size}px — The quick brown fox</div>`)}
 css+="}";return{html:demo.join(""),preview:"background:var(--panel);border-radius:10px;padding:16px;margin-top:12px",css}});
I["palette-generator"]=el=>cssTool(el,`<div class="grid"><label>Base colour<input id="c" type="color" value="#2b4eff"></label><label>Harmony<select id="h"><option>Complementary</option><option>Analogous</option><option>Triadic</option><option>Tetradic</option></select></label></div><div id="pv" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const hex=$("#c",el).value;const[h,s,l]=hex2hsl(hex);const mode=$("#h",el).value;
 const angles=mode=="Complementary"?[0,180]:mode=="Analogous"?[0,30,-30]:mode=="Triadic"?[0,120,240]:[0,90,180,270];
 const cols=angles.map(a=>hsl2hex((h+a+360)%360,s,l));
 const shades=[];for(let i=9;i>=1;i--)shades.push(hsl2hex(h,s,Math.min(96,Math.max(6,i*9))));
 const html=cols.map(c=>`<div style="width:84px"><div style="height:70px;border-radius:8px;background:${c}"></div><div style="font:12px ui-monospace;margin-top:4px">${c}</div></div>`).join("")+shades.map(c=>`<div style="width:42px"><div style="height:26px;border-radius:4px;background:${c}"></div></div>`).join("");
 let css=":root {\n"+cols.map((c,i)=>`  --brand-${i+1}: ${c};\n`).join("")+shades.map((c,i)=>`  --brand-${100+i*100}: ${c};\n`).join("")+"}";
 return{html,preview:"display:flex;flex-wrap:wrap;gap:8px;margin-top:12px",css}});
function hex2hsl(hex){let r=parseInt(hex.slice(1,3),16)/255,g=parseInt(hex.slice(3,5),16)/255,b=parseInt(hex.slice(5,7),16)/255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;const d=mx-mn;if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx==r?((g-b)/d+(g<b?6:0)):mx==g?((b-r)/d+2):((r-g)/d+4);h*=60}return[Math.round(h),Math.round(s*100),Math.round(l*100)]}
function hsl2hex(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12;const a=s*Math.min(l,1-l);const f=n=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)))));return"#"+[f(0),f(8),f(4)].map(x=>x.toString(16).padStart(2,"0")).join("")}
I["glassmorphism-generator"]=el=>cssTool(el,`<div class="grid"><label>Blur<input id="b" type="number" value="14"></label><label>Transparency<input id="t" type="number" step="0.05" value="0.18"></label><label>Radius<input id="r" type="number" value="18"></label><label>Border opacity<input id="o" type="number" step="0.05" value="0.35"></label><label>Tint<input id="c" type="color" value="#ffffff"></label></div><div id="pv" style="height:260px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#4f46e5,#ec4899 60%,#f59e0b);border-radius:10px"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const b=+$("#b",el).value,t=+$("#t",el).value,r=+$("#r",el).value,o=+$("#o",el).value,c=$("#c",el).value;
 const rgba=(a)=>{const n=parseInt(c.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};
 const css=`background: ${rgba(t)};\nbackdrop-filter: blur(${b}px);\n-webkit-backdrop-filter: blur(${b}px);\nborder: 1px solid ${rgba(o)};\nborder-radius: ${r}px;\nbox-shadow: 0 8px 32px rgba(15,23,42,.18);`;
 return{html:`<div style="padding:28px 36px;color:#fff;font:600 18px system-ui;${css.replace(/\n/g,"")}">Frosted glass</div>`,preview:"height:260px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#4f46e5,#ec4899 60%,#f59e0b);border-radius:10px",css:`.glass {\n  ${css.replace(/;\n/g,";\n  ").replace(/;$/,"")}\n}`}});
I["neo-brutalism-generator"]=el=>cssTool(el,`<div class="grid"><label>Accent<input id="c" type="color" value="#ffd93d"></label><label>Border<input id="b" type="number" value="3"></label><label>Shadow offset<input id="s" type="number" value="6"></label><label>Radius<input id="r" type="number" value="6"></label><label>Label<input id="t" value="Click me"></label></div><div id="pv" style="padding:30px;background:var(--soft);border-radius:10px;text-align:center"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const c=$("#c",el).value,b=+$("#b",el).value,s=+$("#s",el).value,r=+$("#r",el).value,t=$("#t",el).value;
 const css=`background: ${c};\nborder: ${b}px solid #111;\nborder-radius: ${r}px;\nbox-shadow: ${s}px ${s}px 0 #111;\nfont-weight: 800;\n`;
 return{html:`<style>.nb{padding:14px 26px;font:800 17px system-ui;cursor:pointer;transition:.12s;${css}}.nb:hover{transform:translate(${s/2}px,${s/2}px);box-shadow:${s/2}px ${s/2}px 0 #111}</style><button class="nb">${E(t)}</button>`,
  preview:"padding:30px;background:var(--soft);border-radius:10px;text-align:center",css:`.brutal {\n  ${css.replace(/;\n/g,";\n  ").replace(/;$/,"")}\n}\n.brutal:hover {\n  transform: translate(${s/2}px, ${s/2}px);\n  box-shadow: ${s/2}px ${s/2}px 0 #111;\n}`}});
I["neumorphism-generator"]=el=>cssTool(el,`<div class="grid"><label>Surface<input id="c" type="color" value="#e0e5ec"></label><label>Distance<input id="d" type="number" value="12"></label><label>Blur<input id="b" type="number" value="24"></label><label>Shape<select id="s"><option>Flat</option><option>Raised</option><option>Pressed</option></select></label><label>Radius<input id="r" type="number" value="22"></label></div><div id="pv" style="height:240px;display:flex;align-items:center;justify-content:center;border-radius:10px"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12.5px ui-monospace,monospace;margin-top:10px"></pre>`,()=>{
 const c=$("#c",el).value,d=+$("#d",el).value,b=+$("#b",el).value,s=$("#s",el).value,r=+$("#r",el).value;
 const dark=`rgba(163,177,198,.6)`,light=`rgba(255,255,255,.9)`;
 let shadow=s=="Pressed"?`inset ${d}px ${d}px ${b}px ${dark}, inset -${d}px -${d}px ${b}px ${light}`:s=="Raised"?`${d}px ${d}px ${b}px ${dark}, -${d}px -${d}px ${b}px ${light}`:`${d/2}px ${d/2}px ${b}px ${dark}, -${d/2}px -${d/2}px ${b}px ${light}`;
 const css=`background: ${c};\nborder-radius: ${r}px;\nbox-shadow: ${shadow};\n`;
 return{html:`<div style="width:200px;height:120px;${css.replace(/\n/g,"")}"></div>`,preview:`height:240px;display:flex;align-items:center;justify-content:center;background:${c};border-radius:10px`,css:`.soft {\n  ${css.replace(/;\n/g,";\n  ").replace(/;$/,"")}\n}`}});
I["font-pairing"]=el=>{stage(el,`<div class="grid"><label>Heading font<select id="h"></select></label><label>Body font<select id="b"></select></label></div><label>Preview text<input id="t" value="Design that feels effortless"></label><div id="pv" style="margin-top:14px;padding:24px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink)"></div><div class="outs" id="out"></div>`);
 const FONTS=["Inter","Figtree","Bricolage Grotesque","Playfair Display","DM Serif Display","Lora","Space Grotesk","Poppins","Manrope","Source Serif 4","IBM Plex Sans","JetBrains Mono","Caveat","Fraunces","Outfit","Merriweather"];
 const lnk=document.createElement("link");lnk.rel="stylesheet";lnk.href="https://fonts.googleapis.com/css2?family="+FONTS.map(f=>f.replace(/ /g,"+")+":wght@400;700").join("&family=")+"&display=swap";document.head.append(lnk);
 $("#h",el).innerHTML=FONTS.map(f=>`<option>${f}</option>`).join("");$("#b",el).innerHTML=FONTS.map(f=>`<option${f=="Inter"?" selected":""}>${f}</option>`).join("");
 const run=()=>{const h=$("#h",el).value,b=$("#b",el).value,t=$("#t",el).value;
  $("#pv",el).innerHTML=`<div style="font:700 34px '${h}',serif;line-height:1.2;margin-bottom:10px">${E(t)}</div><div style="font:400 16px/1.65 '${b}',sans-serif;color:var(--mute)">${E(t)}. This is how a paragraph set in ${E(b)} looks next to a ${E(h)} heading. Check that the two feel related but not identical, and that body text stays comfortable at 16px.</div><div style="font:600 13px '${b}',sans-serif;margin-top:14px;color:var(--mute)">Small label · 13px · ${E(b)}</div>`;
  $("#out",el).innerHTML="";link($("#out",el),{name:"font-pairing.css",bytes:new Blob([`h1, h2, h3 { font-family: '${h}', serif; }\nbody { font-family: '${b}', sans-serif; }\n`],{type:"text/css"})})};
 $("#h",el).onchange=run;$("#b",el).onchange=run;$("#t",el).oninput=run;run()},
I["font-inspector"]=el=>{stage(el,`<label>Font file (.ttf, .otf, .woff, .woff2)<input type="file" id="f" accept=".ttf,.otf,.woff,.woff2,font/*"></label><label>Sample text<input id="t" value="The quick brown fox jumps over the lazy dog 123"></label><div class="grid"><label>Size<input id="s" type="number" value="32"></label><label>Weight<input id="w" type="number" value="400"></label></div><div id="pv" style="margin-top:14px;padding:20px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink)"></div><dl id="res"></dl>`);
 const run=async()=>{const f=$("#f",el).files[0];if(!f)return;const buf=await f.arrayBuffer();const name="local-"+f.name.replace(/\W/g,"");
  try{const face=new FontFace(name,buf);await face.load();document.fonts.add(face);
   const sz=+$("#s",el).value||32,wt=+$("#w",el).value||400;
   $("#pv",el).innerHTML=`<div style="font:${wt} ${sz}px '${name}',sans-serif;line-height:1.3;word-break:break-word">${E($("#t",el).value)}</div><div style="font:${wt} ${Math.round(sz*1.8)}px '${name}',sans-serif;margin-top:10px">Aa Bb Cc 0123</div><div style="font:400 13px ui-monospace;margin-top:12px;color:var(--mute)">${E(f.name)} · ${Math.round(f.size/1024)} KB · ${face.status}</div>`;
   rows($("#res",el),[["Family",name],["Loaded",face.status],["Size",Math.round(f.size/1024)+" KB"]])}catch(e){$("#pv",el).textContent=PLTXT("Could not load this font: ")+e.message}};
 $("#f",el).onchange=run;$("#t",el).oninput=run;$("#s",el).oninput=run;$("#w",el).oninput=run},
I["svg-inspector"]=el=>{stage(el,`<label>SVG code or file<textarea id="i" rows="7" spellcheck="false" placeholder="<svg …>"></textarea></label><label>…or choose a file<input type="file" id="f" accept=".svg,image/svg+xml"></label><div class="grid" id="pv" style="margin-top:12px"></div><dl id="res"></dl>`);
 const run=()=>{try{const s=$("#i",el).value.trim();if(!s)return;const doc=new DOMParser().parseFromString(s,"image/svg+xml");
  if(doc.querySelector("parsererror"))throw Error(PLT("That is not valid SVG.","ده مش ملف SVG صحيح."));
  const svg=doc.documentElement;const vb=svg.getAttribute("viewBox");const w=svg.getAttribute("width"),h=svg.getAttribute("height");
  const counts={};doc.querySelectorAll("*").forEach(n=>{counts[n.tagName.toLowerCase()]=(counts[n.tagName.toLowerCase()]||0)+1});
  const scripts=doc.querySelectorAll("script,foreignObject").length;const ext=[...doc.querySelectorAll("*")].filter(n=>[...n.attributes].some(a=>/^on/i.test(a.name))).length;
  rows($("#res",el),[[PLT("viewBox","إطار العرض"),vb||PLT("none","بلا")],[PLT("Size (width × height)","المقاس (العرض × الارتفاع)"),(w||"?")+" × "+(h||"?")],[PLT("Elements","العناصر"),PLT("total","الإجمالي")+": "+doc.querySelectorAll("*").length+" · "+PLT("kinds","أنواع")+": "+Object.keys(counts).length],[PLT("Most used","الأكثر استخدامًا"),Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,v])=>k+"×"+v).join(", ")],[PLT("Scripts and event handlers","السكربتات ومعالجات الأحداث"),scripts+ext],[PLT("Safe to embed","آمن للدمج"),scripts+ext?PLT("check the script parts first","راجع أجزاء السكربت الأول"):PLT("yes","نعم")]]);
  $("#pv",el).innerHTML="";const img=document.createElement("img");img.src=URL.createObjectURL(new Blob([s],{type:"image/svg+xml"}));img.style.maxWidth="100%";img.style.background="#fff";img.style.borderRadius="8px";$("#pv",el).append(img)}catch(e){$("#res",el).innerHTML=`<dt>Error</dt><dd>${E(e.message)}</dd>`}};
 $("#i",el).oninput=run;$("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(f){$("#i",el).value=await f.text();run()}}},
I["svg-optimizer"]=el=>{stage(el,`<label>SVG<textarea id="i" rows="8" spellcheck="false"></textarea></label><label>…or choose a file<input type="file" id="f" accept=".svg,image/svg+xml"></label><div class="grid"><label>Strip metadata<select id="m"><option>yes</option><option>no</option></select></label><label>Precision<input id="p" type="number" value="2"></label></div><button id="go">Optimize</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;word-break:break-all;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:12px ui-monospace,monospace;max-height:320px;overflow:auto"></pre><dl id="res"></dl>`);
 $("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(f)$("#i",el).value=await f.text()};
 $("#go",el).onclick=()=>{try{let s=$("#i",el).value;if(!s.trim())throw Error("Paste SVG code first.");const before=s.length;
  if($("#m",el).value=="yes"){s=s.replace(/<!--[\s\S]*?-->/g,"").replace(/<\?xml[\s\S]*?\?>/g,"").replace(/<!DOCTYPE[\s\S]*?>/g,"").replace(/\s(id|data-name|inkscape:[a-z-]+|sodipodi:[a-z-]+|xmlns:(inkscape|sodipodi))="[^"]*"/g,"")}
  const p=Math.max(0,Math.min(6,+$("#p",el).value||2));s=s.replace(/\s+/g," ").replace(/>\s+</g,"><").replace(/\s*\/>/g,"/>").trim();
  s=s.replace(/(\d+\.\d{2,})/g,m=>String(Math.round(+m*Math.pow(10,p))/Math.pow(10,p)));
  $("#o",el).textContent=s;$("#out",el).innerHTML="";link($("#out",el),{name:"optimized.svg",bytes:new Blob([s],{type:"image/svg+xml"})});
  rows($("#res",el),[["Before",before+" bytes"],["After",s.length+" bytes"],["Saved",Math.max(0,Math.round((1-s.length/before)*100))+"%"]])}catch(e){$("#o",el).textContent=PLE(e)}}},
I["svg-tools"]=el=>{stage(el,`<label>SVG file<input type="file" id="f" accept=".svg,image/svg+xml"></label><label>…or paste<textarea id="i" rows="6" spellcheck="false"></textarea></label><div id="pv" style="margin-top:12px;display:flex;gap:14px;flex-wrap:wrap"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 const run=()=>{try{const s=($("#i",el).value||"").trim();if(!s)return;const doc=new DOMParser().parseFromString(s,"image/svg+xml");
  if(doc.querySelector("parsererror"))throw Error("That is not valid SVG.");
  const svg=doc.documentElement;const vb=svg.getAttribute("viewBox")||"";
  const c=svg.cloneNode(true);c.setAttribute("width","240");c.setAttribute("height","240");
  $("#pv",el).innerHTML=`<div style="background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px">${new XMLSerializer().serializeToString(c)}</div>`;
  const dark=svg.cloneNode(true);dark.setAttribute("width","240");dark.setAttribute("height","240");
  $("#pv",el).innerHTML+=`<div style="background:#0f172a;border:1px solid var(--line);border-radius:10px;padding:10px">${new XMLSerializer().serializeToString(dark)}</div>`;
  rows($("#res",el),[["viewBox",vb||"none"],["Elements",doc.querySelectorAll("*").length],["Bytes",s.length]]);
  $("#out",el).innerHTML="";link($("#out",el),{name:"preview.svg",bytes:new Blob([s],{type:"image/svg+xml"})})}catch(e){$("#res",el).innerHTML=`<dt>Error</dt><dd>${E(e.message)}</dd>`}};
 $("#i",el).oninput=run;$("#f",el).onchange=async()=>{const f=$("#f",el).files[0];if(f){$("#i",el).value=await f.text();run()}}}
})();
