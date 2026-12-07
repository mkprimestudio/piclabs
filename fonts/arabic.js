/* piclabs tools - Arabic text engine: shaping, bidi-lite, layout, PDF drawing */
(function(root){
  const ARE=/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const AR={};
  AR.isAr=ch=>ARE.test(ch);
  AR.has=s=>ARE.test(s||"");
  AR.shape=s=>{try{return (root.ArabicReshaper&&root.ArabicReshaper.convertArabic)?root.ArabicReshaper.convertArabic(s):s}catch(e){return s}};
  AR.runs=function(line){
    const out=[];let cur=null;
    for(const ch of (line||"")){
      const k=AR.isAr(ch)?"ar":"lt";
      if(!cur||cur.k!==k){cur={k:k,t:""};out.push(cur)}
      cur.t+=ch;
    }
    return out;
  };
  AR.rtl=function(line){
    let ar=0,lt=0;
    for(const r of AR.runs(line)){const n=r.t.replace(/\s/g,"").length;r.k==="ar"?ar+=n:lt+=n}
    return ar>0&&ar>=lt;
  };
  /* visual-order runs for one line */
  AR.layout=function(line,size,measure){
    const isRtl=AR.rtl(line);
    const SAFE=/^[\s0-9\u0660-\u0669\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF.:%\u066A,\u060C]+$/;
    if(isRtl&&SAFE.test(line)){
      const segs=AR.runs(line).map(r=>({k:r.k,t:r.k==="ar"?AR.shape(r.t):r.t,sp:/^\s|\s$/.test(r.t)})).reverse();
      const runs=[];let x=0;
      let pendingSpace=false;
      segs.forEach(sg=>{
        const t=sg.t.trim();
        if(!t){pendingSpace=true;return}
        const prev=runs[runs.length-1];
        if(prev&&pendingSpace){
          const sw=measure(" ",size,"lt");
          runs.push({text:" ",kind:"lt",x:x,w:sw});x+=sw;
        }
        pendingSpace=sg.sp;
        const w=measure(t,size,sg.k);runs.push({text:t,kind:sg.k,x:x,w:w});x+=w;
      });
      return {runs:runs,width:x,rtl:true};
    }
    let toks=AR.runs(line).map(r=>({k:r.k,t:r.k==="ar"?AR.shape(r.t):r.t}));
    if(isRtl)toks=toks.reverse();
    const runs=[];let x=0;
    for(const t of toks){const w=measure(t.t,size,t.k);runs.push({text:t.t,kind:t.k,x:x,w:w});x+=w}
    return {runs:runs,width:x,rtl:isRtl};
  };
  /* split text into display lines that fit maxW */
  AR.wrap=function(text,size,measure,maxW){
    const out=[];
    for(const para of String(text==null?"":text).split("\n")){
      if(!para.trim()){out.push("");continue}
      if(!maxW||maxW<8){out.push(para);continue}
      const words=para.split(/(\s+)/).filter(w=>w.length);
      let line="";
      for(const w of words){
        const test=line?line+w:w;
        if(AR.layout(test,size,measure).width>maxW&&line.trim()){
          out.push(line.replace(/\s+$/,""));line=/^\s+$/.test(w)?"":w;
        }else line=test;
      }
      if(line.trim())out.push(line.replace(/\s+$/,""));
    }
    return out.length?out:[""];
  };
  /* draw wrapped text onto a pdf-lib page. x,y = top-left in PDF coords of the box top */
  AR.drawPdf=function(page,opt){
    const {text,x,y,size,af,lf,color,align,boxW}=opt;
    const LB=opt.LB;
    const measure=(t,s,k)=>{const f=k==="ar"?af:lf;try{return f.widthOfTextAtSize(t,s)}catch(e){return t.length*s*0.5}};
    const lines=AR.wrap(text,size,measure,boxW);
    const lh=size*1.32;
    let baseline=y-size*0.92;
    for(const line of lines){
      const lay=AR.layout(line,size,measure);
      let sx=x;
      if(align==="right"||(align==="auto"&&lay.rtl))sx=x+boxW-lay.width;
      else if(align==="center")sx=x+(boxW-lay.width)/2;
      for(const r of lay.runs){
        if(!r.text)continue;
        const o={x:sx+r.x,y:baseline,size:size,font:r.kind==="ar"?af:lf,color:color};
        if(opt.opacity!=null)o.opacity=opt.opacity;
        page.drawText(r.text,o);
      }
      baseline-=lh;
    }
    return lines.length*lh;
  };
  root.AR=AR;
})(window);
