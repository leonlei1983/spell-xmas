/* 3D 迷宮基礎：three.js 初始化、貼紙材質、小幾何工具 */
/* 3D maze diorama: walls are blocks, characters are paper stickers standing in it */
let D=null;
function texOf(k,shut){const c=document.createElement("canvas");c.width=c.height=256;const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const im=sticker(k,shut);
  const paint=()=>{const x=c.getContext("2d");x.clearRect(0,0,256,256);x.drawImage(im,0,0,256,256);tx.needsUpdate=true};
  im.complete&&im.naturalWidth?paint():im.addEventListener("load",paint,{once:true});return tx}
function init3d(){
  if(D!==null)return D;if(!window.THREE){D=false;return D}
  try{const T=THREE,small=Math.min(innerWidth,innerHeight)<700,R=new T.WebGLRenderer({antialias:!small,powerPreference:"low-power"});R.setPixelRatio(small?Math.min(1.5,devicePixelRatio||1):Math.min(2,devicePixelRatio||1));
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;R.outputEncoding=T.sRGBEncoding;
    R.domElement.className="g3";$("scr").insertBefore(R.domElement,gc);
    const S=new T.Scene();S.background=new T.Color(0xbfe4ef).convertSRGBToLinear();S.fog=new T.Fog(S.background,18,40);
    const C=new T.PerspectiveCamera(42,1,.1,80);
    const hemi=new T.HemisphereLight(new T.Color(0xdff2ff).convertSRGBToLinear(),new T.Color(0x9bbf86).convertSRGBToLinear(),.85);S.add(hemi);const sun=new T.DirectionalLight(0xfff1dc,1.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.radius=4;sun.shadow.bias=-.0005;
    Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,far:40});S.add(sun);S.add(sun.target);
    D={T,R,S,C,sun,hemi,tex:{},grp:null};
  }catch{D=false}
  return D}
function tex(k,shut){const id=k+(shut?"_s":"");return D.tex[id]||(D.tex[id]=texOf(k,shut))}
function spr(k,h){const m=new D.T.Sprite(new D.T.SpriteMaterial({map:tex(k,false),transparent:true,alphaTest:.1,depthTest:false}));m.renderOrder=10;m.scale.set(h,h,1);m.center.set(.5,.04);return m}
function blob(r){const m=new D.T.Mesh(new D.T.CircleGeometry(r,20),new D.T.MeshBasicMaterial({color:0x1d3a2a,transparent:true,opacity:.22,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=.01;return m}
function rbox(w,h,d,r,seg=4){const T=D.T,g=new T.BoxGeometry(w,h,d,seg,seg,seg),p=g.attributes.position,v=new T.Vector3(),hw=w/2-r,hh=h/2-r,hd=d/2-r;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const ix=Math.max(-hw,Math.min(hw,v.x)),iy=Math.max(-hh,Math.min(hh,v.y)),iz=Math.max(-hd,Math.min(hd,v.z));
    const dx=v.x-ix,dy=v.y-iy,dz=v.z-iz,l=Math.hypot(dx,dy,dz)||1;p.setXYZ(i,ix+dx/l*r,iy+dy/l*r,iz+dz/l*r)}
  g.computeVertexNormals();return g}
