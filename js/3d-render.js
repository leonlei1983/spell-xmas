/* 鏡頭（跟隨、看全圖）、預先編譯、建 3D 迷宮、每幀繪製 */
/* camera: follow pose, whole-map pose, and the blend between them (intro pan on arrival, "看全圖" button) */
/* compile the shader kinds the scenes use, a few per idle tick, so the first island does not stall on shader compiles */
function prewarm3d(){if(!init3d()||D.warmed)return;D.warmed=1;const T=D.T,box=()=>new T.BoxGeometry(.1,.1,.1),vc=()=>{const g=box(),n=g.attributes.position.count;g.setAttribute("color",new T.BufferAttribute(new Float32Array(n*3).fill(1),3));return g};
  const tx=glowTex(),S=T.MeshStandardMaterial,mk=[],im=(g,m,c=true)=>{const o=new T.InstancedMesh(g,m,1);o.setMatrixAt(0,new T.Matrix4());if(c)o.setColorAt(0,new T.Color(1,1,1));return o};
  const add=f=>mk.push(f);
  add(()=>im(vc(),new S({vertexColors:true,flatShading:true})));add(()=>im(vc(),new S({vertexColors:true}),false));add(()=>new T.Mesh(vc(),new S({vertexColors:true,flatShading:true})));
  add(()=>new T.Mesh(box(),new S()));add(()=>im(box(),new S()));add(()=>new T.Mesh(box(),new S({map:tx})));add(()=>im(box(),new S({map:tx})));
  add(()=>im(box(),new S({map:tx,emissiveMap:tx}),false));add(()=>new T.Mesh(box(),new S({map:tx,emissiveMap:tx})));add(()=>new T.Mesh(box(),new S({side:T.DoubleSide})));
  add(()=>new T.Mesh(box(),new S({side:T.DoubleSide,flatShading:true})));add(()=>new T.Mesh(box(),new S({flatShading:true})));add(()=>im(box(),new S(),false));
  add(()=>new T.Points(box(),new T.PointsMaterial({map:tx,transparent:true})));add(()=>new T.Sprite(new T.SpriteMaterial({map:tx})));add(()=>new T.Mesh(box(),new T.MeshBasicMaterial({transparent:true})));
  add(()=>new T.Mesh(box(),new T.MeshBasicMaterial({side:T.DoubleSide})));
  const grp=new T.Group();let i=0;const step=()=>{if(mode==="maze"&&D.grp||i>=mk.length){D.S.remove(grp);return}while(grp.children.length)grp.remove(grp.children[0]);for(let k=0;k<3&&i<mk.length;k++)grp.add(mk[i++]());D.S.add(grp);try{const cam=D.wcam||(D.wcam=new T.PerspectiveCamera(50,1,.01,10));cam.position.set(0,0,.6);cam.lookAt(0,0,0);D.R.shadowMap.needsUpdate=true;D.R.render(D.S,cam)}catch{}D.S.remove(grp);setTimeout(step,40)};setTimeout(step,80)}
function camPoses(){const C=D.C,o=D.o,W=M.W,a=C.aspect,top=M.scn==="tower"&&floorH(M.px,M.py)>=2*TIER_H-.01;
  const far=(a<1?1.4:1)*(M.scn==="tower"?(top?1.3:1.1):1),lz=top?1.1:.4;
  const fp=[D.cx,8.2*far+D.vh,D.cz+5.4*far],fl=[D.cx,D.vh,D.cz-lz];
  const vf=Math.tan(21*Math.PI/180),hf=vf*a,R=W*.5+1.2,d=Math.max(R*1.06/vf,R*1.06/hf),ol=[0,0,-W*.09-.6],dir=[0,.86,.51];
  return[fp,fl,[ol[0]+dir[0]*d,ol[1]+dir[1]*d,ol[2]+dir[2]*d],ol]}
function mapView(on){if(!D||!D.grp||mode!=="maze")return;D.ovOn=on;D.ovUntil=on?performance.now()+3000:0;D.dirty=true;hud()}
function build3d(){
  if(!init3d())return;const{T,S,R}=D;if(D.grp){S.remove(D.grp);D.grp.traverse(m=>{if(m.geometry)m.geometry.dispose()})} /* materials are not disposed: that keeps their compiled shaders, so the next island opens faster */
  if(!D.ro&&window.ResizeObserver){D.ro=new ResizeObserver(()=>{D.sizeDirty=true;D.dirty=true});D.ro.observe($("scr"))}D.sizeDirty=true;D.dirty=true;const g=new T.Group();D.grp=g;S.add(g);
  const W=M.W,o=-(W-1)/2;D.o=o;const rnd=(a,b)=>a+Math.random()*(b-a);
  const lin=c=>new T.Color(c).convertSRGBToLinear();const std=(c,o2={})=>{const m=new T.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},o2));m.color=lin(c);if(o2.emissive)m.emissive=lin(o2.emissive);return m};
  /* water + island */
  const TH=ISLE[M.isl]||ISLE.A,scn=M.scn||"";D.anim=[];D.onTheme=[];D.vh=floorH(M.px,M.py);
  /* arriving on a scene island: start on the whole map for a moment, then glide down to the pet (tap to skip) */
  D.ovOn=false;D.ovUntil=0;D.bl=scn?1:0;D.introUntil=scn?performance.now()+700:0;D.lastT=0;
  if(scn)buildScene(scn,{T,g,std,lin,rnd,o,W});else{
  const water=new T.Mesh(new T.CircleGeometry(W*1.6,48),std(0x7cc9de,{roughness:.35}));water.rotation.x=-Math.PI/2;water.position.y=-.55;water.receiveShadow=true;g.add(water);
  const isl=new T.Mesh(new T.CylinderGeometry(W*.82,W*.9,.9,40,1),std(TH[1]));isl.position.y=-.47;isl.receiveShadow=true;g.add(isl);
  const sand=new T.Mesh(new T.CylinderGeometry(W*.9,W*.96,.5,40,1),std(0xf0dcaa));sand.position.y=-.72;g.add(sand);
  /* path floor */
  const path=new T.Mesh(rbox(W-.2,.12,W-.2,.05,2),std(TH[2]));path.position.y=-.04;path.receiveShadow=true;g.add(path);
  /* hedges: rounded boxes, one InstancedMesh, slight colour variety */
  let n=0;for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(M.g[y][x])n++;
  const hedge=new T.InstancedMesh(rbox(1,.62,1,.16),std(0xffffff),n);hedge.castShadow=hedge.receiveShadow=true;
  const mt=new T.Matrix4(),col=new T.Color();let i=0;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(M.g[y][x]){mt.makeTranslation(o+x,.31,o+y);hedge.setMatrixAt(i,mt);col.setHSL(TH[3]+rnd(-.02,.02),M.isl==="Z"?.6:.45,(M.isl==="Z"?.45:.38)+rnd(-.04,.04)).convertSRGBToLinear();hedge.setColorAt(i,col);i++}
  g.add(hedge);
  /* decoration around the maze: depends on the island */
  {const kind=TH[4],hue=TH[5],nt=Math.round(W*1.4),q=new T.Quaternion(),sc=new T.Vector3(),pos=new T.Vector3(),up=new T.Vector3(0,1,0);
   const parts={tree:[[new T.CylinderGeometry(.08,.12,.5,6),0x8a5a3a,.25,false],[new T.IcosahedronGeometry(.42,0),null,.75,true]],
     pine:[[new T.CylinderGeometry(.07,.1,.4,6),0x7a4f30,.2,false],[new T.ConeGeometry(.42,1.1,7),null,.85,true]],
     house:[[new T.BoxGeometry(.7,.55,.7),0xfbf3e4,.28,false],[new T.ConeGeometry(.6,.45,4),null,.78,true]],
     mushroom:[[new T.CylinderGeometry(.13,.17,.6,8),0xfbf3e4,.3,false],[new T.SphereGeometry(.42,14,8,0,Math.PI*2,0,Math.PI/2),null,.58,true]],
     rock:[[new T.DodecahedronGeometry(.36,0),null,.2,true]],
     crystal:[[new T.OctahedronGeometry(.28,0),null,.5,true]]}[kind];
   for(const[geo,colr,yy,tint]of parts){const mat=std(colr||0xffffff,kind==="crystal"?{flatShading:true,emissive:0x222222}:{flatShading:true});const im=new T.InstancedMesh(geo,mat,nt);im.castShadow=true;
     for(let k=0;k<nt;k++){const r0=Math.sin(k*12.9898)*43758.5453,rr=r0-Math.floor(r0),a=k/nt*Math.PI*2+(rr-.5)*.2,r=W*.5+1+rr*W*.22,x=Math.cos(a)*r,z=Math.sin(a)*r,s=.8+((k*7)%5)/10;
       const sy=kind==="crystal"?s*2:kind==="house"&&yy>.5?s*1:s;q.setFromAxisAngle(up,kind==="house"?Math.PI/4+a:a*3);mt.compose(pos.set(x,yy*s,z),q,sc.set(s,sy,s));im.setMatrixAt(k,mt);
       if(tint){if(kind==="rock")col.setHSL(hue,.12,.55+rr*.12);else col.setHSL(hue+(rr-.5)*.08,kind==="crystal"?.65:.55,kind==="house"?.5:.4+rr*.1);col.convertSRGBToLinear();im.setColorAt(k,col)}}
     g.add(im)}}
  }
  /* exit: floating star with a glow disc */
  const star=new T.Mesh(new T.OctahedronGeometry(.3),std(0xffd94a,{emissive:0xffb000,emissiveIntensity:.6,roughness:.4,flatShading:true}));star.position.set(o+M.ex,.6+floorH(M.ex,M.ey),o+M.ey);star.castShadow=true;g.add(star);D.star=star;
  const glow=new T.Mesh(new T.CircleGeometry(.42,24),new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.55,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.set(o+M.ex,.04+floorH(M.ex,M.ey),o+M.ey);g.add(glow);
  /* paper stickers */
  D.things={};for(const[k,v]of Object.entries(M.things)){const[x,y]=k.split(",").map(Number),fh=floorH(x,y);
    if(v==="x"||v==="v"){const ob=v==="x"?trapObj(scn,k):vineObj();ob.position.set(o+x,fh,o+y);g.add(ob);D.things[k]=[ob,null,0,0];if(v==="x"&&M.trap&&M.trap[k]&&!M.trap[k].seen)ob.visible=false;continue}
    const mi=M.mon&&M.mon[k],s=spr(mi&&(v==="m"||v==="M")?monKey(mi,v==="M"):v==="m"?"monster|"+TH[7]:v==="M"?"monster2|"+TH[7]:v==="q"?"qmark":"chest",v==="m"?1.2:v==="M"?1.6:v==="q"?.95:1.05);s.position.set(o+x,.04+fh,o+y);s.userData.y0=.04+fh;const b=blob(.3);b.position.set(o+x,.03+fh,o+y);g.add(s,b);D.things[k]=[s,b,0,0]}
  if(M.boss>0||!M.awake&&!M.cleared){const bk=bossKey(M.isl,M.bossEl),bs=spr(bk,M.isl==="Z"?2.7:2.1);if(!M.awake)bs.material.map=tex(bk,true);bs.position.set(o+M.ex,.04+floorH(M.ex,M.ey),o+M.ey);bs.userData.y0=bs.position.y;const bb=blob(.5);bb.position.set(o+M.ex,.03+floorH(M.ex,M.ey),o+M.ey);g.add(bs,bb);D.things.boss=[bs,bb,0,0];star.visible=false}
  const pk=dressKey(curKey(),wearMods());D.pet=spr(pk,1.55);D.petK=pk;D.petB=blob(.32);g.add(D.pet,D.petB);D.vx=M.px;D.vy=M.py;
  D.sun.position.set(-W*.35,14,W*.45);D.sun.target.position.set(0,0,0);Object.assign(D.sun.shadow.camera,{left:-W,right:W,top:W,bottom:-W});D.sun.shadow.camera.updateProjectionMatrix();
  R.shadowMap.needsUpdate=true; /* shadows rendered once: the scene does not move */
  const r=$("scr").getBoundingClientRect();R.setSize(r.width,r.height,false);D.C.aspect=r.width/r.height;D.C.updateProjectionMatrix();
  D.cx=o+M.px;D.cz=o+M.py;sceneLight();
}
function thingGone(key){if(!D||!D.things||!D.things[key])return;D.things[key][2]=performance.now();if(key==="boss"&&D.star)D.star.visible=true}
function render3d(t){
  const{T,R,C,S}=D,o=D.o;
  const now=performance.now();if(D.ovOn&&now>D.ovUntil){D.ovOn=false;hud()}const bt=D.ov||D.ovOn||now<(D.introUntil||0)?1:0;
  const covered=!$("gov").hidden&&D.drawn&&!D.dirty,moving=Math.abs((D.bl||0)-bt)>.001||Math.abs(M.px-D.vx)+Math.abs(M.py-D.vy)>.01||Math.abs(o+D.vx-D.cx)+Math.abs(o+D.vy-D.cz)>.02||bump>t||Object.values(D.things).some(x=>x[2]||x[3]&&t-x[3]<500);
  if(covered||(!moving&&!D.dirty&&t-(D.last||0)<80))return;D.last=t;D.dirty=false;D.drawn=true;
  if(D.sizeDirty){const r=$("scr").getBoundingClientRect();R.setSize(r.width,r.height,false);C.aspect=r.width/r.height;C.updateProjectionMatrix();D.sizeDirty=false}
  D.vx+=(M.px-D.vx)*.25;D.vy+=(M.py-D.vy)*.25;D.vh=(D.vh||0)+(floorH(M.px,M.py)-(D.vh||0))*.25;
  const sh=bump>t?Math.sin(t/20)*.06:0,hop=Math.abs(Math.sin(t/220))*.06;
  D.pet.position.set(o+D.vx+sh,hop+D.vh,o+D.vy);D.petB.position.set(o+D.vx,.01+D.vh,o+D.vy);
  D.pet.material.map=tex(D.petK,blinkNow(t));
  for(const[k,e]of Object.entries(D.things)){const[s,b,gone,pop]=e;
    if(gone){const p=(t-gone)/400;if(p>=1){D.grp.remove(s);if(b)D.grp.remove(b);delete D.things[k];continue}
      if(s.isSprite){s.scale.setScalar(1.05*(1-p));s.material.opacity=1-p}else s.scale.setScalar(Math.max(.001,1-p))}
    else if(pop&&!s.isSprite){const p=Math.min(1,(t-pop)/450);s.scale.setScalar(p<1?1+Math.sin(p*Math.PI)*.35-(1-p)*.6:1)}
    else if(M.things[k]==="m"||M.things[k]==="M"||k==="boss"&&M.awake)s.position.y=(s.userData.y0||.04)+Math.abs(Math.sin(t/300+s.position.x))*.08}
  D.star.rotation.y=t/600;D.star.position.y=.55+floorH(M.ex,M.ey)+Math.sin(t/400)*.08;
  if(D.anim)for(const f of D.anim)f(t);
  D.cx+=(o+D.vx-D.cx)*.08;D.cz+=(o+D.vy-D.cz)*.08;
  {const dt=Math.min(100,t-(D.lastT||t));D.lastT=t;D.bl=bt>D.bl?Math.min(1,D.bl+dt/650):Math.max(0,D.bl-dt/650);
   const k=D.bl*D.bl*(3-2*D.bl),[fp,fl,op,ol]=camPoses(),mx=(a,b)=>a.map((v,i)=>v+(b[i]-v)*k),p=mx(fp,op),l=mx(fl,ol);
   if(D.fog0){S.fog.near=D.fog0[0]+(60-D.fog0[0])*k;S.fog.far=D.fog0[1]+(130-D.fog0[1])*k}C.position.set(...p);C.lookAt(...l)}
  R.render(S,C);
}

function drawHome(t){
  const g=gx.createLinearGradient(0,0,0,GH);g.addColorStop(0,"#bfe3f0");g.addColorStop(1,"#e8f6ec");gx.fillStyle=g;gx.fillRect(0,0,GW,GH);
  gx.fillStyle="#8fcf9c";gx.fillRect(0,GH*.72,GW,GH*.28);
  gx.fillStyle="#2f6b48";for(const tx of[GW*.12,GW*.88]){gx.beginPath();gx.moveTo(tx,GH*.3);gx.lineTo(tx-26,GH*.72);gx.lineTo(tx+26,GH*.72);gx.fill();gx.fillStyle="#f0c04a";gx.beginPath();gx.arc(tx,GH*.3,5,0,7);gx.fill();gx.fillStyle="#2f6b48"}
  gx.fillStyle="#fff";for(let i=0;i<14;i++){const sx=(i*97+t/40)%GW,sy=(i*53+t/25)%(GH*.7);gx.beginPath();gx.arc(sx,sy,2,0,7);gx.fill()}
  const s=Math.min(2.6,(GH/150))*(0.85+Math.min(plevel(),8)*.05);
  drawPet(GW/2+Math.sin(t/1400)*GW*.12,GH*.74-10*s,s,t,G.full>30);
  if(G.full<=30){gx.fillStyle="#fff";rr(GW/2+30,GH*.25,120,30,12);gx.fill();gx.fillStyle="#1c2a23";gx.font="600 14px 'Noto Sans TC',sans-serif";gx.fillText("肚子好餓…",GW/2+44,GH*.25+20)}
}
/* maze */
function drawMaze(t){
  gx.fillStyle="#24372d";gx.fillRect(0,0,GW,GH);
  const c=Math.floor(Math.min(GW,GH)/M.W*.98),ox=(GW-c*M.W)/2,oy=(GH-c*M.W)/2;
  for(let y=0;y<M.W;y++)for(let x=0;x<M.W;x++){const X=ox+x*c,Y=oy+y*c;
    if(M.g[y][x]){gx.fillStyle="#3f6b52";gx.fillRect(X,Y,c,c);gx.fillStyle="#f4f7f2";gx.fillRect(X,Y,c,Math.max(2,c*.22))}
    else{gx.fillStyle=(x+y)%2?"#e9e2c8":"#efe9d2";gx.fillRect(X,Y,c,c)}}
  const cx=(x)=>ox+x*c+c/2,cy=(y)=>oy+y*c+c/2;
  gx.font=`${Math.floor(c*.7)}px sans-serif`;
  /* exit */gx.fillStyle="#f0c04a";gx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2+t/900,r=i%2?c*.18:c*.42;gx.lineTo(cx(M.ex)+Math.cos(a)*r,cy(M.ey)+Math.sin(a)*r)}gx.fill();
  for(const[k,v]of Object.entries(M.things)){const[x,y]=k.split(",").map(Number),X=cx(x),Y=cy(y);
    if(v==="q"){gx.fillStyle="#ffd94a";rr(X-c*.3,Y-c*.3,c*.6,c*.6,4);gx.fill();gx.fillStyle="#3a2c33";gx.fillText("?",X-c*.18,Y+c*.24)}
    else if(v==="x"){if(M.trap&&M.trap[k]&&!M.trap[k].seen)continue;gx.fillStyle="#c9954f";gx.beginPath();gx.arc(X,Y,c*.36,0,7);gx.fill();gx.strokeStyle="#6e4a24";gx.lineWidth=Math.max(1,c*.06);gx.beginPath();for(let a=0;a<9;a+=.3)gx.lineTo(X+Math.cos(a)*a*c*.035,Y+Math.sin(a)*a*c*.035);gx.stroke()}
    else if(v==="v"){gx.strokeStyle="#3f8f3a";gx.lineWidth=Math.max(2,c*.08);for(let i=-2;i<=2;i++){gx.beginPath();gx.moveTo(X+i*c*.16,Y-c*.4);gx.lineTo(X+i*c*.16,Y+c*.3);gx.stroke()}}
    else if(v==="c"){gx.fillStyle="#9b5d2e";rr(X-c*.32,Y-c*.22,c*.64,c*.46,3);gx.fill();gx.fillStyle="#f0c04a";gx.fillRect(X-c*.32,Y-c*.06,c*.64,c*.08);gx.fillRect(X-c*.05,Y-c*.1,c*.1,c*.16)}
    else{const b=Math.sin(t/300+x)*c*.05;gx.fillStyle="#7b5cc4";gx.beginPath();gx.ellipse(X,Y+b,c*.36,c*.3,0,0,7);gx.fill();gx.fillStyle="#fff";for(const e of[-1,1]){gx.beginPath();gx.arc(X+e*c*.12,Y+b-c*.04,c*.08,0,7);gx.fill()}
      gx.fillStyle="#1d1d1d";for(const e of[-1,1]){gx.beginPath();gx.arc(X+e*c*.12,Y+b-c*.03,c*.04,0,7);gx.fill()}
      gx.strokeStyle="#1d1d1d";gx.lineWidth=Math.max(1,c*.05);for(const e of[-1,1]){gx.beginPath();gx.moveTo(X+e*c*.2,Y+b-c*.2);gx.lineTo(X+e*c*.05,Y+b-c*.13);gx.stroke()}}}
  const sh=bump>t?Math.sin(t/20)*c*.08:0;
  drawPet(cx(M.px)+sh,cy(M.py)+c*.1,c/60,t,true);
}
let lastHome=0,lastToast=0,loopErr=0;
function frame(t){requestAnimationFrame(frame);if($("game").hidden)return;
  try{const use3d=mode==="maze"&&M&&D&&D.grp;if(D&&D.R){const v=use3d?"visible":"hidden";if(D.R.domElement.style.visibility!==v)D.R.domElement.style.visibility=v}
    const toastOn=toastT>Date.now();
    if(use3d){render3d(t);if(toastOn||lastToast){gx.clearRect(0,0,GW,GH);lastToast=toastOn}}
    else{if(t-lastHome<33)return;lastHome=t;gx.clearRect(0,0,GW,GH);if(mode==="maze"&&M)drawMaze(t);else drawHome(t)}
    if(toastOn){gx.font="700 15px 'Noto Sans TC',sans-serif";const w=gx.measureText(toastMsg).width+28;gx.fillStyle="#fffdf7";rr(GW/2-w/2,10,w,30,15);gx.fill();gx.fillStyle="#1c2a23";gx.fillText(toastMsg,GW/2-w/2+14,30)}
  }catch(e){if(!loopErr++)showErr("畫面",e)}}
requestAnimationFrame(frame);

