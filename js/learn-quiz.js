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

