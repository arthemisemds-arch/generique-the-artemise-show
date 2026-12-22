import * as THREE from 'three';
import opentype from 'opentype.js';
const Q=new URLSearchParams(location.search),W=+Q.get('w')||1920,H=W*9/16,N=+Q.get('n')||8,DIR=Q.get('dir')||'A';
const C={bx:'#48142F',rp:'#EFAFCB',rc:'#F6D3E1',cr:'#F5E9DF'};
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const eo=x=>1-Math.pow(1-x,4),eio=x=>x<.5?8*x**4:1-Math.pow(-2*x+2,4)/2,ss=x=>x*x*(3-2*x);
const R=new THREE.WebGLRenderer({preserveDrawingBuffer:true,antialias:false});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;document.body.append(R.domElement);
const rt=(o={})=>new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,...o});
const one=rt(),acc=rt({generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
// environnement : boites a lumiere roses et creme
const es=new THREE.Scene();es.background=new THREE.Color('#1a0610');
const box=(x,y,z,w,h,c,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};
box(-5,6,4,5,3,'#fff0e4',11);box(7,2,3,1.6,6,'#ffb0cf',8);box(-7,0,-3,1.2,7,'#ff7fae',6);box(0,8,-4,9,1.2,'#ffe3d4',7);box(2,-6,4,8,2,'#48142F',2);
const env=new THREE.PMREMGenerator(R).fromScene(es,.03).texture;
const mk=()=>{const s=new THREE.Scene();s.background=new THREE.Color('#16050d');s.environment=env;return s};
const pearlM=new THREE.MeshPhysicalMaterial({envMapIntensity:.62,color:'#efdfd6',roughness:.2,metalness:0,clearcoat:1,clearcoatRoughness:.06,sheen:.6,sheenColor:new THREE.Color('#f3b9cc'),iridescence:.4,iridescenceIOR:1.4});
const PG=new THREE.SphereGeometry(.5,48,32);
const spot=(s,x,y,z,tx,ty,tz,c,i,a=.5,p=.8)=>{const l=new THREE.SpotLight(c,i,60,a,p,1.6);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0006;l.shadow.normalBias=.03;l.shadow.radius=5;s.add(l,l.target);return l};
const velvet=(col='#3a0f25')=>new THREE.MeshPhysicalMaterial({color:col,roughness:.78,sheen:.55,sheenRoughness:.4,sheenColor:new THREE.Color('#8f3a5c'),envMapIntensity:.22,side:2});
function curtain(w,h,amp=.55,f=1.5){const g=new THREE.PlaneGeometry(w,h,420,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),k=x*f+Math.sin(x*.7)*1.1+Math.sin(y*.25)*.12;p.setZ(i,amp*(Math.sin(k*2)*.8+Math.sin(k*4.3+1)*.22))}g.computeVertexNormals();return new THREE.Mesh(g,velvet())}
function satin(w,d,amp){const g=new THREE.PlaneGeometry(w,d,260,200),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const m=ss(clamp((y-1.2)/3));p.setZ(i,m*amp*(Math.sin(x*.55+y*.9)+.6*Math.sin(x*1.1-y*1.3+2)+.35*Math.sin(x*.4+y*2.4)))}g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({color:'#3b0f25',roughness:.33,sheen:.5,sheenRoughness:.35,sheenColor:new THREE.Color('#b0587c'),envMapIntensity:.42}));m.rotation.x=-Math.PI/2;m.receiveShadow=true;return m}
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
// ---- S1 collier
const s1=mk(),c1=new THREE.PerspectiveCamera(30,16/9,.1,100);{const c=curtain(60,30,1.2,.6);c.position.z=-9;s1.add(c)}
spot(s1,-6,8,9,0,0,-2,'#ffe2d2',190,.6);spot(s1,9,3,2,0,0,0,'#e0819f',75,.7);
const P=[];for(let i=0;i<27;i++){const m=new THREE.Mesh(PG,pearlM);m.castShadow=m.receiveShadow=true;s1.add(m);const u=i-13;P.push({m,x:u*.98,y:.028*u*u-1.0,vx:Math.sign(u||1)*(1.6+rnd()*1.4)*Math.exp(-Math.abs(u)*.12)+(rnd()-.5)*.6,vy:2.6*Math.exp(-Math.abs(u)*.16)+rnd()*.8,vz:rnd()*3.4*Math.exp(-Math.abs(u)*.1),d:Math.abs(u)*.03})}
const threadM=new THREE.MeshBasicMaterial({color:'#e8b9a8'}),thread=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p.x,p.y,0))),80,.03,6),threadM);s1.add(thread);
function f1(t){const tr=t<1.5?0:(t-1.5)*1.45;thread.visible=t<1.5;P.forEach((p,i)=>{const q=Math.max(0,tr-p.d),tens=t<1.5?Math.sin(t*90+i)*.012*ss(seg(t,.9,1.5)):0;p.m.position.set(p.x+p.vx*q,p.y+tens+p.vy*q-4.9*q*q*1.15,p.vz*q);p.m.rotation.set(q*4,q*3+i,0)});
 const k=t/2.25;c1.position.set(lerp(-4.2,.6,ss(clamp(t/1.6))),lerp(.9,.1,k),lerp(6.2,11,ss(seg(t,.6,2.2))));c1.lookAt(lerp(-2.6,0,ss(clamp(t/1.6))),lerp(-.6,-.5,k),0);return[s1,c1,.09,c1.position.distanceTo(new THREE.Vector3(lerp(-2.6,0,ss(clamp(t/1.6))),-.6,0))]}
// ---- S1b sol laque
const s2=mk(),c2=new THREE.PerspectiveCamera(32,16/9,.05,100);s2.add(satin(50,40,.32));{const c=curtain(60,20,1,.6);c.position.set(0,8,-16);s2.add(c)}
spot(s2,-5,10,-3,0,0,0,'#ffe2d2',230,.55);spot(s2,8,5,-6,0,0,0,'#e0819f',120,.6);
const PB=[];for(let i=0;i<28;i++){const m=new THREE.Mesh(PG,pearlM);m.castShadow=m.receiveShadow=true;s2.add(m);PB.push({m,x:(i%7-3)*2.1+rnd()*.9+(i%7<3.5?-.5:.5),z:-8+Math.floor(i/7)*2.6+rnd()*1.1,vx:((i%7)-3)*.25,vz:.8+rnd()*1.6,h:1+rnd()*2.6,ph:rnd()*1.2})}
const hero=new THREE.Mesh(PG,pearlM);hero.castShadow=hero.receiveShadow=true;s2.add(hero);
const bounce=(q,h)=>{const T=2*Math.sqrt(2*h/9.8);let e=1,u=q+T/2;let TT=T;while(u>TT){u-=TT;TT*=.62;h*=.38;if(h<.01)return 0}return h*(1-((2*u/TT)-1)**2)};
function f2(t){const q=(t-2.25);PB.forEach(p=>{const u=(q+p.ph)*.75;p.m.position.set(p.x+p.vx*u,.5+bounce(u,p.h),p.z+p.vz*u);p.m.rotation.set(p.vz*u*2,0,-p.vx*u*2)});
 const k=q/.75;hero.position.set(lerp(-1.6,0,ss(k)),.5+bounce(q,.9),lerp(-3,6.15,k**1.9));hero.rotation.set(k*9,0,0);c2.position.set(0,.8,7);c2.lookAt(0,.62,0);return[s2,c2,.05,lerp(9,1.4,k**2)]}
// ---- S3 la perle seule
const s3=mk(),c3=new THREE.PerspectiveCamera(28,16/9,.1,100);s3.add(satin(60,40,.55));{const c=curtain(70,24,1,.55);c.position.set(0,9,-15);s3.add(c)}
const l3=spot(s3,-3,9,3,0,0,0,'#ffe6d8',190,.32,.9);spot(s3,8,4,-7,0,0,0,'#e0819f',120,.6);
const h3=new THREE.Mesh(PG,pearlM);h3.castShadow=h3.receiveShadow=true;s3.add(h3);
function f3(t){const k=seg(t,7,9.15),x=-7+8.4*(1-Math.pow(1-k,2.1));h3.position.set(x,.5,0);h3.rotation.z=-(x+7)/.5;l3.target.position.set(x,0,0);l3.position.set(x-3,9,4);
 c3.position.set(x*.62+1.4-.0*k,lerp(1.9,1.15,ss(k)),lerp(9,5.6,ss(k)));c3.lookAt(x*.8+.35,.55,0);return[s3,c3,.09,c3.position.distanceTo(h3.position)]}
// ---- S4 titre
const s4=mk(),c4=new THREE.PerspectiveCamera(26,16/9,.1,120);const cur4=curtain(70,60,.75,.62);cur4.position.set(0,-6,-7);s4.add(cur4);
const k4=spot(s4,-7,10,15,0,-.5,-2,'#ffe9dc',620,.36,1);spot(s4,11,2,8,0,0,-1,'#e58ba8',130,.5);
const swp=new THREE.PointLight('#fff2e8',0,14,1.4);s4.add(swp);
const letM=new THREE.MeshPhysicalMaterial({color:'#efdccd',roughness:.3,metalness:.05,clearcoat:.6,clearcoatRoughness:.15,envMapIntensity:.5}),letR=new THREE.MeshPhysicalMaterial({color:'#EFAFCB',roughness:.3,metalness:.35,clearcoat:.6,envMapIntensity:.9});
let L=[],Oc=new THREE.Vector3(),hp4=new THREE.Mesh(PG,pearlM);hp4.castShadow=true;s4.add(hp4);
function word(font,str,size,x0,y0,track,dl){let gl=font.stringToGlyphs(str),sc=size/font.unitsPerEm,w=0,adv=gl.map((g,i)=>{const a=(g.advanceWidth+(gl[i+1]?font.getKerningValue(g,gl[i+1]):0))*sc+(i<gl.length-1?track:0);w+=a;return a}),x=x0-w/2;
 gl.forEach((g,i)=>{const sp=new THREE.ShapePath();g.getPath(0,0,size).commands.forEach(c=>{c.type=='M'?sp.moveTo(c.x,-c.y):c.type=='L'?sp.lineTo(c.x,-c.y):c.type=='Q'?sp.quadraticCurveTo(c.x1,-c.y1,c.x,-c.y):c.type=='C'?sp.bezierCurveTo(c.x1,-c.y1,c.x2,-c.y2,c.x,-c.y):0});
  // trous : regroupe par inclusion
  const subs=sp.subPaths.filter(p=>p.curves.length).map(p=>({p,pts:p.getPoints(12)}));subs.forEach(s=>s.a=Math.abs(THREE.ShapeUtils.area(s.pts)));subs.sort((a,b)=>b.a-a.a);const sh=[];
  subs.forEach(s=>{const par=sh.find(q=>inside(s.pts[0],q.pts));if(par&&s.a>1e-6){const h=new THREE.Path();h.curves=s.p.curves;h.currentPoint=s.p.currentPoint;par.s.holes.push(h)}else{const S=new THREE.Shape();S.curves=s.p.curves;S.currentPoint=s.p.currentPoint;sh.push({s:S,pts:s.pts})}});
  const geo=new THREE.ExtrudeGeometry(sh.map(q=>q.s),{depth:size*.13,bevelEnabled:true,bevelThickness:size*.018,bevelSize:size*.009,bevelSegments:3,curveSegments:14});geo.computeBoundingBox();const bb=geo.boundingBox,cx=(bb.min.x+bb.max.x)/2,cy=(bb.min.y+bb.max.y)/2;geo.translate(-cx,-cy,0);
  const m=new THREE.Mesh(geo,[letM,letR]);m.castShadow=m.receiveShadow=true;s4.add(m);L.push({m,x:x+cx,y:y0+cy,z:0,d:dl(i,gl.length),ch:g.unicode,str,bw:bb.max.x-bb.min.x});x+=adv[i]})}
const inside=(p,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)c=!c}return c};
function f4(t){const T=t-11;L.forEach(l=>{const k=eo(seg(T,l.d-.28,l.d+.42));l.m.position.set(l.x,l.y-(1-k)*.9,l.z+(1-k)*5);l.m.rotation.set((1-k)*-.9,(1-k)*1.9*(l.x>0?1:-1),0);l.m.visible=k>.002});
 const a=T+.12,ph=.5*oS*1; // la perle tombe dans le O pile sur l'accent
 const fall=a<.42?(1-(a/.42)**2)*7:bounce(a-.42+Math.sqrt(2*.35/9.8),.35)*.6;hp4.scale.setScalar(oS);hp4.position.set(Oc.x,Oc.y+fall,Oc.z+.28);hp4.rotation.set(T*2,T*.6,0);hp4.visible=a>0;
 swp.position.set(lerp(-11,12,seg(T,.35,1.9)),1.2,3.2);swp.intensity=38*Math.sin(Math.PI*seg(T,.35,1.9));
 const pn=eio(seg(T,1.72,2.5)),y=lerp(0,-12,pn);c4.position.set(lerp(-.9,.35,seg(gt-11,0,4.2)),y+.1,lerp(24.6,22.4,seg(gt-11,0,4.2)));c4.lookAt(0,y,0);k4.position.y=9+y*.75;k4.target.position.y=-.5+y;return[s4,c4,.08,c4.position.z]}
let oS=.6;
const s5=mk(),c5=new THREE.PerspectiveCamera(26,16/9,.1,120);s5.background=new THREE.Color('#0b0207');s5.environmentIntensity=.35;const G=new THREE.Group(),GM=new THREE.Group();s5.add(G,GM);const FY=-2.62;
const dark=letM.clone(),darkR=letR.clone();dark.envMapIntensity=.25;darkR.envMapIntensity=.4;
const rad=(a,b)=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d'),g=q.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,a);g.addColorStop(.35,b);g.addColorStop(1,'rgba(0,0,0,1)');q.fillStyle=g;q.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
const AD={blending:THREE.AdditiveBlending,transparent:true,depthWrite:false};
const glow=new THREE.Mesh(new THREE.PlaneGeometry(46,22),new THREE.MeshBasicMaterial({map:rad('#e58aae','#5c1a3c'),...AD}));glow.position.set(0,.5,-12);s5.add(glow);const glowM=glow.clone();glowM.position.y=2*FY-.5;s5.add(glowM);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(120,60),new THREE.MeshStandardMaterial({color:'#14050d',roughness:.35,transparent:true,opacity:.8,envMapIntensity:.3}));floor.rotation.x=-Math.PI/2;floor.position.set(0,FY,-10);s5.add(floor);
const beams=[];[-9,9,-4.5,4.5].forEach((bx,i)=>{const g=new THREE.ConeGeometry(2.3,17,48,1,true);g.translate(0,-8.5,0);const c=document.createElement('canvas');c.width=4;c.height=128;const q=c.getContext('2d'),gr=q.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#fff');gr.addColorStop(.5,'#444');gr.addColorStop(1,'#000');q.fillStyle=gr;q.fillRect(0,0,4,128);
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{k:{value:0},c:{value:new THREE.Color(i%2?'#ffc9d8':'#ffe4d2')}},vertexShader:'varying vec2 u;varying vec3 n,e;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,e;uniform float k;uniform vec3 c;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(c*k*f*pow(u.y,1.6)*.42,1.);}',side:2,...AD}));m.position.set(bx,9,-6);s5.add(m);
 const lamp=new THREE.Mesh(new THREE.CircleGeometry(.42,32),new THREE.MeshBasicMaterial({color:'#fff2e6'}));lamp.position.set(bx,7.35,-5.6);s5.add(lamp);const pl=new THREE.SpotLight(i%2?'#f0a0bb':'#ffe2d0',0,60,.5,.8,1.5);pl.position.set(bx,9,-5);pl.target.position.set(bx*.3,-1,0);s5.add(pl,pl.target);beams.push({m,lamp,pl,bx})});
const key5=new THREE.SpotLight('#ffece0',0,80,.4,.9,1.6);key5.position.set(-6,8,17);s5.add(key5,key5.target);const fill5=new THREE.SpotLight('#f3a9c2',0,80,.5,.9,1.6);fill5.position.set(12,3,12);s5.add(fill5,fill5.target);const swp5=new THREE.PointLight('#fff2e8',0,14,1.4);s5.add(swp5);
const paps=Array.from({length:22},()=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:rad('#ffffff','#6b4a55'),...AD}));m.position.set((rnd()-.5)*24,FY+1.6+rnd()*2,-10.5+rnd()*2);m.userData={t:9.1+rnd()*5.6,s:1.2+rnd()*1.8};s5.add(m);return m});
function build5(){L.forEach(l=>{for(const g of [G,GM]){const m=new THREE.Mesh(l.m.geometry,[dark,darkR]);m.position.set(l.x,l.y,0);g.add(m)}});GM.scale.y=-1;GM.position.y=2*FY}
function f5(t){const T=t-11,off=1-seg(t,14.86,14.95);beams.forEach((b,i)=>{const on=9+i*.5,k=t<on?0:(1+1.6*Math.exp(-(t-on)*9))*(.62+.38*(T>0))*(.25+.75*off);b.m.material.uniforms.k.value=k;b.m.rotation.z=(b.bx>0?-1:1)*(.18+.12*Math.sin(t*.9+i));b.lamp.material.color.set('#fff2e6').multiplyScalar(.02+k*4);b.pl.intensity=k*130*off});
 const g=(t<9?0:seg(t,9,10.6)*.28)+(T>0?.4:0);glow.material.color.setScalar(g*(.55+.45*off));glowM.material.color.setScalar(g*.7*(.55+.45*off));key5.intensity=T>0?460*(1+.8*Math.exp(-T*7))*off:0;fill5.intensity=T>0?170*off:0;swp5.position.set(lerp(-11,12,seg(T,.6,2.4)),1.2,3.2);swp5.intensity=40*Math.sin(Math.PI*seg(T,.6,2.4));
 G.visible=GM.visible=t<14.96;paps.forEach(p=>{const d=t-p.userData.t,a=d<0?0:Math.exp(-d*22)*off;p.visible=a>.01;p.material.color.setScalar(a*5);p.scale.setScalar(p.userData.s*(1+a))});
 c5.position.set(lerp(-2.6,.5,seg(t,9,15)),lerp(-1.7,.1,ss(seg(t,9,11.2))),T<0?lerp(19,21.5,ss(seg(t,9,11))):lerp(23,21.4,seg(T,0,4)));c5.lookAt(0,.15,0);return[s5,c5,.07,c5.position.z]}
// ---- couche 2D
const cv=document.createElement('canvas');cv.width=1920;cv.height=1080;const x=cv.getContext('2d');const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.NoColorSpace;tx.generateMipmaps=false;tx.minFilter=THREE.LinearFilter;
const I={};const img=s=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src=s});
function cover(im,X,Y,w,h,fx,fy,z){const s=Math.max(w/im.width,h/im.height)*z,dw=im.width*s,dh=im.height*s;x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.drawImage(im,X+w/2-fx*dw,Y+h/2-fy*dh,dw,dh);x.restore()}
const bok=Array.from({length:15},()=>[rnd(),rnd(),rnd(),rnd()]);
function slot(X,Y,w,h,lab,t,tone=0,big=1){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();const g=x.createLinearGradient(X,Y,X+w,Y+h),c=[['#EFAFCB','#8c2f57'],['#7a2349','#2c0a1c'],['#F6D3E1','#d5769f'],['#b04a78','#48142F']][tone];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.fillRect(X,Y,w,h);
 x.globalCompositeOperation='screen';bok.forEach(b=>{const r=h*(.05+b[2]*.13),px=X+w*((b[0]+t*(.05+b[3]*.12))%1.2-.1),py=Y+h*b[1];const q=x.createRadialGradient(px,py,r*.6,px,py,r);q.addColorStop(0,`rgba(255,214,200,${.06+b[3]*.16})`);q.addColorStop(1,'rgba(255,214,200,0)');x.fillStyle=q;x.fillRect(px-r,py-r,2*r,2*r)});x.globalCompositeOperation='source-over';
 x.fillStyle=tone==2||tone==0?C.bx:C.cr;x.textAlign='center';const s=Math.min(h*.13,w*.15)*big;x.font=`italic ${s}px bodi`;const ls=lab.split('|');ls.forEach((l,i)=>x.fillText(l,X+w/2,Y+h/2+(i-(ls.length-1)/2)*s*1.02+s*.2));x.font=`${Math.max(20,s*.24)}px jost`;x.fillText('ton plan ici',X+w/2,Y+h/2+ls.length*s*.55+s*.42);x.restore()}
function film(X,Y,w,h){x.fillStyle='#14040c';x.fillRect(X,Y,w,h)}
function rush(t){const hand=[Math.sin(t*2.1)*7,Math.cos(t*1.7)*5];
 if(t<4){const T=t-3;x.fillStyle=C.rc;x.fillRect(0,0,1920,1080);const g=14,w=(1920-4*g)/3;[0,1,2].forEach(i=>{const k=eo(seg(T,i*.125-.05,i*.125+.4)),X=g+i*(w+g),Y=g+(i%2?-1:1)*(1-k)*1150,h=1080-2*g,z=1.06+T*.09;
   if(i==0)cover(I.l,X,Y,w,h,.66,.74,z*1.62);if(i==1)slot(X,Y,w,h,'rouge|à lèvres',t,1);if(i==2)cover(I.p,X,Y,w,h,.3,.8,z*2.1)})}
 else if(t<5){const z=1+.07*(t-4);x.save();x.translate(960+hand[0]*2,540+hand[1]*2);x.scale(z*1.03,z*1.03);x.translate(-960,-540);slot(0,0,1920,1080,'fou rire,|toute la bande',t,0);x.restore()}
 else if(t<6){const T=t-5;x.fillStyle=C.bx;x.fillRect(0,0,1920,1080);[['la ville,|la nuit',1,-640,-30,-.11],['talons,|bijoux',2,610,40,.09],['le regard|en coin',3,0,0,-.025]].forEach((p,i)=>{const k=eo(seg(T,i*.25-.02,i*.25+.22));if(T<i*.25-.02)return;x.save();x.translate(960+p[2],540+p[3]);x.rotate(p[4]+(1-k)*.25);const s=lerp(1.7,1,k)+T*.03;x.scale(s,s);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=50;x.shadowOffsetY=20;x.fillStyle=C.cr;x.fillRect(-360,-450,720,900);x.shadowColor='transparent';slot(-325,-415,650,770,p[0],t,p[1]);x.restore()});
   [0,.5].forEach(b=>{const f=Math.exp(-Math.max(0,T-b)*14)*(T>=b)*.55;if(f>.01){x.fillStyle=`rgba(255,246,238,${.85*f})`;x.fillRect(0,0,1920,1080)}})}
 else{const T=t-6;film(0,0,1920,1080);const h=690,off=eio(seg(T,0,1))*h*4-0;x.save();x.translate(960,540);x.rotate(-.035);x.translate(-960,-540);const lab=[['voyage',2],['filles|et garçons',0],['projets',1],['soirée',3],['route',2],['café',0]];for(let i=-1;i<6;i++){const Y=195+i*h-off;if(Y>1200||Y<-900)continue;const l=lab[(i+6)%6];slot(330,Y,1260,h-36,l[0],t,l[1])}
   for(let i=0;i<22;i++){const Y=((i*92-off*1)%2024+2024)%2024-400;x.fillStyle='#e9c9d4';[232,1636].forEach(X=>{x.beginPath();x.roundRect(X,Y,52,58,9);x.fill()})}x.restore()}}
function portrait(t){const T=seg(t,9.3,10.75);cover(I.p,0,0,1920,1080,lerp(.5,.485,T),lerp(.42,.385,T),lerp(1.0,1.42,ss(T)));const g=x.createLinearGradient(0,0,1920,0);x.fillStyle='rgba(72,20,47,.10)';x.fillRect(0,0,1920,1080)}
window.drawEpisode=function(x,t,T1,T2){const T=t-13.05;if(T<0)return;x.save();x.textAlign='center';x.textBaseline='alphabetic';let s=230;x.font=`${s}px bod`;const tr=.03;const m=()=>[...T1].reduce((a,c)=>a+x.measureText(c).width+s*tr,-s*tr);let w=m();if(w>1500){s*=1500/w;x.font=`${s}px bod`;w=m()}let X=960-w/2;const by=590;x.shadowColor='rgba(20,4,12,.55)';x.shadowBlur=34;x.shadowOffsetY=10;[...T1].forEach((c,i)=>{const cw=x.measureText(c).width,k=eo(seg(T,i*.035,i*.035+.55));x.save();x.beginPath();x.rect(X-60,by-s*1.1,cw+120,s*1.42);x.clip();x.globalAlpha=clamp(k*2);x.fillStyle=C.cr;x.fillText(c,X+cw/2,by+(1-k)*s*1.05);x.restore();X+=cw+s*tr});
 const k=eo(seg(T,.35,1.1));x.shadowBlur=0;x.strokeStyle=C.rp;x.lineWidth=2.5;const L=Math.min(560,w/2)*k;x.beginPath();x.moveTo(960-L,668);x.lineTo(960+L,668);x.stroke();
 const q=eo(seg(T,.45,1.2));x.globalAlpha=q;x.fillStyle=C.rp;let z=66;x.font=`italic ${z}px bodi`;const w2=x.measureText(T2).width;if(w2>1400){z*=1400/w2;x.font=`italic ${z}px bodi`}x.fillText(T2,960,768+(1-q)*26);x.restore()};

const flash=(t,at,k=.5)=>{if(t>=at&&t<at+.4){x.fillStyle=`rgba(255,246,238,${k*Math.exp(-(t-at)*13)})`;x.fillRect(0,0,1920,1080)}};
function visor(t,rec=1){x.save();x.strokeStyle=x.fillStyle='rgba(245,233,223,.9)';x.lineWidth=4;const m=70,l=74;[[m,m,1,1],[1920-m,m,-1,1],[m,1080-m,1,-1],[1920-m,1080-m,-1,-1]].forEach(([X,Y,a,b])=>{x.beginPath();x.moveTo(X+a*l,Y);x.lineTo(X,Y);x.lineTo(X,Y+b*l);x.stroke()});x.font='34px jost';x.textAlign='left';if(rec){if(t%1<.6){x.beginPath();x.fillStyle='#d8324a';x.arc(m+48,m+50,12,0,7);x.fill()}x.fillStyle='rgba(245,233,223,.9)';x.fillText('REC',m+74,m+62)}x.textAlign='right';const f=Math.floor(t*24);x.fillText(`00:00:${String(Math.floor(t)).padStart(2,'0')}:${String(f%24).padStart(2,'0')}`,1920-m-30,m+62);x.restore()}
function cold(t){const z=1.04+.03*t,fz=DIR=='B'?Math.min(t,3.3):t;x.save();x.translate(960+Math.sin(fz*1.9)*13,540+Math.cos(fz*1.5)*9);x.scale(1.04+.03*fz,1.04+.03*fz);x.translate(-960,-540);slot(0,0,1920,1080,"la scène d'ouverture|du Friendsmas",fz,1);x.restore();
 if(DIR=='B'){if(t<3.3)visor(t);else{x.globalCompositeOperation='multiply';x.fillStyle='#EFAFCB';x.fillRect(0,0,1920,1080);x.globalCompositeOperation='source-over'}flash(t,3.3,.6)}}
function bust(cx,by,s,v,c){x.fillStyle=c;x.beginPath();x.ellipse(cx,by-s*1.02,s*.25,s*.32,0,0,7);x.fill();if(v){x.beginPath();x.ellipse(cx,by-s*.98,s*.31,s*.4,0,0,7);x.fill()}x.beginPath();x.moveTo(cx-s*.75,by);x.bezierCurveTo(cx-s*.75,by-s*.62,cx-s*.3,by-s*.62,cx-s*.12,by-s*.7);x.lineTo(cx+s*.12,by-s*.7);x.bezierCurveTo(cx+s*.3,by-s*.62,cx+s*.75,by-s*.62,cx+s*.75,by);x.fill()}
function perso(t,t0,nom,role,i){const T=t-t0,k=eo(seg(T,.12,.45)),R=i%2;x.fillStyle=[C.rp,C.bx,C.rc][i];x.fillRect(0,0,1920,1080);const fg=i==1?C.cr:C.bx,cx=R?600:1320;x.save();x.translate(cx,1080);const z=1.04+T*.05;x.scale(z,z);x.translate(-cx,-1080);x.fillStyle=i==1?'#6b2448':'rgba(255,255,255,.35)';x.beginPath();x.arc(cx,560,430,0,7);x.fill();bust(cx,1080,640,i!=1,i==1?C.rp:C.bx);x.restore();
 x.fillStyle=fg;x.textAlign=R?'right':'left';const X=R?1920-130+(1-k)*300:130-(1-k)*300;x.globalAlpha=k;x.font='170px bod';x.fillText(nom,X,560);x.font='italic 74px bodi';x.fillText(role,X,665);x.globalAlpha=1;x.font='28px jost';x.fillText('ton plan ici',X,735);flash(t,t0,.5)}
function mur(t){const T=t-7.25;x.fillStyle='#12040b';x.fillRect(0,0,1920,1080);const s=lerp(3.1,1,eo(seg(T,0,.6)));x.save();x.translate(960,540);x.scale(s,s);x.translate(-960,-540);const lab=[['voyage',2],['la bande',0],['projets',1],['coulisses',3],['fou rire',2],['la ville',1],['soirée',0],['talons',3],['route',2]];lab.forEach((l,i)=>{const X=24+(i%3)*628,Y=22+Math.floor(i/3)*349;slot(X,Y,616,337,l[0],t+i,l[1])});x.restore()}
function regard(t){const T=t-8,fz=DIR=='B'?Math.min(T,.42):T;cover(I.p,0,0,1920,1080,lerp(.5,DIR=='B'?.5:.485,fz),lerp(.42,.39,fz),1+.32*ss(clamp(fz)));if(DIR=='B'){if(T<.42)visor(t,1);else{const k=eo(seg(T,.45,.8));const g=x.createLinearGradient(0,0,0,1080);g.addColorStop(.55,'rgba(72,20,47,0)');g.addColorStop(1,'rgba(42,10,27,.92)');x.fillStyle=g;x.fillRect(0,0,1920,1080);x.textAlign='left';x.globalAlpha=k;x.fillStyle=C.cr;x.font='150px bod';x.fillText('Artemise',110-(1-k)*200,920);x.fillStyle=C.rp;x.font='italic 66px bodi';x.fillText('dans son propre rôle',118-(1-k)*200,1006);x.globalAlpha=1}flash(t,8.42,.55)}}
function d2(t){x.clearRect(0,0,1920,1080);const A=DIR=='A';
 if(t<(A?3.29:4))cold(t);
 if(t>=4&&t<8){if(A)rush(t-1);else if(t<4.5){slot(0,0,1920,1080,'on se prépare',t,3);visor(t);flash(t,4,.4)}else if(t<5){cover(I.p,0,0,1920,1080,.34,.83,1.5+(t-4.5)*.12);visor(t)}else if(t<5.75)perso(t,5,'Prénom','la retardataire',0);else if(t<6.5)perso(t,5.75,'Prénom','le comique',1);else if(t<7.25)perso(t,6.5,'Prénom','celle qui sait tout',2);else mur(t)}
 if(t>=8&&t<9)regard(t);
 if(t>=15&&!Q.has('blank'))drawEpisode(x,t-2,Q.get('t1')||'FRIENDSMAS',Q.get('t2')||'The Christmas Gathering');
 const fond=(a)=>{x.fillStyle=`rgba(10,2,6,${a})`;x.fillRect(0,0,1920,1080)};if(t<.35)fond(1-ss(t/.35));if(t>17.5)fond(ss(seg(t,17.5,17.96)));
 if(A&&t>=3.95&&t<4.12){x.fillStyle=`rgba(250,226,230,${t<4?ss(seg(t,3.95,4)):1-ss(seg(t,4,4.12))})`;x.fillRect(0,0,1920,1080)}
 if(A)flash(t,10.75,.45);tx.needsUpdate=true}
// ---- finition pellicule
const fs=new THREE.Scene(),fc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const add=new THREE.ShaderMaterial({uniforms:{a:{value:one.texture},k:{value:1}},vertexShader:V,fragmentShader:'uniform sampler2D a;uniform float k;varying vec2 v;void main(){gl_FragColor=vec4(min(texture2D(a,v).rgb,vec3(14.))*k,1.);}',blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,depthTest:false,depthWrite:false});
const fin=new THREE.ShaderMaterial({uniforms:{a:{value:acc.texture},b:{value:tx},t:{value:0},on:{value:1}},vertexShader:V,depthTest:false,fragmentShader:`uniform sampler2D a,b;uniform float t,on;varying vec2 v;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 s(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 u=v+vec2(sin(t*7.3)+sin(t*17.1),cos(t*6.1)+sin(t*13.7))*.00028;vec2 d=(u-.5);
 vec3 c=vec3(0);if(on>.5){c=vec3(textureLod(a,u+d*.0012,0.).r,textureLod(a,u,0.).g,textureLod(a,u-d*.0012,0.).b);vec3 g=textureLod(a,u,4.).rgb*.45+textureLod(a,u,5.).rgb*.35+textureLod(a,u,6.).rgb*.2;c=c*.93+g*vec3(.17,.11,.12);c=1.-exp(-c*1.25);c=s(c);}
 vec4 o=texture2D(b,u);c=mix(c,o.rgb,o.a);
 c=mix(c,c*c*(3.-2.*c),.22);c=c*vec3(1.01,.985,.99)+vec3(.022,.008,.016)*(1.-c);
 float vg=smoothstep(.95,.28,length(d*vec2(1.05,.9)));c*=mix(.72,1.,vg);
 float n=(h(floor(v*vec2(${W}.,${H}.)/1.35)+floor(t*24.)*17.3)+h(v*vec2(${W}.,${H}.)+floor(t*24.)*7.1)-1.);float l=dot(c,vec3(.3,.6,.1));c+=n*.036*(1.-abs(l-.45));gl_FragColor=vec4(c,1.);}`});
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),add);quad.frustumCulled=false;fs.add(quad);
const pick=t=>DIR=='A'?(t<3.29?0:t<4?(u=>f2(u-1.04)):t<9?0:t<10.75?(u=>f1(u-8.5)):f4A):t<9?0:f5;const f4A=t=>f4(t<12.7?t:t<14.7?12.7:t-2);
let gt=0;window.frame=(t,n=N)=>{gt=t;d2(t);const f=pick(t);fin.uniforms.on.value=f?1:0;fin.uniforms.t.value=t;if(f){R.setRenderTarget(acc);R.setClearColor(0,1);R.clear();R.autoClear=false;
  for(let i=0;i<n;i++){gt=t+(i+.5)/n*.5/24;const [s,c,ap,fd]=f(gt),r=Math.sqrt((i+.5)/n)*ap,th=i*2.399963,dx=Math.cos(th)*r,dy=Math.sin(th)*r;c.updateMatrixWorld();c.updateProjectionMatrix();const q=c.projectionMatrix.elements;const jx=((i*.754877)%1-.5)/W*2,jy=((i*.56984)%1-.5)/H*2;
   q[8]+=-dx*q[0]/fd*-1*-1+jx;q[9]+=-dy*q[5]/fd+jy;const m=new THREE.Vector3(1,0,0).applyQuaternion(c.quaternion).multiplyScalar(dx).add(new THREE.Vector3(0,1,0).applyQuaternion(c.quaternion).multiplyScalar(dy));c.position.add(m);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
   R.setRenderTarget(one);R.clear();R.render(s,c);R.setRenderTarget(acc);quad.material=add;add.uniforms.k.value=1/n;R.render(fs,fc)}}
 R.setRenderTarget(null);quad.material=fin;R.clear();R.render(fs,fc)};
window.ready=(async()=>{for(const f of['bod','bodi','jost']){const q=new FontFace(f,`url(a/${f}.ttf)`);await q.load();document.fonts.add(q)}
 const ft=opentype.parse(await(await fetch('a/bod.ttf')).arrayBuffer());word(ft,'THE',1.0,0,2.35,.42,(i,n)=>-.12+i*.04);word(ft,'ARTEMISE',2.75,0,-.35,.06,(i,n)=>Math.abs(i-3.5)*.045);word(ft,'SHOW',1.75,0,-2.45,.5,(i,n)=>.05+i*.05);
 const o=L.find(l=>l.str=='SHOW'&&l.ch==79);Oc.set(o.x,o.y,.1);oS=.72;
 build5();I.p=await img('a/portrait.jpg');I.l=await img('a/lunettes.jpg');return 1})();
