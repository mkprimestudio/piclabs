/* piclabs tools - embeds the Arabic font in a pdf-lib document (shared by every PDF tool) */
(()=>{
"use strict";
if(window.ensureArFont)return;
const loadJS=(url,name)=>new Promise((res,rej)=>{
  if(window[name])return res(window[name]);
  const s=document.createElement("script");s.src=url;
  s.onload=()=>window[name]?res(window[name]):rej(Error("Could not load the font engine."));
  s.onerror=()=>rej(Error("Could not load the font engine. Check your connection and try again."));
  document.head.append(s);
});
let arKitLoaded=null,arBytesCache=null;
window.ensureArFont=async(outDoc)=>{
 if(!arKitLoaded){await loadJS("https://cdn.jsdelivr.net/npm/@pdf-lib/fontkit@1.1.1/dist/fontkit.umd.min.js","fontkit");arKitLoaded=window.fontkit}
 try{outDoc.registerFontkit(arKitLoaded)}catch(_){}
 if(!arBytesCache)arBytesCache=await (await fetch("/fonts/NotoNaskhArabic-Regular.ttf")).arrayBuffer();
 return await outDoc.embedFont(arBytesCache,{subset:false});
};
})();
