/* 寵物、怪物、配件的手寫 SVG 與屬性資料（PET_SVG、PET_INFO、ACC_INFO、ELEM_INFO） */
/* original pets, flat sticker style: thick soft outline, pastel fills, one cool accent */
const PET_SVG=(()=>{
const O='#3a2c33',SW=5;
const S=(w=SW)=>`stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const eyesOpen=(x1,x2,y,c=O,rx=6.5,ry=8.5)=>`<ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><circle cx="${x1+2}" cy="${y-3}" r="2.4" fill="#fff"/><circle cx="${x2+2}" cy="${y-3}" r="2.4" fill="#fff"/>`;
const eyesShut=(x1,x2,y)=>`<path d="M${x1-7} ${y} q7 6 14 0 M${x2-7} ${y} q7 6 14 0" fill="none" ${S(4)}/>`;
const cheeks=(x1,x2,y)=>`<ellipse cx="${x1}" cy="${y}" rx="9" ry="5" fill="#ff8fb1" opacity=".55"/><ellipse cx="${x2}" cy="${y}" rx="9" ry="5" fill="#ff8fb1" opacity=".55"/>`;
const wrap=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${b}</svg>`;
const P={
slime:(s)=>wrap(`
 <path d="M28 162 C20 118 50 70 100 68 C150 70 180 118 172 162 C170 172 158 174 146 174 L54 174 C42 174 30 172 28 162Z" fill="#b8a4ff" ${S()}/>
 <path d="M52 112 C56 96 70 84 86 80" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
 <path d="M100 42 l6 12 13 2 -9 9 2 13 -12 -6 -12 6 2 -13 -9 -9 13 -2z" fill="#ffd94a" ${S(4)}/>
 ${s?eyesShut(78,122,124):eyesOpen(78,122,122)}
 <path d="M93 140 q7 7 14 0" fill="none" ${S(4)}/>
 ${cheeks(60,140,138)}`),
cat:(s)=>wrap(`
 <path d="M140 170 C178 166 182 128 160 120" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M140 170 C178 166 182 128 160 120" fill="none" stroke="#3d3748" stroke-width="7" stroke-linecap="round"/>
 <path d="M64 150 C60 176 140 176 136 150Z" fill="#3d3748" ${S()}/>
 <path d="M42 62 L52 18 L84 44Z M158 62 L148 18 L116 44Z" fill="#3d3748" ${S()}/>
 <path d="M54 52 L57 32 L72 44Z M146 52 L143 32 L128 44Z" fill="#b48cff"/>
 <ellipse cx="100" cy="98" rx="66" ry="56" fill="#3d3748" ${S()}/>
 ${s?`<path d="M66 100 q10 6 20 0 M114 100 q10 6 20 0" fill="none" stroke="#ffd84a" stroke-width="5" stroke-linecap="round"/>`
   :`<path d="M64 98 Q76 84 90 96 Q76 106 64 98Z M136 98 Q124 84 110 96 Q124 106 136 98Z" fill="#ffd84a"/><ellipse cx="79" cy="96" rx="3" ry="7" fill="${O}"/><ellipse cx="121" cy="96" rx="3" ry="7" fill="${O}"/>`}
 <path d="M96 112 l4 4 4 -4z" fill="#ff8fb1"/>
 <path d="M90 120 q5 5 10 0 q5 5 10 0" fill="none" stroke="#f3eef7" stroke-width="3.5" stroke-linecap="round"/>
 <path d="M76 148 L124 148" stroke="#b48cff" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="158" r="7" fill="#ffd94a" ${S(3.5)}/>`),
dog:(s)=>wrap(`
 <path d="M62 150 C58 178 142 178 138 150Z" fill="#fffaf2" ${S()}/>
 <ellipse cx="100" cy="96" rx="64" ry="56" fill="#fffaf2" ${S()}/>
 <path d="M44 64 C26 70 24 112 42 122 C54 112 56 82 56 70Z" fill="#c98b5e" ${S()}/>
 <path d="M156 64 C174 70 176 112 158 122 C146 112 144 82 144 70Z" fill="#c98b5e" ${S()}/>
 <path d="M112 60 C126 52 146 62 146 80 C140 92 120 92 112 80Z" fill="#e8c29c"/>
 ${s?eyesShut(80,124,100):eyesOpen(80,124,98)}
 <ellipse cx="102" cy="114" rx="8" ry="6" fill="${O}"/>
 <path d="M94 124 q8 7 16 0" fill="none" ${S(4)}/>
 ${cheeks(64,140,118)}
 <path d="M62 146 L138 146 L100 172Z" fill="#4f8cff" ${S(4)}/><circle cx="88" cy="152" r="2.5" fill="#fff"/><circle cx="110" cy="152" r="2.5" fill="#fff"/><circle cx="100" cy="160" r="2.5" fill="#fff"/>`),
bunny:(s)=>wrap(`
 <path d="M70 70 C58 30 64 6 78 8 C92 10 92 40 88 70Z" fill="#f6e7d0" ${S()}/>
 <path d="M74 60 C68 34 72 18 78 18 C84 20 84 40 82 60Z" fill="#ffc2d4"/>
 <path d="M112 70 C112 42 126 26 150 30 C166 34 158 52 128 74Z" fill="#f6e7d0" ${S()}/>
 <path d="M118 66 C120 48 132 38 146 38 C152 42 140 54 124 68Z" fill="#ffc2d4"/>
 <path d="M64 150 C60 178 140 178 136 150Z" fill="#f6e7d0" ${S()}/>
 <ellipse cx="100" cy="104" rx="62" ry="52" fill="#f6e7d0" ${S()}/>
 ${s?eyesShut(80,120,104):eyesOpen(80,120,102)}
 <path d="M94 118 l6 5 6 -5 M100 123 l0 5" fill="none" ${S(3.5)}/>
 ${cheeks(64,136,120)}
 <path d="M58 146 C80 160 120 160 142 146 L142 158 C120 170 80 170 58 158Z" fill="#6fd6c0" ${S(4)}/><path d="M128 160 l8 20 10 -6z" fill="#6fd6c0" ${S(4)}/>`),
penguin:(s)=>wrap(`
 <path d="M60 140 C40 160 60 180 100 180 C140 180 160 160 140 140Z" fill="#2f3b5c" ${S()}/>
 <ellipse cx="100" cy="98" rx="66" ry="60" fill="#2f3b5c" ${S()}/>
 <path d="M100 66 C86 50 50 60 52 96 C54 126 80 140 100 140 C120 140 146 126 148 96 C150 60 114 50 100 66Z" fill="#fffaf2"/>
 <path d="M40 92 C40 50 160 50 160 92" fill="none" stroke="#ff7fb0" stroke-width="9" stroke-linecap="round"/>
 <rect x="26" y="82" width="22" height="34" rx="10" fill="#ff7fb0" ${S(4)}/><rect x="152" y="82" width="22" height="34" rx="10" fill="#ff7fb0" ${S(4)}/>
 ${s?eyesShut(80,120,100):eyesOpen(80,120,98)}
 <path d="M92 112 L108 112 L100 122Z" fill="#ffb03a" ${S(3.5)}/>
 ${cheeks(68,132,118)}
 <path d="M74 176 l-8 8 h18z M126 176 l8 8 h-18z" fill="#ffb03a" ${S(3.5)}/>`)
};
P.monster=(s,p)=>wrap(`
 <path d="M40 150 C14 150 14 112 40 108 C36 78 70 62 92 78 C104 54 146 58 148 90 C176 88 186 128 162 146 C160 156 150 160 140 160 L58 160 C48 160 42 156 40 150Z" fill="${p?p.m:'#8f86a8'}" ${S()}/>
 <path d="M70 104 L92 112 M130 104 L108 112" ${S(6)}/>
 <circle cx="84" cy="122" r="${s?2:7}" fill="${O}"/><circle cx="116" cy="122" r="${s?2:7}" fill="${O}"/>
 <path d="M88 142 q12 -10 24 0" fill="none" ${S(4)}/>
 <path d="M150 64 l-10 20 h12 l-8 18" fill="none" stroke="#ffd94a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
P.chest=()=>wrap(`
 <path d="M34 92 C34 60 166 60 166 92Z" fill="#d98b4a" ${S()}/>
 <rect x="34" y="92" width="132" height="70" rx="8" fill="#c0723a" ${S()}/>
 <path d="M34 108 H166" ${S(4)}/><rect x="88" y="96" width="24" height="30" rx="5" fill="#ffd94a" ${S(4)}/><circle cx="100" cy="110" r="3.5" fill="${O}"/>`);
P.monster2=(s,p)=>wrap(`
 <path d="M58 52 L66 24 L80 50Z M142 52 L134 24 L120 50Z" fill="#ffd94a" ${S(4)}/>
 <path d="M34 156 C4 156 4 112 34 106 C30 70 68 50 94 68 C108 38 156 44 158 82 C190 80 200 128 172 150 C170 162 158 168 146 168 L52 168 C42 168 36 164 34 156Z" fill="${p?p.d:'#6c5a92'}" ${S()}/>
 <path d="M66 104 L92 114 M134 104 L108 114" ${S(7)}/>
 <circle cx="82" cy="126" r="${s?2:8}" fill="#ffe14d" ${S(3)}/><circle cx="118" cy="126" r="${s?2:8}" fill="#ffe14d" ${S(3)}/>
 <path d="M84 148 l8 -6 8 6 8 -6 8 6" fill="none" ${S(4)}/>`);
P.boss=(s,p)=>wrap(`
 <path d="M62 50 L72 20 L88 40 L100 14 L112 40 L128 20 L138 50Z" fill="#ffd94a" ${S(4)}/><circle cx="100" cy="30" r="5" fill="#ff6b8a"/>
 <path d="M28 160 C-4 160 -2 110 30 102 C24 62 70 42 98 60 C114 30 168 38 168 80 C200 78 206 132 176 154 C174 166 160 174 146 174 L48 174 C36 174 30 168 28 160Z" fill="${p?p.d:'#3f3560'}" ${S()}/>
 <path d="M58 100 L90 114 M142 100 L110 114" ${S(8)}/>
 <circle cx="80" cy="126" r="${s?2:9}" fill="#ff5a6e" ${S(3)}/><circle cx="120" cy="126" r="${s?2:9}" fill="#ff5a6e" ${S(3)}/>
 <path d="M76 152 q24 -14 48 0" fill="none" ${S(5)}/>
 <path d="M178 70 l-12 22 h14 l-10 20 M24 70 l12 22 h-14 l10 20" fill="none" stroke="#ffd94a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`);
/* 4 original small monsters (round, eyes low, small mouth; "bad" = puffed cheeks + brows, no fangs) */
const mBrow=(y=108)=>`<path d="M64 ${y} L90 ${y+10} M136 ${y} L110 ${y+10}" ${S(5)}/>`;
P.mSnow=(s,p)=>wrap(`
 <ellipse cx="44" cy="130" rx="14" ry="10" fill="${p?p.d:'#cfe6f7'}" ${S()}/><ellipse cx="156" cy="130" rx="14" ry="10" fill="${p?p.d:'#cfe6f7'}" ${S()}/>
 <circle cx="100" cy="114" r="54" fill="${p?p.m:'#e6f4ff'}" ${S()}/>
 <path d="M62 94 C68 80 82 70 98 68" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/>
 <path d="M80 64 q20 -16 40 0 q-20 8 -40 0Z" fill="${p?p.l:'#fff'}" ${S(4)}/>
 ${mBrow(108)}
 ${s?eyesShut(80,120,128):eyesOpen(80,120,128,O,6,7.5)}
 <circle cx="70" cy="148" r="9" fill="${p?p.l:'#fff'}" ${S(3)}/><circle cx="130" cy="148" r="9" fill="${p?p.l:'#fff'}" ${S(3)}/>
 <path d="M92 152 q8 -6 16 0" fill="none" ${S(4)}/>
 <circle cx="60" cy="100" r="3" fill="#fff"/><circle cx="142" cy="96" r="3" fill="#fff"/><circle cx="110" cy="84" r="2.5" fill="#fff"/>`);
P.mPump=(s,p)=>{const c=p?p.m:'#f5a04a',c2=p?p.d:'#e0822a';return wrap(`
 <ellipse cx="66" cy="124" rx="38" ry="44" fill="${c}" ${S()}/><ellipse cx="134" cy="124" rx="38" ry="44" fill="${c}" ${S()}/>
 <ellipse cx="100" cy="122" rx="36" ry="48" fill="${c}" ${S()}/>
 <path d="M68 84 C60 104 60 142 68 166 M132 84 C140 104 140 142 132 166" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round"/>
 <path d="M96 76 C94 60 100 50 112 48 L116 56 C108 58 106 66 106 76Z" fill="#7a5a2f" ${S(4)}/>
 <path d="M106 62 C120 52 134 56 136 66 C124 68 114 68 106 62Z" fill="#6fbf73" ${S(3)}/>
 ${mBrow(106)}
 ${s?eyesShut(78,122,128):eyesOpen(78,122,128,O,6,7.5)}
 <circle cx="62" cy="148" r="9" fill="${p?p.l:'#ffd9a0'}" ${S(3)}/><circle cx="138" cy="148" r="9" fill="${p?p.l:'#ffd9a0'}" ${S(3)}/>
 <path d="M91 152 q9 -7 18 0" fill="none" ${S(4)}/>`)};
P.mYarn=(s,p)=>{const c=p?p.m:'#ff9fb8',d=p?p.d:'#e0708f';return wrap(`
 <path d="M138 152 C172 150 182 176 152 176 C136 176 138 164 150 166" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M138 152 C172 150 182 176 152 176 C136 176 138 164 150 166" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round"/>
 <clipPath id="yc"><circle cx="100" cy="114" r="52"/></clipPath>
 <circle cx="100" cy="114" r="52" fill="${c}"/>
 <g clip-path="url(#yc)" fill="none" stroke="${d}" stroke-width="4.5" stroke-linecap="round"><path d="M40 88 C70 72 130 76 164 98"/><path d="M36 108 C70 94 134 96 168 120"/><path d="M44 140 C76 126 126 128 160 148"/><path d="M60 64 C90 96 102 136 94 172"/><path d="M130 62 C150 90 150 130 138 168"/></g>
 <ellipse cx="100" cy="130" rx="38" ry="26" fill="${p?p.l:'#ffe3ea'}"/>
 <circle cx="100" cy="114" r="52" fill="none" ${S()}/>
 ${mBrow(110)}
 ${s?eyesShut(80,120,130):eyesOpen(80,120,130,O,6,7.5)}
 <circle cx="68" cy="148" r="8" fill="${c}" ${S(3)}/><circle cx="132" cy="148" r="8" fill="${c}" ${S(3)}/>
 <path d="M93 152 q7 -6 14 0" fill="none" ${S(4)}/>`)};
P.mCookie=(s,p)=>{const c=p?p.m:'#d99a5b',d=p?p.d:'#b9763c',r1=x=>Math.round(x*10)/10;
 const B=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return[r1(100+46*Math.cos(a)),r1(114+46*Math.sin(a))]});
 const dots=Array.from({length:7},(_,i)=>{const a=(200+i*23.3)*Math.PI/180;return[r1(100+36*Math.cos(a)),r1(114+36*Math.sin(a))]});
 return wrap(`${B.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="${c}" ${S()}/>`).join("")}${B.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="${c}"/>`).join("")}<circle cx="100" cy="114" r="46" fill="${c}"/>
 <circle cx="100" cy="114" r="40" fill="none" stroke="${d}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
 ${dots.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="${p?p.l:'#fff'}" ${S(2)}/>`).join("")}
 ${mBrow(108)}
 ${s?eyesShut(80,120,128):eyesOpen(80,120,128,O,6,7.5)}
 <circle cx="68" cy="146" r="8" fill="${p?p.l:'#fff'}" ${S(3)}/><circle cx="132" cy="146" r="8" fill="${p?p.l:'#fff'}" ${S(3)}/>
 <path d="M92 150 q8 -6 16 0" fill="none" ${S(4)}/>`)};
P.qmark=()=>wrap(`<rect x="46" y="66" width="108" height="104" rx="20" fill="#ffd94a" ${S()}/><path d="M80 104 C80 80 122 80 122 102 C122 118 100 118 100 134" fill="none" ${S(11)}/><circle cx="100" cy="152" r="7.5" fill="${O}"/>`);
const ANCH={slime:[100,72,122],cat:[100,46,97],dog:[102,42,98],bunny:[100,56,102],penguin:[100,40,98]};
const heart=(x,y,r)=>`<path d="M${x} ${y+r} C${x-r*1.6} ${y} ${x-r} ${y-r*1.1} ${x} ${y-r*.3} C${x+r} ${y-r*1.1} ${x+r*1.6} ${y} ${x} ${y+r}Z" fill="#ff7fb0" ${S(3)}/>`;
const spark=(x,y,r)=>`<path d="M${x} ${y-r} L${x+r*.3} ${y-r*.3} L${x+r} ${y} L${x+r*.3} ${y+r*.3} L${x} ${y+r} L${x-r*.3} ${y+r*.3} L${x-r} ${y} L${x-r*.3} ${y-r*.3}Z" fill="#ffd94a"/>`;
const ACC={
 beanie:(c,y)=>`<path d="M${c-44} ${y+8} C${c-44} ${y-34} ${c+44} ${y-34} ${c+44} ${y+8}Z" fill="#e0592a" ${S()}/><rect x="${c-48}" y="${y-2}" width="96" height="16" rx="8" fill="#fff4e0" ${S(4)}/><circle cx="${c}" cy="${y-30}" r="10" fill="#fff4e0" ${S(4)}/>`,
 santa:(c,y)=>`<path d="M${c-42} ${y+6} C${c-34} ${y-30} ${c+10} ${y-50} ${c+50} ${y-34} C${c+34} ${y-20} ${c+38} ${y-6} ${c+42} ${y+6}Z" fill="#d93a3a" ${S()}/><rect x="${c-48}" y="${y-2}" width="96" height="16" rx="8" fill="#fffaf2" ${S(4)}/><circle cx="${c+52}" cy="${y-34}" r="10" fill="#fffaf2" ${S(4)}/>`,
 bow:(c,y)=>`<path d="M${c+28} ${y+10} l-24 -16 v30z M${c+28} ${y+10} l24 -16 v30z" fill="#ff7fb0" ${S(4)}/><circle cx="${c+28}" cy="${y+10}" r="7" fill="#ff7fb0" ${S(4)}/>`,
 flower:(c,y)=>`<path d="M${c-46} ${y+16} Q${c} ${y-4} ${c+46} ${y+16}" fill="none" stroke="#4caf6a" stroke-width="6" stroke-linecap="round"/>`+[-2,-1,0,1,2].map(i=>`<circle cx="${c+i*21}" cy="${y+8+Math.abs(i)*4}" r="9" fill="${["#ff8fb1","#ffd94a","#8fd3ff","#b8f28f","#ff8fb1"][i+2]}" ${S(3)}/><circle cx="${c+i*21}" cy="${y+8+Math.abs(i)*4}" r="3" fill="#fff"/>`).join(""),
 tophat:(c,y)=>`<rect x="${c-28}" y="${y-44}" width="56" height="50" rx="6" fill="#2b2b33" ${S()}/><rect x="${c-28}" y="${y-8}" width="56" height="9" fill="#e0592a"/><rect x="${c-46}" y="${y+2}" width="92" height="12" rx="6" fill="#2b2b33" ${S(4)}/>`,
 wizard:(c,y)=>`<path d="M${c-44} ${y+8} L${c+8} ${y-54} L${c+44} ${y+8}Z" fill="#5b4bd6" ${S()}/><ellipse cx="${c}" cy="${y+8}" rx="54" ry="10" fill="#5b4bd6" ${S(4)}/>${spark(c-4,y-14,9)}${spark(c+16,y-30,6)}`,
 crown:(c,y)=>`<path d="M${c-40} ${y+10} L${c-44} ${y-24} L${c-20} ${y-6} L${c} ${y-34} L${c+20} ${y-6} L${c+44} ${y-24} L${c+40} ${y+10}Z" fill="#ffd94a" ${S()}/><circle cx="${c}" cy="${y-8}" r="6" fill="#ff5a6e" ${S(3)}/><circle cx="${c-26}" cy="${y+1}" r="4" fill="#6fd6c0"/><circle cx="${c+26}" cy="${y+1}" r="4" fill="#6fd6c0"/>`,
 glasses:(c,y,e)=>`<circle cx="${c-22}" cy="${e}" r="15" fill="#bfe6ff" fill-opacity=".35" ${S(4)}/><circle cx="${c+22}" cy="${e}" r="15" fill="#bfe6ff" fill-opacity=".35" ${S(4)}/><path d="M${c-7} ${e} h14" ${S(4)}/>`,
 shades:(c,y,e)=>`<rect x="${c-40}" y="${e-11}" width="34" height="22" rx="9" fill="#222" ${S(3)}/><rect x="${c+6}" y="${e-11}" width="34" height="22" rx="9" fill="#222" ${S(3)}/><path d="M${c-6} ${e-4} h12" ${S(4)}/><path d="M${c-34} ${e-5} h9 M${c+12} ${e-5} h9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
 hearts:()=>heart(26,64,11)+heart(176,72,9)+heart(18,140,8)+heart(184,150,11),
 aura:()=>`<circle cx="100" cy="112" r="96" fill="#ffe27a" opacity=".3"/><circle cx="100" cy="112" r="74" fill="#fff3b0" opacity=".35"/>${spark(24,50,10)}${spark(178,60,8)}${spark(186,150,10)}${spark(14,150,7)}`
};
/* ---- 新寵物共用小工具（名稱都以 n 開頭，避免撞到原有 heart/spark/inner） ---- */
const nEye=(s,x1,x2,y)=>s?eyesShut(x1,x2,y+2):eyesOpen(x1,x2,y,O,7.5,9.5)+`<circle cx="${x1-2.5}" cy="${y+3.5}" r="1.5" fill="#fff"/><circle cx="${x2-2.5}" cy="${y+3.5}" r="1.5" fill="#fff"/>`;
const nMouth=(x,y)=>`<path d="M${x-7} ${y} q3.5 4.5 7 0 q3.5 4.5 7 0" fill="none" ${S(3.5)}/>`;
const nFace=(s,c,y,d=25,ch=44)=>nEye(s,c-d,c+d,y)+nMouth(c,y+15)+cheeks(c-ch,c+ch,y+15);
const nShine=d=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`;
const nBody=(c,f=c)=>`<ellipse cx="80" cy="181" rx="13" ry="8" fill="${f}" ${S(4)}/><ellipse cx="120" cy="181" rx="13" ry="8" fill="${f}" ${S(4)}/><path d="M60 150 C54 188 146 188 140 150Z" fill="${c}" ${S()}/>`;
const nF=v=>+v.toFixed(1);
/* 沿橢圓畫一圈圓弧小丘（毛、雲、刺）；a0~a1 為角度 */
const nScal=(cx,cy,rx,ry,n,k=1.18,a0=0,a1=360)=>{let d="";for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180,x=nF(cx+rx*Math.cos(a)),y=nF(cy+ry*Math.sin(a));if(!i)d+=`M${x} ${y}`;else{const m=(a0+(a1-a0)*(i-.5)/n)*Math.PI/180;d+=` Q${nF(cx+rx*k*Math.cos(m))} ${nF(cy+ry*k*Math.sin(m))} ${x} ${y}`}}return d};
const nStar=(x,y,r,fill,w=3,op="")=>{let d="";for(let i=0;i<10;i++){const a=(-90+36*i)*Math.PI/180,R=i%2?r*.48:r;d+=(i?"L":"M")+nF(x+R*Math.cos(a))+" "+nF(y+R*Math.sin(a))}return `<path d="${d}Z" fill="${fill}" ${op} ${S(w)}/>`};
const nDot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const nGold='#ffd36b';
/* 每隻寵物的預設色盤：m 主色、d 主色深、l 淺色（肚子／臉）、a 點綴一、k 點綴二。
   屬性版本就是把整組換成 EL[屬性].pal；沒列在色盤裡的顏色（眼睛、腮紅、金色角）固定不變 */
const N={
 chick:{m:'#ffe36e',d:'#ffc83d',l:'#fff6c8',a:'#ffab3d',k:'#ff8fb1'},
 hamster:{m:'#f6b37a',d:'#e8955a',l:'#fff4e3',a:'#ff9fb5',k:'#7a5a44'},
 hedgehog:{m:'#a9785a',d:'#8a5d42',l:'#ffe6c7',a:'#ff6b6b',k:'#4caf6a'},
 piglet:{m:'#ffbccb',d:'#ff9fb2',l:'#ffe3ea',a:'#ff7f98',k:'#ffffff'},
 fox:{m:'#ff944d',d:'#e8743a',l:'#fffaf2',a:'#ffd0a8',k:'#ffffff'},
 koala:{m:'#b6bfcd',d:'#8f99aa',l:'#e9edf3',a:'#ffc6d6',k:'#7cc79a'},
 capy:{m:'#c8955f',d:'#a8774a',l:'#e2b98c',a:'#8fd8ff',k:'#ffffff'},
 seal:{m:'#d9e3f3',d:'#b4c4de',l:'#ffffff',a:'#9fb2d6',k:'#8fd8ff'},
 dino:{m:'#8edfb0',d:'#62c491',l:'#fff3cf',a:'#ff9d8a',k:'#ffffff'},
 sheep:{m:'#ffffff',d:'#e2e8f5',l:'#ffe4d2',a:'#b9d8ff',k:'#ffe27a'},
 jelly:{m:'#8fe6ef',d:'#5fcbd8',l:'#dcfbff',a:'#ff9fcf',k:'#ffe066'},
 dragon:{m:'#b59cff',d:'#9277e8',l:'#ffe3c4',a:'#ff9fcf',k:'#ffe27a'},
 unicorn:{m:'#fff7fb',d:'#f2dbea',l:'#ffffff',a:'#b59cff',k:'#ff9fcf'},
 xmasdeer:{m:'#f2707f',d:'#d9505f',l:'#fff4ec',a:'#4fb37a',k:'#ffd36b'},
 phoenix:{m:'#5a63d8',d:'#424ab8',l:'#d6dcff',a:'#7ff2c8',k:'#ff9fe0'}
};
/* 部位分組（之後做部位動畫用）：每個 <g> 帶 id 與 data-pivot="x,y"（轉動支點）
   g-body 身體與腳、g-head 頭與臉（支點在脖子；耳朵分組包在裡面，頭動耳朵跟著動）
   g-ears-l / g-ears-r 耳朵（或頭頂毛、冠羽、鰭）、g-tail 尾巴、g-arms / g-arms-l / g-arms-r 手、翅膀、觸手
   g-aura 5★ 背後光暈、g-neck 寵物本身的圍巾（聖樹鹿）、g-mark 屬性標記（由合成器加）。閉眼版結構相同，只換眼睛 */
const nG=(id,x,y,c)=>`<g id="${id}" data-pivot="${x},${y}">${c}</g>`;
Object.assign(P,{
/* 1★ 毛球啾：一顆圓球＋頭頂三撮毛 */
chick:(s,p=N.chick)=>wrap(
 nG("g-body",100,182,`<ellipse cx="84" cy="182" rx="12" ry="6.5" fill="${p.a}" ${S(4)}/><ellipse cx="116" cy="182" rx="12" ry="6.5" fill="${p.a}" ${S(4)}/>`)
+nG("g-head",100,176,
  nG("g-ears",104,58,`<path d="M97 60 C86 42 94 28 104 38 C110 24 128 32 116 56" fill="${p.m}" ${S(4)}/>`)
 +`<ellipse cx="100" cy="118" rx="66" ry="63" fill="${p.m}" ${S()}/>
 <ellipse cx="100" cy="154" rx="34" ry="20" fill="${p.l}"/>
 ${nShine("M56 98 C60 84 70 74 84 68")}
 ${nEye(s,75,125,116)}
 <path d="M92 130 Q100 125 108 130 Q100 140 92 130Z" fill="${p.a}" ${S(3)}/>
 ${cheeks(56,144,132)}`)
+nG("g-arms-l",40,124,`<path d="M38 120 C22 126 24 152 46 156 C50 142 48 130 38 120Z" fill="${p.d}" ${S(4)}/>`)
+nG("g-arms-r",160,124,`<path d="M162 120 C178 126 176 152 154 156 C150 142 152 130 162 120Z" fill="${p.d}" ${S(4)}/>`)),
/* 1★ 圓圓鼠：鼓鼓的頰囊（剪影兩側鼓出來）＋抱著瓜子 */
hamster:(s,p=N.hamster)=>wrap(
 nG("g-body",100,176,nBody(p.m,p.l))
+nG("g-head",100,160,
  nG("g-ears-l",60,76,`<circle cx="56" cy="64" r="17" fill="${p.m}" ${S()}/><circle cx="57" cy="66" r="8" fill="${p.a}"/>`)
 +nG("g-ears-r",140,76,`<circle cx="144" cy="64" r="17" fill="${p.m}" ${S()}/><circle cx="143" cy="66" r="8" fill="${p.a}"/>`)
 +`<path d="M100 52 C140 52 164 76 164 102 C184 110 186 148 160 154 C146 166 124 164 100 164 C76 164 54 166 40 154 C14 148 16 110 36 102 C36 76 60 52 100 52Z" fill="${p.m}" ${S()}/>
 <path d="M30 128 C44 118 72 118 100 128 C128 118 156 118 170 128 C170 146 150 162 100 162 C50 162 30 146 30 128Z" fill="${p.l}"/>
 <path d="M92 55 Q100 72 108 55Z" fill="${p.d}"/>
 ${nShine("M56 88 C60 76 70 66 82 62")}
 ${nEye(s,74,126,112)}
 <ellipse cx="100" cy="124" rx="3.8" ry="2.8" fill="${p.a}"/>
 ${nMouth(100,130)}
 ${cheeks(48,152,130)}`)
+nG("g-arms",100,166,`<ellipse cx="100" cy="164" rx="8" ry="11" fill="${p.k}" ${S(3)}/><path d="M100 155 v17" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
 <circle cx="89" cy="163" r="6" fill="${p.l}" ${S(3)}/><circle cx="111" cy="163" r="6" fill="${p.l}" ${S(3)}/>`)),
/* 1★ 栗栗蝟：一圈圓圓的刺像帽兜，刺上掛一顆小莓果 */
hedgehog:(s,p=N.hedgehog)=>wrap(
 nG("g-body",100,176,nBody(p.l))
+nG("g-head",100,160,`<path d="${nScal(100,108,72,64,9,1.34,186,354)}Z" fill="${p.m}" ${S()}/>
 <path d="M70 58 l4 8 M100 50 l0 9 M130 58 l-4 8 M48 80 l8 4 M152 80 l-8 4" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/>`
 +nG("g-ears-l",62,86,`<circle cx="58" cy="78" r="11" fill="${p.l}" ${S(4)}/>`)
 +nG("g-ears-r",138,86,`<circle cx="142" cy="78" r="11" fill="${p.l}" ${S(4)}/>`)
 +`<ellipse cx="100" cy="116" rx="56" ry="46" fill="${p.l}" ${S()}/>
 ${nEye(s,77,123,120)}
 <ellipse cx="100" cy="131" rx="4.5" ry="3.4" fill="${O}"/>
 ${nMouth(100,138)}
 ${cheeks(60,140,136)}
 <circle cx="150" cy="50" r="9" fill="${p.a}" ${S(3.5)}/><circle cx="147" cy="47" r="2.2" fill="#fff"/><path d="M150 41 q3 -7 11 -6" fill="none" stroke="${p.k}" stroke-width="4" stroke-linecap="round"/>`)),
/* 1★ 粉圓豬：橢圓豬鼻＋往前折的耳朵＋捲尾巴 */
piglet:(s,p=N.piglet)=>wrap(
 nG("g-tail",138,166,`<path d="M136 168 c16 2 20 -14 10 -16 c-8 -1 -6 10 2 8" fill="none" ${S(4)}/>`)
+nG("g-body",100,176,nBody(p.m,p.d))
+nG("g-head",100,158,
  `<ellipse cx="100" cy="106" rx="64" ry="54" fill="${p.m}" ${S()}/>`
 +nG("g-ears-l",72,54,`<path d="M66 50 C78 40 92 48 88 60 C84 72 62 84 48 84 C40 84 38 76 44 68 C50 60 56 54 66 50Z" fill="${p.m}" ${S(4.5)}/><path d="M68 58 C76 54 82 58 78 64 C74 70 62 76 54 76 C54 70 60 62 68 58Z" fill="${p.d}"/>`)
 +nG("g-ears-r",128,54,`<path d="M134 50 C122 40 108 48 112 60 C116 72 138 84 152 84 C160 84 162 76 156 68 C150 60 144 54 134 50Z" fill="${p.m}" ${S(4.5)}/><path d="M132 58 C124 54 118 58 122 64 C126 70 138 76 146 76 C146 70 140 62 132 58Z" fill="${p.d}"/>`)
 +`
 ${nShine("M54 90 C58 78 68 68 80 64")}
 ${nEye(s,72,128,110)}
 <ellipse cx="100" cy="129" rx="16" ry="11" fill="${p.d}" ${S(4)}/><ellipse cx="94" cy="129" rx="2.6" ry="3.6" fill="${O}"/><ellipse cx="106" cy="129" rx="2.6" ry="3.6" fill="${O}"/>
 <path d="M95 146 q5 4 10 0" fill="none" ${S(3.5)}/>
 ${cheeks(52,148,130)}`)),
/* 2★ 蓬蓬狐：超大蓬鬆尾巴（剪影右側） */
fox:(s,p=N.fox)=>wrap(
 nG("g-tail",132,156,`<path d="M124 174 C186 194 212 128 186 96 C176 84 160 88 162 100 C172 120 168 150 128 154Z" fill="${p.m}" ${S()}/>
 <path d="M186 96 C176 84 160 88 162 100 C165 108 168 116 169 124 C182 122 194 110 186 96Z" fill="${p.l}" ${S(4)}/>`)
+nG("g-body",100,176,nBody(p.m,p.d)+`<ellipse cx="100" cy="166" rx="22" ry="12" fill="${p.l}"/>`)
+nG("g-head",100,158,
  nG("g-ears-l",70,66,`<path d="M44 90 C36 58 40 34 50 28 C62 30 80 46 92 60Z" fill="${p.m}" ${S()}/><path d="M54 74 C50 56 52 44 56 40 C64 44 72 50 78 58Z" fill="${p.a}"/>`)
 +nG("g-ears-r",130,66,`<path d="M156 90 C164 58 160 34 150 28 C138 30 120 46 108 60Z" fill="${p.m}" ${S()}/><path d="M146 74 C150 56 148 44 144 40 C136 44 128 50 122 58Z" fill="${p.a}"/>`)
 +`<ellipse cx="100" cy="108" rx="64" ry="52" fill="${p.m}" ${S()}/>
 <path d="M38 112 C60 106 86 114 100 126 C114 114 140 106 162 112 C158 146 132 160 100 160 C68 160 42 146 38 112Z" fill="${p.l}"/>
 ${nShine("M54 92 C58 80 68 70 80 66")}
 ${nEye(s,75,125,114)}
 <ellipse cx="100" cy="129" rx="5" ry="3.6" fill="${O}"/>
 ${nMouth(100,136)}
 ${cheeks(54,146,134)}`)),
/* 2★ 灰灰拉：兩片超大毛毛圓耳 */
koala:(s,p=N.koala)=>wrap(
 nG("g-body",100,176,nBody(p.m,p.d)+`<ellipse cx="100" cy="166" rx="24" ry="13" fill="${p.l}"/>`)
+nG("g-head",100,160,
  nG("g-ears-l",58,92,`<path d="${nScal(40,78,31,31,9,1.16)}Z" fill="${p.m}" ${S()}/><circle cx="42" cy="80" r="15" fill="${p.a}"/>`)
 +nG("g-ears-r",142,92,`<path d="${nScal(160,78,31,31,9,1.16)}Z" fill="${p.m}" ${S()}/><circle cx="158" cy="80" r="15" fill="${p.a}"/>`)
 +`<ellipse cx="100" cy="108" rx="62" ry="54" fill="${p.m}" ${S()}/>
 ${nShine("M58 90 C62 78 72 68 84 64")}
 ${nEye(s,72,128,116)}
 <ellipse cx="100" cy="128" rx="9" ry="10" fill="${p.d}" ${S(3.5)}/><ellipse cx="97" cy="124" rx="2.5" ry="3" fill="#fff" opacity=".7"/>
 <path d="M95 144 q5 4 10 0" fill="none" ${S(3.5)}/>
 ${cheeks(52,148,134)}`)
+nG("g-arms",116,165,`<path d="M118 166 C130 148 152 150 156 160 C148 174 128 176 118 166Z" fill="${p.k}" ${S(3.5)}/><path d="M122 165 L150 159" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/><circle cx="116" cy="165" r="7" fill="${p.m}" ${S(3)}/>`)),
/* 2★ 泡湯豚：麵包形的頭，泡在小木桶裡 */
capy:(s,p=N.capy)=>wrap(`
 <path d="M24 74 q-7 -8 0 -16 q7 -8 0 -16 M176 74 q7 -8 0 -16 q-7 -8 0 -16" fill="none" stroke="#c9d6e6" stroke-width="5" stroke-linecap="round"/>`
+nG("g-head",100,150,
  nG("g-ears-l",58,68,`<ellipse cx="58" cy="58" rx="9" ry="7" fill="${p.d}" ${S(4)}/>`)
 +nG("g-ears-r",142,68,`<ellipse cx="142" cy="58" rx="9" ry="7" fill="${p.d}" ${S(4)}/>`)
 +`<rect x="40" y="54" width="120" height="106" rx="44" fill="${p.m}" ${S()}/>
 <rect x="60" y="112" width="80" height="34" rx="17" fill="${p.l}"/>
 ${nShine("M58 90 C60 78 68 68 80 64")}
 ${nEye(s,72,128,101)}
 <ellipse cx="91" cy="119" rx="3.2" ry="2.4" fill="${O}"/><ellipse cx="109" cy="119" rx="3.2" ry="2.4" fill="${O}"/>
 ${nMouth(100,127)}
 ${cheeks(52,148,120)}`)
+nG("g-body",100,170,`<path d="M26 146 L174 146 L162 190 Q100 198 38 190Z" fill="#e2b07a" ${S()}/>
 <path d="M60 156 L64 190 M100 158 L100 194 M140 156 L136 190" stroke="#b9875a" stroke-width="3.5" stroke-linecap="round"/>
 <path d="M32 168 Q100 180 168 168" fill="none" stroke="#8c6b4f" stroke-width="6" stroke-linecap="round"/>
 <ellipse cx="100" cy="146" rx="74" ry="10" fill="${p.a}" ${S(4)}/>
 <circle cx="46" cy="140" r="5" fill="#fff" ${S(2.5)}/><circle cx="156" cy="138" r="4" fill="#fff" ${S(2.5)}/>`)),
/* 2★ 雪丸海豹：趴著的豆子形，頭在左、尾鰭在右 */
seal:(s,p=N.seal)=>wrap(
 nG("g-tail",176,152,`<path d="M170 146 C184 126 198 124 196 140 C206 146 200 162 178 162Z" fill="${p.d}" ${S(4)}/>`)
+nG("g-body",124,170,`<ellipse cx="124" cy="154" rx="58" ry="28" fill="${p.m}" ${S()}/>
 <circle cx="138" cy="146" r="5" fill="${p.d}"/><circle cx="154" cy="158" r="3.5" fill="${p.d}"/><circle cx="124" cy="166" r="3" fill="${p.d}"/>`)
+nG("g-head",96,156,`<ellipse cx="90" cy="108" rx="60" ry="54" fill="${p.m}" ${S()}/>
 <circle cx="56" cy="80" r="4" fill="${p.d}"/><circle cx="128" cy="74" r="3" fill="${p.d}"/>
 ${nShine("M46 92 C50 78 60 68 72 64")}
 ${nEye(s,64,116,110)}
 <circle cx="83" cy="128" r="8.5" fill="${p.l}"/><circle cx="97" cy="128" r="8.5" fill="${p.l}"/>
 <circle cx="79" cy="127" r="1.4" fill="${O}"/><circle cx="82" cy="132" r="1.4" fill="${O}"/><circle cx="101" cy="127" r="1.4" fill="${O}"/><circle cx="98" cy="132" r="1.4" fill="${O}"/>
 <ellipse cx="90" cy="121" rx="5" ry="3.6" fill="${O}"/>
 ${cheeks(48,132,126)}`)
+nG("g-arms",76,158,`<path d="M66 156 C54 168 60 184 78 180 C86 172 84 162 78 156Z" fill="${p.d}" ${S(4)}/>`)),
/* 3★ 小刺龍：頭頂與尾巴上的圓圓背板 */
dino:(s,p=N.dino)=>wrap(
 nG("g-tail",132,160,`<path d="M128 172 C162 180 184 160 190 134 C178 146 160 152 132 148Z" fill="${p.m}" ${S()}/>
 <path d="M172 148 Q184 128 186 142Z" fill="${p.a}" ${S(3.5)}/>`)
+nG("g-body",100,176,nBody(p.m,p.d)+`<ellipse cx="100" cy="166" rx="24" ry="13" fill="${p.l}"/><path d="M84 162 h32 M86 170 h28" stroke="${p.d}" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>`)
+nG("g-head",100,160,
  nG("g-ears",100,64,[[76,50,-24],[124,50,24],[100,40,0]].map(([x,y,r])=>`<path d="M${x-15} ${y+20} Q${x} ${y-36} ${x+15} ${y+20}Z" transform="rotate(${r} ${x} ${y})" fill="${p.a}" ${S(4)}/>`).join(""))
 +`<ellipse cx="100" cy="108" rx="62" ry="54" fill="${p.m}" ${S()}/>
 ${nDot(146,88,5,p.d)}${nDot(156,100,3,p.d)}${nDot(52,96,3.5,p.d)}
 ${nShine("M58 90 C62 78 72 68 84 64")}
 ${nFace(s,100,116)}`)),
/* 3★ 棉雲羊：整身雲朵毛＋金色小捲角 */
sheep:(s,p=N.sheep)=>wrap(
 nG("g-body",100,176,`<rect x="76" y="164" width="15" height="22" rx="7.5" fill="${p.l}" ${S(4)}/><rect x="109" y="164" width="15" height="22" rx="7.5" fill="${p.l}" ${S(4)}/>
 <path d="${nScal(100,154,44,20,9,1.3)}Z" fill="${p.m}" ${S()}/>`)
+nG("g-head",100,160,`<path d="${nScal(100,102,62,50,14,1.14)}Z" fill="${p.m}" ${S()}/>
 <path d="M44 118 q8 -6 16 0 M140 118 q8 -6 16 0 M58 66 q8 -6 16 0 M128 66 q8 -6 16 0" fill="none" stroke="${p.d}" stroke-width="4" stroke-linecap="round"/>`
 +nG("g-ears-l",58,104,`<path d="M58 102 C38 94 32 120 48 124 C58 126 60 114 52 114" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M58 102 C38 94 32 120 48 124 C58 126 60 114 52 114" fill="none" stroke="${nGold}" stroke-width="6.5" stroke-linecap="round"/>`)
 +nG("g-ears-r",142,104,`<path d="M142 102 C162 94 168 120 152 124 C142 126 140 114 148 114" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M142 102 C162 94 168 120 152 124 C142 126 140 114 148 114" fill="none" stroke="${nGold}" stroke-width="6.5" stroke-linecap="round"/>`)
 +`<ellipse cx="100" cy="122" rx="42" ry="37" fill="${p.l}" ${S()}/>
 <path d="${nScal(100,88,26,8,5,1.9,180,360)}Z" fill="${p.m}" ${S(4)}/>
 ${nEye(s,80,120,122)}
 ${nMouth(100,137)}
 ${cheeks(70,130,136)}
 ${nStar(150,60,9,p.k,3)}`)
),
/* 3★ 星星水母：鐘形頭、額頭一顆星、捲捲觸手 */
jelly:(s,p=N.jelly)=>wrap(
 nG("g-arms",100,136,[72,90,110,128].map((x,i)=>`<path d="M${x} 136 q${i%2?10:-10} 12 0 22 q${i%2?-10:10} 10 0 22" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M${x} 136 q${i%2?10:-10} 12 0 22 q${i%2?-10:10} 10 0 22" fill="none" stroke="${p.a}" stroke-width="5.5" stroke-linecap="round"/>`).join(""))
+nG("g-body",100,140,`<path d="M34 128 C28 78 62 46 100 46 C138 46 172 78 166 128 Q153 146 140 135 Q127 150 113 137 Q100 152 87 137 Q73 150 60 135 Q47 146 34 128Z" fill="${p.m}" ${S()}/>
 <path d="M52 118 C50 86 74 62 100 62 C126 62 150 86 148 118Z" fill="${p.l}" opacity=".55"/>
 ${nShine("M48 100 C50 82 60 68 74 60")}
 ${nStar(100,80,11,p.k,3)}
 ${nEye(s,75,125,108)}
 ${nMouth(100,122)}
 ${cheeks(56,144,122)}`)
+`<circle cx="24" cy="70" r="6" fill="none" stroke="${p.d}" stroke-width="3"/><circle cx="178" cy="98" r="4.5" fill="none" stroke="${p.d}" stroke-width="3"/><circle cx="170" cy="170" r="5" fill="none" stroke="${p.d}" stroke-width="3"/>
 ${spark(20,150,7)}${spark(182,52,6)}`),
/* 4★ 暖暖龍：小金角＋小翅膀＋愛心尾巴 */
dragon:(s,p=N.dragon)=>wrap(
 nG("g-arms-l",62,140,`<path d="M64 154 C40 160 14 144 18 114 C28 124 38 124 44 116 C46 128 52 132 62 128Z" fill="${p.a}" ${S(4)}/>`)
+nG("g-arms-r",138,140,`<path d="M136 154 C160 160 186 144 182 114 C172 124 162 124 156 116 C154 128 148 132 138 128Z" fill="${p.a}" ${S(4)}/>`)
+nG("g-tail",132,170,`<path d="M130 172 C162 182 178 166 176 146" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M130 172 C162 182 178 166 176 146" fill="none" stroke="${p.m}" stroke-width="6" stroke-linecap="round"/>
 <path d="M176 152 C162 138 166 126 176 134 C186 126 190 138 176 152Z" fill="${p.a}" ${S(3.5)}/>`)
+nG("g-body",100,176,nBody(p.m,p.d)+`<ellipse cx="100" cy="166" rx="24" ry="13" fill="${p.l}"/><path d="M84 162 h32 M86 170 h28" stroke="${p.d}" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>`)
+nG("g-head",100,160,`<path d="M70 62 C64 48 56 40 46 38 C50 32 62 32 72 40 C80 46 84 54 84 60Z M130 62 C136 48 144 40 154 38 C150 32 138 32 128 40 C120 46 116 54 116 60Z" fill="${nGold}" ${S(4)}/>`
 +nG("g-ears-l",40,106,`<path d="M38 96 C24 92 22 108 36 114Z" fill="${p.l}" ${S(3.5)}/>`)
 +nG("g-ears-r",160,106,`<path d="M162 96 C176 92 178 108 164 114Z" fill="${p.l}" ${S(3.5)}/>`)
 +`<ellipse cx="100" cy="108" rx="62" ry="54" fill="${p.m}" ${S()}/>
 ${nDot(100,70,5,p.a)}${nDot(86,76,3,p.a)}${nDot(114,76,3,p.a)}
 ${nShine("M58 90 C62 78 72 68 84 64")}
 ${nFace(s,100,116)}`)
+`${spark(182,60,8)}${spark(22,64,6)}`),
/* 4★ 星角獸：金色螺旋角＋三色鬃毛＋睫毛 */
unicorn:(s,p=N.unicorn)=>wrap(
 nG("g-tail",136,156,`<path d="M134 168 C172 176 186 142 168 122 C172 144 158 154 136 152Z" fill="${p.a}" ${S(4)}/><path d="M138 162 C162 166 174 150 170 136 C164 150 154 156 140 156Z" fill="${p.k}"/>`)
+nG("g-body",100,176,nBody(p.m,p.a)+`<ellipse cx="100" cy="166" rx="22" ry="12" fill="${p.d}" opacity=".6"/>`)
+nG("g-head",100,160,`<path d="M118 58 C160 52 182 90 170 132 C160 120 152 104 138 94Z" fill="${p.a}" ${S()}/>
 <path d="M146 72 C164 84 170 104 166 118 C160 104 152 92 140 86Z" fill="${p.k}"/>`
 +nG("g-ears-l",74,68,`<path d="M62 74 C56 54 60 40 68 34 C76 42 84 56 84 66Z" fill="${p.m}" ${S(4)}/><path d="M66 66 C64 54 66 46 69 42 C74 48 78 56 78 62Z" fill="${p.d}"/>`)
 +nG("g-ears-r",126,68,`<path d="M138 74 C144 54 140 40 132 34 C124 42 116 56 116 66Z" fill="${p.m}" ${S(4)}/><path d="M134 66 C136 54 134 46 131 42 C126 48 122 56 122 62Z" fill="${p.d}"/>`)
 +`<ellipse cx="100" cy="108" rx="60" ry="54" fill="${p.m}" ${S()}/>
 <path d="M90 60 L100 14 L110 60Z" fill="${nGold}" ${S(4)}/><path d="M93 50 L107 45 M95 39 L105 35 M97 28 L103 26" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/>
 <path d="M64 70 C70 50 98 46 108 60 C96 60 88 68 84 82 C78 76 70 72 64 70Z" fill="${p.k}" ${S(4)}/>
 <path d="M98 58 C112 46 134 50 140 64 C128 62 118 66 112 76 C110 68 104 62 98 58Z" fill="${p.a}" ${S(4)}/>
 ${nFace(s,100,116)}`)),
/* 5★ 聖樹鹿：金色鹿角掛滿小燈球、綠圍巾、背後柔光 */
xmasdeer:(s,p=N.xmasdeer)=>{const ant="M72 64 C64 46 60 34 50 24 M63 46 C52 44 44 46 36 38 M58 34 C62 24 68 18 70 10 M128 64 C136 46 140 34 150 24 M137 46 C148 44 156 46 164 38 M142 34 C138 24 132 18 130 10";return wrap(
 nG("g-aura",100,104,`<circle cx="100" cy="104" r="92" fill="${p.k}" opacity=".22"/><circle cx="100" cy="104" r="72" fill="#fff" opacity=".4"/>`)
+nG("g-body",100,176,nBody(p.m,p.d)+`<ellipse cx="100" cy="168" rx="20" ry="11" fill="${p.l}"/>`)
+nG("g-head",100,160,`<path d="${ant}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="${ant}" fill="none" stroke="${nGold}" stroke-width="6.5" stroke-linecap="round"/>
 <circle cx="50" cy="24" r="6" fill="#ff5a6e" ${S(2.5)}/><circle cx="36" cy="38" r="5.5" fill="#8fd8ff" ${S(2.5)}/><circle cx="70" cy="10" r="5.5" fill="#fff" ${S(2.5)}/>
 <circle cx="150" cy="24" r="6" fill="#8fd8ff" ${S(2.5)}/><circle cx="164" cy="38" r="5.5" fill="#ff5a6e" ${S(2.5)}/><circle cx="130" cy="10" r="5.5" fill="#fff" ${S(2.5)}/>`
 +nG("g-ears-l",54,102,`<ellipse cx="40" cy="96" rx="17" ry="9" transform="rotate(-25 40 96)" fill="${p.m}" ${S(4)}/><ellipse cx="41" cy="96" rx="9" ry="4" transform="rotate(-25 41 96)" fill="${p.l}"/>`)
 +nG("g-ears-r",146,102,`<ellipse cx="160" cy="96" rx="17" ry="9" transform="rotate(25 160 96)" fill="${p.m}" ${S(4)}/><ellipse cx="159" cy="96" rx="9" ry="4" transform="rotate(25 159 96)" fill="${p.l}"/>`)
 +`<ellipse cx="100" cy="108" rx="60" ry="54" fill="${p.m}" ${S()}/>
 ${nDot(74,74,4.5,p.l)}${nDot(88,66,3,p.l)}${nDot(124,70,4.5,p.l)}${nDot(134,82,3,p.l)}
 <ellipse cx="100" cy="134" rx="26" ry="17" fill="${p.l}"/>
 ${nShine("M56 92 C60 80 70 70 82 66")}
 ${nEye(s,74,126,114)}
 <ellipse cx="100" cy="127" rx="5" ry="3.6" fill="${O}"/>
 ${nMouth(100,134)}
 ${cheeks(56,144,132)}`)
+nG("g-neck",100,160,`<path d="M56 152 C78 166 122 166 144 152 L146 164 C122 180 78 180 54 164Z" fill="${p.a}" ${S(4)}/>
 <path d="M76 162 l2 10 M100 166 v10 M124 162 l-2 10" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
 <path d="M126 166 L136 192 L148 186 L140 162Z" fill="${p.a}" ${S(4)}/>
 <circle cx="100" cy="178" r="7" fill="${p.k}" ${S(3)}/>`)
+`${spark(20,130,8)}${spark(184,140,9)}${spark(100,14,7)}`)},
/* 5★ 極光鳳：夜空藍身體、極光色冠羽與尾羽 */
phoenix:(s,p=N.phoenix)=>wrap(
 nG("g-aura",100,106,`<circle cx="100" cy="106" r="92" fill="${p.a}" opacity=".18"/><circle cx="100" cy="106" r="72" fill="${p.k}" opacity=".16"/>`)
+nG("g-tail",130,156,`<path d="M128 160 C170 162 192 132 188 104 C178 124 160 136 132 140Z" fill="${p.a}" ${S(4)}/>
 <path d="M130 170 C176 180 198 158 198 136 C186 152 166 160 134 158Z" fill="${p.k}" ${S(4)}/>`)
+nG("g-arms-l",54,148,`<path d="M48 140 C26 136 18 158 30 170 C42 168 50 160 56 150Z" fill="${p.a}" ${S(4)}/>`)
+nG("g-arms-r",146,148,`<path d="M152 140 C174 136 182 158 170 170 C158 168 150 160 144 150Z" fill="${p.a}" ${S(4)}/>`)
+nG("g-body",100,176,nBody(p.m,nGold)+`<ellipse cx="100" cy="166" rx="22" ry="12" fill="${p.l}" opacity=".8"/>`)
+nG("g-head",100,160,
  nG("g-ears",100,60,`<path d="M94 58 C84 32 94 12 112 8 C104 24 104 40 108 56Z" fill="${p.a}" ${S(4)}/>
 <path d="M104 58 C110 32 130 20 150 24 C134 32 126 44 120 60Z" fill="${p.k}" ${S(4)}/>
 <path d="M86 60 C74 42 58 38 46 44 C58 48 68 56 74 66Z" fill="${p.l}" ${S(4)}/>`)
 +`<ellipse cx="100" cy="108" rx="62" ry="54" fill="${p.m}" ${S()}/>
 <path d="M60 80 Q100 60 140 80" fill="none" stroke="${p.a}" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M66 90 Q100 74 134 90" fill="none" stroke="${p.k}" stroke-width="4" stroke-linecap="round" opacity=".9"/>
 <ellipse cx="100" cy="128" rx="48" ry="30" fill="${p.l}"/>
 ${nEye(s,75,125,120)}
 <path d="M93 133 Q100 128 107 133 Q100 142 93 133Z" fill="${nGold}" ${S(3)}/>
 ${cheeks(58,142,136)}`)
+`${spark(22,60,8)}${spark(180,54,7)}${spark(14,118,5)}${spark(104,4,5)}`)
});
/* 錨點 [cx, 頭頂, 眼睛 y, 脖子 y(可省，預設眼睛 y+46)] */
Object.assign(ANCH,{chick:[100,58,116,162],hamster:[100,56,112,160],hedgehog:[100,54,120,162],piglet:[100,56,110,158],
 fox:[100,60,114,160],koala:[100,58,116,160],capy:[100,58,101,148],seal:[90,58,110,160],dino:[100,58,116,162],sheep:[100,52,122,162],
 jelly:[100,50,108,146],dragon:[100,58,116,162],unicorn:[100,58,116,162],xmasdeer:[100,58,114,160],phoenix:[100,58,120,162]});
/* 屬性標記畫在寵物左下角（腳邊），不在頭頂，所以戴任何帽子都不會打架；MKAT 可替個別寵物改位置 */
const MKAT={seal:[24,176],phoenix:[22,108],capy:[24,110],dragon:[26,176],jelly:[30,178]};
const EL={
 fire:{pal:{m:'#ff8a5c',d:'#e5603c',l:'#fff0dc',a:'#ffd25a',k:'#ff5a6e'},
  mark:(x,y)=>`<path d="M${x} ${y-16} C${x+5} ${y-6} ${x+12} ${y-2} ${x+12} ${y+5} A12 11 0 0 1 ${x-12} ${y+5} C${x-12} ${y-3} ${x-4} ${y-6} ${x} ${y-16}Z" fill="#ff6b4a" ${S(3)}/><path d="M${x} ${y-1} C${x+3} ${y+3} ${x+6} ${y+6} ${x+6} ${y+9} A6 5.5 0 0 1 ${x-6} ${y+9} C${x-6} ${y+5} ${x-2} ${y+3} ${x} ${y-1}Z" fill="#ffd25a"/>`},
 water:{pal:{m:'#7cbcff',d:'#4f93e6',l:'#e6f4ff',a:'#8ff0e6',k:'#ffffff'},
  mark:(x,y)=>`<path d="M${x} ${y-16} C${x+5} ${y-6} ${x+12} ${y-1} ${x+12} ${y+5} A12 11 0 0 1 ${x-12} ${y+5} C${x-12} ${y-1} ${x-5} ${y-6} ${x} ${y-16}Z" fill="#5fb0ff" ${S(3)}/><path d="M${x-6} ${y+3} q0 6 5 8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`},
 wind:{pal:{m:'#8fe3b8',d:'#5ec495',l:'#f2fff7',a:'#dcf78a',k:'#bff5ff'},
  mark:(x,y)=>{const d=`M${x-14} ${y+2} C${x-14} ${y-12} ${x+10} ${y-14} ${x+11} ${y-1} C${x+12} ${y+9} ${x-2} ${y+11} ${x-3} ${y+1} C${x-4} ${y-5} ${x+5} ${y-6} ${x+5} ${y-1} M${x-16} ${y+10} h12`;return `<path d="${d}" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#6fd6a8" stroke-width="4.5" stroke-linecap="round"/>`}},
 thunder:{pal:{m:'#ffd84d',d:'#f0b429',l:'#fffae3',a:'#9b8cff',k:'#ffffff'},
  mark:(x,y)=>`<path d="M${x+3} ${y-17} L${x-10} ${y+2} L${x-1} ${y+2} L${x-5} ${y+17} L${x+11} ${y-4} L${x+2} ${y-4} L${x+7} ${y-17}Z" fill="#ffd84d" ${S(3)}/>`},
 earth:{pal:{m:'#c99a6b',d:'#a5764c',l:'#f6e8d4',a:'#8cc46a',k:'#e7c27a'},
  mark:(x,y)=>`<path d="M${x} ${y+5} V${y-5}" ${S(3)}/><path d="M${x} ${y-4} C${x-4} ${y-14} ${x-14} ${y-16} ${x-15} ${y-12} C${x-14} ${y-5} ${x-6} ${y-2} ${x} ${y-4}Z M${x} ${y-4} C${x+4} ${y-14} ${x+14} ${y-16} ${x+15} ${y-12} C${x+14} ${y-5} ${x+6} ${y-2} ${x} ${y-4}Z" fill="#8cc46a" ${S(3)}/><ellipse cx="${x}" cy="${y+9}" rx="13" ry="7" fill="#c99a6b" ${S(3)}/>`},
 dark:{pal:{m:'#8b7fd6',d:'#6a5fb8',l:'#e6e0ff',a:'#ff9fe0',k:'#ffe27a'},
  mark:(x,y)=>`<path d="M${x+3} ${y-14} A14 14 0 1 0 ${x+13} ${y+7} A11 11 0 0 1 ${x+3} ${y-14}Z" fill="#9d8ff0" ${S(3)}/>${nStar(x+13,y-11,6,'#ffe27a',2.5)}`},
 light:{pal:{m:'#fff2c2',d:'#f3d68a',l:'#fffdf4',a:'#ffb8d9',k:'#8fd8ff'},
  mark:(x,y)=>`<ellipse cx="${x}" cy="${y-9}" rx="12" ry="5" fill="none" stroke="${O}" stroke-width="8"/><ellipse cx="${x}" cy="${y-9}" rx="12" ry="5" fill="none" stroke="#ffe27a" stroke-width="3.5"/>${nStar(x,y+6,10,'#fff3a0',3)}`}
};
/* ---- 新配件 (c=cx, y=頭頂, e=眼睛 y, n=脖子 y) ---- */
const nAt=(x0,y0,x1,y1,x2,y2,x3,y3,t)=>{const u=1-t;return[u*u*u*x0+3*u*u*t*x1+3*u*t*t*x2+t*t*t*x3,u*u*u*y0+3*u*u*t*y1+3*u*t*t*y2+t*t*t*y3]};
const nFlake=(x,y,r,c="#7fc8f0")=>`<path d="M${x} ${y-r} V${y+r} M${nF(x-r*.87)} ${nF(y-r/2)} L${nF(x+r*.87)} ${nF(y+r/2)} M${nF(x-r*.87)} ${nF(y+r/2)} L${nF(x+r*.87)} ${nF(y-r/2)}" stroke="${c}" stroke-width="3.2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2.6" fill="#fff" stroke="${c}" stroke-width="1.6"/>`;
Object.assign(ACC,{
 holly:(c,y)=>{const x=c+30,v=y+12;return `<ellipse cx="${x-12}" cy="${v}" rx="15" ry="7.5" transform="rotate(-25 ${x-12} ${v})" fill="#3fae6a" ${S(3.5)}/><ellipse cx="${x+12}" cy="${v}" rx="15" ry="7.5" transform="rotate(25 ${x+12} ${v})" fill="#3fae6a" ${S(3.5)}/><path d="M${x-22} ${v+4} L${x-4} ${v-3} M${x+22} ${v+4} L${x+4} ${v-3}" stroke="#2a7a4a" stroke-width="2" stroke-linecap="round"/>`+[[x-6,v+3],[x+6,v+3],[x,v-5]].map(([a,b])=>`<circle cx="${a}" cy="${b}" r="5.5" fill="#e8455a" ${S(3)}/><circle cx="${a-1.5}" cy="${b-1.8}" r="1.5" fill="#fff"/>`).join("")},
 starpin:(c,y)=>nStar(c-34,y+16,13,'#ffe27a',3.5)+nStar(c-13,y+5,8,'#ff9fcf',3),
 earmuff:(c,y,e)=>`<path d="M${c-58} ${e-8} C${c-60} ${y-30} ${c+60} ${y-30} ${c+58} ${e-8}" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M${c-58} ${e-8} C${c-60} ${y-30} ${c+60} ${y-30} ${c+58} ${e-8}" fill="none" stroke="#e8455a" stroke-width="5.5" stroke-linecap="round"/><path d="${nScal(c-60,e-6,17,17,9,1.17)}Z" fill="#fff" ${S(4)}/><path d="${nScal(c+60,e-6,17,17,9,1.17)}Z" fill="#fff" ${S(4)}/><circle cx="${c-60}" cy="${e-6}" r="7" fill="#ffc2d4"/><circle cx="${c+60}" cy="${e-6}" r="7" fill="#ffc2d4"/>`,
 antlers:(c,y)=>{const d=`M${c-24} ${y+8} C${c-30} ${y-8} ${c-36} ${y-20} ${c-44} ${y-30} M${c-31} ${y-10} C${c-40} ${y-12} ${c-46} ${y-8} ${c-54} ${y-14} M${c-37} ${y-22} C${c-35} ${y-30} ${c-30} ${y-36} ${c-28} ${y-44} M${c+24} ${y+8} C${c+30} ${y-8} ${c+36} ${y-20} ${c+44} ${y-30} M${c+31} ${y-10} C${c+40} ${y-12} ${c+46} ${y-8} ${c+54} ${y-14} M${c+37} ${y-22} C${c+35} ${y-30} ${c+30} ${y-36} ${c+28} ${y-44}`;return `<path d="${d}" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c48a5a" stroke-width="7.5" stroke-linecap="round"/>`},
 icecrown:(c,y)=>`<path d="M${c-40} ${y+10} L${c-44} ${y-18} L${c-28} ${y-6} L${c-18} ${y-28} L${c-8} ${y-10} L${c} ${y-38} L${c+8} ${y-10} L${c+18} ${y-28} L${c+28} ${y-6} L${c+44} ${y-18} L${c+40} ${y+10}Z" fill="#bfe9ff" ${S()}/><path d="M${c-34} ${y+2} L${c-37} ${y-10} M${c} ${y-4} L${c} ${y-26} M${c+34} ${y+2} L${c+37} ${y-10}" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/><circle cx="${c}" cy="${y+1}" r="8" fill="#7fc8f0" ${S(3)}/>${nFlake(c,y+1,5,"#fff")}${spark(c-32,y-36,8)}${spark(c+36,y-42,6)}${spark(c+54,y-10,5)}`,
 bowtie:(c,y,e,n=e+46)=>{const v=n-2;return `<path d="M${c} ${v} C${c-8} ${v-13} ${c-24} ${v-14} ${c-24} ${v} C${c-24} ${v+14} ${c-8} ${v+13} ${c} ${v}Z M${c} ${v} C${c+8} ${v-13} ${c+24} ${v-14} ${c+24} ${v} C${c+24} ${v+14} ${c+8} ${v+13} ${c} ${v}Z" fill="#e8455a" ${S(3.5)}/><ellipse cx="${c}" cy="${v}" rx="6" ry="7" fill="#c9304a" ${S(3)}/><circle cx="${c-15}" cy="${v-3}" r="2.2" fill="#fff"/><circle cx="${c-12}" cy="${v+5}" r="2" fill="#fff"/><circle cx="${c+15}" cy="${v-3}" r="2.2" fill="#fff"/><circle cx="${c+12}" cy="${v+5}" r="2" fill="#fff"/>`},
 scarf:(c,y,e,n=e+46)=>`<path d="M${c+14} ${n+4} L${c+20} ${n+34} L${c+36} ${n+30} L${c+32} ${n+2}Z" fill="#e8455a" ${S(4)}/><path d="M${c+21} ${n+28} l1 6 M${c+27} ${n+27} l1 6 M${c+33} ${n+26} l1 5" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/><path d="M${c-46} ${n-8} C${c-20} ${n+4} ${c+20} ${n+4} ${c+46} ${n-8} L${c+46} ${n+6} C${c+20} ${n+18} ${c-20} ${n+18} ${c-46} ${n+6}Z" fill="#e8455a" ${S(4)}/><path d="M${c-28} ${n-1} v13 M${c-10} ${n+2} v13 M${c+8} ${n+2} v13 M${c+26} ${n} v13" stroke="#fff" stroke-width="5"/>`,
 bell:(c,y,e,n=e+46)=>`<path d="M${c-42} ${n-6} C${c-20} ${n+6} ${c+20} ${n+6} ${c+42} ${n-6}" fill="none" stroke="${O}" stroke-width="13" stroke-linecap="round"/><path d="M${c-42} ${n-6} C${c-20} ${n+6} ${c+20} ${n+6} ${c+42} ${n-6}" fill="none" stroke="#d93a3a" stroke-width="6.5" stroke-linecap="round"/><circle cx="${c}" cy="${n+11}" r="11" fill="${nGold}" ${S(3.5)}/><path d="M${c-11} ${n+9} h22" ${S(2.5)}/><circle cx="${c}" cy="${n+15}" r="2.6" fill="${O}"/><circle cx="${c-4}" cy="${n+6}" r="2.4" fill="#fff"/>${spark(c+22,n+16,6)}`,
 starglasses:(c,y,e)=>nStar(c-22,e,18,'#ffe27a',4,'fill-opacity=".4"')+nStar(c+22,e,18,'#ffe27a',4,'fill-opacity=".4"')+`<path d="M${c-6} ${e-2} h12" ${S(4)}/>`,
 goggles:(c,y,e)=>`<path d="M${c-60} ${e} C${c-60} ${e-6} ${c+60} ${e-6} ${c+60} ${e}" fill="none" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M${c-60} ${e} C${c-60} ${e-6} ${c+60} ${e-6} ${c+60} ${e}" fill="none" stroke="#ff9f43" stroke-width="6" stroke-linecap="round"/><rect x="${c-44}" y="${e-16}" width="88" height="32" rx="16" fill="#9ad8ff" fill-opacity=".3" stroke="${O}" stroke-width="9"/><rect x="${c-44}" y="${e-16}" width="88" height="32" rx="16" fill="none" stroke="#ff9f43" stroke-width="4"/><path d="M${c-30} ${e-6} l10 -4 M${c+18} ${e-8} l8 -3" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`,
 lights:(c,y)=>{const p=[c-108,y+96,c-92,y-98,c+92,y-98,c+108,y+96],cs=["#ff5a6e","#ffe27a","#6fd6a8","#7fc8ff","#ff9fe0"];let b="";for(let i=1;i<12;i++){const[x,v]=nAt(...p,i/12);b+=`<ellipse cx="${nF(x)}" cy="${nF(v+7)}" rx="5.5" ry="7.5" fill="${cs[i%5]}" ${S(2.5)}/><rect x="${nF(x-3)}" y="${nF(v-1)}" width="6" height="4" fill="#556"/>`}return `<path d="M${p[0]} ${p[1]} C${p[2]} ${p[3]} ${p[4]} ${p[5]} ${p[6]} ${p[7]}" fill="none" stroke="#2f6b4a" stroke-width="3.5"/>`+b},
 snowhalo:(c,y,e)=>{e=Math.min(e,106);let b=`<circle cx="${c}" cy="${e}" r="94" fill="#cfeeff" opacity=".45"/><circle cx="${c}" cy="${e}" r="76" fill="#fff" opacity=".35"/>`;for(let i=0;i<10;i++){const a=(i*36-90)*Math.PI/180;b+=nFlake(nF(c+86*Math.cos(a)),nF(e-6+82*Math.sin(a)),i%2?6:9)}return b}
});
ACC.mcrown=()=>`<g transform="rotate(-14 70 56)"><path d="M52 70 L54 44 L63 57 L70 40 L77 57 L86 44 L88 70Z" fill="#ffd94a" ${S(3.5)}/><circle cx="70" cy="52" r="3" fill="#ff6b8a"/></g>`;
const inner=s=>s.slice(s.indexOf(">")+1,s.lastIndexOf("</svg>"));
const wrapBig=b=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -30 230 230">${b}</svg>`;
/* 取代原本的 `return (key,shut)=>{...};`。差別：
   1. key 可帶 @屬性（fox@fire），把 EL[屬性].pal 傳給寵物函式；舊寵物會忽略色盤，只多一個屬性標記
   2. 新 slot "neck"：畫在臉部配件與帽子之前；位置用 ANCH 第 4 格，沒有就用眼睛 y+46
   3. 畫的順序：fx（身體後）→ 寵物 → neck → face → hat → 屬性標記 */
const F=(key,shut)=>{const[base,...mods]=key.split("+");const[bk0,c1,c2]=base.split("|");const[bk,el]=bk0.split("@");const E=EL[el];
  let svg=(P[bk]||P.slime)(!!shut,E?E.pal:undefined);
  if(c1)svg=svg.split(bk==="boss"?"#3f3560":bk==="monster2"?"#6c5a92":"#8f86a8").join("#"+c1);
  if(c2)svg=svg.split("#ffd94a").join("#"+c2);
  if(!ANCH[bk]&&!mods.length&&!E)return svg;
  const a=ANCH[bk]||[100,40,100],n=a[3]||a[2]+46;let back="",neck="",face="",hat="";
  for(const m of mods){const[sl,id]=m.split(":");const f=ACC[id];if(!f)continue;const s=f(a[0],a[1],a[2],n);if(sl==="fx")back+=s;else if(sl==="face")face+=s;else if(sl==="neck")neck+=s;else hat+=s}
  const mp=MKAT[bk]||[a[0]-68,170],mk=E?`<g id="g-mark" data-pivot="${mp[0]},${mp[1]}">${E.mark(...mp)}</g>`:"";
  return ANCH[bk]?wrapBig(back+inner(svg)+neck+face+hat+mk):wrap(back+inner(svg)+neck+face+hat+mk)};
F.icon=(el,z=28)=>{const E=EL[el];return E?`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 44 44" width="${z}" height="${z}" class="eic" aria-hidden="true">${E.mark(20,22)}</svg>`:""};
return F;
})();
/* [中文名, 星級, 預設屬性] — 預設屬性＝這隻最適合的屬性，抽卡時可用來加權（可選） */
const PET_INFO={
 slime:["史萊姆",1,""],cat:["小貓",1,""],dog:["小狗",1,""],bunny:["小兔",1,""],penguin:["小企鵝",1,""],
 chick:["毛球啾",1,"thunder"],hamster:["圓圓鼠",1,"earth"],hedgehog:["栗栗蝟",1,"earth"],piglet:["粉圓豬",1,"light"],
 fox:["蓬蓬狐",2,"fire"],koala:["灰灰拉",2,"wind"],capy:["泡湯豚",2,"water"],seal:["雪丸",2,"water"],
 dino:["小刺龍",3,"wind"],sheep:["棉雲羊",3,"wind"],jelly:["星星水母",3,"water"],
 dragon:["暖暖龍",4,"fire"],unicorn:["星角獸",4,"light"],
 xmasdeer:["聖樹鹿",5,"light"],phoenix:["極光鳳",5,"dark"]};
/* [中文名, 星級, slot]；slot: hat 帽子／頭飾、face 眼鏡類、neck 脖子（新）、fx 身體後的特效 */
const ACC_INFO={
 holly:["冬青髮飾",1,"hat"],starpin:["星星髮夾",1,"hat"],bowtie:["紅領結",1,"neck"],
 earmuff:["毛毛耳罩",2,"hat"],scarf:["條紋圍巾",2,"neck"],starglasses:["星星眼鏡",2,"face"],
 antlers:["麋鹿角",3,"hat"],goggles:["滑雪護目鏡",3,"face"],
 bell:["金鈴鐺項圈",4,"neck"],lights:["聖誕燈串",4,"fx"],
 icecrown:["冰晶皇冠",5,"hat"],snowhalo:["雪花光環",5,"fx"]};
/* 屬性：[中文名, 代表色] */
const ELEM_INFO={fire:["火","#ff8a5c"],water:["水","#7cbcff"],wind:["風","#8fe3b8"],thunder:["雷","#ffd84d"],earth:["土","#c99a6b"],dark:["暗","#8b7fd6"],light:["光","#f3d68a"]};

