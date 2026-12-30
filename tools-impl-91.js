/* piclabs tools - batch 91: license generator, IBAN validator, security headers generator.
   Original code, MIT. Everything runs in the tab: no outside library, no upload, no network call. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const TXT=s=>(typeof window.PLTXT==="function"?window.PLTXT(s):s);
const E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const stage=(el,h)=>{el.className="stage live";el.innerHTML=h};
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const outBox=(id,extra="")=>`<div id="${id}" style="padding:12px 14px;border:1px solid var(--line);border-radius:12px;background:var(--bg);min-height:52px;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,monospace;font-size:.82rem;direction:ltr;text-align:left;${extra}"></div>`;
const copyBtn=(id,label)=>`<button type="button" id="${id}" style="justify-self:start">${label}</button>`;
const hookCopy=(el,btn,getText)=>{
  const b=$("#"+btn,el);if(!b)return;
  b.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(getText());const t=b.textContent;b.textContent=T("اتنسخ ✓","Copied ✓");setTimeout(()=>{b.textContent=t},1400);}
    catch(e){b.textContent=T("انسخ يدوي","Copy manually");}
  });
};
const dl=(text,name,type)=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([text],{type:type||"text/plain;charset=utf-8"}));
  a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
};
const row=(k,v)=>`<div style="display:flex;gap:10px;justify-content:space-between;border-bottom:1px dashed var(--line);padding:6px 0"><span style="color:var(--mute);font-size:.85rem">${k}</span><span style="font-weight:600;font-size:.9rem;word-break:break-all;text-align:${isAr()?"left":"right"}" dir="ltr">${E(v)}</span></div>`;

/* ================= 1. license generator ================= */
const LIC={
  "MIT":{spdx:"MIT",full:true,tag:"permissive",body:(y,a)=>`MIT License

Copyright (c) ${y} ${a}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`},
  "ISC":{spdx:"ISC",full:true,tag:"permissive",body:(y,a)=>`ISC License

Copyright (c) ${y} ${a}

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.`},
  "BSD-2-Clause":{spdx:"BSD-2-Clause",full:true,tag:"permissive",body:(y,a)=>`BSD 2-Clause License

Copyright (c) ${y}, ${a}
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.`},
  "BSD-3-Clause":{spdx:"BSD-3-Clause",full:true,tag:"permissive",body:(y,a)=>`BSD 3-Clause License

Copyright (c) ${y}, ${a}
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this
   list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright notice,
   this list of conditions and the following disclaimer in the documentation
   and/or other materials provided with the distribution.

3. Neither the name of the copyright holder nor the names of its
   contributors may be used to endorse or promote products derived from
   this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.`},
  "Apache-2.0":{spdx:"Apache-2.0",full:false,tag:"permissive",url:"https://www.apache.org/licenses/LICENSE-2.0.txt",body:(y,a)=>`Copyright ${y} ${a}

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    https://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.`},
  "MPL-2.0":{spdx:"MPL-2.0",full:false,tag:"weak copyleft",url:"https://mozilla.org/MPL/2.0/",body:(y,a)=>`Copyright (c) ${y} ${a}

This Source Code Form is subject to the terms of the Mozilla Public
License, v. 2.0. If a copy of the MPL was not distributed with this
file, You can obtain one at https://mozilla.org/MPL/2.0/.`},
  "GPL-3.0-or-later":{spdx:"GPL-3.0-or-later",full:false,tag:"strong copyleft",url:"https://www.gnu.org/licenses/gpl-3.0.txt",body:(y,a)=>`Copyright (C) ${y} ${a}

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.`},
  "LGPL-3.0-or-later":{spdx:"LGPL-3.0-or-later",full:false,tag:"weak copyleft",url:"https://www.gnu.org/licenses/lgpl-3.0.txt",body:(y,a)=>`Copyright (C) ${y} ${a}

This library is free software: you can redistribute it and/or modify
it under the terms of the GNU Lesser General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This library is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Lesser General Public License for more details.

You should have received a copy of the GNU Lesser General Public License
along with this library.  If not, see <https://www.gnu.org/licenses/>.`},
  "AGPL-3.0-or-later":{spdx:"AGPL-3.0-or-later",full:false,tag:"network copyleft",url:"https://www.gnu.org/licenses/agpl-3.0.txt",body:(y,a)=>`Copyright (C) ${y} ${a}

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program.  If not, see <https://www.gnu.org/licenses/>.`}
};
const TAGAR={"permissive":"متسامحة","weak copyleft":"كوبي-ليفت جزئي","strong copyleft":"كوبي-ليفت كامل","network copyleft":"كوبي-ليفت للسيرفرات"};

I["license-generator"]=el=>{
  const year=new Date().getFullYear();
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px">
      <label>${T("الرخصة","License")}<select id="lc-pick">${Object.keys(LIC).map(k=>`<option value="${k}">${k}</option>`).join("")}</select></label>
      <label>${T("السنة","Year")}<input id="lc-year" type="number" min="1970" max="2200" value="${year}" dir="ltr"></label>
      <label>${T("صاحب الحق (اسمك أو شركتك)","Copyright holder (you or your company)")}<input id="lc-author" dir="auto" placeholder="Mohamed Kamal"></label>
      <label>${T("اسم المشروع (اختياري)","Project name (optional)")}<input id="lc-proj" dir="auto" placeholder="my-project"></label>
    </div>
    <div id="lc-sum" style="font-size:.85rem;color:var(--mute)"></div>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      ${copyBtn("lc-copy",T("انسخ الرخصة","Copy the license"))}
      <button type="button" id="lc-dl">${T("نزّل LICENSE","Download LICENSE")}</button>
      ${copyBtn("lc-spdx",T("انسخ سطر SPDX","Copy the SPDX line"))}
    </div>
    ${outBox("lc-out","max-height:420px;overflow:auto;white-space:pre")}
  `)}
  ${note(T("بيكتب ملف الرخصة اللي تحطه في جذر المشروع: MIT وISC وBSD بنصهم الكامل، والإشعار الرسمي مع لينك النص الكامل لـApache وMPL وعائلة GPL. سطر SPDX هو اللي بيحتاجه package.json وهيدرز الكود. مفيش رفع لأي حاجة.","Writes the license file you drop in your project root: MIT, ISC and BSD word for word, and the official notice plus link for Apache, MPL and the GPL family. The SPDX line is the one package.json and your source headers want. Nothing is uploaded."))}
  </div>`);
  const pick=$("#lc-pick",el),yr=$("#lc-year",el),au=$("#lc-author",el),pr=$("#lc-proj",el),out=$("#lc-out",el),sum=$("#lc-sum",el);
  const spdxLine=()=>`SPDX-License-Identifier: ${LIC[pick.value].spdx}`;
  const build=()=>{
    const L=LIC[pick.value],y=Math.floor(+yr.value||year),a=(au.value||"").trim()||T("اسم صاحب الحق","the copyright holder");
    let txt=L.body(y,a);
    if(!L.full){
      txt=`${spdxLine()}
${txt}

${T("ملاحظة: ده الإشعار الرسمي المختصر. الرخصة دي لازم تحط نصها الكامل في ملف LICENSE — حمّله من:","Note: this is the official short notice. This license needs its full text in your LICENSE file - get it from:")} ${L.url}`;
    }
    out.textContent=txt;
    sum.innerHTML=`<b>${E(L.spdx)}</b> &middot; ${T(TAGAR[L.tag]||L.tag,L.tag)} &middot; ${L.full?T("النص الكامل جوه الصفحة","full text included"):T("إشعار + رابط للنص الكامل","notice + link to the full text")}`;
    return txt;
  };
  [pick,yr,au,pr].forEach(x=>{x.addEventListener("input",build);x.addEventListener("change",build)});
  hookCopy(el,"lc-copy",()=>out.textContent);
  hookCopy(el,"lc-spdx",spdxLine);
  $("#lc-dl",el).onclick=()=>{
    const name=((pr.value||"project").trim().replace(/[^\w.-]+/g,"-")||"project");
    dl(build(),"LICENSE","text/plain;charset=utf-8");
    out.dataset.name=name;
  };
  build();
};

/* ================= 2. IBAN validator ================= */
const IB=[
  ["EG",29,"Egypt","مصر",4,4],["SA",24,"Saudi Arabia","السعودية",4,2],["AE",23,"United Arab Emirates","الإمارات",4,3],
  ["KW",30,"Kuwait","الكويت",4,4],["QA",29,"Qatar","قطر",4,4],["BH",22,"Bahrain","البحرين",4,4],
  ["OM",23,"Oman","عُمان",4,3],["JO",30,"Jordan","الأردن",4,4],["LB",28,"Lebanon","لبنان",4,4],
  ["PS",29,"Palestine","فلسطين",4,4],["IQ",23,"Iraq","العراق",4,4],["TR",26,"Turkey","تركيا",4,5],
  ["MA",28,"Morocco","المغرب",4,3],["TN",24,"Tunisia","تونس",4,2],["DZ",26,"Algeria","الجزائر",4,3],
  ["LY",25,"Libya","ليبيا",4,3],["GB",22,"United Kingdom","بريطانيا",4,4],["DE",22,"Germany","ألمانيا",4,8],
  ["FR",27,"France","فرنسا",4,5],["ES",24,"Spain","إسبانيا",4,4],["IT",27,"Italy","إيطاليا",4,5],
  ["NL",18,"Netherlands","هولندا",4,4],["BE",16,"Belgium","بلجيكا",4,3],["CH",21,"Switzerland","سويسرا",4,5],
  ["AT",20,"Austria","النمسا",4,5],["PT",25,"Portugal","البرتغال",4,4],["IE",22,"Ireland","أيرلندا",4,4],
  ["PL",28,"Poland","بولندا",4,8],["SE",24,"Sweden","السويد",4,3],["NO",15,"Norway","النرويج",4,4],
  ["DK",18,"Denmark","الدنمارك",4,4],["FI",18,"Finland","فنلندا",4,6],["GR",27,"Greece","اليونان",4,3],
  ["CZ",24,"Czechia","التشيك",4,4],["HU",28,"Hungary","المجر",4,3],["RO",24,"Romania","رومانيا",4,4],
  ["BG",22,"Bulgaria","بلغاريا",4,4],["HR",21,"Croatia","كرواتيا",4,7],["SI",19,"Slovenia","سلوفينيا",4,5],
  ["SK",24,"Slovakia","سلوفاكيا",4,4],["LT",20,"Lithuania","ليتوانيا",4,5],["LV",21,"Latvia","لاتفيا",4,4],
  ["EE",20,"Estonia","إستونيا",4,2],["LU",20,"Luxembourg","لوكسمبورج",4,3],["MT",31,"Malta","مالطا",4,4],
  ["CY",28,"Cyprus","قبرص",4,3],["IS",26,"Iceland","آيسلندا",4,4],["UA",29,"Ukraine","أوكرانيا",4,6],
  ["BY",28,"Belarus","بيلاروسيا",4,4],["MD",24,"Moldova","مولدوفا",4,2],["GE",22,"Georgia","جورجيا",4,2],
  ["AM",23,"Armenia","أرمينيا",4,3],["AZ",28,"Azerbaijan","أذربيجان",4,4],["KZ",20,"Kazakhstan","كازاخستان",4,3],
  ["PK",24,"Pakistan","باكستان",4,4],["BR",29,"Brazil","البرازيل",4,8],["CR",22,"Costa Rica","كوستاريكا",4,3],
  ["DO",28,"Dominican Republic","الدومينيكان",4,4],["GT",28,"Guatemala","جواتيمالا",4,3],["SV",28,"El Salvador","السلفادور",4,4],
  ["CO",24,"Colombia","كولومبيا",4,4],["MU",30,"Mauritius","موريشيوس",4,4],["SC",31,"Seychelles","سيشل",4,4],
  ["SN",28,"Senegal","السنغال",4,3],["CI",28,"Ivory Coast","ساحل العاج",4,1],["CM",27,"Cameroon","الكاميرون",4,3],
  ["BF",27,"Burkina Faso","بوركينا فاسو",4,4],["ML",28,"Mali","مالي",4,1],["TG",28,"Togo","توجو",4,3],
  ["BJ",28,"Benin","بنين",4,3],["GA",27,"Gabon","الجابون",4,3],["MG",27,"Madagascar","مدغشقر",4,3],
  ["MZ",25,"Mozambique","موزمبيق",4,4],["AO",25,"Angola","أنجولا",4,4],["MR",27,"Mauritania","موريتانيا",4,4],
  ["NE",28,"Niger","النيجر",4,2],["KM",27,"Comoros","جزر القمر",4,3],["TD",27,"Chad","تشاد",4,3],
  ["CF",27,"Central African Republic","أفريقيا الوسطى",4,3],["CG",27,"Congo","الكونغو",4,3],["DJ",27,"Djibouti","جيبوتي",4,3]
];
const IBMAP={};IB.forEach(r=>IBMAP[r[0]]=r);
const mod97=s=>{let r=0;for(let i=0;i<s.length;i++){r=(r*10+(s.charCodeAt(i)-48))%97}return r};
const toNum=iban=>{
  const s=iban.slice(4)+iban.slice(0,4);
  let out="";
  for(const ch of s){
    if(ch>="0"&&ch<="9")out+=ch;
    else if(ch>="A"&&ch<="Z")out+=(ch.charCodeAt(0)-55);
    else return null;
  }
  return out;
};
const cleanIBAN=v=>String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const groupIBAN=v=>cleanIBAN(v).replace(/(.{4})(?=.)/g,"$1 ");

I["iban-validator"]=el=>{
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <label>${T("رقم الـIBAN","IBAN")}<input id="ib-in" dir="ltr" spellcheck="false" autocomplete="off" placeholder="EG38 0019 0005 0000 0000 2631 8000 2" style="font-family:ui-monospace,monospace;letter-spacing:.04em"></label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
      <button type="button" id="ib-clear">${T("فضّي","Clear")}</button>
      ${copyBtn("ib-copy",T("انسخ الـIBAN منظّم","Copy the formatted IBAN"))}
    </div>
    <div id="ib-res" style="display:grid;gap:6px"></div>
  `)}
  ${card(`
    <b style="font-size:.95rem">${T("تكوين IBAN من رقم الحساب","Build an IBAN from a BBAN")}</b>
    ${note(T("لو عندك كود الدولة ورقم الحساب بس، الأداة بتحسب رقمي التحقق.","If you have the country code and the account number, the tool works out the two check digits."))}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px">
      <label>${T("الدولة","Country")}<select id="ib-cc">${IB.slice().sort((a,b)=>a[0]<b[0]?-1:1).map(r=>`<option value="${r[0]}">${r[0]} - ${T(r[3],r[2])}</option>`).join("")}</select></label>
      <label>${T("رقم الحساب (BBAN)","Account number (BBAN)")}<input id="ib-bban" dir="ltr" spellcheck="false" placeholder="0019000500000000263180002"></label>
    </div>
    ${outBox("ib-built")}
    ${copyBtn("ib-copy2",T("انسخ الـIBAN","Copy the IBAN"))}
  `)}
  ${note(T("بيتأكد من رقمي التحقق، والدولة، والطول اللي الدولة دي بتستخدمه، وشيكسَم mod-97، وبعدها بيطلّع كود البنك وجزء الحساب. الجدول بيغطي مصر والخليج وأوروبا ومعظم دول الـIBAN. مفيش حاجة بتطلع من المتصفح.","Checks the two digits, the country, the length that country uses and the mod-97 checksum, then shows the bank code and the account part. The list covers Egypt, the Gulf, Europe and most IBAN countries. Nothing leaves the tab."))}
  </div>`);
  const inp=$("#ib-in",el),res=$("#ib-res",el),cc=$("#ib-cc",el),bban=$("#ib-bban",el),built=$("#ib-built",el);
  let lastGood="";
  const bad=(t,why)=>{
    res.innerHTML=`<div style="padding:10px 12px;border:1px solid var(--err,#c33);border-radius:12px;color:var(--err,#c33);font-size:.9rem">${E(t)}</div>${why?`<div style="font-size:.85rem;color:var(--mute)">${E(why)}</div>`:""}`;
  };
  const check=()=>{
    const raw=cleanIBAN(inp.value);
    if(!raw){res.innerHTML="";return}
    if(raw.length<5){bad(T("الرقم قصير جدًا","Too short to be an IBAN"));return}
    const cc2=raw.slice(0,2);
    if(!/^[A-Z]{2}$/.test(cc2)){bad(T("أول حرفين لازم يكونوا كود دولة بحروف إنجليزي","The first two characters must be a country code in letters"),T("مثال: EG, SA, AE","For example: EG, SA, AE"));return}
    const meta=IBMAP[cc2];
    const digits=raw.slice(2,4);
    if(!/^\d{2}$/.test(digits)){bad(T("الخانتان 3 و4 لازم يكونوا أرقام تحقق","Characters 3 and 4 must be the check digits"));return}
    const num=toNum(raw);
    const ok=num!==null&&mod97(num)===1;
    if(!meta){
      res.innerHTML=`<div style="padding:10px 12px;border:1px solid var(--line);border-radius:12px;font-size:.9rem">${T("الدولة "+cc2+" مش في جدول الأطوال، فاتأكدنا من الـchecksum بس.","Country "+cc2+" is not in the length table, so only the checksum was checked.")}</div>
      ${row(T("الحالة","Status"),ok?T("الـchecksum سليم","Checksum passes"):T("الـchecksum غلط","Checksum fails"))}
      ${row(T("منظّم","Formatted"),groupIBAN(raw))}`;
      if(ok)lastGood=raw;return;
    }
    const lenOk=raw.length===meta[1];
    const bank=raw.slice(meta[4],meta[4]+meta[5]);
    const bban=raw.slice(4);
    const status=ok&&lenOk;
    res.innerHTML=`
      <div style="padding:10px 12px;border:1px solid ${status?"var(--ok,#1a7f37)":"var(--err,#c33)"};border-radius:12px;font-weight:700;font-size:.95rem;color:${status?"var(--ok,#1a7f37)":"var(--err,#c33)"}">${status?T("✔ IBAN صحيح","✔ Valid IBAN"):T("✘ IBAN غلط","✘ Invalid IBAN")}</div>
      ${row(T("منظّم","Formatted"),groupIBAN(raw))}
      ${row(T("الدولة","Country"),`${cc2} - ${T(meta[3],meta[2])}`)}
      ${row(T("الطول","Length"),`${raw.length} / ${meta[1]}`)}
      ${row(T("أرقام التحقق","Check digits"),raw.slice(2,4))}
      ${row(T("كود البنك","Bank code"),bank||"-")}
      ${row(T("رقم الحساب","Account part"),bban)}
      ${row("mod-97",ok?"1":T("مش 1","not 1"))}
      ${!lenOk?`<div style="font-size:.85rem;color:var(--err,#c33)">${T("الطول مش مطابق: "+meta[0]+" لازم يكون "+meta[1]+" خانة.","Wrong length: "+meta[0]+" IBANs have "+meta[1]+" characters.")}</div>`:""}`;
    if(status)lastGood=raw;
  };
  const buildFromBBAN=()=>{
    const code=cc.value,b=cleanIBAN(bban.value),meta=IBMAP[code];
    if(!b){built.textContent="";return}
    if(!/^[0-9A-Z]+$/.test(b)){built.textContent=T("رقم الحساب فيه رموز مش مسموحة","The account number has characters that are not allowed");return}
    if(meta&&b.length!==meta[1]-4){
      built.textContent=T(`الطول مش مطابق: ${code} محتاج ${meta[1]-4} خانة بعد كود الدولة وأرقام التحقق، وإنت كتبت ${b.length}.`,`Wrong length: ${code} needs ${meta[1]-4} characters after the country code and check digits, you typed ${b.length}.`);
      return;
    }
    const num=toNum(code+"00"+b);
    if(num===null){built.textContent=T("رقم الحساب فيه حروف مش مفهومة","The account number has characters that cannot be read");return}
    const cd=String(98-mod97(num)).padStart(2,"0");
    built.textContent=groupIBAN(code+cd+b);
  };
  inp.addEventListener("input",check);
  inp.addEventListener("blur",()=>{const v=cleanIBAN(inp.value);if(v.length>4)inp.value=groupIBAN(v)});
  $("#ib-clear",el).onclick=()=>{inp.value="";res.innerHTML="";inp.focus()};
  hookCopy(el,"ib-copy",()=>groupIBAN(inp.value));
  hookCopy(el,"ib-copy2",()=>built.textContent||"");
  cc.addEventListener("change",buildFromBBAN);bban.addEventListener("input",buildFromBBAN);
};

/* ================= 3. security headers generator ================= */
I["security-headers-generator"]=el=>{
  stage(el,`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:grid;gap:10px">
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="sh-hsts" checked style="width:auto"> ${T("HSTS: اجبر المتصفح على HTTPS","HSTS: force HTTPS")}</label>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;padding-inline-start:26px">
        <label>${T("المدة (ثواني)","Max age (seconds)")}<input id="sh-age" type="number" min="0" step="60" value="31536000" dir="ltr"></label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sh-sub" checked style="width:auto"> includeSubDomains</label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sh-pre" style="width:auto"> preload</label>
      </div>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="sh-nosniff" checked style="width:auto"> ${T("X-Content-Type-Options: nosniff","X-Content-Type-Options: nosniff")}</label>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
        <label>${T("X-Frame-Options","X-Frame-Options")}<select id="sh-frame"><option value="SAMEORIGIN" selected>SAMEORIGIN</option><option value="DENY">DENY</option><option value="">${T("من غير","none")}</option></select></label>
        <label>${T("Referrer-Policy","Referrer-Policy")}<select id="sh-ref">
          <option value="strict-origin-when-cross-origin" selected>strict-origin-when-cross-origin</option>
          <option value="no-referrer">no-referrer</option>
          <option value="same-origin">same-origin</option>
          <option value="origin-when-cross-origin">origin-when-cross-origin</option>
          <option value="">${T("من غير","none")}</option></select></label>
        <label>${T("Cross-Origin-Opener-Policy","Cross-Origin-Opener-Policy")}<select id="sh-coop"><option value="same-origin" selected>same-origin</option><option value="same-origin-allow-popups">same-origin-allow-popups</option><option value="">${T("من غير","none")}</option></select></label>
        <label>${T("Cross-Origin-Resource-Policy","Cross-Origin-Resource-Policy")}<select id="sh-corp"><option value="same-origin" selected>same-origin</option><option value="same-site">same-site</option><option value="cross-origin">cross-origin</option><option value="">${T("من غير","none")}</option></select></label>
      </div>
      <label style="display:flex;gap:10px;align-items:center"><input type="checkbox" id="sh-perm" checked style="width:auto"> ${T("اقفل الكاميرا والميكروفون والموقع والدفع","Deny camera, microphone, location and payment")}</label>
      <label>${T("Content-Security-Policy","Content-Security-Policy")}<select id="sh-csp">
        <option value="off">${T("من غير CSP","no CSP")}</option>
        <option value="basic" selected>${T("أساسي (self + inline styles)","basic (self + inline styles)")}</option>
        <option value="strict">${T("صارم (self فقط)","strict (self only)")}</option>
        <option value="custom">${T("مخصص","custom")}</option></select></label>
      <label id="sh-csp-wrap" style="display:none">${T("اكتب الدايركتيفز","CSP directives")}<textarea id="sh-csp-txt" rows="4" dir="ltr" spellcheck="false" placeholder="default-src 'self'; img-src 'self' data:; script-src 'self'"></textarea></label>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <label style="display:flex;gap:8px;align-items:center">${T("صيغة المخرَج","Output")}
          <select id="sh-fmt">
            <option value="nginx" selected>nginx</option>
            <option value="apache">Apache / .htaccess</option>
            <option value="headers">Cloudflare Pages / Netlify (_headers)</option>
            <option value="express">Express (Node)</option>
            <option value="raw">${T("هيدرز خام","Raw headers")}</option>
          </select></label>
        ${copyBtn("sh-copy",T("انسخ","Copy"))}
        <button type="button" id="sh-dl">${T("نزّل الملف","Download")}</button>
      </div>
    </div>
    ${outBox("sh-out","max-height:420px;overflow:auto")}
  `)}
  ${note(T("بيبني هيدرز الرد اللي بتمنع الـclickjacking وsniffing الـMIME والمحتوى المختلط، وبيكتبها لـnginx أو Apache أو Cloudflare Pages أو Netlify أو Express. ابدأ الـCSP في وضع report-only لو موقعك بيحمّل سكربتات خارجية، وبعدين شدّه. مفيش رفع لأي حاجة.","Builds the response headers that stop clickjacking, MIME sniffing and mixed content, and writes them for nginx, Apache, Cloudflare Pages, Netlify or Express. Start the CSP in report-only if your site loads third-party scripts, then tighten it. Nothing is uploaded."))}
  </div>`);
  const g=id=>$("#"+id,el);
  const cspFor=()=>{
    const m=g("sh-csp").value;
    if(m==="off")return "";
    if(m==="basic")return "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'self'";
    if(m==="strict")return "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'";
    return (g("sh-csp-txt").value||"").replace(/\s+/g," ").trim();
  };
  const pairs=()=>{
    const p=[];
    if(g("sh-hsts").checked){
      const age=Math.max(0,Math.floor(+g("sh-age").value||0));
      p.push(["Strict-Transport-Security",`max-age=${age}${g("sh-sub").checked?"; includeSubDomains":""}${g("sh-pre").checked?"; preload":""}`]);
    }
    if(g("sh-nosniff").checked)p.push(["X-Content-Type-Options","nosniff"]);
    if(g("sh-frame").value)p.push(["X-Frame-Options",g("sh-frame").value]);
    if(g("sh-ref").value)p.push(["Referrer-Policy",g("sh-ref").value]);
    if(g("sh-coop").value)p.push(["Cross-Origin-Opener-Policy",g("sh-coop").value]);
    if(g("sh-corp").value)p.push(["Cross-Origin-Resource-Policy",g("sh-corp").value]);
    if(g("sh-perm").checked)p.push(["Permissions-Policy","camera=(), microphone=(), geolocation=(), payment=()"]);
    const csp=cspFor();
    if(csp)p.push(["Content-Security-Policy",csp]);
    return p;
  };
  const render=()=>{
    const list=pairs(),fmt=g("sh-fmt").value;
    let txt="";
    if(fmt==="nginx")txt=list.map(([k,v])=>`add_header ${k} "${v}" always;`).join("\n");
    else if(fmt==="apache")txt=list.map(([k,v])=>`Header always set ${k} "${v}"`).join("\n");
    else if(fmt==="headers")txt="/*\n"+list.map(([k,v])=>`  ${k}: ${v}`).join("\n");
    else if(fmt==="express")txt="app.use((req,res,next)=>{\n"+list.map(([k,v])=>`  res.setHeader(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join("\n")+"\n  next();\n});";
    else txt=list.map(([k,v])=>`${k}: ${v}`).join("\n");
    g("sh-out").textContent=txt||T("مفيش هيدرز مختارة","No headers selected");
    return txt;
  };
  ["sh-hsts","sh-age","sh-sub","sh-pre","sh-nosniff","sh-frame","sh-ref","sh-coop","sh-corp","sh-perm","sh-csp","sh-csp-txt","sh-fmt"].forEach(id=>{
    const x=g(id);x.addEventListener("input",render);x.addEventListener("change",render);
  });
  g("sh-csp").addEventListener("change",()=>{g("sh-csp-wrap").style.display=g("sh-csp").value==="custom"?"grid":"none"});
  hookCopy(el,"sh-copy",()=>g("sh-out").textContent);
  const names={nginx:"security-headers.conf",apache:".htaccess",headers:"_headers",express:"security-headers.js",raw:"headers.txt"};
  $("#sh-dl",el).onclick=()=>{const f=g("sh-fmt").value;dl(render(),names[f]||"headers.txt")};
  render();
};
})();
