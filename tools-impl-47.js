/* Piclabs browser-only tools. Sources and licenses in THIRD-PARTY-NOTICES.txt. */
(()=>{
'use strict';
const I=window.IMPL, q=(r,s)=>r.querySelector(s), tr=s=>document.documentElement.lang==='ar'?(window.PL_DAILY47_AR?.[s]||s):s;
const area=(label,id)=>`<label for="${id}">${tr(label)}<textarea id="${id}" rows="3" dir="auto" spellcheck="false"></textarea></label>`;
const common=(el,fields,button,hint,fn)=>{
 el.className='stage live';
 el.innerHTML=`<div dir="${document.documentElement.lang==='ar'?'rtl':'ltr'}" style="display:grid;gap:12px;min-width:0;text-align:start">${fields}<p style="margin:0;color:var(--mute)">${tr(hint)}</p><div><button id="pl47-go" class="primary" type="button" style="background:var(--brand);color:var(--brand-ink)">${tr(button)}</button></div><p id="pl47-status" role="status" style="margin:0"></p><label for="pl47-value">${tr('Result')}<textarea id="pl47-value" rows="3" dir="auto" readonly spellcheck="false"></textarea></label></div>`;
 const status=q(el,'#pl47-status'), output=q(el,'#pl47-value');
 const reset=()=>{status.textContent='';output.value=''};
 el.querySelectorAll('textarea:not([readonly])').forEach(x=>x.addEventListener('input',reset));
 q(el,'#pl47-go').onclick=()=>{reset();try{const r=fn(el);output.value=r.value;status.textContent=r.message||''}catch(e){status.textContent=tr(e.message)}};
};
// Valid string terminator sequences are ESC\ and 0x9c; OSC also accepts BEL.
const ST = String.raw`(?:\u001B\u005C|\u009C)`;

// OSC sequences only: ESC ] ... BEL/ST (or the C1 introducer 0x9d ... BEL/ST).
// Payloads stop at terminators, cancellations, and C1 controls. An unterminated string cannot swallow the next sequence or repeatedly scan its payload from later introducers. Terminals likewise abort a control string on an unexpected ESC.
const stringControls = String.raw`\u0018\u001A\u001B\u0080-\u009F`;
const osc = String.raw`(?:\u001B\]|\u009D)[^\u0007${stringControls}]*(?:\u0007|${ST})`;

// DCS, SOS, PM, APC, and screen window titles have opaque payloads terminated by ST. Nested ESC payloads, such as tmux passthrough, require a parser.
const controlString = String.raw`(?:\u001B[PX^_k]|[\u0090\u0098\u009E\u009F])[^${stringControls}]*${ST}`;

// Linux console palette controls have fixed lengths and no string terminator; iTerm2 terminates its palette assignments. Consume an immediately adjacent OSC terminator, but match these controls before OSC so a later BEL cannot consume visible text.
const linuxPalette = String.raw`\u001B\](?:P[\dA-Fa-f]{7}|R)(?:\u0007|${ST})?`;

// CSI: ESC [ or C1 CSI, parameter bytes (0x30–0x3f), intermediate bytes (0x20–0x2f), then a final byte (0x40–0x7e).
// `= < >` are final bytes in two-byte VT52 escapes (`ESC >`) but parameter bytes in a CSI (`ESC [ > 0 ; 276 ; 0 c`, the device attributes reply). Match CSI first to consume the whole sequence, where its introducer makes the two unambiguous.
const csi = String.raw`(?:\u001B\[|\u009B)[\u0030-\u003F]*[\u0020-\u002F]*[\u0040-\u007E]`;

// Related escapes: ESC, intermediate bytes (0x20–0x2f), then a final byte (0x30–0x7e), or a supported two-byte escape.
// The two-byte final class stays narrow so that ESC followed by an arbitrary character is not read as a sequence. CSI parameters belong only to the CSI form, preventing partial matches and avoiding a second scan with nested repetition.
// Escapes whose final byte is a digit include `ESC 7` and `ESC 8` (save and restore cursor), `ESC ( 0` (line drawing character set), and `ESC # 8` (screen alignment).
// A digit is never a CSI final byte. These escapes end immediately at their final byte, so `ESC 7 l` is read as the escape followed by text rather than a sequence with parameter 7 and final byte `l`.
const escape = String.raw`\u001B(?:[\u0020-\u002F]+[\u0030-\u007E]|[\dA-PR-TZcf-oq-uy=><~|}])`;

const pattern = `${linuxPalette}|${osc}|${controlString}|${csi}|${escape}`;

function ansiRegex({onlyFirst = false} = {}) {
	return new RegExp(pattern, onlyFirst ? undefined : 'g');
}

I['ansi-cleaner']=el=>common(el,area('Terminal text','pl47-a'),'Remove ANSI codes','Paste terminal output with actual escape characters. Visible text and line breaks are kept.',el=>{
 const text=q(el,'#pl47-a').value;if(!text)throw Error('Enter terminal text first.');
 if(text.length>1000000)throw Error('Use no more than 1,000,000 characters.');
 let count=0;const value=text.replace(ansiRegex(),()=>{count++;return '';});
 return {value,message:`${tr('Sequences removed')}: ${count}`};
});
const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
I['ulid-inspector']=el=>common(el,area('ULID','pl47-a'),'Read ULID time','Enter one ULID. The timestamp comes from the identifier itself.',el=>{
 const raw=q(el,'#pl47-a').value.trim();
 if(!/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/i.test(raw))throw Error('Enter a valid 26-character ULID.');
 let time=0;for(const c of raw.slice(0,10).toUpperCase())time=time*32+alphabet.indexOf(c);
 return {value:new Date(time).toISOString()+'\n'+time,message:tr('UTC time, then Unix milliseconds')};
});
I['text-edit-distance']=el=>common(el,area('First text','pl47-a')+area('Second text','pl47-b'),'Calculate distance','Counts insertions, deletions and substitutions. Case and spaces matter; canonically equivalent Unicode is treated the same.',el=>{
 const a=Array.from(q(el,'#pl47-a').value.normalize('NFC')), b=Array.from(q(el,'#pl47-b').value.normalize('NFC'));
 if(a.length>2000||b.length>2000)throw Error('Use no more than 2,000 characters in each box.');
 let prev=Uint16Array.from({length:b.length+1},(_,j)=>j), row=new Uint16Array(b.length+1);
 for(let i=1;i<=a.length;i++){row[0]=i;for(let j=1;j<=b.length;j++)row[j]=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));[row,prev]=[prev,row];}
 return {value:String(prev[b.length]),message:tr('Minimum edits')};
});
})();
