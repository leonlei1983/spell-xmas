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
