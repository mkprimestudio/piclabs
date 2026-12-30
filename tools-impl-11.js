/* piclabs tools - batch 11: media (audio and video) */
(()=>{
const{E,form,N,fmt,cv}=window.H,I=window.IMPL,$=(s,r=document)=>r.querySelector(s);
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const rows=(res,list)=>res.innerHTML=list.map(([k,v])=>`<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join("");
const link=(out,item)=>{const a=document.createElement("a");const b=item.bytes instanceof Blob?item.bytes:new Blob([item.bytes],{type:item.type||"application/octet-stream"});a.href=URL.createObjectURL(b);a.download=item.name;a.textContent=PLT("Download ","تحميل ")+`${item.name} (${b.size<1024?b.size+" B":Math.round(b.size/1024)+" KB"})`;out.append(a);return a};
const loadJS=async(url,key)=>{if(window[key])return window[key];await new Promise((ok,no)=>{const s=document.createElement("script");s.src=url;s.onload=ok;s.onerror=()=>no(Error("Could not load the media engine. Check your connection."));document.head.append(s)});return window[key]};
const AC=()=>new (window.AudioContext||window.webkitAudioContext)();
const kb=n=>n<1024?n+" B":n<1048576?Math.round(n/1024)+" KB":(n/1048576).toFixed(1)+" MB";
/* ---------- wav encoder ---------- */
const toWav=(buf,bit=16)=>{const ch=buf.numberOfChannels,len=buf.length,sr=buf.sampleRate;const bytes=bit/8;const data=new DataView(new ArrayBuffer(44+len*ch*bytes));
 const ws=(o,s)=>{for(let i=0;i<s.length;i++)data.setUint8(o+i,s.charCodeAt(i))};
 ws(0,"RIFF");data.setUint32(4,36+len*ch*bytes,true);ws(8,"WAVEfmt ");data.setUint32(16,16,true);data.setUint16(20,1,true);data.setUint16(22,ch,true);data.setUint32(24,sr,true);
 data.setUint32(28,sr*ch*bytes,true);data.setUint16(32,ch*bytes,true);data.setUint16(34,bit,true);ws(36,"data");data.setUint32(40,len*ch*bytes,true);
 const chans=[];for(let c=0;c<ch;c++)chans.push(buf.getChannelData(c));let o=44;
 for(let i=0;i<len;i++)for(let c=0;c<ch;c++){const s=Math.max(-1,Math.min(1,chans[c][i]));if(bit==16)data.setInt16(o,s<0?s*0x8000:s*0x7FFF,true);else data.setFloat32(o,s,true);o+=bytes}
 return new Blob([data],{type:"audio/wav"})};
const decodeFile=async(file)=>{const ctx=AC();const buf=await ctx.decodeAudioData(await file.arrayBuffer());ctx.close();return buf};
const clone=(buf)=>{const ctx=AC();const out=ctx.createBuffer(buf.numberOfChannels,buf.length,buf.sampleRate);for(let c=0;c<buf.numberOfChannels;c++)out.copyToChannel(buf.getChannelData(c),c);ctx.close();return out};
/* ---------- shared audio UI ---------- */
const audioTool=(el,cfg)=>{stage(el,`<label>Audio file<input type="file" id="f" accept="audio/*,video/*"></label><div class="grid" id="opts"></div><button id="go">${cfg.action||"Process"}</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)"></p>`);
 const box=$("#opts",el);if(cfg.fields&&cfg.fields.length)window.H.mk(box,cfg.fields);
 const run=async()=>{const f=$("#f",el).files[0];if(!f)return;const msg=$("#msg",el);msg.textContent=PLTXT("Reading the audio…");
  try{const buf=await decodeFile(f);const v=cfg.fields?window.H.vals(box,cfg.fields):{};const out=await cfg.run(buf,v,f);msg.textContent="";
   if(out&&out.buffer){const blob=toWav(out.buffer,out.bit||16);$("#out",el).innerHTML="";link($("#out",el),{name:out.name||"output.wav",bytes:blob});
    rows($("#res",el),[["Duration",fmt(Math.round(out.buffer.duration*100)/100)+" s"],["Sample rate",out.buffer.sampleRate+" Hz"],["Channels",out.buffer.numberOfChannels],["File",kb(blob.size)],...(out.rows||[])])}
   else if(out&&out.rows)rows($("#res",el),out.rows);
   drawWave(buf,$("#pv",el))}catch(e){msg.textContent=PLE(e)}};
 $("#f",el).onchange=run;if(cfg.fields)box.oninput=box.onchange=run;$("#go",el).onclick=run};
const drawWave=(buf,box,color="#4f46e5")=>{if(!box)return;const W=760,H=120,c=cv(W,H),x=c.getContext("2d");x.fillStyle="#f8fafc";x.fillRect(0,0,W,H);
 const d=buf.getChannelData(0),step=Math.floor(d.length/W)||1;x.strokeStyle=color;x.lineWidth=1;x.beginPath();
 for(let i=0;i<W;i++){let min=1,max=-1;for(let j=0;j<step;j++){const v=d[i*step+j]||0;if(v<min)min=v;if(v>max)max=v}x.moveTo(i,H/2+min*H/2*0.95);x.lineTo(i,H/2+max*H/2*0.95)}x.stroke();
 box.innerHTML="";c.style.width="100%";c.style.borderRadius="8px";box.append(c)};
const slice=(buf,start,end)=>{const sr=buf.sampleRate;const s=Math.max(0,Math.floor(start*sr)),e=Math.min(buf.length,Math.floor(end*sr));const ctx=AC();
 const out=ctx.createBuffer(buf.numberOfChannels,Math.max(1,e-s),sr);for(let c=0;c<buf.numberOfChannels;c++)out.copyToChannel(buf.getChannelData(c).subarray(s,e),c);ctx.close();return out};
const stretch=(buf,ratio)=>{/* simple overlap-add time stretch: ratio>1 = longer */
 const sr=buf.sampleRate,ch=buf.numberOfChannels;const frame=Math.round(sr*0.05),hop=Math.round(frame*0.5);
 const outLen=Math.max(1,Math.round(buf.length*ratio));const ctx=AC();const out=ctx.createBuffer(ch,outLen,sr);
 for(let c=0;c<ch;c++){const inp=buf.getChannelData(c),o=out.getChannelData(c);const win=new Float32Array(frame);for(let i=0;i<frame;i++)win[i]=0.5-0.5*Math.cos(2*Math.PI*i/frame);
  let pos=0,outPos=0;while(outPos<outLen){const start=Math.floor(pos);for(let i=0;i<frame&&outPos+i<outLen;i++){const v=(inp[start+i]||0)*win[i];o[outPos+i]+=v}pos+=hop/ratio;outPos+=hop}}
 ctx.close();return out};
const resampleTo=(buf,len)=>{const ctx=AC();const out=ctx.createBuffer(buf.numberOfChannels,len,buf.sampleRate);for(let c=0;c<buf.numberOfChannels;c++){const inp=buf.getChannelData(c),o=out.getChannelData(c);const r=buf.length/len;for(let i=0;i<len;i++){const p=i*r,i0=Math.floor(p),i1=Math.min(buf.length-1,i0+1),f=p-i0;o[i]=inp[i0]*(1-f)+inp[i1]*f}}ctx.close();return out};
I["audio-trimmer"]=el=>audioTool(el,{action:"Trim",fields:[N("s","Start (seconds)",0),N("e","End (seconds)",10)],run:(b,v)=>{if(v.e<=v.s)throw Error("The end has to be after the start.");return{buffer:slice(b,v.s,Math.min(v.e,b.duration)),name:"trimmed.wav",rows:[["Kept",fmt(Math.round((Math.min(v.e,b.duration)-v.s)*100)/100)+" s"]]}}});
I["audio-fade"]=el=>audioTool(el,{action:"Apply fade",fields:[N("i","Fade in (seconds)",1),N("o","Fade out (seconds)",1)],run:(b,v)=>{const out=clone(b);const sr=b.sampleRate;
 for(let c=0;c<out.numberOfChannels;c++){const d=out.getChannelData(c);const fi=Math.min(d.length,Math.round(v.i*sr)),fo=Math.min(d.length,Math.round(v.o*sr));
  for(let i=0;i<fi;i++)d[i]*=i/fi;for(let i=0;i<fo;i++)d[d.length-1-i]*=i/fo}
 return{buffer:out,name:"faded.wav"}}});
I["audio-volume"]=el=>audioTool(el,{action:"Apply volume",fields:[{k:"g",l:"Gain (dB)",v:6},{k:"n",l:"Normalize peak",v:"no",o:["no","yes"]}],run:(b,v)=>{const out=clone(b);const g=Math.pow(10,(+v.g||0)/20);
 for(let c=0;c<out.numberOfChannels;c++){const d=out.getChannelData(c);for(let i=0;i<d.length;i++){let s=d[i]*g;if(v.n=="yes")s=Math.max(-1,Math.min(1,s));d[i]=s}}
 return{buffer:out,name:"volume.wav",rows:[["Gain",v.g+" dB"]]}}});
I["normalize-audio"]=el=>audioTool(el,{action:"Normalize",fields:[N("t","Target peak (dBFS)",-1)],run:(b,v)=>{const target=Math.pow(10,(+v.t||-1)/20);let peak=0;
 for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)peak=Math.max(peak,Math.abs(d[i]))}
 if(!peak)throw Error("This file is silent.");const out=clone(b);const g=target/peak;
 for(let c=0;c<out.numberOfChannels;c++){const d=out.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=Math.max(-1,Math.min(1,d[i]*g))}
 return{buffer:out,name:"normalized.wav",rows:[["Original peak",(20*Math.log10(peak)).toFixed(2)+" dBFS"],["Gain applied",(20*Math.log10(g)).toFixed(2)+" dB"]]}}});
I["reverse-audio"]=el=>audioTool(el,{action:"Reverse",run:(b)=>{const out=clone(b);for(let c=0;c<out.numberOfChannels;c++)out.getChannelData(c).reverse();return{buffer:out,name:"reversed.wav"}}});
I["stereo-to-mono"]=el=>audioTool(el,{action:"Convert",fields:[{k:"m",l:"Mode",v:"Mix to mono",o:["Mix to mono","Duplicate to stereo","Swap left and right","Keep left only","Keep right only"]}],run:(b,v)=>{const sr=b.sampleRate,ch=b.numberOfChannels;const ctx=AC();
 if(v.m=="Mix to mono"){const out=ctx.createBuffer(1,b.length,sr);const d=out.getChannelData(0);for(let c=0;c<ch;c++){const s=b.getChannelData(c);for(let i=0;i<b.length;i++)d[i]+=s[i]/ch}ctx.close();return{buffer:out,name:"mono.wav"}}
 if(v.m=="Duplicate to stereo"){const out=ctx.createBuffer(2,b.length,sr);for(let c=0;c<2;c++)out.copyToChannel(b.getChannelData(Math.min(c,ch-1)),c);ctx.close();return{buffer:out,name:"stereo.wav"}}
 if(v.m=="Swap left and right"){if(ch<2)throw Error("This file is already mono.");const out=ctx.createBuffer(2,b.length,sr);out.copyToChannel(b.getChannelData(1),0);out.copyToChannel(b.getChannelData(0),1);ctx.close();return{buffer:out,name:"swapped.wav"}}
 const idx=v.m=="Keep right only"?1:0;if(ch<2&&idx==1)throw Error("This file has only one channel.");const out=ctx.createBuffer(1,b.length,sr);out.copyToChannel(b.getChannelData(Math.min(idx,ch-1)),0);ctx.close();return{buffer:out,name:"channel.wav"}}});
I["remove-silence"]=el=>audioTool(el,{action:"Cut silence",fields:[N("t","Silence threshold (dB)",-45),N("m","Keep (seconds)",0.3)],run:(b,v)=>{const thr=Math.pow(10,(+v.t||-45)/20);const sr=b.sampleRate,keep=Math.round((+v.m||0.3)*sr);
 const d=b.getChannelData(0);const segs=[];let inSpeech=false,start=0,removed=0;
 for(let i=0;i<d.length;i++){const loud=Math.abs(d[i])>thr;if(loud&&!inSpeech){inSpeech=true;start=Math.max(0,i-keep)}else if(!loud&&inSpeech){let end=i;let j=i;while(j<Math.min(d.length,i+keep)){if(Math.abs(d[j])>thr){end=j;break}j++}if(j>=Math.min(d.length,i+keep)){inSpeech=false;segs.push([start,Math.min(d.length,i+keep)]);removed+=(i-start)}}}
 if(inSpeech)segs.push([start,d.length]);if(!segs.length)throw Error("No sound above the threshold was found — try a lower threshold.");
 const total=segs.reduce((a,[s,e])=>a+(e-s),0);const ctx=AC();const out=ctx.createBuffer(b.numberOfChannels,Math.max(1,total),sr);let o=0;
 for(let c=0;c<b.numberOfChannels;c++){const inp=b.getChannelData(c),od=out.getChannelData(c);o=0;for(const[s,e]of segs){for(let i=s;i<e;i++)od[o++]=inp[i]}}
 ctx.close();return{buffer:out,name:"no-silence.wav",rows:[["Segments kept",segs.length],["Removed",fmt(Math.round(removed/sr*100)/100)+" s"]]}}});
I["audio-joiner"]=el=>{stage(el,`<label>Audio files (in order)<input type="file" id="f" accept="audio/*,video/*" multiple></label><div class="grid"><label>Gap between files (seconds)<input id="g" type="number" step="0.1" value="0"></label><label>Crossfade (seconds)<input id="x" type="number" step="0.1" value="0"></label></div><button id="go">Join</button><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)"></p>`);
 $("#go",el).onclick=async()=>{try{const files=[...$("#f",el).files];if(files.length<2)throw Error("Choose at least two files.");$("#msg",el).textContent="Decoding "+files.length+" files…";
  const bufs=[];for(const f of files)bufs.push(await decodeFile(f));
  const sr=bufs[0].sampleRate,ch=Math.max(...bufs.map(b=>b.numberOfChannels));const gap=Math.round((+$("#g",el).value||0)*sr),xf=Math.round((+$("#x",el).value||0)*sr);
  const total=bufs.reduce((a,b)=>a+b.length,0)+gap*(bufs.length-1)-xf*(bufs.length-1);const ctx=AC();const out=ctx.createBuffer(ch,Math.max(1,total),sr);let o=0;
  for(const b of bufs){for(let c=0;c<ch;c++){const src=b.getChannelData(Math.min(c,b.numberOfChannels-1)),dst=out.getChannelData(c);
    for(let i=0;i<b.length;i++){const at=o+i;if(at<out.length)dst[at]+=src[i]*(xf&&i<xf?i/xf:1)}}o+=b.length-xf+gap}
  ctx.close();const blob=toWav(out);$("#out",el).innerHTML="";link($("#out",el),{name:"joined.wav",bytes:blob});$("#msg",el).textContent="";
  rows($("#res",el),[["Files",files.length],["Duration",fmt(Math.round(out.duration*100)/100)+" s"],["File",kb(blob.size)]])}catch(e){$("#msg",el).textContent=PLE(e)}}}
I["audio-speed"]=el=>audioTool(el,{action:"Change speed",fields:[N("r","Speed (1 = normal)",1.5)],run:(b,v)=>{const r=Math.max(0.25,Math.min(4,+v.r||1));const out=resampleTo(b,Math.max(1,Math.round(b.length/r)));
 return{buffer:out,name:"speed.wav",rows:[["Speed",r+"×"],["Pitch","follows the speed (tape effect)"]]}}});
I["audio-tempo"]=el=>audioTool(el,{action:"Change tempo",fields:[N("r","Tempo (1 = normal)",1.25)],run:(b,v)=>{const r=Math.max(0.5,Math.min(2,+v.r||1));const out=stretch(b,r);
 return{buffer:out,name:"tempo.wav",rows:[["Tempo",r+"×"],["Pitch","kept as close as possible"]]}}});
I["audio-pitch"]=el=>audioTool(el,{action:"Shift pitch",fields:[N("s","Semitones (−12 to 12)",3)],run:(b,v)=>{const st=Math.max(-12,Math.min(12,+v.s||0));const ratio=Math.pow(2,st/12);
 const stretched=stretch(b,ratio);const out=resampleTo(stretched,b.length);return{buffer:out,name:"pitched.wav",rows:[["Shift",st+" semitones"],["Ratio",ratio.toFixed(3)+"×"]]}}});
I["audio-converter"]=el=>audioTool(el,{action:"Convert to WAV",fields:[{k:"b",l:"Bit depth",v:"16",o:["16","32"]},{k:"r",l:"Sample rate",v:"keep",o:["keep","44100","48000","22050"]}],run:(b,v)=>{
 let out=b;if(v.r!="keep"){const target=+v.r;const ratio=target/b.sampleRate;out=resampleTo(b,Math.round(b.length*ratio));if(out.sampleRate!==target){const ctx=AC();const o2=ctx.createBuffer(b.numberOfChannels,out.length,target);for(let c=0;c<b.numberOfChannels;c++)o2.copyToChannel(out.getChannelData(c),c);ctx.close();out=o2}}
 return{buffer:out,bit:+v.b||16,name:"converted.wav",rows:[["Bit depth",(v.b||16)+"-bit"]]}}});
/* ---------- tone generators ---------- */
const render=(dur,sr,build)=>{const ctx=new OfflineAudioContext(2,Math.ceil(dur*sr),sr);build(ctx);return ctx.startRendering()};
const genTool=(el,cfg)=>{stage(el,`<div class="grid" id="opts"></div><button id="go">${cfg.action||"Generate"}</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)"></p>`);
 const box=$("#opts",el);window.H.mk(box,cfg.fields);
 const run=async()=>{try{$("#msg",el).textContent=PLTXT("Rendering…");const v=window.H.vals(box,cfg.fields);const buf=await cfg.run(v);$("#msg",el).textContent="";
  const blob=toWav(buf);$("#out",el).innerHTML="";link($("#out",el),{name:(cfg.file||"tone")+".wav",bytes:blob});
  drawWave(buf,$("#pv",el));rows($("#res",el),[["Duration",fmt(Math.round(buf.duration*100)/100)+" s"],["Sample rate",buf.sampleRate+" Hz"],["File",kb(blob.size)],...(cfg.rows?cfg.rows(v):[])])}catch(e){$("#msg",el).textContent=PLE(e)}};
 box.oninput=box.onchange=run;$("#go",el).onclick=run;run()};
I["tone-generator"]=el=>genTool(el,{action:"Generate tone",file:"tone",fields:[N("f","Frequency (Hz)",440),N("d","Duration (seconds)",3),{k:"w",l:"Waveform",v:"sine",o:["sine","square","sawtooth","triangle"]},{k:"a",l:"Volume (0-1)",v:"0.3"}],run:v=>render(+v.d||3,44100,ctx=>{const o=ctx.createOscillator();o.type=v.w;o.frequency.value=+v.f||440;const g=ctx.createGain();g.gain.value=Math.max(0,Math.min(1,+v.a||0.3));o.connect(g).connect(ctx.destination);o.start()})});
I["frequency-sweep"]=el=>genTool(el,{action:"Generate sweep",file:"sweep",fields:[N("s","Start frequency (Hz)",100),N("e","End frequency (Hz)",10000),N("d","Duration (seconds)",5)],run:v=>render(+v.d||5,44100,ctx=>{const o=ctx.createOscillator();o.frequency.setValueAtTime(+v.s||100,0);o.frequency.exponentialRampToValueAtTime(+v.e||10000,Math.max(0.1,+v.d||5));const g=ctx.createGain();g.gain.value=0.25;o.connect(g).connect(ctx.destination);o.start()})});
I["binaural-beats"]=el=>genTool(el,{action:"Generate",file:"binaural",fields:[N("c","Carrier (Hz)",200),N("b","Beat (Hz)",7),N("d","Duration (seconds)",60)],run:v=>render(+v.d||60,44100,ctx=>{const g=ctx.createGain();g.gain.value=0.18;g.connect(ctx.destination);
 const mk=(freq,pan)=>{const o=ctx.createOscillator();o.frequency.value=freq;const p=ctx.createStereoPanner();p.pan.value=pan;o.connect(p).connect(g);o.start()};
 mk(+v.c||200,-1);mk((+v.c||200)+(+v.b||7),1)}),rows:v=>[["Left",(+v.c||200)+" Hz"],["Right",((+v.c||200)+(+v.b||7))+" Hz"],["Headphones","needed to hear the beat"]]});
I["dtmf-generator"]=el=>genTool(el,{action:"Generate tones",file:"dtmf",fields:[{k:"n",l:"Digits",v:"0123456789"},{k:"t",l:"Tone length (s)",v:"0.12"}],run:v=>{const LOW={1:697,2:697,3:697,4:770,5:770,6:770,7:852,8:852,9:852,0:941,"*":941,"#":941,A:697,B:770,C:852,D:941};
 const HIGH={1:1209,2:1336,3:1477,4:1209,5:1336,6:1477,7:1209,8:1336,9:1477,0:1336,"*":1209,"#":1477,A:1633,B:1633,C:1633,D:1633};
 const digits=(v.n||"").toUpperCase().split("").filter(d=>LOW[d]);if(!digits.length)throw Error("Type digits 0-9, * or #.");
 const t=+v.t||0.12,dur=digits.length*(t+t*0.5);return render(dur,44100,ctx=>{digits.forEach((d,i)=>{const start=i*(t+t*0.5);[LOW[d],HIGH[d]].forEach(f=>{const o=ctx.createOscillator();o.frequency.value=f;const g=ctx.createGain();g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(0.2,start+0.01);g.gain.setValueAtTime(0.2,start+t-0.01);g.gain.linearRampToValueAtTime(0,start+t);o.connect(g).connect(ctx.destination);o.start(start);o.stop(start+t)})})})},rows:v=>[["Digits",(v.n||"").length]]});
I["metronome"]=el=>genTool(el,{action:"Render click track",file:"metronome",fields:[N("b","BPM",120),N("n","Beats",16),{k:"a",l:"Accent every",v:"4",o:["1","2","3","4","6"]}],run:v=>{const bpm=Math.max(30,Math.min(260,+v.b||120)),beats=Math.max(1,Math.min(200,+v.n||16)),acc=+v.a||4;const spb=60/bpm;
 return render(beats*spb+0.2,44100,ctx=>{for(let i=0;i<beats;i++){const t=i*spb;const o=ctx.createOscillator();o.frequency.value=i%acc===0?1600:1000;const g=ctx.createGain();g.gain.setValueAtTime(i%acc===0?0.5:0.3,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.06);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+0.07)}})},rows:v=>[["Tempo",v.b+" BPM"],["Length",fmt(Math.round((+v.n||16)*60/(+v.b||120)*10)/10)+" s"]]});
I["noise-generator"]=el=>genTool(el,{action:"Generate noise",file:"noise",fields:[{k:"c",l:"Colour",v:"white",o:["white","pink","brown"]},N("d","Duration (seconds)",10),{k:"a",l:"Volume (0-1)",v:"0.25"}],run:v=>{const d=+v.d||10,a=Math.max(0,Math.min(1,+v.a||0.25));return render(d,44100,ctx=>{const len=Math.ceil(d*44100);const buf=ctx.createBuffer(1,len,44100);const data=buf.getChannelData(0);
  let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,last=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;let s;
   if(v.c=="white")s=w;
   else if(v.c=="pink"){b0=0.99886*b0+w*0.0555179;b1=0.99332*b1+w*0.0750759;b2=0.969*b2+w*0.153852;b3=0.8665*b3+w*0.3104856;b4=0.55*b4+w*0.5329522;b5=-0.7616*b5-w*0.016898;const p=b0+b1+b2+b3+b4+b5+b6+w*0.5362;b6=w*0.115926;s=p*0.11}
   else{last=(last+0.02*w)/1.02;s=last*3.5}
   data[i]=s*a}
  const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);src.start()})},rows:v=>[["Colour",v.c]]});
/* ---------- analysis ---------- */
I["audio-inspector"]=el=>{stage(el,`<label>Audio file<input type="file" id="f" accept="audio/*,video/*"></label><div id="pv" style="margin-top:12px"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)"></p>`);
 $("#f",el).onchange=async()=>{try{const f=$("#f",el).files[0];if(!f)return;$("#msg",el).textContent=PLTXT("Analysing…");const buf=await decodeFile(f);
  let peak=0,sum=0;for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>peak)peak=v;sum+=d[i]*d[i]}}
  const rms=Math.sqrt(sum/(buf.length*buf.numberOfChannels));
  $("#msg",el).textContent="";drawWave(buf,$("#pv",el));
  rows($("#res",el),[["File",f.name],["Size",kb(f.size)],["Type",f.type||"—"],["Duration",fmt(Math.round(buf.duration*100)/100)+" s"],["Sample rate",buf.sampleRate+" Hz"],["Channels",buf.numberOfChannels],["Peak",(20*Math.log10(peak||1e-8)).toFixed(2)+" dBFS"],["RMS",(20*Math.log10(rms||1e-8)).toFixed(2)+" dBFS"],["Samples",buf.length.toLocaleString()]])}catch(e){$("#msg",el).textContent=PLE(e)}}}
I["audio-waveform"]=el=>{stage(el,`<label>Audio file<input type="file" id="f" accept="audio/*,video/*"></label><div class="grid"><label>Width<input id="w" type="number" value="1600"></label><label>Height<input id="h" type="number" value="400"></label><label>Colour<input id="c" type="color" value="#4f46e5"></label><label>Background<input id="b" type="color" value="#ffffff"></label></div><button id="go">Render waveform</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose an audio file first.");const buf=await decodeFile(f);
  const W=Math.max(200,Math.min(4000,+$("#w",el).value||1600)),H=Math.max(80,Math.min(2000,+$("#h",el).value||400));
  const c=cv(W,H),x=c.getContext("2d");x.fillStyle=$("#b",el).value;x.fillRect(0,0,W,H);x.strokeStyle=$("#c",el).value;x.lineWidth=Math.max(1,Math.round(H/200));x.beginPath();
  const d=buf.getChannelData(0),step=Math.max(1,Math.floor(d.length/W));
  for(let i=0;i<W;i++){let mn=1,mx=-1;for(let j=0;j<step;j++){const v=d[i*step+j]||0;if(v<mn)mn=v;if(v>mx)mx=v}x.moveTo(i,H/2+mn*H/2*0.95);x.lineTo(i,H/2+mx*H/2*0.95)}x.stroke();
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);const b=await new Promise(r=>c.toBlob(r,"image/png"));
  $("#out",el).innerHTML="";link($("#out",el),{name:"waveform.png",bytes:b})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["audio-spectrogram"]=el=>{stage(el,`<label>Audio file<input type="file" id="f" accept="audio/*,video/*"></label><div class="grid"><label>FFT size<select id="s"><option>2048</option><option>1024</option><option>4096</option></select></label><label>Width<input id="w" type="number" value="1000"></label></div><button id="go">Draw spectrogram</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose an audio file first.");const buf=await decodeFile(f);
  const fft=+$("#s",el).value,W=Math.max(200,Math.min(2000,+$("#w",el).value||1000)),H=320;const c=cv(W,H),x=c.getContext("2d");const img=x.createImageData(W,H);
  const data=buf.getChannelData(0);const hop=Math.floor(data.length/W);const re=new Float32Array(fft),im=new Float32Array(fft);
  let bestFreq=0,bestMag=0;
  for(let col=0;col<W;col++){const off=col*hop;for(let i=0;i<fft;i++){re[i]=data[off+i]||0;im[i]=0}
   for(let i=1;i<fft;i++){let j=0,b=i;while(b>0){j=(j<<1)|(b&1);b>>=1}if(j>i){const t=re[i];re[i]=re[j];re[j]=t}}
   for(let size=2;size<=fft;size<<=1){const half=size>>1,step=-2*Math.PI/size;for(let i=0;i<fft;i+=size)for(let j=0;j<half;j++){const ang=step*j,wr=Math.cos(ang),wi=Math.sin(ang);const ur=re[i+j],ui=im[i+j];const vr=re[i+j+half]*wr-im[i+j+half]*wi,vi=re[i+j+half]*wi+im[i+j+half]*wr;re[i+j]=ur+vr;im[i+j]=ui+vi;re[i+j+half]=ur-vr;im[i+j+half]=ui-vi}}
   for(let bin=0;bin<H;bin++){const b2=Math.floor(bin/2);const mag=Math.hypot(re[b2],im[b2]);const v=Math.min(255,Math.round(255*Math.min(1,Math.log10(1+mag)*0.35)));
    const idx=((H-1-bin)*W+col)*4;img.data[idx]=v;img.data[idx+1]=v*0.6;img.data[idx+2]=v<80?255-v:v*0.9;img.data[idx+3]=255;
    if(mag>bestMag&&b2>0&&b2<fft/2){bestMag=mag;bestFreq=b2*buf.sampleRate/fft}}
  }
  x.putImageData(img,0,0);$("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);const b=await new Promise(r=>c.toBlob(r,"image/png"));
  $("#out",el).innerHTML="";link($("#out",el),{name:"spectrogram.png",bytes:b});
  rows($("#res",el),[["Dominant frequency",Math.round(bestFreq)+" Hz"],["Duration",fmt(Math.round(buf.duration*100)/100)+" s"],["Resolution",Math.round(buf.sampleRate/fft)+" Hz per bin"]])}catch(e){$("#out",el).textContent=PLE(e)}}}
/* ---------- video helpers ---------- */
const openVideo=async(file)=>{const v=document.createElement("video");v.src=URL.createObjectURL(file);v.muted=true;v.playsInline=true;await new Promise((ok,no)=>{v.onloadedmetadata=ok;v.onerror=()=>no(Error("This browser cannot read that video."))});return v};
const pickMime=()=>{const list=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm","video/mp4;codecs=avc1","video/mp4"];return list.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m))||""};
const record=async(file,opts)=>{const v=await openVideo(file);const{W,H,draw,audio=true,fps=30,from=0,to,rate=1}=opts;
 const c=cv(W,H),x=c.getContext("2d");const stream=c.captureStream(fps);
 let vs=null;try{vs=v.captureStream? v.captureStream():null;if(audio&&vs)vs.getAudioTracks().forEach(t=>stream.addTrack(t))}catch(e){}
 const mime=pickMime();const rec=new MediaRecorder(stream,{mimeType:mime||undefined,videoBitsPerSecond:opts.bitrate||4e6});const chunks=[];
 rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};const done=new Promise(r=>rec.onstop=()=>r(new Blob(chunks,{type:mime||"video/webm"})));
 v.currentTime=from||0;await new Promise(r=>v.onseeked=r);v.playbackRate=rate;
 rec.start(200);await v.play();
 const end=to==null?null:to;
 return await new Promise((resolve,reject)=>{const stop=()=>{try{rec.stop();v.pause()}catch(e){}done.then(resolve)};
  const tick=()=>{if(end!=null&&v.currentTime>=end)return stop();if(v.ended||v.paused&&!end)return stop();draw(x,v,W,H);requestAnimationFrame(tick)};
  v.onended=stop;tick();setTimeout(()=>{if(rec.state=="recording")stop()},Math.max(4000,(end!=null?(end-(from||0)):(v.duration||30))*1000/Math.max(0.25,rate)+4000))})};
const videoTool=(el,cfg)=>{stage(el,`<label>Video file<input type="file" id="f" accept="video/*"></label><div class="grid" id="opts"></div><button id="go">${cfg.action||"Process"}</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)">Re-encoded in your browser in real time — keep this tab open until it finishes.</p>`);
 const box=$("#opts",el);window.H.mk(box,cfg.fields||[]);
 const run=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a video first.");const v=window.H.vals(box,cfg.fields||[]);
  $("#msg",el).textContent=PLTXT("Re-encoding… keep this tab open.");const blob=await cfg.run(f,v,node=>{try{if(!node)return;node.style.maxWidth="100%";node.style.borderRadius="8px";$("#pv",el).innerHTML="";$("#pv",el).append(node)}catch(e){}});
  $("#msg",el).textContent="";$("#out",el).innerHTML="";link($("#out",el),{name:cfg.file||"output.webm",bytes:blob});
  rows($("#res",el),[["Output",kb(blob.size)],["Type",blob.type||"video/webm"],...(cfg.rows?cfg.rows(v):[])])}catch(e){$("#msg",el).textContent=PLE(e)}};
 $("#go",el).onclick=run;if(cfg.fields)box.oninput=box.onchange=run};
I["video-inspector"]=el=>{stage(el,`<label>Video file<input type="file" id="f" accept="video/*"></label><div id="pv" style="margin-top:12px"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)"></p>`);
 $("#f",el).onchange=async()=>{try{const f=$("#f",el).files[0];if(!f)return;const v=await openVideo(f);v.controls=true;v.style.maxWidth="100%";$("#pv",el).innerHTML="";$("#pv",el).append(v);
  const r=[];r.push(["File",f.name],["Size",kb(f.size)],["Type",f.type||"—"],["Duration",fmt(Math.round(v.duration*100)/100)+" s"],["Resolution",v.videoWidth+"×"+v.videoHeight],["Aspect",(v.videoWidth/v.videoHeight).toFixed(2)+":1"]);
  if(v.videoWidth)r.push(["Megapixels",(v.videoWidth*v.videoHeight/1e6).toFixed(2)+" MP"]);
  rows($("#res",el),r)}catch(e){$("#msg",el).textContent=PLE(e)}}}
I["video-thumbnails"]=el=>{stage(el,`<label>Video file<input type="file" id="f" accept="video/*"></label><div class="grid"><label>Columns<input id="c" type="number" value="4"></label><label>Rows<input id="r" type="number" value="3"></label><label>Thumb width<input id="w" type="number" value="320"></label></div><button id="go">Make grid</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a video first.");const v=await openVideo(f);
  const cols=Math.max(1,Math.min(10,+$("#c",el).value||4)),rowsN=Math.max(1,Math.min(10,+$("#r",el).value||3)),tw=Math.max(80,Math.min(800,+$("#w",el).value||320));
  const th=Math.round(tw*(v.videoHeight||9)/(v.videoWidth||16));const c=cv(cols*tw,rowsN*th),x=c.getContext("2d");x.fillStyle="#0f172a";x.fillRect(0,0,c.width,c.height);
  const total=cols*rowsN;for(let i=0;i<total;i++){v.currentTime=(v.duration/(total+1))*(i+1);await new Promise(r=>v.onseeked=r);
   x.drawImage(v,(i%cols)*tw,Math.floor(i/cols)*th,tw,th);x.fillStyle="rgba(0,0,0,.6)";x.fillRect((i%cols)*tw+4,Math.floor(i/cols)*th+4,54,18);x.fillStyle="#fff";x.font="12px system-ui";x.fillText(v.currentTime.toFixed(1)+"s",(i%cols)*tw+8,Math.floor(i/cols)*th+17)}
  $("#pv",el).innerHTML="";c.style.maxWidth="100%";$("#pv",el).append(c);const b=await new Promise(r=>c.toBlob(r,"image/png"));
  $("#out",el).innerHTML="";link($("#out",el),{name:"thumbnails.png",bytes:b})}catch(e){$("#out",el).textContent=PLE(e)}}}
I["video-frames"]=el=>{stage(el,`<label>Video file<input type="file" id="f" accept="video/*"></label><div class="grid"><label>Mode<select id="m"><option>Every N seconds</option><option>Specific times</option></select></label><label>Every N seconds<input id="n" type="number" step="0.5" value="1"></label><label>Times (comma separated)<input id="t" placeholder="0.5, 2, 4.5"></label></div><button id="go">Extract frames</button><div id="pv" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a video first.");const v=await openVideo(f);
  let times=[];if($("#m",el).value=="Specific times")times=$("#t",el).value.split(",").map(s=>parseFloat(s)).filter(n=>!isNaN(n));
  else{const n=Math.max(0.1,+$("#n",el).value||1);for(let t=0;t<v.duration&&times.length<120;t+=n)times.push(t)}
  if(!times.length)throw Error("Give at least one time.");
  const Z=await loadJS("https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js","JSZip");const zip=new Z();$("#pv",el).innerHTML="";$("#out",el).innerHTML="";
  for(let i=0;i<times.length;i++){v.currentTime=Math.min(times[i],Math.max(0,v.duration-0.05));await new Promise(r=>v.onseeked=r);
   const c=cv(v.videoWidth||640,v.videoHeight||360);c.getContext("2d").drawImage(v,0,0);const b=await new Promise(r=>c.toBlob(r,"image/png"));
   if(i<6){c.style.maxWidth="150px";$("#pv",el).append(c)}zip.file(`frame-${String(i+1).padStart(3,"0")}-${times[i].toFixed(2)}s.png`,await b.arrayBuffer())}
  const z=await zip.generateAsync({type:"blob"});link($("#out",el),{name:"video-frames.zip",bytes:z});rows($("#res",el),[["Frames",times.length],["Archive",kb(z.size)]])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["video-trim"]=el=>videoTool(el,{action:"Trim video",file:"trimmed.webm",fields:[N("s","Start (seconds)",0),N("e","End (seconds)",5)],run:async(f,v,preview)=>{const vd=await openVideo(f);const dur=Math.min(v.e||vd.duration,vd.duration);if(v.s>=dur)throw Error("The end has to be after the start.");
 v.kept=dur-v.s;return record(f,{W:vd.videoWidth,H:vd.videoHeight,from:v.s,to:dur,draw:(x,vid,W,H)=>x.drawImage(vid,0,0,W,H)})},rows:v=>[["Trimmed",fmt(Math.round((v.kept||0)*100)/100)+" s"]]});
I["video-speed"]=el=>videoTool(el,{action:"Change speed",file:"speed.webm",fields:[N("r","Speed (0.25-4)",2)],run:async(f,v)=>{const vd=await openVideo(f);const r=Math.max(0.25,Math.min(4,+v.r||1));
 return record(f,{W:vd.videoWidth,H:vd.videoHeight,rate:r,draw:(x,vid,W,H)=>x.drawImage(vid,0,0,W,H)})},rows:v=>[["Speed",v.r+"×"]]});
I["video-compress"]=el=>videoTool(el,{action:"Compress",file:"compressed.webm",fields:[N("w","Max width (px)",960),N("b","Video bitrate (Mbps)",1.5)],run:async(f,v)=>{const vd=await openVideo(f);const s=Math.min(1,(+v.w||960)/(vd.videoWidth||960));const W=Math.round(vd.videoWidth*s),H=Math.round(vd.videoHeight*s);
 return record(f,{W,H,bitrate:Math.max(2e5,(+v.b||1.5)*1e6),draw:(x,vid,w,h)=>x.drawImage(vid,0,0,w,h)})},rows:v=>[["Resolution cap",v.w+" px"],["Bitrate",v.b+" Mbps"]]});
I["video-resize"]=el=>videoTool(el,{action:"Resize",file:"resized.webm",fields:[N("w","Width (px)",1280),N("h","Height (0 = keep ratio)",0)],run:async(f,v)=>{const vd=await openVideo(f);const W=Math.max(2,+v.w||1280),H=+v.h||Math.round(vd.videoHeight*W/vd.videoWidth);
 return record(f,{W,H,draw:(x,vid,w,h)=>x.drawImage(vid,0,0,w,h)})},rows:v=>[["Output width",v.w+" px"]]});
I["video-crop"]=el=>videoTool(el,{action:"Crop",file:"cropped.webm",fields:[{k:"a",l:"Aspect",v:"1:1",o:["1:1","9:16","4:5","16:9"]}],run:async(f,v)=>{const vd=await openVideo(f);const[a,b]=v.a.split(":").map(Number);
 const src=Math.min(vd.videoWidth/b,vd.videoHeight/a);const sw=Math.round(src*b),sh=Math.round(src*a);const sx=Math.round((vd.videoWidth-sw)/2),sy=Math.round((vd.videoHeight-sh)/2);
 return record(f,{W:sw,H:sh,draw:(x,vid,w,h)=>x.drawImage(vid,sx,sy,sw,sh,0,0,w,h)})},rows:v=>[["Aspect",v.a]]});
I["video-rotate"]=el=>videoTool(el,{action:"Rotate / flip",file:"rotated.webm",fields:[{k:"r",l:"Rotate",v:"90",o:["90","180","270"]},{k:"f",l:"Flip",v:"none",o:["none","horizontal","vertical"]}],run:async(f,v)=>{const vd=await openVideo(f);const r=+v.r||0;const W=r%180?vd.videoHeight:vd.videoWidth,H=r%180?vd.videoWidth:vd.videoHeight;
 return record(f,{W,H,draw:(x,vid,w,h)=>{x.save();x.translate(w/2,h/2);x.rotate(r*Math.PI/180);x.scale(v.f=="horizontal"?-1:1,v.f=="vertical"?-1:1);x.drawImage(vid,-w/2,-h/2,r%180?h:w,r%180?w:h);x.restore()}})},rows:v=>[["Rotate",v.r+"°"],["Flip",v.f]]});
I["mute-video"]=el=>videoTool(el,{action:"Remove audio",file:"muted.webm",fields:[],run:async(f)=>{const vd=await openVideo(f);return record(f,{W:vd.videoWidth,H:vd.videoHeight,audio:false,draw:(x,vid,W,H)=>x.drawImage(vid,0,0,W,H)})},rows:()=>[["Audio","removed"]]});
/* ---------- video converter: real transcode with mediabunny (audio kept, nothing uploaded) ---------- */
let _mbl=null;
const loadMB=()=>_mbl||(_mbl=import((window.PLROOT||"")+"/vendor/mediabunny/mediabunny.min.js?v="+((window.PLSET&&window.PLSET.build)||"1")));
const VFMT={mp4:{x:"mp4",t:"video/mp4"},webm:{x:"webm",t:"video/webm"},m4a:{x:"m4a",t:"audio/mp4"},mp3:{x:"mp3",t:"audio/mpeg"},wav:{x:"wav",t:"audio/wav"}};
const aOnly=f=>f==="m4a"||f==="mp3"||f==="wav";
const clk=t=>{t=Math.max(0,t||0);const m=Math.floor(t/60),s=t-m*60;return m+":"+(s<10?"0":"")+s.toFixed(1)};
const savePct=(a,b)=>b>0?Math.round((1-a/b)*100):0;
I["video-converter"]=el=>{
 const nocodec=typeof window.VideoEncoder==="undefined";
 stage(el,`<label class="drop" id="drop">${PLT("Drop a video here, or choose a file","اسحب فيديو هنا، أو اختار ملف")}<input type="file" id="f" accept="video/*,.mkv,.mov,.mp4,.webm,.m4v"></label>
 <p class="msg" id="info" style="color:var(--mute)"></p>
 <video id="pv" controls playsinline preload="metadata" style="display:none;max-width:100%;border-radius:10px;margin:10px 0"></video>
 <div class="grid">
 <label>${PLT("Output","الناتج")}<select id="fmt"><option value="mp4">MP4 (H.264)</option><option value="webm">WebM</option><option value="m4a">${PLT("Audio only","صوت بس")} · M4A</option><option value="wav">${PLT("Audio only","صوت بس")} · WAV</option><option value="mp3" data-need="mp3" style="display:none">${PLT("Audio only","صوت بس")} · MP3</option></select></label>
 <label>${PLT("Quality","الجودة")}<select id="q"><option value="high">${PLT("High","عالي")}</option><option value="medium" selected>${PLT("Balanced","متوازن")}</option><option value="low">${PLT("Small file","ملف صغير")}</option></select></label>
 <label>${PLT("Size","المقاس")}<select id="sz"><option value="1">100%</option><option value="0.75">75%</option><option value="0.5">50%</option><option value="0.25">25%</option></select></label>
 <label>${PLT("Start","البداية")} <b id="sv">0:00.0</b><input id="s" type="range" min="0" max="0" step="0.1" value="0"></label>
 <label>${PLT("End","النهاية")} <b id="ev">0:00.0</b><input id="e" type="range" min="0" max="0" step="0.1" value="0"></label>
 <label style="display:flex;align-items:center;gap:8px;flex-direction:row"><input type="checkbox" id="mu"> ${PLT("Remove audio","شيل الصوت")}</label>
 </div>
 <p class="msg" id="hint" style="color:var(--mute)"></p>
 <button id="go"${nocodec?" disabled":""}>${PLT("Convert","حوّل")}</button>
 <div id="pw" style="display:none;margin:12px 0"><div style="height:8px;background:#e3e0d9;border-radius:99px;overflow:hidden"><div id="bar" style="height:100%;width:0;background:#2b4eff;transition:width .15s"></div></div><p class="msg" id="pct" style="color:var(--mute)"></p></div>
 <div class="outs" id="out"></div><dl id="res"></dl>
 <p class="msg" id="msg" style="color:var(--mute)"></p>`);
 const $i=s=>$("#"+s,el),msg=$i("msg");
 if(nocodec){msg.textContent=PLT("This browser has no WebCodecs, so it cannot convert video. Open this page in Chrome, Edge or a recent Safari.","المتصفح ده مفيهوش WebCodecs، فمش قادر يحوّل فيديو. افتح الصفحة دي في كروم أو إيدج أو سفاري حديث.");return}
 let file=null,dur=0,vw=0,vh=0,hasA=false,base="video",caps={aac:false,avc:false,vp:false,mp3:false};
 const setRange=d=>{const s=$i("s"),e=$i("e");s.max=d;e.max=d;s.value=0;e.value=d;$i("sv").textContent=clk(0);$i("ev").textContent=clk(d)};
 const syncT=()=>{$i("sv").textContent=clk(+$i("s").value);$i("ev").textContent=clk(+$i("e").value);if(+$i("s").value>+$i("e").value-0.1)$i("s").value=Math.max(0,+$i("e").value-0.1)};
 $i("s").oninput=$i("e").oninput=syncT;
 const load=async f=>{try{
  file=f;base=(f.name||"video").replace(/\.[^.]+$/,"");msg.textContent="";$i("out").innerHTML="";$i("res").innerHTML="";$i("info").textContent=PLT("Reading the file…","بيقرا الملف…");
  const m=await loadMB();
  const input=new m.Input({source:new m.BlobSource(f),formats:m.ALL_FORMATS});
  dur=await input.computeDuration();
  const vt=await input.getPrimaryVideoTrack();
  const at=await input.getPrimaryAudioTrack();
  hasA=!!at;vw=vt?await vt.getDisplayWidth():0;vh=vt?await vt.getDisplayHeight():0;
  setRange(dur);
  const pv=$i("pv");if(pv.src)URL.revokeObjectURL(pv.src);pv.src=URL.createObjectURL(f);pv.style.display="block";
  $i("info").textContent=[f.name,kb(f.size),clk(dur),vw?vw+"×"+vh:"",hasA?PLT("with audio","بصوت"):PLT("no audio","من غير صوت")].filter(Boolean).join(" · ");
  const avc=vw?await m.canEncodeVideo("avc",{width:Math.min(vw,1920),height:Math.min(vh,1080)}).catch(()=>false):false;
  const wv=(vw?(await m.canEncodeVideo("vp9").catch(()=>false))||(await m.canEncodeVideo("vp8").catch(()=>false)):false);
  const aac=await m.canEncodeAudio("aac").catch(()=>false);
  const mp3=await m.canEncodeAudio("mp3").catch(()=>false);
  caps={aac:aac,avc:avc,vp:wv,mp3:mp3};
  const opts={mp4:avc,webm:wv,m4a:aac,wav:true,mp3:mp3};
  [...$i("fmt").options].forEach(o=>{const ok=opts[o.value]&&(vw||aOnly(o.value));o.style.display=ok?"":"none";o.disabled=!ok});
  $i("fmt").options[0].textContent=hasA&&!aac?"MP4 (H.264 + Opus)":"MP4 (H.264)";
  $i("fmt").options[1].textContent="WebM"+(hasA?" (VP9 + Opus)":" (VP9)");
  hint();
  const f0=$i("fmt"),first=[...f0.options].find(o=>!o.disabled);if(f0.selectedOptions[0]&&f0.selectedOptions[0].disabled&&first)f0.value=first.value;
  if(!vw){$i("mu").checked=false;$i("mu").disabled=true;$i("sz").disabled=true}
  if(![...f0.options].some(o=>!o.disabled))msg.textContent=PLT("This browser can encode none of these formats for that file.","المتصفح ده مش قادر يرمّز أي صيغة من دي للملف ده.");
 }catch(e){msg.textContent=PLE(e)}};
 $i("f").onchange=()=>{const f=$i("f").files[0];if(f)load(f)};
 const lab=$i("drop");
 ["dragenter","dragover"].forEach(t=>lab.addEventListener(t,e=>{e.preventDefault();lab.style.borderColor="#2b4eff"}));
 ["dragleave","drop"].forEach(t=>lab.addEventListener(t,e=>{e.preventDefault();lab.style.borderColor=""}));
 lab.addEventListener("drop",e=>{const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)load(f)});
 const hint=()=>{const f=$i("fmt").value,h=$i("hint");if(!h)return;
  h.textContent=(f==="mp4"&&hasA&&!caps.aac)?PLT("Your browser cannot encode AAC, so this MP4 keeps its audio as Opus: it plays in Chrome and on Android, but not on iPhone. Pick WebM, or tick Remove audio.","متصفحك مش بيعرف يرمّز AAC، فالملف ده هيبقى فيه صوت Opus: بيشتغل في كروم وأندرويد، ومش بيشتغل على آيفون. اختار WebM أو علّم على شيل الصوت."):""};
 $i("fmt").onchange=hint;
 $i("go").onclick=async()=>{try{
  if(!file)throw Error(PLT("Choose a video first.","اختار فيديو الأول."));
  const fmt=$i("fmt").value,q=$i("q").value,scale=+$i("sz").value,mute=$i("mu").checked;
  const st=Math.max(0,Math.min(+$i("s").value,Math.max(0,dur-0.2))),en=Math.min(dur,Math.max(st+0.1,+$i("e").value));
  msg.textContent="";$i("out").innerHTML="";$i("res").innerHTML="";$i("go").disabled=true;
  $i("pw").style.display="block";$i("bar").style.width="0%";$i("pct").textContent=PLT("Starting… keep this tab open.","بيبدأ… سيب التاب مفتوح.");
  const t0=performance.now(),m=await loadMB();
  const input=new m.Input({source:new m.BlobSource(file),formats:m.ALL_FORMATS});
  const format=fmt==="mp4"?new m.Mp4OutputFormat():fmt==="webm"?new m.WebMOutputFormat():fmt==="m4a"?new m.Mp4OutputFormat():fmt==="mp3"?new m.Mp3OutputFormat():new m.WavOutputFormat();
  const output=new m.Output({format,target:new m.BufferTarget()});
  const video=(aOnly(fmt)||!vw)?{discard:true}:{width:Math.max(2,Math.round(vw*scale/2)*2),quality:new m.Quality(q),fit:"contain"};
  const audio=(mute||!hasA)?{discard:true}:{quality:new m.Quality(q)};
  const conv=await m.Conversion.init({input,output,video,audio,trim:{start:st,end:en}});
  if(!conv.isValid)throw Error(PLT("This browser cannot encode that combination. Try WebM, or a smaller size.","المتصفح مش قادر يرمّز التركيبة دي. جرّب WebM أو مقاس أصغر."));
  conv.onProgress=p=>{$i("bar").style.width=Math.round(p*100)+"%";$i("pct").textContent=Math.round(p*100)+"%"};
  await conv.execute();
  const blob=new Blob([output.target.buffer],{type:VFMT[fmt].t});
  const secs=((performance.now()-t0)/1000);
  const outW=aOnly(fmt)?0:Math.max(2,Math.round(vw*scale/2)*2);
  $i("out").innerHTML="";link($i("out"),{name:base+"."+VFMT[fmt].x,bytes:blob});
  rows($i("res"),[
   [PLT("Before","قبل"),kb(file.size)],
   [PLT("After","بعد"),kb(blob.size)+(savePct(blob.size,file.size)>0?" ("+savePct(blob.size,file.size)+"% "+PLT("smaller","أصغر")+")":"")],
   [PLT("Time taken","الوقت"),secs<1?"<1 s":secs.toFixed(1)+" s"],
   [PLT("Length","الطول"),clk(en-st)],
   ...(outW?[[PLT("Resolution","المقاس"),outW+"×"+Math.round(vh*scale/2)*2]]:[]),
   [PLT("Format","الصيغة"),fmt.toUpperCase()+" · "+(fmt==="wav"?"PCM":fmt==="webm"?"VP9"+(hasA&&!mute?" + Opus":""):"H.264"+(hasA&&!mute?(caps.aac?" + AAC":" + Opus"):""))+(mute||!hasA?" · "+PLT("no audio","من غير صوت"):"")]
  ]);
  $i("pct").textContent=PLT("Done.","خلص.");
 }catch(e){msg.textContent=PLE(e);$i("pct").textContent=""}
 finally{$i("go").disabled=false;setTimeout(()=>{$i("pw").style.display="none"},1200)}
 }};
I["extract-audio"]=el=>{stage(el,`<label>Video file<input type="file" id="f" accept="video/*,audio/*"></label><div class="grid"><label>Start (seconds)<input id="s" type="number" value="0"></label><label>End (0 = to the end)<input id="e" type="number" value="0"></label><label>Fade in (s)<input id="fi" type="number" step="0.1" value="0"></label></div><button id="go">Extract audio</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a video first.");const buf=await decodeFile(f);
  const s=+$("#s",el).value||0,e=+$("#e",el).value||buf.duration;let out=slice(buf,s,Math.min(e,buf.duration));
  const fi=+$("#fi",el).value||0;if(fi>0){out=clone(out);const sr=out.sampleRate,n=Math.min(out.length,Math.round(fi*sr));for(let c=0;c<out.numberOfChannels;c++){const d=out.getChannelData(c);for(let i=0;i<n;i++)d[i]*=i/n}}
  const blob=toWav(out);$("#out",el).innerHTML="";link($("#out",el),{name:"audio.wav",bytes:blob});drawWave(out,$("#pv",el));
  rows($("#res",el),[["Duration",fmt(Math.round(out.duration*100)/100)+" s"],["Sample rate",out.sampleRate+" Hz"],["Channels",out.numberOfChannels],["File",kb(blob.size)]])}catch(e){$("#out",el).textContent=PLE(e)}}}
I["video-to-gif"]=el=>{stage(el,`<label>Video file<input type="file" id="f" accept="video/*"></label><div class="grid"><label>Start (seconds)<input id="s" type="number" value="0"></label><label>Length (seconds)<input id="l" type="number" value="3"></label><label>FPS<input id="r" type="number" value="10"></label><label>Width (px)<input id="w" type="number" value="480"></label></div><button id="go">Make GIF</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)"></p>`);
 $("#go",el).onclick=async()=>{try{const f=$("#f",el).files[0];if(!f)throw Error("Choose a video first.");const v=await openVideo(f);
  const start=Math.max(0,+$("#s",el).value||0),len=Math.max(0.2,Math.min(20,+$("#l",el).value||3)),fps=Math.max(2,Math.min(24,+$("#r",el).value||10)),W=Math.max(80,Math.min(1200,+$("#w",el).value||480));
  const H=Math.round((v.videoHeight||9)*W/(v.videoWidth||16));
  const gifenc=await import("https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js");const{GIFEncoder,quantize,applyPalette}=gifenc;const enc=GIFEncoder();
  const c=cv(W,H),x=c.getContext("2d");const frames=Math.min(200,Math.round(len*fps));$("#msg",el).textContent="Capturing "+frames+" frames…";
  for(let i=0;i<frames;i++){v.currentTime=Math.min(start+i/fps,Math.max(0,v.duration-0.05));await new Promise(r=>v.onseeked=r);x.drawImage(v,0,0,W,H);
   const data=x.getImageData(0,0,W,H).data;const pal=quantize(data,256);enc.writeFrame(applyPalette(data,pal),W,H,{palette:pal,delay:Math.round(1000/fps)})}
  enc.finish();const blob=new Blob([enc.bytes()],{type:"image/gif"});$("#msg",el).textContent="";
  $("#pv",el).innerHTML="";const im=document.createElement("img");im.src=URL.createObjectURL(blob);im.style.maxWidth="100%";$("#pv",el).append(im);
  $("#out",el).innerHTML="";link($("#out",el),{name:"video.gif",bytes:blob});rows($("#res",el),[["Frames",frames],["Size",W+"×"+H],["File",kb(blob.size)]])}catch(e){$("#msg",el).textContent=PLE(e)}}}
I["gif-maker-media"]=el=>{stage(el,`<label>Images (in order)<input type="file" id="f" accept="image/*" multiple></label><div class="grid"><label>Frame delay (ms)<input id="d" type="number" value="120"></label><label>Width (px)<input id="w" type="number" value="480"></label></div><button id="go">Make GIF</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl>`);
 $("#go",el).onclick=async()=>{try{const files=[...$("#f",el).files];if(files.length<2)throw Error("Choose at least two images.");
  const gifenc=await import("https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.esm.js");const{GIFEncoder,quantize,applyPalette}=gifenc;const enc=GIFEncoder();
  const W=Math.max(16,Math.min(1200,+$("#w",el).value||480)),delay=Math.max(20,+$("#d",el).value||120);let H=0;
  for(const f of files){const bm=await createImageBitmap(f);H=Math.round(bm.height*W/bm.width);const c=cv(W,H),x=c.getContext("2d");x.drawImage(bm,0,0,W,H);
   const data=x.getImageData(0,0,W,H).data;const pal=quantize(data,256);enc.writeFrame(applyPalette(data,pal),W,H,{palette:pal,delay})}
  enc.finish();const blob=new Blob([enc.bytes()],{type:"image/gif"});$("#pv",el).innerHTML="";const im=document.createElement("img");im.src=URL.createObjectURL(blob);im.style.maxWidth="100%";$("#pv",el).append(im);
  $("#out",el).innerHTML="";link($("#out",el),{name:"animation.gif",bytes:blob});rows($("#res",el),[["Frames",files.length],["Size",W+"×"+H],["File",kb(blob.size)]])}catch(e){$("#out",el).textContent=PLE(e)}}}
const recorder=(el,cfg)=>{stage(el,`<div class="grid"><label>${cfg.source}</label><label>Save as<select id="m"><option>WebM (audio + video)</option><option>Audio only (WebM)</option></select></label></div><button id="on">Start</button><button id="go">Stop & save</button><div id="pv" style="margin-top:12px"></div><div class="outs" id="out"></div><dl id="res"></dl><p class="msg" id="msg" style="color:var(--mute)">Recording happens in your browser. Nothing is uploaded.</p>`);
 let stream=null,rec=null,chunks=[],t0=0;
 $("#on",el).onclick=async()=>{try{stream=await cfg.getStream();const audioOnly=$("#m",el).value.startsWith("Audio");
  const tracks=audioOnly?stream.getAudioTracks():stream.getTracks();const st=new MediaStream(tracks);
  const mime=(audioOnly?["audio/webm;codecs=opus","audio/webm"]:["video/webm;codecs=vp9,opus","video/webm"]).find(m=>MediaRecorder.isTypeSupported(m))||"";
  rec=new MediaRecorder(st,{mimeType:mime||undefined});chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};rec.start(500);t0=Date.now();
  $("#msg",el).textContent=PLTXT("Recording… press Stop when you are done.");
  $("#pv",el).innerHTML="";const v=document.createElement("video");v.muted=true;v.autoplay=true;v.playsInline=true;v.srcObject=st;v.style.maxWidth="100%";$("#pv",el).append(v)}catch(e){$("#msg",el).textContent=PLE(e)}};
 $("#go",el).onclick=()=>{if(!rec)return $("#msg",el).textContent=PLTXT("Press Start first.");const mime=rec.mimeType||"video/webm";
  rec.onstop=()=>{const blob=new Blob(chunks,{type:mime});const ext=mime.includes("audio")?"webm":"webm";$("#out",el).innerHTML="";link($("#out",el),{name:(cfg.name||"recording")+"."+ext,bytes:blob});
   $("#msg",el).textContent=PLTXT("Saved.");rows($("#res",el),[["Length",fmt(Math.round((Date.now()-t0)/1000*10)/10)+" s"],["File",kb(blob.size)]]);stream.getTracks().forEach(t=>t.stop())};
  rec.stop()}};
I["voice-recorder"]=el=>recorder(el,{source:"Microphone",name:"voice-recording",getStream:()=>navigator.mediaDevices.getUserMedia({audio:true})});
I["webcam-recorder"]=el=>recorder(el,{source:"Camera and microphone",name:"webcam-recording",getStream:()=>navigator.mediaDevices.getUserMedia({video:{width:1280,height:720},audio:true})});
I["screen-recorder"]=el=>recorder(el,{source:"Screen, window or tab",name:"screen-recording",getStream:()=>navigator.mediaDevices.getDisplayMedia({video:true,audio:true})});
})();
