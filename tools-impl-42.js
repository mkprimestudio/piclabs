/* piclabs tools - batch 42: four tools that run entirely in the page.
   eta-invoice-qr  original; the printed e-invoice QR payload follows the Egyptian Tax Authority
                   layout (tag-length-value, then base64). QR encoding: qrcode-generator 1.4.4,
                   MIT, https://github.com/kazuhikoarase/qrcode-generator
   toml-json       original implementation of the TOML v1.0.0 spec (toml.io) in both directions
   gpa-calculator  original
   gantt-chart     original, draws the chart as SVG in the page
   Nothing is fetched at runtime: the QR encoder is inlined below. */
(()=>{
"use strict";
const I=window.IMPL||(window.IMPL={}),$=(s,r=document)=>r.querySelector(s);
const isAr=()=>{try{return document.documentElement.lang==="ar"}catch(e){return false}};
const T=(a,b)=>isAr()?a:b;
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const card=h=>`<div style="padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:grid;gap:12px">${h}</div>`;
const note=h=>`<p style="margin:0;color:var(--mute);font-size:.85rem;line-height:1.6">${h}</p>`;
const field=(label,inner)=>`<label style="display:grid;gap:6px;font-size:.9rem;color:var(--mute)">${label}${inner}</label>`;
const stat=(k,v)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed var(--line)"><span style="color:var(--mute)">${k}</span><b style="font-variant-numeric:tabular-nums;text-align:end">${v}</b></div>`;
const dl=(name,blob)=>{const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
const qrLib=()=>{
/* ---- qrcode-generator 1.4.4 - MIT - Kazuhiko Arase ---- */
const qrcode=(function(){
var qrcode=function(){function i(t,r){function a(t,r){g=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(l=4*u+17),e(0,0),e(l-7,0),e(0,l-7),i(),o(),v(t,r),7<=u&&h(t),null==n&&(n=w(u,f,c)),d(n,r)}var u=t,f=y[r],g=null,l=0,n=null,c=[],s={},e=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||l<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||l<=r+n||(g[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},o=function(){for(var t=8;t<l-8;t+=1)null==g[t][6]&&(g[t][6]=t%2==0);for(var r=8;r<l-8;r+=1)null==g[6][r]&&(g[6][r]=r%2==0)},i=function(){for(var t=B.getPatternPosition(u),r=0;r<t.length;r+=1)for(var e=0;e<t.length;e+=1){var n=t[r],o=t[e];if(null==g[n][o])for(var i=-2;i<=2;i+=1)for(var a=-2;a<=2;a+=1)g[n+i][o+a]=-2==i||2==i||-2==a||2==a||0==i&&0==a}},h=function(t){for(var r=B.getBCHTypeNumber(u),e=0;e<18;e+=1){var n=!t&&1==(r>>e&1);g[Math.floor(e/3)][e%3+l-8-3]=n}for(e=0;e<18;e+=1){n=!t&&1==(r>>e&1);g[e%3+l-8-3][Math.floor(e/3)]=n}},v=function(t,r){for(var e=f<<3|r,n=B.getBCHTypeInfo(e),o=0;o<15;o+=1){var i=!t&&1==(n>>o&1);o<6?g[o][8]=i:o<8?g[o+1][8]=i:g[l-15+o][8]=i}for(o=0;o<15;o+=1){i=!t&&1==(n>>o&1);o<8?g[8][l-o-1]=i:o<9?g[8][15-o-1+1]=i:g[8][15-o-1]=i}g[l-8][8]=!t},d=function(t,r){for(var e=-1,n=l-1,o=7,i=0,a=B.getMaskFunction(r),u=l-1;0<u;u-=2)for(6==u&&(u-=1);;){for(var f=0;f<2;f+=1)if(null==g[n][u-f]){var c=!1;i<t.length&&(c=1==(t[i]>>>o&1)),a(n,u-f)&&(c=!c),g[n][u-f]=c,-1==(o-=1)&&(i+=1,o=7)}if((n+=e)<0||l<=n){n-=e,e=-e;break}}},w=function(t,r,e){for(var n=b.getRSBlocks(t,r),o=M(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=C(i[u],l.getLength()-1).mod(l);a[u]=new Array(l.getLength()-1);for(g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=0<=s?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};s.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=x(t);break;case"Alphanumeric":e=m(t);break;case"Byte":e=L(t);break;case"Kanji":e=D(t);break;default:throw"mode:"+r}c.push(e),n=null},s.isDark=function(t,r){if(t<0||l<=t||r<0||l<=r)throw t+","+r;return g[t][r]},s.getModuleCount=function(){return l},s.make=function(){if(u<1){for(var t=1;t<40;t++){for(var r=b.getRSBlocks(t,f),e=M(),n=0;n<c.length;n++){var o=c[n];e.put(o.getMode(),4),e.put(o.getLength(),B.getLengthInBits(o.getMode(),t)),o.write(e)}var i=0;for(n=0;n<r.length;n++)i+=r[n].dataCount;if(e.getLengthInBits()<=8*i)break}u=t}a(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){a(!0,e);var n=B.getLostPoint(s);(0==e||n<t)&&(t=n,r=e)}return r}())},s.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<s.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<s.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=s.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},s.createSvgTag=function(t,r,e,n){var o={};"object"==typeof t&&(t=(o=t).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,f,c=s.getModuleCount()*t+2*r,g="";for(f="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",g+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',g+=o.scalable?"":' width="'+c+'px" height="'+c+'px"',g+=' viewBox="0 0 '+c+" "+c+'" ',g+=' preserveAspectRatio="xMinYMin meet"',g+=n.text||e.text?' role="img" aria-labelledby="'+p([n.id,e.id].join(" ").trim())+'"':"",g+=">",g+=n.text?'<title id="'+p(n.id)+'">'+p(n.text)+"</title>":"",g+=e.text?'<description id="'+p(e.id)+'">'+p(e.text)+"</description>":"",g+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',g+='<path d="',a=0;a<s.getModuleCount();a+=1)for(u=a*t+r,i=0;i<s.getModuleCount();i+=1)s.isDark(a,i)&&(g+="M"+(i*t+r)+","+u+f);return g+='" stroke="transparent" fill="black"/>',g+="</svg>"},s.createDataURL=function(o,t){o=o||2,t=void 0===t?4*o:t;var r=s.getModuleCount()*o+2*t,i=t,a=r-t;return I(r,r,function(t,r){if(i<=t&&t<a&&i<=r&&r<a){var e=Math.floor((t-i)/o),n=Math.floor((r-i)/o);return s.isDark(n,e)?0:1}return 1})},s.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=s.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=s.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=p(e),o+='"'),o+="/>"};var p=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return s.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*s.getModuleCount()+2*t,u=t,f=a-t,c={"██":"█","█ ":"▀"," █":"▄","  ":" "},g={"██":"▀","█ ":"▀"," █":" ","  ":" "},l="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<f&&u<=r&&r<f&&s.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<f&&u<=r+1&&r+1<f&&s.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",l+=t<1&&f<=r+1?g[i]:c[i];l+="\n"}return a%2&&0<t?l.substring(0,l.length-a-1)+Array(1+a).join("▀"):l.substring(0,l.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=s.getModuleCount()*t+2*r,u=r,f=a-r,c=Array(t+1).join("██"),g=Array(t+1).join("  "),l="",h="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),h="",n=0;n<a;n+=1)i=1,u<=n&&n<f&&u<=e&&e<f&&s.isDark(o,Math.floor((n-u)/t))&&(i=0),h+=i?c:g;for(o=0;o<t;o+=1)l+=h+"\n"}return l.substring(0,l.length-1)},s.renderTo2dContext=function(t,r){r=r||2;for(var e=s.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=s.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},s}i.stringToBytes=(i.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,i.createStringToBytes=function(u,f){var i=function(){function t(){var t=r.read();if(-1==t)throw"eof";return t}for(var r=S(u),e=0,n={};;){var o=r.read();if(-1==o)break;var i=t(),a=t()<<8|t();n[String.fromCharCode(o<<8|i)]=a,e+=1}if(e!=f)throw e+" != "+f;return n}(),a="?".charCodeAt(0);return function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);if(n<128)r.push(n);else{var o=i[t.charAt(e)];"number"==typeof o?(255&o)==o?r.push(o):(r.push(o>>>8),r.push(255&o)):r.push(a)}}return r}};var r,t,a=1,u=2,o=4,f=8,y={L:1,M:0,Q:3,H:2},e=0,n=1,c=2,g=3,l=4,h=5,s=6,v=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],(t={}).getBCHTypeInfo=function(t){for(var r=t<<10;0<=d(r)-d(1335);)r^=1335<<d(r)-d(1335);return 21522^(t<<10|r)},t.getBCHTypeNumber=function(t){for(var r=t<<12;0<=d(r)-d(7973);)r^=7973<<d(r)-d(7973);return t<<12|r},t.getPatternPosition=function(t){return r[t-1]},t.getMaskFunction=function(t){switch(t){case e:return function(t,r){return(t+r)%2==0};case n:return function(t,r){return t%2==0};case c:return function(t,r){return r%3==0};case g:return function(t,r){return(t+r)%3==0};case l:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case h:return function(t,r){return t*r%2+t*r%3==0};case s:return function(t,r){return(t*r%2+t*r%3)%2==0};case v:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},t.getErrorCorrectPolynomial=function(t){for(var r=C([1],0),e=0;e<t;e+=1)r=r.multiply(C([1,w.gexp(e)],0));return r},t.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case o:case f:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case o:return 16;case f:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case o:return 16;case f:return 12;default:throw"mode:"+t}}},t.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);5<i&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},t);function d(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r}var w=function(){for(var r=new Array(256),e=new Array(256),t=0;t<8;t+=1)r[t]=1<<t;for(t=8;t<256;t+=1)r[t]=r[t-4]^r[t-5]^r[t-6]^r[t-8];for(t=0;t<255;t+=1)e[r[t]]=t;var n={glog:function(t){if(t<1)throw"glog("+t+")";return e[t]},gexp:function(t){for(;t<0;)t+=255;for(;256<=t;)t-=255;return r[t]}};return n}();function C(n,o){if(void 0===n.length)throw n.length+"/"+o;var r=function(){for(var t=0;t<n.length&&0==n[t];)t+=1;for(var r=new Array(n.length-t+o),e=0;e<n.length-t;e+=1)r[e]=n[e+t];return r}(),i={getAt:function(t){return r[t]},getLength:function(){return r.length},multiply:function(t){for(var r=new Array(i.getLength()+t.getLength()-1),e=0;e<i.getLength();e+=1)for(var n=0;n<t.getLength();n+=1)r[e+n]^=w.gexp(w.glog(i.getAt(e))+w.glog(t.getAt(n)));return C(r,0)},mod:function(t){if(i.getLength()-t.getLength()<0)return i;for(var r=w.glog(i.getAt(0))-w.glog(t.getAt(0)),e=new Array(i.getLength()),n=0;n<i.getLength();n+=1)e[n]=i.getAt(n);for(n=0;n<t.getLength();n+=1)e[n]^=w.gexp(w.glog(t.getAt(n))+r);return C(e,0).mod(t)}};return i}function p(){var e=[],o={writeByte:function(t){e.push(255&t)},writeShort:function(t){o.writeByte(t),o.writeByte(t>>>8)},writeBytes:function(t,r,e){r=r||0,e=e||t.length;for(var n=0;n<e;n+=1)o.writeByte(t[n+r])},writeString:function(t){for(var r=0;r<t.length;r+=1)o.writeByte(t.charCodeAt(r))},toByteArray:function(){return e},toString:function(){var t="";t+="[";for(var r=0;r<e.length;r+=1)0<r&&(t+=","),t+=e[r];return t+="]"}};return o}var k,A,b=(k=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],(A={}).getRSBlocks=function(t,r){var e=function(t,r){switch(r){case y.L:return k[4*(t-1)+0];case y.M:return k[4*(t-1)+1];case y.Q:return k[4*(t-1)+2];case y.H:return k[4*(t-1)+3];default:return}}(t,r);if(void 0===e)throw"bad rs block @ typeNumber:"+t+"/errorCorrectionLevel:"+r;for(var n,o,i=e.length/3,a=[],u=0;u<i;u+=1)for(var f=e[3*u+0],c=e[3*u+1],g=e[3*u+2],l=0;l<f;l+=1)a.push((n=g,o=void 0,(o={}).totalCount=c,o.dataCount=n,o));return a},A),M=function(){var e=[],n=0,o={getBuffer:function(){return e},getAt:function(t){var r=Math.floor(t/8);return 1==(e[r]>>>7-t%8&1)},put:function(t,r){for(var e=0;e<r;e+=1)o.putBit(1==(t>>>r-e-1&1))},getLengthInBits:function(){return n},putBit:function(t){var r=Math.floor(n/8);e.length<=r&&e.push(0),t&&(e[r]|=128>>>n%8),n+=1}};return o},x=function(t){var r=a,n=t,e={getMode:function(){return r},getLength:function(t){return n.length},write:function(t){for(var r=n,e=0;e+2<r.length;)t.put(o(r.substring(e,e+3)),10),e+=3;e<r.length&&(r.length-e==1?t.put(o(r.substring(e,e+1)),4):r.length-e==2&&t.put(o(r.substring(e,e+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return e},m=function(t){var r=u,n=t,e={getMode:function(){return r},getLength:function(t){return n.length},write:function(t){for(var r=n,e=0;e+1<r.length;)t.put(45*o(r.charAt(e))+o(r.charAt(e+1)),11),e+=2;e<r.length&&t.put(o(r.charAt(e)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return e},L=function(t){var r=o,e=i.stringToBytes(t),n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=0;r<e.length;r+=1)t.put(e[r],8)}};return n},D=function(t){var r=f,e=i.stringToBytesFuncs.SJIS;if(!e)throw"sjis not supported.";!function(){var t=e("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=e(t),n={getMode:function(){return r},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return n},S=function(t){var e=t,n=0,o=0,i=0,r={read:function(){for(;i<8;){if(n>=e.length){if(0==i)return-1;throw"unexpected end of file./"+i}var t=e.charAt(n);if(n+=1,"="==t)return i=0,-1;t.match(/^\s$/)||(o=o<<6|a(t.charCodeAt(0)),i+=6)}var r=o>>>i-8&255;return i-=8,r}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return r},I=function(t,r,e){for(var n=function(t,r){var n=t,o=r,l=new Array(t*r),e={setPixel:function(t,r,e){l[r*n+t]=e},write:function(t){t.writeString("GIF87a"),t.writeShort(n),t.writeShort(o),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(n),t.writeShort(o),t.writeByte(0);var r=i(2);t.writeByte(2);for(var e=0;255<r.length-e;)t.writeByte(255),t.writeBytes(r,e,255),e+=255;t.writeByte(r.length-e),t.writeBytes(r,e,r.length-e),t.writeByte(0),t.writeString(";")}},i=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,o=h(),i=0;i<r;i+=1)o.add(String.fromCharCode(i));o.add(String.fromCharCode(r)),o.add(String.fromCharCode(e));var a=p(),u=function(t){var e=t,n=0,o=0,r={write:function(t,r){if(t>>>r!=0)throw"length over";for(;8<=n+r;)e.writeByte(255&(t<<n|o)),r-=8-n,t>>>=8-n,n=o=0;o|=t<<n,n+=r},flush:function(){0<n&&e.writeByte(o)}};return r}(a);u.write(r,n);var f=0,c=String.fromCharCode(l[f]);for(f+=1;f<l.length;){var g=String.fromCharCode(l[f]);f+=1,o.contains(c+g)?c+=g:(u.write(o.indexOf(c),n),o.size()<4095&&(o.size()==1<<n&&(n+=1),o.add(c+g)),c=g)}return u.write(o.indexOf(c),n),u.write(e,n),u.flush(),a.toByteArray()},h=function(){var r={},e=0,n={add:function(t){if(n.contains(t))throw"dup key:"+t;r[t]=e,e+=1},size:function(){return e},indexOf:function(t){return r[t]},contains:function(t){return void 0!==r[t]}};return n};return e}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=p();n.write(a);for(var u=function(){function e(t){a+=String.fromCharCode(r(63&t))}var n=0,o=0,i=0,a="",t={},r=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return t.writeByte=function(t){for(n=n<<8|255&t,o+=8,i+=1;6<=o;)e(n>>>o-6),o-=6},t.flush=function(){if(0<o&&(e(n<<6-o),o=n=0),i%3!=0)for(var t=3-i%3,r=0;r<t;r+=1)a+="="},t.toString=function(){return a},t}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return i}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||57344<=n?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});
return qrcode;
})();
return qrcode;
};
/* ---------------- 2. TOML and JSON, both ways ---------------- */
const tomlParse=src=>{
  let s=String(src).replace(/^\uFEFF/,"").replace(/\r\n/g,"\n");
  let i=0,line=1;
  const fail=m=>{throw new Error(T("سطر "+line+": ","Line "+line+": ")+m)};
  const eof=()=>i>=s.length;
  const ws=()=>{while(!eof()&&(s[i]===" "||s[i]==="\t"))i++};
  const comment=()=>{if(s[i]==="#"){while(!eof()&&s[i]!=="\n")i++}};
  const newline=()=>{if(s[i]==="\n"){i++;line++;return true}return false};
  const skipBlank=()=>{for(;;){ws();comment();if(!newline())break}};
  const root={};
  let cur=root;
  const ESC={"b":"\b","t":"\t","n":"\n","f":"\f","r":"\r",'"':'"',"\\":"\\"};
  const basic=()=>{
    let out="";
    i++;
    for(;;){
      if(eof())fail(T("النص مش مقفول","unterminated string"));
      const c=s[i];
      if(c==="\n")fail(T("النص مش مقفول","unterminated string"));
      if(c==='"'){i++;return out}
      if(c==="\\"){
        i++;const e=s[i];
        if(e in ESC){out+=ESC[e];i++;continue}
        if(e==="u"||e==="U"){
          const len=e==="u"?4:8;const hex=s.slice(i+1,i+1+len);
          if(!new RegExp("^[0-9A-Fa-f]{"+len+"}$").test(hex))fail(T("كود يونيكود غير صالح","invalid unicode escape"));
          out+=String.fromCodePoint(parseInt(hex,16));i+=1+len;continue;
        }
        fail(T("علامة \\ غير معروفة","unknown escape"));
      }
      out+=c;i++;
    }
  };
  const multilineBasic=()=>{
    let out="";
    i+=3;
    if(s[i]==="\n"){i++;line++}
    for(;;){
      if(eof())fail(T("النص المش متعدد السطور مش مقفول","unterminated multi-line string"));
      if(s.slice(i,i+3)==='"""'){i+=3;return out}
      const c=s[i];
      if(c==="\\"){
        const nxt=s[i+1];
        if(nxt==="\n"||nxt===" "||nxt==="\t"||nxt==="\r"){
          i++;
          while(!eof()&&(s[i]===" "||s[i]==="\t"||s[i]==="\n")){if(s[i]==="\n")line++;i++}
          continue;
        }
        i++;const e=s[i];
        if(e in ESC){out+=ESC[e];i++;continue}
        if(e==="u"||e==="U"){
          const len=e==="u"?4:8;const hex=s.slice(i+1,i+1+len);
          if(!new RegExp("^[0-9A-Fa-f]{"+len+"}$").test(hex))fail(T("كود يونيكود غير صالح","invalid unicode escape"));
          out+=String.fromCodePoint(parseInt(hex,16));i+=1+len;continue;
        }
        fail(T("علامة \\ غير معروفة","unknown escape"));
      }
      if(c==="\n")line++;
      out+=c;i++;
    }
  };
  const literal=()=>{let out="";i++;for(;;){if(eof()||s[i]==="\n")fail(T("النص مش مقفول","unterminated string"));if(s[i]==="'"){i++;return out}out+=s[i];i++}};
  const multilineLiteral=()=>{
    let out="";i+=3;if(s[i]==="\n"){i++;line++}
    for(;;){if(eof())fail(T("النص المش متعدد السطور مش مقفول","unterminated multi-line string"));if(s.slice(i,i+3)==="'''"){i+=3;return out}if(s[i]==="\n")line++;out+=s[i];i++}
  };
  const string=()=>{
    if(s.slice(i,i+3)==='"""')return multilineBasic();
    if(s.slice(i,i+3)==="'''")return multilineLiteral();
    if(s[i]==='"')return basic();
    if(s[i]==="'")return literal();
    return null;
  };
  const key=()=>{
    ws();
    if(s[i]==='"'||s[i]==="'")return string();
    const m=/^[A-Za-z0-9_-]+/.exec(s.slice(i,i+200));
    if(!m)fail(T("مفتاح غير صالح","invalid key"));
    i+=m[0].length;return m[0];
  };
  const dottedKey=()=>{
    const parts=[key()];ws();
    while(s[i]==="."){i++;parts.push(key());ws()}
    return parts;
  };
  const scalar=()=>{
    const m=/^[^\s,\]\}#]+/.exec(s.slice(i,i+400));
    if(!m)fail(T("قيمة ناقصة","missing value"));
    const raw=m[0];i+=raw.length;
    if(raw==="true")return true;
    if(raw==="false")return false;
    const dm=/^\d{4}-\d{2}-\d{2}$/.test(raw);
    if(dm&&s[i]===" "&&/^\d{2}:\d{2}/.test(s.slice(i+1,i+7))){
      const t=/^\d{2}:\d{2}(:\d{2}(\.\d+)?)?([Zz]|[+-]\d{2}:\d{2})?/.exec(s.slice(i+1,i+20));
      i+=1+t[0].length;
      return raw+"T"+t[0];
    }
    if(/^\d{4}-\d{2}-\d{2}([Tt ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?([Zz]|[+-]\d{2}:\d{2})?)?$/.test(raw))return raw.replace(" ","T");
    if(/^\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(raw))return raw;
    const clean=raw.replace(/_/g,"");
    if(/^[+-]?0x[0-9A-Fa-f]+$/.test(clean))return parseInt(clean.replace("0x",""),16)*(clean[0]==="-"?-1:1);
    if(/^[+-]?0o[0-7]+$/.test(clean))return parseInt(clean.replace("0o",""),8)*(clean[0]==="-"?-1:1);
    if(/^[+-]?0b[01]+$/.test(clean))return parseInt(clean.replace("0b",""),2)*(clean[0]==="-"?-1:1);
    if(/^[+-]?(inf)$/.test(clean))return clean[0]==="-"?-Infinity:Infinity;
    if(/^[+-]?nan$/.test(clean))return NaN;
    if(/^[+-]?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(clean))return Number(clean);
    fail(T("قيمة مش مفهومة: "+raw,"could not read the value: "+raw));
  };
  const value=()=>{
    ws();
    const str=string();
    if(str!==null)return str;
    if(s[i]==="[")return array();
    if(s[i]==="{")return inlineTable();
    return scalar();
  };
  const array=()=>{
    i++;
    const out=[];
    for(;;){
      skipBlank();
      if(eof())fail(T("المصفوفة مش مقفولة","unterminated array"));
      if(s[i]==="]"){i++;return out}
      out.push(value());
      skipBlank();
      if(s[i]===","){i++;continue}
      skipBlank();
      if(s[i]==="]"){i++;return out}
      fail(T("ناقص فاصلة في المصفوفة","missing comma in the array"));
    }
  };
  const inlineTable=()=>{
    i++;
    const out={};
    ws();
    if(s[i]==="}"){i++;return out}
    for(;;){
      ws();
      const parts=dottedKey();
      if(s[i]!=="=")fail(T("ناقص = بعد المفتاح","missing = after a key"));
      i++;
      const v=value();
      let o=out;
      for(let k=0;k<parts.length-1;k++){
        if(!(parts[k] in o))o[parts[k]]={};
        if(typeof o[parts[k]]!=="object"||Array.isArray(o[parts[k]]))fail(T("تعارض في المفاتيح","key conflict"));
        o=o[parts[k]];
      }
      if(parts[parts.length-1] in o)fail(T("مفتاح مكرر: "+parts.join("."),"duplicate key: "+parts.join(".")));
      o[parts[parts.length-1]]=v;
      ws();
      if(s[i]===","){i++;continue}
      if(s[i]==="}"){i++;return out}
      fail(T("ناقص } في الجدول","missing } in the inline table"));
    }
  };
  const descend=(base,parts)=>{
    let o=base;
    for(const p of parts){
      if(!(p in o))o[p]={};
      let v=o[p];
      if(Array.isArray(v))v=v[v.length-1];
      if(typeof v!=="object"||v===null)fail(T("تعارض في المفاتيح عند "+p,"key conflict at "+p));
      o=v;
    }
    return o;
  };
  for(;;){
    skipBlank();
    if(eof())break;
    if(s[i]==="["){
      const isAot=s[i+1]==="[";
      i+=isAot?2:1;
      const parts=dottedKey();
      ws();
      if(isAot){if(s.slice(i,i+2)!=="]]")fail(T("ناقص ]]","missing ]] "));i+=2}
      else{if(s[i]!=="]")fail(T("ناقص ]","missing ]"));i++}
      const parent=descend(root,parts.slice(0,-1));
      const last=parts[parts.length-1];
      if(isAot){
        if(!(last in parent))parent[last]=[];
        if(!Array.isArray(parent[last]))fail(T("الجدول ده معرّف قبل كده كجدول عادي","this table is already a plain table"));
        const o={};parent[last].push(o);cur=o;
      }else{
        if(!(last in parent))parent[last]={};
        if(Array.isArray(parent[last]))fail(T("الجدول ده معرّف كـ [[ ]] قبل كده","this table was already opened with [[ ]]"));
        if(typeof parent[last]!=="object")fail(T("الجدول ده متعارض مع قيمة","this table conflicts with a value"));
        cur=parent[last];
      }
      ws();comment();
      if(!eof()&&s[i]!=="\n")fail(T("كلام زيادة بعد عنوان الجدول","extra text after a table header"));
      continue;
    }
    const parts=dottedKey();
    if(s[i]!=="=")fail(T("ناقص = بعد المفتاح","missing = after a key"));
    i++;
    const v=value();
    let o=cur;
    for(let k=0;k<parts.length-1;k++){
      const p=parts[k];
      if(!(p in o))o[p]={};
      if(typeof o[p]!=="object"||Array.isArray(o[p]))fail(T("تعارض في المفاتيح عند "+p,"key conflict at "+p));
      o=o[p];
    }
    const last=parts[parts.length-1];
    if(last in o)fail(T("مفتاح مكرر: "+parts.join("."),"duplicate key: "+parts.join(".")));
    o[last]=v;
    ws();comment();
    if(!eof()&&s[i]!=="\n")fail(T("كلام زيادة بعد القيمة","extra text after a value"));
  }
  return root;
};
const jsonToToml=v=>{
  const lines=[];
  const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
  const isAoT=x=>Array.isArray(x)&&x.length>0&&x.every(isObj);
  const escStr=s=>'"'+s.replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/\n/g,"\\n").replace(/\r/g,"\\r").replace(/\t/g,"\\t").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"))+'"';
  const val=x=>{
    if(typeof x==="string")return escStr(x);
    if(typeof x==="number"){if(Number.isNaN(x))return "nan";if(!isFinite(x))return x>0?"inf":"-inf";return String(x)}
    if(typeof x==="boolean")return x?"true":"false";
    if(x===null)return '""';
    if(Array.isArray(x))return "["+x.map(val).join(", ")+"]";
    return null;
  };
  const emit=(obj,prefix,arrHeader)=>{
    const scal=[],subs=[];
    for(const k of Object.keys(obj)){
      const x=obj[k];
      const key=/^[A-Za-z0-9_-]+$/.test(k)?k:escStr(k);
      const path=prefix?prefix+"."+key:key;
      if(isObj(x))subs.push(["t",path,x]);
      else if(isAoT(x))subs.push(["a",path,x]);
      else{const sv=val(x);if(sv!==null)scal.push(key+" = "+sv)}
    }
    if(prefix&&(arrHeader||scal.length||!subs.length))lines.push((arrHeader?"[[":"[")+prefix+(arrHeader?"]]":"]"));
    for(const l of scal)lines.push(l);
    for(const [kind,path,x] of subs){
      if(kind==="t"){lines.push("");emit(x,path,false)}
      else for(const o of x){lines.push("");emit(o,path,true)}
    }
  };
  if(!isObj(v))throw new Error(T("أول مستوى في JSON لازم يكون كائن { } عشان يتحول لـ TOML.","The top level of the JSON has to be an object { } to become TOML."));
  emit(v,"",false);
  while(lines.length&&lines[0]==="")lines.shift();
  return lines.join("\n")+"\n";
};
I["toml-json"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">
      ${field(T("الاتجاه","Direction"),`<select id="tj-dir"><option value="t2j">${T("من TOML إلى JSON","TOML → JSON")}</option><option value="j2t">${T("من JSON إلى TOML","JSON → TOML")}</option></select>`)}
      <button type="button" id="tj-sample">${T("جرّب مثال","Load a sample")}</button>
      <button type="button" id="tj-clear">${T("شيل الكل","Clear")}</button>
    </div>
    <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
      ${field(T("المدخل","Input"),`<textarea id="tj-in" rows="14" dir="ltr" spellcheck="false" placeholder="${T("الصق هنا…","Paste here…")}"></textarea>`)}
      ${field(T("الناتج","Output"),`<textarea id="tj-out" rows="14" dir="ltr" readonly></textarea>`)}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" id="tj-convert">${T("حوّل","Convert")}</button>
      <button type="button" id="tj-copy">${T("انسخ الناتج","Copy the result")}</button>
      <button type="button" id="tj-dl">${T("نزّل الملف","Download the file")}</button>
    </div>
    <div id="tj-msg" style="display:grid;gap:6px"></div>
  `)}
  ${note(T("بيقرا ويكتب TOML ١.٠: الجداول، وجداول المصفوفات، والجداول اللي جوه السطر، والنصوص المتعددة السطور، والتواريخ والأوقات، والأرقام بالست عشري والثماني والثنائي. التحويل كله جوه المتصفح.","Reads and writes TOML 1.0: tables, arrays of tables, inline tables, multi-line strings, dates and times, and hex, octal and binary numbers. The conversion runs in the browser."))}
  </div>`;
  const msg=(t,ok)=>{g("tj-msg").innerHTML=t?`<p style="margin:0;font-size:.85rem;color:${ok?"var(--ok, #1b7f3b)":"var(--err, #b00020)"}">${E(t)}</p>`:""};
  const SAMPLE_T=`# a small project file
title = "piclabs"
version = "1.4.0"
released = 2026-12-13T09:30:00Z
tags = ["tools", "browser", "toml"]

[owner]
name = "Mohamed"
city = "Alexandria"
vat = 0x2A

[build]
targets = ["web", "worker"]
strict = true
ratio = 1_000.5

[[tool]]
name = "toml-json"
langs = ["en", "ar"]

[[tool]]
name = "gpa-calculator"
langs = ["en", "ar"]
`;
  const SAMPLE_J=`{
  "title": "piclabs",
  "version": "1.4.0",
  "owner": {"name": "Mohamed", "city": "Alexandria"},
  "tags": ["tools", "browser"],
  "tool": [
    {"name": "toml-json", "langs": ["en", "ar"]},
    {"name": "gantt-chart", "langs": ["en", "ar"]}
  ]
}`;
  const run=()=>{
    const dir=g("tj-dir").value,inp=g("tj-in").value;
    if(!inp.trim()){g("tj-out").value="";msg("");return}
    try{
      if(dir==="t2j"){
        const obj=tomlParse(inp);
        g("tj-out").value=JSON.stringify(obj,null,2);
      }else{
        const obj=JSON.parse(inp);
        g("tj-out").value=jsonToToml(obj);
      }
      msg(T("تم ✓","Done ✓"),true);
    }catch(e){
      g("tj-out").value="";
      msg(e.message||String(e));
    }
  };
  g("tj-convert").onclick=run;
  g("tj-dir").onchange=()=>{run()};
  g("tj-in").addEventListener("input",()=>{clearTimeout(run._t);run._t=setTimeout(run,220)});
  g("tj-sample").onclick=()=>{g("tj-in").value=g("tj-dir").value==="t2j"?SAMPLE_T:SAMPLE_J;run()};
  g("tj-clear").onclick=()=>{g("tj-in").value="";g("tj-out").value="";msg("")};
  g("tj-copy").onclick=async()=>{if(!g("tj-out").value)return;try{await navigator.clipboard.writeText(g("tj-out").value);g("tj-copy").textContent=T("اتنسخ ✓","Copied ✓")}catch(e){g("tj-out").select()}};
  g("tj-dl").onclick=()=>{
    const dir=g("tj-dir").value;
    const body=g("tj-out").value;if(!body)return;
    dl(dir==="t2j"?"converted.json":"converted.toml",new Blob([body],{type:dir==="t2j"?"application/json":"text/plain"}));
  };
  g("tj-in").value=SAMPLE_T;run();
};
/* ---------------- 3. GPA calculator ---------------- */
I["gpa-calculator"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  const SCALE={"A+":4.0,"A":4.0,"A-":3.7,"B+":3.3,"B":3.0,"B-":2.7,"C+":2.3,"C":2.0,"C-":1.7,"D+":1.3,"D":1.0,"D-":0.7,"F":0};
  const AR_GRADE={"A+":"أ+","A":"أ","A-":"أ-","B+":"ب+","B":"ب","B-":"ب-","C+":"ج+","C":"ج","C-":"ج-","D+":"د+","D":"د","D-":"د-","F":"راسب"};
  let rows=[{n:"",h:3,g:"A"},{n:"",h:3,g:"B+"},{n:"",h:2,g:"A-"}];
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">
      ${field(T("طريقة الدرجات","Grade entry"),`<select id="gp-mode"><option value="letter">${T("حروف (A, B+, …)","Letters (A, B+, …)")}</option><option value="pct">${T("نسبة مئوية %","Percentage %")}</option></select>`)}
      <button type="button" id="gp-add">${T("زوّد مادة","Add a course")}</button>
      <button type="button" id="gp-clear">${T("ابدأ من جديد","Start over")}</button>
    </div>
    <div style="overflow-x:auto"><table id="gp-table" style="width:100%;border-collapse:collapse;font-size:.92rem">
      <thead><tr style="text-align:start;color:var(--mute);font-size:.8rem">
        <th style="text-align:start;padding:6px 4px">${T("المادة (اختياري)","Course (optional)")}</th>
        <th style="text-align:start;padding:6px 4px;width:110px">${T("الساعات","Credits")}</th>
        <th style="text-align:start;padding:6px 4px;width:150px">${T("الدرجة","Grade")}</th>
        <th style="width:44px"></th>
      </tr></thead><tbody id="gp-body"></tbody>
    </table></div>
  `)}
  ${card(`<div id="gp-res" style="display:grid;gap:2px"></div>`)}
  ${card(`
    <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
      ${field(T("معدل تراكمي سابق (اختياري)","Previous cumulative GPA (optional)"),`<input id="gp-prev" dir="ltr" inputmode="decimal" placeholder="3.10">`)}
      ${field(T("الساعات السابقة","Previous credit hours"),`<input id="gp-prevh" dir="ltr" inputmode="numeric" placeholder="60">`)}
    </div>
    <div id="gp-cum" style="display:grid;gap:2px"></div>
  `)}
  ${note(T("المعدل بيتحسب بوزن الساعات المعتمدة، على مقياس ٤.٠ الأمريكي (A=4.0, A-=3.7, B+=3.3 …). لو جامعتك بتستخدم مقياس تاني، اكتب الدرجات بالنسبة المئوية وهتطلع لك المتوسط الموزون. الحساب كله جوه المتصفح.","The GPA is weighted by credit hours on the 4.0 scale (A=4.0, A-=3.7, B+=3.3 …). If your university uses a different scale, switch to percentage and you get the credit-weighted average instead. Everything is computed in the page."))}
  </div>`;
  const letterOptions=sel=>Object.keys(SCALE).map(k=>`<option value="${k}"${k===sel?" selected":""}>${isAr()?AR_GRADE[k]+" ("+k+")":k}</option>`).join("");
  const draw=()=>{
    const mode=g("gp-mode").value;
    g("gp-body").innerHTML=rows.map((r,idx)=>`<tr data-i="${idx}">
      <td style="padding:4px"><input data-f="n" value="${E(r.n)}" dir="auto" placeholder="${T("اسم المادة","Course name")}" style="width:100%"></td>
      <td style="padding:4px"><input data-f="h" value="${E(r.h)}" dir="ltr" inputmode="decimal" style="width:100%"></td>
      <td style="padding:4px">${mode==="letter"
        ?`<select data-f="g" style="width:100%">${letterOptions(r.g)}</select>`
        :`<input data-f="g" value="${E(r.g)}" dir="ltr" inputmode="decimal" placeholder="85" style="width:100%">`}</td>
      <td style="padding:4px"><button type="button" data-del="${idx}" title="${T("امسح","Remove")}" style="padding:6px 10px">✕</button></td>
    </tr>`).join("");
    g("gp-body").querySelectorAll("input,select").forEach(inp=>{
      inp.addEventListener("input",()=>{
        const tr=inp.closest("tr"),idx=+tr.dataset.i,f=inp.dataset.f;
        rows[idx][f]=inp.value;
        if(f==="g"||f==="h")calc();
        if(f==="h"||f==="n")calc();
      });
      inp.addEventListener("change",()=>{const tr=inp.closest("tr"),idx=+tr.dataset.i;rows[idx][inp.dataset.f]=inp.value;calc()});
    });
    g("gp-body").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.del,1);if(!rows.length)rows.push({n:"",h:3,g:"A"});draw();calc()});
    calc();
  };
  const calc=()=>{
    const mode=g("gp-mode").value;
    let pts=0,hrs=0,bad=0;
    for(const r of rows){
      const h=Number(String(r.h).replace(/[, ]/g,""));
      if(!isFinite(h)||h<=0)continue;
      let p=null;
      if(mode==="letter")p=SCALE[r.g]!==undefined?SCALE[r.g]:null;
      else{const v=Number(String(r.g).replace(/[, %]/g,""));if(isFinite(v)&&String(r.g).trim()!=="")p=Math.max(0,Math.min(4,v/25))}
      if(p===null)continue;
      pts+=p*h;hrs+=h;bad++;
    }
    const gpa=hrs?pts/hrs:0;
    const pct=hrs?gpa*25:0;
    g("gp-res").innerHTML=[
      stat(T("المعدل الفصلي (٤.٠)","Semester GPA (4.0)"),hrs?gpa.toFixed(2):"—"),
      stat(T("المتوسط الموزون","Weighted average"),hrs?pct.toFixed(1)+"%":"—"),
      stat(T("الساعات المحسوبة","Credited hours"),hrs?String(hrs):"—"),
      stat(T("عدد المواد","Courses counted"),String(bad)),
      stat(T("نقاط الجودة","Quality points"),hrs?pts.toFixed(1):"—"),
    ].join("");
    const prev=Number(g("gp-prev").value),prevh=Number(g("gp-prevh").value);
    if(isFinite(prev)&&prev>0&&isFinite(prevh)&&prevh>0&&hrs){
      const cum=(prev*prevh+pts)/(prevh+hrs);
      g("gp-cum").innerHTML=stat(T("المعدل التراكمي بعد الفصل ده","Cumulative GPA after this term"),cum.toFixed(2))+stat(T("إجمالي الساعات","Total hours"),String(prevh+hrs));
    }else g("gp-cum").innerHTML=`<p style="margin:0;color:var(--mute);font-size:.85rem">${T("لو كتبت معدلك السابق وساعاته، هيطلع لك التراكمي بعد الفصل.","Add your previous GPA and hours to see the cumulative figure.")}</p>`;
  };
  g("gp-mode").onchange=()=>{rows=rows.map(r=>({n:r.n,h:r.h,g:g("gp-mode").value==="letter"?(SCALE[r.g]!==undefined?r.g:"A"):""}));draw()};
  g("gp-add").onclick=()=>{rows.push({n:"",h:3,g:g("gp-mode").value==="letter"?"B":""});draw()};
  g("gp-clear").onclick=()=>{rows=[{n:"",h:3,g:g("gp-mode").value==="letter"?"A":""}];draw()};
  g("gp-prev").addEventListener("input",calc);
  g("gp-prevh").addEventListener("input",calc);
  draw();
};
/* ---------------- 4. Gantt chart ---------------- */
I["gantt-chart"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  const DAY=86400000;
  const COLS=["#2b4eff","#e8590c","#0b7285","#7048e8","#c2255c","#2f9e44","#a15c00"];
  const AR_M=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  const EN_M=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const toMs=d=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||"");return m?Date.UTC(+m[1],+m[2]-1,+m[3]):null};
  const toStr=ms=>new Date(ms).toISOString().slice(0,10);
  const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())};
  const plus=(ms,n)=>ms+n*DAY;
  const iso=d=>toStr(d);
  let tasks=[
    {n:T("تخطيط","Planning"),s:iso(today()),e:iso(plus(today(),3))},
    {n:T("التنفيذ","Build"),s:iso(plus(today(),4)),e:iso(plus(today(),11))},
    {n:T("المراجعة","Review"),s:iso(plus(today(),10)),e:iso(plus(today(),14))},
  ];
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:.92rem">
      <thead><tr style="color:var(--mute);font-size:.8rem">
        <th style="text-align:start;padding:6px 4px">${T("المهمة","Task")}</th>
        <th style="text-align:start;padding:6px 4px;width:150px">${T("من","From")}</th>
        <th style="text-align:start;padding:6px 4px;width:150px">${T("إلى","To")}</th>
        <th style="width:44px"></th>
      </tr></thead><tbody id="gc-body"></tbody>
    </table></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <button type="button" id="gc-add">${T("زوّد مهمة","Add a task")}</button>
      <label style="display:flex;gap:6px;align-items:center;font-size:.85rem;color:var(--mute)"><input type="checkbox" id="gc-today" checked style="width:auto">${T("علّم على النهاردة","Mark today")}</label>
      <button type="button" id="gc-svg">${T("نزّل SVG","Download SVG")}</button>
      <button type="button" id="gc-png">${T("نزّل صورة PNG","Download PNG")}</button>
    </div>
  `)}
  ${card(`<div id="gc-wrap" style="overflow-x:auto;direction:ltr"></div>`)}
  ${note(T("اكتب المهام وتواريخها، والمخطط بيرسم نفسه على طول. التاريخ النهائي داخل في المدة. كل حاجة بتتحسب في المتصفح، ومفيش أي رفع.","Type the tasks and their dates and the chart draws itself. The end date is included. Everything is computed in the page and nothing is uploaded."))}
  </div>`;
  const drawRows=()=>{
    g("gc-body").innerHTML=tasks.map((t,idx)=>`<tr data-i="${idx}">
      <td style="padding:4px"><input data-f="n" value="${E(t.n)}" dir="auto" placeholder="${T("اسم المهمة","Task name")}" style="width:100%"></td>
      <td style="padding:4px"><input data-f="s" type="date" value="${E(t.s)}" style="width:100%"></td>
      <td style="padding:4px"><input data-f="e" type="date" value="${E(t.e)}" style="width:100%"></td>
      <td style="padding:4px"><button type="button" data-del="${idx}" style="padding:6px 10px">✕</button></td>
    </tr>`).join("");
    g("gc-body").querySelectorAll("input").forEach(inp=>{
      inp.addEventListener("input",()=>{const idx=+inp.closest("tr").dataset.i;tasks[idx][inp.dataset.f]=inp.value;render()});
      inp.addEventListener("change",()=>{const idx=+inp.closest("tr").dataset.i;tasks[idx][inp.dataset.f]=inp.value;render()});
    });
    g("gc-body").querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{tasks.splice(+b.dataset.del,1);if(!tasks.length)tasks.push({n:T("مهمة","Task"),s:iso(today()),e:iso(plus(today(),2))});drawRows();render()});
  };
  const render=()=>{
    const valid=tasks.map((t,i)=>({...t,i,sm:toMs(t.s),em:toMs(t.e)})).filter(t=>t.sm!==null&&t.em!==null);
    if(!valid.length){g("gc-wrap").innerHTML=`<p style="margin:0;color:var(--mute);font-size:.85rem">${T("اكتب تاريخ بداية وتاريخ نهاية لكل مهمة.","Give every task a start and an end date.")}</p>`;return}
    for(const t of valid)if(t.em<t.sm)t.em=t.sm;
    const min=Math.min(...valid.map(t=>t.sm)),max=Math.max(...valid.map(t=>t.em));
    const days=Math.round((max-min)/DAY)+1;
    const labelW=170,topH=46,rowH=34,padB=26;
    const cellW=Math.max(14,Math.min(44,Math.floor(880/Math.max(days,1))));
    const w=labelW+days*cellW+16,h=topH+valid.length*rowH+padB;
    const ar=isAr();
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Figtree, system-ui, sans-serif">`;
    svg+=`<rect width="${w}" height="${h}" fill="var(--panel, #fff)"/>`;
    let bands="";
    let d0=min;
    while(d0<=max){
      const dt=new Date(d0),m=dt.getUTCMonth(),y=dt.getUTCFullYear();
      let d1=d0;
      while(d1+DAY<=max&&new Date(d1+DAY).getUTCMonth()===m)d1+=DAY;
      const x=labelW+Math.round((d0-min)/DAY)*cellW, bw=Math.round((d1-d0)/DAY+1)*cellW;
      bands+=`<rect x="${x}" y="0" width="${bw}" height="${topH-18}" fill="var(--soft, #f3f1ec)"/><text x="${x+6}" y="20" font-size="11" fill="#5b6472">${(ar?AR_M[m]:EN_M[m])+" "+y}</text>`;
      d0=d1+DAY;
    }
    svg+=bands;
    const step=Math.max(1,Math.ceil(days/Math.max(1,Math.floor(860/cellW))));
    for(let k=0;k<days;k++){
      const x=labelW+k*cellW;
      if(k%step===0||cellW>=30){
        svg+=`<line x1="${x}" y1="${topH-18}" x2="${x}" y2="${h-padB}" stroke="#e6e2da"/>`;
        if(cellW>=22)svg+=`<text x="${x+cellW/2}" y="${topH-4}" font-size="9.5" fill="#8a93a0" text-anchor="middle">${new Date(min+k*DAY).getUTCDate()}</text>`;
      }
    }
    if(g("gc-today").checked){
      const t=today();
      if(t>=min&&t<=max){
        const x=labelW+(Math.round((t-min)/DAY)+0.5)*cellW;
        svg+=`<line x1="${x}" y1="${topH-18}" x2="${x}" y2="${h-padB}" stroke="#e8590c" stroke-dasharray="4 3"/><text x="${x+4}" y="${h-10}" font-size="9.5" fill="#e8590c">${T("النهاردة","today")}</text>`;
      }
    }
    valid.forEach((t,row)=>{
      const y=topH+row*rowH;
      const col=COLS[t.i%COLS.length];
      const bx=labelW+Math.round((t.sm-min)/DAY)*cellW;
      const bw=Math.max(cellW*0.6,(Math.round((t.em-t.sm)/DAY)+1)*cellW-3);
      const name=(t.n||"").trim()||T("بدون اسم","Untitled");
      svg+=`<text x="${labelW-10}" y="${y+rowH/2+4}" font-size="12" fill="#1b2130" text-anchor="end">${E(name.length>24?name.slice(0,23)+"…":name)}</text>`;
      svg+=`<rect x="${bx}" y="${y+6}" width="${bw}" height="${rowH-14}" rx="6" fill="${col}"><title>${E(name)} · ${t.s} → ${t.e}</title></rect>`;
      if(bw>76)svg+=`<text x="${bx+8}" y="${y+rowH/2+4}" font-size="10.5" fill="#fff">${Math.round((t.em-t.sm)/DAY)+1}${T(" يوم","d")}</text>`;
    });
    svg+=`<line x1="${labelW}" y1="${topH-18}" x2="${labelW}" y2="${h-padB}" stroke="#d7d2c8"/></svg>`;
    g("gc-wrap").innerHTML=svg;
    g("gc-wrap").dataset.svg=svg;
  };
  g("gc-add").onclick=()=>{const last=tasks[tasks.length-1];const base=last?toMs(last.e):today();tasks.push({n:T("مهمة","Task"),s:iso(plus(base||today(),1)),e:iso(plus(base||today(),4))});drawRows();render()};
  g("gc-today").onchange=render;
  const saveSvg=()=>{const svg=g("gc-wrap").dataset.svg;if(!svg)return null;return svg.replace('fill="var(--panel, #fff)"','fill="#ffffff"').replace(/var\(--soft, #f3f1ec\)/g,'#f3f1ec')};
  g("gc-svg").onclick=()=>{const s=saveSvg();if(s)dl("gantt-chart.svg",new Blob([s],{type:"image/svg+xml"}))};
  g("gc-png").onclick=()=>{
    const s=saveSvg();if(!s)return;
    const m=/width="(\d+)" height="(\d+)"/.exec(s);const w=+m[1],h=+m[2];
    const img=new Image();
    img.onload=()=>{
      const cv=document.createElement("canvas");cv.width=w*2;cv.height=h*2;
      const ctx=cv.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,cv.width,cv.height);ctx.scale(2,2);ctx.drawImage(img,0,0);
      cv.toBlob(b=>{if(b)dl("gantt-chart.png",b)},"image/png");
    };
    img.onerror=()=>{};
    img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s);
  };
  drawRows();render();
};
/* ---------------- 5. ETA e-receipt QR (documented format) ---------------- */
I["eta-receipt-qr"]=el=>{
  el.className="stage live";
  const g=id=>$("#"+id,el);
  el.innerHTML=`<div style="display:grid;gap:16px">
  ${card(`
    <div style="display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">
      ${field(T("UUID الإيصال (٦٤ خانة hex)","Receipt UUID (64 hex characters)"),`<input id="er-uuid" dir="ltr" spellcheck="false" placeholder="68e656b251e67e8358bef8483ab0d51c6619f3e7a1a9f0e75838d41ff368f320">`)}
      ${field(T("وقت الإصدار (UTC)","Issued at (UTC)"),`<input id="er-ts" type="datetime-local">`)}
      ${field(T("إجمالي الإيصال","Receipt total"),`<input id="er-total" dir="ltr" inputmode="decimal" placeholder="1000.000">`)}
      ${field(T("رقم تسجيل المُصدر (RIN)","Issuer registration number (RIN)"),`<input id="er-rin" dir="ltr" inputmode="numeric" placeholder="674859545">`)}
      ${field(T("رابط بوابة المنظومة","eInvoicing portal URL"),`<input id="er-portal" dir="ltr" value="https://invoicing.eta.gov.eg">`)}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" id="er-now">${T("الوقت الحالي UTC","Use now (UTC)")}</button>
      <button type="button" id="er-build">${T("اعمل الكود","Build the code")}</button>
      <button type="button" id="er-png">${T("نزّل صورة QR","Download the QR image")}</button>
    </div>
    <div id="er-msg" style="display:grid;gap:6px"></div>
  `)}
  ${card(`<div id="er-prev" style="display:grid;gap:12px;justify-items:center"><canvas id="er-canvas" width="0" height="0" style="max-width:100%;border-radius:10px"></canvas><div id="er-cap" style="color:var(--mute);font-size:.85rem"></div></div>`)}
  ${card(`
    ${field(T("النص اللي بيتقرا من الـ QR","The text behind the QR"),`<textarea id="er-out" rows="3" dir="ltr" readonly></textarea>`)}
    <button type="button" id="er-copy" style="justify-self:start">${T("انسخ النص","Copy the text")}</button>
  `)}
  ${note(T("ده كود الـ QR اللي بيتطبع على الإيصال الإلكتروني (B2C) وبيوصل المستهلك لصفحة الإيصال على بوابة المنظومة. الشكل هنا زي ما هو موثّق عند مصلحة الضرائب: رابط الصفحة، وبعده الإجمالي ورقم تسجيل المُصدر. الأداة دي مش بتصدر الإيصال ولا بترسله للمنظومة، ومش بتتحقق من صحته، ومش بتحسب الـ UUID — الـ UUID بيطلع من نقطة البيع أو الـ ERP بتاعك.","This is the QR printed on an e-receipt (B2C) that takes the customer to the receipt page on the ETA portal. The shape follows the published ETA format: the page URL, then the total and the issuer registration number. This page does not issue the receipt, does not send it to the system, does not validate it, and does not compute the UUID: the UUID comes from your POS or ERP."))}
  </div>`;
  const msg=(list)=>{g("er-msg").innerHTML=(list||[]).map(x=>`<p style="margin:0;font-size:.85rem;color:var(--err, #b00020)">${E(x)}</p>`).join("")};
  const clear=()=>{g("er-out").value="";const cv=g("er-canvas");cv.width=0;cv.height=0;g("er-cap").textContent=""};
  const pad=n=>String(n).padStart(2,"0");
  const nowUTC=()=>{const d=new Date();return `${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`};
  const stamp=v=>{
    const m=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v||"");
    return m?`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}Z`:"";
  };
  const draw=(text)=>{
    const cv=g("er-canvas");
    if(!text){clear();return}
    const q=qrLib();const qr=q(0,"M");qr.addData(text);qr.make();
    const n=qr.getModuleCount(),margin=4,cell=Math.max(2,Math.floor(520/(n+margin*2))),size=(n+margin*2)*cell;
    cv.width=size;cv.height=size;
    const ctx=cv.getContext("2d");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,size,size);
    ctx.fillStyle="#000";
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.isDark(r,c))ctx.fillRect((c+margin)*cell,(r+margin)*cell,cell,cell);
    g("er-cap").textContent=T(`${n}×${n} وحدة، مستوى تصحيح M`,""+n+"×"+n+" modules, error correction M");
  };
  let last="";
  const run=()=>{
    const errs=[];
    const uuid=g("er-uuid").value.trim().replace(/[\s-]/g,"").toLowerCase();
    const date=g("er-ts").value;
    const totalRaw=g("er-total").value.replace(/[, ]/g,"").trim();
    const rin=g("er-rin").value.replace(/\s/g,"");
    const portal=g("er-portal").value.trim().replace(/\/+$/,"");
    if(!uuid)errs.push(T("اكتب UUID الإيصال زي ما طلع من نقطة البيع.","Enter the receipt UUID as your POS produced it."));
    else if(!/^[0-9a-f]{64}$/.test(uuid))errs.push(T("الـ UUID لازم ٦٤ خانة hexadecimal (٠-٩ وa-f). اللي كتبته "+uuid.length+" خانة.","The UUID has to be 64 hexadecimal characters. Yours is "+uuid.length+"."));
    if(!date)errs.push(T("اكتب وقت إصدار الإيصال بتوقيت UTC.","Enter the receipt issue time in UTC."));
    if(!totalRaw)errs.push(T("اكتب إجمالي الإيصال.","Enter the receipt total."));
    else if(!isFinite(Number(totalRaw))||Number(totalRaw)<0)errs.push(T("الإجمالي لازم يكون رقم.","The total has to be a number."));
    if(!rin)errs.push(T("اكتب رقم تسجيل المُصدر.","Enter the issuer registration number."));
    else if(!/^\d+$/.test(rin))errs.push(T("رقم تسجيل المُصدر أرقام بس.","The issuer registration number is digits only."));
    if(!/^https?:\/\/[^\s]+$/i.test(portal))errs.push(T("رابط البوابة لازم يبدأ بـ https://","The portal URL has to start with https://"));
    if(errs.length){msg(errs);clear();last="";return}
    const total=Number(totalRaw).toFixed(3);
    const s=`${portal}/receipts/search/${uuid}/share/${stamp(date)}#Total:${total},IssuerRIN:${rin}`;
    msg([]);g("er-out").value=s;draw(s);last=s;
  };
  g("er-now").onclick=()=>{g("er-ts").value=nowUTC();run()};
  g("er-build").onclick=run;
  ["er-uuid","er-ts","er-total","er-rin","er-portal"].forEach(id=>g(id).addEventListener("input",run));
  g("er-copy").onclick=async()=>{if(!last)return;try{await navigator.clipboard.writeText(last);g("er-copy").textContent=T("اتنسخ ✓","Copied ✓")}catch(e){g("er-out").select()}};
  g("er-png").onclick=()=>{const cv=g("er-canvas");if(!cv.width)return;cv.toBlob(b=>{if(b)dl("eta-receipt-qr.png",b)},"image/png")};
  g("er-ts").value=nowUTC();
  run();
};
})();
