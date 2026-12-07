/* piclabs tools - "studio" skin for the image tools.
   Dark canvas, the picture as the hero, slider-style controls and a round icon
   strip at the bottom. Pure presentation: it only adds classes, styles and a
   strip that re-uses the tool's own controls and buttons, so nothing the tool
   does can change. */
(()=>{
"use strict";
if(window.PLPRO)return;
const slug=(new URLSearchParams(location.search).get("t")||"").toLowerCase();
if(!/^(image-|photo-)/.test(slug))return;
/* the text/data tools in the image family keep their own panel: a dark canvas
   and a dark text box inside their light card read as two designs fighting */
if(/^(image-to-text|image-to-base64|image-to-ascii|image-metadata|image-dimensions|add-text-to-image|image-watermark|add-caption|meme-generator)$/.test(slug))return;
const ar=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(en,arx)=>typeof PLT==="function"?PLT(en,arx):(ar()?arx:en);
document.body.classList.add("pl-pro");

const css=`
body.pl-pro #stage{background:#121317;border:1px solid #23252b;border-radius:20px;padding:14px;color:#f2f3f5;box-shadow:0 22px 48px rgba(0,0,0,.45);box-shadow:0 22px 48px rgba(0,0,0,.45)}
body.pl-pro #stage>label:first-of-type{display:inline-flex;align-items:center;gap:9px;background:#1d1f26;border:1px solid #31343d;border-radius:999px;padding:11px 18px;color:#f2f3f5;font:600 13.5px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer}
body.pl-pro #stage>label:first-of-type:hover{border-color:#4a4f5c}
body.pl-pro #stage>label:first-of-type input[type=file]{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
body.pl-pro #stage>label:first-of-type::before{content:"";width:16px;height:16px;flex:none;background:currentColor;-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'><path d='M12 16V4m0 0L7 9m5-5 5 5'/><path d='M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'/></svg>") center/contain no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'><path d='M12 16V4m0 0L7 9m5-5 5 5'/><path d='M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2'/></svg>") center/contain no-repeat}
body.pl-pro #stage .pl-if-mini{display:grid;justify-items:center;gap:10px;margin:12px 0 0;padding:20px 14px 16px;background:#0b0c0e;border:1px solid #22242a;border-radius:16px;text-align:center}
body.pl-pro #stage .pl-if-mini img{width:auto;max-width:100%;height:auto;max-height:38vh;border-radius:10px;background:transparent;box-shadow:0 14px 34px rgba(0,0,0,.55)}
body.pl-pro #stage .pl-if-mini .pl-if-meta{text-align:center;color:#8b9099;font:500 12.5px/1.5 var(--font-ui,system-ui,sans-serif)}
body.pl-pro #stage .pl-if-mini .pl-if-meta b{color:#f2f3f5;text-align:center;font:600 13px/1.4 var(--font-ui,system-ui,sans-serif);max-width:100%}
body.pl-pro #stage .grid{display:grid;gap:12px;margin:14px 0 0}
body.pl-pro #stage .grid label{display:grid;gap:7px;color:#8b9099;font:700 10.5px/1 var(--font-ui,system-ui,sans-serif);letter-spacing:.09em;text-transform:uppercase}
body.pl-pro #stage select, body.pl-pro #stage input[type=number], body.pl-pro #stage input[type=text], body.pl-pro #stage textarea{width:100%;box-sizing:border-box;background:#1a1c22;color:#f2f3f5;border:1px solid #31343d;border-radius:12px;padding:13px 14px;font:600 14px/1.25 var(--font-ui,system-ui,sans-serif);appearance:none;-webkit-appearance:none}
body.pl-pro #stage select{background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238b9099' stroke-width='2.4' stroke-linecap='round'><path d='m6 9 6 6 6-6'/></svg>");background-repeat:no-repeat;background-position:right 14px center;background-size:16px;padding-right:40px}
body.pl-pro[dir=rtl] #stage select, html[lang=ar] body.pl-pro #stage select{background-position:left 14px center;padding-right:14px;padding-left:40px}
body.pl-pro #stage input[type=range]{-webkit-appearance:none;appearance:none;width:100%;height:28px;background:transparent;margin:0;border:0;padding:0;box-shadow:none}
body.pl-pro #stage input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:999px;background:#343741}
body.pl-pro #stage input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:22px;height:22px;margin-top:-9px;border-radius:50%;background:#fff;border:0;box-shadow:0 2px 8px rgba(0,0,0,.6)}
body.pl-pro #stage input[type=range]::-moz-range-track{height:4px;border-radius:999px;background:#343741}
body.pl-pro #stage input[type=range]::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.6)}
body.pl-pro #stage button{background:#1d1f26;color:#f2f3f5;border:1px solid #31343d;border-radius:13px;padding:12px 18px;font:700 14px/1 var(--font-ui,system-ui,sans-serif);cursor:pointer}
body.pl-pro #stage>button, body.pl-pro #stage #go, body.pl-pro #stage #apply, body.pl-pro #stage #run{display:block;width:100%;margin-top:14px;background:#3d6bff;border-color:#3d6bff;color:#fff;padding:15px 18px;font-size:15px;box-shadow:0 12px 26px rgba(61,107,255,.3)}
body.pl-pro #stage>button:active{transform:translateY(1px)}
body.pl-pro #stage:has(.pl-if) .pl-if-mini{display:none}
body.pl-pro #stage .pl-if{background:#121317;border:1px solid #23252b;border-radius:18px;margin-top:14px}
body.pl-pro #stage .pl-if-head{background:#15171c;border-bottom:1px solid #23252b;color:#8b9099;font-size:11.5px;letter-spacing:.02em};flex-wrap:wrap;gap:2px 10px}
body.pl-pro #stage .pl-if-head>span:first-child{flex:1 1 auto;min-width:0}
body.pl-pro #stage .pl-if-head>span:last-child{max-width:100%;flex:0 0 100%;text-align:start}
body.pl-pro #stage .pl-if-head>span:last-child{color:#f2f3f5;text-transform:none;letter-spacing:0}
body.pl-pro #stage .pl-if-frame{background:#08090b}
body.pl-pro #stage .pl-if-bar{background:#15171c;border-top:1px solid #23252b}
body.pl-pro #stage .pl-if-tag{color:#8b9099}
body.pl-pro #stage .pl-if-tabs button{background:#1d1f26;border:1px solid #31343d;color:#dfe2e7;padding:8px 14px}
body.pl-pro #stage .pl-if-tabs button[aria-pressed=true]{background:#3d6bff;border-color:#3d6bff;color:#fff}
body.pl-pro #stage .pl-if-bar input[type=range]{-webkit-appearance:none;appearance:none;height:26px;background:transparent}
body.pl-pro #stage .pl-if-bar input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:999px;background:#343741}
body.pl-pro #stage .pl-if-bar input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-9px;border-radius:50%;background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.6)}
body.pl-pro #stage .outs a, body.pl-pro #stage a[download]{display:flex;align-items:center;gap:10px;margin-top:9px;background:#1a1c22;border:1px solid #31343d;border-radius:13px;padding:14px 16px;color:#f2f3f5;font:600 13.5px/1.3 var(--font-ui,system-ui,sans-serif);text-decoration:none}
body.pl-pro #stage .outs a::before, body.pl-pro #stage a[download]::before{content:"";width:17px;height:17px;flex:none;background:#7f9cff;-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'><path d='M12 4v12m0 0 5-5m-5 5-5-5'/><path d='M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1'/></svg>") center/contain no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.2' stroke-linecap='round'><path d='M12 4v12m0 0 5-5m-5 5-5-5'/><path d='M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1'/></svg>") center/contain no-repeat}
body.pl-pro #stage dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:14px 0 0;color:#e9ebef}
body.pl-pro #stage dl dt{color:#8b9099;font:600 11.5px/1.5 var(--font-ui,system-ui,sans-serif);text-transform:uppercase;letter-spacing:.06em}
body.pl-pro #stage dl dd{margin:0;color:#f2f3f5;font:600 13.5px/1.5 var(--font-ui,system-ui,sans-serif)}
body.pl-pro #stage #pv:empty, body.pl-pro #stage #out:empty{display:none}
body.pl-pro #stage .pl-strip{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0;padding:0}
body.pl-pro #stage .pl-strip::-webkit-scrollbar{display:none}
body.pl-pro #stage .pl-strip button{display:grid;justify-items:center;gap:6px;flex:none;width:52px;background:transparent;border:0;padding:0;color:#8b9099;cursor:pointer}
body.pl-pro #stage .pl-strip .pl-strip-ic{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#1d1f26;border:1px solid #31343d;color:#e9ebef}
body.pl-pro #stage .pl-strip button:hover .pl-strip-ic{border-color:#4a4f5c;color:#fff}
body.pl-pro #stage .pl-strip button[data-on=true] .pl-strip-ic{background:#3d6bff;border-color:#3d6bff;color:#fff}
body.pl-pro #stage .pl-strip .pl-strip-lb{font:600 9px/1.1 var(--font-ui,system-ui,sans-serif);letter-spacing:0;max-width:52px;white-space:nowrap;text-align:center}
body.pl-pro #stage .pl-strip svg{width:19px;height:19px;display:block}
body.pl-pro #stage .pl-flash{outline:2px solid #3d6bff;outline-offset:3px;border-radius:12px;transition:outline-color .2s}
`;
const style=document.createElement("style");style.id="pl-pro-css";style.textContent=css;document.head.append(style);

const ICON={
 sliders:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M4 7h9M17 7h3M4 17h3M11 17h9'/><circle cx='15' cy='7' r='2'/><circle cx='9' cy='17' r='2'/></svg>",
 hash:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M5 9h14M5 15h14M10 4 8 20M16 4l-2 16'/></svg>",
 drop:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M12 3s6 6.5 6 10.5A6 6 0 0 1 6 13.5C6 9.5 12 3 12 3z'/></svg>",
 toggle:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><rect x='3' y='8' width='18' height='8' rx='4'/><circle cx='16' cy='12' r='2.2'/></svg>",
 text:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M4 6h16M4 12h10M4 18h13'/></svg>",
 play:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M7 4.5v15l13-7.5z'/></svg>",
 down:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M12 4v12m0 0 5-5m-5 5-5-5'/><path d='M4 18v1a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1'/></svg>",
 brush:"<svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 20s1-4 3-6l7-7 3 3-7 7c-2 2-6 3-6 3z'/><path d='m15 6 3-3 3 3-3 3'/></svg>"
};
/* a strip label has to fit under a 48px circle, so drop the bracket detail
   ("Size (% of width)" -> "Size") and keep only the first word when the
   setting name is long. If it still does not fit, the label goes and the
   icon carries the aria-label. */
const short=s=>{
 let x=String(s||"").replace(/\([^)]*\)/g," ").replace(/[%٪]/g," ").replace(/\s+/g," ").trim();
 if(!x)return "";
 if(x.length>10){const w=x.split(" ")[0];x=w.length<=10?w:""}
 return x;
};
const iconFor=el=>{
 if(!el)return ICON.sliders;
 if(el.tagName==="SELECT")return ICON.sliders;
 const t=(el.type||"").toLowerCase();
 if(t==="range")return ICON.sliders;
 if(t==="number")return ICON.hash;
 if(t==="color")return ICON.drop;
 if(t==="checkbox")return ICON.toggle;
 if(t==="text"||el.tagName==="TEXTAREA")return ICON.text;
 return ICON.brush;
};

const stage=()=>document.getElementById("stage");
/* numeric settings that behave like a slider (opacity, block size, quality...)
   get a real range next to the number, kept in sync both ways. Widths in pixels
   are left alone. */
const addSlider=n=>{
 if(n.__plr)return;n.__plr=1;
 const v=parseFloat(n.value);if(!isFinite(v))return;
 const mn=n.min!==""?parseFloat(n.min):null,mx=n.max!==""?parseFloat(n.max):null;
 if(!(mn!==null&&mx!==null)&&v>50)return;
 const lo=mn!==null?mn:0,hi=mx!==null?mx:(v<=10?50:100);
 if(!(hi>lo))return;
 const r=document.createElement("input");r.type="range";r.className="pl-range";
 r.min=String(lo);r.max=String(hi);r.step=n.step&&n.step!=="any"?n.step:(hi-lo<=20?"0.5":"1");r.value=String(Math.min(hi,Math.max(lo,v)));
 r.setAttribute("aria-label",n.getAttribute("aria-label")||n.name||"");
 r.addEventListener("input",()=>{n.value=r.value;n.dispatchEvent(new Event("input",{bubbles:true}));n.dispatchEvent(new Event("change",{bubbles:true}))});
 n.addEventListener("input",()=>{r.value=n.value});
 n.insertAdjacentElement("afterend",r);
};
let strip=null,busy=null,sig="",builds=0;
const build=()=>{
 const s=stage();if(!s)return;
 /* The round icon strip used to mirror the tool's own settings and its main button as a
    second toolbar floating under the real one; on a tool like the image compressor that
    read as a duplicate set of controls, and the labels it copied were taken from the
    English text nodes so one of them stayed English inside the Arabic page. The controls
    it copied are already on screen, so the strip is gone. The numeric sliders below stay. */
 if(strip&&strip.isConnected)strip.remove();
 strip=null;
 [...s.querySelectorAll(".grid input[type=number]")].forEach(addSlider);
};
const refresh=()=>{clearTimeout(busy);busy=setTimeout(build,220)};
const start=()=>{
 const s=stage();if(!s)return;
 build();
 const mo=new MutationObserver(refresh);mo.observe(s,{childList:true,subtree:true});
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);
else start();
window.PLPRO={build,get builds(){return builds}};
})();
