/* piclabs tools - loads only the code a page needs, in as few round trips as possible */
(()=>{
"use strict";
const slug=new URLSearchParams(location.search).get("t")||((document.querySelector('meta[name="pl-tool"]')||{}).content)||"";
const ALL=["tools-impl.js","tools-impl-2.js","tools-impl-3.js","tools-impl-4.js","tools-impl-5.js","tools-impl-6.js","tools-impl-7.js","tools-impl-8.js","tools-impl-9.js","tools-impl-10.js","tools-impl-11.js","fonts/reshaper.js","fonts/arabic.js","fonts/embed.js","tools-impl-12.js","tools-impl-13.js","tools-impl-14.js","tools-impl-15.js","tools-impl-16.js","tools-impl-18.js","tools-impl-19.js","tools-impl-20.js","tools-impl-21.js","tools-impl-22.js","tools-impl-23.js","tools-impl-24.js","tools-impl-25.js","tools-impl-26.js","tools-impl-27.js","tools-impl-41.js","tools-impl-42.js","tools-impl-43.js","tools-impl-45.js","tools-impl-47.js","tools-impl-48.js","tools-impl-53.js","tools-impl-60.js","tools-impl-61.js","tools-impl-62.js","tools-impl-64.js","tools-impl-63.js","tools-impl-65.js","tools-impl-66.js","tools-impl-67.js"];
const VER="?v="+((window.PLSET&&window.PLSET.build)||"1");
const ld=src=>new Promise((res,rej)=>{const s=document.createElement("script");s.src="/"+src+(src.indexOf("?")<0?VER:"");s.onload=()=>res(src);s.onerror=()=>rej(new Error("failed "+src));document.body.append(s)});
const all=ss=>Promise.all(ss.map(s=>ld(s)));
(async()=>{
  await all(["tools.js","arabic-text.js","tools-impl.js","toolmap.js"]);
  const b=(window.IMPLMAP||{})[slug];
  const deps=(window.IMPLDEPS||{})[b]||[];
  let failed=false;
  try{
    await all([...deps,...(b&&b!=="tools-impl.js"?[b]:[])]);
  }catch(e){
    failed=true;
    console.warn(e.message,"- loading every batch instead");
    await all(ALL).catch(()=>{});
  }
  if(b&&b!=="tools-impl.js"&&!(window.IMPL&&window.IMPL[slug])){
    const ok=await all(ALL).then(()=>true).catch(()=>false);
    if(!ok)failed=true;
  }
  window.PL_LOAD_FAILED=failed;
  await ld("pick.js");
  await ld("textstudio.js");
  await ld("app.js");
  await ld("imgflow.js");
  await ld("proskin.js");
})().catch(e=>{console.error(e);window.PL_LOAD_FAILED=true;ld("pick.js");ld("app.js");ld("imgflow.js");ld("proskin.js")});
})();
