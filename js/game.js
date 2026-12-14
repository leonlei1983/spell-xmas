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

