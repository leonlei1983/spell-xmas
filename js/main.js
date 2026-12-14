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
