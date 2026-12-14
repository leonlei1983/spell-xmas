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
