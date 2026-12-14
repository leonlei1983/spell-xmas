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
