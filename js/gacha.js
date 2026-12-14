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

