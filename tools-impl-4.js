/* piclabs tools - batch 4: more image tools (canvas, no libraries) */
(()=>{
const{img,cv,draw,tool,N}=window.H,I=window.IMPL,S=(k,l,v,o)=>({k,l,v,o});
const hx=c=>{c=c.replace("#","");return[0,2,4].map(i=>parseInt(c.substr(i,2),16))},png=c=>({c,mime:"image/png",ext:"png"}),lm=(d,i)=>.299*d[i]+.587*d[i+1]+.114*d[i+2];
const px=(fs,fn)=>img(fs,(bm,v)=>{const[c,x]=draw(bm,bm.width,bm.height,"image/png"),d=x.getImageData(0,0,c.width,c.height);fn(d.data,c.width,c.height,v);x.putImageData(d,0,0);return png(c)});
const each=f=>(d,w,h,v)=>{for(let i=0;i<d.length;i+=4)f(d,i,v,w,h)};
const kern=(k,b=0)=>(d,w,h)=>{const s=d.slice();for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)for(let c=0;c<3;c++){let a=0;for(let j=0;j<3;j++)for(let i=0;i<3;i++)a+=s[((y+j-1)*w+x+i-1)*4+c]*k[j*3+i];d[(y*w+x)*4+c]=a+b}};
const wt=(x,t,cx,y,sz,fill,stroke)=>{x.font=`bold ${sz}px sans-serif`;x.textAlign="center";x.textBaseline="middle";if(stroke){x.lineWidth=sz/8;x.strokeStyle=stroke;x.lineJoin="round";x.strokeText(t,cx,y)}x.fillStyle=fill;x.fillText(t,cx,y)};
const bl=async(c,m="image/png")=>{const a=atob(c.toDataURL(m,.92).split(",")[1]),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new Blob([u],{type:m})},bms=fl=>Promise.all(fl.map(f=>createImageBitmap(f)));
const sq=(bm,w)=>{const m=Math.min(bm.width,bm.height),c=cv(w||m,w||m);c.getContext("2d");return[c,c.getContext("2d"),m]};
/* pixel effects */
Object.assign(I,{
"threshold-image":px([N("t","Cutoff (0-255)",128)],each((d,i,v)=>{d[i]=d[i+1]=d[i+2]=lm(d,i)>v.t?255:0})),
"posterize-image":px([N("n","Levels per channel",4)],each((d,i,v)=>{for(let c=0;c<3;c++)d[i+c]=Math.round(d[i+c]/255*(v.n-1))/(v.n-1)*255})),
"duotone-generator":px([S("a","Shadows","#14243a"),S("b","Highlights","#f7c873")],(d,w,h,v)=>{const A=hx(v.a),B=hx(v.b),L=new Float32Array(256);for(let i=0;i<256;i++){const t=i/255;L[i]=t*t*(3-2*t)}for(let i=0;i<d.length;i+=4){const t=L[Math.round(lm(d,i))];for(let c=0;c<3;c++)d[i+c]=A[c]+(B[c]-A[c])*t}}),
"colorize-image":px([S("a","Tint","#ff3d81"),N("m","Strength %",60)],each((d,i,v)=>{const t=lm(d,i)/255,A=hx(v.a);for(let c=0;c<3;c++)d[i+c]=d[i+c]*(1-v.m/100)+A[c]*t*2*v.m/100})),
"hue-shift":px([N("a","Degrees",90)],each((d,i,v)=>{const r=v.a*Math.PI/180,C=Math.cos(r),s=Math.sin(r),[R,G,B]=[d[i],d[i+1],d[i+2]];d[i]=R*(.213+C*.787-s*.213)+G*(.715-C*.715-s*.715)+B*(.072-C*.072+s*.928);d[i+1]=R*(.213-C*.213+s*.143)+G*(.715+C*.285+s*.14)+B*(.072-C*.072-s*.283);d[i+2]=R*(.213-C*.213-s*.787)+G*(.715-C*.715+s*.715)+B*(.072+C*.928+s*.072)})),
"gamma-correction":px([N("g","Gamma (1 = none)",1.4)],each((d,i,v)=>{for(let c=0;c<3;c++)d[i+c]=255*(d[i+c]/255)**(1/v.g)})),
"vignette-effect":px([N("s","Strength %",70)],each((d,i,v,w,h)=>{const p=i/4,x=(p%w-w/2)/(w/2),y=((p/w|0)-h/2)/(h/2),k=1-v.s/100*Math.min(1,(x*x+y*y)/2);for(let c=0;c<3;c++)d[i+c]*=k})),
"film-grain":px([N("a","Amount",30)],each((d,i,v)=>{const n=(Math.random()-.5)*v.a*2;for(let c=0;c<3;c++)d[i+c]+=n})),
"remove-white-background":px([N("t","White cutoff (0-255)",235)],each((d,i,v)=>{const m=Math.min(d[i],d[i+1],d[i+2]);if(m>v.t)d[i+3]=0;else if(m>v.t-30)d[i+3]*=(v.t-m)/30})),
"remove-background":px([N("t","Tolerance",40)],(d,w,h,v)=>{const[r,g,b]=d;for(let i=0;i<d.length;i+=4)if(Math.hypot(d[i]-r,d[i+1]-g,d[i+2]-b)<v.t)d[i+3]=0}),
"green-screen-remover":px([N("t","Tolerance",40)],each((d,i,v)=>{if(d[i+1]>d[i]+v.t&&d[i+1]>d[i+2]+v.t){d[i+3]=0}})),
"sharpen-image":px([],kern([0,-1,0,-1,5,-1,0,-1,0])),"emboss-image":px([],kern([-2,-1,0,-1,1,1,0,1,2],128)),
"edge-detection":px([],(d,w,h)=>{each((a,i)=>{a[i]=a[i+1]=a[i+2]=lm(a,i)})(d);kern([-1,-1,-1,-1,8,-1,-1,-1,-1])(d,w,h)})});
/* blur and pixelate */
const small=(bm,f,smooth)=>{const c=cv(bm.width,bm.height),s=cv(bm.width/f,bm.height/f);s.getContext("2d").drawImage(bm,0,0,s.width,s.height);const x=c.getContext("2d");x.imageSmoothingEnabled=smooth;x.drawImage(s,0,0,c.width,c.height);return png(c)};
Object.assign(I,{"blur-image":img([N("r","Strength",6)],(bm,v)=>small(bm,Math.max(1,v.r),true)),"image-pixelate":img([N("b","Block size (px)",12)],(bm,v)=>small(bm,Math.max(1,v.b),false))});
I["pixel-art-maker"]=I["image-pixelate"];
/* geometry */
const crop=(bm,v)=>{const[a,b]=v.r.split(":").map(Number),t=a/b;let w=bm.width,h=w/t;if(h>bm.height){h=bm.height;w=h*t}const c=cv(w,h);c.getContext("2d").drawImage(bm,(bm.width-w)/2,(bm.height-h)/2,w,h,0,0,c.width,c.height);return png(c)};
I["image-crop"]=img([S("r","Aspect ratio","1:1",["1:1","4:5","3:2","16:9","9:16"])],crop);
I["circle-crop"]=img([N("z","Size (px)",512)],(bm,v)=>{const m=Math.min(bm.width,bm.height),c=cv(v.z,v.z),x=c.getContext("2d");x.beginPath();x.arc(v.z/2,v.z/2,v.z/2,0,7);x.clip();x.drawImage(bm,(bm.width-m)/2,(bm.height-m)/2,m,m,0,0,v.z,v.z);return png(c)});
I["rounded-corners"]=img([N("r","Radius (px)",40)],(bm,v)=>{const c=cv(bm.width,bm.height),x=c.getContext("2d");x.beginPath();x.roundRect(0,0,c.width,c.height,v.r);x.clip();x.drawImage(bm,0,0);return png(c)});
I["image-border"]=img([N("b","Border (px)",24),S("c","Color","#ffffff")],(bm,v)=>{const c=cv(bm.width+2*v.b,bm.height+2*v.b),x=c.getContext("2d");x.fillStyle=v.c;x.fillRect(0,0,c.width,c.height);x.drawImage(bm,v.b,v.b);return png(c)});
/* text on images */
I["add-text-to-image"]=img([S("t","Text","Your text"),N("z","Size (% of width)",8),S("c","Color","#ffffff"),S("p","Position","bottom",["top","center","bottom"])],(bm,v)=>{const[c,x]=draw(bm,bm.width,bm.height,"image/png"),s=c.width*v.z/100;wt(x,v.t,c.width/2,v.p=="top"?s:v.p=="center"?c.height/2:c.height-s,s,v.c,"#000");return png(c)});
I["meme-generator"]=img([S("t","Top text","WHEN IT WORKS"),S("b","Bottom text","FIRST TRY")],(bm,v)=>{const[c,x]=draw(bm,bm.width,bm.height,"image/png"),s=c.width*.09;wt(x,v.t.toUpperCase(),c.width/2,s,s,"#fff","#000");wt(x,v.b.toUpperCase(),c.width/2,c.height-s,s,"#fff","#000");return png(c)});
I["image-watermark"]=img([S("t","Text","© piclabs"),N("z","Size (% of width)",5),N("o","Opacity %",50)],(bm,v)=>{const[c,x]=draw(bm,bm.width,bm.height,"image/png"),s=c.width*v.z/100;x.globalAlpha=v.o/100;wt(x,v.t,c.width-x.measureText(v.t).width/2-s,c.height-s,s,"#fff","#000");return png(c)});
I["add-caption"]=img([S("t","Caption","Caption"),S("p","Bar position","below",["above","below"]),S("c","Bar color","#ffffff")],(bm,v)=>{const s=bm.width*.05,bar=s*2.2,c=cv(bm.width,bm.height+bar),x=c.getContext("2d"),y=v.p=="above"?bar:0;x.fillStyle=v.c;x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,y);wt(x,v.t,c.width/2,v.p=="above"?bar/2:bm.height+bar/2,s,"#111");return png(c)});
/* re-encode, aliases */
I["remove-metadata"]=I["exif-remover"]=img([S("t","Save as","jpeg",["jpeg","png"]),N("q","Quality",95)],(bm,v)=>{const m="image/"+v.t;return{c:draw(bm,bm.width,bm.height,m)[0],mime:m,ext:v.t=="jpeg"?"jpg":"png"}});
I["image-optimizer"]=img([N("q","Quality",80)],bm=>({c:draw(bm,bm.width,bm.height,"image/webp")[0],mime:"image/webp",ext:"webp"}));
for(const[a,b]of[["batch-resize","image-resize"],["batch-convert","image-convert"],["batch-compress","image-compress"],["batch-rotate","image-rotate"],["batch-crop","image-crop"],["batch-images","image-compress"],["image-transform","image-rotate"]])I[a]=I[b];
/* multi-image tools */
})();
