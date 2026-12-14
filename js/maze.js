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
  $("gCoins").textContent=G.coins;$("gGem").textContent=G.gem||0;$("gFull").style.width=Math.round(G.full)+"%";$("gLv").textContent=plevel();
  $("gName").textContent=(G.name||PETS[G.pet]?.[0]||"")+(PETS[G.pet]?" "+stars(petStar(G.pet)):"");$("gFrag").textContent=G.frag||0;$("gCh").textContent=plevel()>=2?" ⚡"+G.ch:"";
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

