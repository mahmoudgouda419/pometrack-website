/* PomeTrack — site script.
   3D scenes use three.js r128 (js/vendor/three.min.js). Everything else is plain JavaScript. */

// 3D coordinates (Å) for the two antifungal molecules, from an MMFF-optimised conformer.
const MOLS={"carvacrol":{"atoms":[["C",-3.717,-0.002,0.346],["C",-2.219,-0.053,0.286],["C",-1.512,-0.737,1.285],["C",-0.115,-0.804,1.261],["C",0.614,-0.188,0.236],["C",2.129,-0.272,0.227],["C",2.645,-1.005,-1.014],["C",2.77,1.113,0.348],["C",-0.092,0.496,-0.763],["C",-1.486,0.561,-0.735],["O",-2.074,1.253,-1.756],["H",-4.106,-0.54,1.217],["H",-4.059,1.035,0.419],["H",-4.147,-0.466,-0.547],["H",-2.044,-1.229,2.097],["H",0.398,-1.345,2.053],["H",2.452,-0.854,1.101],["H",3.732,-1.13,-0.963],["H",2.196,-2.001,-1.095],["H",2.417,-0.46,-1.937],["H",2.411,1.633,1.243],["H",2.547,1.745,-0.518],["H",3.86,1.027,0.425],["H",0.436,0.988,-1.575],["H",-3.036,1.236,-1.641]],"bonds":[[0,1,1],[1,2,1],[2,3,2],[3,4,1],[4,5,1],[5,6,1],[5,7,1],[4,8,2],[8,9,1],[9,10,1],[9,1,2],[0,11,1],[0,12,1],[0,13,1],[2,14,1],[3,15,1],[5,16,1],[6,17,1],[6,18,1],[6,19,1],[7,20,1],[7,21,1],[7,22,1],[8,23,1],[10,24,1]],"hl":[10,24]},"allicin":{"atoms":[["C",-4.01,1.095,-0.409],["C",-2.804,0.782,0.083],["C",-2.25,-0.611,0.153],["S",-0.78,-0.798,-0.911],["O",-0.313,-2.22,-0.813],["S",0.688,0.129,0.214],["C",2.182,-0.72,-0.354],["C",3.477,-0.125,0.134],["C",3.696,0.959,0.892],["H",-4.681,0.341,-0.812],["H",-4.356,2.125,-0.419],["H",-2.181,1.58,0.485],["H",-2.985,-1.346,-0.194],["H",-1.984,-0.867,1.183],["H",2.14,-1.762,-0.02],["H",2.197,-0.718,-1.449],["H",4.356,-0.68,-0.193],["H",4.71,1.249,1.155],["H",2.897,1.586,1.274]],"bonds":[[0,1,2],[1,2,1],[2,3,1],[3,4,2],[3,5,1],[5,6,1],[6,7,1],[7,8,2],[0,9,1],[0,10,1],[1,11,1],[2,12,1],[2,13,1],[6,14,1],[6,15,1],[7,16,1],[8,17,1],[8,18,1]],"hl":[3,4,5]}};

{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=t=>t*t*(3-2*t);
const lerp=(a,b,t)=>a+(b-a)*t;
const T=window.THREE;
const root=document.documentElement;
const SVGNS='http://www.w3.org/2000/svg';
// run a render loop only while an element is on screen
function whenVisible(el,start,stop,opts){new IntersectionObserver(e=>{e[0].isIntersecting?start():stop&&stop()},opts).observe(el)}

// ---------- loader ----------
(function(){
  const loader=$('#loader'),bar=$('#ldbar');let p=8,done=false;
  const tick=setInterval(()=>{p=Math.min(92,p+4+Math.random()*14);bar.style.width=p+'%'},110);
  const hide=()=>{if(done)return;done=true;clearInterval(tick);bar.style.width='100%';setTimeout(()=>loader.classList.add('done'),reduce?0:280)};
  const loaded=new Promise(r=>document.readyState==='complete'?r():addEventListener('load',r,{once:true}));
  Promise.race([Promise.all([loaded,document.fonts?document.fonts.ready:0]),new Promise(r=>setTimeout(r,2600))]).then(hide);
})();

// ---------- theme ----------
const themeBtn=$('#theme'),themeIcon=$('#themeicon');
const MOON='M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z';
const SUN='M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z';
const isDark=()=>root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
const syncTheme=()=>{const d=isDark();themeIcon.setAttribute('d',d?SUN:MOON);themeBtn.setAttribute('aria-label',d?'Switch to light theme':'Switch to dark theme')};
themeBtn.addEventListener('click',()=>{root.dataset.theme=isDark()?'light':'dark';try{localStorage.setItem('pt-theme',root.dataset.theme)}catch(e){}syncTheme()});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',syncTheme);
syncTheme();

// ---------- menu ----------
const menu=$('#menu'),menuBtn=$('#menuBtn');
const menuOpen=()=>!menu.hidden;
function setMenu(open){
  if(open){menu.hidden=false;$$('#menu li').forEach((li,i)=>li.style.transitionDelay=(reduce?0:i*35)+'ms');requestAnimationFrame(()=>requestAnimationFrame(()=>menu.classList.add('on')));document.body.classList.add('menu-open');root.style.overflow='hidden';menu.querySelector('a').focus({preventScroll:true})}
  else{menu.classList.remove('on');menu.hidden=true;document.body.classList.remove('menu-open');root.style.overflow=''}
  menuBtn.setAttribute('aria-expanded',open);menuBtn.querySelector('span').textContent=open?'Close':'Menu';
}
menuBtn.addEventListener('click',()=>setMenu(!menuOpen()));
menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen()){setMenu(false);menuBtn.focus()}});

// ---------- nav, progress, current section ----------
const nav=$('#nav'),story=$('#story'),prog=$('#prog');
const navLinks=$$('.nav .links a'),navSecs=navLinks.map(a=>$(a.getAttribute('href')));
function onScroll(){
  nav.classList.toggle('light',story.getBoundingClientRect().bottom<72);
  const h=root.scrollHeight-innerHeight;prog.style.transform=`scaleX(${h>0?clamp(scrollY/h):0})`;
  let cur=-1;navSecs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.35)cur=i});
  navLinks.forEach((a,i)=>i===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

// ---------- reveal on scroll + counters ----------
function countUp(el){
  const v=+el.dataset.count,dec=+el.dataset.dec||0;if(reduce){el.textContent=v.toFixed(dec);return}
  const t0=performance.now(),dur=1500;
  const step=now=>{const t=clamp((now-t0)/dur),k=1-Math.pow(1-t,3);el.textContent=(v*k).toFixed(dec);if(t<1)requestAnimationFrame(step)};requestAnimationFrame(step);
}
const revealIO=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;const el=e.target;el.classList.add('in');revealIO.unobserve(el);
  el.querySelectorAll('[data-count]').forEach(countUp);
  const ring=el.querySelector('#ring');if(ring)ring.style.strokeDashoffset=(502.65*(1-.636)).toFixed(1);
}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
$$('[data-reveal]').forEach(el=>{
  const sib=[...el.parentElement.children].filter(c=>c.hasAttribute('data-reveal'));
  const i=sib.indexOf(el);if(i>0&&!reduce)el.style.transitionDelay=Math.min(i*70,420)+'ms';
  revealIO.observe(el);
});
$$('[data-count]').forEach(el=>{if(!el.closest('[data-reveal]'))countUp(el)});

// ---------- shared 3D kit ----------
let KIT=null;
function kit(){
  if(KIT)return KIT;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const tex=(size,draw,srgb)=>{const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t};
  const facets=(base,lo,hi,n,rmin,rmax,a)=>(g,s)=>{g.fillStyle=base;g.fillRect(0,0,s,s);for(let i=0;i<n;i++){const x=rnd()*s,y=rnd()*s,r=rmin+rnd()*(rmax-rmin),v=lo+rnd()*(hi-lo)|0;g.fillStyle=`rgba(${v},${v},${v},${a})`;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++)g.lineTo(x+(rnd()-.5)*r*2,y+(rnd()-.5)*r*2);g.fill()}};
  const crumple=tex(1024,facets('#9a9a9a',60,255,5200,10,56,.3));crumple.repeat.set(2,2);
  const crumpleC=tex(512,facets('#e4e4e4',190,255,2600,8,38,.3),true);crumpleC.repeat.set(2,2);
  const pulpC=tex(512,(g,s)=>{g.fillStyle='#bdb4a4';g.fillRect(0,0,s,s);const cs=['#a69d8d','#cfc7b8','#958c7c','#d9d2c4'];for(let i=0;i<9000;i++){g.fillStyle=cs[i%4];g.globalAlpha=.55;g.beginPath();g.arc(rnd()*s,rnd()*s,.4+rnd()*1.5,0,7);g.fill()}g.globalAlpha=.35;g.strokeStyle='#8f8676';for(let i=0;i<700;i++){const x=rnd()*s,y=rnd()*s,a=rnd()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*6,y+Math.sin(a)*6);g.stroke()}},true);pulpC.repeat.set(2,2);
  const pulpB=tex(256,(g,s)=>{g.fillStyle='#808080';g.fillRect(0,0,s,s);for(let i=0;i<5000;i++){const v=rnd()*255|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(rnd()*s,rnd()*s,2,2)}});pulpB.repeat.set(3,3);
  const kraftC=tex(512,(g,s)=>{g.fillStyle='#a8784a';g.fillRect(0,0,s,s);for(let i=0;i<4000;i++){g.strokeStyle=rnd()<.5?'rgba(120,80,40,.25)':'rgba(205,165,115,.25)';const x=rnd()*s,y=rnd()*s,a=rnd()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*9,y+Math.sin(a)*9);g.stroke()}},true);kraftC.repeat.set(2,2);
  const pomC=tex(512,(g,s)=>{g.fillStyle='#9c1227';g.fillRect(0,0,s,s);for(let i=0;i<260;i++){const x=rnd()*s,y=rnd()*s,r=10+rnd()*60;const gr=g.createRadialGradient(x,y,0,x,y,r);const c=['rgba(196,34,56,.5)','rgba(110,8,24,.45)','rgba(214,92,96,.28)','rgba(160,70,40,.22)'][i%4];gr.addColorStop(0,c);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}for(let i=0;i<900;i++){g.fillStyle='rgba(240,190,150,.35)';g.fillRect(rnd()*s,rnd()*s,1.4,1.4)}},true);
  const gauzeC=tex(256,(g,s)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,s,s);g.strokeStyle='rgba(150,140,125,.45)';g.lineWidth=1.2;for(let i=0;i<s;i+=6){g.beginPath();g.moveTo(i,0);g.lineTo(i,s);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(s,i);g.stroke()}},true);gauzeC.repeat.set(2,2);
  const dot=tex(64,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
  KIT={rnd,tex,dot,
    foilM:new T.MeshStandardMaterial({color:0xe9ecef,map:crumpleC,metalness:.85,roughness:.5,roughnessMap:crumple,bumpMap:crumple,bumpScale:.035,envMapIntensity:1.2}),
    pulpM:new T.MeshStandardMaterial({color:0xb7b0a4,map:pulpC,roughness:.95,bumpMap:pulpB,bumpScale:.06}),
    waxM:new T.MeshPhysicalMaterial({color:0xc98f22,roughness:.4,metalness:0,clearcoat:.3,clearcoatRoughness:.3,bumpMap:pulpB,bumpScale:.015}),
    kraftM:new T.MeshStandardMaterial({color:0xffffff,map:kraftC,roughness:.9,bumpMap:pulpB,bumpScale:.03}),
    tapeM:new T.MeshStandardMaterial({color:0xc9a26a,roughness:.35,transparent:true,opacity:.75}),
    pomM:new T.MeshPhysicalMaterial({map:pomC,roughness:.45,clearcoat:.55,clearcoatRoughness:.35}),
    calM:new T.MeshStandardMaterial({color:0x4e0a14,roughness:.75}),
    gauzeM:new T.MeshStandardMaterial({map:gauzeC,roughness:1}),
    darkM:new T.MeshStandardMaterial({color:0x151517,roughness:.6}),
    paperM:new T.MeshStandardMaterial({color:0xf6f7f8,roughness:.6}),
    glassM:new T.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.16,roughness:.04,metalness:0,clearcoat:1})
  };
  KIT.mesh=(geo,mat,pos,cast=true)=>{const m=new T.Mesh(geo,mat);if(pos)m.position.set(...pos);m.castShadow=cast;m.receiveShadow=true;return m};
  return KIT;
}
// renderer, studio reflections, lights and a shadow-catching floor
function stage(canvas,floorY){
  let R=null;
  try{if(T){R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});if(!R.getContext())R=null}}catch(e){R=null}
  if(!R)return null;
  R.setPixelRatio(Math.min(devicePixelRatio||1,2));
  R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),envS=new T.Scene();
  envS.add(new T.Mesh(new T.BoxGeometry(200,200,200),new T.MeshBasicMaterial({color:0x4a4d52,side:T.BackSide})));
  const soft=(w,h,c,p)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(...p);m.lookAt(0,0,0);envS.add(m)};
  soft(90,40,0xd2d4d7,[0,85,0]);soft(18,80,0xffffff,[-80,25,30]);soft(10,80,0xffffff,[70,10,50]);soft(24,60,0xa8adb3,[80,10,-30]);soft(120,8,0xe6e8ea,[0,-4,90]);soft(40,10,0xffffff,[-30,60,-60]);soft(50,30,0x6a1220,[0,10,-90]);
  scene.environment=new T.PMREMGenerator(R).fromScene(envS,0.04).texture;
  scene.add(new T.HemisphereLight(0xffeef0,0x2a0508,0.45));
  const key=new T.DirectionalLight(0xffffff,1.35);key.position.set(8,60,6);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:160});key.shadow.radius=4;key.shadow.bias=-0.0004;scene.add(key);
  const fill=new T.DirectionalLight(0xfff4f0,.55);fill.position.set(-30,14,36);scene.add(fill);
  const rim=new T.DirectionalLight(0xffc2cc,.7);rim.position.set(-30,18,-34);scene.add(rim);
  const ground=new T.Mesh(new T.PlaneGeometry(400,400),new T.ShadowMaterial({opacity:.42}));ground.rotation.x=-Math.PI/2;ground.position.y=floorY;ground.receiveShadow=true;scene.add(ground);
  return {R,scene};
}
// lid made of four layers, from the bottom: beeswax, pulp, beeswax, foil
function lidLayers(lid){const K=kit();lid.add(K.mesh(new T.BoxGeometry(23.6,.09,12.6),K.waxM,[0,.045,0]),K.mesh(new T.BoxGeometry(23.6,.56,12.6),K.pulpM,[0,.37,0]),K.mesh(new T.BoxGeometry(23.6,.07,12.6),K.waxM,[0,.685,0]),K.mesh(new T.BoxGeometry(23.6,.08,12.6),K.foilM,[0,.76,0]))}
// window with the label, colour key and vents on top of a lid
function lidTop(lid,top,withKey=true){
  const K=kit(),WX=6.5,labelM=new T.MeshBasicMaterial({color:0x3f5fb5,toneMapped:false});
  const label=K.mesh(new T.PlaneGeometry(4.6,3),labelM,[WX,top,-.3],false);label.rotation.x=-Math.PI/2;lid.add(label);
  [[WX,-.3-1.62,5.2,.25],[WX,-.3+1.62,5.2,.25]].forEach(([x,z,w,d])=>lid.add(K.mesh(new T.BoxGeometry(w,.1,d),K.paperM,[x,top+.02,z])));
  [[WX-2.42,-.3],[WX+2.42,-.3]].forEach(([x,z])=>lid.add(K.mesh(new T.BoxGeometry(.25,.1,3.5),K.paperM,[x,top+.02,z])));
  const glass=K.mesh(new T.PlaneGeometry(4.6,3),K.glassM,[WX,top+.06,-.3],false);glass.rotation.x=-Math.PI/2;lid.add(glass);
  if(withKey)[0x3f5fb5,0x7b4ba8,0xb23c7c].forEach((c,i)=>{const s=K.mesh(new T.PlaneGeometry(.95,.6),new T.MeshBasicMaterial({color:c,toneMapped:false}),[WX-1.15+i*1.15,top+.005,2.35],false);s.rotation.x=-Math.PI/2;lid.add(s)});
  const vents=withKey?[-2.4,-.8,.8,2.4].map(z=>{const v=K.mesh(new T.CircleGeometry(.26,24),K.darkM,[-8.6,top+.004,z],false);v.rotation.x=-Math.PI/2;lid.add(v);return v}):[];
  return {labelM,vents};
}
const setCol=(m,c)=>m.color.setRGB(c[0]/255,c[1]/255,c[2]/255).convertSRGBToLinear();

// ---------- 3D story ----------
(function(){
  const cvs=$('#gl'),pin=$('.pin'),steps=$$('.story .step');
  const tags=Object.fromEntries($$('.tag').map(t=>[t.dataset.t,t]));
  const st=stage(cvs,-0.82);
  if(!st){story.classList.add('nogl');return}
  const {R,scene}=st,K=kit(),mesh=K.mesh,cam=new T.PerspectiveCamera(28,1,0.5,600);
  const model=new T.Group();scene.add(model);
  // walls: four nested layers, each wall panel knows which way is "out"
  const IX=11,IZ=5.5,IH=10,layers=[['wax',.09,K.waxM,1.2],['pulp',.56,K.pulpM,3.7],['wax2',.07,K.waxM,6.2],['foil',.08,K.foilM,8.7]];
  const panels=[],anchors={};let o=0;
  layers.forEach(([name,t,mat,gap])=>{
    const a=IX+o,b=IZ+o,yb=-(o+t),h=IH-yb,yc=(IH+yb)/2;
    const add=(geo,p,n)=>{const m=mesh(geo,mat,p);model.add(m);panels.push({m,base:new T.Vector3(...p),n:new T.Vector3(...n),gap})};
    add(new T.BoxGeometry(t,h,2*(b+t)),[a+t/2,yc,0],[1,0,0]);
    add(new T.BoxGeometry(t,h,2*(b+t)),[-(a+t/2),yc,0],[-1,0,0]);
    const front=panels.length;add(new T.BoxGeometry(2*a,h,t),[0,yc,b+t/2],[0,0,1]);
    add(new T.BoxGeometry(2*a,h,t),[0,yc,-(b+t/2)],[0,0,-1]);
    add(new T.BoxGeometry(2*a,t,2*b),[0,-(o+t/2),0],[0,-1,0]);
    anchors[name]={p:panels[front],off:new T.Vector3(-a*({wax:.08,pulp:.34,wax2:.6,foil:.86}[name]),IH*0.9-yc,t/2)};
    o+=t;
  });
  // pomegranates
  const pom=(x,ry)=>{const g=new T.Group();const body=mesh(new T.SphereGeometry(4.5,72,54),K.pomM);body.scale.set(1,.93,1);g.add(body);
    g.add(mesh(new T.CylinderGeometry(.85,1.15,1,24),K.calM,[0,4.45,0]));
    for(let i=0;i<6;i++){const an=i/6*Math.PI*2,c=mesh(new T.ConeGeometry(.3,1.15,10),K.calM,[Math.cos(an)*.72,5.1,Math.sin(an)*.72]);c.rotation.z=-Math.cos(an)*.55;c.rotation.x=Math.sin(an)*.55;g.add(c)}
    g.position.set(x,4.2,0);g.rotation.y=ry;return g};
  const fruits=new T.Group();fruits.add(pom(-5.4,.4),pom(5.4,2.1));model.add(fruits);
  // lid on a hinge along the back edge
  const hinge=new T.Group();hinge.position.set(0,IH,-(IZ+.8));model.add(hinge);
  const lid=new T.Group();lid.position.set(0,0,IZ+.8);hinge.add(lid);
  lidLayers(lid);
  const {labelM,vents}=lidTop(lid,.81);
  const gz1=mesh(new T.BoxGeometry(5.6,.14,4.2),K.gauzeM,[-6,-.07,0]),gz2=mesh(new T.BoxGeometry(5.6,.14,4.2),K.gauzeM,[.8,-.07,0]);lid.add(gz1,gz2);
  // CO2 drifting out of the vents
  const NP=420,pPos=new Float32Array(NP*3),pLife=new Float32Array(NP),pVel=new Float32Array(NP*3),rnd=K.rnd;
  const pGeo=new T.BufferGeometry();pGeo.setAttribute('position',new T.BufferAttribute(pPos,3));
  const pMat=new T.PointsMaterial({size:1.4,map:K.dot,transparent:true,depthWrite:false,color:0xd8e6ff,opacity:0});
  const pts=new T.Points(pGeo,pMat);scene.add(pts);
  const vw=new T.Vector3();
  const spawn=i=>{vents[i%4].getWorldPosition(vw);pPos[i*3]=vw.x;pPos[i*3+1]=vw.y+.1;pPos[i*3+2]=vw.z;pVel[i*3]=(rnd()-.5)*.6;pVel[i*3+1]=2.6+rnd()*2.6;pVel[i*3+2]=(rnd()-.5)*.6;pLife[i]=2+rnd()*2.4};
  for(let i=0;i<NP;i++){spawn(i);pLife[i]=rnd()*3}
  // keyframes, one per text step
  const KF=[
    {az:-36,el:22,d:92,tx:0,ty:4.5,tz:0,ex:0,away:0,lidAway:0,lidUp:0,lidRot:0,vent:0,sway:1,spin:0},
    {az:-22,el:12,d:68,tx:0,ty:4.2,tz:0,ex:0,away:1,lidAway:1,lidUp:0,lidRot:0,vent:0,sway:.5,spin:1},
    {az:-34,el:30,d:128,tx:0,ty:3.5,tz:0,ex:1,away:0,lidAway:1,lidUp:0,lidRot:0,vent:0,sway:.3,spin:0},
    {az:-16,el:12,d:118,tx:0,ty:13,tz:0,ex:0,away:0,lidAway:0,lidUp:2.5,lidRot:-100,vent:0,sway:.3,spin:0},
    {az:-22,el:40,d:80,tx:-2,ty:11,tz:0,ex:0,away:0,lidAway:0,lidUp:0,lidRot:0,vent:1,sway:.2,spin:0},
    {az:-8,el:56,d:66,tx:3,ty:10.8,tz:.2,ex:0,away:0,lidAway:0,lidUp:0,lidRot:0,vent:0,sway:0,spin:0},
    {az:34,el:20,d:94,tx:0,ty:4.5,tz:0,ex:0,away:0,lidAway:0,lidUp:0,lidRot:0,vent:0,sway:1,spin:0}
  ];
  const keysOf=Object.keys(KF[0]);
  let p=0,W=1,H=1,narrow=false,time=0;
  const stateAt=p=>{
    const i=Math.min(KF.length-2,Math.floor(p)),f=p-i;
    const tt=reduce?(f<.5?0:1):ease(clamp((f-.18)/.64));
    const s={};keysOf.forEach(k=>s[k]=lerp(KF[i][k],KF[i+1][k],tt));
    // the label walks blue -> purple while its step is on screen, then back
    s.lab=clamp((p-4.45)/.8)*(1-clamp((p-5.55)/.45));
    return s;
  };
  const C=[[63,95,181],[123,75,168],[178,60,124]];
  const labCol=t=>{const [a,b,u]=t<.5?[C[0],C[1],t*2]:[C[1],C[2],(t-.5)*2];return a.map((x,k)=>Math.round(lerp(x,b[k],u)))};
  const tv=new T.Vector3();
  const place=(el,v,op)=>{tv.copy(v).project(cam);const x=(tv.x+1)/2*W-(el.classList.contains('l')?el.offsetWidth:0),y=(1-tv.y)/2*H;el.style.transform=`translate(${x}px,${y}px) translateY(-50%)`;el.style.opacity=op>0.02&&tv.z<1?op:0};
  function frame(){
    const s=stateAt(p);
    panels.forEach(q=>{q.m.position.copy(q.base).addScaledVector(q.n,q.gap*s.ex);q.m.position.y-=46*ease(s.away)});
    hinge.position.y=IH+s.lidUp+50*ease(s.lidAway);hinge.rotation.x=s.lidRot*Math.PI/180;
    fruits.rotation.y=reduce?0:Math.sin(time*.35)*.5*s.spin;
    setCol(labelM,labCol(s.lab));
    const az=(s.az+(reduce?0:Math.sin(time*.22)*7*s.sway))*Math.PI/180,el=s.el*Math.PI/180;
    const d=s.d*(narrow?Math.max(1,1.05/cam.aspect):1);
    cam.position.set(s.tx+d*Math.cos(el)*Math.sin(az),s.ty+d*Math.sin(el),s.tz+d*Math.cos(el)*Math.cos(az));
    cam.lookAt(s.tx,s.ty,s.tz);
    const ox=narrow?0:-W*.22,oy=narrow?(p<1?lerp(-H*.3,H*.16,ease(clamp(p))):H*.16):0;
    cam.setViewOffset(W,H,ox,oy,W,H);
    pMat.opacity=.95*s.vent;pts.visible=s.vent>.01&&!reduce;
    if(pts.visible){const dt=1/60;for(let i=0;i<NP;i++){pLife[i]-=dt;if(pLife[i]<=0)spawn(i);pPos[i*3]+=pVel[i*3]*dt;pPos[i*3+1]+=pVel[i*3+1]*dt;pPos[i*3+2]+=pVel[i*3+2]*dt}pGeo.attributes.position.needsUpdate=true}
    R.render(scene,cam);
    model.updateMatrixWorld();
    ['wax','pulp','wax2','foil'].forEach(n=>{const a=anchors[n];place(tags[n],a.off.clone().add(a.p.m.position),narrow?0:clamp((s.ex-.6)/.4))});
    const flip=clamp((Math.abs(s.lidRot)-60)/40);
    place(tags.gz1,gz1.localToWorld(new T.Vector3(0,-.1,0)),flip);
    place(tags.gz2,gz2.localToWorld(new T.Vector3(0,-.1,0)),flip);
    place(tags.vent,vents[0].localToWorld(new T.Vector3(0,0,0)),clamp((s.vent-.6)/.4));
  }
  function size(){W=pin.clientWidth;H=pin.clientHeight;narrow=W<860;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
  function progress(){const r=story.getBoundingClientRect(),h=steps[0].offsetHeight||innerHeight;p=clamp(-r.top/h,0,KF.length-1)}
  let live=false,raf=0,last=0;
  const loop=now=>{if(!live){raf=0;return}time+=Math.min(.05,(now-(last||now))/1000);last=now;progress();frame();raf=requestAnimationFrame(loop)};
  whenVisible(story,()=>{live=true;if(!raf){last=0;raf=requestAnimationFrame(loop)}},()=>live=false);
  addEventListener('resize',()=>{size();progress();frame()});
  if(reduce)addEventListener('scroll',()=>{progress();frame()},{passive:true});
  size();progress();frame();
})();

// ---------- day by day, side by side ----------
const TB=[20.6,20.9,20.7,20.4,21.2,20.9,20.5,20.7],TC=[20.6,22.8,23.2,21.9,24.5,23.9,22.3,23.2];
const HB=[53,69,81,87,89,90,92,93],HC=[53,58,60,62,65,68,70,71];
const WT=[271.7,270,269,267.4,265.6,264.2,263.4,262.2];
(function(){
  const bench=$('#bench'),cvs=$('#bench-gl'),box3=$('.stage3'),rd=$('#rd'),play=$('#play'),icon=$('#playicon');
  const BLUE=[63,95,181],LILAC=[169,138,198];
  const tempCol=t=>{const u=clamp((t-20)/5);return [Math.round(lerp(63,240,u)),Math.round(lerp(127,138,u)),Math.round(lerp(208,60,u))]};
  let r=1,glows=null,ctlLabel=null,pkgLabel=null,render=()=>{};
  const st=stage(cvs,-0.82);
  if(st){
    const {R,scene}=st,K=kit(),mesh=K.mesh,cam=new T.PerspectiveCamera(28,1,0.5,600);
    const pkg=new T.Group();pkg.add(mesh(new T.BoxGeometry(23.6,10.8,12.6),K.foilM,[0,4.6,0]));
    const pl=new T.Group();pl.position.y=10;pkg.add(pl);lidLayers(pl);pkgLabel=lidTop(pl,.81).labelM;
    pkg.position.x=-15.5;pkg.rotation.y=.12;scene.add(pkg);
    const ctl=new T.Group();ctl.add(mesh(new T.BoxGeometry(23.6,10.8,12.6),K.kraftM,[0,4.6,0]));
    ctl.add(mesh(new T.BoxGeometry(23.6,.02,.08),K.darkM,[0,10.01,0],false));
    ctl.add(mesh(new T.BoxGeometry(4.2,.03,12.8),K.tapeM,[-6,10.02,0],false));
    const cl=new T.Group();cl.position.y=9.2;ctl.add(cl);ctlLabel=lidTop(cl,.81,false).labelM;
    ctl.position.x=15.5;ctl.rotation.y=-.12;scene.add(ctl);
    const gTex=K.tex(128,(g,s)=>{const gr=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,s,s)});
    glows=[-15.5,15.5].map(x=>{const m=new T.Mesh(new T.PlaneGeometry(40,26),new T.MeshBasicMaterial({map:gTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.75,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.set(x,-.8,0);scene.add(m);return m});
    let W=1,H=1,time=0,live=false,raf=0,last=0;
    const size=()=>{W=box3.clientWidth;H=box3.clientHeight;R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};
    render=()=>{
      const az=(reduce?0:Math.sin(time*.18)*10)*Math.PI/180,el=24*Math.PI/180,d=86*Math.max(1,1.55/cam.aspect);
      cam.position.set(d*Math.cos(el)*Math.sin(az),4+d*Math.sin(el),d*Math.cos(el)*Math.cos(az));cam.lookAt(0,4,0);
      cam.setViewOffset(W,H,0,-H*(W<860?.16:.12),W,H);
      R.render(scene,cam);
    };
    const loop=now=>{if(!live){raf=0;return}time+=Math.min(.05,(now-(last||now))/1000);last=now;render();raf=requestAnimationFrame(loop)};
    whenVisible(box3,()=>{live=true;if(!raf){last=0;raf=requestAnimationFrame(loop)}},()=>live=false);
    new ResizeObserver(()=>{size();render()}).observe(box3);size();
  } else bench.classList.add('nogl');

  function show(i){
    r=i;rd.value=i;const k=i-1;
    $('#pt').textContent=TB[k]+' °C';$('#ph').textContent=HB[k]+'%';$('#pw').textContent=WT[k]+' g';
    $('#ct').textContent=TC[k]+' °C';$('#ch').textContent=HC[k]+'%';
    $('#rdo').textContent=`Reading ${i} of 8, day ${i-1}`;rd.setAttribute('aria-valuetext',`Reading ${i}, day ${i-1}`);
    const known=i===1||i===8,cc=i===8?LILAC:BLUE;
    $('#cli').style.background=known?`rgb(${cc})`:'transparent';$('#cl').textContent=known?(i===8?'Label: light purple':'Label: blue'):'Label: not reported for this reading';
    if(glows){setCol(glows[0].material,tempCol(TB[k]));setCol(glows[1].material,tempCol(TC[k]));setCol(ctlLabel,known?cc:[205,209,214]);setCol(pkgLabel,BLUE);render()}
  }
  rd.addEventListener('input',()=>{stop();show(+rd.value)});
  let timer=0;
  const stop=()=>{clearInterval(timer);timer=0;icon.setAttribute('d','M8 5v14l11-7z');play.setAttribute('aria-label','Play through the readings')};
  play.addEventListener('click',()=>{
    if(timer){stop();return}
    if(r>=8)show(1);
    icon.setAttribute('d','M7 5h4v14H7zM13 5h4v14h-4z');play.setAttribute('aria-label','Pause');
    timer=setInterval(()=>{if(r>=8){stop();return}show(r+1)},1100);
  });
  show(1);
})();

// ---------- presentation mode ----------
(function(){
  const steps=$$('.story .step'),secs=['#problem','#results','#bench','#label','#materials','#build','#science','#impact','#team','#sign','#refs'].map(s=>$(s));
  const tops=()=>{const h=steps[0].offsetHeight,base=story.offsetTop;return [...steps.map((_,i)=>i?base+i*h:0),...secs.map(e=>e.getBoundingClientRect().top+scrollY-64)]};
  const cur=()=>{const t=tops(),y=scrollY+8;let i=0;t.forEach((v,k)=>{if(v<=y)i=k});return i};
  const go=dir=>{const t=tops(),y=scrollY;let i=dir>0?t.findIndex(v=>v>y+4):(()=>{let k=-1;t.forEach((v,j)=>{if(v<y-4)k=j});return k})();if(i<0)return;scrollTo({top:Math.max(0,t[i]),behavior:reduce?'auto':'smooth'})};
  const count=$('#dcount'),upd=()=>count.textContent=`${cur()+1} / ${tops().length}`;
  addEventListener('scroll',upd,{passive:true});addEventListener('resize',upd);upd();
  $('#dprev').addEventListener('click',()=>go(-1));$('#dnext').addEventListener('click',()=>go(1));
  const fsBtn=$('#dfs'),canFs=!!(document.fullscreenEnabled&&document.documentElement.requestFullscreen);
  if(!canFs)fsBtn.hidden=true;
  const fs=()=>{if(!canFs)return;(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})};
  fsBtn.addEventListener('click',fs);
  addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||menuOpen())return;
    const t=e.target;if(t&&t.closest&&t.closest('input,textarea,select,button[role=tab],.track2,video,summary,.view'))return;
    if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();go(1)}
    else if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(-1)}
    else if(e.key==='f'||e.key==='F'){fs()}
  });
})();

// ---------- build carousel ----------
(function(){
  const tr=$('#track'),cp=$('#cprog');
  const step=()=>tr.querySelector('.slide').getBoundingClientRect().width+20;
  $('#prev').addEventListener('click',()=>tr.scrollBy({left:-step(),behavior:reduce?'auto':'smooth'}));
  $('#next').addEventListener('click',()=>tr.scrollBy({left:step(),behavior:reduce?'auto':'smooth'}));
  const ends=()=>{$('#prev').disabled=tr.scrollLeft<4;$('#next').disabled=tr.scrollLeft+tr.clientWidth>tr.scrollWidth-4;
    const w=tr.clientWidth/tr.scrollWidth;cp.style.width=(w*100)+'%';cp.style.marginLeft=(tr.scrollLeft/tr.scrollWidth*100)+'%'};
  tr.addEventListener('scroll',ends,{passive:true});new ResizeObserver(ends).observe(tr);ends();
})();

// ---------- results chart ----------
(function(){
  $('#tb').innerHTML=WT.map((w,i)=>`<tr><td>${i+1}</td><td>${w}</td><td>${TB[i]}</td><td>${TC[i]}</td><td>${HB[i]}%</td><td>${HC[i]}%</td></tr>`).join('');
  const M={
    t:{sub:'Temperature inside each box, °C, at each daily reading',lo:20,hi:25,step:1,u:' °C',s:[{n:'PomeTrack',d:TB,c:'var(--pkg)'},{n:'Control',d:TC,c:'var(--ctl)'}],aria:'Temperature: PomeTrack stayed between 20.4 and 21.2 °C; the control reached 24.5 °C'},
    h:{sub:'Relative humidity inside each box, %, at each daily reading',lo:50,hi:100,step:10,u:'%',s:[{n:'PomeTrack',d:HB,c:'var(--pkg)'},{n:'Control',d:HC,c:'var(--ctl)'}],aria:'Humidity rose to 93 percent in PomeTrack and 71 percent in the control'},
    w:{sub:'Weight of the fruit in PomeTrack, g, at each daily reading',lo:260,hi:274,step:2,u:' g',s:[{n:'PomeTrack',d:WT,c:'var(--pkg)'}],aria:'Weight of the packed fruit fell from 271.7 to 262.2 grams'}
  };
  let cur='t';
  const svg=$('#psvg'),tip=$('#tip');
  function draw(animate){
    const m=M[cur],w=svg.clientWidth,h=svg.clientHeight,l=44,r=m.s.length>1?92:20,t=14,b=34,iw=w-l-r,ih=h-t-b;
    const x=i=>l+iw*i/7,y=v=>t+ih*(1-(v-m.lo)/(m.hi-m.lo));
    let s='<g stroke="var(--line)" stroke-width="1">';
    for(let v=m.lo;v<=m.hi+1e-9;v+=m.step)s+=`<line x1="${l}" x2="${l+iw}" y1="${y(v)}" y2="${y(v)}"/>`;
    s+='</g><g font-size="13" fill="var(--mut)" font-family="JetBrains Mono, monospace">';
    for(let v=m.lo;v<=m.hi+1e-9;v+=m.step)s+=`<text x="${l-10}" y="${y(v)+4}" text-anchor="end">${+v.toFixed(1)}</text>`;
    for(let i=0;i<8;i++)s+=`<text x="${x(i)}" y="${h-10}" text-anchor="middle">${i+1}</text>`;
    s+='</g>';
    m.s.forEach(se=>{
      const pts=se.d.map((v,i)=>x(i)+','+y(v)).join(' ');
      s+=`<polygon class="ar" points="${x(0)},${t+ih} ${pts} ${x(7)},${t+ih}" fill="${se.c}" opacity=".07"/>`;
      s+=`<polyline class="ln" fill="none" stroke="${se.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${pts}"/>`;
      s+=se.d.map((v,i)=>`<circle class="pt" cx="${x(i)}" cy="${y(v)}" r="4.5" fill="${se.c}" stroke="var(--card)" stroke-width="2"/>`).join('');
      if(m.s.length>1)s+=`<text class="pt" x="${x(7)+12}" y="${y(se.d[7])+5}" font-size="14" font-weight="600" fill="var(--ink)" font-family="Archivo, sans-serif">${esc(se.n)}</text>`;
    });
    s+=`<line id="xh" x1="0" x2="0" y1="${t}" y2="${t+ih}" stroke="var(--mut)" stroke-dasharray="3 3" opacity="0"/>`;
    svg.innerHTML=s;svg.setAttribute('aria-label',m.aria);
    if(animate&&!reduce){
      svg.querySelectorAll('.ln').forEach(pl=>{const L=pl.getTotalLength();pl.style.strokeDasharray=L;pl.style.strokeDashoffset=L;pl.getBoundingClientRect();pl.style.transition='stroke-dashoffset 1.1s cubic-bezier(.3,.7,.2,1)';pl.style.strokeDashoffset=0});
      svg.querySelectorAll('.pt,.ar').forEach((c,k)=>{c.style.opacity=0;c.style.transition=`opacity .3s ${.4+(k%9)*.08}s`;requestAnimationFrame(()=>c.style.opacity=c.classList.contains('ar')?.07:1)});
    }
    const xh=svg.querySelector('#xh');
    svg.onpointermove=e=>{const rc=svg.getBoundingClientRect();const i=Math.max(0,Math.min(7,Math.round((e.clientX-rc.left-l)/iw*7)));
      xh.setAttribute('x1',x(i));xh.setAttribute('x2',x(i));xh.setAttribute('opacity',1);
      tip.innerHTML=`Reading ${i+1}<br>`+m.s.map(se=>`${esc(se.n)}: ${se.d[i]}${esc(m.u)}`).join('<br>');
      tip.style.opacity=1;const tw=tip.offsetWidth;tip.style.left=Math.max(0,Math.min(x(i)+14,w-tw))+'px';tip.style.top='8px'};
    svg.onpointerleave=()=>{xh.setAttribute('opacity',0);tip.style.opacity=0};
    $('#csub').textContent=m.sub;
    $('#leg').innerHTML=m.s.length>1?m.s.map(se=>`<span><i style="background:${se.c}"></i>${esc(se.n)}</span>`).join(''):'';
  }
  const tabs=$$('.tabs [role=tab]');
  tabs.forEach((b,i)=>{
    b.addEventListener('click',()=>{cur=b.dataset.m;tabs.forEach(x=>{x.setAttribute('aria-selected',x===b);x.tabIndex=x===b?0:-1});draw(true)});
    b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length];n.focus();n.click()}});
    b.tabIndex=i?-1:0;
  });
  let lw=0;new ResizeObserver(()=>{if(svg.clientWidth!==lw){lw=svg.clientWidth;draw(false)}}).observe(svg);
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();draw(true)}},{threshold:.4}).observe(svg);
})();

// ---------- 01 decay pictogram: 100 seeds, 7 weeks ----------
(function(){
  const host=$('#arils');if(!host)return;
  // Badawy et al. (2016), Figure 1 of the portfolio: weeks 1-6 read from the graph, week 7 published
  const DEC=[0,9.7,13.8,21.3,29.2,38.2,41.9,83.33],WL=[0,8.3,12.3,14.5,22.7,25.1,28.5,33.2];
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const order=[...Array(100).keys()].map(i=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);
  const rank=new Array(100);order.forEach((idx,k)=>rank[idx]=k);
  let s=`<svg viewBox="-1 -1 102 102"><defs>
<radialGradient id="arF" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF7A8A"/><stop offset=".45" stop-color="#D3233F"/><stop offset="1" stop-color="#7E0C20"/></radialGradient>
<radialGradient id="arR" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#9C7A55"/><stop offset=".5" stop-color="#6B4A2E"/><stop offset="1" stop-color="#3D2818"/></radialGradient></defs>`;
  for(let i=0;i<100;i++){
    const x=(i%10)*10+5+(rnd()-.5)*1.6,y=Math.floor(i/10)*10+5+(rnd()-.5)*1.6,r=(rnd()-.5)*70;
    s+=`<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(0)})"><g class="aril" data-k="${rank[i]}"><path d="M0-4.6C2.9-4.6 4.3-1.8 4.3.9 4.3 3.4 2.3 4.6 0 4.6S-4.3 3.4-4.3.9C-4.3-1.8-2.9-4.6 0-4.6z" fill="url(#arF)"/><ellipse class="gl" cx="-1.4" cy="-2" rx="1.1" ry=".6" fill="#fff" opacity=".55"/></g></g>`;
  }
  host.innerHTML=s+'</svg>';
  const arils=[...host.querySelectorAll('.aril')].map(g=>({g,k:+g.dataset.k,p:g.firstChild,gl:g.lastChild}));
  const rg=$('#drange'),wk=$('#dwk'),dd=$('#ddec'),dw=$('#dwl'),ddb=$('#ddecbar'),dwb=$('#dwlbar'),pb=$('#dplay'),pi=$('#dplayicon');
  const fmt=(v,w)=>w===0?'0%':w===7&&v===83.33?'83.33%':'≈'+Math.round(v)+'%';
  function show(w){
    rg.value=w;wk.textContent=w;rg.setAttribute('aria-valuetext',`Week ${w}: about ${Math.round(DEC[w])}% decayed`);
    const n=Math.round(DEC[w]);
    arils.forEach(a=>{const rot=a.k<n;a.g.classList.toggle('rot',rot);a.p.setAttribute('fill',rot?'url(#arR)':'url(#arF)');a.gl.setAttribute('opacity',rot?0:.55)});
    dd.textContent=fmt(DEC[w],w);dw.textContent=w===0?'0%':'≈'+Math.round(WL[w])+'%';
    ddb.style.width=DEC[w]+'%';dwb.style.width=WL[w]+'%';
  }
  let timer=0,w=0;
  const stop=()=>{clearInterval(timer);timer=0;pi.setAttribute('d','M8 5v14l11-7z');pb.setAttribute('aria-label','Play seven weeks of storage')};
  const play=()=>{if(timer){stop();return}if(w>=7)w=0;show(w);pi.setAttribute('d','M7 5h4v14H7zM13 5h4v14h-4z');pb.setAttribute('aria-label','Pause');
    timer=setInterval(()=>{show(++w);if(w>=7)stop()},reduce?400:850)};
  pb.addEventListener('click',play);
  rg.addEventListener('input',()=>{stop();w=+rg.value;show(w)});
  show(0);
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();if(!reduce)setTimeout(()=>{if(!timer&&w===0)play()},500);else show(7)}},{threshold:.5}).observe(host);
})();

// ---------- 04 label lab ----------
(function(){
  const PH=[[1,'#D6213B'],[2,'#E0335A'],[3,'#D5407A'],[4,'#B9468F'],[5,'#94519F'],[6,'#7B4BA8'],[7,'#5F55B0'],[8,'#3F5FB5'],[9,'#2F78B8'],[10,'#2A9A9A'],[11,'#3AA86B'],[12,'#6CB33F'],[13,'#B5C22A'],[14,'#E3C51F']];
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const colorAt=ph=>{const i=clamp(Math.floor(ph)-1,0,12),f=clamp(ph-(i+1)),a=hex(PH[i][1]),b=hex(PH[i+1][1]);return a.map((v,k)=>Math.round(lerp(v,b[k],f)))};
  $('#phgrad').style.background=`linear-gradient(90deg,${PH.map(([p,c])=>`${c} ${((p-1)/13*100).toFixed(1)}%`).join(',')})`;
  const co2In=$('#co2'),co2v=$('#co2v'),phv=$('#phv'),phc=$('#phc'),phm=$('#phm'),paper=$('#labPaper'),bre=$('#breathe'),vent=$('#vent');
  const cvs=$('#labfx'),stageEl=cvs.parentElement,g=cvs.getContext('2d');
  let co2=0,holding=false,open=false,shown=-1;
  function paint(){
    const ph=8.3-2.9*co2,c=colorAt(ph);
    paper.setAttribute('fill',`rgb(${c})`);
    phv.textContent=ph.toFixed(1);
    phc.textContent=ph>=7.6?'Blue · fresh':ph>=6.8?'Blue-violet · CO₂ rising':ph>=6.0?'Violet · CO₂ high':'Purple · check the fruit';
    phm.style.left=((ph-1)/13*100)+'%';phm.dataset.l='pH '+ph.toFixed(1);
    co2v.textContent=co2<.04?'fresh air':co2<.35?'low':co2<.7?'rising':'high';
    const v=Math.round(co2*100);if(v!==shown){shown=v;co2In.value=v;co2In.setAttribute('aria-valuetext',`CO2 ${co2v.textContent}, label pH about ${ph.toFixed(1)}`)}
  }
  co2In.addEventListener('input',()=>{co2=co2In.value/100;paint()});
  const down=e=>{if(e.button>0)return;holding=true;bre.setPointerCapture&&e.pointerId!=null&&bre.setPointerCapture(e.pointerId);kick()};
  const up=()=>{holding=false};
  bre.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(t=>bre.addEventListener(t,up));
  bre.addEventListener('click',e=>{if(e.detail===0){co2=clamp(co2+.15);paint();kick()}}); // keyboard
  bre.addEventListener('contextmenu',e=>e.preventDefault());
  vent.addEventListener('click',()=>{open=!open;vent.setAttribute('aria-pressed',open);vent.textContent=open?'Close the vents':'Open the vents';kick()});
  // bubbles
  const B=[];let W=1,H=1,dpr=1;
  const size=()=>{dpr=Math.min(devicePixelRatio||1,2);W=stageEl.clientWidth;H=stageEl.clientHeight;cvs.width=W*dpr;cvs.height=H*dpr};
  new ResizeObserver(size).observe(stageEl);size();
  const ventPts=[130,176,222,268].map(y=>[96/500,y/400]);
  let live=false,raf=0,last=0;
  function loop(now){
    if(!live){raf=0;return}
    const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(holding)co2=clamp(co2+dt*.32);
    else if(open)co2=clamp(co2-dt*.2);
    paint();
    // bubble count follows CO2
    const want=Math.round(co2*70);
    while(B.length<want)B.push({x:.18+Math.random()*.74,y:.2+Math.random()*.7,r:2+Math.random()*5,vx:(Math.random()-.5)*.03,vy:-.01-Math.random()*.03,a:0,t:Math.random()<.25});
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    for(let i=B.length-1;i>=0;i--){
      const b=B[i];
      if(open){const v=ventPts[i%4];b.vx+=(v[0]-b.x)*dt*.9;b.vy+=(v[1]-b.y)*dt*.9}
      b.x+=b.vx*dt*(open?2.2:1);b.y+=b.vy*dt*(open?2.2:1);
      if(!open){if(b.y<.17||b.y>.84)b.vy*=-1;if(b.x<.1||b.x>.92)b.vx*=-1}
      const nearVent=open&&Math.hypot(b.x-ventPts[i%4][0],b.y-ventPts[i%4][1])<.03;
      b.a=clamp(b.a+(nearVent||B.length>want?-dt*2:dt*1.5));
      if((nearVent||B.length>want)&&b.a<=0){B.splice(i,1);continue}
      const x=b.x*W,y=b.y*H;
      g.globalAlpha=b.a*.85;g.beginPath();g.arc(x,y,b.r,0,7);g.fillStyle='rgba(216,230,255,.22)';g.fill();g.strokeStyle='rgba(216,230,255,.85)';g.lineWidth=1;g.stroke();
      if(b.t&&b.r>4){g.fillStyle='rgba(255,255,255,.9)';g.font='600 10px "JetBrains Mono",monospace';g.fillText('CO₂',x+b.r+3,y+3)}
    }
    g.globalAlpha=1;
    // pause when nothing is changing
    if(!holding&&!(open&&co2>0)&&B.length===want&&B.every(b=>b.a>=1)&&reduce){raf=0;return}
    raf=requestAnimationFrame(loop);
  }
  function kick(){if(live&&!raf){last=0;raf=requestAnimationFrame(loop)}}
  whenVisible(stageEl,()=>{live=true;kick()},()=>live=false);
  paint();
})();

// ---------- 05 materials ----------
(function(){
  const MAT=[
    ['Eg','Egg carton trays','10 cartons','Structure','recycled','Cut into small pieces, washed and blended into the paper pulp that forms the walls, lid and base.'],
    ['St','Starch','0.7 kg','Structure','natural','A natural glue for the molded pulp, mixed 1 part to 3 parts water. At 1 to 2 it clumped and would not stick.'],
    ['Wd','Wooden sheets','Fab Lab waste','Structure','recycled','Laser-cut into the mould that gives the pulp walls their exact shape and size.'],
    ['Bw','Beeswax','0.4 kg','Barrier','natural','Melted at 65 °C and brushed on in two coats. It is hydrophobic, so it cuts moisture transfer through the walls.'],
    ['Tp','Tetra Pak juice packages','4 packages','Barrier','recycled','Cut flat and fixed aluminium side out: the reflective outer layer that keeps the box cooler.'],
    ['Or','Oregano oil','0.125 mL','Active film','natural','The source of carvacrol, dropped onto one of the two gauze pads under the lid.'],
    ['Tx','Tomex Plus tablets','12 tablets · 16.2 mg allicin','Active film','natural','A garlic supplement used as the source of allicin: crushed in 4 mL of distilled water onto the second gauze pad.'],
    ['Gz','Gauze','2 pieces','Active film','lab','Two separate carrier pads, one for carvacrol and one for allicin, fixed under the lid.'],
    ['Rc','Red cabbage','1 head','Indicator','natural','Squeezed to extract anthocyanin, the natural pigment that changes colour with pH.'],
    ['Fp','Filter paper','1 sheet','Indicator','lab','Soaked for 24 hours in 100 mL of the extract to carry the indicator, then fixed under a clear window in the lid.'],
    ['Sb','Sodium bicarbonate','0.06 g','Indicator','lab','Raises the pH of the extract so the label starts blue and can respond to CO₂.'],
    ['Cb','Carton box','1 box','Control','control','A plain cardboard box: the control that PomeTrack was tested against, side by side.']
  ];
  const KIND={recycled:'recycled',natural:'natural',lab:'lab supply',control:'control'};
  const els=$$('#ptable .el'),det=$('#pdetail');
  function pick(i){
    const [s,n,q,f,k,d]=MAT[i],c=getComputedStyle(els[i]).getPropertyValue('--c');
    els.forEach((e,j)=>e.setAttribute('aria-pressed',j===i));
    det.style.setProperty('--c',c.trim());
    det.innerHTML=`<span class="big">${esc(s)}</span><div><h3>${esc(n)} · ${esc(q)}</h3><p>${esc(d)}</p></div><span class="fam">${esc(f)} · ${esc(KIND[k])}</span>`;
  }
  els.forEach((e,i)=>{e.addEventListener('click',()=>pick(i));e.addEventListener('mouseenter',()=>{if(matchMedia('(hover:hover)').matches)pick(i)})});
  const fb=$$('.filters button');
  fb.forEach(b=>b.addEventListener('click',()=>{
    const f=b.dataset.f;fb.forEach(x=>x.setAttribute('aria-pressed',x===b));
    let first=-1;els.forEach((e,i)=>{const on=f==='all'||e.dataset.f===f;e.classList.toggle('dim',!on);if(on&&first<0)first=i});
    if(first>=0)pick(first);
  }));
  pick(0);
})();

// ---------- 07 vent calculator (Equations 4-7) ----------
(function(){
  const PER=0.5926/2,RR=14.9,RQ=1.2,A_REF=1.55e-5,R_REF=8.83,PX=16; // 16 px per mm on screen
  const cf=$('#cf'),cv=$('#cv'),vis=$('#lidvis'),proto=$('#proto');
  function upd(){
    const n=+cf.value,v=+cv.value,W=n*PER,R=RR*W,O=R/RQ,A=A_REF*R/R_REF,d=2*Math.sqrt(A/(v*Math.PI))*1000;
    $('#cfo').textContent=n;$('#cvo').textContent=v;
    $('#r-w').textContent=W.toFixed(3)+' kg';$('#r-co2').textContent=R.toFixed(2)+' mL/h';$('#r-o2').textContent=O.toFixed(2)+' mL/h';
    $('#r-a').textContent=(A*1e6).toFixed(1)+' mm²';$('#r-d').textContent=d.toFixed(2)+' mm';
    let holes=[...vis.querySelectorAll('.vent')];
    while(holes.length<v){const h=document.createElement('i');h.className='vent';vis.insertBefore(h,vis.querySelector('.scale'));holes.push(h)}
    while(holes.length>v)holes.pop().remove();
    holes.forEach(h=>{h.style.width=h.style.height=(d*PX).toFixed(1)+'px'});
    proto.classList.toggle('on',n===2&&v===4);
  }
  cf.addEventListener('input',upd);cv.addEventListener('input',upd);upd();
})();

// ---------- 07 molecules: a tiny SVG ball-and-stick renderer ----------
function molView(host,mol,hl){
  const svg=host.querySelector('svg'),id=host.id;
  const RAD={C:.36,H:.22,O:.38,S:.5},COL={C:['#9a9aa2','#2f2f35'],H:['#ffffff','#bfc0c8'],O:['#ff8a8a','#b80f1c'],S:['#fff0a0','#c99800']};
  const BOND={C:'#6c6c74',H:'#d8d8de',O:'#e8333f',S:'#f2c230'};
  let defs=`<defs>`;for(const e in COL)defs+=`<radialGradient id="${id}-${e}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${COL[e][0]}"/><stop offset="1" stop-color="${COL[e][1]}"/></radialGradient>`;
  defs+=`<filter id="${id}-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter></defs>`;
  svg.innerHTML=defs;
  const A=mol.atoms.map(([e,x,y,z])=>({e,x,y,z}));
  const items=[];
  const mk=(tag,attrs)=>{const n=document.createElementNS(SVGNS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);svg.appendChild(n);return n};
  mol.hl.forEach(i=>items.push({kind:'halo',i,n:mk('circle',{fill:hl,opacity:.5,filter:`url(#${id}-blur)`})}));
  mol.bonds.forEach(([a,b,o])=>{for(let k=0;k<o;k++)for(const half of [0,1])items.push({kind:'bond',a,b,o,k,half,n:mk('line',{stroke:BOND[A[half?b:a].e],'stroke-linecap':'round'})})});
  A.forEach((at,i)=>items.push({kind:'atom',i,n:mk('circle',{fill:`url(#${id}-${at.e})`})}));
  const maxR=Math.max(...A.map(a=>Math.hypot(a.x,a.y,a.z)));
  let W=1,H=1,ry=.6,rx=.35,drag=null,live=false,raf=0,last=0,idle=0;
  const P=A.map(()=>({x:0,y:0,z:0,f:1}));
  function frame(){
    const s=Math.min(W,H)*.44/maxR,cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx),D=maxR*4;
    A.forEach((a,i)=>{const x1=a.x*cy+a.z*sy,z1=-a.x*sy+a.z*cy,y2=a.y*cx-z1*sx,z2=a.y*sx+z1*cx,f=D/(D-z2);P[i].x=W/2+x1*s*f;P[i].y=H/2-y2*s*f;P[i].z=z2;P[i].f=f});
    items.forEach(it=>{
      if(it.kind==='atom'){const p=P[it.i];it.n.setAttribute('cx',p.x.toFixed(1));it.n.setAttribute('cy',p.y.toFixed(1));it.n.setAttribute('r',(RAD[A[it.i].e]*s*p.f).toFixed(1));it.z=p.z}
      else if(it.kind==='halo'){const p=P[it.i];it.n.setAttribute('cx',p.x.toFixed(1));it.n.setAttribute('cy',p.y.toFixed(1));it.n.setAttribute('r',(RAD[A[it.i].e]*s*p.f*2.3).toFixed(1));it.z=p.z-3}
      else{const pa=P[it.a],pb=P[it.b],mx=(pa.x+pb.x)/2,my=(pa.y+pb.y)/2;let x1=it.half?mx:pa.x,y1=it.half?my:pa.y,x2=it.half?pb.x:mx,y2=it.half?pb.y:my;
        const w=(it.o>1?.07:.11)*s;
        if(it.o>1){const dx=pb.x-pa.x,dy=pb.y-pa.y,L=Math.hypot(dx,dy)||1,off=(it.k?1:-1)*.075*s;x1+=-dy/L*off;x2+=-dy/L*off;y1+=dx/L*off;y2+=dx/L*off}
        it.n.setAttribute('x1',x1.toFixed(1));it.n.setAttribute('y1',y1.toFixed(1));it.n.setAttribute('x2',x2.toFixed(1));it.n.setAttribute('y2',y2.toFixed(1));it.n.setAttribute('stroke-width',w.toFixed(1));
        it.z=(it.half?(pa.z+3*pb.z)/4:(3*pa.z+pb.z)/4)-.25}
    });
    items.sort((p,q)=>p.z-q.z).forEach(it=>svg.appendChild(it.n));
  }
  const size=()=>{W=host.clientWidth;H=host.clientHeight;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);frame()};
  new ResizeObserver(size).observe(host);size();
  host.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};host.setPointerCapture(e.pointerId)});
  host.addEventListener('pointermove',e=>{if(!drag)return;ry+=(e.clientX-drag.x)*.012;rx=clamp(rx+(e.clientY-drag.y)*.012,-1.4,1.4);drag={x:e.clientX,y:e.clientY};idle=0;frame()});
  const end=()=>{drag=null};host.addEventListener('pointerup',end);host.addEventListener('pointercancel',end);
  host.tabIndex=0;
  host.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(k){e.preventDefault();ry+=k[0];rx=clamp(rx+k[1],-1.4,1.4);idle=0;frame()}});
  const loop=now=>{if(!live){raf=0;return}const dt=Math.min(.05,(now-(last||now))/1000);last=now;idle+=dt;if(!drag&&idle>1.2)ry+=dt*.45;frame();raf=requestAnimationFrame(loop)};
  if(!reduce)whenVisible(host,()=>{live=true;if(!raf){last=0;raf=requestAnimationFrame(loop)}},()=>live=false);
}
molView($('#mol-carvacrol'),MOLS.carvacrol,'#F2A93B');
molView($('#mol-allicin'),MOLS.allicin,'#5AA9E6');

// ---------- 08 map of Egypt ----------
(function(){
  const host=$('#map');if(!host)return;
  const L0=24.4,L1=37.3,B0=21.5,B1=32.4,K=Math.cos(27*Math.PI/180),SC=46;
  const W=((L1-L0)*K*SC),H=((B1-B0)*SC);
  const pt=([lon,lat])=>[((lon-L0)*K*SC),((B1-lat)*SC)];
  const path=(a,close)=>'M'+a.map(p=>pt(p).map(v=>v.toFixed(1)).join(',')).join('L')+(close?'Z':'');
  // simplified outline of Egypt (lon, lat), clockwise from the south-west corner
  const EGY=[[25,22],[25,29.2],[24.7,30.1],[24.9,31],[25.15,31.58],[25.9,31.62],[27.24,31.35],[28,31.08],[28.95,30.83],[29.6,31.05],[29.9,31.2],[30.07,31.32],[30.4,31.46],[30.8,31.55],[31.05,31.6],[31.5,31.53],[31.82,31.52],[32.3,31.27],[32.7,31.08],[33.2,31.1],[33.8,31.13],[34.22,31.32],[34.9,29.5],[34.67,29],[34.52,28.5],[34.43,28.1],[34.3,27.9],[34.25,27.73],[33.85,27.95],[33.6,28.24],[33.25,28.75],[33.1,29.05],[32.75,29.6],[32.55,29.97],[32.35,29.6],[32.65,29.1],[33.08,28.36],[33.55,27.75],[33.83,27.25],[33.94,26.75],[34.28,26.1],[34.6,25.6],[34.9,25.07],[35.2,24.5],[35.48,23.95],[35.8,23.92],[35.45,23.6],[35.55,23.15],[35.95,22.85],[36.35,22.45],[36.65,22.2],[36.88,22]];
  const NILE=[[31.4,22],[31.7,22.4],[32.1,22.9],[32.5,23.4],[32.88,23.97],[32.9,24.09],[32.95,24.47],[32.87,24.98],[32.55,25.29],[32.64,25.69],[32.76,25.91],[32.72,26.16],[32.45,26.15],[32.25,26.05],[31.95,26.3],[31.69,26.56],[31.5,26.77],[31.42,26.99],[31.18,27.18],[30.97,27.31],[30.81,27.56],[30.84,27.73],[30.75,28.1],[30.85,28.6],[31.1,29.07],[31.22,29.6],[31.24,30.04]];
  const ROS=[[31.24,30.04],[31.0,30.4],[30.7,30.9],[30.45,31.2],[30.37,31.46]],DAM=[[31.24,30.04],[31.25,30.5],[31.4,31.0],[31.82,31.52]];
  const LAKE=[[31.3,22.02],[31.55,22.35],[31.9,22.7],[32.25,23.05],[32.6,23.45],[32.9,23.9],[32.8,23.95],[32.45,23.6],[32.05,23.15],[31.7,22.8],[31.35,22.4],[31.15,22.05]];
  const CANAL=[[32.55,29.97],[32.35,30.5],[32.3,31.27]];
  const cities=[['Cairo',31.24,30.04,8,-3],['Alexandria',29.92,31.2,-8,-8,'end'],['Assiut',31.18,27.18,-9,4,'end'],['Luxor',32.64,25.69,9,4],['Aswan',32.9,24.09,9,4]];
  const BAD=pt([31.42,26.99]),OCT=pt([30.93,29.94]);
  const cxp=(BAD[0]+OCT[0])/2-70,cyp=(BAD[1]+OCT[1])/2;
  let s=`<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}">`;
  s+=`<text class="lbl-sea" x="${pt([27.4,32.05])[0]}" y="${pt([27.4,32.05])[1]}">Mediterranean Sea</text>`;
  const rs=pt([35.6,25.6]);s+=`<text class="lbl-sea" transform="translate(${rs[0].toFixed(0)} ${rs[1].toFixed(0)}) rotate(58)">Red Sea</text>`;
  s+=`<path class="land" d="${path(EGY,true)}"/>`;
  s+=`<path class="lake" d="${path(LAKE,true)}"/><path class="nile" d="${path(NILE)}"/><path class="nile" d="${path(ROS)}" style="stroke-width:1.6"/><path class="nile" d="${path(DAM)}" style="stroke-width:1.6"/><path class="canal" d="${path(CANAL)}"/>`;
  const np=pt([32.2,25.0]);s+=`<text class="lbl-sea" style="fill:#7FB2EA;font-size:13px" transform="translate(${np[0].toFixed(0)} ${np[1].toFixed(0)}) rotate(-62)">River Nile</text>`;
  cities.forEach(([n,lon,lat,dx,dy,anc])=>{const p=pt([lon,lat]);s+=`<g class="city"><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6"/><text x="${(p[0]+dx).toFixed(1)}" y="${(p[1]+dy).toFixed(1)}" text-anchor="${anc||'start'}">${n}</text></g>`});
  s+=`<path class="route draw" d="M${BAD[0].toFixed(1)},${BAD[1].toFixed(1)} Q${cxp.toFixed(1)},${cyp.toFixed(1)} ${OCT[0].toFixed(1)},${OCT[1].toFixed(1)}"/>`;
  const mid=[(BAD[0]+2*cxp+OCT[0])/4,(BAD[1]+2*cyp+OCT[1])/4];
  s+=`<text class="dist" x="${(mid[0]-8).toFixed(1)}" y="${mid[1].toFixed(1)}" text-anchor="end">≈ 330 km</text>`;
  const hot=(p,t,sub,dx,anc)=>`<g class="hot"><circle class="pulse" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="7"/><circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5.5" fill="#F06A80" stroke="#fff" stroke-width="2"/><text x="${(p[0]+dx).toFixed(1)}" y="${(p[1]-2).toFixed(1)}" text-anchor="${anc}">${t}</text><text class="sub" x="${(p[0]+dx).toFixed(1)}" y="${(p[1]+13).toFixed(1)}" text-anchor="${anc}">${sub}</text></g>`;
  s+=hot(BAD,'El-Badary','ASSIUT · THE FARMS',12,'start')+hot(OCT,'6th of October','THE LAB',-12,'end');
  host.innerHTML=s+'</svg>';
})();

// ---------- 10 evaluator sign-off ----------
// Signatures are stored only in this browser (localStorage). Nothing is sent anywhere.
(function(){
  const form=$('#sgForm');if(!form)return;
  const KEY='pt-signoffs',INK='#1B2A6B',RED='#A3122B',SITE='mahmoudgouda419.github.io/pometrack-website';
  const nameI=$('#sgName'),roleI=$('#sgRole'),noteI=$('#sgNote'),msg=$('#sgMsg'),hint=$('#sgHint');
  const sheet=$('#sheet'),pad=$('#pad'),cv=$('#sgPad'),ctx=cv.getContext('2d'),ph=$('#sgPh');
  const out={name:$('#sgNameOut'),role:$('#sgRoleOut'),date:$('#sgDateOut'),note:$('#sgNoteOut'),id:$('#sgId'),cap:$('#sgCapName'),stamp:$('#sgStampDate')};
  const signBtn=$('#sgSign'),dlBtn=$('#sgDl'),newBtn=$('#sgNew'),undoBtn=$('#sgUndo'),clrBtn=$('#sgClear'),modeBtns=$$('.sgmode button');
  const list=$('#sgList'),items=$('#sgItems'),countEl=$('#sgCount'),allBtn=$('#sgAll');
  let strokes=[],cur=null,mode='draw',locked=false,last=null;

  const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(r=>r&&typeof r.name==='string'&&/^data:image\/png;base64,/.test(r.sig||'')):[]}catch(e){return[]}};
  const store=a=>{try{localStorage.setItem(KEY,JSON.stringify(a));return true}catch(e){return false}};
  const fmtDate=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  const fmtShort=d=>d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const fmtTime=d=>d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  const nextId=a=>'PT-10204-'+String(a.reduce((m,r)=>Math.max(m,parseInt(String(r.id).split('-').pop(),10)||0),0)+1).padStart(3,'0');
  const say=(t,kind)=>{msg.textContent=t;msg.className='sgmsg'+(kind?' '+kind:'')};
  const hasSig=()=>mode==='type'?!!nameI.value.trim():strokes.length>0;

  // ---- drawing ----
  // Points are stored as fractions of the pad's width (x and y), plus a width factor.
  function ink(g,W,list){
    const base=W/250;g.lineCap='round';g.lineJoin='round';g.strokeStyle=g.fillStyle=INK;
    for(const s of list){
      const p=s.map(q=>[q[0]*W,q[1]*W,q[2]]);
      if(p.length<2){g.beginPath();g.arc(p[0][0],p[0][1],base*.9,0,7);g.fill();continue}
      let m0=[p[0][0],p[0][1]];
      for(let i=1;i<p.length;i++){
        const a=p[i-1],b=p[i],m1=[(a[0]+b[0])/2,(a[1]+b[1])/2];
        g.lineWidth=base*(a[2]+b[2])/2;g.beginPath();g.moveTo(m0[0],m0[1]);g.quadraticCurveTo(a[0],a[1],m1[0],m1[1]);g.stroke();m0=m1;
      }
      const l=p[p.length-1];g.lineWidth=base*l[2];g.beginPath();g.moveTo(m0[0],m0[1]);g.lineTo(l[0],l[1]);g.stroke();
    }
  }
  function typed(g,W,H,t){
    if(!t)return;let fs=H*.6;const f=n=>`italic 400 ${n}px "Instrument Serif",Georgia,serif`;
    g.font=f(fs);const w=g.measureText(t).width,mw=W*.84;if(w>mw){fs*=mw/w;g.font=f(fs)}
    g.fillStyle=INK;g.textAlign='center';g.textBaseline='alphabetic';g.fillText(t,W/2,H*.7);
  }
  function paint(){
    const W=cv.width,H=cv.height;ctx.clearRect(0,0,W,H);
    if(mode==='type')typed(ctx,W,H,nameI.value.trim());else ink(ctx,W,strokes);
    pad.classList.toggle('has',hasSig());
    undoBtn.disabled=locked||mode!=='draw'||!strokes.length;clrBtn.disabled=locked||mode!=='draw'||!strokes.length;
  }
  function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);paint()}
  new ResizeObserver(size).observe(pad);
  document.fonts&&document.fonts.load('italic 40px "Instrument Serif"').then(paint,()=>{});

  const pos=(e,r)=>[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.width];
  cv.addEventListener('pointerdown',e=>{
    if(locked||mode!=='draw'||e.button>0)return;e.preventDefault();
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    const p=pos(e,cv.getBoundingClientRect());cur={pts:[[p[0],p[1],1.1]],t:e.timeStamp,w:1.1};strokes.push(cur.pts);
    if(msg.classList.contains('err'))say('');paint();
  });
  cv.addEventListener('pointermove',e=>{
    if(!cur)return;const r=cv.getBoundingClientRect(),evs=(e.getCoalescedEvents&&e.getCoalescedEvents())||[];
    for(const ev of evs.length?evs:[e]){
      const p=pos(ev,r),l=cur.pts[cur.pts.length-1],d=Math.hypot(p[0]-l[0],p[1]-l[1])*r.width;if(d<1.5)continue;
      const dt=Math.max(1,ev.timeStamp-cur.t),w=ev.pointerType==='pen'&&ev.pressure>0?.45+ev.pressure*1.25:clamp(1.55-(d/dt)*.35,.5,1.55);
      cur.w=cur.w*.6+w*.4;cur.pts.push([p[0],p[1],cur.w]);cur.t=ev.timeStamp;
    }
    paint();
  });
  const end=()=>{cur=null};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
  undoBtn.addEventListener('click',()=>{if(locked)return;strokes.pop();paint()});
  clrBtn.addEventListener('click',()=>{if(locked)return;strokes=[];paint()});

  function setMode(m){
    mode=m;modeBtns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));pad.classList.toggle('typed',m==='type');
    ph.textContent=m==='type'?'Write your name in the form':'Sign here · وقّع هنا';
    hint.textContent=m==='type'?'Your name is used as a typed signature.':'Sign in the box on the sheet.';paint();
  }
  modeBtns.forEach(b=>b.addEventListener('click',()=>{if(!locked)setMode(b.dataset.m)}));

  // ---- live sheet ----
  function mirror(){
    const n=nameI.value.trim(),r=roleI.value.trim(),c=noteI.value.trim();
    out.name.textContent=n||'—';out.role.textContent=r||'—';out.cap.textContent=n;
    out.note.textContent=c?'“'+c+'”':'';out.note.hidden=!c;
    if(n)nameI.removeAttribute('aria-invalid');if(mode==='type')paint();
  }
  [nameI,roleI,noteI].forEach(i=>i.addEventListener('input',mirror));
  const today=new Date();out.date.textContent=fmtDate(today);

  // ---- export ----
  function sigPNG(){
    const W=1100,H=Math.round(W*cv.height/Math.max(1,cv.width)),c=document.createElement('canvas');c.width=W;c.height=H;
    const g=c.getContext('2d');if(mode==='type')typed(g,W,H,nameI.value.trim());else ink(g,W,strokes);
    const d=g.getImageData(0,0,W,H).data;let x0=W,y0=H,x1=-1,y1=-1;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1<0)return null;
    const m=16,tw=x1-x0+1+2*m,th=y1-y0+1+2*m,t=document.createElement('canvas');t.width=tw;t.height=th;
    t.getContext('2d').drawImage(c,x0-m,y0-m,tw,th,0,0,tw,th);return t.toDataURL('image/png');
  }
  const img=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  let logoP=null;const logo=()=>logoP||(logoP=img('img/logo_dark.svg'));
  const fontsReady=()=>document.fonts?Promise.all(['760 40px Archivo','400 40px Archivo','650 40px Archivo','italic 40px "Instrument Serif"','600 20px "JetBrains Mono"','500 20px "JetBrains Mono"'].map(f=>document.fonts.load(f))).catch(()=>{}):Promise.resolve();
  function wrapText(g,text,x,y,maxW,lh,maxLines){
    const words=String(text).split(/\s+/).filter(Boolean);let line='',n=0;
    for(let i=0;i<words.length;i++){
      const t=line?line+' '+words[i]:words[i];
      if(g.measureText(t).width>maxW&&line){
        if(n===maxLines-1){g.fillText(line+'…',x,y);return y+lh}
        g.fillText(line,x,y);y+=lh;n++;line=words[i];
      }else line=t;
    }
    if(line)g.fillText(line,x,y);return y+lh;
  }
  const fit=(g,t,maxW)=>{if(g.measureText(t).width<=maxW)return t;while(t.length>1&&g.measureText(t+'…').width>maxW)t=t.slice(0,-1);return t+'…'};
  function spaced(g,v){if('letterSpacing' in g)g.letterSpacing=v}
  function wide(g,on){if('fontStretch' in g)g.fontStretch=on?'semi-expanded':'normal'}
  function stamp(g,cx,cy,R,date){
    g.save();g.translate(cx,cy);g.rotate(-.28);g.globalAlpha=.86;g.strokeStyle=g.fillStyle=RED;
    g.lineWidth=R*.055;g.beginPath();g.arc(0,0,R,0,7);g.stroke();
    g.lineWidth=R*.022;g.beginPath();g.arc(0,0,R*.64,0,7);g.stroke();
    const txt='SIGNED · POMETRACK · GROUP 10204 · ',st=Math.PI*2/txt.length;
    spaced(g,'0px');g.font=`600 ${R*.15}px "JetBrains Mono",monospace`;g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<txt.length;i++){g.save();g.rotate(i*st);g.translate(0,-R*.82);g.fillText(txt[i],0,0);g.restore()}
    g.lineWidth=R*.085;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-R*.26,-R*.04);g.lineTo(-R*.07,R*.15);g.lineTo(R*.29,-R*.21);g.stroke();
    g.font=`600 ${R*.1}px "JetBrains Mono",monospace`;g.fillText(date,0,R*.38);g.restore();
  }
  function frame(g,W,H){
    g.fillStyle='#FFFDF9';g.fillRect(0,0,W,H);
    const gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#A3122B');gr.addColorStop(1,'#F06A80');g.fillStyle=gr;g.fillRect(0,0,W,14);
    g.strokeStyle='rgba(92,10,20,.16)';g.lineWidth=2;g.strokeRect(44,58,W-88,H-102);
  }
  async function sheetCanvas(r){
    await fontsReady();const L=await logo(),S=await img(r.sig),d=new Date(r.ts);
    const W=1240,H=1754,X=110,R=W-110,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    frame(g,W,H);
    if(L)g.drawImage(L,X,118,300,300*64.653/439.672);
    g.textBaseline='alphabetic';g.textAlign='right';g.fillStyle='#A3122B';g.font='600 22px "JetBrains Mono",monospace';spaced(g,'2px');g.fillText('NO. '+r.id,R,150);
    g.textAlign='left';g.fillStyle='#A3122B';g.font='500 22px "JetBrains Mono",monospace';spaced(g,'4px');g.fillText('CAPSTONE EVALUATION · GROUP 10204',X,290);
    spaced(g,'-3px');wide(g,1);g.fillStyle='#1E0A0E';g.font='760 92px Archivo,sans-serif';g.fillText('Evaluation',X,390);
    const tw=g.measureText('Evaluation ').width;wide(g,0);spaced(g,'0px');g.fillStyle='#A3122B';g.font='italic 400 104px "Instrument Serif",serif';g.fillText('sign-off',X+tw,390);
    g.fillStyle='#5E5357';g.font='400 29px Archivo,sans-serif';
    let y=wrapText(g,'PomeTrack: a smart box that keeps Manfalouty pomegranates fresh and shows how fresh they are through a red-cabbage colour label. STEM High School for Boys, 6th of October.',X,462,R-X,44,3);
    y+=24;g.fillStyle='#EADFDB';g.fillRect(X,y,R-X,2);y+=70;
    const field=(lab,val,x,yy,w)=>{g.fillStyle='#8A7A7E';g.font='500 19px "JetBrains Mono",monospace';spaced(g,'3px');g.fillText(lab,x,yy);spaced(g,'0px');g.fillStyle='#1E0A0E';g.font='650 36px Archivo,sans-serif';g.fillText(fit(g,val||'—',w),x,yy+52)};
    field('EVALUATOR',r.name,X,y,R-X);y+=128;
    field('ROLE',r.role,X,y,(R-X)*.58);field('DATE',fmtShort(d)+', '+fmtTime(d),X+(R-X)*.6,y,(R-X)*.4);y+=128;
    if(r.note){g.fillStyle='#8A7A7E';g.font='500 19px "JetBrains Mono",monospace';spaced(g,'3px');g.fillText('COMMENT',X,y);spaced(g,'0px');
      g.fillStyle='#3A2A2E';g.font='italic 400 38px "Instrument Serif",serif';y=wrapText(g,'“'+r.note+'”',X,y+52,R-X,50,5)}
    y+=10;g.fillStyle='#EADFDB';g.fillRect(X,y,R-X,2);
    const bx=X,bw=700,by=Math.max(y+60,1100),bh=270,base=by+bh;
    if(S){const k=Math.min(bw/S.width,(bh-20)/S.height,1.6),iw=S.width*k,ih=S.height*k;g.drawImage(S,bx+(bw-iw)/2,base-ih-6,iw,ih)}
    g.fillStyle='rgba(92,10,20,.4)';g.fillRect(bx,base+8,bw,2);
    g.fillStyle='#8A7A7E';g.font='500 19px "JetBrains Mono",monospace';spaced(g,'3px');g.fillText('SIGNATURE OF THE EVALUATOR',bx,base+50);spaced(g,'0px');
    g.fillStyle='#1E0A0E';g.font='650 28px Archivo,sans-serif';g.fillText(fit(g,r.name,bw),bx,base+92);
    stamp(g,R-128,base-60,128,d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase());
    g.fillStyle='#EADFDB';g.fillRect(X,H-170,R-X,2);
    g.fillStyle='#8A7A7E';g.font='500 19px "JetBrains Mono",monospace';spaced(g,'1px');g.textAlign='left';g.fillText(SITE,X,H-120);
    g.textAlign='right';g.fillText('Signed on this device',R,H-120);spaced(g,'0px');
    return c;
  }
  async function allCanvas(recs){
    await fontsReady();const L=await logo(),sigs=await Promise.all(recs.map(r=>img(r.sig)));
    const W=1240,X=100,R=W-100,row=176,top=430,H=top+recs.length*row+190,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    frame(g,W,H);if(L)g.drawImage(L,X,118,260,260*64.653/439.672);
    g.textBaseline='alphabetic';g.textAlign='left';g.fillStyle='#A3122B';g.font='500 22px "JetBrains Mono",monospace';spaced(g,'4px');g.fillText('CAPSTONE EVALUATION · GROUP 10204',X,262);
    spaced(g,'-3px');wide(g,1);g.fillStyle='#1E0A0E';g.font='760 74px Archivo,sans-serif';g.fillText('Evaluator',X,346);const tw=g.measureText('Evaluator ').width;
    wide(g,0);spaced(g,'0px');g.fillStyle='#A3122B';g.font='italic 400 84px "Instrument Serif",serif';g.fillText('signatures',X+tw,346);
    g.fillStyle='#8A7A7E';g.font='500 19px "JetBrains Mono",monospace';spaced(g,'3px');g.textAlign='right';g.fillText(recs.length+(recs.length===1?' SIGNATURE':' SIGNATURES'),R,346);g.textAlign='left';
    recs.forEach((r,i)=>{
      const y=top+i*row,d=new Date(r.ts);g.fillStyle='#EADFDB';g.fillRect(X,y,R-X,2);
      g.fillStyle='#A3122B';g.font='600 20px "JetBrains Mono",monospace';spaced(g,'1px');g.fillText(String(i+1).padStart(2,'0'),X,y+62);spaced(g,'0px');
      g.fillStyle='#1E0A0E';g.font='650 32px Archivo,sans-serif';g.fillText(fit(g,r.name,430),X+70,y+62);
      g.fillStyle='#5E5357';g.font='400 22px Archivo,sans-serif';g.fillText(fit(g,r.role||'—',430),X+70,y+100);
      g.fillStyle='#8A7A7E';g.font='500 18px "JetBrains Mono",monospace';g.fillText(fit(g,r.id+' · '+fmtShort(d)+', '+fmtTime(d),430),X+70,y+136);
      const S=sigs[i];if(S){const bw=440,bh=136,k=Math.min(bw/S.width,bh/S.height,1.2),iw=S.width*k,ih=S.height*k;g.drawImage(S,R-bw+(bw-iw)/2,y+20+(bh-ih)/2,iw,ih)}
    });
    g.fillStyle='#EADFDB';g.fillRect(X,top+recs.length*row,R-X,2);
    g.fillStyle='#8A7A7E';g.font='500 19px "JetBrains Mono",monospace';spaced(g,'1px');g.fillText(SITE,X,H-96);spaced(g,'0px');
    return c;
  }
  const save=(c,name)=>new Promise(res=>c.toBlob(b=>{if(!b)return res(false);const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);res(true)},'image/png'));
  async function dlOne(r){say('Preparing the image…');await save(await sheetCanvas(r),`PomeTrack-sign-off-${r.id}.png`);say(`Downloaded ${r.id}.`,'ok')}

  // ---- sign ----
  form.addEventListener('submit',e=>{
    e.preventDefault();if(locked)return;
    const name=nameI.value.trim();
    if(!name){nameI.setAttribute('aria-invalid','true');say('Please write your full name first.','err');nameI.focus();return}
    if(!hasSig()){say('Please sign in the box on the sheet first.','err');pad.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});return}
    const sig=sigPNG();if(!sig){say('Please sign in the box on the sheet first.','err');return}
    const all=load(),now=new Date(),r={id:nextId(all),name,role:roleI.value.trim(),note:noteI.value.trim(),ts:now.toISOString(),sig};
    all.push(r);const ok=store(all);last=r;locked=true;
    sheet.classList.add('signed');out.id.textContent=r.id;out.date.textContent=fmtShort(now)+', '+fmtTime(now);
    out.stamp.textContent=now.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase();
    [nameI,roleI,noteI,...modeBtns].forEach(i=>i.disabled=true);paint();
    signBtn.hidden=true;dlBtn.hidden=false;newBtn.hidden=false;
    say(ok?`Signed. Saved on this device as ${r.id}.`:'Signed, but this browser would not keep it. Download the sheet now to keep a copy.',ok?'ok':'err');
    render();dlBtn.focus({preventScroll:true});
  });
  dlBtn.addEventListener('click',()=>{if(last)dlOne(last)});
  newBtn.addEventListener('click',()=>{
    locked=false;last=null;strokes=[];form.reset();[nameI,roleI,noteI,...modeBtns].forEach(i=>i.disabled=false);
    sheet.classList.remove('signed');out.id.textContent='Draft';out.date.textContent=fmtDate(new Date());
    signBtn.hidden=false;dlBtn.hidden=true;newBtn.hidden=true;setMode('draw');mirror();say('');nameI.focus();
  });

  // ---- signatures kept on this device ----
  const ic={dl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/></svg>',
    del:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>'};
  function render(){
    const all=load();list.hidden=!all.length;countEl.textContent=all.length?'('+all.length+')':'';
    items.innerHTML=all.slice().reverse().map(r=>{const d=new Date(r.ts);return `<li data-id="${esc(r.id)}"><div class="sig"><img src="${esc(r.sig)}" alt="Signature of ${esc(r.name)}"></div><div><b dir="auto">${esc(r.name)}</b><span class="meta" dir="auto">${esc(r.role||'Evaluator')}</span><span class="meta">${esc(r.id)} · ${esc(isNaN(d)?'':fmtShort(d)+', '+fmtTime(d))}</span></div><div class="acts"><button type="button" class="dl" aria-label="Download the sheet signed by ${esc(r.name)}">${ic.dl}</button><button type="button" class="del" aria-label="Delete the signature of ${esc(r.name)}">${ic.del}</button></div></li>`}).join('');
  }
  items.addEventListener('click',async e=>{
    const b=e.target.closest('button');if(!b)return;const id=b.closest('li').dataset.id,all=load(),r=all.find(x=>x.id===id);if(!r)return;
    if(b.classList.contains('dl'))return dlOne(r);
    if(!confirm(`Delete the signature of ${r.name} (${r.id}) from this device? This cannot be undone.`))return;
    store(all.filter(x=>x.id!==id));render();say(`Deleted ${r.id}.`);
  });
  allBtn.addEventListener('click',async()=>{const all=load();if(!all.length)return;say('Preparing the image…');await save(await allCanvas(all),`PomeTrack-sign-offs-${all.length}.png`);say(`Downloaded ${all.length} signature${all.length===1?'':'s'} on one sheet.`,'ok')});
  addEventListener('storage',e=>{if(e.key===KEY)render()});
  render();mirror();
})();
}
