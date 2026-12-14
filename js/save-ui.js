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

