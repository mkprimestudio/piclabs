/* piclabs tools - batch 10: business documents, barcodes, QR and utilities */
(()=>{
const{E,form,N,fmt,m2,cv}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/octet-stream"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${b.size<1024?b.size+" B":Math.round(b.size/1024)+" KB"})`;out.append(a);return a};
const loadJS=async(url,key)=>{if(window[key])return window[key];await new Promise((ok,no)=>{const s=document.createElement("script");s.src=url;s.onload=ok;s.onerror=()=>no(Error("Could not load the engine. Check your connection."));document.head.append(s)});return window[key]};
const _isArDoc=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const _docAR={"Your company\nStreet 1, City\nVAT 000":"شركتك\nالشارع ١، المدينة\nرقم ضريبي 000","Client name\nStreet 2, City":"اسم العميل\nالشارع ٢، المدينة","Design work | 1 | 500":"تصميم | 1 | 500","Hosting | 12 | 10":"استضافة | 12 | 10","Taxi to client | 1 | 24":"تاكسي للعميل | 1 | 24","Hotel, 2 nights | 2 | 120":"فندق، ليلتين | 2 | 120","Receipts attached.":"الإيصالات مرفقة.","Thank you for your business.":"شكرًا لتعاملكم معنا.","This credit note corrects a previous invoice.":"الإشعار الدائن ده بيصحّح فاتورة سابقة."};
const _stageDoc=(el,h)=>{if(_isArDoc())for(const k in _docAR)h=h.split(k).join(_docAR[k]);stage(el,h)};
const loadQR=()=>loadJS("https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js","qrcode");
const loadBars=()=>loadJS("https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js","JsBarcode");
const money=(n,c)=>c+" "+n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,",");
/* ---------- business documents ---------- */
const doc=(el,cfg)=>{_stageDoc(el,`<div class="grid">
 <label>${cfg.fromLabel||"From"}<textarea id="from" rows="2">${E(cfg.from||"Your company\nStreet 1, City\nVAT 000")}</textarea></label>
 <label>${cfg.toLabel||"Bill to"}<textarea id="to" rows="2">${E(cfg.to||"Client name\nStreet 2, City")}</textarea></label>
 <label>${cfg.numLabel||"Number"}<input id="num" value="${E(cfg.num||"INV-0001")}"></label>
 <label>Date<input id="date" type="date" value="${new Date().toISOString().slice(0,10)}"></label>
 ${cfg.dueLabel?`<label>${cfg.dueLabel}<input id="due" type="date" value="${new Date(Date.now()+14*864e5).toISOString().slice(0,10)}"></label>`:""}
 <label>Currency<input id="cur" value="${cfg.cur||"USD"}"></label>
 <label>Tax %<input id="tax" type="number" value="0"></label>
 <label>Discount %<input id="dis" type="number" value="0"></label></div>
 <label>Items — one per line: description | qty | unit price<textarea id="items" rows="4">${E(cfg.items||"Design work | 1 | 500\nHosting | 12 | 10")}</textarea></label>
 <label>Notes<textarea id="notes" rows="2">${E(cfg.notes||"Thank you for your business.")}</textarea></label>
 <button id="go">Build ${cfg.title.toLowerCase()}</button>
 <div id="pv" style="margin-top:14px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff"></div>
 <div class="outs" id="out"></div><dl id="res"></dl>`);
 const build=()=>{const cur=$("#cur",el).value||"";const items=$("#items",el).value.split("\n").map(l=>l.trim()).filter(Boolean).map(l=>{const p=l.split("|").map(x=>x.trim());const q=parseFloat(p[1])||0,pr=parseFloat(p[2])||0;return{d:p[0]||"Item",q,pr,t:q*pr}});
  const sub=items.reduce((a,x)=>a+x.t,0);const dis=sub*(parseFloat($("#dis",el).value)||0)/100;const tax=(sub-dis)*(parseFloat($("#tax",el).value)||0)/100;const total=sub-dis+tax;
  const html=`<!doctype html><meta charset="utf-8"><title>${E(PLT(cfg.title,"فاتورة"))} ${E($("#num",el).value)}</title><body style="font:14px/1.5 -apple-system,Segoe UI,sans-serif;color:#111;max-width:720px;margin:32px auto;padding:0 20px">
   <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #111;padding-bottom:14px">
    <div><h1 style="margin:0;font-size:26px">${E(PLT(cfg.title,"فاتورة"))}</h1><div style="color:#555">${E($("#num",el).value)}</div></div>
    <div style="text-align:right;white-space:pre-line;color:#333">${E($("#from",el).value)}</div></div>
   <div style="display:flex;gap:40px;margin:20px 0"><div><b>${E(PLT(cfg.toLabel||"Bill to","فاتورة إلى"))}</b><div style="white-space:pre-line">${E($("#to",el).value)}</div></div>
    <div style="margin-left:auto;text-align:right"><div>${PLT("Date","التاريخ")}: ${E($("#date",el).value)}</div>${$("#due",el)?`<div>${E(PLT(cfg.dueLabel,"الاستحقاق"))}: ${E($("#due",el).value)}</div>`:""}</div></div>
   <table style="width:100%;border-collapse:collapse;margin-top:10px"><thead><tr style="background:#f3f4f6"><th style="text-align:left;padding:8px">${PLT("Description","الوصف")}</th><th style="padding:8px;text-align:right">${PLT("Qty","الكمية")}</th><th style="padding:8px;text-align:right">${PLT("Price","السعر")}</th><th style="padding:8px;text-align:right">${PLT("Amount","الإجمالي")}</th></tr></thead><tbody>
   ${items.map(x=>`<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${E(x.d)}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${x.q}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${money(x.pr,cur)}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${money(x.t,cur)}</td></tr>`).join("")}</tbody></table>
   <table style="margin-left:auto;margin-top:14px;min-width:260px">
    <tr><td style="padding:4px 10px">${PLT("Subtotal","المجموع الفرعي")}</td><td style="padding:4px 10px;text-align:right">${money(sub,cur)}</td></tr>
    ${dis?`<tr><td style="padding:4px 10px">${PLT("Discount","الخصم")}</td><td style="padding:4px 10px;text-align:right">−${money(dis,cur)}</td></tr>`:""}
    ${tax?`<tr><td style="padding:4px 10px">${PLT("Tax","الضريبة")}</td><td style="padding:4px 10px;text-align:right">${money(tax,cur)}</td></tr>`:""}
    <tr><td style="padding:8px 10px;border-top:2px solid #111;font-weight:700">${PLT("Total","الإجمالي")}</td><td style="padding:8px 10px;border-top:2px solid #111;text-align:right;font-weight:700">${money(total,cur)}</td></tr></table>
   <p style="margin-top:26px;color:#555;white-space:pre-line">${E($("#notes",el).value)}</p></body>`;
  const f=document.createElement("iframe");f.style.cssText="width:100%;height:520px;border:0;background:#fff";f.srcdoc=html;$("#pv",el).innerHTML="";$("#pv",el).append(f);
  $("#out",el).innerHTML="";link($("#out",el),{name:(cfg.file||"document")+"-"+$("#num",el).value+".html",bytes:new Blob([html],{type:"text/html"})});
  const pb=document.createElement("button");pb.textContent=PLTXT("Print / Save as PDF");pb.style.marginLeft="10px";pb.onclick=()=>{const w=window.open("","_blank");w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),300)};$("#out",el).append(pb);
  rows($("#res",el),[["Items",items.length],["Subtotal",money(sub,cur)],["Total",money(total,cur)]])};
 $("#go",el).onclick=build;build()};
I["invoice-generator"]=el=>doc(el,{title:"Invoice",num:"INV-0001",dueLabel:"Due",file:"invoice"});
I["credit-note"]=el=>doc(el,{title:"Credit Note",num:"CN-0001",numLabel:"Credit note no.",fromLabel:"From",toLabel:"Credit to",dueLabel:"Refund date",file:"credit-note",notes:"This credit note corrects a previous invoice."});
I["proforma-invoice"]=el=>doc(el,{title:"Proforma Invoice",num:"PI-0001",numLabel:"Proforma no.",dueLabel:"Valid until",file:"proforma-invoice",notes:"This is a proforma invoice, not a demand for payment."});
I["quote-generator"]=el=>doc(el,{title:"Quote",num:"Q-0001",numLabel:"Quote no.",toLabel:"Prepared for",dueLabel:"Valid until",file:"quote",notes:"Prices valid until the date above."});
I["purchase-order"]=el=>doc(el,{title:"Purchase Order",num:"PO-0001",numLabel:"PO number",fromLabel:"Buyer",toLabel:"Supplier",dueLabel:"Delivery by",file:"purchase-order"});
I["receipt-generator"]=el=>doc(el,{title:"Receipt",num:"R-0001",numLabel:"Receipt no.",toLabel:"Received from",file:"receipt",notes:"Paid in full. Thank you."});
I["bill-generator"]=el=>doc(el,{title:"Bill",num:"B-0001",numLabel:"Bill no.",toLabel:"Customer",file:"bill"});
I["packing-slip"]=el=>doc(el,{title:"Packing Slip",num:"PS-0001",numLabel:"Slip no.",toLabel:"Ship to",file:"packing-slip",items:"Item A | 2 | 0\nItem B | 5 | 0",notes:"No prices are shown on a packing slip. Check contents against the order."});
I["expense-report"]=el=>doc(el,{title:"Expense Report",num:"EXP-0001",numLabel:"Report no.",fromLabel:"Employee",toLabel:"Submitted to",file:"expense-report",items:"Taxi to client | 1 | 24\nHotel, 2 nights | 2 | 120",notes:"Receipts attached."});
I["invoice-hours"]=el=>{_stageDoc(el,`<div class="grid"><label>From<textarea id="from" rows="2">Your company\nStreet 1, City</textarea></label><label>Client<textarea id="to" rows="2">Client name\nStreet 2, City</textarea></label><label>Invoice no.<input id="num" value="INV-0001"></label><label>Hourly rate<input id="rate" type="number" value="50"></label><label>Currency<input id="cur" value="USD"></label><label>Tax %<input id="tax" type="number" value="0"></label></div><label>Hours — one per line: date | description | hours<textarea id="items" rows="5">2026-12-01 | Design review | 3\n2026-12-02 | Build landing page | 6</textarea></label><button id="go">Build invoice</button><div id="pv" style="margin-top:14px;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=()=>{const cur=$("#cur",el).value,rate=parseFloat($("#rate",el).value)||0;const lines=$("#items",el).value.split("\n").filter(l=>l.trim()).map(l=>{const p=l.split("|").map(x=>x.trim());return{date:p[0],d:p[1],h:parseFloat(p[2])||0}});
  const totalH=lines.reduce((a,x)=>a+x.h,0);const sub=totalH*rate;const tax=sub*(parseFloat($("#tax",el).value)||0)/100;const total=sub+tax;
  const html=`<!doctype html><meta charset="utf-8"><body style="font:14px/1.5 -apple-system,Segoe UI,sans-serif;max-width:720px;margin:32px auto;padding:0 20px">
   <h1 style="font-size:26px;margin:0 0 4px">Invoice ${E($("#num",el).value)}</h1><div style="color:#555;white-space:pre-line">${E($("#from",el).value)}</div>
   <div style="margin:18px 0;white-space:pre-line"><b>Bill to</b><br>${E($("#to",el).value)}</div>
   <table style="width:100%;border-collapse:collapse"><tr style="background:#f3f4f6"><th style="text-align:left;padding:8px">Date</th><th style="text-align:left;padding:8px">Work</th><th style="text-align:right;padding:8px">Hours</th><th style="text-align:right;padding:8px">Amount</th></tr>
   ${lines.map(l=>`<tr><td style="padding:8px;border-bottom:1px solid #e5e7eb">${E(l.date)}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb">${E(l.d)}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${l.h}</td><td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right">${money(l.h*rate,cur)}</td></tr>`).join("")}
   <tr><td colspan="2" style="padding:10px 8px;font-weight:700">Total hours ${totalH}</td><td></td><td style="padding:10px 8px;text-align:right;font-weight:700">${money(total,cur)}</td></tr></table>
   ${tax?`<p style="text-align:right;color:#555">includes tax ${money(tax,cur)}</p>`:""}</body>`;
  const f=document.createElement("iframe");f.style.cssText="width:100%;height:480px;border:0;background:#fff";f.srcdoc=html;$("#pv",el).innerHTML="";$("#pv",el).append(f);
  $("#out",el).innerHTML="";link($("#out",el),{name:"timesheet-invoice.html",bytes:new Blob([html],{type:"text/html"})});rows($("#res",el),[["Entries",lines.length],["Hours",totalH],["Total",money(total,cur)]])}}
I["revenue-calculator"]=form([N("c","Current monthly revenue",5000),N("g","Monthly growth %",8),N("m","Months ahead",12)],x=>{const rows=[];let v=x.c;for(let i=1;i<=Math.min(36,x.m);i++){v=v*(1+x.g/100);rows.push(["Month "+i,m2(v)])}return[["Projected month "+x.m,m2(v)],["Annual run rate",m2(v*12)],["Total over the period",m2(x.c*((Math.pow(1+x.g/100,x.m)-1)/(x.g/100||1)))],...rows.slice(-3)]})
const barcode=(el,cfg)=>{stage(el,`<div class="grid">${cfg.formats?`<label>Format<select id="fmt">${cfg.formats.map(f=>`<option>${f}</option>`).join("")}</select></label>`:""}<label>Value<input id="v" value="${E(cfg.value||"123456789012")}"></label><label>Width<input id="w" type="number" value="2"></label><label>Height<input id="h" type="number" value="90"></label></div><button id="go">Generate</button><div id="pv" style="margin-top:12px;background:#fff;border-radius:10px;padding:12px;display:inline-block"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const B=await loadBars();const f=cfg.formats?$("#fmt",el).value:cfg.format;const v=$("#v",el).value.trim();if(!v)throw Error("Type a value first.");
  const c=cv(10,10);$("#pv",el).innerHTML="";$("#pv",el).append(c);
  B(c,v,{format:f,width:+$("#w",el).value||2,height:+$("#h",el).value||90,displayValue:true,margin:8});
  const b=await new Promise(r=>c.toBlob(r,"image/png"));$("#out",el).innerHTML="";link($("#out",el),{name:"barcode-"+f.toLowerCase()+".png",bytes:b});
  rows($("#res",el),[["Format",f],["Value",v],["Checksum","computed by the encoder"]])}catch(e){$("#out",el).textContent=PLE(e)}}};
I["barcode-generator"]=el=>barcode(el,{formats:["CODE128","EAN13","EAN8","UPC","CODE39","ITF14","MSI","pharmacode"],value:"PICLABS-2026"});
I["ean-barcode"]=el=>barcode(el,{format:"EAN13",value:"5901234123457"});
I["upc-barcode"]=el=>barcode(el,{format:"UPC",value:"123456789012"});
const qrTool=(el,cfg)=>{stage(el,`<div class="grid">${cfg.fields.map(f=>`<label>${f.l}<input id="${f.k}" value="${E(f.v||"")}" placeholder="${E(f.p||"")}"></label>`).join("")}<label>Size<input id="sz" type="number" value="420"></label><label>Error correction<select id="ec"><option>M</option><option>L</option><option>Q</option><option>H</option></select></label></div><button id="go">Generate QR</button><div id="pv" style="margin-top:12px;background:#fff;border-radius:10px;padding:14px;display:inline-block"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const q=await loadQR();const text=cfg.build(k=>$("#"+k,el).value);
  const sz=Math.max(120,Math.min(1200,+$("#sz",el).value||420));const qr=q(0,$("#ec",el).value||"M");qr.addData(text);qr.make();
  const n=qr.getModuleCount();const scale=Math.floor(sz/(n+8));const c=cv((n+8)*scale,(n+8)*scale),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#000";
  for(let r=0;r<n;r++)for(let col=0;col<n;col++)if(qr.isDark(r,col))x.fillRect((col+4)*scale,(r+4)*scale,scale,scale);
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);const b=await new Promise(r2=>c.toBlob(r2,"image/png"));
  const svg=qr.createSvgTag({cellSize:6,margin:4});
  $("#out",el).innerHTML="";link($("#out",el),{name:"qr-code.png",bytes:b});link($("#out",el),{name:"qr-code.svg",bytes:new Blob([svg],{type:"image/svg+xml"})})}catch(e){$("#out",el).textContent=PLE(e)}}};
I["qr-generator"]=el=>qrTool(el,{fields:[{k:"t",l:"Text or URL",v:"https://piclabs.app",p:"https://…"}],build:g=>g("t")});
I["vcard-qr"]=el=>qrTool(el,{fields:[{k:"n",l:"Full name",v:"Your Name"},{k:"o",l:"Company",v:"Piclabs"},{k:"p",l:"Phone",v:"+201000000000"},{k:"e",l:"Email",v:"you@example.com"},{k:"u",l:"Website",v:"piclabs.app"}],build:g=>`BEGIN:VCARD\nVERSION:3.0\nFN:${g("n")}\nORG:${g("o")}\nTEL;TYPE=CELL:${g("p")}\nEMAIL:${g("e")}\nURL:${g("u")}\nEND:VCARD`});
I["wifi-qr"]=el=>qrTool(el,{fields:[{k:"s",l:"Network name (SSID)",v:""},{k:"p",l:"Password",v:""},{k:"t",l:"Security",v:"WPA"},{k:"h",l:"Hidden network (true/false)",v:"false"}],build:g=>`WIFI:T:${g("t")};S:${g("s")};P:${g("p")};H:${g("h")};;`});
I["qr-scanner"]=el=>{stage(el,`<label>QR image or screenshot<input type="file" id="f" accept="image/*"></label><div class="grid"><label>…or camera<select id="c"><option>off</option><option>on</option></select></label></div><div id="pv" style="margin-top:12px"></div><dl id="res"></dl><div class="outs" id="out"></div>`);
 const decode=async(img)=>{const jsQR=await loadJS("https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js","jsQR");const c=cv(img.width,img.height),x=c.getContext("2d");x.drawImage(img,0,0);
  const d=x.getImageData(0,0,c.width,c.height);const res=jsQR(d.data,c.width,c.height);if(!res)throw Error("No QR code found in this image.");return res.data};
 $("#f",el).onchange=async()=>{try{const f=$("#f",el).files[0];if(!f)return;const bm=await createImageBitmap(f);const c=cv(bm.width,bm.height);c.getContext("2d").drawImage(bm,0,0);
  $("#pv",el).innerHTML="";c.style.maxWidth="240px";$("#pv",el).append(c);const text=await decode(c);
  rows($("#res",el),[["Decoded",text],["Length",text.length]]);$("#out",el).innerHTML="";link($("#out",el),{name:"qr-result.txt",bytes:new Blob([text],{type:"text/plain"})})}catch(e){rows($("#res",el),[["Error",e.message]])}};
 $("#c",el).onchange=async()=>{if($("#c",el).value!="on")return;try{const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});const v=document.createElement("video");v.autoplay=true;v.playsInline=true;v.srcObject=st;$("#pv",el).innerHTML="";$("#pv",el).append(v);
  const tick=async()=>{try{const c=cv(v.videoWidth||640,v.videoHeight||480);c.getContext("2d").drawImage(v,0,0,c.width,c.height);const t=await decode(c);rows($("#res",el),[["Decoded",t]]);st.getTracks().forEach(x=>x.stop())}catch(e){requestAnimationFrame(tick)}};v.onloadeddata=()=>tick()}catch(e){rows($("#res",el),[["Camera",e.message]])}}}
I["countdown-timer"]=el=>{stage(el,`<div class="grid"><label>Target date and time<input id="d" type="datetime-local"></label><label>Label<input id="l" value="Counting down to"></label></div><button id="go">Start</button><div id="pv" style="text-align:center;padding:24px"></div><div class="outs" id="out"></div>`);
 let iv=null;
 $("#go",el).onclick=()=>{clearInterval(iv);const target=new Date($("#d",el).value||Date.now()+864e5).getTime();
  const tick=()=>{const diff=target-Date.now();const past=diff<0;const a=Math.abs(diff);const d=Math.floor(a/864e5),h=Math.floor(a/36e5)%24,m=Math.floor(a/6e4)%60,s=Math.floor(a/1e3)%60;
   $("#pv",el).innerHTML=`<div style="font:600 13px system-ui;color:var(--mute);margin-bottom:6px">${E($("#l",el).value)}</div><div style="font:800 40px ui-monospace,monospace;letter-spacing:1px">${d}d ${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}</div><div style="margin-top:6px;color:var(--mute)">${past?"since":"remaining"}</div>`;
   $("#out",el).innerHTML="";link($("#out",el),{name:"countdown.txt",bytes:new Blob([`${d}d ${h}h ${m}m ${s}s ${past?"ago":"remaining"}`],{type:"text/plain"})})};
  tick();iv=setInterval(tick,1000)}}
I["timer"]=el=>{stage(el,`<div class="grid"><label>Minutes<input id="m" type="number" value="5"></label><label>Seconds<input id="s" type="number" value="0"></label></div><button id="go">Start</button><button id="stop">Stop</button><div id="pv" style="text-align:center;padding:24px;font:800 44px ui-monospace,monospace"></div>`);
 let iv=null,end=0;
 const tick=()=>{const left=Math.max(0,end-Date.now());const m=Math.floor(left/6e4),s=Math.floor(left/1e3)%60;$("#pv",el).textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
  if(left<=0){clearInterval(iv);$("#pv",el).textContent=PLTXT("00:00 — time's up");try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator();o.connect(ctx.destination);o.frequency.value=880;o.start();setTimeout(()=>{o.stop();ctx.close()},900)}catch(e){}}};
 $("#go",el).onclick=()=>{clearInterval(iv);end=Date.now()+((+$("#m",el).value||0)*60+(+$("#s",el).value||0))*1000;tick();iv=setInterval(tick,250)};
 $("#stop",el).onclick=()=>{clearInterval(iv);$("#pv",el).textContent=PLTXT("stopped")}}
I["pomodoro-timer"]=el=>{stage(el,`<div class="grid"><label>Focus (min)<input id="f2" type="number" value="25"></label><label>Short break<input id="sb" type="number" value="5"></label><label>Long break<input id="lb" type="number" value="15"></label></div><button id="go">Start round</button><button id="stop">Stop</button><div id="pv" style="text-align:center;padding:22px"></div><dl id="res"></dl>`);
 let iv=null,end=0,mode="Focus",round=0;
 const tick=()=>{const left=Math.max(0,end-Date.now());const m=Math.floor(left/6e4),s=Math.floor(left/1e3)%60;
  $("#pv",el).innerHTML=`<div style="font:600 14px system-ui;color:var(--mute)">${mode}</div><div style="font:800 46px ui-monospace,monospace">${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}</div>`;
  rows($("#res",el),[["Round",round],["Mode",mode]]);
  if(left<=0){clearInterval(iv);try{const ctx=new (window.AudioContext||window.webkitAudioContext)();const o=ctx.createOscillator();o.connect(ctx.destination);o.start();setTimeout(()=>{o.stop();ctx.close()},700)}catch(e){}$("#pv",el).innerHTML+=`<div style="color:var(--mute);margin-top:6px">Round finished — pick the next one.</div>`}};
 $("#go",el).onclick=()=>{clearInterval(iv);mode=round%8==7?"Long break":"Focus";const mins=+($("#f2",el).value)||25;round++;end=Date.now()+mins*6e4;tick();iv=setInterval(tick,250)};
 $("#stop",el).onclick=()=>{clearInterval(iv);$("#pv",el).textContent=PLTXT("stopped")}}
I["stopwatch"]=el=>{stage(el,`<button id="go">Start</button><button id="lap">Lap</button><button id="stop">Reset</button><div id="pv" style="text-align:center;padding:20px;font:800 44px ui-monospace,monospace">00:00.00</div><div id="laps" style="font:13px ui-monospace,monospace"></div><div class="outs" id="out"></div>`);
 let t0=0,acc=0,iv=null,laps=[];
 const show=()=>{const ms=acc+(iv?Date.now()-t0:0);const m=Math.floor(ms/6e4),s=Math.floor(ms/1e3)%60,cs=Math.floor(ms/10)%100;$("#pv",el).textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}.${String(cs).padStart(2,"0")}`};
 $("#go",el).onclick=()=>{if(iv)return;t0=Date.now();iv=setInterval(show,40)};
 $("#lap",el).onclick=()=>{const ms=acc+(iv?Date.now()-t0:0);laps.push(ms);$("#laps",el).innerHTML=laps.map((l,i)=>`<div>Lap ${i+1}: ${(l/1000).toFixed(2)}s</div>`).join("");
  $("#out",el).innerHTML="";link($("#out",el),{name:"laps.txt",bytes:new Blob([laps.map((l,i)=>`Lap ${i+1}: ${(l/1000).toFixed(2)}s`).join("\n")],{type:"text/plain"})})};
 $("#stop",el).onclick=()=>{clearInterval(iv);iv=null;acc=0;laps=[];$("#laps",el).innerHTML="";show()}}
I["duration-calculator"]=el=>{stage(el,`<label>Durations — one per line (1h 30m, 2:20:00, 45m, 90)<textarea id="i" rows="4" spellcheck="false">1h 30m
2:20:00
45m</textarea></label><button id="go">Add up</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:13px ui-monospace,monospace"></pre>`);
 const parse=s=>{s=s.trim();if(!s)return 0;if(/^\d+(\.\d+)?$/.test(s))return +s*60;let sec=0,m;
  if((m=s.match(/^(\d+):(\d+)(?::(\d+))?$/)))sec=(+m[1])*3600+(+m[2])*60+(+(m[3]||0));
  else{let total=0;const re=/(\d+(?:\.\d+)?)\s*(h|hr|hours?|m|min|minutes?|s|sec|seconds?)/gi;while((m=re.exec(s))){const v=+m[1],u=m[2].toLowerCase();total+=u.startsWith("h")?v*3600:u.startsWith("m")?v*60:v}sec=total}
  return sec};
 $("#go",el).onclick=()=>{try{const lines=$("#i",el).value.split("\n").filter(l=>l.trim());const secs=lines.map(parse);const total=secs.reduce((a,b)=>a+b,0);
  const h=Math.floor(total/3600),m=Math.floor(total/60)%60,s=Math.round(total)%60;
  const iso="PT"+(h?h+"H":"")+(m?m+"M":"")+(s?s+"S":"");
  $("#o",el).textContent=lines.map((l,i)=>`${l.padEnd(14)} = ${secs[i]} s`).join("\n")+`\n\nTotal: ${h}h ${m}m ${s}s\nSeconds: ${total}\nISO 8601: ${iso||"PT0S"}\nDecimal hours: ${(total/3600).toFixed(2)}`}catch(e){$("#o",el).textContent=PLE(e)}}}
I["time-calculator"]=el=>{stage(el,`<div class="grid"><label>Hours<input id="h" type="number" value="2"></label><label>Minutes<input id="m" type="number" value="45"></label><label>Seconds<input id="s" type="number" value="30"></label><label>Operation<select id="op"><option>Add</option><option>Subtract</option></select></label></div><div class="grid"><label>Hours 2<input id="h2" type="number" value="1"></label><label>Minutes 2<input id="m2" type="number" value="50"></label></div><button id="go">Calculate</button><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:13px ui-monospace,monospace"></pre>`);
 $("#go",el).onclick=()=>{const a=(+$("#h",el).value||0)*3600+(+$("#m",el).value||0)*60+(+$("#s",el).value||0);const b=(+$("#h2",el).value||0)*3600+(+$("#m2",el).value||0)*60;
  const t=$("#op",el).value=="Add"?a+b:a-b;const sign=t<0?"-":"";const x=Math.abs(t);$("#o",el).textContent=`Result: ${sign}${Math.floor(x/3600)}h ${Math.floor(x/60)%60}m ${Math.round(x)%60}s\nTotal minutes: ${(t/60).toFixed(2)}\nISO 8601: ${sign}PT${Math.floor(x/3600)?Math.floor(x/3600)+"H":""}${Math.floor(x/60)%60?Math.floor(x/60)%60+"M":""}${Math.round(x)%60?Math.round(x)%60+"S":""}`}}
I["fraction-calculator"]=el=>{stage(el,`<div class="grid"><label>a/b — a<input id="a" type="number" value="1"></label><label>b<input id="b" type="number" value="2"></label><label>c/d — c<input id="c" type="number" value="3"></label><label>d<input id="d" type="number" value="4"></label><label>Operation<select id="op"><option>+</option><option>−</option><option>×</option><option>÷</option></select></label></div><button id="go">Calculate</button><dl id="res"></dl>`);
 const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x);
 $("#go",el).onclick=()=>{try{const a=+$("#a",el).value,b=+$("#b",el).value,c=+$("#c",el).value,d=+$("#d",el).value;if(!b||!d)throw Error("The denominators cannot be zero.");
  let n,den;const op=$("#op",el).value;
  if(op=="+"){n=a*d+c*b;den=b*d}else if(op=="−"){n=a*d-c*b;den=b*d}else if(op=="×"){n=a*c;den=b*d}else{n=a*d;den=b*c}
  const g=gcd(n,den)||1;rows($("#res",el),[["Result",`${n/g}/${den/g}`],["Decimal",fmt(n/den)],["Mixed",`${Math.trunc(n/den)} ${Math.abs(n%den)}/${den}`]])}catch(e){rows($("#res",el),[["Error",e.message]])}}}
I["proportion-calculator"]=el=>{stage(el,`<div class="grid"><label>a<input id="a" type="number" value="3"></label><label>b<input id="b" type="number" value="4"></label><label>c<input id="c" type="number" value="15"></label></div><button id="go">Solve a : b = c : x</button><dl id="res"></dl>`);
 $("#go",el).onclick=()=>{try{const a=+$("#a",el).value,b=+$("#b",el).value,c=+$("#c",el).value;if(!a)throw Error("a cannot be zero.");const x=b*c/a;const g=(p,q)=>q?g(q,p%q):p;
  rows($("#res",el),[["x",fmt(x)],["Ratio",`${a} : ${b}`],["Simplified",`${a/g(a,b)} : ${b/g(a,b)}`]])}catch(e){rows($("#res",el),[["Error",e.message]])}}}
I["weighted-average"]=el=>{stage(el,`<label>Values — one per line: value | weight<textarea id="i" rows="5">85 | 3
92 | 2
78 | 1</textarea></label><button id="go">Calculate</button><dl id="res"></dl>`);
 $("#go",el).onclick=()=>{try{const lines=$("#i",el).value.split("\n").filter(l=>l.trim()).map(l=>{const p=l.split("|").map(x=>parseFloat(x));return{v:p[0],w:p[1]||1}});
  const sw=lines.reduce((a,x)=>a+x.w,0);if(!sw)throw Error("Weights add up to zero.");const wa=lines.reduce((a,x)=>a+x.v*x.w,0)/sw;const plain=lines.reduce((a,x)=>a+x.v,0)/lines.length;
  rows($("#res",el),[["Weighted average",fmt(Math.round(wa*10000)/10000)],["Plain average",fmt(Math.round(plain*10000)/10000)],["Total weight",sw],["Entries",lines.length]])}catch(e){rows($("#res",el),[["Error",e.message]])}}}
I["resolution-calculator"]=el=>{stage(el,`<div class="grid"><label>Width (px)<input id="w" type="number" value="3840"></label><label>Height (px)<input id="h" type="number" value="2160"></label><label>Screen diagonal (inches)<input id="d" type="number" step="0.1" value="27"></label></div><button id="go">Calculate</button><dl id="res"></dl>`);
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 $("#go",el).onclick=()=>{const w=+$("#w",el).value,h=+$("#h",el).value,d=+$("#d",el).value;const g=gcd(w,h);
  rows($("#res",el),[["Megapixels",fmt(Math.round(w*h/1e6*100)/100)+" MP"],["Aspect ratio",`${w/g}:${h/g}`],["Pixels per inch",d?fmt(Math.round(Math.hypot(w,h)/d*10)/10):"—"],["Total pixels",(w*h).toLocaleString()]])}}
const calc=(el,pro)=>{const keys=pro?["(",")","mc","m+","m-","mr","C","±","%","÷","7","8","9","×","√","4","5","6","−","x²","1","2","3","+","1/x","0",".","π","=","sin","cos","tan","log","ln","n!","xʸ","nCr"]:["C","(",")","÷","7","8","9","×","4","5","6","−","1","2","3","+","0",".","%","="];
 stage(el,`<div class="grid"><label>Angle<select id="ang"><option>deg</option><option>rad</option></select></label></div><div id="disp" style="font:600 26px ui-monospace,monospace;text-align:right;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:12px;min-height:56px;word-break:break-all">0</div><div id="keys" style="display:grid;grid-template-columns:repeat(${pro?6:4},1fr);gap:8px;margin-top:10px"></div><dl id="res" style="margin-top:12px"></dl>`);
 let expr="",mem=0,hist=[];
 const show=()=>{$("#disp",el).textContent=expr||"0"};
 const evalx=()=>{let s=expr.replace(/×/g,"*").replace(/÷/g,"/").replace(/−/g,"-").replace(/π/g,"Math.PI").replace(/√/g,"Math.sqrt").replace(/x²/g,"**2").replace(/xʸ/g,"**").replace(/1\/x/g,"1/");
  s=s.replace(/(\d+)!/g,(m,n)=>{let r=1;for(let i=2;i<=+n;i++)r*=i;return r}).replace(/nCr\((\d+),(\d+)\)/g,(m,n,r)=>{const f=n=>n<=1?1:n*f(n-1);return f(+n)/(f(+r)*f(+n-r))});
  const deg=$("#ang",el).value=="deg";
  s=s.replace(/(\d)(Math\.)/g,"$1*$2").replace(/(\d)\(/g,"$1*(").replace(/\)(\d)/g,")*$1").replace(/\)\(/g,")*(").replace(/\)(Math\.)/g,")*$1").replace(/(\d)([a-zA-Z])/g,"$1*$2");
  if(!/^[-+*/().\d\sMathPIEsqrtlogincosabtanxy%*,]*$/.test(s))throw Error("That expression is not supported.");
  s=s.replace(/\(\)/g,"(0)");
  const K=deg?Math.PI/180:1;
  const r=Function("sin","cos","tan","log","ln","sqrt","return ("+s+")")(x=>Math.sin(x*K),x=>Math.cos(x*K),x=>Math.tan(x*K),Math.log10,Math.log,Math.sqrt);if(!isFinite(r))throw Error("The result is not a finite number.");return r};
 const press=k=>{try{
  if(k=="C"){expr="";show();return}
  if(k=="="){const open=(expr.match(/\(/g)||[]).length-(expr.match(/\)/g)||[]).length;if(open>0)expr+=")".repeat(open);const r=evalx();hist.unshift(expr+" = "+fmt(r));expr=String(fmt(r));show();rows($("#res",el),hist.slice(0,5).map((h,i)=>["History "+(i+1),h]));return}
  if(k=="mc"){mem=0;return}if(k=="mr"){expr+=mem;show();return}if(k=="m+"){mem+=evalx();return}if(k=="m-"){mem-=evalx();return}
  if(k=="±"){expr=expr.startsWith("-")?expr.slice(1):"-"+expr;show();return}
  if(k=="nCr"){expr+="nCr(";show();return}
  if(["sin","cos","tan","log","ln","√"].includes(k))expr+=k+"(";else expr+=k;show()}catch(e){$("#disp",el).textContent=PLE(e)}};
 const box=$("#keys",el);keys.forEach(k=>{const b=document.createElement("button");b.textContent=k;b.onclick=()=>press(k);box.append(b)});
 $("#ang",el).onchange=()=>{}};
I["scientific-calculator"]=el=>calc(el,false);
I["scientific-calculator-pro"]=el=>calc(el,true);
I["random-name"]=el=>{stage(el,`<div class="grid"><label>How many<input id="n" type="number" value="10"></label><label>Style<select id="s"><option>Full names</option><option>Usernames</option><option>Company names</option></select></label></div><button id="go">Generate</button><div class="outs" id="out"></div><pre id="o" style="white-space:pre-wrap;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font:13px ui-monospace,monospace;min-height:60px"></pre>`);
 const F=["Layla","Omar","Youssef","Nour","Karim","Salma","Hana","Adam","Mariam","Ali","Zainab","Hassan","Farida","Tarek","Dina","Amr","Yara","Khalid","Rania","Sherif","Maya","Bassem"];
 const L=["Hassan","Ibrahim","El-Sayed","Mostafa","Fahmy","Nabil","Rashad","Kamal","Zaki","Farouk","Saleh","Mansour","Adel","Tawfik"];
 const C=["Nile","Delta","Cedar","Atlas","Orbit","Lumen","Kite","Falcon","Sahara","Cobalt","Juniper","Vertex","Beacon","Nimbus","Quartz"];
 const pick=a=>a[crypto.getRandomValues(new Uint32Array(1))[0]%a.length];
 $("#go",el).onclick=()=>{const n=Math.min(200,+$("#n",el).value||10),st=$("#s",el).value;const out=[];
  for(let i=0;i<n;i++){if(st=="Full names")out.push(pick(F)+" "+pick(L));else if(st=="Usernames")out.push((pick(F)+"."+pick(L)+(Math.floor(Math.random()*90)+10)).toLowerCase().replace(/[^a-z0-9.]/g,""));else out.push(pick(C)+" "+pick(["Labs","Studio","Works","Group","Digital","Systems"]))}
  $("#o",el).textContent=out.join("\n");$("#out",el).innerHTML="";link($("#out",el),{name:"random-names.txt",bytes:new Blob([out.join("\n")],{type:"text/plain"})})}}
})();
