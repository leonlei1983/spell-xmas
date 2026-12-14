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
