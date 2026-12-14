/* 共用小工具、存檔（store、版本升級）、題庫載入、單字熟悉度、發音 */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SPK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const PROG=["sp.pet","sp.dex","sp.miss","sp.ok","sp.earn","sp.task","sp.best60","sp.mast","sp.race","sp.raceLB"],PREF=["sp.speed","sp.theme","sp.mode","sp.count","sp.input","sp.sfx","sp.raceName","sp.raceCode","sp.gemDay","sp.raceGem","sp.bank"];
const SY={quiet:0,stale:false,localOK:true};
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){if(SY.stale)return;try{localStorage.setItem(k,JSON.stringify(v))}catch{SY.localOK=false}
  if(PROG.includes(k)&&!SY.quiet){try{localStorage.setItem("sp.t",String(Date.now()))}catch{}}}};
/* v4 helper (also used when a progress code from an older version is pasted in): fold the old single-bank clr/won into bk.xmas150; only adds, never removes */
function legacyBk(p){if(!p.bk||typeof p.bk!=="object"||Array.isArray(p.bk))p.bk={};
  for(const id of Object.keys(p.bk)){const x=p.bk[id];if(!x||typeof x!=="object")p.bk[id]={clr:[],won:false};else{if(!Array.isArray(x.clr))x.clr=[];x.won=!!x.won}}
  const x=p.bk.xmas150=p.bk.xmas150||{clr:[],won:false};if(Array.isArray(p.clr))for(const g of p.clr)if(typeof g==="string"&&!x.clr.includes(g))x.clr.push(g);if(p.won)x.won=true;return p}
/* save format version: before upgrading, keep a full copy of the old save (sp.backup.v<old>); upgrades only add, never remove */
const SAVE_VER=4;
(function upgradeSave(){let v=1;try{v=Number(JSON.parse(localStorage.getItem("sp.ver")))||1}catch{}if(v>=SAVE_VER)return;
  try{const snap={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("sp.")&&!k.startsWith("sp.backup"))snap[k]=localStorage.getItem(k)}
    if(Object.keys(snap).length&&!localStorage.getItem("sp.backup.v"+v))localStorage.setItem("sp.backup.v"+v,JSON.stringify({at:Date.now(),snap}))}catch{}
  if(v<2){/* v2: familiarity per word, seeded from what the kid already did */
    try{if(!localStorage.getItem("sp.mast")){const dex=JSON.parse(localStorage.getItem("sp.dex")||"{}")||{},miss=JSON.parse(localStorage.getItem("sp.miss")||"[]")||[],m={},now=Date.now();
      for(const[w,n]of Object.entries(dex)){const h=Array(Math.min(3,n|0)).fill(1);if(h.length)m[w]={h,at:now}}
      for(const w of miss){(m[w]=m[w]||{h:[],at:now}).h.push(0)}
      localStorage.setItem("sp.mast",JSON.stringify(m))}}catch{}}
  /* v3: pets, elements, fragments and gacha counters live inside sp.pet and get defaults when missing; nothing is rewritten, the copy above is the safety net */
  /* v4: word banks. Island progress moves under sp.pet.bk.<bankId>; the old clr/won stay where they were (never deleted) and are merged into bk.xmas150 */
  if(v<4){try{const p=JSON.parse(localStorage.getItem("sp.pet")||"null");if(p&&typeof p==="object"){legacyBk(p);localStorage.setItem("sp.pet",JSON.stringify(p))}}catch{}}
  try{localStorage.setItem("sp.ver",JSON.stringify(SAVE_VER))}catch{}})();
/* ---------- word banks (banks/*.js, listed in banks/index.js). The game never changes when a new batch is added:
   the k-th group of a bank lives on island slot k (A..O); slots keep their scene, colours and elements.
   A group key is "<bankId>:<slot>" (word.g holds it). Switching bank = save the choice and reload. ---------- */
const SLOTS="ABCDEFGHIJKLMNO".split(""),OLD_BANK="xmas150";
const BANKS=(window.SP_BANK_LOAD||[]).map(id=>(window.SP_BANKS||{})[id]).filter(b=>b&&typeof b.id==="string"&&Array.isArray(b.words)&&b.groups&&typeof b.groups==="object").map(b=>{
  const gk=Object.keys(b.groups).slice(0,SLOTS.length),slot={};gk.forEach((g,i)=>slot[g]=SLOTS[i]);
  const keys=gk.map(g=>b.id+":"+slot[g]),grp={};gk.forEach((g,i)=>{const v=Array.isArray(b.groups[g])?b.groups[g]:[String(b.groups[g])];grp[keys[i]]=[String(v[0]||g),String(v[1]||""),String(v[2]||"")]});
  const seen=new Set(),words=b.words.filter(x=>x&&typeof x.w==="string"&&slot[x.g]&&!seen.has(x.w)&&seen.add(x.w)).map((x,i)=>({n:i+1,w:x.w,zh:String(x.zh||""),pos:String(x.pos||""),star:!!x.star,g:b.id+":"+slot[x.g],b:b.id}));
  return{id:b.id,title:String(b.title||b.id),short:String(b.short||b.title||b.id),keys,grp,words}}).filter(b=>b.words.length);
if(!BANKS.length){const h=document.querySelector("header h1");if(h)h.textContent="單字題庫沒有載入，請重新整理網頁";throw new Error("no word bank loaded")}
const BI=Object.fromEntries(BANKS.map(b=>[b.id,b])),GALL=Object.assign({},...BANKS.map(b=>b.grp));
const CUR=(()=>{const p=store.get("sp.bank","");return p==="all"&&BANKS.length>1?"all":BI[p]?p:BANKS[0].id})(),MIXED=CUR==="all";
const SCOPE=MIXED?BANKS.map(b=>b.id):[CUR];
const W=(()=>{const seen=new Set(),out=[];for(const id of SCOPE)for(const x of BI[id].words)if(!seen.has(x.w)){seen.add(x.w);out.push(x)}return out})();
const GROUPS=Object.assign({},...SCOPE.map(id=>BI[id].grp));
const slotOf=k=>String(k||"").split(":").pop();
const bankOf=k=>{const s=String(k||"");return s.includes(":")?s.split(":")[0]:MIXED?(BI[OLD_BANK]?OLD_BANK:SCOPE[0]):CUR};
const ikey=k=>bankOf(k)+":"+slotOf(k); /* a bare slot letter (old saves, tests) means the current bank */
const pubKey=k=>MIXED?k:slotOf(k);      /* what the island buttons carry: just the letter when one bank is shown */
const bankTitle=()=>MIXED?`拼字大賽・全部混合 ${W.length} 單字`:`${BI[CUR].title} ${W.length} 單字`;
/* familiarity 0-100: recent answers count more, slow answers and hints lower it, it fades slowly when not practised */
let askT=0,askHint=false;
function mScore(e){if(!e||!e.h||!e.h.length)return 0;let s=0,wt=0;e.h.forEach((r,i)=>{s+=r*(i+1);wt+=i+1});let sc=s/wt*100*Math.min(1,e.h.length/3);
  if(e.ms&&e.ms.length){const avg=e.ms.reduce((a,b)=>a+b,0)/e.ms.length,thr=e.len?2500+e.len*700:8000;if(avg>thr)sc*=Math.max(.7,thr/avg)}
  if(e.hn)sc*=.85;const days=(Date.now()-(e.at||0))/864e5;if(days>1)sc*=Math.pow(.97,days-1);return Math.round(Math.max(0,Math.min(100,sc)))}
function mRec(x,ok){const m=store.get("sp.mast",{}),e=m[x.w]||{h:[]};e.h=[...(e.h||[]),ok?1:0].slice(-5);
  const ms=askT?Date.now()-askT:0;if(ok&&ms>300&&ms<60000)e.ms=[...(e.ms||[]),ms].slice(-3);e.len=x.w.length;e.hn=ok&&askHint?1:0;e.at=Date.now();m[x.w]=e;store.set("sp.mast",m)}
function weakest(n){const m=store.get("sp.mast",{}),key=x=>m[x.w]?mScore(m[x.w]):1000;/* words already practised and still weak first, never-seen words after them */
  return [...W].sort((a,b)=>key(a)-key(b)).slice(0,n)}
function unseen(pool){const m=store.get("sp.mast",{});return pool.filter(x=>!m[x.w])}

/* speech */
let voice=null;
const pickVoice=()=>{try{const vs=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));voice=vs.find(v=>/en-US/i.test(v.lang)&&/Samantha|Google US|Aria|Jenny/i.test(v.name))||vs.find(v=>/en-US/i.test(v.lang))||vs[0]||null}catch{}};
const hasTTS="speechSynthesis" in window;
if(hasTTS){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}else{$("vnote").textContent="這個瀏覽器不能唸發音，請換 Chrome、Safari 或 Edge 試試看。";$("vnote").className="warn"}
let lastSaid="",lastAt=0,speed=0.85;
function setSpeed(v){speed=[0.6,0.85,1].includes(v)?v:0.85;document.querySelectorAll("[data-sp]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.sp)===speed));store.set("sp.speed",speed)}
document.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{setSpeed(Number(b.dataset.sp));say("speed")});
setSpeed(Number(store.get("sp.speed",0.85)));
function say(text,slow){if(!hasTTS)return;try{speechSynthesis.cancel();const again=text===lastSaid&&Date.now()-lastAt<4000;const u=new SpeechSynthesisUtterance(text);u.lang=voice?.lang||"en-US";if(voice)u.voice=voice;u.rate=slow||again?Math.max(0.45,speed*0.65):speed;lastSaid=text;lastAt=Date.now();speechSynthesis.speak(u)}catch{}}
function sayList(list){if(!hasTTS)return;try{speechSynthesis.cancel();list.forEach(w=>{const u=new SpeechSynthesisUtterance(w);u.lang=voice?.lang||"en-US";if(voice)u.voice=voice;u.rate=speed;speechSynthesis.speak(u)})}catch{}}

