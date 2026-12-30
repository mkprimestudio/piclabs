/* piclabs tools - shared image workflow:
   the picked image shows up straight away, and the result is shown against it with a drag
   slider so the change is visible instead of only downloadable. Pure DOM layer: no tool
   implementation is touched, so nothing can regress. */
(()=>{
"use strict";
if(window.PLIMGFLOW)return;
const _slug=(new URLSearchParams(location.search).get("t")||"").toLowerCase();
if(/^(add-text-to-image|image-watermark|add-caption|meme-generator)$/.test(_slug))return;
const lang=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(en,ar)=>typeof PLT==="function"?PLT(en,ar):(lang()?ar:en);
const css=`
#stage .pl-if{margin:14px 0 0;border:1px solid var(--line,#e2ded4);border-radius:14px;overflow:hidden;background:var(--panel,#fff)}
#stage .pl-if-head{display:flex;flex-wrap:nowrap;justify-content:space-between;gap:10px;align-items:center;padding:9px 12px;font:600 12.5px/1.35 var(--font-ui,system-ui,sans-serif);color:var(--mute,#6b6b6b);border-bottom:1px solid var(--line,#ece8df)}
#stage .pl-if-head>span:first-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#stage .pl-if-head>span:last-child{max-width:58%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr;text-align:end}
#stage .pl-if-frame{position:relative;background:#0f1115;line-height:0;touch-action:pan-y}
#stage .pl-if-frame.pl-if-fit{display:block;line-height:0}
#stage .pl-if-div{position:absolute;top:0;bottom:0;width:2px;background:rgba(255,255,255,.92);box-shadow:0 0 6px rgba(0,0,0,.45);pointer-events:none;z-index:3}
#stage .pl-if-div::after{content:"";position:absolute;top:50%;left:50%;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.5)}
#stage .pl-if-frame>img{display:block;width:100%;height:auto}
#stage .pl-if-top{position:absolute;top:0;bottom:0;left:0;overflow:hidden;will-change:width}
#stage .pl-if-top>img{position:absolute;top:0;left:0;height:100%;width:100%;object-fit:cover;max-width:none}
#stage .pl-if-bar{display:flex;align-items:center;flex-wrap:wrap;gap:10px;padding:8px 12px;border-top:1px solid var(--line,#ece8df)}
#stage .pl-if-bar .pl-if-tag{min-width:0;overflow:hidden;text-overflow:ellipsis;direction:ltr}
#stage .pl-if-bar input[type=range]{flex:1;min-width:0;accent-color:var(--accent,#2b4eff);margin:0}
#stage .pl-if-tag{font:600 11.5px/1 var(--font-ui,system-ui,sans-serif);color:var(--mute,#6b6b6b);white-space:nowrap}
#stage .pl-if-tabs{display:flex;gap:6px}
#stage .pl-if-tabs button{font:600 12px/1 var(--font-ui,system-ui,sans-serif);padding:7px 12px;border-radius:999px;border:1px solid var(--line,#ddd8cd);background:transparent;color:inherit;cursor:pointer}
#stage .pl-if-tabs button[aria-pressed=true]{background:var(--accent,#2b4eff);border-color:var(--accent,#2b4eff);color:#fff}
#stage .pl-if-mini{display:flex;gap:10px;align-items:center;margin:10px 0 0;padding:9px;border:1px solid var(--line,#e2ded4);border-radius:12px;background:var(--panel,#fff)}
#stage .pl-if-mini img{width:58px;height:58px;object-fit:cover;border-radius:8px;flex:none;background:#eee}
#stage .pl-if-meta{font:500 12.5px/1.45 var(--font-ui,system-ui,sans-serif);color:var(--mute,#6b6b6b);min-width:0}
#stage .pl-if-meta b{display:block;color:var(--ink,#151515);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr;text-align:start}
`;
const style=document.createElement("style");style.textContent=css;document.head.append(style);

const stage=()=>document.getElementById("stage");
let origURL=null,origFile=null,mini=null,panel=null,lastKey="";

const kb=n=>n<1024?n+" B":n<1024*1024?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
const dims=url=>new Promise(res=>{const i=new Image();i.onload=()=>res({w:i.naturalWidth,h:i.naturalHeight});i.onerror=()=>res(null);i.src=url});

const showMini=file=>{
 if(mini)mini.remove();
 const url=URL.createObjectURL(file);
 if(origURL)URL.revokeObjectURL(origURL);
 origURL=url;origFile=file;
 mini=document.createElement("div");mini.className="pl-if-mini";
 const im=document.createElement("img");im.src=url;im.alt="";
 const meta=document.createElement("div");meta.className="pl-if-meta";
 const name=document.createElement("b");name.textContent=file.name;
 const info=document.createElement("span");info.textContent=kb(file.size);
 meta.append(name,info);mini.append(im,meta);
 const many=file.__count||1;
 dims(url).then(d=>{if(d&&mini)info.textContent=`${d.w} × ${d.h} · ${kb(file.size)}${many>1?` · ${many} ${T("images","صور")}`:""}`});
 const host=document.querySelector("#stage .stage,#stage");
 const anchor=document.querySelector("#stage label:has(input[type=file])")||document.querySelector("#stage input[type=file]");
 if(anchor){
  const box=anchor.closest("label")||anchor;
  box.insertAdjacentElement("afterend",mini);
 }else if(host)host.prepend(mini);
};

const build=async(resultURL,resultLabel)=>{
 const s=stage();if(!s||!origURL)return;
 const key=resultURL+"|"+origURL;
 if(key===lastKey)return;
 lastKey=key;
 const [a,b]=await Promise.all([dims(origURL),dims(resultURL)]);
 if(!a||!b)return;
 if(panel)panel.remove();
 panel=document.createElement("div");panel.className="pl-if";
 /* a drag that starts on the comparison belongs to the comparison: never let it reach the
    tool's drop zone, which would re-add the file and re-run the tool */
 ["dragenter","dragover"].forEach(ev=>panel.addEventListener(ev,e=>{e.preventDefault();e.stopPropagation()}));
 panel.addEventListener("drop",e=>{e.preventDefault();e.stopPropagation()});
 const head=document.createElement("div");head.className="pl-if-head";
 const t1=document.createElement("span");t1.textContent=T("Before and after","قبل وبعد");
 const t2=document.createElement("span");t2.textContent=resultLabel||"";
 head.append(t1,t2);
 const frame=document.createElement("div");frame.className="pl-if-frame";
 const base=document.createElement("img");base.src=origURL;base.alt="";base.draggable=false;
 const top=document.createElement("div");top.className="pl-if-top";
 const timg=document.createElement("img");timg.src=resultURL;timg.alt="";timg.draggable=false;
 top.append(timg);frame.append(base,top);
 const bar=document.createElement("div");bar.className="pl-if-bar";
 const same=Math.abs(a.w/a.h-b.w/b.h)<0.03;
 if(same){
  const before=document.createElement("span");before.className="pl-if-tag";before.textContent=T("Before","قبل");
  const r=document.createElement("input");r.type="range";r.min="0";r.max="100";r.value="100";r.setAttribute("aria-label",T("Compare before and after","قارن قبل وبعد"));
  const after=document.createElement("span");after.className="pl-if-tag";after.textContent=T("After","بعد");
  const div=document.createElement("div");div.className="pl-if-div";frame.append(div);
  const apply=v=>{
   top.style.width=v+"%";
   if(lang()){top.style.left="auto";top.style.right="0";timg.style.left="auto";timg.style.right="0";div.style.left="auto";div.style.right=v+"%"}
   else{top.style.right="auto";top.style.left="0";timg.style.left="0";timg.style.right="auto";div.style.right="auto";div.style.left=v+"%"}
  };
  r.addEventListener("input",()=>apply(+r.value));
  apply(100);
  /* the white handle sits on the image, so the image itself has to move the divider:
     a horizontal drag anywhere on the frame sets the split (touch-action:pan-y keeps
     vertical scrolling working) */
  frame.style.cursor="ew-resize";
  let pd=null;
  const setFrom=x=>{const b=frame.getBoundingClientRect();let p=Math.round((x-b.left)/b.width*100);p=Math.max(0,Math.min(100,p));if(lang())p=100-p;r.value=String(p);apply(p)};
  frame.addEventListener("pointerdown",e=>{pd={x:e.clientX,y:e.clientY,on:false}});
  frame.addEventListener("pointermove",e=>{if(!pd)return;const dx=e.clientX-pd.x,dy=e.clientY-pd.y;
   if(!pd.on){if(Math.abs(dx)<5)return;if(Math.abs(dx)<=Math.abs(dy))return;pd.on=true}
   e.preventDefault();setFrom(e.clientX)});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>frame.addEventListener(ev,()=>{pd=null}));
  bar.append(before,r,after);
 }else{
  const tabs=document.createElement("div");tabs.className="pl-if-tabs";
  const mkBtn=(label,showAfter)=>{
   const btn=document.createElement("button");btn.type="button";btn.textContent=label;
   btn.setAttribute("aria-pressed",String(showAfter));
   btn.addEventListener("click",()=>{
    timg.src=showAfter?resultURL:origURL;
    [...tabs.children].forEach(c=>c.setAttribute("aria-pressed",String(c===btn)));
   });
   return btn;
  };
  const b1=mkBtn(T("Before","قبل"),false),b2=mkBtn(T("After","بعد"),true);
  tabs.append(b1,b2);
  /* different shapes: give the frame the result's shape so the whole result is visible,
     and letterbox whichever image does not match it */
  frame.classList.add("pl-if-fit");
  frame.style.aspectRatio=b.w+"/"+b.h;
  base.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain";
  top.style.cssText="position:absolute;inset:0;width:100%;overflow:hidden";
  timg.style.objectFit="contain";
  timg.src=resultURL;
  const note=document.createElement("span");note.className="pl-if-tag";note.textContent=`${a.w}×${a.h} → ${b.w}×${b.h}`;
  bar.append(tabs,note);
 }
 panel.append(head,frame,bar);
 const out=document.getElementById("out")||document.querySelector("#stage .outs");
 if(out&&out.parentElement)out.insertAdjacentElement("beforebegin",panel);
 else s.append(panel);
};

/* find whatever the tool just produced: a canvas, an <img> with a blob/data source, or a
   download link that points at an image */
let pending=null;
const scan=()=>{
 const s=stage();if(!s||!origURL)return;
 const own=el=>el.closest(".pl-if")||el.closest(".pl-if-mini");
 const cvs=[...s.querySelectorAll("canvas")].filter(c=>!own(c));
 if(cvs.length){
  const c=cvs[cvs.length-1];
  if(c.width&&c.height){
   if(c.__plflow===lastKey)return;
   try{c.toBlob(bl=>{if(!bl)return;const u=URL.createObjectURL(bl);c.__plflow=lastKey;build(u,`${c.width}×${c.height}`)})}catch(e){}
   return;
  }
 }
 const imgs=[...s.querySelectorAll("img")].filter(i=>!own(i)&&/^(blob:|data:image)/.test(i.src));
 if(imgs.length){const im=imgs[imgs.length-1];if(im.src!==lastKey.split("|")[0])build(im.src,`${im.naturalWidth}×${im.naturalHeight}`);return}
 const links=[...s.querySelectorAll("a[download]")].filter(a=>!own(a)&&/\.(png|jpe?g|webp|gif|avif)(\?|$)/i.test(a.download||a.href)&&/^blob:/.test(a.href));
 if(links.length){const a=links[links.length-1];build(a.href,a.download||"")}
};
const kick=()=>{clearTimeout(pending);pending=setTimeout(scan,140)};
/* some tools only produce their result behind a button. If nothing showed up on its own,
   press that button for the user once, and keep doing it when a setting changes - but only
   for tools that needed it, so tools with their own live pipeline are never run twice. */
let autoMode=false,autoT=null,autoT2=null;
const primary=()=>{const s=stage();if(!s)return null;
 const named=s.querySelector("#go,#run,#apply,#start");
 if(named&&!named.disabled)return named;
 return [...s.querySelectorAll("button")].find(b=>!b.disabled&&/^(apply|process|run|split|convert|generate|make|start|resize|crop)$/i.test((b.textContent||"").trim()))||null};
const autoClick=()=>{const b=primary();if(b){autoMode=true;b.click()}};
const hasResult=()=>{const s=stage();if(!s)return false;const own=el=>el.closest(".pl-if")||el.closest(".pl-if-mini");
 return !!(s.querySelector("canvas")&&[...s.querySelectorAll("canvas")].some(c=>!own(c)))||
  !![...s.querySelectorAll("a[download]")].some(a=>!own(a))};
document.addEventListener("input",e=>{
 if(!autoMode)return;const s=stage();if(!s||!s.contains(e.target))return;
 if(e.target.type==="file")return;
 /* the before/after slider is a control of its own: moving it must not re-run the tool
    and reset the comparison back to 100% */
 if(e.target.closest&&e.target.closest(".pl-if,.pl-if-mini"))return;
 clearTimeout(autoT2);autoT2=setTimeout(autoClick,520);
},true);

document.addEventListener("change",e=>{
 const t=e.target;
 if(!t||t.tagName!=="INPUT"||t.type!=="file")return;
 if(t.dataset&&t.dataset.noImgflow)return;
 const f=t.files&&t.files[0];
 if(!f)return;
 try{f.__count=t.files.length}catch(e){}
 if(f.type&&f.type.indexOf("image/")!==0)return;
 lastKey="";if(panel){panel.remove();panel=null}
 showMini(f);autoMode=false;
 setTimeout(()=>{scan();setTimeout(()=>{if(!hasResult())autoClick()},700)},300);
},true);

const obs=new MutationObserver(kick);
const start=()=>{const s=stage();if(s)obs.observe(s,{childList:true,subtree:true});kick()};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
else start();
window.PLIMGFLOW={scan:kick};
})();
