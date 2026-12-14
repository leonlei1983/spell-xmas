/* 自動產生，不要直接改：改 js/ 底下的檔案，再跑 node tools/build.js（commit 時會自動跑） */
{
/* ==================== js/core.js ==================== */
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

/* ==================== js/learn-quiz.js ==================== */
/* 背誦頁、小考（出題、作答、結算）、手寫板、深淺色 */
/* learn */
let onlyStar=false;
function renderLearn(){
  const q=$("q").value.trim().toLowerCase();
  const html=Object.keys(GROUPS).map(g=>{
    const ws=W.filter(x=>x.g===g&&(!onlyStar||x.star)&&(!q||x.w.includes(q)||x.zh.includes(q)));
    if(!ws.length)return"";
    return `<section class="grp"><div class="gh"><h2>${MIXED?`<small class="note">${esc(BI[bankOf(g)].short)}・</small>`:""}${esc(GROUPS[g][0])}</h2><span class="en">${GROUPS[g][1]}</span><span class="n">${ws.length} 個</span><button class="btn alt sm" data-all="${g}">全部唸一次</button></div><div class="tags">${ws.map(x=>`<button class="tag" data-w="${esc(x.w)}">${x.star?"<i>★</i>":""}<b class="en">${esc(x.w)}</b><span>${esc(x.pos)} ${esc(x.zh)}</span></button>`).join("")}</div></section>`}).join("");
  $("groups").innerHTML=html||'<p class="note">找不到這個字。</p>';
}
$("groups").addEventListener("click",e=>{
  const t=e.target.closest(".tag");if(t){document.querySelectorAll(".tag.on").forEach(x=>x.classList.remove("on"));t.classList.add("on");say(t.dataset.w);return}
  const a=e.target.closest("[data-all]");if(a){sayList([...a.closest("section").querySelectorAll(".tag")].map(x=>x.dataset.w))}
});
$("fAll").onclick=()=>{onlyStar=false;$("fAll").setAttribute("aria-pressed","true");$("fStar").setAttribute("aria-pressed","false");renderLearn()};
$("fStar").onclick=()=>{onlyStar=true;$("fStar").setAttribute("aria-pressed","true");$("fAll").setAttribute("aria-pressed","false");renderLearn()};
$("q").addEventListener("input",renderLearn);

/* quiz setup */
const opt={mode:store.get("sp.mode","listen"),count:store.get("sp.count",10),input:store.get("sp.input","type")};
function chips(el,key,items){$(el).innerHTML=items.map(([v,l])=>`<button class="chip" data-v="${v}" aria-pressed="${String(opt[key])===String(v)}">${l}</button>`).join("");
  $(el).onclick=e=>{const b=e.target.closest("button");if(!b)return;opt[key]=key==="count"?Number(b.dataset.v):b.dataset.v;store.set("sp."+key,opt[key]);chips(el,key,items)}}
chips("oMode","mode",[["listen","聽英文，寫單字"],["zh","看中文，寫單字"]]);
chips("oCount","count",[[10,"10 題"],[20,"20 題"],[0,"全部"]]);
chips("oInput","input",[["type","打字"],["hand","手寫板"]]);
function fillRange(){const inW=new Set(W.map(x=>x.w)),miss=store.get("sp.miss",[]).filter(w=>inW.has(w));const cur=$("oRange").value||"all";
  $("oRange").innerHTML=`<option value="all">全部 ${W.length} 個</option><option value="star">只考 ★ 字（${W.filter(x=>x.star).length} 個）</option>`+`<option value="weak">最不熟的 20 個字</option>`+(unseen(W).length?`<option value="new">還沒考過的字（${unseen(W).length} 個）</option>`:"")+(miss.length?`<option value="miss">我答錯過的（${miss.length} 個）</option>`:"")+Object.keys(GROUPS).map(g=>`<option value="${g}">${MIXED?esc(BI[bankOf(g)].short)+"・":""}${esc(GROUPS[g][0])}（${W.filter(x=>x.g===g).length} 個）</option>`).join("");
  $("oRange").value=[...$("oRange").options].some(o=>o.value===cur)?cur:"all"}
fillRange();

/* quiz run */
let Q=[],qi=0,right=0,wrongs=[],done=false,timed=false,tEnd=0,tIv=0;
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function start(list){
  if(!list){const r=$("oRange").value;const miss=store.get("sp.miss",[]);
    list=r==="weak"?weakest(20):r==="new"?unseen(W):W.filter(x=>r==="all"||(r==="star"&&x.star)||(r==="miss"&&miss.includes(x.w))||x.g===r);
    /* 全部混合 + 全部範圍: least familiar words first (never-seen words after weak ones, ties random), so a short quiz is not just a random pick from every batch */
    if(MIXED&&r==="all"&&opt.count){const m=store.get("sp.mast",{}),key=x=>m[x.w]?mScore(m[x.w]):1000;list=shuffle([...list]).sort((a,b)=>key(a)-key(b)).slice(0,opt.count)}}
  timed=false;Q=shuffle([...list]);if(opt.count)Q=Q.slice(0,opt.count);qi=0;right=0;wrongs=[];
  $("setup").hidden=true;$("run").hidden=false;ask();
}
$("go").onclick=()=>start();
$("go60").onclick=()=>{const r=$("oRange").value,miss=store.get("sp.miss",[]);let list=r==="weak"?weakest(20):r==="new"?unseen(W):W.filter(x=>r==="all"||(r==="star"&&x.star)||(r==="miss"&&miss.includes(x.w))||x.g===r);
  Q=[];while(Q.length<120)Q.push(...shuffle([...list]));qi=0;right=0;wrongs=[];timed=true;tEnd=Date.now()+60000;clearInterval(tIv);
  tIv=setInterval(()=>{const left=Math.max(0,Math.ceil((tEnd-Date.now())/1000));if($("tLeft"))$("tLeft").textContent=left;if($("tBar"))$("tBar").style.width=(left/60*100)+"%";if(left<=0){clearInterval(tIv);finish()}},250);
  $("setup").hidden=true;$("run").hidden=false;ask()};
function showBest(){const b=store.get("sp.best60",0);if($("best60"))$("best60").textContent=b?`最佳紀錄 ${b} 題`:""}
showBest();
let hintUsed=false;
function ask(){
  done=false;hintUsed=false;askT=Date.now();askHint=false;const x=Q[qi];
  const qm=timed?"zh":opt.mode,qin=timed?"type":opt.input;
  const prompt=qm==="listen"
    ?`<div class="ask"><button class="play" id="pl" aria-label="再聽一次">${SPK}</button><div><div style="font-weight:700;font-size:20px">聽聽看，寫出這個字</div><div class="note">再按一次會唸慢一點</div></div></div>`
    :`<div class="ask"><div><div class="zh">${esc(x.zh)}</div><div class="pos">${esc(x.pos)}　寫出英文單字</div></div><button class="play" id="pl" aria-label="再聽一次">${SPK}</button></div>`;
  const input=qin==="type"
    ?`<input class="ans en" id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="寫出單字"><div class="row"><button class="btn" id="chk">送出</button><button class="btn alt" id="hn">提示</button><button class="btn alt" id="sk">跳過</button></div>`
    :`<div class="pad" id="pad"><div class="ln t"></div><div class="ln m"></div><div class="ln b"></div><div class="ln d"></div><canvas id="cv"></canvas></div><p class="note" style="margin:-6px 0 0">照英文作業本的四線寫：小寫字母坐在紅線上，a、c、e 這類字母寫在中間兩條線之間，b、d、h 往上碰到第一條線，g、p、y 往下碰到最下面的虛線。</p><div class="row"><button class="btn" id="chk">對答案</button><button class="btn alt" id="clr">擦掉重寫</button><button class="btn alt" id="hn">提示</button></div>`;
  $("run").innerHTML=`${timed?`<div class="prog"><span>剩 <b id="tLeft">${Math.max(0,Math.ceil((tEnd-Date.now())/1000))}</b> 秒</span><span>拼對 ${right}　金幣 ${G.coins}</span></div><div class="meter"><div id="tBar" style="width:${(tEnd-Date.now())/600}%"></div></div>`:`<div class="prog"><span>第 ${qi+1} / ${Q.length} 題</span><span>答對 ${right}　金幣 ${G.coins}</span></div><div class="meter"><div style="width:${qi/Q.length*100}%"></div></div>`}
  <div class="qtag">${prompt}<div class="hint en" id="hint"></div>${input}<div id="fb"></div></div>
  <div class="row" style="margin-top:14px"><button class="btn alt sm" id="quit">結束，回設定</button></div>`;
  $("pl").onclick=()=>say(x.w);
  $("hn").onclick=()=>{hintUsed=true;askHint=true;$("hint").textContent=x.w[0]+" "+"_ ".repeat(x.w.length-1)+`（${x.w.length} 個字母）`};
  $("quit").onclick=finish;
  if(qin==="type"){
    const a=$("ans");a.focus();a.onkeydown=e=>{if(e.key!=="Enter")return;if(e.isComposing||e.keyCode===229){setTimeout(()=>{if(!done)check(a.value)},120);return}e.preventDefault();done?next():check(a.value)};
    $("chk").onclick=()=>done?next():check(a.value);$("sk").onclick=()=>{if(!done)check("")};
  }else{setupPad();$("clr").onclick=clearPad;$("chk").onclick=()=>{if(!done)reveal()}}
  say(x.w); /* every question is read aloud (zh mode too); iPad Safari: speak inside the tap, no timer */
}
const norm=s=>s.normalize("NFKC").toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z' -]/g,"").replace(/\s+/g," ").trim();
function diff(got,want){return [...want].map((c,i)=>got[i]===c?esc(c):`<span class="x">${esc(c)}</span>`).join("")}
function mark(ok,x){mRec(x,ok);
  if(ok){const d=store.get("sp.dex",{});const before=Object.values(d).filter(n=>n>=3).length;d[x.w]=(d[x.w]||0)+1;store.set("sp.dex",d);
    chargeTick();if(d[x.w]===3){taskInc("collect");const now=before+1;setTimeout(()=>{toast(`收服 ${x.w}！`);if(now%10===0)addCoins(10,`圖鑑 ${now} 個`)},50)}}
  if(ok)right++;else{wrongs.push(x);const m=store.get("sp.miss",[]);if(!m.includes(x.w))store.set("sp.miss",[...m,x.w])}
  if(ok){const m=store.get("sp.miss",[]);/* answered right this time: keep in list until right twice in a row */const c=store.get("sp.ok",{});c[x.w]=(c[x.w]||0)+1;if(c[x.w]>=2&&m.includes(x.w)){store.set("sp.miss",m.filter(w=>w!==x.w));delete c[x.w]}store.set("sp.ok",c)}else{const c=store.get("sp.ok",{});delete c[x.w];store.set("sp.ok",c)}
}
function check(v){
  const x=Q[qi],got=norm(v),ok=got===x.w,weak=store.get("sp.miss",[]).includes(x.w);done=true;mark(ok,x);sfx(ok?"ok":"no");let rw={n:0,why:""};if(ok){rw=reward(x,hintUsed?1:2,{weak,listen:!timed&&opt.mode==="listen"});taskInc("quiz");if(!timed&&opt.mode==="listen")taskInc("listen");if(timed)taskInc("timed");if(rw.n>0){G.coins+=rw.n;gsave();hud()}}if($("earnN"))$("earnN").textContent=" "+earnNote();renderCards();
  $("ans").readOnly=true;$("chk").textContent=qi+1<Q.length?"下一題":"看成績";$("hn").hidden=true;$("sk").hidden=true;
  $("fb").innerHTML=ok?`<div class="fb ok"><div style="font-weight:700">答對了！${rw.n>0?"+"+rw.n+" 金幣":"（沒有金幣）"}</div>${rw.why?`<div class="note">${esc(rw.why)}</div>`:""}<div class="w en">${esc(x.w)}</div><div>${esc(x.pos)} ${esc(x.zh)}</div></div>`
    :`<div class="fb no"><div style="font-weight:700">${got?"差一點！你寫的是 <span class=en>"+esc(got)+"</span>，正確是：":"正確答案是："}</div><div class="w en">${diff(got,x.w)}</div><div>${esc(x.pos)} ${esc(x.zh)}　<span class="note">紅色是要注意的字母</span></div></div>`;
  say(x.w);$("chk").focus();
  if(timed){const q0=qi;setTimeout(()=>{if(timed&&qi===q0&&!$("run").hidden&&Date.now()<tEnd)next()},ok?450:1400)}
}
function reveal(){
  const x=Q[qi];done=true;
  $("fb").innerHTML=`<div class="fb"><div style="font-weight:700">跟你寫的比一比：</div><div class="w en">${esc(x.w)}</div><div>${esc(x.pos)} ${esc(x.zh)}</div><div class="row"><button class="btn" id="me1">我寫對了</button><button class="btn red" id="me0">寫錯了</button></div></div>`;
  $("chk").hidden=true;$("hn").hidden=true;$("clr").hidden=true;say(x.w);
  const pick=ok=>{mark(ok,x);next()};$("me1").onclick=()=>pick(true);$("me0").onclick=()=>pick(false);
}
function next(){qi++;qi<Q.length?ask():finish()}
function finish(){
  if(timed){timed=false;clearInterval(tIv);const best=store.get("sp.best60",0),nb=right>best;if(nb)store.set("sp.best60",right);showBest();fillRange();sfx(nb?"win":"ok");
    $("run").innerHTML=`<div class="res"><div class="note">60 秒挑戰</div><div class="big en">${right} 題</div><div style="font-size:20px;font-weight:700">${nb?"新紀錄！":"最佳紀錄 "+best+" 題"}</div><div class="row" style="justify-content:center"><button class="btn" id="again60">再挑戰一次</button><button class="btn alt" id="back60">回設定</button></div></div>`;
    $("again60").onclick=()=>$("go60").onclick();$("back60").onclick=()=>{$("run").hidden=true;$("setup").hidden=false};return}
  const n=Math.min(qi+(done&&qi<Q.length?1:0),Q.length);
  fillRange();
  $("run").innerHTML=`<div class="res"><div class="note">這次寫了 ${n} 題</div><div class="big en">${right} / ${n}</div><div style="font-size:20px;font-weight:700">${n&&right===n?"全對，太厲害了！":right/n>=0.8?"很棒，再加油一點點！":"多練幾次就會記住了！"}</div>
  ${wrongs.length?`<div>要再練的字（點了會唸）：</div><ul>${wrongs.map(x=>`<li><button class="en" data-w="${esc(x.w)}">${esc(x.w)} <span class="note">${esc(x.zh)}</span></button></li>`).join("")}</ul>`:""}
  <div class="row" style="justify-content:center">${wrongs.length?'<button class="btn red" id="again">只練錯的</button>':""}<button class="btn" id="re">再考一次</button><button class="btn alt" id="back">回設定</button></div></div>`;
  $("run").querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>say(b.dataset.w));
  if($("again")){const ws=[...wrongs];$("again").onclick=()=>start(ws)}
  $("re").onclick=()=>start();$("back").onclick=()=>{$("run").hidden=true;$("setup").hidden=false};
}

/* handwriting pad */
let ctx=null,drawing=false;
function setupPad(){
  const cv=$("cv"),pad=$("pad");const r=pad.getBoundingClientRect(),d=window.devicePixelRatio||1;
  cv.width=r.width*d;cv.height=r.height*d;ctx=cv.getContext("2d");ctx.scale(d,d);ctx.lineCap="round";ctx.lineJoin="round";ctx.lineWidth=5;
  ctx.strokeStyle=getComputedStyle(document.body).color;
  const pt=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  cv.onpointerdown=e=>{if(done)return;drawing=true;cv.setPointerCapture(e.pointerId);const[x,y]=pt(e);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke()};
  cv.onpointermove=e=>{if(!drawing)return;const[x,y]=pt(e);ctx.lineTo(x,y);ctx.stroke()};
  cv.onpointerup=cv.onpointercancel=()=>{drawing=false};
}
function clearPad(){const cv=$("cv");ctx&&ctx.clearRect(0,0,cv.width,cv.height)}

/* theme: default light, remembered per device */
function setTheme(m){document.documentElement.setAttribute("data-theme",m);document.dispatchEvent(new Event("sp-theme"));$("thL").setAttribute("aria-pressed",m==="light");$("thD").setAttribute("aria-pressed",m==="dark");store.set("sp.theme",m);if(ctx)ctx.strokeStyle=getComputedStyle(document.body).color}
$("thL").onclick=()=>setTheme("light");$("thD").onclick=()=>setTheme("dark");
setTheme(store.get("sp.theme","light")==="dark"?"dark":"light");

/* ==================== js/art.js ==================== */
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

/* ==================== js/pet.js ==================== */
/* 寵物遊戲狀態 G、音效、提示、金幣與獎勵、貼紙圖快取、2D 畫寵物 */
/* ---------- pet game (stored only in this browser) ---------- */
const PETS={slime:["史萊姆","#5cc48a"],cat:["小貓","#f0a54a"],dog:["小狗","#c98d5a"],bunny:["小兔","#f3d7e0"],penguin:["小企鵝","#3a4a5c"]};
const OLD5=["slime","cat","dog","bunny","penguin"];for(const[id,[nm]]of Object.entries(PET_INFO))if(!PETS[id])PETS[id]=[nm,"#bbb"];
const petStar=id=>PET_INFO[id]?PET_INFO[id][1]:1,stars=n=>"★".repeat(n);
const FOOD=[["蘋果",3,20,5],["布丁",6,40,12],["蛋糕",10,70,25]]; /* name, coins, fullness, growth */
const G=Object.assign({gem:0,pet:"",name:"",coins:0,full:80,exp:0,maze:1,at:Date.now(),isl:"",clr:[],won:false,own:[],wear:{},ch:0,chc:0,el:"",pets:[],frag:0,pity:{pet:0,pet4:0,acc:0,acc4:0},dexGem:[]},store.get("sp.pet",{}));
/* v3 fields: older saves simply lack them, so fill the gaps without touching anything that is already there */
G.pity=Object.assign({pet:0,pet4:0,acc:0,acc4:0},G.pity&&typeof G.pity==="object"?G.pity:{});
for(const k of["pets","dexGem","own"])if(!Array.isArray(G[k]))G[k]=[];if(!G.wear||typeof G.wear!=="object")G.wear={};if(typeof G.el!=="string")G.el="";if(!Number.isFinite(G.frag))G.frag=0;
legacyBk(G); /* old progress codes / old saves: fold top-level clr/won into bk.xmas150 */
const prog=b=>{if(!G.bk[b])G.bk[b]={clr:[],won:false};return G.bk[b]};
const clrN=b=>BI[b]?BI[b].keys.filter(k=>prog(b).clr.includes(slotOf(k))).length:0;
const anyWon=()=>!!G.won||Object.values(G.bk).some(x=>x&&x.won);
const gsave=()=>store.set("sp.pet",G);
function decay(){const h=(Date.now()-G.at)/3.6e6;G.full=Math.max(0,G.full-h*3);G.at=Date.now();SY.quiet=1;gsave();SY.quiet=0} /* about 3 per hour */
decay();
const plevel=()=>1+Math.floor(G.exp/60);
const gc=$("gc");let gx=gc.getContext("2d");let GW=0,GH=0;
function gsize(){const r=gc.getBoundingClientRect(),d=devicePixelRatio||1;GW=r.width;GH=r.height;gc.width=GW*d;gc.height=GH*d;gx.setTransform(d,0,0,d,0,0)}
new ResizeObserver(gsize).observe(gc);gsize();
let mode="home",M=null,toastT=0,toastMsg="",bump=0;
/* soft sound effects (Web Audio, no files); off switch in header */
let AC=null,SFX=store.get("sp.sfx",1);
function sfx(k,pt){if(!SFX)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();
  const notes={ok:[[784,0,.12],[1047,.09,.18]],win:[[659,0,.1],[784,.08,.1],[1047,.16,.22]],no:[[330,0,.16],[262,.1,.2]],coin:[[1319,0,.07],[1760,.05,.1]],ting:[[1976,0,.05],[2637,.03,.09]],tick:[[600+Math.random()*200,0,.03]],step:[[440,0,.05]]}[k]||[];
  const vol={ok:.07,win:.07,no:.05,coin:.04,ting:.03,tick:.025,step:.03}[k]||.04,t0=AC.currentTime+.01;
  for(const[f,d,len]of notes){const o=AC.createOscillator(),g=AC.createGain();o.type=k==="no"?"triangle":"sine";o.frequency.value=f*(pt||1);
    g.gain.setValueAtTime(0,t0+d);g.gain.linearRampToValueAtTime(vol,t0+d+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+d+len);o.connect(g).connect(AC.destination);o.start(t0+d);o.stop(t0+d+len+.02)}}catch{}}
function setSfx(v){SFX=v;store.set("sp.sfx",v);$("sfxOn").setAttribute("aria-pressed",!!v);$("sfxOff").setAttribute("aria-pressed",!v);if(v)sfx("coin")}
$("sfxOn").onclick=()=>setSfx(1);$("sfxOff").onclick=()=>setSfx(0);setSfx(SFX);
function showErr(where,e){try{const m=(e&&(e.message||e.reason&&e.reason.message||e.reason))||String(e);let b=document.getElementById("errbar");
  if(!b){b=document.createElement("div");b.id="errbar";b.style.cssText="position:fixed;left:8px;right:8px;bottom:8px;z-index:99;background:#7a1f2b;color:#fff;font:13px/1.4 sans-serif;padding:8px 12px;border-radius:10px";b.onclick=()=>b.remove();document.body.appendChild(b)}
  b.textContent="出錯了（"+where+"）："+String(m).slice(0,160)+"　請截圖給大人，點這裡關掉"}catch{}}
addEventListener("error",e=>{if(e.message==="Script error."||e.target!==window&&!e.error)return;showErr("程式",e.error||e.message)});addEventListener("unhandledrejection",e=>showErr("程式",e.reason));
function toast(m){toastMsg=m;toastT=Date.now()+1800}
function addGem(n,why){flyCur("gem",n);G.gem=(G.gem||0)+n;gsave();hud();if(!PEND.gem)sfx("win");setTimeout(()=>toast(`+${n} 寶石 ${why||""}`),900)}
function addCoins(n,why){if(n<=0){toast(why||"這題沒有金幣");return}flyCur("coins",n);if(!PEND.coins)sfx("coin");G.coins+=n;gsave();hud();toast(`+${n} 金幣 ${why||""}`)}
/* coins for answering a word right: fresh words and new groups pay more, repeating the same word or group pays less */
function today(){const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()}
function dailyGroups(){const s=today();let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}
  const ks=Object.keys(GROUPS),a=ks[h%ks.length];let b=ks[(Math.floor(h/ks.length)+1)%ks.length];if(b===a)b=ks[(ks.indexOf(a)+7)%ks.length];if(b===a)b=ks[(ks.indexOf(a)+1)%ks.length];return[a,b]}
function cardHtml(where){const[a,b]=dailyGroups(),e=earnLog();
  const one=g=>`<button class="dcard" data-g="${g}"><span class="dx">×2</span><b>${MIXED?esc(BI[bankOf(g)].short)+"・":""}${esc(GROUPS[g][0])}</b><span>${W.filter(x=>x.g===g).length} 個字${where==="quiz"?"・點這裡直接練":""}</span></button>`;
  return `<div class="dhead"><b>今日加成卡</b><span>這兩類今天答對金幣 ×2，明天換新的。${e.sum?"今天已賺 "+e.sum+" 金幣":""}</span></div><div class="dcards">${one(a)}${one(b)}</div>`}
function renderCards(){for(const id of["dailyQ","dailyG"])if($(id))$(id).innerHTML=cardHtml(id==="dailyQ"?"quiz":"game")}
function earnLog(){let e=store.get("sp.earn",null);if(!e||e.d!==today())e={d:today(),w:{},g:{},sum:0};return e}
function reward(x,base,opt={}){const e=earnLog(),c=e.w[x.w]||0,gc=e.g[x.g]||0;let mul=1;const tags=[];
  if(c===1){mul*=.5;tags.push("今天答過 ×0.5")}else if(c>=2){mul=0;tags.push("這個字今天拿過 2 次金幣了")}
  if(mul>0){if(opt.weak){mul*=1.5;tags.push("補弱點 ×1.5")}
    if(!(x.g in e.g)){mul*=1.5;tags.push("新類別 ×1.5")}
    else if(gc>=40){mul*=.25;tags.push("這類今天賺很多了 ×0.25")}else if(gc>=20){mul*=.5;tags.push("這類賺不少了 ×0.5")}
    if(opt.listen){mul*=1.5;tags.push("聽力 ×1.5")}
    if(dailyGroups().includes(x.g)){mul*=2;tags.push("今日加成 ×2")}}
  if(dailyGroups().includes(x.g))taskInc("bonus");
  mul=Math.min(mul,3);if(opt.el&&mul>0){mul*=1.5;tags.push("屬性剋制 ×1.5")} /* 相剋 ×1.5 在 3 倍上限之外再乘 */
  const n=Math.round(base*mul);e.w[x.w]=c+1;e.g[x.g]=gc+n;e.sum+=n;store.set("sp.earn",e);
  return{n,why:tags.join("、")}}
function earnNote(){const e=earnLog();const top=Object.entries(e.g).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>0).map(([g,n])=>`${(GALL[g]||GALL[OLD_BANK+":"+g])?.[0]||g} ${n}`).join("、");
  return `今天已賺 ${e.sum} 金幣${top?"（"+top+"）":""}`}

/* drawing */
function rr(x,y,w,h,r){gx.beginPath();gx.roundRect(x,y,w,h,r)}
/* stickers: SVG -> image (cached) */
const STK={};
function sticker(k,shut){const id=k+(shut?"_s":"");if(!STK[id]){const im=new Image();im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(PET_SVG(k,shut));STK[id]=im}return STK[id]}
setTimeout(()=>{for(const id of [...OLD5,curKey()]){sticker(id,false);sticker(id,true)}},0);
const blinkNow=t=>(t%3600)<140;
function drawPet(x,y,s,t,happy,kind,mods){
  const k=PETS[String(kind||"").split("@")[0]]?kind:curKey(),im=sticker(dressKey(k,mods===undefined?wearMods():mods),blinkNow(t)||!happy&&(t%2000)<900);s*=1.15;
  if(!im.complete||!im.naturalWidth)return;
  const sq=1+Math.sin(t/260)*.04,size=62*s,bottom=y+22*s;
  gx.fillStyle="#0002";gx.beginPath();gx.ellipse(x,bottom-2*s,size*.34,size*.07,0,0,7);gx.fill();
  gx.save();gx.translate(x,bottom);gx.scale(1/sq,sq);gx.drawImage(im,-size/2,-size*.95,size,size);gx.restore();
}
/* ==================== js/fx.js ==================== */
/* 金幣／寶石／碎片圖示（程式畫的 SVG）、賺到時飛進上方欄的動畫、數字跳動 */
const ICON={
  coins:`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#f6b90d" stroke="#a86f00" stroke-width="1.8"/><circle cx="12" cy="12" r="6.6" fill="#ffd23f" stroke="#d99a00" stroke-width="1.4"/><path d="M12 8.2v7.6M9.8 10.2h4.4" stroke="#c98a00" stroke-width="1.8" stroke-linecap="round"/><path d="M6.6 8.4a6.4 6.4 0 0 1 3.6-3" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  gem:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10l4.5 5.5L12 21 2.5 9z" fill="#35c3f3" stroke="#11679a" stroke-width="1.6" stroke-linejoin="round"/><path d="M2.5 9h19L12 21z" fill="#1d9fdc"/><path d="M7 3.5 9.2 9 12 21 14.8 9 17 3.5" fill="none" stroke="#11679a" stroke-width="1" stroke-linejoin="round" opacity=".6"/><path d="M9.2 9 12 3.5 14.8 9z" fill="#9be9ff"/><path d="M5.2 8 7.4 5" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".9"/></svg>`,
  frag:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.7 6.1 6.6.6-5 4.4 1.5 6.5L12 16.4l-5.8 3.4 1.5-6.5-5-4.4 6.6-.6z" fill="#c48cf7" stroke="#6d32a8" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 5.5 10.6 10l2.6 1.6-2 4.8" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><circle cx="19.5" cy="3.8" r="1.3" fill="#ffe86b"/></svg>`};
const ico=k=>`<i class="ico">${ICON[k]}</i>`;
document.querySelectorAll("[data-ico]").forEach(e=>{e.innerHTML=ICON[e.dataset.ico];e.classList.add("ico")});
const CUR_ID={coins:"gCoins",gem:"gGem",frag:"gFrag"};
const SHOWN={coins:G.coins||0,gem:G.gem||0,frag:G.frag||0},PEND={coins:0,gem:0,frag:0},ROLL={};
const lowMotion=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
/* number rolls from what is shown to v */
function rollTo(k,v){const el=$(CUR_ID[k]);if(!el)return;cancelAnimationFrame(ROLL[k]);const a=SHOWN[k],t0=performance.now(),dur=Math.min(500,120+Math.abs(v-a)*25);SHOWN[k]=v;
  if(a===v||lowMotion()){el.textContent=v;return}
  const step=t=>{const p=Math.min(1,(t-t0)/dur),e=1-(1-p)*(1-p);el.textContent=Math.round(a+(v-a)*e);if(p<1)ROLL[k]=requestAnimationFrame(step)};ROLL[k]=requestAnimationFrame(step)}
/* hud() calls this; while icons are still flying, they update the number when they land */
function curShow(k){const v=G[k]||0;if(PEND[k])return;cancelAnimationFrame(ROLL[k]);SHOWN[k]=v;const el=$(CUR_ID[k]);if(el)el.textContent=v}
/* n icons burst from the game screen and fly into the bar; each one that lands plays a ting and bumps the number */
function flyCur(k,n,from){const el=$(CUR_ID[k]);if(!el||!el.offsetParent||n<=0||lowMotion()||!$("gov").hidden)return; /* 對話框開著（扭蛋、島嶼地圖）時不飛，數字直接更新 */
  const src=(from&&from.offsetParent?from:$("scr")).getBoundingClientRect(),dst=(el.previousElementSibling||el).getBoundingClientRect();
  const sx=src.left+src.width/2,sy=src.top+src.height*.45,tx=dst.left+dst.width/2,ty=dst.top+dst.height/2;
  const m=Math.max(1,Math.min(k==="coins"?12:6,n)),start=SHOWN[k],end=start+n;PEND[k]++;let landed=0;
  for(let i=0;i<m;i++){const d=document.createElement("div");d.className="flyc";d.innerHTML=ICON[k];document.body.appendChild(d);
    const ang=Math.random()*Math.PI*2,r=30+Math.random()*50,bx=sx+Math.cos(ang)*r,by=sy+Math.sin(ang)*r*.7,cx=(bx+tx)/2+(Math.random()-.5)*80,cy=Math.min(by,ty)-60-Math.random()*60;
    const fr=[];for(let j=0;j<=16;j++){const p=j/16;let x,y,s;if(p<=.25){const q=p/.25,e=1-(1-q)*(1-q);x=sx+(bx-sx)*e;y=sy+(by-sy)*e;s=.4+.8*e}
      else{const q=(p-.25)/.75,e=q*q,u=1-e;x=u*u*bx+2*u*e*cx+e*e*tx;y=u*u*by+2*u*e*cy+e*e*ty;s=1.2-.5*e}
      fr.push({transform:`translate(${x-14}px,${y-14}px) scale(${s}) rotate(${p*(k==="coins"?540:200)}deg)`,offset:p})}
    const an=d.animate(fr,{duration:700+Math.random()*150,delay:i*70,easing:"linear",fill:"both"});
    an.onfinish=()=>{d.remove();landed++;sfx("ting",1+landed*.06+(k==="coins"?0:.35));rollTo(k,landed>=m?end:Math.round(start+n*landed/m));
      el.parentElement.classList.remove("pop");void el.parentElement.offsetWidth;el.parentElement.classList.add("pop");
      if(landed>=m){PEND[k]--;sfx(k==="coins"?"coin":"win");if(!PEND[k])rollTo(k,G[k]||0)}}}}
/* ==================== js/3d-base.js ==================== */
/* 3D 迷宮基礎：three.js 初始化、貼紙材質、小幾何工具 */
/* 3D maze diorama: walls are blocks, characters are paper stickers standing in it */
let D=null;
function texOf(k,shut){const c=document.createElement("canvas");c.width=c.height=256;const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const im=sticker(k,shut);
  const paint=()=>{const x=c.getContext("2d");x.clearRect(0,0,256,256);x.drawImage(im,0,0,256,256);tx.needsUpdate=true};
  im.complete&&im.naturalWidth?paint():im.addEventListener("load",paint,{once:true});return tx}
function init3d(){
  if(D!==null)return D;if(!window.THREE){D=false;return D}
  try{const T=THREE,small=Math.min(innerWidth,innerHeight)<700,R=new T.WebGLRenderer({antialias:!small,powerPreference:"low-power"});R.setPixelRatio(small?Math.min(1.5,devicePixelRatio||1):Math.min(2,devicePixelRatio||1));
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.outputEncoding=T.sRGBEncoding;
    R.domElement.className="g3";$("scr").insertBefore(R.domElement,gc);
    const S=new T.Scene();S.background=new T.Color(0xbfe4ef).convertSRGBToLinear();S.fog=new T.Fog(S.background,18,40);
    const C=new T.PerspectiveCamera(42,1,.1,80);
    const hemi=new T.HemisphereLight(new T.Color(0xdff2ff).convertSRGBToLinear(),new T.Color(0x9bbf86).convertSRGBToLinear(),.85);S.add(hemi);const sun=new T.DirectionalLight(0xfff1dc,1.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=4;sun.shadow.bias=-.0005;
    Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:40});S.add(sun);S.add(sun.target);
    D={T,R,S,C,sun,hemi,tex:{},grp:null};
  }catch{D=false}
  return D}
function tex(k,shut){const id=k+(shut?"_s":"");return D.tex[id]||(D.tex[id]=texOf(k,shut))}
function spr(k,h){const m=new D.T.Sprite(new D.T.SpriteMaterial({map:tex(k,false),transparent:true,alphaTest:.1,depthTest:false}));m.renderOrder=10;m.scale.set(h,h,1);m.center.set(.5,.04);return m}
function blob(r){const m=new D.T.Mesh(new D.T.CircleGeometry(r,20),new D.T.MeshBasicMaterial({color:0x1d3a2a,transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.01;return m}
function rbox(w,h,d,r,seg=4){const T=D.T,g=new T.BoxGeometry(w,h,d,seg,seg,seg),p=g.attributes.position,v=new T.Vector3(),hw=w/2-r,hh=h/2-r,hd=d/2-r;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const ix=Math.max(-hw,Math.min(hw,v.x)),iy=Math.max(-hh,Math.min(hh,v.y)),iz=Math.max(-hd,Math.min(hd,v.z));
    const dx=v.x-ix,dy=v.y-iy,dz=v.z-iz,l=Math.hypot(dx,dy,dz)||1;p.setXYZ(i,ix+dx/l*r,iy+dy/l*r,iz+dz/l*r)}
  g.computeVertexNormals();return g}
/* ==================== js/scenes.js ==================== */
/* 8 種場景（SCENE_OF、SCN_BUILD）、高塔地形、陷阱、藤蔓 */
/* ===== 第 4 階段：8 種場景（叢林、峽谷、高塔、雪原、城堡、蘑菇森林、火山、海灘）＋倒退陷阱 ===== */
/* which scene each island uses (Z = the final island: tower with castle touches) */
const SCENE_OF={A:"castle",B:"jungle",C:"mushroom",D:"jungle",E:"castle",F:"beach",G:"tower",H:"beach",I:"snow",J:"tower",K:"canyon",L:"volcano",M:"canyon",N:"snow",O:"mushroom",Z:"tower"};let SCN_FORCE="";
const sceneOf=isl=>SCN_FORCE||SCENE_OF[isl]||"";
const TRAP_TXT={jungle:["流沙","踩到流沙了！答對就能爬出來"],canyon:["落石","頭上有落石！答對就能躲開"],tower:["翻轉地板","地板要翻過去了！答對就能站穩"],
  snow:["滑坡","雪坡好滑！答對就能站穩"],castle:["翻板","踩到翻板了！答對就能跳開"],mushroom:["黏黏孢子","被黏黏孢子黏住了！答對就能拔腳"],
  volcano:["噴氣口","噴氣口要噴氣了！答對就能閃開"],beach:["漩渦","踩進退潮漩渦了！答對就能游出來"]};
const TIER_H=.65,TWALL=.55;
const floorH=(x,y)=>M&&M.hgt?(M.hgt[y]?.[x]||0)*TIER_H:0;
const isDark=()=>document.documentElement.getAttribute("data-theme")==="dark";
/* scene light / sky; "" = the old look (unchanged) */
const SCN_ENV={"":{hs:0xdff2ff,hg:0x9bbf86,hi:.85,sc:0xfff1dc,si:1.1,fn:18,ff:40},
  jungle:{bg:0xcde6cf,hs:0xeaffea,hg:0x5f8f45,hi:.82,sc:0xffeec8,si:1.08,fn:17,ff:40},
  canyon:{bg:0xf8dcb6,hs:0xfff3e0,hg:0xd59a68,hi:.85,sc:0xffe8c8,si:1.15,fn:18,ff:42},
  tower:{bg:0xaad9f6,hs:0xeef8ff,hg:0xb9c3e6,hi:.9,sc:0xfff6e8,si:1.05,fn:20,ff:46},
  snow:{bg:0xd8e9f7,hs:0xf2f8ff,hg:0xaec4dc,hi:.9,sc:0xfff8f0,si:1.0,fn:18,ff:42},
  castle:{bg:0xc9def0,hs:0xf0f4ff,hg:0x9aa88a,hi:.85,sc:0xfff0d8,si:1.1,fn:18,ff:42},
  mushroom:{bg:0xe4d6f2,hs:0xf6eeff,hg:0x8fb48a,hi:.85,sc:0xfff0e6,si:1.0,fn:17,ff:40},
  volcano:{bg:0xf1c2a8,hs:0xffe6d8,hg:0x8a4a3a,hi:.8,sc:0xffd8b8,si:1.1,fn:18,ff:42},
  beach:{bg:0xbfe8f4,hs:0xf2fbff,hg:0xe6cf9a,hi:.9,sc:0xfff4e0,si:1.12,fn:19,ff:44}};
function distFrom(g,sx,sy){const W=g.length,d=g.map(r=>r.map(()=>Infinity)),q=[[sx,sy]];d[sy][sx]=0;
  while(q.length){const[x,y]=q.shift();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+a,ny=y+b;if(g[ny]?.[nx]===0&&d[ny][nx]===Infinity){d[ny][nx]=d[y][x]+1;q.push([nx,ny])}}}return d}
/* tower: one maze whose floor is 3 terraces rising toward the back (north), joined by stair cells.
   tier 0 = front band (start, bottom-left), tier 1 = middle band + the back corners, tier 2 = back-centre top (4 x 5 rooms) with the exit */
function towerGrid(){
  const W2=19,g=Array.from({length:W2},()=>Array(W2).fill(1)),tr=(x,y)=>y<=8&&x>=4&&x<=14?2:y<=12?1:0;
  for(const s of[[1,17],[1,11],[9,1]]){const t0=tr(...s),st=[s];g[s[1]][s[0]]=0;
    while(st.length){const[x,y]=st[st.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>0&&b>0&&a<W2-1&&b<W2-1&&g[b][a]&&tr(a,b)===t0);
      if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(Math.random()*nb.length)];g[(y+b)/2][(x+a)/2]=0;g[b][a]=0;st.push([a,b])}}
  const lw=[];for(let y=1;y<W2-1;y++)for(let x=1;x<W2-1;x++)if(g[y][x]&&(x+y)%2===1){const[a,b,c,d]=x%2===0?[x-1,y,x+1,y]:[x,y-1,x,y+1];if(!g[b][a]&&!g[d][c]&&tr(a,b)===tr(c,d))lw.push([x,y])}
  for(let i=0;i<Math.round(lw.length*.12);i++){const[x,y]=lw.splice(Math.floor(Math.random()*lw.length),1)[0];g[y][x]=0}
  const hgt=g.map((r,y)=>r.map((_,x)=>tr(x,y))),stairs=[];
  const add=(x,y,dx,dy)=>{g[y][x]=0;const lo=Math.min(tr(x-dx,y-dy),tr(x+dx,y+dy));hgt[y][x]=lo+.5;stairs.push([x,y,dx,dy,lo])};
  const pk=a=>a[Math.floor(Math.random()*a.length)],odd=(a,b)=>{const r=[];for(let i=a;i<=b;i+=2)r.push(i);return r};
  add(pk(odd(5,17)),12,0,-1);
  add(...pk([...odd(5,13).map(x=>[x,8,0,-1]),...odd(1,7).flatMap(y=>[[4,y,1,0],[14,y,-1,0]])]));
  return{W2,g,hgt,stairs,sx:1,sy:17,ex:9,ey:1};
}
/* traps (every scene), vines (jungle), rope bridges (canyon), ice patches (snow). Distances are walking distances (BFS).
   Vines and bridges go on north-south corridor cells: nothing stands between them and the camera */
function sceneExtras(scn,g,things,ex,ey,sx,sy,hgt){
  const W2=g.length,trap={},bridge=[],ice=[],de=distFrom(g,ex,ey),ds=distFrom(g,sx,sy);
  const cand=[];for(let y=1;y<W2-1;y++)for(let x=1;x<W2-1;x++)if(!g[y][x]&&!things[x+","+y]&&de[y][x]>3&&ds[y][x]>2&&!(hgt&&hgt[y][x]%1)&&de[y][x]<Infinity)cand.push([x,y]);
  shuffle(cand);const taken=[];
  const take=f=>{const i=cand.findIndex(([x,y])=>f(x,y)&&!taken.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<3)&&!things[x+","+y]);if(i<0)return null;const c=cand.splice(i,1)[0];taken.push(c);return c};
  const ns=(x,y)=>x%2===1&&y%2===0;
  if(scn==="jungle")for(let i=0,n=1+(Math.random()<.5);i<n;i++){const c=take(ns);if(c)things[c[0]+","+c[1]]="v"}
  if(scn==="canyon")for(let i=0;i<2;i++){const c=take(ns);if(c)bridge.push([c[0],c[1],"z"])}
  const nt=2+Math.floor(Math.random()*3),hid=Math.floor(nt/2);
  for(let i=0;i<nt;i++){const c=take(()=>true);if(!c)break;const k=c[0]+","+c[1];things[k]="x";trap[k]={hid:i<hid,seen:i>=hid}}
  if(scn==="snow")for(let i=0;i<4;i++){const c=take(()=>true);if(c)ice.push(c)}
  return{trap,bridge,ice}}

/* ---- 3D helpers for the scenes ---- */
function cvTex(key,w,h,draw,rep){D.stex=D.stex||{};if(D.stex[key])return D.stex[key];const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);
  const t=new D.T.CanvasTexture(c);t.encoding=D.T.sRGBEncoding;if(rep){t.wrapS=t.wrapT=D.T.RepeatWrapping;t.repeat.set(rep,rep)}return D.stex[key]=t}
/* merge simple parts into one vertex-coloured geometry: parts = [geometry, hex colour, Matrix4] */
function mergeG(parts){const T=D.T,cc=new T.Color();let n=0;
  const gs=parts.map(([g0,c,m])=>{const q=g0.index?g0.toNonIndexed():g0.clone();g0.dispose();if(m)q.applyMatrix4(m);n+=q.attributes.position.count;return[q,c]});
  const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const[q,c]of gs){const p=q.attributes.position.array,nm=q.attributes.normal.array;pos.set(p,o*3);nor.set(nm,o*3);cc.set(c).convertSRGBToLinear();
    for(let i=0;i<q.attributes.position.count;i++){col[(o+i)*3]=cc.r;col[(o+i)*3+1]=cc.g;col[(o+i)*3+2]=cc.b}o+=q.attributes.position.count;q.dispose()}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(pos,3));g.setAttribute("normal",new T.BufferAttribute(nor,3));g.setAttribute("color",new T.BufferAttribute(col,3));return g}
function M4(x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0){const T=D.T;return new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,"YXZ")),new T.Vector3(sx,sy,sz))}
const glowTex=()=>cvTex("glow",64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(255,255,255,.55)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64)});
const puffTex=()=>cvTex("puff",64,64,(x)=>{const g=x.createRadialGradient(32,32,4,32,32,30);g.addColorStop(0,"rgba(255,255,255,.95)");g.addColorStop(.6,"rgba(255,255,255,.7)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64)});
const bangTex=()=>cvTex("bang",64,64,(x)=>{x.fillStyle="#ffd94a";x.strokeStyle="#3a2c33";x.lineWidth=5;x.beginPath();x.arc(32,32,26,0,7);x.fill();x.stroke();x.fillStyle="#3a2c33";x.font="900 40px sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("!",32,34)});
const swirlTex=(key,c0,c1,c2,line)=>cvTex(key,128,128,(x)=>{const gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,c0);gr.addColorStop(.5,c1);gr.addColorStop(.85,c2);gr.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=gr;x.beginPath();x.arc(64,64,64,0,7);x.fill();
  x.strokeStyle=line;x.lineWidth=5;x.lineCap="round";for(let k=0;k<3;k++){x.beginPath();for(let a=0;a<8.5;a+=.12){const r=3+a*6.4;x.lineTo(64+Math.cos(a+k*2.094)*r,64+Math.sin(a+k*2.094)*r)}x.stroke()}});
/* a leaf: flat oval whose long side is local +z, tilted up by `tilt` and turned to `yaw` */
const leafM=(cx,cy,cz,yaw,tilt,len,wid,lift=0)=>M4(cx+Math.sin(yaw)*len*.9,cy+lift,cz+Math.cos(yaw)*len*.9,wid,.025,len,tilt,yaw,0);
/* light + sky for the current scene; dark theme turns scene islands into evening */
function sceneLight(){if(!D||!D.grp||!M)return;const T=D.T,scn=M.scn||"",env=SCN_ENV[scn]||SCN_ENV[""],dk=isDark()&&!!scn,lin=c=>new T.Color(c).convertSRGBToLinear();
  const bg=new T.Color(scn?env.bg:M.isl==="Z"?0xf6dca0:M.isl==="O"?0xd6ccf5:0xbfe4ef).convertSRGBToLinear();if(dk)bg.lerp(new T.Color(0x0e1a38).convertSRGBToLinear(),.75);
  D.S.background=bg;D.S.fog.color=bg;D.fog0=[env.fn,env.ff];D.hemi.color=lin(env.hs);D.hemi.groundColor=lin(env.hg);D.hemi.intensity=env.hi*(dk?.55:1);
  D.sun.color.setHex(dk?0xb8c8ff:env.sc);D.sun.intensity=env.si*(dk?.45:1);D.dk=dk;for(const f of D.onTheme||[])f(dk);D.dirty=true}
document.addEventListener("sp-theme",()=>{try{if(mode==="maze")sceneLight()}catch{}});

function buildScene(scn,C){
  const{T,g,std,lin,rnd,o,W}=C,mt=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler(),sc=new T.Vector3(),pv=new T.Vector3(),col=new T.Color();
  const vmat=(o2={})=>std(0xffffff,Object.assign({vertexColors:true,flatShading:true},o2));
  const jit=(a=.88,b=1.08)=>{const k=rnd(a,b);return[k*rnd(.96,1.04),k,k*rnd(.96,1.04)]};
  /* one InstancedMesh: list = [x,y,z,yaw,s,sy,tint] */
  const inst=(geo,list,mat,shadow=true)=>{if(!list.length){geo.dispose();return null}const im=new T.InstancedMesh(geo,mat||vmat(),list.length);
    list.forEach((it,i)=>{const[x,y,z,ry=0,s=1,sy=s,tint=1]=it;q.setFromEuler(eu.set(0,ry,0));mt.compose(pv.set(x,y,z),q,sc.set(s,sy,s));im.setMatrixAt(i,mt);
      if(Array.isArray(tint))col.setRGB(tint[0],tint[1],tint[2]);else col.setRGB(tint,tint,tint);im.setColorAt(i,col)});
    im.castShadow=shadow;im.receiveShadow=true;g.add(im);return im};
  const walls=[],open=[];for(let y=0;y<W;y++)for(let x=0;x<W;x++)(M.g[y][x]?walls:open).push([x,y]);
  const edge=(x,y)=>x===0||y===0||x===W-1||y===W-1,pillar=(x,y)=>x%2===0&&y%2===0;
  /* ring of decoration around the maze, skipping spots near landmarks */
  const ring=(n,skip=[])=>{const out=[];for(let k=0;k<n;k++){const r0=Math.sin(k*12.9898)*43758.5453,rr=r0-Math.floor(r0),a=k/n*Math.PI*2+(rr-.5)*.2,r=W*.5+1.1+rr*W*.2,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(skip.some(([sx,sz,d])=>Math.hypot(x-sx,z-sz)<d))continue;out.push([x,z,rr,a])}return out};
  const islandBase=(top,sand,water)=>{const wt=new T.Mesh(new T.CircleGeometry(W*1.6,48),std(water,{roughness:.35}));wt.rotation.x=-Math.PI/2;wt.position.y=-.55;wt.receiveShadow=true;g.add(wt);
    const isl=new T.Mesh(new T.CylinderGeometry(W*.82,W*.9,.9,40,1),std(top));isl.position.y=-.47;isl.receiveShadow=true;g.add(isl);
    const sd=new T.Mesh(new T.CylinderGeometry(W*.9,W*.96,.5,40,1),std(sand));sd.position.y=-.72;g.add(sd);return wt};
  const floor=(c,map)=>{const fl=new T.Mesh(rbox(W-.2,.12,W-.2,.05,2),std(c,map?{map}:{}));fl.position.y=-.04;fl.receiveShadow=true;g.add(fl);return fl};
  /* path: one soft disc per open cell, overlapping into a winding trail */
  const pathDiscs=(c,seg=9)=>inst(mergeG([[new T.CylinderGeometry(.52,.55,.04,seg),c]]),open.map(([x,y])=>[o+x+rnd(-.05,.05),rnd(.03,.036),o+y+rnd(-.05,.05),rnd(0,6.3),rnd(.98,1.1),1,jit(.92,1.05)]),null,false);
  /* split walls between prototype shapes; f(x,y) returns the index */
  const spread=(n,f)=>{const L=Array.from({length:n},()=>[]);for(const[x,y]of walls)L[f(x,y)].push([x,y]);return L};
  const wl=(cells,ys=[.92,1.12],rotQ=false,tj=[.88,1.08])=>cells.map(([x,y])=>[o+x,0,o+y,rotQ?Math.floor(Math.random()*4)*Math.PI/2:rnd(0,6.3),rnd(.95,1.08),rnd(ys[0],ys[1]),jit(tj[0],tj[1])]);
  /* floating particles (Points). init(i) -> [x,y,z,phase,speed]; move(p,b,t) writes position into p */
  const particles=(N,size,colr,init,move,blend="normal")=>{const pp=new Float32Array(N*3),base=[];for(let i=0;i<N;i++)base.push(init(i));
    const pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pp,3));
    const pm=new T.PointsMaterial({size,map:glowTex(),color:lin(colr),transparent:true,depthWrite:false,blending:blend==="add"?T.AdditiveBlending:T.NormalBlending});
    const pts=new T.Points(pg,pm);pts.frustumCulled=false;g.add(pts);
    const upd=t=>{if(!pts.visible)return;for(let i=0;i<N;i++)move(pp,i*3,base[i],t);pg.attributes.position.needsUpdate=true};upd(0);D.anim.push(upd);return pts};
  /* puffs of smoke / steam rising from a point */
  const puffs=(x,y,z,n,colr,size,rise,period)=>{const ss=[];for(let i=0;i<n;i++){const s=new T.Sprite(new T.SpriteMaterial({map:puffTex(),color:lin(colr),transparent:true,depthWrite:false}));s.scale.set(size,size,1);g.add(s);ss.push(s)}
    D.anim.push(t=>{ss.forEach((s,i)=>{const p=((t/period)+i/n)%1;s.position.set(x+Math.sin(p*5+i)*.25*p,y+p*rise,z+Math.cos(p*4+i)*.15*p);const k=size*(.6+p*1.1);s.scale.set(k,k,1);s.material.opacity=.85*(1-p)*Math.min(1,p*5)})});return ss};
  /* a wall torch: post + flame that flickers */
  const torches=[];const torch=(x,y,z,h=.5)=>{const p=new T.Mesh(new T.CylinderGeometry(.04,.05,h,6),std(0x6b4a30));p.position.set(x,y+h/2,z);g.add(p);
    const f=new T.Mesh(new T.ConeGeometry(.09,.24,6),std(0xffb030,{emissive:0xff7a00,emissiveIntensity:1.1}));f.position.set(x,y+h+.12,z);g.add(f);
    const gl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin(0xffa040),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));gl.scale.set(.7,.7,1);gl.position.copy(f.position);g.add(gl);torches.push([f,gl,Math.random()*6])};
  D.anim.push(t=>{for(const[f,gl,ph]of torches){const k=1+Math.sin(t/90+ph)*.12+Math.sin(t/37+ph*2)*.06;f.scale.set(1,k,1);gl.material.opacity=(D.dk?1:.6)*(.8+Math.sin(t/70+ph)*.2)}});
  /* a waving flag (plane with its left edge on a pole) */
  const flags=[];const flag=(x,y,z,w,h,c,ry=0)=>{const fg=new T.PlaneGeometry(w,h,8,1);fg.translate(w/2,0,0);const f=new T.Mesh(fg,std(c,{side:T.DoubleSide}));f.position.set(x,y,z);f.rotation.y=ry;g.add(f);flags.push([f,Float32Array.from(fg.attributes.position.array),w])};
  D.anim.push(t=>{for(const[f,p0,w]of flags){const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p0[i*3];p.array[i*3+2]=Math.sin(x*5-t/220)*.1*(x/w);p.array[i*3+1]=p0[i*3+1]-x*x*.06}p.needsUpdate=true}});
  const H={T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,pillar,ring,islandBase,floor,pathDiscs,spread,wl,particles,puffs,torch,flag};
  (SCN_BUILD[scn]||SCN_BUILD.tower)(H);
}

const SCN_BUILD={
 jungle(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,ring,islandBase,floor,pathDiscs,spread,wl,particles}=H;
  islandBase(0x5da447,0xe8d6a0,0x63bdb5);floor(0x78bf55);
  pathDiscs(0xe8c48c);
  /* grass tufts at the path edges */
  const tuft=mergeG([0,1,2,3].map(i=>[new T.ConeGeometry(.035,.24,4),i%2?0x5aa83f:0x7cc456,M4(Math.cos(i*1.7)*.06,.12,Math.sin(i*1.7)*.06,1,1,1,Math.cos(i*2.3)*.35,0,Math.sin(i*2.3)*.35)]));
  const tl=[];for(const[x,y]of open)if(Math.random()<.35){const n=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>M.g[y+b]?.[x+a]!==0);if(n.length){const[a,b]=n[Math.floor(Math.random()*n.length)];tl.push([o+x+a*.38+rnd(-.15,.15),.03,o+y+b*.38+rnd(-.15,.15),rnd(0,6),rnd(.8,1.2)])}}
  inst(tuft,tl,null,false);
  /* walls (kept low so the trail stays readable on a phone): leafy bushes, mossy rocks with roots, fern clumps */
  const bush=mergeG([[new T.IcosahedronGeometry(.42,1),0x2f7d3e,M4(-.15,.3,.1,1,.78,1)],[new T.IcosahedronGeometry(.38,1),0x3a9146,M4(.18,.32,-.12,1,.8,1)],
    [new T.IcosahedronGeometry(.32,1),0x4fa64c,M4(.02,.52,.02,1,.72,1)],
    ...[0,1.6,3.3,4.8].map((a,i)=>[new T.SphereGeometry(1,7,4),i%2?0x6cbf55:0x58ad4a,leafM(0,.55,0,a,-.4,.34,.15)])]);
  const rock=mergeG([[new T.DodecahedronGeometry(.42,0),0x8f9a86,M4(0,.27,0,1.12,.72,1.04,0,.3,0)],[new T.IcosahedronGeometry(.32,0),0x4d9a45,M4(.04,.5,-.02,1.1,.4,1)],
    [new T.TorusGeometry(.3,.065,5,10,Math.PI),0x7a5236,M4(-.08,.02,.3,1,1,1,0,.4,0)],[new T.TorusGeometry(.24,.055,5,8,Math.PI),0x6b4630,M4(.26,.02,-.22,1,1,1,0,2.1,0)]]);
  const fern=mergeG([[new T.IcosahedronGeometry(.28,0),0x2f6f38,M4(0,.2,0,1.2,.75,1.2)],...[0,1,2,3,4,5,6].map(i=>[new T.SphereGeometry(1,7,4),i%2?0x3f9a48:0x56b04d,leafM(0,.28,0,i*.9,-.5-(i%3)*.12,.42,.17)])]);
  const L=spread(3,(x,y)=>{const r=Math.random();return edge(x,y)?0:r<.5?0:r<.75?1:2});
  inst(bush,wl(L[0],[.8,.95]));inst(rock,wl(L[1],[.85,1]));inst(fern,wl(L[2],[.85,1]));
  /* landmark: the giant tree at the back-left corner (behind the maze, so it never covers a cell) */
  const tx=o-1.5,tz=o-1.5,tp=[[new T.CylinderGeometry(.42,.7,3.3,8),0x8a5a3a,M4(0,1.6,0)],[new T.CylinderGeometry(.5,.55,.5,8),0x7a4c30,M4(0,.25,0,1.15,1,1.15)]];
  for(let i=0;i<6;i++){const a=i*1.05+.3;tp.push([new T.CylinderGeometry(.06,.24,1.5,5),i%2?0x7a4c30:0x8a5a3a,M4(Math.sin(a)*.75,.32,Math.cos(a)*.75,1,1,1,1.95,a,0)])}
  [[0,3.6,0,1.35],[1,3.3,.4,1.05],[-.9,3.35,.5,1.0],[.4,3.4,-.9,1.05],[-.6,4.15,-.3,.95],[.5,4.2,.4,.9],[-.2,3.1,1.0,.85]].forEach(([x,y,z,r],i)=>tp.push([new T.IcosahedronGeometry(r,1),[0x2e7a3c,0x3b9048,0x4aa24c][i%3],M4(x,y,z,1,.78,1)]));
  for(let i=0;i<9;i++){const a=i*.7,r=1.45+(i%3)*.2,l=.7+(i%4)*.25;tp.push([new T.CylinderGeometry(.025,.025,l,4),0x3f8f3a,M4(Math.sin(a)*r,2.85-l/2,Math.cos(a)*r)]);tp.push([new T.SphereGeometry(.07,5,4),0x6cbf55,M4(Math.sin(a)*r,2.85-l,Math.cos(a)*r)])}
  for(let i=0;i<7;i++){const a=i*.9+.2;tp.push([new T.SphereGeometry(.12,6,5),i%2?0xff8fa3:0xffb84a,M4(Math.sin(a)*1.25,3.5+(i%3)*.3,Math.cos(a)*1.25)])}
  const tree=new T.Mesh(mergeG(tp),vmat());tree.position.set(tx,0,tz);tree.scale.setScalar(1.05);tree.castShadow=true;tree.receiveShadow=true;g.add(tree);
  /* decoration around: palms, giant leaves */
  const palm=mergeG([...[0,1,2,3].map(i=>[new T.CylinderGeometry(.09-i*.008,.11-i*.008,.5,6),i%2?0x9a7048:0x8a6340,M4(i*.05,.25+i*.48,0,1,1,1,0,0,-.1)]),
    ...[0,1,2,3,4,5].map(i=>[new T.SphereGeometry(1,7,4),i%2?0x3f9a48:0x56b04d,leafM(.2,1.95,0,i*1.05,.35,.55,.16)]),[new T.SphereGeometry(.09,6,5),0x7a5236,M4(.12,1.85,.08)],[new T.SphereGeometry(.09,6,5),0x7a5236,M4(.28,1.85,-.06)]]);
  const big=mergeG([...[0,1,2,3,4].map(i=>[new T.SphereGeometry(1,7,4),i%2?0x3f9a48:0x2f8a40,leafM(0,.1,0,i*1.25,-.75,.6,.26)]),[new T.SphereGeometry(.1,6,5),0xff6f91,M4(0,.45,0)]]);
  const pl=[],bl=[];for(const[x,z,rr,a]of ring(Math.round(W*1.5),[[tx,tz,2.6]]))(rr<.45?pl:bl).push([x,0,z,a*3,.8+rr*.6,.8+rr*.6,jit()]);
  inst(palm,pl);inst(big,bl);
  /* daytime: butterflies; evening (dark theme): fireflies */
  const wing=new T.CircleGeometry(.13,8);wing.translate(.12,0,0);const bfs=[],cols=[0xff8fb8,0xffd24a,0x7cc4ff,0xb48cff,0xff9a5c,0x8fe3b8];
  for(let i=0;i<7;i++){const b=new T.Group(),m=std(cols[i%6],{side:T.DoubleSide,emissive:cols[i%6],emissiveIntensity:.25}),l=new T.Mesh(wing,m),r=new T.Mesh(wing,m);r.rotation.y=Math.PI;b.add(l,r);g.add(b);bfs.push([b,l,r,rnd(-W/2,W/2),rnd(-W/2,W/2),rnd(0,6.3),rnd(.7,1.2)])}
  const ff=particles(34,.3,0xfff2a0,()=>[rnd(-W/2,W/2),rnd(.45,1.5),rnd(-W/2,W/2),rnd(0,6.3),rnd(.6,1.3)],(p,i,[b0,b1,b2,ph,sp],t)=>{p[i]=b0+Math.sin(t/1700*sp+ph)*.7;p[i+1]=b1+Math.sin(t/900*sp+ph*2)*.25*(.4+.6*Math.max(0,Math.sin(t/600*sp+ph*3)));p[i+2]=b2+Math.cos(t/2100*sp+ph)*.7},"add");
  D.anim.push(t=>{if(D.dk)return;for(const[b,l,r,bx,bz,ph,sp]of bfs){b.position.set(bx+Math.sin(t/2300*sp+ph)*1.6,.9+Math.sin(t/700*sp+ph)*.3,bz+Math.cos(t/1900*sp+ph)*1.6);b.rotation.y=t/2300*sp+ph;const f=Math.sin(t/90*sp+ph)*1.1;l.rotation.x=0;l.rotation.z=f;r.rotation.z=-f}});
  D.onTheme.push(dk=>{ff.visible=dk;for(const[b]of bfs)b.visible=!dk});
 },

 canyon(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,ring,islandBase,floor,spread,wl}=H;
  islandBase(0xd99a5e,0xf0d29c,0x7cc9de);floor(0xfbedd2);
  /* walls: layered rock, each layer a little offset so the bands look worn; tops in darker terracotta so they stand out from the pale floor */
  const bands=[0xb4533a,0xd8743f,0xeaa05c,0xc9613b,0xe58f4f];
  const strata=v=>{const parts=[];let y=0;const hs=[[.19,.17,.16,.16,.09],[.23,.14,.19,.12,.09],[.16,.2,.13,.2,.09]][v];
    hs.forEach((h,i)=>{const c=i===hs.length-1?[0xc8643a,0xd2703f,0xbd5a36][v]:bands[(i+v)%5];parts.push([new T.BoxGeometry(1,1,1),c,M4(rnd(-.04,.04),y+h/2,rnd(-.04,.04),rnd(.92,1.03),h,rnd(.92,1.03))]);y+=h});
    return mergeG(parts)};
  spread(3,()=>Math.floor(Math.random()*3)).forEach((l,v)=>inst(strata(v),wl(l,[.9,1.1],true,[.92,1.06])));
  /* cracks in the ground */
  const crack=cvTex("crack",128,128,(x)=>{x.strokeStyle="rgba(140,80,45,.8)";x.lineCap="round";const br=(px,py,a,l,w)=>{if(l<6||w<.6)return;const nx=px+Math.cos(a)*l,ny=py+Math.sin(a)*l;x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();
    br(nx,ny,a+(Math.random()-.5)*.9,l*.72,w*.75);if(Math.random()<.5)br(nx,ny,a+(Math.random()<.5?-1:1)*(.6+Math.random()*.5),l*.55,w*.6)};br(14,70,-.2,30,4.5);br(64,64,2.3,22,3)});
  const cg=new T.PlaneGeometry(.95,.95);cg.rotateX(-Math.PI/2);
  inst(cg,open.filter(()=>Math.random()<.3).map(([x,y])=>[o+x,.035,o+y,rnd(0,6.3),rnd(.8,1.1)]),new T.MeshStandardMaterial({map:crack,transparent:true,depthWrite:false,roughness:1}),false);
  /* rope bridges over a ravine that runs across the whole corridor (it goes on under the walls on both sides) */
  for(const[bx,by,ax]of M.bridge||[]){const p=[[new T.BoxGeometry(.7,.02,1.9),0x1e0d07,M4(0,.04,0)],[new T.BoxGeometry(.86,.025,1.9),0x6b3a22,M4(0,.035,0)],[new T.BoxGeometry(.96,.02,1.9),0x9a5a34,M4(0,.03,0)]];
    for(let i=0;i<7;i++)p.push([new T.BoxGeometry(.12,.06,.8),i%2?0xa8703e:0xc58a4f,M4(-.45+i*.15,.12,0,1,1,1,0,(i%2-.5)*.08,0)]);
    for(const s of[-1,1]){p.push([new T.CylinderGeometry(.03,.03,1.1,5),0xd0412f,M4(0,.48,s*.42,1,1,1,0,0,Math.PI/2)]);for(const e of[-1,1])p.push([new T.CylinderGeometry(.05,.055,.6,6),0x8a5a33,M4(e*.52,.3,s*.42)],[new T.SphereGeometry(.06,6,4),0xd0412f,M4(e*.52,.6,s*.42)])}
    const m=new T.Mesh(mergeG(p),vmat());m.position.set(o+bx,0,o+by);if(ax==="z")m.rotation.y=Math.PI/2;m.receiveShadow=true;g.add(m)}
  /* landmark: a big layered stone arch behind the maze, plus a tall rock pillar */
  const ap=[],ar=2.3,ah=2.0;
  for(const s of[-1,1])for(let i=0;i<5;i++)ap.push([new T.BoxGeometry(1,1,1),bands[(i+(s>0?1:0))%5],M4(s*ar+rnd(-.03,.03),i*.42+.21,0,rnd(.82,.95),.42,rnd(.85,1))]);
  for(let i=0;i<=12;i++){const a=Math.PI*i/12;ap.push([new T.BoxGeometry(.62,.6,.9),bands[i%5],M4(Math.cos(a)*ar,ah+Math.sin(a)*1.35,0,1,1,1,0,0,a+Math.PI/2)])}
  ap.push([new T.BoxGeometry(1.1,.14,1.0),0xf6dcae,M4(0,ah+1.72,0)]);
  const arch=new T.Mesh(mergeG(ap),vmat());arch.position.set(0,0,o-2);arch.castShadow=true;g.add(arch);
  const pp=[];let py=0;[[.75,.5],[.62,.45],[.66,.5],[.5,.45],[.55,.4],[.42,.35]].forEach(([r,h],i)=>{pp.push([new T.CylinderGeometry(r*.92,r,h,8),bands[i%5],M4(0,py+h/2,0)]);py+=h});
  pp.push([new T.DodecahedronGeometry(.55,0),0xc9613b,M4(.1,py+.35,0,1.2,.8,1.1)]);
  const pil=new T.Mesh(mergeG(pp),vmat());pil.position.set(W/2+.9,0,o-1.2);pil.castShadow=true;g.add(pil);
  /* decoration: cacti (some with a flower), dead trees, small mesas */
  const cact=mergeG([[new T.CylinderGeometry(.13,.15,1.0,7),0x5f9a4a,M4(0,.5,0)],[new T.SphereGeometry(.13,7,5),0x6aa653,M4(0,1.0,0)],
    [new T.CylinderGeometry(.07,.07,.26,6),0x5f9a4a,M4(.2,.5,0,1,1,1,0,0,Math.PI/2)],[new T.CylinderGeometry(.075,.075,.38,6),0x6aa653,M4(.32,.68,0)],[new T.SphereGeometry(.075,6,5),0x6aa653,M4(.32,.87,0)],
    [new T.CylinderGeometry(.06,.06,.2,6),0x5f9a4a,M4(-.18,.36,0,1,1,1,0,0,Math.PI/2)],[new T.CylinderGeometry(.065,.065,.28,6),0x6aa653,M4(-.27,.5,0)],[new T.SphereGeometry(.09,6,5),0xff7aa8,M4(0,1.12,0)]]);
  const dead=mergeG([[new T.CylinderGeometry(.05,.09,.9,5),0x8a6a50,M4(0,.45,0)],[new T.CylinderGeometry(.025,.045,.5,4),0x8a6a50,M4(.16,.95,0,1,1,1,0,0,-.7)],
    [new T.CylinderGeometry(.02,.04,.42,4),0x7a5c44,M4(-.13,.85,.05,1,1,1,.3,0,.8)],[new T.CylinderGeometry(.015,.03,.3,4),0x7a5c44,M4(.05,1.0,-.12,1,1,1,-.7,0,0)]]);
  const mesa=mergeG([[new T.CylinderGeometry(.55,.65,.3,8),0xc9613b,M4(0,.15,0)],[new T.CylinderGeometry(.5,.55,.25,8),0xe58f4f,M4(0,.42,0)],[new T.CylinderGeometry(.45,.5,.18,8),0xf2d4a0,M4(0,.63,0)]]);
  const L=[[],[],[]];for(const[x,z,rr,a]of ring(Math.round(W*1.4),[[0,o-2,3.2],[W/2+.9,o-1.2,1.6]]))L[rr<.4?0:rr<.7?1:2].push([x,0,z,a*3,.8+rr*.5,.8+rr*.5,jit()]);
  inst(cact,L[0]);inst(dead,L[1]);inst(mesa,L[2]);
  /* birds circling high up + a tumbleweed now and then (no shadows: the shadow map is drawn once) */
  const wing=new T.BufferGeometry();wing.setAttribute("position",new T.BufferAttribute(new Float32Array([0,0,-.06,0,0,.08,.36,.03,0]),3));wing.computeVertexNormals();
  const wm=new T.MeshBasicMaterial({color:lin(0x4a3428),side:T.DoubleSide}),birds=[];
  for(let i=0;i<2;i++){const b=new T.Group(),l=new T.Mesh(wing,wm),r=new T.Mesh(wing,wm);r.scale.x=-1;b.add(l,r);b.scale.setScalar(1.1);g.add(b);birds.push([b,l,r,i*Math.PI])}
  const tw=new T.Mesh(mergeG([0,1,2,3,4].map(i=>[new T.TorusGeometry(.2,.022,4,10),i%2?0xa77d48:0xc0965a,M4(0,0,0,1,1,1,i*.7,i*1.3,i*.4)])),vmat());g.add(tw);
  D.anim.push(t=>{for(const[b,l,r,ph]of birds){const a=t/5200+ph,R=W*.42+(ph?1.5:0);b.position.set(Math.cos(a)*R,4.2+(ph?.6:0)+Math.sin(t/700+ph)*.15,Math.sin(a)*R*.7-1);b.rotation.y=-a;
      const f=Math.sin(t/120+ph)*.5;l.rotation.z=f;r.rotation.z=-f}
    const cyc=(t%11000)/11000;if(cyc<.42){const p=cyc/.42,x=-W*.75+p*W*1.5;tw.visible=true;tw.position.set(x,.22+Math.abs(Math.sin(p*18))*.25,W/2+1.6);tw.rotation.z=-p*30}else tw.visible=false});
 },

 tower(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,flag,torch}=H;const fin=M.isl==="Z";
  /* pedestal going down into the clouds */
  const tdraw=(x)=>{x.fillStyle="#e9e3f2";x.fillRect(0,0,64,64);x.fillStyle="#f3eef9";x.fillRect(4,4,56,56);x.strokeStyle="#b9b0cc";x.lineWidth=4;x.strokeRect(2,2,60,60);
    x.fillStyle="rgba(150,140,180,.18)";x.beginPath();x.arc(20,40,6,0,7);x.arc(44,18,4,0,7);x.fill()};
  const tile=cvTex("tile",64,64,tdraw),tileW=cvTex("tileW"+W,64,64,tdraw,W);
  const f0=new T.Mesh(new T.PlaneGeometry(W,W),std(0xffffff,{map:tileW}));f0.rotation.x=-Math.PI/2;f0.position.y=.025;f0.receiveShadow=true;g.add(f0);
  const brick=cvTex("brick",128,128,(x)=>{x.fillStyle="#b8b0cf";x.fillRect(0,0,128,128);x.strokeStyle="#958cb0";x.lineWidth=4;for(let r=0;r<4;r++){x.beginPath();x.moveTo(0,r*32);x.lineTo(128,r*32);x.stroke();for(let c=0;c<3;c++){const bx=(c*48+(r%2)*24)%128;x.beginPath();x.moveTo(bx,r*32);x.lineTo(bx,r*32+32);x.stroke()}}},1);
  const ped=new T.Mesh(rbox(W+.4,4,W+.4,.15,2),std(fin?0xe8d8a8:0xffffff,{map:brick}));ped.material.map.repeat.set(W/3,1.5);ped.position.y=-1.98;ped.receiveShadow=true;g.add(ped);
  const ped2=new T.Mesh(new T.CylinderGeometry(W*.42,W*.2,3,8,1),std(0x9f97bb,{flatShading:true}));ped2.position.y=-5.4;g.add(ped2);
  /* floor columns: every cell on tier 1/2 is a column; walls are columns that stick out above their tier */
  const cols=[[],[]],wls=[[],[],[]],stairs=new Set((M.stairs||[]).map(([x,y])=>x+","+y));
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const t=Math.floor(M.hgt[y][x]);if(stairs.has(x+","+y))continue;
    if(M.g[y][x])wls[t].push([o+x,0,o+y,0,1,1,jit(.9,1.05)]);else if(t>0)cols[t-1].push([o+x,0,o+y,0,1,1,jit(.95,1.04)])}
  cols.forEach((l,i)=>inst(new T.BoxGeometry(1,(i+1)*TIER_H,1),l.map(e=>(e[1]=(i+1)*TIER_H/2,e)),std(0xffffff,{map:tile})));
  const wc=fin?[0xa99bc9,0xc9a46a,0xe8b84a]:[0xb3a9d6,0xd9b48f,0xf0cd72];
  wls.forEach((l,t)=>{const h=t*TIER_H+TWALL;inst(rbox(.98,h,.98,.07,2),l.map(e=>(e[1]=h/2,e)),std(wc[t]))});
  /* merlons on the walls that rim each terrace */
  const rim=[];for(const[x,y]of walls){const t=Math.floor(M.hgt[y][x]);const lowN=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const h=M.hgt[y+b]?.[x+a];return h===undefined||Math.floor(h)<t});
    if(lowN&&(x+y)%2===0)rim.push([o+x,t*TIER_H+TWALL+.1,o+y,0,1,1,jit(.92,1.05)])}
  inst(rbox(.36,.22,.36,.05,2),rim,std(0xf4eefb));
  /* stairs */
  for(const[x,y,dx,dy,lo]of M.stairs||[]){const p=[];for(let i=0;i<4;i++){const h=lo*TIER_H+(i+1)*TIER_H/4;p.push([new T.BoxGeometry(.25,h,.94),i%2?0xe0904f:0xf0ad6a,M4(-.375+i*.25,h/2,0)])}
    const m=new T.Mesh(mergeG(p),vmat());m.position.set(o+x,0,o+y);m.rotation.y=Math.atan2(-dy,dx);m.castShadow=m.receiveShadow=true;g.add(m)}
  /* landmark at the top: a glowing crystal on a short spire behind the exit (low enough to stay in the follow view), flags on the two top corners */
  const ty=2*TIER_H+TWALL,cy=ty+1.25,cr=new T.Mesh(new T.OctahedronGeometry(.42,0),std(fin?0xffe27a:0x8fe9ff,{emissive:fin?0xd09a10:0x38bde0,emissiveIntensity:.8,roughness:.25,flatShading:true}));
  cr.scale.set(1,1.6,1);cr.position.set(o+M.ex,cy,o+M.ey-1);g.add(cr);
  const sp=new T.Mesh(mergeG([[new T.CylinderGeometry(.42,.5,.25,8),0xf0cd72,M4(0,.12,0)],[new T.CylinderGeometry(.2,.3,.35,8),0xf6e3a8,M4(0,.42,0)],[new T.CylinderGeometry(.34,.2,.15,8),0xf0cd72,M4(0,.66,0)]]),vmat());sp.position.set(o+M.ex,ty,o+M.ey-1);sp.castShadow=true;g.add(sp);
  const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin(fin?0xffe9a0:0x9ff0ff),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));halo.scale.set(2.2,2.2,1);halo.position.copy(cr.position);g.add(halo);
  for(const fx of[4,14]){const pole=new T.Mesh(new T.CylinderGeometry(.045,.045,2.4,6),std(0x8a6a50));pole.position.set(o+fx,ty+1.2,o);g.add(pole);
    const ball=new T.Mesh(new T.SphereGeometry(.1,8,6),std(0xffd94a,{emissive:0xb08000,emissiveIntensity:.4}));ball.position.set(o+fx,ty+2.44,o);g.add(ball);
    flag(o+fx,ty+2.0,o,1.05,.66,fin?(fx<9?0x8a3fd0:0xd03f5a):(fx<9?0xff6b6b:0x6bb7ff),fx>9?Math.PI:0)}
  /* final island: castle touches (torches along the top terrace, banners on the front wall) */
  if(fin)for(const[x,y]of[[4,8],[8,8],[10,8],[14,8]])torch(o+x,ty,o+y,.4);
  /* clouds around and below, slowly drifting */
  const cloud=mergeG([[new T.IcosahedronGeometry(.6,1),0xffffff,M4(0,0,0,1.2,.7,1)],[new T.IcosahedronGeometry(.45,1),0xf6f8ff,M4(.6,.08,.1,1.1,.7,1)],[new T.IcosahedronGeometry(.42,1),0xf6f8ff,M4(-.62,.04,-.05,1.1,.7,1)],[new T.IcosahedronGeometry(.35,1),0xffffff,M4(.15,.3,0,1,.7,1)]]);
  const cg=new T.Group();g.add(cg);const cl=[],mt=new T.Matrix4(),q=new T.Quaternion();
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2+rnd(-.1,.1),r=W*rnd(.62,.95),y=i%3===0?rnd(-1.2,.4):rnd(-3.2,-1.4);cl.push([Math.cos(a)*r,y,Math.sin(a)*r,rnd(0,6),rnd(1,2.1),rnd(.9,1.3)])}
  const cim=new T.InstancedMesh(cloud,vmat({flatShading:false,roughness:1}),cl.length);
  cl.forEach(([x,y,z,ry,s,sy],i)=>{q.setFromAxisAngle(new T.Vector3(0,1,0),ry);mt.compose(new T.Vector3(x,y,z),q,new T.Vector3(s,s*sy,s));cim.setMatrixAt(i,mt)});cg.add(cim);
  D.anim.push(t=>{cg.rotation.y=t/90000;cr.rotation.y=t/900;cr.position.y=cy+Math.sin(t/500)*.1;halo.position.y=cr.position.y;halo.material.opacity=.55+Math.sin(t/400)*.2});
 },

 snow(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,pillar,ring,islandBase,floor,pathDiscs,spread,wl,particles}=H;
  islandBase(0xf2f7fc,0xdfeaf5,0x8ec8e6);floor(0xe6eef7);pathDiscs(0x9dbcdc);
  /* walls: snow drifts, ice spikes, snowy pines, now and then a little snowman */
  const drift=mergeG([[new T.IcosahedronGeometry(.44,1),0xffffff,M4(-.12,.22,.08,1.05,.62,1)],[new T.IcosahedronGeometry(.38,1),0xe4f0fc,M4(.18,.24,-.1,1,.66,1)],[new T.IcosahedronGeometry(.3,1),0xffffff,M4(.02,.44,0,1,.6,1)],
    [new T.ConeGeometry(.08,.4,5),0x7fc8f8,M4(.24,.52,.12,1,1,1,.15,0,-.2)],[new T.ConeGeometry(.07,.34,5),0x9fd8ff,M4(-.2,.48,-.14,1,1,1,-.2,0,.25)]]);
  const ice=mergeG([[new T.IcosahedronGeometry(.36,0),0xeef6ff,M4(0,.18,0,1.1,.5,1.1)],...[[0,.55,0,.16,1.0,0,0],[.2,.42,.12,.12,.7,.3,-.3],[-.2,.4,-.1,.11,.65,-.25,.35],[.05,.38,-.24,.1,.55,-.4,0]].map(([x,y,z,r,h,rx,rz],i)=>[new T.OctahedronGeometry(r,0),i%2?0x6cc0f4:0x9fdcff,M4(x,y,z,1,h/r/2,1,rx,0,rz)])]);
  const pine=mergeG([[new T.CylinderGeometry(.06,.08,.2,6),0x7a5236,M4(0,.1,0)],[new T.ConeGeometry(.42,.5,7),0x2f7a55,M4(0,.4,0)],[new T.ConeGeometry(.32,.42,7),0x3a8a62,M4(0,.66,0)],
    [new T.ConeGeometry(.4,.16,7),0xffffff,M4(0,.6,0)],[new T.ConeGeometry(.3,.14,7),0xffffff,M4(0,.84,0)],[new T.ConeGeometry(.12,.14,7),0xffffff,M4(0,.98,0)]]);
  const man=mergeG([[new T.IcosahedronGeometry(.4,1),0xffffff,M4(0,.22,0,1,.55,1)],[new T.SphereGeometry(.2,10,8),0xffffff,M4(0,.5,0)],[new T.SphereGeometry(.14,10,8),0xffffff,M4(0,.76,0)],
    [new T.ConeGeometry(.035,.16,6),0xff8a3a,M4(0,.76,.18,1,1,1,Math.PI/2,0,0)],[new T.SphereGeometry(.022,6,4),0x2a2a33,M4(-.05,.8,.12)],[new T.SphereGeometry(.022,6,4),0x2a2a33,M4(.05,.8,.12)],
    [new T.TorusGeometry(.13,.035,5,12),0xe0453a,M4(0,.64,0,1,1,1,Math.PI/2,0,0)],[new T.CylinderGeometry(.09,.11,.14,8),0x2a3b55,M4(0,.9,0)]]);
  const L=spread(4,(x,y)=>{const r=Math.random();return edge(x,y)?0:pillar(x,y)&&r<.12?3:r<.45?0:r<.72?1:2});
  inst(drift,wl(L[0],[.95,1.15]));inst(ice,wl(L[1],[.9,1.1]));inst(pine,wl(L[2],[.85,1]));inst(man,L[3].map(([x,y])=>[o+x,0,o+y,rnd(-.4,.4),1,1,1]));
  /* ice patches on the path (look only for now) */
  const it=cvTex("iceT",64,64,(x)=>{const gr=x.createLinearGradient(0,0,64,64);gr.addColorStop(0,"#bfe8ff");gr.addColorStop(1,"#e8f7ff");x.fillStyle=gr;x.fillRect(0,0,64,64);x.strokeStyle="rgba(255,255,255,.9)";x.lineWidth=3;for(const[a,b,c,d]of[[8,40,30,18],[30,54,56,28],[14,14,22,6]]){x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}});
  const ig=new T.PlaneGeometry(.94,.94);ig.rotateX(-Math.PI/2);inst(ig,(M.ice||[]).map(([x,y])=>[o+x,.07,o+y,0,1]),std(0xffffff,{map:it,roughness:.15,metalness:.1}),false);
  /* landmark: a giant decorated Christmas tree at the back-left corner */
  const tp=[[new T.CylinderGeometry(.25,.32,.6,8),0x7a5236,M4(0,.3,0)]];[[1.5,1.3,.9],[1.2,1.15,1.75],[.9,1.0,2.5],[.6,.85,3.15]].forEach(([r,h,y],i)=>{tp.push([new T.ConeGeometry(r,h,9),i%2?0x2f7a55:0x266b49,M4(0,y,0)],[new T.ConeGeometry(r*1.02,h*.32,9),0xffffff,M4(0,y+h*.18,0)])});
  for(let i=0;i<16;i++){const a=i*2.4,y=.9+(i%8)*.33,r=1.45-(y-.6)*.38;tp.push([new T.SphereGeometry(.09,8,6),[0xe0453a,0xffd94a,0x4aa3ff,0xff7ad0][i%4],M4(Math.sin(a)*r,y,Math.cos(a)*r)])}
  const st=new T.Mesh(new T.OctahedronGeometry(.3,0),std(0xffd94a,{emissive:0xffb000,emissiveIntensity:.7,flatShading:true}));st.position.set(o-1.5,3.85,o-1.5);g.add(st);
  const tree=new T.Mesh(mergeG(tp),vmat());tree.position.set(o-1.5,0,o-1.5);tree.castShadow=true;g.add(tree);
  /* decoration: snowmen, presents, snowy pines */
  const gift=mergeG([[new T.BoxGeometry(.4,.32,.4),0xe0453a,M4(0,.16,0)],[new T.BoxGeometry(.42,.06,.1),0xffd94a,M4(0,.32,0)],[new T.BoxGeometry(.1,.06,.42),0xffd94a,M4(0,.32,0)],[new T.BoxGeometry(.3,.26,.3),0x4aa3ff,M4(.36,.13,.1,1,1,1,0,.5,0)]]);
  const L2=[[],[],[]];for(const[x,z,rr,a]of ring(Math.round(W*1.3),[[o-1.5,o-1.5,2.4]]))L2[rr<.3?0:rr<.55?1:2].push([x,0,z,a*3+Math.PI,1+rr*.5,1+rr*.5,1]);
  inst(man,L2[0]);inst(gift,L2[1]);inst(pine,L2[2].map(e=>(e[4]*=1.5,e[5]*=1.5,e)));
  /* falling snow */
  particles(70,.16,0xffffff,()=>[rnd(-W*.7,W*.7),rnd(0,6),rnd(-W*.7,W*.7),rnd(0,6.3),rnd(.6,1.2)],(p,i,[b0,b1,b2,ph,sp],t)=>{p[i]=b0+Math.sin(t/1500+ph)*.4;p[i+1]=6-((t/1000*sp*.5+b1)%6);p[i+2]=b2+Math.cos(t/1800+ph)*.3});
  D.anim.push(t=>{st.rotation.y=t/700});
 },

 castle(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,pillar,ring,islandBase,floor,spread,wl,torch,flag}=H;
  islandBase(0x86b86a,0xe8d6a0,0x6fc0dc);
  const cob=cvTex("cobW"+W,64,64,(x)=>{x.fillStyle="#8f7a5c";x.fillRect(0,0,64,64);x.fillStyle="#c2a57c";for(const[a,b,c,d]of[[3,3,27,18],[33,3,28,26],[3,24,22,22],[28,32,33,29],[3,49,22,12]]){x.beginPath();x.roundRect?x.roundRect(a,b,c,d,6):x.rect(a,b,c,d);x.fill()}},W*1.5);
  floor(0xffffff,cob);
  /* walls: stone blocks with a few merlons; some carry a banner or a torch */
  const stone=mergeG([[new T.BoxGeometry(.98,.62,.98),0xb8b4c2,M4(0,.31,0)],[new T.BoxGeometry(1.0,.08,1.0),0xa29db0,M4(0,.04,0)],[new T.BoxGeometry(.3,.12,.98),0xc9c5d2,M4(-.2,.5,0,1,1,1,0,0,0)]]);
  const tall=mergeG([[new T.BoxGeometry(.98,.66,.98),0xc2bdcc,M4(0,.33,0)],[new T.BoxGeometry(1.0,.08,1.0),0xa29db0,M4(0,.04,0)],...[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].map(([a,b])=>[new T.BoxGeometry(.26,.2,.26),0xd2cede,M4(a,.76,b)])]);
  const L=spread(2,(x,y)=>pillar(x,y)?1:0);inst(stone,wl(L[0],[.92,1.06],true,[.9,1.06]));inst(tall,wl(L[1],[.95,1.05],true,[.9,1.06]));
  /* banners on south faces, torches on some pillars */
  let nb=0,nt=0;for(const[x,y]of walls){if(edge(x,y)||M.g[y+1]?.[x]!==0)continue;const r=Math.random();
    if(r<.1&&nb<8){nb++;const b=new T.Mesh(new T.PlaneGeometry(.36,.5),std([0xd03f5a,0x3f6fd0,0xe0a020][nb%3],{side:T.DoubleSide}));b.position.set(o+x,.36,o+y+.505);g.add(b)}
    else if(r<.18&&pillar(x,y)&&nt<8){nt++;torch(o+x,.78,o+y+.3,.25)}}
  /* landmark: gatehouse with two round towers behind the maze */
  const gp=[],gz=o-2.1;for(const s of[-1,1]){gp.push([new T.CylinderGeometry(.85,.95,3.0,12),0xc2bdcc,M4(s*1.7,1.5,0)],[new T.CylinderGeometry(.95,.95,.2,12),0xa29db0,M4(s*1.7,3.0,0)],[new T.ConeGeometry(1.05,1.3,12),s<0?0x3f6fd0:0xd03f5a,M4(s*1.7,3.75,0)],
      [new T.BoxGeometry(.16,.4,.05),0x3a3350,M4(s*1.7,2.2,.86)])}
  gp.push([new T.BoxGeometry(2.6,2.2,1.0),0xb8b4c2,M4(0,1.1,0)],[new T.BoxGeometry(2.6,.3,1.1),0xa29db0,M4(0,2.3,0)],...[-1,-.33,.33,1].map(a=>[new T.BoxGeometry(.38,.32,1.0),0xc9c5d2,M4(a,2.6,0)]),
    [new T.CircleGeometry(.62,16,0,Math.PI),0x3a2a22,M4(0,1.05,.51)],[new T.BoxGeometry(1.24,1.05,.04),0x3a2a22,M4(0,.52,.5)]);
  for(let i=0;i<5;i++)gp.push([new T.BoxGeometry(.05,1.5,.05),0x8a8a96,M4(-.48+i*.24,.85,.57)]);
  const gate=new T.Mesh(mergeG(gp),vmat());gate.position.set(0,0,gz);gate.castShadow=true;g.add(gate);
  flag(-1.7,4.6,gz,.7,.42,0xffd94a);flag(1.7,4.6,gz,.7,.42,0xffd94a);
  for(const s of[-1,1]){const pole=new T.Mesh(new T.CylinderGeometry(.03,.03,.9,5),std(0x6b4a30));pole.position.set(s*1.7,4.45,gz);g.add(pole)}
  torch(-.9,0,gz+.7,.9);torch(.9,0,gz+.7,.9);
  /* decoration: round bushes, banner poles, hay */
  const bush=mergeG([[new T.IcosahedronGeometry(.4,1),0x3f8f4a,M4(0,.32,0,1,.8,1)],[new T.IcosahedronGeometry(.28,1),0x56a85a,M4(.25,.25,.1,1,.8,1)]]);
  const hay=mergeG([[new T.CylinderGeometry(.3,.3,.4,10),0xe8c45a,M4(0,.3,0,1,1,1,Math.PI/2,0,0)],[new T.TorusGeometry(.3,.02,4,12),0xb08a30,M4(0,.3,.1)]]);
  const L2=[[],[]],pp=[];for(const[x,z,rr,a]of ring(Math.round(W*1.3),[[0,gz,3.4]]))(rr<.75?L2[0]:L2[1]).push([x,0,z,a,1+rr*.4,1+rr*.4,jit()]);
  inst(bush,L2[0]);inst(hay,L2[1]);
 },

 mushroom(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,pillar,ring,islandBase,floor,pathDiscs,spread,wl,particles,puffs}=H;
  islandBase(0x8fbf7a,0xe8d6c0,0x8fc6e0);floor(0x9cc98a);pathDiscs(0xf0d7c4);
  /* walls: mushroom clumps (red / purple / orange caps with white dots) */
  const shroom=(cap,dot)=>{const p=[[new T.CylinderGeometry(.13,.17,.5,7,1,true),0xfff4e6,M4(-.05,.25,0)],[new T.SphereGeometry(.38,10,4,0,Math.PI*2,0,Math.PI/2),cap,M4(-.05,.45,0,1,.75,1)],
      [new T.CylinderGeometry(.08,.1,.28,6,1,true),0xfff4e6,M4(.28,.14,.18)],[new T.SphereGeometry(.2,8,3,0,Math.PI*2,0,Math.PI/2),cap,M4(.28,.26,.18,1,.8,1)],
      [new T.CylinderGeometry(.06,.08,.2,5,1,true),0xfff4e6,M4(-.25,.1,-.25)],[new T.SphereGeometry(.15,7,3,0,Math.PI*2,0,Math.PI/2),cap,M4(-.25,.18,-.25,1,.8,1)]];
    for(let i=0;i<6;i++){const a=i*1.05,r=i<4?.24:.1;p.push([new T.OctahedronGeometry(.05,0),dot,M4(-.05+Math.cos(a)*r,.45+Math.sqrt(Math.max(0,.38*.38-r*r))*.75,Math.sin(a)*r,1,.5,1)])}
    p.push([new T.IcosahedronGeometry(.2,0),0x6aa55a,M4(.2,.08,-.22,1.2,.5,1.2)]);return mergeG(p)};
  const L=spread(3,()=>Math.floor(Math.random()*3));
  inst(shroom(0xe2453c,0xffffff),wl(L[0],[.9,1.1]));inst(shroom(0x9a5ad0,0xffe6ff),wl(L[1],[.9,1.1]));inst(shroom(0xf08a3a,0xfff3d0),wl(L[2],[.9,1.1]));
  /* landmark: giant mushroom house at the back-left corner (door, windows, chimney with smoke) */
  const hp=[[new T.CylinderGeometry(1.0,1.2,2.2,14),0xfff1dc,M4(0,1.1,0)],[new T.SphereGeometry(2.0,18,9,0,Math.PI*2,0,Math.PI/2),0xe2453c,M4(0,2.1,0,1,.72,1)],[new T.CylinderGeometry(2.0,1.6,.18,18),0xf6d6c6,M4(0,2.05,0)],
    [new T.CircleGeometry(.42,12,0,Math.PI),0x8a5a3a,M4(0,.42,1.17)],[new T.BoxGeometry(.84,.42,.04),0x8a5a3a,M4(0,.21,1.16)],[new T.SphereGeometry(.05,6,4),0xffd94a,M4(.25,.4,1.18)],
    [new T.CircleGeometry(.24,12),0xffe9a0,M4(-.62,1.25,.86,1,1,1,0,-.6,0)],[new T.CircleGeometry(.22,12),0xffe9a0,M4(.66,1.4,.8,1,1,1,0,.7,0)],
    [new T.CylinderGeometry(.18,.2,.8,8),0x9a7a6a,M4(.9,3.3,-.4)]];
  for(let i=0;i<10;i++){const a=i*1.3,r=.6+(i%3)*.45;hp.push([new T.SphereGeometry(.17,8,5),0xffffff,M4(Math.cos(a)*r,2.1+Math.sqrt(Math.max(0,4-r*r))*.72-.05,Math.sin(a)*r,1,.45,1)])}
  const hx=o-1.6,hz=o-1.6,house=new T.Mesh(mergeG(hp),vmat());house.position.set(hx,0,hz);house.castShadow=true;g.add(house);
  puffs(hx+.9,3.75,hz-.4,5,0xf2eef8,.6,2.2,3600);
  /* decoration: giant toadstools, glowing blue caps, flowers */
  const glowCap=mergeG([[new T.CylinderGeometry(.05,.07,.4,6),0xe8f6ff,M4(0,.2,0)],[new T.SphereGeometry(.18,10,5,0,Math.PI*2,0,Math.PI/2),0x6fd8ff,M4(0,.38,0,1,.8,1)],[new T.CylinderGeometry(.04,.06,.3,6),0xe8f6ff,M4(.18,.15,.1)],[new T.SphereGeometry(.13,8,4,0,Math.PI*2,0,Math.PI/2),0x8ff0d8,M4(.18,.29,.1,1,.8,1)]]);
  const L2=[[],[]];for(const[x,z,rr,a]of ring(Math.round(W*1.4),[[hx,hz,3]]))(rr<.5?L2[0]:L2[1]).push([x,0,z,a,1.4+rr,1.4+rr,jit()]);
  inst(shroom(0xd05ab0,0xffffff),L2[0]);inst(glowCap,L2[1],vmat({emissive:0x3a8aa0,emissiveIntensity:.35}));
  /* glowing spores drifting up */
  const spc=[0xff8fd8,0x8ff0ff,0xfff08a];spc.forEach((c,k)=>particles(14,.2,c,()=>[rnd(-W/2,W/2),rnd(0,2.4),rnd(-W/2,W/2),rnd(0,6.3),rnd(.5,1)],(p,i,[b0,b1,b2,ph,sp],t)=>{p[i]=b0+Math.sin(t/1400*sp+ph)*.5;p[i+1]=(b1+t/4000*sp)%2.4+.2;p[i+2]=b2+Math.cos(t/1700*sp+ph)*.5},isDark()?"add":"normal"));
 },

 volcano(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,pillar,ring,islandBase,floor,pathDiscs,spread,wl,puffs}=H;
  islandBase(0x5a4a48,0x8a7a70,0x5aa0b8);floor(0x6d6461);pathDiscs(0xa89a8c);
  /* lava texture shared by the river cells and the crater; scrolled in the animation */
  const lava=cvTex("lava",64,64,(x)=>{const gr=x.createLinearGradient(0,0,64,64);gr.addColorStop(0,"#ff7a1a");gr.addColorStop(.5,"#ffb83a");gr.addColorStop(1,"#ff5a1a");x.fillStyle=gr;x.fillRect(0,0,64,64);x.strokeStyle="rgba(150,30,0,.6)";x.lineWidth=4;
    for(const[a,b,c,d]of[[0,16,64,22],[0,44,64,38],[10,0,18,64]]){x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+20,b-8,c-20,d+8,c,d);x.stroke()}},2);
  const lavaM=new T.MeshStandardMaterial({map:lava,emissive:lin(0xff6a10),emissiveMap:lava,emissiveIntensity:.9,roughness:.6});
  /* walls: black rocks; some wall cells between pillars are lava rivers instead (you can't walk them, same as a wall) */
  const rock=v=>mergeG([[new T.DodecahedronGeometry(.42,0),[0x3a3438,0x463e42,0x2f2a2e][v],M4(0,.3,0,1.15,.85,1.05,0,v,0)],[new T.DodecahedronGeometry(.28,0),[0x4a4246,0x3a3438,0x524a4e][v],M4(.2,.55,-.1,1,.9,1,.4,0,v)],
    [new T.TetrahedronGeometry(.18,0),0x2a2528,M4(-.22,.5,.15,1,1.6,1,.2,0,-.2)]]);
  const riv=[],rk=[[],[],[]];for(const[x,y]of walls){if(!edge(x,y)&&!pillar(x,y)&&Math.random()<.3)riv.push([x,y]);else rk[Math.floor(Math.random()*3)].push([x,y])}
  rk.forEach((l,v)=>inst(rock(v),wl(l,[.85,1.1])));
  const rg=new T.PlaneGeometry(1,1);rg.rotateX(-Math.PI/2);inst(rg,riv.map(([x,y])=>[o+x,.06,o+y,(x%2===0?Math.PI/2:0),1,1,1]),lavaM,false);
  const lip=mergeG([[new T.BoxGeometry(1,.1,.12),0x2a2528,M4(0,.05,.47)],[new T.BoxGeometry(1,.1,.12),0x2a2528,M4(0,.05,-.47)]]);
  inst(lip,riv.map(([x,y])=>[o+x,0,o+y,(x%2===0?Math.PI/2:0),1,1,1]));
  /* glowing embers on some rocks */
  const emb=new T.InstancedMesh(new T.TetrahedronGeometry(.07,0),new T.MeshStandardMaterial({color:lin(0xff8a2a),emissive:lin(0xff5a00),emissiveIntensity:1.2}),walls.length);let ne=0;const m4=new T.Matrix4();
  for(const[x,y]of walls)if(Math.random()<.25&&!riv.some(([a,b])=>a===x&&b===y)){m4.makeTranslation(o+x+rnd(-.25,.25),rnd(.45,.7),o+y+rnd(-.25,.25));emb.setMatrixAt(ne++,m4)}emb.count=ne;g.add(emb);
  /* landmark: a smoking volcano behind the maze, with a glowing crater and lava streaks */
  const vz=o-2.6,vp=[[new T.CylinderGeometry(1.0,3.0,3.4,12,1,true),0x4a3e3c,M4(0,1.7,0)],[new T.CylinderGeometry(1.05,1.0,.25,12),0x2f2826,M4(0,3.42,0)]];
  for(let i=0;i<4;i++){const a=-.9+i*.6;vp.push([new T.BoxGeometry(.22,2.6,.08),0xff7a1a,M4(Math.sin(a)*2.0,1.65,Math.cos(a)*2.0,1,1,1,-.53,a,0)])}
  const vol=new T.Mesh(mergeG(vp),vmat({emissive:0x401000,emissiveIntensity:.2}));vol.position.set(.8,0,vz);vol.castShadow=true;g.add(vol);
  const crater=new T.Mesh(new T.CircleGeometry(.95,14),lavaM);crater.rotation.x=-Math.PI/2;crater.position.set(.8,3.3,vz);g.add(crater);
  const cgl=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin(0xff8a3a),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));cgl.scale.set(3.2,2,1);cgl.position.set(.8,3.6,vz);g.add(cgl);
  puffs(.8,3.6,vz,7,0x8a807c,1.1,3.2,4200);
  /* decoration: dark boulders, charred stumps, small lava pools */
  const stump=mergeG([[new T.CylinderGeometry(.1,.16,.7,6),0x2a2220,M4(0,.35,0)],[new T.CylinderGeometry(.03,.06,.4,4),0x2a2220,M4(.12,.6,0,1,1,1,0,0,-.7)]]);
  const pool=new T.CircleGeometry(.45,12);pool.rotateX(-Math.PI/2);
  const L2=[[],[],[]];for(const[x,z,rr,a]of ring(Math.round(W*1.3),[[.8,vz,3.6]]))L2[rr<.45?0:rr<.75?1:2].push([x,rr<.75?0:.02,z,a,1+rr*.6,1+rr*.6,1]);
  inst(rock(1),L2[0]);inst(stump,L2[1]);inst(pool,L2[2],lavaM,false);
  D.anim.push(t=>{lava.offset.set(t/9000,t/7000);cgl.material.opacity=.7+Math.sin(t/300)*.2});
 },

 beach(H){const{T,g,std,lin,rnd,o,W,vmat,jit,inst,walls,open,edge,pillar,ring,islandBase,floor,pathDiscs,spread,wl}=H;
  const wt=islandBase(0xf2dca6,0xf6e6bc,0x4fc0d8);floor(0xe2c084);pathDiscs(0xfff6e2);
  /* walls: dunes with beach grass, round rocks, shell piles */
  const dune=mergeG([[new T.IcosahedronGeometry(.44,1),0xd9b672,M4(0,.18,0,1.1,.5,1.05)],[new T.IcosahedronGeometry(.32,1),0x5f9e48,M4(.12,.36,-.06,1.1,.6,1)],[new T.IcosahedronGeometry(.24,1),0x78b856,M4(-.18,.34,.12,1,.6,1)],
    ...[0,1,2,3,4,5,6].map(i=>[new T.ConeGeometry(.035,.5,4),i%2?0x6aa84a:0x8cc45a,M4(-.2+i*.07,.55,.06*(i%3-1),1,1,1,(i%3-1)*.3,0,(i-3)*.15)])]);
  const rocks=mergeG([[new T.DodecahedronGeometry(.36,0),0xa89f96,M4(-.12,.26,.05,1.1,.8,1)],[new T.DodecahedronGeometry(.26,0),0xbcb3a8,M4(.22,.2,-.12)],[new T.DodecahedronGeometry(.18,0),0x968d84,M4(.05,.48,-.05)],[new T.IcosahedronGeometry(.12,0),0x4aa36a,M4(.25,.38,.12,1,.5,1)]]);
  const shells=mergeG([[new T.IcosahedronGeometry(.42,1),0xf3c3b8,M4(0,.17,0,1.1,.48,1.1)],[new T.ConeGeometry(.12,.2,8),0xffb8c8,M4(-.15,.36,.1,1,1,1,-.6,0,.3)],[new T.SphereGeometry(.12,8,4,0,Math.PI*2,0,Math.PI/2),0xfff0e0,M4(.18,.3,-.05,1,.6,1)],
    [new T.ConeGeometry(.1,.18,5),0xff9a7a,M4(.05,.34,-.2,1,1,1,.5,0,-.2)]]);
  const L=spread(3,(x,y)=>{const r=Math.random();return edge(x,y)?(r<.6?0:1):r<.45?0:r<.75?1:2});
  inst(dune,wl(L[0],[.9,1.1]));inst(rocks,wl(L[1],[.9,1.1]));inst(shells,wl(L[2],[.9,1.1]));
  /* landmark: striped lighthouse at the back-right, with a turning beam */
  const lx=W/2+1.2,lz=o-1.0,lp=[];for(let i=0;i<6;i++)lp.push([new T.CylinderGeometry(.62-(i+1)*.05,.62-i*.05,.6,12),i%2?0xffffff:0xe0453a,M4(0,.3+i*.6,0)]);
  lp.push([new T.CylinderGeometry(.5,.5,.1,12),0x2a3b55,M4(0,3.65,0)],[new T.CylinderGeometry(.32,.32,.5,10),0xfff2b0,M4(0,3.95,0)],[new T.ConeGeometry(.45,.5,12),0xe0453a,M4(0,4.45,0)],[new T.CylinderGeometry(.85,.95,.3,12),0xbcb3a8,M4(0,.15,0)]);
  const lh=new T.Mesh(mergeG(lp),vmat({flatShading:false}));lh.position.set(lx,0,lz);lh.castShadow=true;g.add(lh);
  const lamp=new T.Sprite(new T.SpriteMaterial({map:glowTex(),color:lin(0xfff0a0),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));lamp.scale.set(1.6,1.6,1);lamp.position.set(lx,3.95,lz);g.add(lamp);
  const bg=new T.ConeGeometry(.6,4,12,1,true);bg.translate(0,2,0);bg.rotateZ(-Math.PI/2);const beam=new T.Mesh(bg,new T.MeshBasicMaterial({color:lin(0xfff2b0),transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
  beam.position.set(lx,3.95,lz);g.add(beam);
  /* decoration: palms, striped umbrellas, starfish */
  const palm=mergeG([...[0,1,2,3].map(i=>[new T.CylinderGeometry(.09-i*.008,.11-i*.008,.5,6),i%2?0x9a7048:0x8a6340,M4(i*.05,.25+i*.48,0,1,1,1,0,0,-.1)]),
    ...[0,1,2,3,4,5].map(i=>[new T.SphereGeometry(1,7,4),i%2?0x3f9a48:0x56b04d,leafM(.2,1.95,0,i*1.05,.35,.55,.16)]),[new T.SphereGeometry(.09,6,5),0x7a5236,M4(.12,1.85,.08)],[new T.SphereGeometry(.09,6,5),0x7a5236,M4(.28,1.85,-.06)]]);
  const umb=mergeG([[new T.CylinderGeometry(.025,.025,1.1,5),0xffffff,M4(0,.55,0)],...[0,1,2,3,4,5,6,7].map(i=>[new T.ConeGeometry(.6,.3,8,1,true,i*Math.PI/4,Math.PI/4),i%2?0xffffff:[0xff6b6b,0x4aa3ff][i>>2&1],M4(0,1.15,0)])]);
  const star=mergeG([0,1,2,3,4].map(i=>[new T.ConeGeometry(.06,.22,4),0xff8a5c,M4(Math.sin(i*1.257)*.1,.03,Math.cos(i*1.257)*.1,1,1,1,Math.PI/2,i*1.257,0)]));
  const L2=[[],[],[]];for(const[x,z,rr,a]of ring(Math.round(W*1.4),[[lx,lz,2]]))L2[rr<.45?0:rr<.7?1:2].push([x,0,z,a*3,1+rr*.4,1+rr*.4,jit()]);
  inst(palm,L2[0]);inst(umb,L2[1]);inst(star,L2[2]);
  /* waves: a foam ring that breathes in and out around the island */
  const foam=new T.Mesh(new T.RingGeometry(W*.92,W*1.0,48),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false}));foam.rotation.x=-Math.PI/2;foam.position.y=-.5;g.add(foam);
  D.anim.push(t=>{beam.rotation.y=t/1400;const k=1+Math.sin(t/900)*.025;foam.scale.set(k,k,1);foam.material.opacity=.45+Math.sin(t/900)*.25;lamp.material.opacity=.7+Math.sin(t/350)*.2});
 }
};

/* trap look per scene; hidden ones stay invisible until you stand next to them */
function trapObj(scn,key){const T=D.T,g=new T.Group(),lin=c=>new T.Color(c).convertSRGBToLinear(),inner=new T.Group();g.add(inner);
  const disc=(tx,r=.5,y=.08)=>{const d=new T.Mesh(new T.CircleGeometry(r,28),new T.MeshStandardMaterial({map:tx,transparent:true,depthWrite:false,roughness:1}));d.rotation.x=-Math.PI/2;d.position.y=y;inner.add(d);return d};
  const rim=(c,r=.43,y=.08)=>{const m=new T.Mesh(new T.TorusGeometry(r,.035,4,24),new T.MeshStandardMaterial({color:lin(c),roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=y;inner.add(m);return m};
  const sm=(c,o2={})=>new T.MeshStandardMaterial(Object.assign({color:lin(c),roughness:.9},o2));
  if(scn==="jungle"){const d=disc(swirlTex("qsand","#6e4a24","#d9a65a","#f1d08a","#7a4f26"));rim(0xf6e2a8);D.anim.push(t=>{d.rotation.z=t/700})}
  else if(scn==="beach"){const d=disc(swirlTex("whirl","#0f5a8a","#3aa8d8","#9fe2f2","#e8fbff"));rim(0xffffff);D.anim.push(t=>{d.rotation.z=-t/450})}
  else if(scn==="canyon"){const tx=cvTex("rcrack",128,128,(x)=>{const gr=x.createRadialGradient(64,64,0,64,64,60);gr.addColorStop(0,"rgba(80,40,20,.55)");gr.addColorStop(1,"rgba(80,40,20,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
      x.strokeStyle="#e0452b";x.lineWidth=7;x.setLineDash([14,10]);x.beginPath();x.arc(64,64,55,0,7);x.stroke();x.setLineDash([]);
      x.strokeStyle="#5a2c16";x.lineCap="round";for(let k=0;k<4;k++){let px=64,py=64,a=k*1.6+.3,w=5;x.beginPath();x.moveTo(px,py);for(let s=0;s<4;s++){a+=(Math.sin(k*7+s*3))*.5;px+=Math.cos(a)*13;py+=Math.sin(a)*13;x.lineTo(px,py)}x.lineWidth=w;x.stroke()}});
    const d=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:tx,transparent:true,depthWrite:false,roughness:1}));d.rotation.x=-Math.PI/2;d.position.y=.06;inner.add(d);
    /* small rocks hanging low over the spot, with a dark shadow under them */
    const rk=new T.Group();rk.position.y=.72;inner.add(rk);
    [[0,0,0,.2,0x9a6a4a],[.19,.05,.07,.14,0xb07a55],[-.17,.08,-.05,.13,0x8a5a3e]].forEach(([x,y,z,r,c])=>{const m=new T.Mesh(new T.DodecahedronGeometry(r,0),sm(c,{flatShading:true}));m.position.set(x,y,z);rk.add(m)});
    const sh=new T.Mesh(new T.CircleGeometry(.3,20),new T.MeshBasicMaterial({color:0x3a1d12,transparent:true,opacity:.45,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=.065;inner.add(sh);
    D.anim.push(t=>{rk.rotation.y=t/1300;rk.position.y=.72+Math.sin(t/260)*.05;rk.rotation.z=Math.sin(t/180)*.08;sh.scale.setScalar(.9+Math.sin(t/260)*.1)})}
  else if(scn==="snow"){const tx=cvTex("slide",64,64,(x)=>{const gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,"#ffffff");gr.addColorStop(1,"#bfe0ff");x.fillStyle=gr;x.fillRect(0,0,64,64);x.strokeStyle="#2f7ad0";x.lineWidth=6;x.lineCap="round";x.lineJoin="round";
      for(const y of[10,30,50]){x.beginPath();x.moveTo(16,y);x.lineTo(32,y+10);x.lineTo(48,y);x.stroke()}},1);
    const ramp=new T.Mesh(new T.BoxGeometry(.84,.06,.84),sm(0xffffff,{map:tx}));ramp.position.set(0,.14,0);ramp.rotation.x=.28;inner.add(ramp);
    const mound=new T.Mesh(new T.SphereGeometry(.42,12,6,0,Math.PI*2,0,Math.PI/2),sm(0xf6faff));mound.scale.set(1,.42,.5);mound.position.set(0,.02,-.38);inner.add(mound);
    D.anim.push(t=>{tx.offset.y=(t/900)%1})}
  else if(scn==="castle"){const tx=cvTex("trapdoor",64,64,(x)=>{x.fillStyle="#3a2a22";x.fillRect(0,0,64,64);for(let i=0;i<4;i++){x.fillStyle=i%2?"#9a6a3e":"#b07a48";x.fillRect(5+i*14,5,12,54)}x.fillStyle="#4a4a56";x.fillRect(5,14,54,6);x.fillRect(5,44,54,6);
      x.fillStyle="#c9c9d6";for(const[a,b]of[[10,17],[54,17],[10,47],[54,47]]){x.beginPath();x.arc(a,b,2.5,0,7);x.fill()}x.strokeStyle="#ffd94a";x.lineWidth=3;x.beginPath();x.arc(32,32,7,0,7);x.stroke()});
    const sl=new T.Mesh(new T.BoxGeometry(.88,.07,.88),sm(0xffffff,{map:tx}));sl.position.y=.05;inner.add(sl);D.anim.push(t=>{sl.rotation.z=Math.sin(t/260)*.07})}
  else if(scn==="mushroom"){const goo=new T.Mesh(new T.IcosahedronGeometry(.42,1),sm(0xb6e04a,{emissive:lin(0x4a7a10),emissiveIntensity:.3,roughness:.3}));goo.scale.set(1,.12,1);goo.position.y=.06;inner.add(goo);
    const bs=[[.15,.1,.18],[-.18,.04,.14],[.02,-.2,.12]].map(([x,z,r])=>{const b=new T.Mesh(new T.SphereGeometry(r,10,6),sm(0xd8f47a,{emissive:lin(0x6a9a20),emissiveIntensity:.3,roughness:.2}));b.position.set(x,.1,z);inner.add(b);return b});
    D.anim.push(t=>{bs.forEach((b,i)=>{const k=.6+.4*Math.abs(Math.sin(t/400+i*2));b.scale.setScalar(k)});goo.scale.set(1+Math.sin(t/500)*.04,.12,1+Math.cos(t/500)*.04)})}
  else if(scn==="volcano"){rim(0x2a2220,.32,.06);const c=new T.Mesh(new T.CircleGeometry(.3,18),new T.MeshStandardMaterial({color:lin(0xff7a1a),emissive:lin(0xff5a00),emissiveIntensity:.9}));c.rotation.x=-Math.PI/2;c.position.y=.055;inner.add(c);
    const ring2=new T.Mesh(new T.CylinderGeometry(.42,.48,.12,12,1,true),sm(0x3a3438,{side:T.DoubleSide,flatShading:true}));ring2.position.y=.06;inner.add(ring2);
    const ss=[0,1,2].map(i=>{const s=new T.Sprite(new T.SpriteMaterial({map:puffTex(),color:0xffffff,transparent:true,depthWrite:false}));inner.add(s);return s});
    D.anim.push(t=>{ss.forEach((s,i)=>{const p=((t/1400)+i/3)%1;s.position.set(Math.sin(i*2+p*3)*.08,.15+p*1.1,0);const k=.25+p*.55;s.scale.set(k,k,1);s.material.opacity=.9*(1-p)})})}
  else{const tx=cvTex("flip",64,64,(x)=>{x.fillStyle="#3a3350";x.fillRect(0,0,64,64);x.fillStyle="#e7b9a6";x.fillRect(5,5,54,54);x.strokeStyle="#9c6b5a";x.lineWidth=3;x.beginPath();x.moveTo(5,32);x.lineTo(59,32);x.stroke();
      x.fillStyle="#6b4a5a";for(const hx of[14,50]){x.beginPath();x.arc(hx,32,4.5,0,7);x.fill()}x.strokeStyle="#c48874";x.lineWidth=3;x.beginPath();x.arc(32,32,13,3.6,5.8);x.stroke();x.beginPath();x.arc(32,32,13,.5,2.7);x.stroke()});
    const sl=new T.Mesh(new T.BoxGeometry(.9,.07,.9),new T.MeshStandardMaterial({map:tx,roughness:.8}));sl.position.y=.04;inner.add(sl);
    D.anim.push(t=>{sl.rotation.x=Math.sin(t/240)*.06;sl.position.y=.05+Math.abs(Math.sin(t/240))*.02})}
  const bang=new T.Sprite(new T.SpriteMaterial({map:bangTex(),transparent:true,depthTest:false}));bang.renderOrder=9;bang.scale.set(.42,.42,1);bang.center.set(.5,0);bang.position.set(.32,.55,0);bang.visible=false;g.add(bang);g.userData.bang=bang;
  return g}
function vineObj(){const T=D.T,g=new T.Group(),sw=new T.Group();sw.position.y=1.15;g.add(sw);const p=[[new T.CylinderGeometry(.1,.11,1.4,7),0x7a5236,M4(0,0,0,1,1,1,0,0,Math.PI/2)],[new T.IcosahedronGeometry(.2,0),0x3a9146,M4(-.62,.02,0)],[new T.IcosahedronGeometry(.19,0),0x3a9146,M4(.62,.03,0)]];
  for(let i=0;i<11;i++){const x=-.52+i*.104,l=.85+((i*37)%5)*.05;p.push([new T.CylinderGeometry(.04,.04,l,4),i%2?0x2f7d3e:0x3f9a48,M4(x,-l/2,((i%3)-1)*.07)]);
    for(let j=0;j<4;j++)p.push([new T.SphereGeometry(1,6,4),j%2?0x6cbf55:0x4fa64c,M4(x+(j%2?.07:-.07),-.12-j*l/4.2,((i%3)-1)*.07,.12,.035,.17,0,j*1.3+i,1.2)])}
  p.push([new T.SphereGeometry(.11,6,5),0xff8fa3,M4(-.22,-.05,.08)],[new T.SphereGeometry(.1,6,5),0xffd94a,M4(.3,-.04,-.08)],[new T.SphereGeometry(.1,6,5),0xff8fa3,M4(.05,-.4,.1)]);
  const m=new T.Mesh(mergeG(p),new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9}));sw.add(m);D.anim.push(t=>{sw.rotation.x=Math.sin(t/650)*.07});return g}
/* hidden traps show up once you stand right next to them */
function revealTraps(){if(!M||!M.trap)return;let hit="";
  for(const[k,tr]of Object.entries(M.trap)){if(tr.seen||M.things[k]!=="x")continue;const[x,y]=k.split(",").map(Number);if(Math.abs(x-M.px)+Math.abs(y-M.py)<=1){tr.seen=true;hit=k;showTrap(k,true)}}
  if(hit)toast(`發現藏起來的${TRAP_TXT[M.scn][0]}！`)}
function showTrap(k,pop){if(!D||!D.things||!D.things[k])return;const e=D.things[k],ob=e[0];if(ob.visible&&!pop)return;ob.visible=true;if(ob.userData.bang)ob.userData.bang.visible=true;e[3]=performance.now();D.dirty=true}
/* wrong answer on a trap: walk back along the path you came, stopping before monsters / chests / other traps */
function retreat(n){M.busy=1;const m0=M;let k=0;const step=()=>{if(mode!=="maze"||M!==m0){m0.busy=0;return}const c=M.trail&&M.trail[M.trail.length-1],th=c&&M.things[c[0]+","+c[1]];
    if(k>=n||!c||th){M.busy=0;revealTraps();hud();if(k)toast(`被${TRAP_TXT[M.scn]?.[0]||"陷阱"}推回 ${k} 格`);return}
    M.trail.pop();M.px=c[0];M.py=c[1];k++;bump=performance.now()+150;sfx("step");setTimeout(step,230)};setTimeout(step,200)}
/* ==================== js/3d-render.js ==================== */
/* 鏡頭（跟隨、看全圖）、預先編譯、建 3D 迷宮、每幀繪製 */
/* camera: follow pose, whole-map pose, and the blend between them (intro pan on arrival, "看全圖" button) */
/* compile the shader kinds the scenes use, a few per idle tick, so the first island does not stall on shader compiles */
function prewarm3d(){if(!init3d()||D.warmed)return;D.warmed=1;const T=D.T,box=()=>new T.BoxGeometry(.1,.1,.1),vc=()=>{const g=box(),n=g.attributes.position.count;g.setAttribute("color",new T.BufferAttribute(new Float32Array(n*3).fill(1),3));return g};
  const tx=glowTex(),S=T.MeshStandardMaterial,mk=[],im=(g,m,c=true)=>{const o=new T.InstancedMesh(g,m,1);o.setMatrixAt(0,new T.Matrix4());if(c)o.setColorAt(0,new T.Color(1,1,1));return o};
  const add=f=>mk.push(f);
  add(()=>im(vc(),new S({vertexColors:true,flatShading:true})));add(()=>im(vc(),new S({vertexColors:true}),false));add(()=>new T.Mesh(vc(),new S({vertexColors:true,flatShading:true})));
  add(()=>new T.Mesh(box(),new S()));add(()=>im(box(),new S()));add(()=>new T.Mesh(box(),new S({map:tx})));add(()=>im(box(),new S({map:tx})));
  add(()=>im(box(),new S({map:tx,emissiveMap:tx}),false));add(()=>new T.Mesh(box(),new S({map:tx,emissiveMap:tx})));add(()=>new T.Mesh(box(),new S({side:T.DoubleSide})));
  add(()=>new T.Mesh(box(),new S({side:T.DoubleSide,flatShading:true})));add(()=>new T.Mesh(box(),new S({flatShading:true})));add(()=>im(box(),new S(),false));
  add(()=>new T.Points(box(),new T.PointsMaterial({map:tx,transparent:true})));add(()=>new T.Sprite(new T.SpriteMaterial({map:tx})));add(()=>new T.Mesh(box(),new T.MeshBasicMaterial({transparent:true})));
  add(()=>new T.Mesh(box(),new T.MeshBasicMaterial({side:T.DoubleSide})));
  const grp=new T.Group();let i=0;const step=()=>{if(mode==="maze"&&D.grp||i>=mk.length){D.S.remove(grp);return}while(grp.children.length)grp.remove(grp.children[0]);for(let k=0;k<3&&i<mk.length;k++)grp.add(mk[i++]());D.S.add(grp);try{const cam=D.wcam||(D.wcam=new T.PerspectiveCamera(50,1,.01,10));cam.position.set(0,0,.6);cam.lookAt(0,0,0);D.R.shadowMap.needsUpdate=true;D.R.render(D.S,cam)}catch{}D.S.remove(grp);setTimeout(step,40)};setTimeout(step,80)}
function camPoses(){const C=D.C,o=D.o,W=M.W,a=C.aspect,top=M.scn==="tower"&&floorH(M.px,M.py)>=2*TIER_H-.01;
  const far=(a<1?1.4:1)*(M.scn==="tower"?(top?1.3:1.1):1),lz=top?1.1:.4;
  const fp=[D.cx,8.2*far+D.vh,D.cz+5.4*far],fl=[D.cx,D.vh,D.cz-lz];
  const vf=Math.tan(21*Math.PI/180),hf=vf*a,R=W*.5+1.2,d=Math.max(R*1.06/vf,R*1.06/hf),ol=[0,0,-W*.09-.6],dir=[0,.86,.51];
  return[fp,fl,[ol[0]+dir[0]*d,ol[1]+dir[1]*d,ol[2]+dir[2]*d],ol]}
function mapView(on){if(!D||!D.grp||mode!=="maze")return;D.ovOn=on;D.ovUntil=on?performance.now()+3000:0;D.dirty=true;hud()}
function build3d(){
  if(!init3d())return;const{T,S,R}=D;if(D.grp){S.remove(D.grp);D.grp.traverse(m=>{if(m.geometry)m.geometry.dispose()})} /* materials are not disposed: that keeps their compiled shaders, so the next island opens faster */
  if(!D.ro&&window.ResizeObserver){D.ro=new ResizeObserver(()=>{D.sizeDirty=true;D.dirty=true});D.ro.observe($("scr"))}D.sizeDirty=true;D.dirty=true;const g=new T.Group();D.grp=g;S.add(g);
  const W=M.W,o=-(W-1)/2;D.o=o;const rnd=(a,b)=>a+Math.random()*(b-a);
  const lin=c=>new T.Color(c).convertSRGBToLinear();const std=(c,o2={})=>{const m=new T.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o2));m.color=lin(c);if(o2.emissive)m.emissive=lin(o2.emissive);return m};
  /* water + island */
  const TH=ISLE[M.isl]||ISLE.A,scn=M.scn||"";D.anim=[];D.onTheme=[];D.vh=floorH(M.px,M.py);
  /* arriving on a scene island: start on the whole map for a moment, then glide down to the pet (tap to skip) */
  D.ovOn=false;D.ovUntil=0;D.bl=scn?1:0;D.introUntil=scn?performance.now()+700:0;D.lastT=0;
  if(scn)buildScene(scn,{T,g,std,lin,rnd,o,W});else{
  const water=new T.Mesh(new T.CircleGeometry(W*1.6,48),std(0x7cc9de,{roughness:.35}));water.rotation.x=-Math.PI/2;water.position.y=-.55;water.receiveShadow=true;g.add(water);
  const isl=new T.Mesh(new T.CylinderGeometry(W*.82,W*.9,.9,40,1),std(TH[1]));isl.position.y=-.47;isl.receiveShadow=true;g.add(isl);
  const sand=new T.Mesh(new T.CylinderGeometry(W*.9,W*.96,.5,40,1),std(0xf0dcaa));sand.position.y=-.72;g.add(sand);
  /* path floor */
  const path=new T.Mesh(rbox(W-.2,.12,W-.2,.05,2),std(TH[2]));path.position.y=-.04;path.receiveShadow=true;g.add(path);
  /* hedges: rounded boxes, one InstancedMesh, slight colour variety */
  let n=0;for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(M.g[y][x])n++;
  const hedge=new T.InstancedMesh(rbox(1,.62,1,.16),std(0xffffff),n);hedge.castShadow=hedge.receiveShadow=true;
  const mt=new T.Matrix4(),col=new T.Color();let i=0;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(M.g[y][x]){mt.makeTranslation(o+x,.31,o+y);hedge.setMatrixAt(i,mt);col.setHSL(TH[3]+rnd(-.02,.02),M.isl==="Z"?.6:.45,(M.isl==="Z"?.45:.38)+rnd(-.04,.04)).convertSRGBToLinear();hedge.setColorAt(i,col);i++}
  g.add(hedge);
  /* decoration around the maze: depends on the island */
  {const kind=TH[4],hue=TH[5],nt=Math.round(W*1.4),q=new T.Quaternion(),sc=new T.Vector3(),pos=new T.Vector3(),up=new T.Vector3(0,1,0);
   const parts={tree:[[new T.CylinderGeometry(.08,.12,.5,6),0x8a5a3a,.25,false],[new T.IcosahedronGeometry(.42,0),null,.75,true]],
     pine:[[new T.CylinderGeometry(.07,.1,.4,6),0x7a4f30,.2,false],[new T.ConeGeometry(.42,1.1,7),null,.85,true]],
     house:[[new T.BoxGeometry(.7,.55,.7),0xfbf3e4,.28,false],[new T.ConeGeometry(.6,.45,4),null,.78,true]],
     mushroom:[[new T.CylinderGeometry(.13,.17,.6,8),0xfbf3e4,.3,false],[new T.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI/2),null,.58,true]],
     rock:[[new T.DodecahedronGeometry(.36,0),null,.2,true]],
     crystal:[[new T.OctahedronGeometry(.28,0),null,.5,true]]}[kind];
   for(const[geo,colr,yy,tint]of parts){const mat=std(colr||0xffffff,kind==="crystal"?{flatShading:true,emissive:0x222222}:{flatShading:true});const im=new T.InstancedMesh(geo,mat,nt);im.castShadow=true;
     for(let k=0;k<nt;k++){const r0=Math.sin(k*12.9898)*43758.5453,rr=r0-Math.floor(r0),a=k/nt*Math.PI*2+(rr-.5)*.2,r=W*.5+1+rr*W*.22,x=Math.cos(a)*r,z=Math.sin(a)*r,s=.8+((k*7)%5)/10;
       const sy=kind==="crystal"?s*2:kind==="house"&&yy>.5?s*1:s;q.setFromAxisAngle(up,kind==="house"?Math.PI/4+a:a*3);mt.compose(pos.set(x,yy*s,z),q,sc.set(s,sy,s));im.setMatrixAt(k,mt);
       if(tint){if(kind==="rock")col.setHSL(hue,.12,.55+rr*.12);else col.setHSL(hue+(rr-.5)*.08,kind==="crystal"?.65:.55,kind==="house"?.5:.4+rr*.1);col.convertSRGBToLinear();im.setColorAt(k,col)}}
     g.add(im)}}
  }
  /* exit: floating star with a glow disc */
  const star=new T.Mesh(new T.OctahedronGeometry(.3),std(0xffd94a,{emissive:0xffb000,emissiveIntensity:.6,roughness:.4,flatShading:true}));star.position.set(o+M.ex,.6+floorH(M.ex,M.ey),o+M.ey);star.castShadow=true;g.add(star);D.star=star;
  const glow=new T.Mesh(new T.CircleGeometry(.42,24),new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.55,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.set(o+M.ex,.04+floorH(M.ex,M.ey),o+M.ey);g.add(glow);
  /* paper stickers */
  D.things={};for(const[k,v]of Object.entries(M.things)){const[x,y]=k.split(",").map(Number),fh=floorH(x,y);
    if(v==="x"||v==="v"){const ob=v==="x"?trapObj(scn,k):vineObj();ob.position.set(o+x,fh,o+y);g.add(ob);D.things[k]=[ob,null,0,0];if(v==="x"&&M.trap&&M.trap[k]&&!M.trap[k].seen)ob.visible=false;continue}
    const mi=M.mon&&M.mon[k],s=spr(mi&&(v==="m"||v==="M")?monKey(mi,v==="M"):v==="m"?"monster|"+TH[7]:v==="M"?"monster2|"+TH[7]:v==="q"?"qmark":"chest",v==="m"?1.2:v==="M"?1.6:v==="q"?.95:1.05);s.position.set(o+x,.04+fh,o+y);s.userData.y0=.04+fh;const b=blob(.3);b.position.set(o+x,.03+fh,o+y);g.add(s,b);D.things[k]=[s,b,0,0]}
  if(M.boss>0||!M.awake&&!M.cleared){const bk=bossKey(M.isl,M.bossEl),bs=spr(bk,M.isl==="Z"?2.7:2.1);if(!M.awake)bs.material.map=tex(bk,true);bs.position.set(o+M.ex,.04+floorH(M.ex,M.ey),o+M.ey);bs.userData.y0=bs.position.y;const bb=blob(.5);bb.position.set(o+M.ex,.03+floorH(M.ex,M.ey),o+M.ey);g.add(bs,bb);D.things.boss=[bs,bb,0,0];star.visible=false}
  const pk=dressKey(curKey(),wearMods());D.pet=spr(pk,1.55);D.petK=pk;D.petB=blob(.32);g.add(D.pet,D.petB);D.vx=M.px;D.vy=M.py;
  D.sun.position.set(-W*.35,14,W*.45);D.sun.target.position.set(0,0,0);Object.assign(D.sun.shadow.camera,{left:-W,right:W,top:W,bottom:-W});D.sun.shadow.camera.updateProjectionMatrix();
  R.shadowMap.needsUpdate=true; /* shadows rendered once: the scene does not move */
  const r=$("scr").getBoundingClientRect();R.setSize(r.width,r.height,false);D.C.aspect=r.width/r.height;D.C.updateProjectionMatrix();
  D.cx=o+M.px;D.cz=o+M.py;sceneLight();
}
function thingGone(key){if(!D||!D.things||!D.things[key])return;D.things[key][2]=performance.now();if(key==="boss"&&D.star)D.star.visible=true}
function render3d(t){
  const{T,R,C,S}=D,o=D.o;
  const now=performance.now();if(D.ovOn&&now>D.ovUntil){D.ovOn=false;hud()}const bt=D.ov||D.ovOn||now<(D.introUntil||0)?1:0;
  const covered=!$("gov").hidden&&D.drawn&&!D.dirty,moving=Math.abs((D.bl||0)-bt)>.001||Math.abs(M.px-D.vx)+Math.abs(M.py-D.vy)>.01||Math.abs(o+D.vx-D.cx)+Math.abs(o+D.vy-D.cz)>.02||bump>t||Object.values(D.things).some(x=>x[2]||x[3]&&t-x[3]<500);
  if(covered||(!moving&&!D.dirty&&t-(D.last||0)<80))return;D.last=t;D.dirty=false;D.drawn=true;
  if(D.sizeDirty){const r=$("scr").getBoundingClientRect();R.setSize(r.width,r.height,false);C.aspect=r.width/r.height;C.updateProjectionMatrix();D.sizeDirty=false}
  D.vx+=(M.px-D.vx)*.25;D.vy+=(M.py-D.vy)*.25;D.vh=(D.vh||0)+(floorH(M.px,M.py)-(D.vh||0))*.25;
  const sh=bump>t?Math.sin(t/20)*.06:0,hop=Math.abs(Math.sin(t/220))*.06;
  D.pet.position.set(o+D.vx+sh,hop+D.vh,o+D.vy);D.petB.position.set(o+D.vx,.01+D.vh,o+D.vy);
  D.pet.material.map=tex(D.petK,blinkNow(t));
  for(const[k,e]of Object.entries(D.things)){const[s,b,gone,pop]=e;
    if(gone){const p=(t-gone)/400;if(p>=1){D.grp.remove(s);if(b)D.grp.remove(b);delete D.things[k];continue}
      if(s.isSprite){s.scale.setScalar(1.05*(1-p));s.material.opacity=1-p}else s.scale.setScalar(Math.max(.001,1-p))}
    else if(pop&&!s.isSprite){const p=Math.min(1,(t-pop)/450);s.scale.setScalar(p<1?1+Math.sin(p*Math.PI)*.35-(1-p)*.6:1)}
    else if(M.things[k]==="m"||M.things[k]==="M"||k==="boss"&&M.awake)s.position.y=(s.userData.y0||.04)+Math.abs(Math.sin(t/300+s.position.x))*.08}
  D.star.rotation.y=t/600;D.star.position.y=.55+floorH(M.ex,M.ey)+Math.sin(t/400)*.08;
  if(D.anim)for(const f of D.anim)f(t);
  D.cx+=(o+D.vx-D.cx)*.08;D.cz+=(o+D.vy-D.cz)*.08;
  {const dt=Math.min(100,t-(D.lastT||t));D.lastT=t;D.bl=bt>D.bl?Math.min(1,D.bl+dt/650):Math.max(0,D.bl-dt/650);
   const k=D.bl*D.bl*(3-2*D.bl),[fp,fl,op,ol]=camPoses(),mx=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k),p=mx(fp,op),l=mx(fl,ol);
   if(D.fog0){S.fog.near=D.fog0[0]+(60-D.fog0[0])*k;S.fog.far=D.fog0[1]+(130-D.fog0[1])*k}C.position.set(...p);C.lookAt(...l)}
  R.render(S,C);
}

function drawHome(t){
  const g=gx.createLinearGradient(0,0,0,GH);g.addColorStop(0,"#bfe3f0");g.addColorStop(1,"#e8f6ec");gx.fillStyle=g;gx.fillRect(0,0,GW,GH);
  gx.fillStyle="#8fcf9c";gx.fillRect(0,GH*.72,GW,GH*.28);
  gx.fillStyle="#2f6b48";for(const tx of[GW*.12,GW*.88]){gx.beginPath();gx.moveTo(tx,GH*.3);gx.lineTo(tx-26,GH*.72);gx.lineTo(tx+26,GH*.72);gx.fill();gx.fillStyle="#f0c04a";gx.beginPath();gx.arc(tx,GH*.3,5,0,7);gx.fill();gx.fillStyle="#2f6b48"}
  gx.fillStyle="#fff";for(let i=0;i<14;i++){const sx=(i*97+t/40)%GW,sy=(i*53+t/25)%(GH*.7);gx.beginPath();gx.arc(sx,sy,2,0,7);gx.fill()}
  const s=Math.min(2.6,(GH/150))*(0.85+Math.min(plevel(),8)*.05);
  drawPet(GW/2+Math.sin(t/1400)*GW*.12,GH*.74-10*s,s,t,G.full>30);
  if(G.full<=30){gx.fillStyle="#fff";rr(GW/2+30,GH*.25,120,30,12);gx.fill();gx.fillStyle="#1c2a23";gx.font="600 14px 'Noto Sans TC',sans-serif";gx.fillText("肚子好餓…",GW/2+44,GH*.25+20)}
}
/* maze */
function drawMaze(t){
  gx.fillStyle="#24372d";gx.fillRect(0,0,GW,GH);
  const c=Math.floor(Math.min(GW,GH)/M.W*.98),ox=(GW-c*M.W)/2,oy=(GH-c*M.W)/2;
  for(let y=0;y<M.W;y++)for(let x=0;x<M.W;x++){const X=ox+x*c,Y=oy+y*c;
    if(M.g[y][x]){gx.fillStyle="#3f6b52";gx.fillRect(X,Y,c,c);gx.fillStyle="#f4f7f2";gx.fillRect(X,Y,c,Math.max(2,c*.22))}
    else{gx.fillStyle=(x+y)%2?"#e9e2c8":"#efe9d2";gx.fillRect(X,Y,c,c)}}
  const cx=(x)=>ox+x*c+c/2,cy=(y)=>oy+y*c+c/2;
  gx.font=`${Math.floor(c*.7)}px sans-serif`;
  /* exit */gx.fillStyle="#f0c04a";gx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+t/900,r=i%2?c*.18:c*.42;gx.lineTo(cx(M.ex)+Math.cos(a)*r,cy(M.ey)+Math.sin(a)*r)}gx.fill();
  for(const[k,v]of Object.entries(M.things)){const[x,y]=k.split(",").map(Number),X=cx(x),Y=cy(y);
    if(v==="q"){gx.fillStyle="#ffd94a";rr(X-c*.3,Y-c*.3,c*.6,c*.6,4);gx.fill();gx.fillStyle="#3a2c33";gx.fillText("?",X-c*.18,Y+c*.24)}
    else if(v==="x"){if(M.trap&&M.trap[k]&&!M.trap[k].seen)continue;gx.fillStyle="#c9954f";gx.beginPath();gx.arc(X,Y,c*.36,0,7);gx.fill();gx.strokeStyle="#6e4a24";gx.lineWidth=Math.max(1,c*.06);gx.beginPath();for(let a=0;a<9;a+=.3)gx.lineTo(X+Math.cos(a)*a*c*.035,Y+Math.sin(a)*a*c*.035);gx.stroke()}
    else if(v==="v"){gx.strokeStyle="#3f8f3a";gx.lineWidth=Math.max(2,c*.08);for(let i=-2;i<=2;i++){gx.beginPath();gx.moveTo(X+i*c*.16,Y-c*.4);gx.lineTo(X+i*c*.16,Y+c*.3);gx.stroke()}}
    else if(v==="c"){gx.fillStyle="#9b5d2e";rr(X-c*.32,Y-c*.22,c*.64,c*.46,3);gx.fill();gx.fillStyle="#f0c04a";gx.fillRect(X-c*.32,Y-c*.06,c*.64,c*.08);gx.fillRect(X-c*.05,Y-c*.1,c*.1,c*.16)}
    else{const b=Math.sin(t/300+x)*c*.05;gx.fillStyle="#7b5cc4";gx.beginPath();gx.ellipse(X,Y+b,c*.36,c*.3,0,0,7);gx.fill();gx.fillStyle="#fff";for(const e of[-1,1]){gx.beginPath();gx.arc(X+e*c*.12,Y+b-c*.04,c*.08,0,7);gx.fill()}
      gx.fillStyle="#1d1d1d";for(const e of[-1,1]){gx.beginPath();gx.arc(X+e*c*.12,Y+b-c*.03,c*.04,0,7);gx.fill()}
      gx.strokeStyle="#1d1d1d";gx.lineWidth=Math.max(1,c*.05);for(const e of[-1,1]){gx.beginPath();gx.moveTo(X+e*c*.2,Y+b-c*.2);gx.lineTo(X+e*c*.05,Y+b-c*.13);gx.stroke()}}}
  const sh=bump>t?Math.sin(t/20)*c*.08:0;
  drawPet(cx(M.px)+sh,cy(M.py)+c*.1,c/60,t,true);
}
let lastHome=0,lastToast=0,loopErr=0;
function frame(t){requestAnimationFrame(frame);if($("game").hidden)return;
  try{const use3d=mode==="maze"&&M&&D&&D.grp;if(D&&D.R){const v=use3d?"visible":"hidden";if(D.R.domElement.style.visibility!==v)D.R.domElement.style.visibility=v}
    const toastOn=toastT>Date.now();
    if(use3d){render3d(t);if(toastOn||lastToast){gx.clearRect(0,0,GW,GH);lastToast=toastOn}}
    else{if(t-lastHome<33)return;lastHome=t;gx.clearRect(0,0,GW,GH);if(mode==="maze"&&M)drawMaze(t);else drawHome(t)}
    if(toastOn){gx.font="700 15px 'Noto Sans TC',sans-serif";const w=gx.measureText(toastMsg).width+28;gx.fillStyle="#fffdf7";rr(GW/2-w/2,50,w,30,15);gx.fill();gx.fillStyle="#1c2a23";gx.fillText(toastMsg,GW/2-w/2+14,70)}
  }catch(e){if(!loopErr++)showErr("畫面",e)}}
requestAnimationFrame(frame);

/* ==================== js/game.js ==================== */
/* 對話框、選寵物、商店、挑字（偏向沒考過的字）、島嶼與屬性、每日任務、衣櫃 */
/* overlays */
function overlay(html,tall){$("gov").innerHTML=`<div class="gbox">${html}</div>`;$("gov").hidden=false;$("scr").classList.add("big");$("scr").classList.toggle("tall",!!tall)}
function closeOv(){$("gov").hidden=true;$("gov").innerHTML="";$("scr").classList.remove("big","tall");
  try{document.activeElement&&document.activeElement.blur&&document.activeElement.blur()}catch{}
  setTimeout(()=>{if($("game").hidden)return;const r=$("gband").getBoundingClientRect(),vh=(window.visualViewport&&visualViewport.height)||innerHeight;if(r.top<0||r.bottom>vh)$("gband").scrollIntoView({block:r.height>vh?"start":"center",behavior:"smooth"})},250)}
function petList(){const out=[...OLD5],seen=new Set(out),ord=Object.keys(PET_INFO);
  G.pets.filter(validPetKey).sort((a,b)=>{const[x,xe]=a.split("@"),[y,ye]=b.split("@");return petStar(y)-petStar(x)||ord.indexOf(x)-ord.indexOf(y)||elKeys.indexOf(xe)-elKeys.indexOf(ye)}).forEach(k=>{if(!seen.has(k)){seen.add(k);out.push(k)}});return out}
function pickPet(){
  let k=curKey();const list=petList();
  overlay(`<h3>選一隻寵物</h3><input id="pName" maxlength="8" placeholder="幫牠取名字" value="${esc(G.name)}" autocomplete="off"><div class="row"><button class="gbtn" id="pOk">就是牠了</button>${G.pet?'<button class="gbtn lt" id="pX">先不換</button>':""}</div>
   <p class="note" style="margin:0">原本的 5 隻原色永遠免費；抽到的寵物也會出現在這裡。</p>
   <div class="shop pets">${list.map(id=>{const[b,e]=id.split("@"),el=e?ELEM_INFO[e]:null;return `<button data-k="${id}" aria-pressed="${id===k}"><canvas class="mini" width="120" height="96"></canvas><b>${PETS[b][0]}</b><span class="pst">${stars(petStar(b))}</span><span class="pel">${el?`<i class="dot" style="background:${el[1]}"></i>${el[0]}屬性`:"原色（免費）"}</span></button>`}).join("")}</div>`,true);
  const minis=()=>{const keep=gx;document.querySelectorAll("#gov [data-k]").forEach(b=>{const cv=b.querySelector("canvas");if(!cv)return;gx=cv.getContext("2d");gx.clearRect(0,0,120,96);drawPet(60,62,1.3,0,true,b.dataset.k)});gx=keep};
  whenLoaded(list.map(id=>dressKey(id,wearMods())),()=>{if(document.querySelector("#gov canvas.mini"))minis()});
  minis();
  $("gov").onclick=e=>{const b=e.target.closest("[data-k]");if(b){k=b.dataset.k;document.querySelectorAll("#gov [data-k]").forEach(x=>x.setAttribute("aria-pressed",x===b))}
    if(e.target.id==="pX"){closeOv();$("gov").onclick=null}
    if(e.target.id==="pOk"){const[p,el]=k.split("@");G.pet=p;G.el=el||"";G.name=$("pName").value.trim().slice(0,8);gsave();closeOv();$("gov").onclick=null;hud()}};
}
function shop(tab="food"){
  const tabs=`<div class="row"><button class="gbtn ${tab==="food"?"":"lt"}" id="tbF">食物</button><button class="gbtn ${tab==="wear"?"":"lt"}" id="tbW">裝扮</button></div>`;
  if(tab==="food")overlay(`<h3>商店　你有 ${G.coins} 金幣</h3>${tabs}<div class="shop">${FOOD.map(([n,c,f],i)=>`<button data-f="${i}" ${G.coins<c?"disabled":""}><b>${n}</b>${c} 金幣<br>飽足 +${f}</button>`).join("")}</div>
  <p class="note" style="margin:0">吃東西會長大，等級 2、3、4 會學會新技能。</p><div class="row"><button class="gbtn lt" id="sX">關閉</button></div>`);
  else{const pk=curKey();
    overlay(`<h3>裝扮　你有 ${G.coins} 金幣</h3>${tabs}<div class="shop">${ALLITEMS.filter(it=>it[5]?G.own.includes(it[0]):(it[0]!=="crown"||anyWon())).map(([id,sl,nm,c,st])=>{const own=G.own.includes(id),on=G.wear[sl]===id,w=Object.assign({},G.wear,{[sl]:id});
      return `<button data-w="${id}" ${on?'style="border-color:#e0592a;border-width:3px"':""}><canvas class="mini" width="120" height="96" data-k="${pk}" data-m="${wearMods(w)}"></canvas><b>${nm}</b>${st?'<span class="pst">'+stars(st)+"</span>":""}${on?"穿著中":own?"已擁有":c+" 金幣"}</button>`}).join("")}</div>
    <div class="row"><button class="gbtn lt" id="sX">關閉</button></div>`);
    drawMinis();whenLoaded([...document.querySelectorAll("#gov canvas.mini")].map(c=>dressKey(c.dataset.k,c.dataset.m)),drawMinis)}
  $("gov").onclick=e=>{if(e.target.id==="tbF")return shop("food");if(e.target.id==="tbW")return shop("wear");
    const b=e.target.closest("[data-f]");if(b&&!b.disabled){const[n,c,f,x]=FOOD[b.dataset.f];G.coins-=c;G.full=Math.min(100,G.full+f);const lv=plevel();G.exp+=x;gsave();hud();closeOv();$("gov").onclick=null;
      const sk={2:"學會「偷看第一個字母 ⚡」",3:"學會「重擲骰子 ⚡」",4:"學會「嚇跑小怪物 ⚡」"}[plevel()];toast(plevel()>lv?`長大了！等級 ${plevel()}${sk?"，"+sk:""}`:`好吃的${n}！`)}
    const w=e.target.closest("[data-w]");if(w){const it=ALLITEMS.find(i=>i[0]===w.dataset.w),[id,sl,nm,c]=it;
      if(G.wear[sl]===id)G.wear[sl]="";else if(G.own.includes(id))G.wear[sl]=id;else if(G.coins>=c){G.coins-=c;G.own.push(id);G.wear[sl]=id;sfx("win");toast("買了"+nm+"！")}else{toast("金幣還不夠");return}
      gsave();hud();shop("wear")}
    if(e.target.id==="sX"){closeOv();$("gov").onclick=null}};
}
function findW(w){return W.find(x=>x.w===w)}
function pickLong(){const l=W.filter(x=>x.w.length>=8),p=l.length?l:[...W].sort((a,b)=>b.w.length-a.w.length).slice(0,5);return p[Math.floor(Math.random()*p.length)]}
let MASTC={};
function wordWeight(x,dex,miss,bonus){const e=MASTC[x.w];let w=!e?4:.12+Math.pow(1-mScore(e)/100,2)*3;if(miss.includes(x.w))w*=1.5;if(bonus.includes(x.g))w*=2;return w}
let recentPick=[],sinceNew=0;
function pickWord(g){MASTC=store.get("sp.mast",{});const pool=g?groupWords(g):W,dex=store.get("sp.dex",{}),miss=store.get("sp.miss",[]),bonus=dailyGroups(),keep=Math.min(8,Math.floor(pool.length/2));
  const fresh=pool.filter(x=>!MASTC[x.w]&&!recentPick.includes(x.w));
  if(fresh.length&&sinceNew>=2){const pick=fresh[Math.floor(Math.random()*fresh.length)];sinceNew=0;recentPick=[pick.w,...recentPick].slice(0,8);return pick}
  let ws=pool.map(x=>recentPick.slice(0,keep).includes(x.w)?0:wordWeight(x,dex,miss,bonus));let tot=ws.reduce((a,b)=>a+b,0);if(!tot){ws=pool.map(()=>1);tot=pool.length}let r=Math.random()*tot;
  let pick=pool[pool.length-1];for(let i=0;i<pool.length;i++){r-=ws[i];if(r<=0){pick=pool[i];break}}
  sinceNew=MASTC[pick.w]?sinceNew+1:0;recentPick=[pick.w,...recentPick].slice(0,8);return pick}
let lockT=0;
/* ---------- islands: one per word group, plus the final island ---------- */
const ISLE={A:["人物島",0x9ccf7a,0xf3e2b8,.37,"house",.03,"b5523b","c9876b"],B:["健康島",0xa8dcb0,0xf6efe0,.42,"tree",.38,"2f8f6b","6fb59a"],
 C:["美食島",0xb7d77a,0xf8e0c0,.27,"mushroom",.0,"d0663a","e39b6a"],D:["森林島",0x7fc46a,0xe9d9a8,.33,"pine",.32,"3d6b2f","7a9a5a"],
 E:["城市島",0xbfc7c2,0xe4e4e0,.45,"house",.58,"4a5566","8a94a6"],F:["生活島",0xc9d98a,0xf3e7cf,.2,"house",.1,"8a5a3a","b08968"],
 G:["科技島",0x8ec9d6,0xe6f2f5,.52,"crystal",.55,"2b4f9e","6a8fd0"],H:["心情島",0xe7b8cf,0xfbe9ef,.92,"tree",.93,"b2457a","d48ab0"],
 I:["說話島",0xc4b5e6,0xf1ecfb,.72,"crystal",.75,"5b3fa0","9a86c8"],J:["學校島",0x9fd08a,0xf5ecd0,.3,"pine",.3,"1f5f8b","6e9cc0"],
 K:["規則島",0xb9c48f,0xeee6cf,.25,"rock",.1,"6b4a2f","a08a6a"],L:["動作島",0x92d17e,0xf6e8c4,.36,"tree",.3,"c0392b","e07a5f"],
 M:["時光島",0xe8d39a,0xfaf0d6,.13,"rock",.1,"8e6b1f","c4a35a"],N:["形容島",0xa9d6c9,0xf0f7f3,.47,"tree",.08,"1f7a7a","6ab0b0"],
 O:["魔法島",0x9b8fd6,0xece8fb,.7,"crystal",.82,"3a1f6b","8a6ad0"],Z:["最終島",0xe8c95a,0xfff4d0,.12,"crystal",.13,"1c1530","5a4a7a"]};
/* island name: the bank may give one (3rd field of a group); otherwise the group name. Slot names in ISLE only belong to the first (xmas150) batch */
const isleName=k=>{const s=slotOf(k);if(s==="Z")return ISLE.Z[0];const gi=GALL[ikey(k)];return gi?(gi[2]||gi[0]):ISLE[s]?.[0]||""};
/* ---- 屬性相剋：火剋風、風剋土、土剋雷、雷剋水、水剋火；光暗互剋。被剋不扣東西，原色寵物（el===""）沒有相剋 ---- */
const BEATS={fire:"wind",wind:"earth",earth:"thunder",thunder:"water",water:"fire",light:"dark",dark:"light"};
const EL_ALL=["fire","water","wind","thunder","earth","dark","light"];
const beats=(a,b)=>!!a&&!!b&&BEATS[a]===b;
/* 每座島的主要屬性（島主＝第一個）；最終島全屬性隨機，最終魔王是光或暗 */
const ISLE_EL={A:["light","earth"],B:["earth","water"],C:["fire","earth"],D:["wind","earth"],E:["thunder","dark"],F:["water","fire"],G:["thunder"],H:["water","light"],
 I:["wind","thunder"],J:["light","wind"],K:["earth","dark"],L:["fire","wind"],M:["dark","light"],N:["water","wind"],O:["dark","thunder"],Z:[]};
/* 6 種怪物外型：monster 雲團、monster2 小角怪、mSnow 雪球、mPump 南瓜燈、mYarn 毛線球、mCookie 薑餅；每座島固定 2～3 種 */
const MON_ALL=["monster","monster2","mSnow","mPump","mYarn","mCookie"];
const MON_SHAPES={A:["mYarn","monster","mCookie"],B:["mSnow","monster","mYarn"],C:["mCookie","mPump","monster2"],D:["mPump","monster","mSnow"],E:["monster2","mSnow","monster"],F:["mYarn","mCookie","mPump"],
 G:["monster2","mSnow"],H:["mYarn","mCookie","monster"],I:["monster","mSnow","mPump"],J:["mCookie","monster2","mYarn"],K:["monster2","mPump"],L:["mPump","monster2","mYarn"],
 M:["mSnow","monster","mCookie"],N:["mSnow","mYarn","monster2"],O:["monster2","mPump","mCookie"],Z:MON_ALL};
const pickOf=(a,rnd)=>a[Math.floor(rnd()*a.length)];
function monEl(isl,rnd=Math.random){const ps=ISLE_EL[isl]||[];return ps.length&&rnd()<.7?pickOf(ps,rnd):pickOf(EL_ALL,rnd)}
function monShape(isl,rnd=Math.random){return pickOf(MON_SHAPES[isl]||MON_ALL,rnd)}
const monKey=(m,big)=>m.sh+(m.el&&ELEM_INFO[m.el]?"@"+m.el:"")+(big?"+hat:mcrown":"");
function chartHtml(){const ch=["fire","wind","earth","thunder","water"],ei=e=>`<span class="ei">${PET_SVG.icon(e,26)}<small>${ELEM_INFO[e][0]}</small></span>`;
  return `<div class="elchart"><div class="elrow2">${ch.map(ei).join("<em>剋</em>")}<em>剋</em>${ei("fire")}</div><div class="elrow2">${ei("light")}<em>剋</em>${ei("dark")}<em>、</em>${ei("dark")}<em>剋</em>${ei("light")}<small>（光暗互剋）</small></div></div>`}
const groupWords=k=>{const ik=ikey(k),b=BI[bankOf(ik)];if(!b)return[];return slotOf(ik)==="Z"?b.words:b.words.filter(x=>x.g===ik)};
function collected(g){const d=store.get("sp.dex",{});return groupWords(g).filter(x=>(d[x.w]||0)>=3).length}
function bossAwake(g){return slotOf(g)==="Z"||collected(g)>=Math.ceil(groupWords(g).length*.8)}
function bossKey(g,el){const t=ISLE[g],e=el&&ELEM_INFO[el]?"@"+el:"";return g==="Z"?"boss"+e+"|1c1530|ffd94a+fx:aura":"boss"+e+"|"+t[6]+"|ffd94a"}
function islandMap(){try{prewarm3d()}catch{}
  const daily=dailyGroups(),ks=Object.keys(GROUPS),unN={};for(const g of ks)unN[g]=unseen(groupWords(g)).length;
  const topNew=ks.filter(g=>unN[g]>0).sort((a,b)=>unN[b]-unN[a]).slice(0,2);
  const card=g=>{const sl=slotOf(g),gi=GROUPS[g],c=collected(g),t=groupWords(g).length,done=prog(bankOf(g)).clr.includes(sl),aw=!done&&bossAwake(g),nm=isleName(g),sub=nm!==gi[0]?gi[0]:gi[1];
     return `<button data-i="${pubKey(g)}" class="${done?"done":""}" style="--ic:#${ISLE[sl][6]}">${daily.includes(g)?'<span class="x2">×2</span>':""}<b>${esc(nm)}</b>${sub?`<span>${esc(sub)}</span>`:""}<span>收服 ${c}/${t}</span>${unN[g]?`<span class="unew">${topNew.includes(g)?"🆕 新字多・":""}還有 ${unN[g]} 個字沒見過</span>`:'<span class="unew ok">每個字都見過了</span>'}<span class="eli">${(ISLE_EL[sl]||[]).map(e=>PET_SVG.icon(e,22)).join("")}</span><span class="st">${done?"✓ 已解放":aw?"島主醒了！":"島主睡覺中"}</span></button>`};
  const fin=b=>{const n=clrN(b),t=BI[b].keys.length;return `<button data-i="${pubKey(b+":Z")}" class="fin" ${n<t?"disabled":""}><b>最終島</b><span>${n<t?`解放 ${t} 座島後開啟（還差 ${t-n} 座）`:prog(b).won?"✓ 已破關，可以再挑戰":"最終魔王在等你！"}</span><span class="eli">怪物全屬性　魔王：${PET_SVG.icon("light",22)}或${PET_SVG.icon("dark",22)}</span></button>`};
  const sec=b=>`${MIXED?`<h4 class="ibank">${esc(BI[b].short)}<small>${BI[b].words.length} 個字・已解放 ${clrN(b)} / ${BI[b].keys.length}</small></h4>`:""}<div class="isles">${BI[b].keys.map(card).join("")}${fin(b)}</div>`;
  overlay(`<h3>選一座島探險${MIXED?"　全部混合":`　已解放 ${clrN(CUR)} / ${BI[CUR].keys.length}`}</h3><p class="note" style="margin:0">每座島只考那一類的字。收服 80% 的字，島主就會醒來；打倒島主就解放這座島。島名下的圖示是怪物的主要屬性。${MIXED?"每一批單字的島分開解放。":""}</p>${chartHtml()}
   ${SCOPE.map(sec).join("")}
   <div class="row"><button class="gbtn lt" id="iX">關閉</button></div>`);
  $("gov").onclick=e=>{const b=e.target.closest("[data-i]");if(b&&!b.disabled){bringPet(ikey(b.dataset.i));return}if(e.target.id==="iX"){closeOv();$("gov").onclick=null}};
}
function bringPet(g){g=ikey(g);
  const ps=ISLE_EL[slotOf(g)]||[],list=petList(),cur=curKey();let k=cur;
  const why=id=>{const e=id.split("@")[1];return e?ps.find(p=>beats(e,p)):""};
  const ord=[...list.filter(id=>why(id)),...list.filter(id=>!why(id))];
  overlay(`<h3>帶誰出門？</h3><p class="note" style="margin:0">${isleName(g)}的怪物${ps.length?"大多是"+ps.map(e=>PET_SVG.icon(e,20)+ELEM_INFO[e][0]).join("、")+"屬性":"每種屬性都有"}。標「推薦」的寵物屬性剋制牠們：答對金幣 ×1.5，打倒怪物多走 1 步。</p>${chartHtml()}
   <div class="row"><button class="gbtn" id="bGo">就帶現在這隻</button><button class="gbtn lt" id="bX">回島嶼地圖</button></div>
   <div class="shop pets">${ord.map(id=>{const[b,e]=id.split("@"),el=e?ELEM_INFO[e]:null,w=why(id);return `<button data-k="${id}" aria-pressed="${id===k}"><canvas class="mini" width="120" height="96"></canvas><b>${PETS[b][0]}</b><span class="pst">${stars(petStar(b))}</span><span class="pel">${el?`<i class="dot" style="background:${el[1]}"></i>${el[0]}屬性`:"原色"}</span>${w?`<span class="rec">推薦（剋制${ELEM_INFO[w][0]}）</span>`:""}</button>`}).join("")}</div>`,true);
  const minis=()=>{const keep=gx;document.querySelectorAll("#gov [data-k]").forEach(b=>{const cv=b.querySelector("canvas");if(!cv)return;gx=cv.getContext("2d");gx.clearRect(0,0,120,96);drawPet(60,62,1.3,0,true,b.dataset.k)});gx=keep};
  whenLoaded(ord.map(id=>dressKey(id,wearMods())),()=>{if(document.querySelector("#gov canvas.mini"))minis()});minis();
  $("gov").onclick=e=>{const b=e.target.closest("[data-k]");
    if(b){k=b.dataset.k;document.querySelectorAll("#gov [data-k]").forEach(x=>x.setAttribute("aria-pressed",x===b));$("bGo").textContent=k===cur?"就帶現在這隻":"帶這隻出發";return}
    if(e.target.id==="bX"){closeOv();$("gov").onclick=null;islandMap();return}
    if(e.target.id==="bGo"){if(k!==cur){const[p,el]=k.split("@");G.pet=p;G.el=el||""}G.isl=g;gsave();closeOv();$("gov").onclick=null;hud();startIsland()}};
}
function startIsland(){try{newMaze();mode="maze";try{build3d()}catch(e){console.error(e);if(D&&D.R)D.R.domElement.remove();D=false}revealTraps();
  toast(`來到${MIXED?BI[M.bank].short+"・":""}${isleName(M.ik)}！${M.isl==="Z"?"最終魔王在出口等你":M.cleared?"這座島已經解放了":M.awake?"島主醒著，在出口等你":"島主還在睡覺"}`)}catch(e){showErr("迷宮",e)}hud()}
function islandCleared(){
  const g=M.isl,b=M.bank||bankOf(M.isl),ik=M.ik||ikey(g),p=prog(b);sfx("win");
  if(g==="Z"){const first=!p.won;p.won=true;if(!G.own.includes("crown"))G.own.push("crown");G.wear.hat="crown";gsave();addCoins(first?100:20,"打倒最終魔王");if(first)addGem(3,"打倒最終魔王");
    overlay(`<h3>破關了！</h3><div style="font-size:44px">👑</div><p>${esc(BI[b]?BI[b].short:"")} ${groupWords(ik).length} 個字的島嶼全部解放，最終魔王也被你打倒了！<br>${first?"寵物戴上了「破關皇冠」，可以在商店的裝扮裡換。":"再次打倒最終魔王！"}</p><div class="row"><button class="gbtn" id="hm">回家</button></div>`)}
  else{let fb="";if(!p.clr.includes(g)){p.clr.push(g);addGem(1,"第一次解放"+isleName(ik));fb=isleBonus()}gsave();addCoins(20,"解放"+isleName(ik));const n=clrN(b),t=BI[b]?BI[b].keys.length:15;
    overlay(`<h3>解放了${esc(isleName(ik))}！</h3><p>已解放 ${n} / ${t} 座島。${n===t?"<br><b>最終島開啟了！</b>":""}</p>${fb}<div class="row"><button class="gbtn" id="im">島嶼地圖</button><button class="gbtn lt" id="hm">回家</button></div>`)}
  $("gov").onclick=e=>{if(e.target.id==="hm"){closeOv();$("gov").onclick=null;mode="home";hud()}if(e.target.id==="im"){closeOv();$("gov").onclick=null;mode="home";hud();islandMap()}};
}

/* ---------- daily tasks ---------- */
const TASKS=[["kill","打倒 5 隻怪物",5],["listen","小考聽力題答對 8 題",8],["bonus","今日加成類別答對 8 題",8],["chest","打開 3 個寶箱",3],["collect","收服 2 個新字",2],
  ["quiz","小考答對 15 題",15],["exit","走出 1 張迷宮",1],["timed","60 秒挑戰拼對 8 題",8],["q","踩 2 個問號格",2]];
function todayTasks(){const s=today()+"t";let h=7;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;const pool=[...TASKS],out=[];for(let i=0;i<3;i++){out.push(pool.splice(h%pool.length,1)[0]);h=Math.floor(h/7)+i*13}return out}
function taskLog(){let t=store.get("sp.task",null);if(!t||t.d!==today())t={d:today(),n:{},got:[]};return t}
function taskInc(id,k=1){const list=todayTasks(),tk=list.find(x=>x[0]===id);if(!tk)return;const t=taskLog(),was=t.n[id]||0;t.n[id]=was+k;store.set("sp.task",t);
  if(was<tk[2]&&t.n[id]>=tk[2])setTimeout(()=>toast(`任務完成：${tk[1]}！到遊戲頁領 10 金幣`),400);renderTasks()}
function renderTasks(){const el=$("taskG");if(!el)return;const t=taskLog();
  el.innerHTML=`<div class="gh"><h2>今日任務</h2><span class="n">每個 10 金幣，明天換新的</span></div>`+todayTasks().map(([id,txt,goal])=>{const n=Math.min(goal,t.n[id]||0),got=t.got.includes(id);
    return `<div class="task"><div><b>${txt}</b><div class="tbar"><i style="width:${n/goal*100}%"></i></div><span class="note">${n} / ${goal}</span></div><button class="btn sm" data-t="${id}" ${n<goal||got?"disabled":""}>${got?"已領":"領 10 金幣"}</button></div>`}).join("")}
document.addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b||b.disabled)return;const t=taskLog();if(t.got.includes(b.dataset.t))return;t.got.push(b.dataset.t);store.set("sp.task",t);addCoins(10,"每日任務");if(todayTasks().every(([id])=>t.got.includes(id)))addGem(1,"今日任務全部完成");renderTasks()});

/* ---------- wardrobe ---------- */
const ITEMS=[["bow","hat","蝴蝶結",15],["beanie","hat","毛帽",20],["flower","hat","花圈",25],["santa","hat","聖誕帽",30],["tophat","hat","紳士帽",40],["wizard","hat","魔法帽",50],
  ["glasses","face","圓眼鏡",20],["shades","face","墨鏡",35],["hearts","fx","愛心泡泡",40],["aura","fx","星光",60],["crown","hat","破關皇冠",0]];
function wearMods(w=G.wear){return Object.entries(w).filter(([,v])=>v).map(([s,v])=>s+":"+v).join("+")}
function dressKey(k,mods){return k+(mods?"+"+mods:"")}
function whenLoaded(keys,cb){Promise.all(keys.map(k=>{const im=sticker(k,false);return im.complete?0:new Promise(r=>{im.addEventListener("load",r,{once:true});im.addEventListener("error",r,{once:true})})})).then(cb)}
function drawMinis(){const keep=gx;document.querySelectorAll("#gov canvas.mini").forEach(cv=>{gx=cv.getContext("2d");gx.clearRect(0,0,120,96);drawPet(60,62,1.3,0,true,cv.dataset.k,cv.dataset.m)});gx=keep}

/* ==================== js/gacha.js ==================== */
/* 扭蛋、星級與保底、碎片兌換、寵物圖鑑 */
/* ---------- pets: elements, stars, gacha machines, dex ---------- */
const elKeys=Object.keys(ELEM_INFO);
const STAR_P=[[1,50],[2,28],[3,15],[4,6],[5,1]],FRAG=[0,1,2,5,10,25],EXC=[0,10,20,50,100,200],GEM_COST=1,COIN_COST=80;
const OLDSTAR={glasses:1,bow:1,beanie:1,flower:2,santa:2,tophat:3,shades:3,wizard:3,hearts:4,aura:4};
/* [id, slot, name, coin price, star (0 = not in gacha), fromGacha (only shown once owned)] */
const ALLITEMS=[...ITEMS.map(([id,sl,nm,c])=>[id,sl,nm,c,OLDSTAR[id]||0,0]),...Object.entries(ACC_INFO).map(([id,[nm,st,sl]])=>[id,sl,nm,0,st,1])];
const ACC_POOL=[...Object.keys(ACC_INFO),...Object.keys(OLDSTAR)];
function accInfo(id){const it=ALLITEMS.find(i=>i[0]===id);return it&&it[4]?{id,nm:it[2],slot:it[1],star:it[4]}:null}
const petsOfStar=s=>Object.keys(PET_INFO).filter(id=>PET_INFO[id][1]===s),accsOfStar=s=>ACC_POOL.filter(id=>accInfo(id).star===s);
const petPrice=id=>EXC[PET_INFO[id][1]],accPrice=id=>Math.ceil(EXC[accInfo(id).star]/2);
const validPetKey=k=>{const[id,el]=String(k).split("@");return !!PET_INFO[id]&&(!el||!!ELEM_INFO[el])};
const svgCache={};function svgURL(k){return svgCache[k]||(svgCache[k]="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(PET_SVG(k,false)))}
/* the pet currently with the kid: kind[@element] */
function curKey(){const b=PETS[G.pet]?G.pet:"slime";return b===G.pet&&G.el&&ELEM_INFO[G.el]?b+"@"+G.el:b}
/* one draw: decide the star (with pity), then species, then element. pity counters: kind = draws since the last 3-star+, kind+"4" = since the last 4-star+ */
function gachaStar(kind,rng=Math.random,nopity){
  const P=G.pity,c3=P[kind]|0,c4=P[kind+"4"]|0;let lo=1;if(!nopity){if(c4>=29)lo=4;else if(c3>=9)lo=3}
  const w=STAR_P.filter(([s])=>s>=lo),tot=w.reduce((a,[,p])=>a+p,0);let r=rng()*tot,star=w[w.length-1][0];
  for(const[s,p]of w){if(r<p){star=s;break}r-=p}
  if(!nopity){P[kind]=star>=3?0:c3+1;P[kind+"4"]=star>=4?0:c4+1}
  return star}
/* no payment, no inventory: just the result of one draw */
function gachaRoll(kind,rng=Math.random,nopity){const star=gachaStar(kind,rng,nopity),pick=a=>a[Math.min(a.length-1,Math.floor(rng()*a.length))];
  return kind==="pet"?{kind,star,id:pick(petsOfStar(star)),el:pick(elKeys)}:{kind,star,id:pick(accsOfStar(star))}}
/* put the result in the bag; a repeat turns into star fragments */
function gachaGive(it){let isNew=false,frag=0;
  if(it.kind==="pet"){const k=it.id+"@"+it.el;if(G.pets.includes(k))frag=FRAG[it.star];else{G.pets.push(k);isNew=true}}
  else if(G.own.includes(it.id))frag=FRAG[it.star];else{G.own.push(it.id);isNew=true}
  if(frag){flyCur("frag",frag);G.frag=(G.frag||0)+frag}gsave();if(it.kind==="pet")checkDexGems();return Object.assign({},it,{isNew,frag})}
const canPay=how=>how==="gem"?(G.gem||0)>=GEM_COST:how==="coin"&&G.coins>=COIN_COST;
function gachaPull(kind,how,rng){if(!canPay(how)||(kind!=="pet"&&kind!=="acc"))return null;
  if(how==="gem")G.gem-=GEM_COST;else G.coins-=COIN_COST;const r=gachaGive(gachaRoll(kind,rng));hud();return r}
const gachaFree=(kind,rng)=>gachaGive(gachaRoll(kind,rng));
function checkDexGems(){const done=[];for(const id of Object.keys(PET_INFO))if(!G.dexGem.includes(id)&&elKeys.every(e=>G.pets.includes(id+"@"+e))){G.dexGem.push(id);done.push(PET_INFO[id][0])}
  if(done.length)addGem(done.length,"寵物圖鑑集滿："+done.join("、"));return done.length}
function exchangePet(k){const[id,el]=String(k).split("@");if(!PET_INFO[id]||!ELEM_INFO[el])return"bad";if(G.pets.includes(k))return"own";const c=petPrice(id);if((G.frag||0)<c)return"short";
  G.frag-=c;G.pets.push(k);gsave();checkDexGems();hud();return"ok"}
function exchangeAcc(id){const a=accInfo(id);if(!a)return"bad";if(G.own.includes(id))return"own";const c=accPrice(id);if((G.frag||0)<c)return"short";
  G.frag-=c;G.own.push(id);gsave();hud();return"ok"}
/* gacha screens */
const eggSvg=()=>`<svg viewBox="0 0 120 150" aria-hidden="true"><path d="M60 8 C98 8 112 70 112 98 C112 130 90 144 60 144 C30 144 8 130 8 98 C8 70 22 8 60 8Z" fill="#ffe9a8" stroke="#3a2c33" stroke-width="5" stroke-linejoin="round"/><path d="M12 92 l14 -14 14 14 14 -14 14 14 14 -14 14 14 14 -14 14 14" fill="none" stroke="#3a2c33" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="42" cy="46" r="6" fill="#ff9fb5"/><circle cx="76" cy="116" r="7" fill="#8fd8ff"/><circle cx="40" cy="120" r="5" fill="#b59cff"/><path d="M34 36 C38 26 46 20 54 18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></svg>`;
const ballSvg=()=>`<svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="60" fill="#fff" stroke="#3a2c33" stroke-width="5"/><path d="M10 70 A60 60 0 0 1 130 70Z" fill="#ff7a8a" stroke="#3a2c33" stroke-width="5" stroke-linejoin="round"/><path d="M10 70 H130" stroke="#3a2c33" stroke-width="5"/><circle cx="70" cy="70" r="13" fill="#ffd94a" stroke="#3a2c33" stroke-width="5"/><path d="M34 42 C42 30 52 24 62 22" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></svg>`;
function revealCard(res,small){
  const pet=res.kind==="pet",a=pet?null:accInfo(res.id),nm=pet?PET_INFO[res.id][0]:a.nm,key=pet?res.id+"@"+res.el:curKey()+"+"+a.slot+":"+res.id,s=res.star,px=small?96:150;
  const sp=s>=3?Array.from({length:(s-2)*4+(s===5?2:0)},(_,i)=>`<b class="sp" style="left:${5+(i*37)%88}%;top:${4+(i*53)%80}%;animation-delay:${(i*.17).toFixed(2)}s">✦</b>`).join(""):"";
  return `<div class="rv s${s}${small?" sm":""}" data-star="${s}">${s>=3?'<i class="rays"></i>':""}${sp}<img src="${svgURL(key)}" alt="${nm}" width="${px}" height="${px}">
   <div class="rvn"><b>${nm}</b> <span class="pst">${stars(s)}</span></div>${pet?`<div class="rve"><i class="dot" style="background:${ELEM_INFO[res.el][1]}"></i>${ELEM_INFO[res.el][0]}屬性</div>`:'<div class="rve">配件</div>'}
   <div class="rvs">${res.isNew?"新的！":`重複了，變成 ${res.frag} 星星碎片`}</div></div>`}
const pityNote=kind=>{const P=G.pity;return `再 ${Math.max(1,10-(P[kind]|0))} 抽保底 3★以上　再 ${Math.max(1,30-(P[kind+"4"]|0))} 抽保底 4★以上<br><span style="font-weight:400;font-size:12px">（有保底，所以實際抽到 3★以上的機會比上面寫的再高一點）</span>`};
let GA_TOK=0;
function gachaReveal(res,tab){const tok=++GA_TOK,still=matchMedia("(prefers-reduced-motion: reduce)").matches,pet=res.kind==="pet";
  overlay(`<h3>${pet?"寵物蛋":"配件球"}</h3><div class="egg${still?"":" shake"}">${pet?eggSvg():ballSvg()}</div><p class="note" style="margin:0">搖啊搖…</p>`,true);
  if(!still)sfx("tick");
  setTimeout(()=>{if(tok!==GA_TOK||!document.querySelector("#gov .egg"))return;
    const hi=res.star>=4;sfx(hi?"win":res.star>=3?"ok":"coin");
    const a=pet?null:accInfo(res.id),canTake=pet?!(G.pet===res.id&&G.el===res.el):G.wear[a.slot]!==res.id;
    overlay(`${hi?'<div class="gflash"></div>':""}<h3>${stars(res.star)} ${pet?"孵出來了！":"開出來了！"}</h3>${revealCard(res)}
     <div class="row">${canTake?`<button class="gbtn" id="gaTake">${pet?"帶牠出門":"戴上"}</button>`:""}<button class="gbtn lt" id="gaBack">回扭蛋機</button><button class="gbtn lt" id="sX">關閉</button></div>`,true);
    $("gov").onclick=e=>{const id=e.target.id;
      if(id==="gaTake"){if(pet){G.pet=res.id;G.el=res.el}else G.wear[a.slot]=res.id;gsave();hud();closeOv();$("gov").onclick=null;toast(pet?"帶"+PET_INFO[res.id][0]+"出門了！":"戴上"+a.nm+"了！")}
      if(id==="gaBack")gacha(tab);if(id==="sX"){closeOv();$("gov").onclick=null}}},still?150:1300)}
let EXS={id:"fox",el:"fire",acc:"",msg:""};
function gacha(tab="egg"){
  if(tab!=="ex")EXS.msg="";
  const meta=`<div class="gmeta">${ico("gem")}<b>${G.gem||0}</b>　${ico("coins")}<b>${G.coins}</b>　${ico("frag")}<b>${G.frag||0}</b></div>`,
   tabs=`<div class="row">${[["egg","寵物蛋"],["ball","配件球"],["ex","兌換"]].map(([id,n])=>`<button class="gbtn ${tab===id?"":"lt"}" data-ga="${id}">${n}</button>`).join("")}</div>`;
  if(tab==="ex")return exchangeScreen(meta,tabs);
  const kind=tab==="egg"?"pet":"acc",gs=Math.max(0,GEM_COST-(G.gem||0)),cs=Math.max(0,COIN_COST-G.coins);
  overlay(`<h3>扭蛋機</h3>${meta}${tabs}<div class="gm">${kind==="pet"?eggSvg():ballSvg()}</div>
   <p class="note" style="margin:0">${kind==="pet"?"寵物蛋：20 種寵物、7 種屬性，抽到什麼是運氣。":"配件球：新配件和舊配件都有，開到的可以到商店的「裝扮」換上。"}</p>
   <p class="odds">機率　${STAR_P.map(([s,p])=>`${s}★ ${p}%`).join("　")}</p><p class="gpity" id="gaPity">${pityNote(kind)}</p>
   <div class="row"><button class="gbtn" id="gaG" ${gs?"disabled":""}>${gs?`寶石不夠（還差 ${gs} 顆）`:`抽 1 次　${GEM_COST} 寶石`}</button><button class="gbtn" id="gaC" ${cs?"disabled":""}>${cs?`金幣不夠（還差 ${cs} 枚）`:`抽 1 次　${COIN_COST} 金幣`}</button></div>
   <p class="note" style="margin:0">抽到重複的會變成星星碎片，可以到「兌換」直接換想要的。</p><div class="row"><button class="gbtn lt" id="sX">關閉</button></div>`,true);
  $("gov").onclick=e=>{const t=e.target.closest("[data-ga]");if(t)return gacha(t.dataset.ga);const id=e.target.id;
    if((id==="gaG"||id==="gaC")&&!e.target.disabled){const r=gachaPull(kind,id==="gaG"?"gem":"coin");if(r)gachaReveal(r,tab)}
    if(id==="sX"){closeOv();$("gov").onclick=null}}}
addEventListener("keydown",e=>{if(e.key!=="Escape")return;const p=$("exPop");if(p&&!p.hidden){p.hidden=true;const b=$("exKb");if(b)b.setAttribute("aria-expanded","false");e.stopPropagation()}});
function exchangeScreen(meta,tabs){
  const ids=Object.keys(PET_INFO).sort((a,b)=>PET_INFO[a][1]-PET_INFO[b][1]),pk=EXS.id+"@"+EXS.el,own=G.pets.includes(pk),price=petPrice(EXS.id),short=Math.max(0,price-(G.frag||0));
  const accs=[...ACC_POOL].sort((a,b)=>accInfo(a).star-accInfo(b).star),sel=EXS.acc&&accInfo(EXS.acc)?EXS.acc:"",sa=sel?accInfo(sel):null,ashort=sa?Math.max(0,accPrice(sel)-(G.frag||0)):0,aown=sa&&G.own.includes(sel);
  overlay(`<h3>碎片兌換</h3>${meta}${tabs}${EXS.msg?`<p class="gpity" id="exMsg">${EXS.msg}</p>`:""}
   <div class="exb"><b>換寵物</b><div class="exk"><button class="gbtn lt exkb" id="exKb" aria-expanded="false" aria-haspopup="true"><img src="${svgURL(EXS.id+"@"+EXS.el)}" width="44" height="44" alt=""><span class="exkn"><b>${PET_INFO[EXS.id][0]}</b> <span class="pst" style="display:inline">${stars(PET_INFO[EXS.id][1])}</span></span><span class="exkc">▼ 換一隻</span></button>
   <div class="expop" id="exPop" hidden>${[1,2,3,4,5].map(s=>`<h4>${s}★　${EXC[s]} 碎片</h4><div class="exgrid">${ids.filter(id=>PET_INFO[id][1]===s).map(id=>`<button class="excell" data-exid="${id}" aria-pressed="${id===EXS.id}"><img src="${svgURL(id+"@"+EXS.el)}" width="56" height="56" alt=""><b>${PET_INFO[id][0]}</b><span>${petPrice(id)} 碎片</span>${G.pets.includes(id+"@"+EXS.el)?'<span class="own">已擁有</span>':""}</button>`).join("")}</div>`).join("")}</div></div>
   <div class="els">${elKeys.map(e=>`<button data-exel="${e}" aria-pressed="${e===EXS.el}"><i class="dot" style="background:${ELEM_INFO[e][1]}"></i>${ELEM_INFO[e][0]}</button>`).join("")}</div>
   <img src="${svgURL(pk)}" width="110" height="110" alt=""><button class="gbtn" id="exP" ${own||short?"disabled":""}>${own?"已經有了":short?`碎片不夠（還差 ${short}）`:`兌換（${price} 碎片）`}</button></div>
   <div class="exb"><b>換配件</b><p class="note" style="margin:0">點一個配件，再按兌換（價格是寵物的一半）。</p>
   <div class="shop">${accs.map(id=>{const a=accInfo(id),o=G.own.includes(id);return `<button data-exa="${id}" aria-pressed="${id===sel}" ${o?"disabled":""}><img src="${svgURL(curKey()+"+"+a.slot+":"+id)}" width="64" height="64" alt=""><b>${a.nm}</b><span class="pst">${stars(a.star)}</span>${o?"已擁有":accPrice(id)+" 碎片"}</button>`}).join("")}</div>
   <button class="gbtn" id="exA" ${!sa||aown||ashort?"disabled":""}>${!sa?"先點一個配件":aown?"已經有了":ashort?`碎片不夠（還差 ${ashort}）`:`兌換${sa.nm}（${accPrice(sel)} 碎片）`}</button></div>
   <div class="row"><button class="gbtn lt" id="sX">關閉</button></div>`,true);
  $("gov").onclick=e=>{const st=$("gov").scrollTop,re=()=>{gacha("ex");$("gov").scrollTop=st},id=e.target.id,pop=$("exPop");
    if(e.target.closest("#exKb")){pop.hidden=!pop.hidden;$("exKb").setAttribute("aria-expanded",String(!pop.hidden));return}
    const pc=e.target.closest("[data-exid]");if(pc){EXS.id=pc.dataset.exid;EXS.msg="";return re()}
    if(pop&&!pop.hidden&&!e.target.closest("#exPop")){pop.hidden=true;$("exKb").setAttribute("aria-expanded","false");return}
    const t=e.target.closest("[data-ga]");if(t)return gacha(t.dataset.ga);
    const el=e.target.closest("[data-exel]");if(el){EXS.el=el.dataset.exel;EXS.msg="";return re()}
    const ac=e.target.closest("[data-exa]");if(ac&&!ac.disabled){EXS.acc=ac.dataset.exa;EXS.msg="";return re()}
    if(id==="exP"&&!e.target.disabled){const r=exchangePet(pk);if(r==="ok"){sfx("win");EXS.msg=`兌換成功：${PET_INFO[EXS.id][0]}　${ELEM_INFO[EXS.el][0]}屬性`}return re()}
    if(id==="exA"&&!e.target.disabled){const r=exchangeAcc(sel);if(r==="ok"){sfx("win");EXS.msg=`兌換成功：${sa.nm}`;EXS.acc=""}return re()}
    if(id==="sX"){closeOv();$("gov").onclick=null}}}
/* free draws: normal chests (8%) and the first time an island is freed */
function chestBonus(){if(Math.random()>=.08)return"";const r=gachaFree("pet");hud();if(r.star>=4)sfx("win");setTimeout(()=>toast("寶箱裡有一顆寵物蛋！"),300);
  return `<div class="fb ok"><div style="font-weight:800">寶箱裡還有一顆寵物蛋！</div>${revealCard(r,1)}</div>`}
function isleBonus(){const r=gachaFree("acc");hud();return `<p>第一次解放這座島，送你一顆配件球！</p>${revealCard(r,1)}`}
/* pet dex: 20 species x 7 elements (the five free original colours are listed on the side and not counted) */
let PDF=0;
function petDexCount(){const have=new Set(G.pets);let n=0;for(const id of Object.keys(PET_INFO))for(const e of elKeys)if(have.has(id+"@"+e))n++;return n}
function renderPetDex(){const total=Object.keys(PET_INFO).length*elKeys.length;$("pdexN").textContent=`已收集 ${petDexCount()} / ${total}`;
  if(!$("pdexD").open)return;
  $("pdexF").innerHTML=[0,1,2,3,4,5].map(s=>`<button class="chip" data-pdf="${s}" aria-pressed="${s===PDF}">${s?s+"★":"全部"}</button>`).join("");
  const have=new Set(G.pets),ids=Object.keys(PET_INFO).filter(id=>!PDF||PET_INFO[id][1]===PDF).sort((a,b)=>PET_INFO[a][1]-PET_INFO[b][1]);
  $("pdexB").innerHTML=`<p class="note" id="pdexT">已收集 ${petDexCount()} / ${total}（5 隻原本的寵物原色永遠免費，不算在裡面）。同一種寵物集滿 7 種屬性，送 1 寶石。</p><div class="pdw"><table class="pdt"><thead><tr><th>寵物</th><th>原色</th>${elKeys.map(e=>`<th><i class="dot" style="background:${ELEM_INFO[e][1]}"></i>${ELEM_INFO[e][0]}</th>`).join("")}</tr></thead><tbody>${ids.map(id=>{
    const[nm,st]=PET_INFO[id],n=elKeys.filter(e=>have.has(id+"@"+e)).length;
    return `<tr data-id="${id}"><th>${nm}<br><span class="pst">${stars(st)}</span> <small>${n}/7${n===7?" ✓":""}</small></th><td class="orig">${OLD5.includes(id)?`<img src="${svgURL(id)}" width="40" height="40" alt="${nm}原色"><small>原色（免費）</small>`:"—"}</td>${elKeys.map(e=>{const h=have.has(id+"@"+e);return `<td class="${h?"has":"no"}"><img src="${svgURL(id+"@"+e)}" width="40" height="40" alt="${h?nm+ELEM_INFO[e][0]+"屬性":"還沒有"}" loading="lazy"></td>`}).join("")}</tr>`}).join("")}</tbody></table></div>`}
$("pdexD").addEventListener("toggle",renderPetDex);
$("pdexF").onclick=e=>{const b=e.target.closest("[data-pdf]");if(b){PDF=Number(b.dataset.pdf);renderPetDex()}};

/* ==================== js/maze.js ==================== */
/* 寵物技能、迷宮裡的題目、骰子、移動、建迷宮、HUD 與遊戲按鈕 */
/* ---------- pet skills ---------- */
function chargeTick(){G.chc=(G.chc||0)+1;if(G.chc>=8){G.chc=0;if(G.ch<3){G.ch++;setTimeout(()=>toast("寵物技能充能 ⚡"+G.ch),600)}}gsave()}
const skill=lv=>plevel()>=lv&&G.ch>0;
function useCharge(){G.ch--;gsave();hud()}

/* ---------- questions in the maze ---------- */
function challenge(kind,key){
  const g=M.isl,ik=M.ik||ikey(g),x=(kind==="m"||kind==="M")&&M.words[key]?M.words[key]:kind==="b"?M.bossQ[0]:pickWord(ik);
  const bossT=g==="Z"?`最終魔王！還要答對 ${M.bossQ.length} 題`:`${isleName(ik)}的島主擋住出口！還要答對 ${M.bossQ.length} 題`;
  const title={m:"小怪物擋路！答對就能打倒牠",M:"大怪物出現了！這題比較長",c:"寶箱上了鎖，答對就能打開",d:"答對擲骰子，答錯只能走 1 步",b:bossT,t:"傳送門！拼對就往出口跳 6 格",s:"小商人：拼對送你一顆蘋果",v:"藤蔓擋住路了！答對就能砍開",x:(TRAP_TXT[M.scn]||["陷阱","踩到陷阱了！答對就能躲開"])[1]}[kind];
  const peek=kind!=="b"&&skill(2),scare=kind==="m"&&skill(4);
  const mi=(kind==="m"||kind==="M")&&M.mon?M.mon[key]:null,mel=kind==="b"?(M.bossEl||""):mi?mi.el:"",adv=beats(G.el,mel),
   elLine=mel&&ELEM_INFO[mel]?`<div class="elrow">${PET_SVG.icon(mel,26)}<span>${ELEM_INFO[mel][0]}屬性${kind==="b"?"的島主":"的怪物"}</span>${adv?`<b class="adv">你的${ELEM_INFO[G.el][0]}屬性剋制牠！金幣 ×1.5${kind==="b"?"":"，答對多走 1 步"}</b>`:""}</div>`:"";
  overlay(`<h3>${title}</h3>${elLine}<div class="zh">${esc(x.zh)}</div><div class="note">${esc(x.pos)}　寫出英文單字</div><div class="hint en" id="gHint"></div>
   <input id="gA" class="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"><div id="gR"></div>
   <div class="row"><button class="gbtn" id="gOk">送出</button><button class="gbtn lt" id="gSay">聽發音</button>${peek?'<button class="gbtn lt" id="gPeek">偷看 ⚡</button>':""}${scare?'<button class="gbtn lt" id="gScare">嚇跑 ⚡</button>':""}${kind==="d"||kind==="b"||kind==="x"?"":'<button class="gbtn lt" id="gNo">先離開</button>'}</div>`);
  const a=$("gA");a.focus();let done=false,ok=false,peeked=false,bonus="",back=0;askT=Date.now();askHint=false;
  const fin=()=>{closeOv();$("gov").onclick=null;if(kind==="x"&&!ok&&back)retreat(back);if(kind==="d")ok?roll():(M.steps=1,toast("可以走 1 步"),hud());if(kind==="b"&&ok&&!M.bossQ.length)islandCleared();if(kind==="t"&&ok)teleport()};
  const go=()=>{if(done){fin();return}done=true;ok=norm(a.value)===x.w;const weak=store.get("sp.miss",[]).includes(x.w);mark(ok,x);
    const pay=(base,what)=>{if(peeked)base=Math.max(1,Math.floor(base/2));const r=reward(x,base,{weak,el:adv});addCoins(r.n,r.n>0?what+(r.why?"（"+r.why+"）":""):what+"：沒有金幣（"+r.why+"）")};
    a.readOnly=true;$("gOk").textContent=kind==="d"&&ok?"擲骰子！":"繼續";$("gov").querySelector("h3").textContent=ok?"答對了！":"答錯了";lockT=Date.now()+450;if(!ok)sfx("no");
    for(const id of["gSay","gNo","gPeek","gScare"])if($(id))$(id).hidden=true;say(x.w);
    if(ok){if(adv&&(kind==="m"||kind==="M")){M.steps++;hud()}if(kind==="b"){M.bossQ.shift();if(!M.bossQ.length){M.boss=0;thingGone("boss")}else pay(2,"島主受傷")}
      else if(kind!=="d"&&key){delete M.things[key];thingGone(key)}
      if(kind==="m"){pay(3,"打倒怪物");taskInc("kill")}else if(kind==="M"){pay(6,"打倒大怪物");taskInc("kill")}
      else if(kind==="c"){taskInc("chest");const r=Math.random();if(r<.35){G.full=Math.min(100,G.full+20);gsave();hud();toast("寶箱裡有蘋果，吃掉了！")}else pay(3+Math.floor(Math.random()*4),"寶箱");bonus=chestBonus()}
      else if(kind==="s"){G.full=Math.min(100,G.full+20);gsave();hud();pay(1,"商人送你蘋果")}
      else if(kind==="x"){if(M.trap)delete M.trap[key];addCoins(1,"躲過"+(TRAP_TXT[M.scn]||["陷阱"])[0])}
      else if(kind!=="b")pay(1,"答對");
      $("gR").innerHTML=`<div class="fb ok"><div style="font-weight:800">${kind==="b"&&!M.bossQ.length?"打倒了！":"答對了！"}</div><div class="w en">${esc(x.w)}</div></div>${adv&&(kind!=="b"||M.bossQ.length)?`<div class="note adv">屬性剋制！金幣 ×1.5${kind==="b"?"":"，多走 1 步"}</div>`:""}${bonus}`;sfx(kind==="b"&&!M.bossQ.length||kind==="M"?"win":"ok")}
    else{if(kind==="m"||kind==="M"){M.steps=0;hud()}
      if(kind==="x"){M.steps=0;back=Math.min(2+(Math.random()<.5?1:0),(M.trail||[]).length);hud()}
      if(kind==="b"){M.steps=0;M.bossQ.push(M.bossQ.shift());M.hearts--;if(M.hearts<=0){M.hearts=3;M.px=M.sx||1;M.py=M.sy||1;if(M.trail)M.trail=[];if(D&&D.grp){D.vx=M.px;D.vy=M.py}
          if(g==="Z"){M.bossQ=finalQ(M.bank||bankOf(M.ik));setTimeout(()=>toast("愛心用完了，最終魔王恢復了，回到起點"),300)}else setTimeout(()=>toast("愛心用完了，回到起點（島主的傷還在）"),300)}hud()}
      $("gR").innerHTML=`<div class="fb no"><div style="font-weight:800">答錯了，正確是：</div><div class="w en">${esc(x.w)}</div><div class="note">你打的：${esc(a.value)||"（空白）"}</div><div class="note">${{m:"怪物擋住了，這回合停在這裡",M:"大怪物擋住了，這回合停在這裡",c:"寶箱還鎖著，下次再試",d:"這回合只能走 1 步",b:"島主反擊！扣 1 顆愛心",t:"傳送門關上了",s:"商人走掉了",v:"藤蔓還纏著，下次再試",x:`往回退 ${back} 格，這回合結束`}[kind]}</div></div>`}
    a.hidden=true;$("gHint").hidden=true;const nt=$("gov").querySelector(".gbox>.note");if(nt)nt.hidden=true;$("gOk").focus({preventScroll:true});$("gOk").scrollIntoView({block:"nearest"})};
  a.onkeydown=e=>{if(e.key!=="Enter")return;if(e.isComposing||e.keyCode===229){setTimeout(()=>{if(!done)go()},120);return}e.preventDefault();if(Date.now()>lockT)go()};
  $("gov").onclick=e=>{const id=e.target.id;if(id==="gOk"&&Date.now()>lockT)go();if(id==="gSay")say(x.w);if(id==="gNo")fin();
    if(id==="gPeek"&&!peeked){peeked=true;askHint=true;useCharge();$("gPeek").hidden=true;$("gHint").textContent=x.w[0]+" "+"_ ".repeat(x.w.length-1)+`（${x.w.length} 個字母）`;a.focus()}
    if(id==="gScare"){useCharge();delete M.things[key];thingGone(key);closeOv();$("gov").onclick=null;toast("怪物被嚇跑了！")}};
}
const PIPS={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]};
const dieSvg=n=>`<svg viewBox="0 0 100 100" width="110" height="110"><rect x="6" y="6" width="88" height="88" rx="20" fill="#fffdf7" stroke="#3a2c33" stroke-width="5"/>${PIPS[n].map(([c,r])=>`<circle cx="${27+c*23}" cy="${27+r*23}" r="8.5" fill="${n===1?"#e0592a":"#3a2c33"}"/>`).join("")}</svg>`;
function roll(){
  const n=1+Math.floor(Math.random()*6);let k=0;
  overlay(`<h3>擲骰子</h3><div id="die" style="display:grid;place-items:center">${dieSvg(1)}</div><div id="dieT" class="note">…</div><div class="row" id="dieB" hidden></div>`);
  const still=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tick=()=>{k++;sfx("tick");if(k<(still?1:12)){$("die").innerHTML=dieSvg(1+Math.floor(Math.random()*6));$("die").style.transform=`rotate(${(k%2?-1:1)*12}deg)`;setTimeout(tick,60+k*12)}
    else{$("die").innerHTML=dieSvg(n);$("die").style.transform="";$("dieT").textContent=`擲出 ${n}！可以走 ${n} 步`;
      if(skill(3)&&n<4){$("dieB").hidden=false;$("dieB").innerHTML=`<button class="gbtn" id="dGo">走 ${n} 步</button><button class="gbtn lt" id="dRe">重擲 ⚡</button>`;
        $("gov").onclick=e=>{if(e.target.id==="dGo"){closeOv();$("gov").onclick=null;M.steps=n;hud()}if(e.target.id==="dRe"){useCharge();$("gov").onclick=null;roll()}}}
      else setTimeout(()=>{closeOv();M.steps=n;hud()},900)}};
  tick();
}
function bfs(sx,sy){const prev={},q=[[sx,sy]],k=(x,y)=>x+","+y;prev[k(sx,sy)]=null;
  while(q.length){const[x,y]=q.shift();if(x===M.ex&&y===M.ey)break;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(M.g[ny]?.[nx]===0&&!(k(nx,ny)in prev)){prev[k(nx,ny)]=[x,y];q.push([nx,ny])}}}
  const path=[];let c=[M.ex,M.ey];if(!(k(...c)in prev))return[];while(c){path.unshift(c);c=prev[k(...c)]}return path}
function teleport(){const p=bfs(M.px,M.py);let i=Math.min(6,p.length-2);while(i>0&&(M.things[p[i][0]+","+p[i][1]]))i--;if(i<=0){toast("傳送門沒有可以落腳的地方");return}
  M.px=p[i][0];M.py=p[i][1];if(M.trail)M.trail=[];revealTraps();toast(`咻！往出口跳了 ${i} 格`);hud()}
function qEvent(){taskInc("q");const r=Math.random();
  if(r<.35)challenge("t");else if(r<.6)challenge("s");
  else if(r<.8){M.steps=Math.max(0,M.steps-1);toast("下雨了，少走 1 步");hud()}
  else addCoins(2,"幸運星")}
function move(dx,dy){
  if(mode!=="maze"||!$("gov").hidden||M.busy)return;
  if(!M.steps){toast("先答題擲骰子");return}
  if(D&&D.ovOn)mapView(false);
  const nx=M.px+dx,ny=M.py+dy;
  if(M.g[ny]?.[nx]!==0){bump=performance.now()+180;return}
  const key=nx+","+ny,th=M.things[key];
  /* trap: you step onto it, then a question pops up */
  if(th==="x"){M.trail.push([M.px,M.py]);M.px=nx;M.py=ny;M.steps--;sfx("step");hud();showTrap(key);revealTraps();M.busy=1;const m0=M;setTimeout(()=>{m0.busy=0;if(mode==="maze"&&M===m0&&M.things[key]==="x")challenge("x",key)},420);return}
  if(th&&th!=="q"){challenge(th,key);return}
  if(nx===M.ex&&ny===M.ey&&M.boss>0){challenge("b");return}
  if(M.trail){M.trail.push([M.px,M.py]);if(M.trail.length>40)M.trail.shift()}M.px=nx;M.py=ny;M.steps--;sfx("step");hud();revealTraps();
  if(th==="q"){delete M.things[key];thingGone(key);qEvent();return}
  if(nx===M.ex&&ny===M.ey){M.steps=0;taskInc("exit");const g=M.isl,ik=M.ik||ikey(g),b=bankOf(ik);addCoins(5+clrN(b)*2,"走出迷宮");const c=collected(ik),t=groupWords(ik).length,need=Math.ceil(t*.8)-c;
    overlay(`<h3>走出${esc(isleName(ik))}的迷宮了！</h3><p>${prog(b).clr.includes(g)?"這座島已經解放了，可以繼續在這裡練字。":`島主還在睡覺。這座島收服 ${c} / ${t} 個字，再收服 ${need} 個（同一個字答對 3 次）島主就會醒來。`}</p>
      <div class="row"><button class="gbtn" id="nx">再探一次</button><button class="gbtn lt" id="im">換一座島</button><button class="gbtn lt" id="hm">回家</button></div>`);
    $("gov").onclick=e=>{const id=e.target.id;if(!["nx","im","hm"].includes(id))return;closeOv();$("gov").onclick=null;if(id==="nx")startIsland();else{mode="home";hud();if(id==="im")islandMap()}}}
}
function finalQ(b){return shuffle([...(BI[b]||BI[SCOPE[0]]).words]).slice(0,15)}
/* the island to open: G.isl ("<bank>:<slot>", or a bare letter from older saves) if it belongs to a bank on screen, else the first island */
function curIsle(){const k=ikey(G.isl||"A"),b=bankOf(k);return SCOPE.includes(b)&&(slotOf(k)==="Z"||BI[b].keys.includes(k))?k:BI[SCOPE[0]].keys[0]}
function newMaze(){
  const ik=curIsle(),bank=bankOf(ik),isl=slotOf(ik),fin=isl==="Z",scn=sceneOf(isl);
  let W2,g,ex,ey,sx=1,sy=1,hgt=null,stairs=[];
  if(scn==="tower")({W2,g,hgt,stairs,sx,sy,ex,ey}=towerGrid());else{
  const n=fin?10:6+Math.floor(Math.random()*3);W2=2*n+1;g=Array.from({length:W2},()=>Array(W2).fill(1));const st=[[1,1]];g[1][1]=0;
  while(st.length){const[x,y]=st[st.length-1];const nb=[[2,0],[-2,0],[0,2],[0,-2]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>0&&b>0&&a<W2-1&&b<W2-1&&g[b][a]);
    if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(Math.random()*nb.length)];g[(y+b)/2][(x+a)/2]=0;g[b][a]=0;st.push([a,b])}
  const walls=[];for(let y=1;y<W2-1;y++)for(let x=1;x<W2-1;x++)if(g[y][x]&&((x%2===0&&y%2===1&&!g[y][x-1]&&!g[y][x+1])||(x%2===1&&y%2===0&&!g[y-1][x]&&!g[y+1][x])))walls.push([x,y]);
  for(let i=0;i<Math.round(walls.length*.12);i++){const j=Math.floor(Math.random()*walls.length);const[x,y]=walls.splice(j,1)[0];g[y][x]=0}
  ex=ey=W2-2}
  const nearStair=(x,y)=>stairs.some(([a,b])=>Math.abs(a-x)+Math.abs(b-y)<=1);
  const free=[];for(let y=1;y<W2;y++)for(let x=1;x<W2;x++)if(!g[y][x]&&x%2===1&&y%2===1&&!(Math.abs(x-sx)<3&&Math.abs(y-sy)<3)&&!(Math.abs(x-ex)<2&&Math.abs(y-ey)<2)&&!nearStair(x,y))free.push([x,y]);
  shuffle(free);
  const things={};const put=(k,c)=>{for(let i=0;i<c&&free.length;i++){const[x,y]=free.pop();things[x+","+y]=k}};
  put("m",fin?8:4+Math.floor(Math.random()*3));put("c",3);put("q",2+Math.floor(Math.random()*2));
  /* monsters carry a word from this island: words you got wrong come first; long words make big monsters */
  const pool=groupWords(ik),miss=shuffle(store.get("sp.miss",[]).map(findW).filter(x=>x&&pool.includes(x)));
  const words={},used=new Set();for(const k of Object.keys(things))if(things[k]==="m"){let w=miss.pop();for(let i=0;!w||used.has(w.w)&&i<6;i++)w=pickWord(ik);used.add(w.w);words[k]=w;if(w.w.length>=9)things[k]="M"}
  const cleared=prog(bank).clr.includes(isl)&&!fin,awake=!cleared&&bossAwake(ik);let bossQ=[];
  if(awake){if(fin)bossQ=finalQ(bank);else{const d=store.get("sp.dex",{});bossQ=shuffle(pool.filter(x=>(d[x.w]||0)<3));if(bossQ.length<3)bossQ.push(...shuffle(pool.filter(x=>!bossQ.includes(x))).slice(0,3-bossQ.length))}}
  /* monster elements + shapes (old saves/mazes without M.mon fall back to plain monsters with no element) */
  const mon={};for(const k of Object.keys(things))if(things[k]==="m"||things[k]==="M")mon[k]={sh:monShape(isl),el:monEl(isl)};
  const bossEl=isl==="Z"?(Math.random()<.5?"light":"dark"):(ISLE_EL[isl]||[])[0]||"";
  const xt=scn?sceneExtras(scn,g,things,ex,ey,sx,sy,hgt):{trap:null,bridge:[],ice:[]};
  M={g,W:W2,px:sx,py:sy,sx,sy,ex,ey,things,words,steps:0,isl,ik,bank,awake,cleared,bossQ,boss:bossQ.length,hearts:3,mon,bossEl,scn,hgt,stairs,trap:xt.trap,bridge:xt.bridge,ice:xt.ice,trail:[]};
}
function hud(){
  curShow("coins");curShow("gem");$("gFull").style.width=Math.round(G.full)+"%";$("gLv").textContent=plevel();
  $("gName").textContent=(G.name||PETS[G.pet]?.[0]||"")+(PETS[G.pet]?" "+stars(petStar(G.pet)):"");curShow("frag");$("gCh").textContent=plevel()>=2?" ⚡"+G.ch:"";
  const mz=mode==="maze";
  $("gHome").hidden=!mz;$("gGo").hidden=mz;$("gFeed").hidden=mz;$("gGacha").hidden=mz;$("dpad").hidden=!mz||!M||!M.steps;
  $("gRoll").hidden=!mz||!M||M.steps>0;{const b=$("gMap"),on=mz&&!!M&&!!D&&!!D.grp;b.hidden=!on;if(on)b.textContent=D.ovOn?"回到寵物":"看全圖"}$("gHp").hidden=!mz||!M;if(mz&&M)$("gHp").textContent="♥".repeat(M.hearts)+"♡".repeat(3-M.hearts);$("gSteps").hidden=!mz||!M||!M.steps;if(mz&&M)$("gSteps").textContent=`還可以走 ${M.steps} 步`;
}

$("gRoll").onclick=()=>{if(mode==="maze"&&$("gov").hidden&&!M.steps)challenge("d")};
$("gGo").onclick=()=>{if(!G.pet){pickPet();return}islandMap()};
$("gHome").onclick=()=>{mode="home";closeOv();hud()};
$("gFeed").onclick=()=>{if(!G.pet){pickPet();return}shop()};
$("gGacha").onclick=()=>{if(!G.pet){pickPet();return}gacha("egg")};
$("gPet").onclick=pickPet;
$("dpad").onclick=e=>{const b=e.target.closest("[data-d]");if(!b)return;const[dx,dy]=b.dataset.d.split(",").map(Number);move(dx,dy)};
addEventListener("keydown",e=>{if(mode!=="maze"||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||""))return;
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(d){e.preventDefault();move(...d)}});
for(const ev of["pointerdown","pointerup"])$("gMap").addEventListener(ev,e=>e.stopPropagation());
$("gMap").onclick=()=>{if(mode!=="maze"||!$("gov").hidden||!D||!D.grp)return;mapView(!D.ovOn)};
{let sx=0,sy=0,skip=false;const sc=$("scr");sc.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;skip=false;
   if(mode==="maze"&&D&&D.grp&&performance.now()<(D.introUntil||0)+700&&D.bl>0&&!D.ovOn){D.introUntil=0;D.bl=0;D.dirty=true;skip=true}});
 sc.addEventListener("pointerup",e=>{if(skip||mode!=="maze"||!$("gov").hidden)return;let dx=e.clientX-sx,dy=e.clientY-sy;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24){/* tap: step toward where you tapped, from the middle of the screen */const r=sc.getBoundingClientRect();dx=e.clientX-(r.left+r.width/2);dy=e.clientY-(r.top+r.height*.55);if(Math.max(Math.abs(dx),Math.abs(dy))<20)return}
  Math.abs(dx)>Math.abs(dy)?move(Math.sign(dx),0):move(0,Math.sign(dy))})}
setInterval(()=>{decay();hud()},60000);
hud();

/* ==================== js/save-ui.js ==================== */
/* 單字收藏、進度碼備份與還原、跨分頁同步、備份提醒 */
/* word collection */
function mCls(sc){return sc>=80?"mg":sc>=40?"my":"mr"}
function renderDex(){const d=store.get("sp.dex",{}),MS=store.get("sp.mast",{});const wk=weakest(10).filter(x=>MS[x.w]&&mScore(MS[x.w])<80);$("weak10").innerHTML=wk.length?"最不熟的字："+wk.map(x=>`<button class=\"chip en\" data-w=\"${esc(x.w)}\">${esc(x.w)} ${mScore(MS[x.w])}</button>`).join(" "):"";const got=W.filter(x=>(d[x.w]||0)>=3).length;$("dexN").textContent=`已收服 ${got} / ${W.length}`;$("dexAll").textContent=W.length;
  $("dexG").innerHTML=W.map(x=>{const n=Math.min(3,d[x.w]||0);const sc=mScore(MS[x.w]),mc=MS[x.w]?mCls(sc):"";return n>=3?`<button class="got ${mc}" data-w="${esc(x.w)}" title="熟悉度 ${sc}"><b class="en">${esc(x.w)}</b><span>${esc(x.zh)}</span><i class="ms">熟悉度 ${sc}</i></button>`
    :`<button disabled class="${mc}"><b class="en">? ? ?</b><span>${esc(x.zh)}</span> <i>${"●".repeat(n)}${"○".repeat(3-n)}</i></button>`}).join("")}
$("dexG").onclick=e=>{const b=e.target.closest("[data-w]");if(b)say(b.dataset.w)};$("weak10").onclick=e=>{const b=e.target.closest("[data-w]");if(b)say(b.dataset.w)};
/* keep data on this device: ask the browser not to clear it; move it with a code */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})}catch{}
const BK=[...PROG,...PREF];
$("bkOut").onclick=async()=>{const o={};for(const k of BK)o[k]=store.get(k,null);const code=btoa(unescape(encodeURIComponent(JSON.stringify(o))));try{localStorage.setItem("sp.bk",JSON.stringify({at:Date.now(),got:dexGot()}))}catch{}$("bkBar").hidden=true;
  $("bkBox").hidden=false;$("bkTxt").value=code;$("bkMsg").textContent="";try{await navigator.clipboard.writeText(code);$("bkMsg").textContent="已複製，貼到另一台裝置的「貼上進度碼」。"}catch{$("bkTxt").select();$("bkMsg").textContent="請手動全選複製上面的文字。"}};
$("bkIn").onclick=()=>{$("bkBox").hidden=false;$("bkTxt").value="";$("bkTxt").focus();$("bkMsg").textContent="把進度碼貼在上面，再按「還原這個進度」。"};
$("bkGo").onclick=()=>{try{const o=JSON.parse(decodeURIComponent(escape(atob($("bkTxt").value.trim()))));for(const k of BK)if(k in o&&o[k]!==null)store.set(k,o[k]);try{localStorage.setItem("sp.t",String(Date.now()))}catch{}$("bkMsg").textContent="還原好了，重新整理頁面就會看到。"}catch{$("bkMsg").textContent="這個進度碼看不懂，請確認有完整複製。"}};

/* another tab on this device saved newer progress: reload instead of overwriting it with this tab's old copy */
addEventListener("storage",e=>{if(e.key!=="sp.t"||SY.stale)return;SY.stale=true;
  if(navigator.onLine!==false){location.reload();return}
  const c=document.createElement("div");c.style.cssText="position:fixed;inset:0;z-index:100;background:#000a;display:grid;place-items:center;color:#fff;font:18px/1.6 sans-serif;text-align:center;padding:20px";
  c.innerHTML='<div>另一個分頁有新的進度，這個分頁先停下來。<br><button class="btn" style="margin-top:12px">重新整理</button></div>';c.querySelector("button").onclick=()=>location.reload();document.body.appendChild(c)});
function dexGot(){const d=store.get("sp.dex",{});return Object.values(d).filter(n=>n>=3).length}
function bkRemind(){const bar=$("bkBar");if(!bar)return;
  try{localStorage.setItem("sp.probe","1");if(localStorage.getItem("sp.probe")!=="1")SY.localOK=false}catch{SY.localOK=false}
  if(!SY.localOK){bar.className="bkbar bad";$("bkBarT").textContent="這個瀏覽器存不了進度（可能是無痕視窗）。請改用一般視窗開，或玩完按「複製進度碼」保存。";bar.hidden=false;return}
  if(SY.bkX)return;const bk=store.get("sp.bk",{at:0,got:0}),got=dexGot(),has=!!store.get("sp.pet",{}).pet||got>0;if(!has)return;
  const days=(Date.now()-(bk.at||0))/864e5,last=Number(store.get("sp.seen",0))||0;
  let why="";if(got-(bk.got||0)>=10)why=`又收服了 ${got-(bk.got||0)} 個字，`;else if(days>=5&&last&&Date.now()-last>5*864e5)why="好幾天沒來了，";else if(!bk.at&&got>=3)why="還沒備份過，";
  if(why){bar.className="bkbar";$("bkBarT").textContent=why+"按一下把進度碼存起來，進度不見時才拿得回來。";bar.hidden=false}}
$("bkBarGo").onclick=()=>{location.hash="#game";setTimeout(()=>{$("bkOut").scrollIntoView({block:"center"});$("bkOut").onclick()},50)};
$("bkBarX").onclick=()=>{$("bkBar").hidden=true;SY.bkX=1};
bkRemind();try{localStorage.setItem("sp.seen",String(Date.now()))}catch{}
setInterval(bkRemind,60000);

/* ==================== js/race.js ==================== */
/* 拼字比賽（比賽碼、出題、計時、成績碼、評審排名） */
/* ---------- race: same 10 words for everyone with the same race code; fastest total time wins ---------- */
const RACE_N=10,PEN_WRONG=5000,PEN_HINT=3000,SALT="xmas-spell-150";
function h32(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h}
function raceWords(code){code=raceParse(code,OLD_TAG).full;const pool=racePool(raceTag(code));if(!pool)return null;let a=h32("race:"+code)||1;const rnd=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
  const ws=[...pool];for(let i=ws.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[ws[i],ws[j]]=[ws[j],ws[i]]}return ws.slice(0,RACE_N)}
const raceCode=s=>String(s||"").toUpperCase().replace(/[^0-9A-Z]/g,"").slice(0,12);
/* race codes carry the bank: "<TAG>/<CODE>" (TAG = bank id in capitals, ALL = every bank mixed). A code without a tag is the first
   batch (xmas150), so old codes, records and result codes keep working; for xmas150 the bare code is also how it is stored. */
const OLD_TAG=OLD_BANK.toUpperCase(),bankTag=b=>b==="all"?"ALL":String(b).toUpperCase();
function raceParse(input,defTag){const s=String(input||"").toUpperCase().trim(),i=s.indexOf("/");
  const tag=i>=0?s.slice(0,i).replace(/[^0-9A-Z_-]/g,""):defTag,code=raceCode(i>=0?s.slice(i+1):s);
  return{tag,code,full:!code?"":tag===OLD_TAG?code:tag+"/"+code}}
const raceTag=full=>String(full).includes("/")?String(full).split("/")[0]:OLD_TAG;
const raceShow=full=>!full?"":String(full).includes("/")?full:OLD_TAG+"/"+full;
const raceBankName=tag=>tag==="ALL"?"全部混合":(BANKS.find(b=>bankTag(b.id)===tag)||{}).short||"";
function racePool(tag){if(tag==="ALL"){const seen=new Set(),out=[];for(const b of BANKS)for(const x of b.words)if(!seen.has(x.w)){seen.add(x.w);out.push(x)}return out}
  const b=BANKS.find(b=>bankTag(b.id)===tag);return b?b.words:null}
function defCode(){const d=new Date();return"DAY"+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")}
const fmtS=ms=>(ms/1000).toFixed(1)+" 秒";
function resultCode(r){const body={v:1,n:r.n,c:r.c,t:r.t,e:r.e,h:r.h,d:r.d};const k=h32(SALT+JSON.stringify(body)).toString(36);return btoa(unescape(encodeURIComponent(JSON.stringify({...body,k}))))}
function readResult(txt){try{const o=JSON.parse(decodeURIComponent(escape(atob(txt.trim()))));const{k,...body}=o;if(o.v!==1||h32(SALT+JSON.stringify(body)).toString(36)!==k)return null;return o}catch{return null}}
function lbFor(code){return(store.get("sp.raceLB",{})[code]||[]).slice().sort((a,b)=>a.t-b.t)}
function lbHtml(code){const lb=lbFor(code);return lb.length?`<table class="rtab"><tr><th>名次</th><th>名字</th><th>時間</th><th>錯</th></tr>${lb.slice(0,10).map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.n)}</td><td>${fmtS(r.t)}</td><td>${r.e}</td></tr>`).join("")}</table>`:'<p class="note">這台裝置還沒有人比過這個比賽碼。</p>'}
let RC=null;
function raceSetup(){clearInterval(RC&&RC.iv);RC=null;$("setup").hidden=true;$("run").hidden=false;
  const name=store.get("sp.raceName","")||G.name||"",defTag=bankTag(CUR),last=store.get("sp.raceCode",""),code=last&&raceTag(last)===defTag?raceParse(last,defTag).code||String(last).split("/").pop():defCode();
  $("run").innerHTML=`<div class="res race"><h3 style="margin:0">🏁 拼字比賽</h3><p class="note">看中文打英文，10 題，比誰最快。答錯要改到對才能下一題，每錯一次加 5 秒；用提示加 3 秒。<br>同一個比賽碼，大家拿到的 10 個字一樣。老師或家長可以指定比賽碼。</p>
  <label for="rcName">名字</label><input id="rcName" maxlength="12" value="${esc(name)}" autocomplete="off">
  <label for="rcCode">比賽碼</label><input id="rcCode" class="en" maxlength="28" value="${esc(code)}" autocomplete="off" autocapitalize="characters">
  <p class="note rcfull" id="rcFull"></p>
  <div class="row" style="margin-top:12px"><button class="btn" id="rcGo">開始比賽</button><button class="btn alt" id="rcJudge">裁判：看成績碼排名</button><button class="btn alt" id="rcBack">回設定</button></div>
  <h4 style="margin:16px 0 0">這台裝置的排行榜（<span id="rcLbC"></span>）</h4><div id="rcLb"></div>
  <p class="note">好幾個人輪流用同一台比：每個人輸入自己的名字再按開始，排行榜會一起排。</p></div>`;
  const upd=()=>{const r=raceParse($("rcCode").value,defTag),nm=raceBankName(r.tag),other=[...BANKS.map(b=>bankTag(b.id)),...(BANKS.length>1?["ALL"]:[])].find(t=>t!==r.tag);$("rcLbC").textContent=raceShow(r.full);$("rcLb").innerHTML=r.full?lbHtml(r.full):"";
    $("rcFull").innerHTML=!r.code?"":nm?`題庫：<b>${esc(nm)}</b>　完整比賽碼 <b class="en">${esc(raceShow(r.full))}</b>（傳給別人時給這個，大家才會考一樣的字）。${other?`<br>想比別的題庫，在碼前面加題庫代號，例如 ${esc(other)}/${esc(r.code)}，或在最上面換題庫。`:""}`:`<span style="color:#e5534b">這台裝置沒有「${esc(r.tag)}」這個題庫，請確認比賽碼，或重新整理網頁。</span>`};
  $("rcCode").oninput=upd;upd();
  $("rcBack").onclick=()=>{$("run").hidden=true;$("setup").hidden=false};$("rcJudge").onclick=raceJudge;
  $("rcGo").onclick=()=>{const n=$("rcName").value.trim().slice(0,12),c=raceParse($("rcCode").value,defTag).full;if(!n){$("rcName").focus();return}if(!c||!raceWords(c)){$("rcCode").focus();return}
    store.set("sp.raceName",n);store.set("sp.raceCode",c);unlockTTS();raceStart(n,c)}}
/* iPad Safari only lets speech start from a tap; a silent utterance inside the tap unlocks later timer-started speech (race countdown) */
function unlockTTS(){if(!hasTTS)return;try{const u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u)}catch(e){}}
function raceStart(n,c){const words=raceWords(c),best=(store.get("sp.race",{})[c]||null);RC={n,c,words,qi:0,pen:0,e:0,h:0,splits:[],t0:0,best,iv:0,hinted:false};
  let k=3;const tick=()=>{$("run").innerHTML=`<div class="res"><div class="note">${esc(n)} 準備好了嗎？</div><div class="rbig">${k||"開始！"}</div></div>`;sfx(k?"tick":"win");
    if(k-->0)setTimeout(tick,800);else setTimeout(()=>{RC.t0=Date.now();RC.iv=setInterval(raceClock,100);raceAsk()},500)};tick()}
function raceNow(){return Date.now()-RC.t0+RC.pen}
function raceClock(){if(!RC||!$("rcClk"))return;const t=raceNow();$("rcClk").textContent=fmtS(t);if(RC.best&&$("rcGh")){const done=RC.best.splits.filter(x=>x<=t).length;$("rcGh").style.width=(done/RACE_N*100)+"%"}}
function raceAsk(){const x=RC.words[RC.qi];RC.hinted=false;RC.wrongNow=false;askT=Date.now();askHint=false;
  $("run").innerHTML=`<div class="prog"><span>${esc(RC.n)}　第 ${RC.qi+1} / ${RACE_N} 題</span><span class="rclock" id="rcClk">${fmtS(raceNow())}</span></div>
  <div class="rtr"><i class="me" style="width:${RC.qi/RACE_N*100}%"></i>${RC.best?`<i class="gh" id="rcGh" style="width:0"></i>`:""}</div>${RC.best?`<div class="note">灰色是你在這個比賽碼的最佳紀錄 ${fmtS(RC.best.t)}</div>`:""}
  <div class="qtag"><div class="ask"><div><div class="zh">${esc(x.zh)}</div><div class="pos">${esc(x.pos)}　寫出英文單字</div></div><button class="play" id="rcPl" aria-label="再聽一次">${SPK}</button></div><div class="hint en" id="rcHint"></div>
  <input class="ans en" id="rcA" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="寫出單字">
  <div class="row"><button class="btn" id="rcOk">送出</button><button class="btn alt" id="rcHn">提示（+3 秒）</button><button class="btn alt" id="rcQuit">放棄</button></div><div id="rcFb"></div></div>`;
  const a=$("rcA");a.focus();raceClock();$("rcPl").onclick=()=>{say(x.w);a.focus()};say(x.w);
  const sub=()=>{const v=norm(a.value);if(!v)return;if(v===x.w){if(!RC.wrongNow)mark(true,x);RC.wrongNow=false;sfx("ok");RC.splits.push(raceNow());RC.qi++;RC.qi<RACE_N?raceAsk():raceEnd()}
    else{if(!RC.wrongNow)mark(false,x);RC.wrongNow=true;RC.e++;RC.pen+=PEN_WRONG;sfx("no");raceClock();$("rcFb").innerHTML=`<div class="fb no"><b>不對，+5 秒，再拼一次</b></div>`;a.select()}};
  a.onkeydown=e=>{if(e.key!=="Enter")return;if(e.isComposing||e.keyCode===229){setTimeout(sub,120);return}e.preventDefault();sub()};
  $("rcOk").onclick=sub;$("rcHn").onclick=()=>{if(RC.hinted)return;RC.hinted=true;askHint=true;RC.h++;RC.pen+=PEN_HINT;raceClock();$("rcHint").textContent=x.w[0]+" "+"_ ".repeat(x.w.length-1)+`（${x.w.length} 個字母）`;a.focus()};
  $("rcQuit").onclick=()=>{clearInterval(RC.iv);RC=null;raceSetup()}}
function raceEnd(){clearInterval(RC.iv);const r={n:RC.n,c:RC.c,t:raceNow(),e:RC.e,h:RC.h,d:Date.now()},per=RC.splits.map((t,i)=>t-(i?RC.splits[i-1]:0));
  const all=store.get("sp.race",{}),old=all[r.c],nb=!old||r.t<old.t;if(nb){all[r.c]={t:r.t,splits:RC.splits,at:r.d};store.set("sp.race",all)}
  const lb=store.get("sp.raceLB",{});lb[r.c]=[...(lb[r.c]||[]),{n:r.n,t:r.t,e:r.e,at:r.d}].sort((a,b)=>a.t-b.t).slice(0,30);store.set("sp.raceLB",lb);
  if(nb&&old&&store.get("sp.raceGem","")!==today()){store.set("sp.raceGem",today());addGem(1,"比賽打破自己的紀錄")}
  const slow=per.map((t,i)=>[t,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]),code=resultCode(r);sfx(nb?"win":"ok");
  $("run").innerHTML=`<div class="res race"><div class="note">${esc(r.n)}　比賽碼 ${esc(raceShow(r.c))}（${esc(raceBankName(raceTag(r.c)))}）</div><div class="big">${fmtS(r.t)}</div>
  <div style="font-size:18px;font-weight:700">${nb?(old?"打破自己的紀錄！":"第一次完成這個比賽碼！"):"最佳紀錄 "+fmtS(old.t)}</div><div class="note">答錯 ${r.e} 次（+${r.e*5} 秒）、提示 ${r.h} 次（+${r.h*3} 秒）</div>
  <table class="rtab"><tr><th>#</th><th>單字</th><th>用時</th></tr>${RC.words.map((x,i)=>`<tr class="${slow.includes(i)?"slow":""}"><td>${i+1}</td><td class="en">${esc(x.w)} <span class="note">${esc(x.zh)}</span></td><td>${fmtS(per[i])}</td></tr>`).join("")}</table>
  <p class="note">紅色是最慢的 3 個字，多練幾次會更快。</p>
  <label>成績碼（複製傳給老師或家長，在「裁判」貼上就能排名）</label><textarea id="rcCodeOut" rows="3" readonly>${code}</textarea>
  <div class="row"><button class="btn" id="rcCopy">複製成績碼</button><button class="btn" id="rcAgain">再比一次</button><button class="btn alt" id="rcNext">換人比</button><button class="btn alt" id="rcBack2">回設定</button></div>
  <h4 style="margin:12px 0 0">這台裝置的排行榜</h4>${lbHtml(r.c)}</div>`;
  const c=r.c,n=r.n;RC=null;
  $("rcCopy").onclick=async()=>{try{await navigator.clipboard.writeText(code);toast("已複製成績碼")}catch{$("rcCodeOut").select()}};
  $("rcAgain").onclick=()=>{unlockTTS();raceStart(n,c)};$("rcNext").onclick=()=>{store.set("sp.raceName","");raceSetup()};$("rcBack2").onclick=()=>{$("run").hidden=true;$("setup").hidden=false}}
function raceJudge(){$("run").innerHTML=`<div class="res race"><h3 style="margin:0">裁判：成績碼排名</h3><p class="note">把每個人的成績碼貼在下面，一行一個（直接整段貼上也可以），按「排名」。被改過的成績碼會標出來。</p>
  <textarea id="jdIn" rows="8"></textarea><div class="row"><button class="btn" id="jdGo">排名</button><button class="btn alt" id="jdBack">回比賽</button></div><div id="jdOut"></div></div>`;
  $("jdBack").onclick=raceSetup;
  $("jdGo").onclick=()=>{const parts=$("jdIn").value.split(/\s+/).filter(Boolean);let bad=0;const by={};
    for(const p of parts){const o=readResult(p);if(!o){bad++;continue}(by[o.c]=by[o.c]||[]).push(o)}
    $("jdOut").innerHTML=(bad?`<p class="note" style="color:#e5534b">有 ${bad} 個成績碼看不懂或被改過，沒有算進排名。</p>`:"")+(Object.keys(by).length?Object.entries(by).map(([c,rs])=>{const seen={};const best=rs.sort((a,b)=>a.t-b.t).filter(r=>{const k=r.n;if(seen[k])return false;return seen[k]=1});
      return`<h4 style="margin:12px 0 0">比賽碼 ${esc(raceShow(c))}（${best.length} 人）</h4><table class="rtab"><tr><th>名次</th><th>名字</th><th>時間</th><th>錯</th><th>提示</th></tr>${best.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.n)}</td><td>${fmtS(r.t)}</td><td>${r.e}</td><td>${r.h}</td></tr>`).join("")}</table>`}).join(""):'<p class="note">還沒有可以排名的成績碼。</p>')}}
$("goRace").onclick=raceSetup;
/* ==================== js/main.js ==================== */
/* 開機：每日寶石、除錯掛勾 __g、題庫選單、分頁路由 */
/* daily gem for opening the game */
if(store.get("sp.gemDay","")!==today()){store.set("sp.gemDay",today());setTimeout(()=>addGem(1,"今天第一次來玩"),1500)}

if(store.get("sp.debug",0))window.__g={get M(){return M},addCoins,addGem,move,get D(){return D},reward,W,earnNote,pickWord,dailyGroups,G,startIsland,islandMap,shop,collected,todayTasks,taskLog,get mode(){return mode},
  gacha,gachaStar,gachaRoll,gachaGive,gachaPull,gachaFree,gachaReveal,exchangePet,exchangeAcc,checkDexGems,petDexCount,renderPetDex,pickPet,petList,curKey,revealCard,chestBonus,isleBonus,islandCleared,challenge,
  beats,BEATS,EL_ALL,ISLE_EL,MON_SHAPES,MON_ALL,monEl,monShape,monKey,bossKey,newMaze,bringPet,chartHtml,ISLE,exchangeScreen,get EXS(){return EXS},
  PET_INFO,ACC_INFO,ELEM_INFO,PET_SVG,STAR_P,FRAG,EXC,ACC_POOL,OLD5,petsOfStar,accsOfStar,accInfo,petPrice,accPrice,hud,gsave,drawPet,sticker,
  sceneOf,setScene:s=>{SCN_FORCE=s},revealTraps,retreat,floorH,distFrom,towerGrid,
  BANKS,BI,CUR,SCOPE,GROUPS,groupWords,ikey,prog,clrN,raceWords,raceParse,raceShow,weakest,unseen,finalQ,curIsle};
/* word bank menu in the header: newest batch first, then 全部混合. Switching saves the choice and reloads (a running maze or quiz is not saved anyway, so ask first) */
{const sel=$("bankSel"),opts=BANKS.map(b=>[b.id,`${b.short}（${b.words.length} 字）`]);
  if(BANKS.length>1)opts.push(["all",`全部混合（${new Set(BANKS.flatMap(b=>b.words.map(x=>x.w))).size} 字）`]);
  sel.innerHTML=opts.map(([v,t])=>`<option value="${v}">${esc(t)}</option>`).join("");sel.value=CUR;
  sel.onchange=()=>{const v=sel.value;if(v===CUR)return;const busy=mode==="maze"||!$("run").hidden;
    if(busy&&!confirm("換題庫會結束現在的探險或小考（金幣、收服的字都已經存好了）。要換嗎？")){sel.value=CUR;return}
    store.set("sp.bank",v);location.reload()};
  $("hTitle").textContent=bankTitle();document.title=bankTitle();$("fAll").textContent=`全部 ${W.length} 個`}
/* tabs */
document.addEventListener("click",e=>{const c=e.target.closest("#dailyQ .dcard");if(!c)return;fillRange();$("oRange").value=c.dataset.g;$("go").scrollIntoView({block:"center",behavior:"smooth"});$("go").focus({preventScroll:true})});
function route(){renderCards();renderTasks();if($("earnN"))$("earnN").textContent=" "+earnNote();const h=["#learn","#quiz","#game"].includes(location.hash)?location.hash:"#learn";
  for(const[id,tab]of[["learn","tLearn"],["quiz","tQuiz"],["game","tGame"]]){const on=h==="#"+id;$(id).hidden=!on;on?$(tab).setAttribute("aria-current","page"):$(tab).removeAttribute("aria-current")}
  if(h==="#game"){gsize();hud();renderDex();renderPetDex();if(!G.pet)pickPet()}}
addEventListener("hashchange",route);
renderLearn();route();
}
