import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const W=1080,H=1920,FPS=30;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
// ---- landmarks: L = real size in metres
const LM=[
 {k:'avocado',L:.10,t:'AN AVOCADO'},{k:'fox',L:.75,t:'A FOX'},{k:'human',L:1.75,t:'YOU'},{k:'house',L:8,t:'YOUR HOUSE'},
 {k:'eiffel',L:330,t:'THE EIFFEL TOWER'},{k:'everest',L:8849,t:'MOUNT EVEREST'},{k:'moon',L:3.4748e6,t:'THE MOON'},
 {k:'earth',L:1.2742e7,t:'EARTH'},{k:'jupiter',L:1.3982e8,t:'JUPITER'},{k:'sun',L:1.3914e9,t:'THE SUN'},
 {k:'solar',L:9.0e12,t:'THE SOLAR SYSTEM'},{k:'nebula',L:2.3e17,t:'THE ORION NEBULA'},{k:'galaxy',L:9.46e20,t:'THE MILKY WAY'},{k:'universe',L:8.8e26,t:'THE UNIVERSE'}];
LM.forEach(o=>{o.n=Math.log2(o.L/.01); o.pass=Math.ceil(o.n)});
const N=97, passSet=new Map(LM.map(o=>[o.pass,o]));
// ---- timeline: time of each doubling
const T=[]; {let t=.75; for(let i=1;i<=N;i++){T[i]=t; let d=i<=10?.40:i<=20?.29:i<=38?.27:.125; if(passSet.has(i)) d+=i<38?.42:.62; if(i===9) d+=0; t+=d;} }
const TEND=T[N]+1.5, DUR=TEND+.45; window.DUR=DUR; window.FRAMES=Math.round(DUR*FPS); window.EV=T.slice(1).map((t,i)=>({t,n:i+1,m:passSet.has(i+1)?1:0}));
const back=x=>{x=clamp(x);const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
function state(t){let n=0; while(n<N&&T[n+1]<=t) n++; const gap=(T[n+1]||1e9)-(T[n]||0); const e=n===0?0:n-1+back((t-T[n])/Math.min(.26,Math.max(.12,gap*.95))); return {n,e,since:t-(T[n]??0)}}
// ---- gl
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); r.setSize(W,H,false); r.toneMapping=THREE.ACESFilmicToneMapping; r.toneMappingExposure=1.12;
const sc=new THREE.Scene(); const cam=new THREE.PerspectiveCamera(40,W/H,.01,4000);
sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture; sc.environmentIntensity=.55;
const sun=new THREE.DirectionalLight(0xfff2dd,2.6); sun.position.set(3,5,5); sc.add(sun); const hemi=new THREE.HemisphereLight(0xcfe6ff,0x6b5a40,.7); sc.add(hemi);
const TL=new THREE.TextureLoader(); const tex=(f,srgb=true)=>new Promise((ok,no)=>TL.load('tex/'+f,x=>{if(srgb)x.colorSpace=THREE.SRGBColorSpace;x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=8;ok(x)},undefined,no));
const gl=f=>new Promise((ok,no)=>new GLTFLoader().load('tex/'+f,g=>ok(g.scene),undefined,no));
const S=(m,seg=64)=>new THREE.Mesh(new THREE.SphereGeometry(.5,seg,seg/2),m), std=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,...o});
const box=(w,h,d,m,x,y,z=0)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b};
function norm(o,axis='y'){const g=new THREE.Group();const b=new THREE.Box3().setFromObject(o),s=b.getSize(new THREE.Vector3()),c=b.getCenter(new THREE.Vector3());const k=1/s[axis];o.scale.multiplyScalar(k);o.position.set(-c.x*k,-b.min.y*k,-c.z*k);g.add(o);return g}
// every model: unit height, base at y=0
const mk={
 human(){const g=new THREE.Group(),sk=std(0xe8b48c),sh=std(0xffb300),pa=std(0x2b4a8b),ha=std(0x3a2415),wh=std(0xffffff);
  const cap=(rad,l,m,x,y,rz=0,z=0)=>{const c=new THREE.Mesh(new THREE.CapsuleGeometry(rad,l,8,20),m);c.position.set(x,y,z);c.rotation.z=rz;g.add(c)};
  cap(.05,.36,pa,-.065,.25);cap(.05,.36,pa,.065,.25);cap(.115,.2,sh,0,.62);cap(.038,.26,sh,-.17,.60,-.22);cap(.038,.26,sh,.17,.60,.22);
  const f=(rad,m,x,y,z=0)=>{const s=S(m,32);s.scale.setScalar(rad*2);s.position.set(x,y,z);g.add(s);return s};f(.095,sk,0,.875);const h=f(.1,ha,0,.9,-.018);f(.04,sk,-.205,.45);f(.04,sk,.205,.45);
  [-1,1].forEach(q=>{f(.012,std(0x111111),q*.034,.88,.092);const b=S(wh,16);b.scale.set(.11,.06,.18);b.position.set(q*.065,.03,.03);g.add(b)});return g},
 house(){const g=new THREE.Group();g.add(box(1.0,.58,.8,std(0xf3e3c3),0,.29));const ro=new THREE.Mesh(new THREE.CylinderGeometry(.001,.82,.42,4,1),std(0xb5402e));ro.rotation.y=Math.PI/4;ro.position.y=.79;g.add(ro);
  g.add(box(.18,.34,.03,std(0x6b3f22),0,.17,.41));const w=std(0x9fdcff,{roughness:.15,metalness:.2}),fr=std(0xffffff);[-.32,.32].forEach(x=>{g.add(box(.24,.24,.02,fr,x,.33,.405));g.add(box(.19,.19,.03,w,x,.33,.41))});g.add(box(.1,.3,.1,std(0x8d3b2a),.27,.86,-.1));return g},
 eiffel(){const g=new THREE.Group(),m=std(0x6e4522,{roughness:.7,metalness:.1});const hw=y=>.19*Math.pow(1-y,2.35)+.008;
  const bar=(a,b,w)=>{const d=b.clone().sub(a),q=new THREE.Mesh(new THREE.BoxGeometry(w,d.length(),w),m);q.position.copy(a).add(b).multiplyScalar(.5);q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(q)};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z),ys=[];for(let i=0;i<=16;i++)ys.push(.93*Math.pow(i/16,.92));
  for(let i=0;i<16;i++){const a=ys[i],b=ys[i+1],p=hw(a),q=hw(b),w=.013*(1-a)+.004;const C=[[1,1],[1,-1],[-1,-1],[-1,1]];
   for(let c=0;c<4;c++){const [x,z]=C[c],[x2,z2]=C[(c+1)%4];bar(V(x*p,a,z*p),V(x*q,b,z*q),w);const leg=a<.33;
    if(leg){const lw=.40;const m1=(X,s)=>X*s;const ip=p*(1-lw),iq=q*(1-lw);
      bar(V(x*(x===x2?p:ip),a,z*(z===z2?p:ip)),V(x*(x===x2?q:iq),b,z*(z===z2?q:iq)),w*.7);
      bar(V(x*p,a,z*p),V(x*(x===x2?q:iq),b,z*(z===z2?q:iq)),w*.45);bar(V(x*(x===x2?p:ip),a,z*(z===z2?p:ip)),V(x*q,b,z*q),w*.45);
      bar(V(x2*p,a,z2*p),V(x2*(x===x2?q:iq),b,z2*(z===z2?q:iq)),w*.45);bar(V(x2*(x===x2?p:ip),a,z2*(z===z2?p:ip)),V(x2*(x===x2?q:iq),b,z2*(z===z2?q:iq)),w*.7);
    } else {bar(V(x*p,a,z*p),V(x2*q,b,z2*q),w*.5);bar(V(x2*p,a,z2*p),V(x*q,b,z*q),w*.5);bar(V(x*q,b,z*q),V(x2*q,b,z2*q),w*.5)}}}
  [[.17,.035],[.345,.026],[.86,.02]].forEach(([y,h])=>{const s=hw(y)*2.25+.012;g.add(box(s,h*.7,s,m,0,y))});g.add(box(.006,.1,.006,m,0,.95));return g},
 everest(){const n=180,geo=new THREE.PlaneGeometry(3.4,3.4,n,n);geo.rotateX(-Math.PI/2);const p=geo.attributes.position,col=[];
  const hsh=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},no=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)};
  const rg=(x,y)=>{let a=.5,s=0,f=2.1;for(let o=0;o<6;o++){s+=a*(1-Math.abs(2*no(x*f+9+o*7,y*f+4)-1));a*=.5;f*=2.05}return s};
  let mx=0;const hs=[];for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);let h=Math.pow(clamp(1-d/1.6),1.25)*(.62+.55*rg(x,z));hs.push(h);mx=Math.max(mx,h)}
  for(let i=0;i<p.count;i++){const h=hs[i]/mx;p.setY(i,h);const sn=ss(.38,.62,h+.16*(no(p.getX(i)*9,p.getZ(i)*9)-.5)),c=new THREE.Color(0x5b5148).lerp(new THREE.Color(0x4d6b3a),ss(.22,.02,h)).lerp(new THREE.Color(0xffffff),sn);col.push(c.r,c.g,c.b)}
  geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();const g=new THREE.Group();g.add(new THREE.Mesh(geo,std(0xffffff,{vertexColors:true,roughness:.95,flatShading:false})));g.userData.w=1.5;return g}
};
const ball=(m,o={})=>{const g=new THREE.Group(),s=S(m,96);s.position.y=.5;g.add(s);g.userData.spin=s;return g};
const glow=(c,k=1.9,op=.8)=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d'),q=x.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.5,'rgba(255,255,255,.75)');q.addColorStop(.62,'rgba(255,255,255,.25)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,256,256);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),color:c,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op}));s.scale.setScalar(k);s.position.y=.5;s.position.z=-.3;return s};
const flat=(t,rx)=>{const g=new THREE.Group(),p=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.15),new THREE.MeshBasicMaterial({map:t,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,side:2,toneMapped:false}));p.position.y=.5;p.rotation.x=rx;g.add(p);g.userData.flat=p;return g};
let marble,eyes=[],mouth,ground,earthBig,stars,sky,blob; const txt=document.createElement('canvas');
const out=document.createElement('canvas');out.width=W;out.height=H;const cx=out.getContext('2d');document.body.appendChild(out);
async function init(){
 const [te,tcl,tm,tg,tw,tj,ts,tga,tn,tweb]=await Promise.all(['earth.jpg','clouds.png','moon.jpg','grass.jpg','wood.jpg','jupiter.png','sun.png','galaxy.png','nebula.png','web.png'].map(f=>tex(f)));
 const av=await gl('avocado.glb'),fx=await gl('fox.glb');
 const f=new FontFace('IB','url(Inter-Black.otf)');await f.load();document.fonts.add(f);
 mk.avocado=()=>{const g=norm(av);g.rotation.y=-.35;const q=new THREE.Group();q.add(g);return q}; mk.fox=()=>{const g=norm(fx);g.rotation.y=Math.PI*.36;const q=new THREE.Group();q.add(g);q.userData.w=1.35;return q};
 mk.moon=()=>ball(std(0xffffff,{map:tm,bumpMap:tm,bumpScale:2,roughness:1}));
 mk.earth=()=>{const g=ball(new THREE.MeshStandardMaterial({map:te,color:0xffffff,roughness:.75,emissive:0xffffff,emissiveMap:te,emissiveIntensity:.55})),c=S(new THREE.MeshStandardMaterial({map:tcl,transparent:true,opacity:.5,depthWrite:false}),96);c.scale.setScalar(1.012);g.userData.spin.add(c);const a=glow(0x4aa0ff,1.42,.55);g.add(a);return g};
 mk.jupiter=()=>ball(new THREE.MeshStandardMaterial({map:tj,roughness:.9}));
 mk.sun=()=>{const g=ball(new THREE.MeshBasicMaterial({map:ts,color:0xffe0b0,toneMapped:false}));g.add(glow(0xff8a1a,2.1,.9));return g};
 mk.solar=()=>{const g=new THREE.Group(),h=new THREE.Group();h.position.y=.5;h.rotation.x=.95;h.rotation.z=.12;const R=[.04,.065,.09,.13,.2,.29,.39,.5],C=[0xbbaa99,0xffd9a0,0x4aa0ff,0xff6a3a,0xe0b080,0xf0d890,0x9ff0ff,0x4a6aff];
  R.forEach((q,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(q,.0028,8,128),new THREE.MeshBasicMaterial({color:0x7fb2ff,transparent:true,opacity:.8}));h.add(t);const p=S(new THREE.MeshBasicMaterial({color:C[i]}),20);p.scale.setScalar(.018+(i>3?.02:0));p.position.set(Math.cos(i*2.1+.6)*q,Math.sin(i*2.1+.6)*q,0);h.add(p)});const s=glow(0xffc040,.16,1);s.position.set(0,0,0);h.add(s);g.add(h);return g};
 mk.nebula=()=>flat(tn,0); mk.galaxy=()=>flat(tga,-.75);
 mk.universe=()=>{const g=ball(new THREE.MeshBasicMaterial({map:tweb,toneMapped:false}));g.add(glow(0x9a6aff,1.6,.8));return g};
 LM.forEach(o=>{o.g=mk[o.k]();sc.add(o.g)});
 // ground: endless zoom (octave cross-fade), wood -> grass -> terrain
 ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.ShaderMaterial({transparent:true,uniforms:{tw:{value:tw},tg:{value:tg},f:{value:0},gr:{value:0},far:{value:0},al:{value:1},fog:{value:new THREE.Color()},sh:{value:new THREE.Vector4()},n0:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`varying vec3 p;uniform sampler2D tw,tg;uniform float f,gr,far,al;uniform vec3 fog;uniform vec4 sh;
  vec3 lay(sampler2D t,float base){vec3 c=vec3(0.);float s=0.;for(int j=-2;j<=2;j++){float o=float(j)+f;float w=exp(-o*o*.9);c+=w*texture2D(t,p.xz*base*pow(4.,o)+float(j)*.37).rgb;s+=w;}return c/s;}
  void main(){vec3 w=lay(tw,.35)*1.05;vec3 g=lay(tg,.3);g=pow(g,vec3(.9))*vec3(.95,1.12,.7);float l=dot(g,vec3(.333));g=mix(g,vec3(.34,.42,.26)*(.55+1.3*l),far);vec3 c=mix(w,g,gr);
   float d1=length((p.xz-vec2(${.46.toFixed(2)},0.)));c*=1.-.62*exp(-d1*d1*7.);
   float z=length(p.xz-vec2(0.,3.));c=mix(c,fog,smoothstep(3.5,26.,z));gl_FragColor=vec4(c,al);
   #include <colorspace_fragment>
  }`}));ground.rotation.x=-Math.PI/2;ground.renderOrder=-5;sc.add(ground);
 sky=new THREE.Mesh(new THREE.SphereGeometry(1500,32,24),new THREE.ShaderMaterial({side:1,depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},cl:{value:tcl},ca:{value:0}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 p;uniform vec3 a,b;uniform sampler2D cl;uniform float ca;void main(){vec3 c=mix(b,a,smoothstep(-.02,.55,p.y));vec2 u=p.xz/(p.y+.18)*.22;float k=texture2D(cl,u+.3).a*texture2D(cl,u*.5).a;c=mix(c,vec3(1.),ca*smoothstep(.12,.75,k)*smoothstep(0.,.2,p.y));gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));sky.renderOrder=-10;sc.add(sky);
 {const n=1500,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const c=new Float32Array(n*3);stars=new THREE.Points(g,new THREE.PointsMaterial({size:4.6,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));g.setAttribute('color',new THREE.BufferAttribute(c,3));stars.userData=Array.from({length:n},(_,i)=>{const h=k=>{const s=Math.sin(i*91.7+k*47.3)*43758.5;return s-Math.floor(s)};return{a:h(1)*6.283,z:h(2),b:.6+.9*h(3),q:h(4)}});stars.renderOrder=-8;stars.frustumCulled=false;sc.add(stars)}
 // hero marble
 {const cv=document.createElement('canvas');cv.width=2048;cv.height=1024;const x=cv.getContext('2d');x.fillStyle='#0a48ff';x.fillRect(0,0,2048,1024);const cs=['#00d5ff','#0a2bd6','#7a2bff','#00ffd0','#ffffff','#ff3ea5'];
  for(let i=0;i<26;i++){x.strokeStyle=cs[i%6];x.globalAlpha=i%6===4?.55:.8;x.lineWidth=14+((i*37)%50);for(const dx of [-2048,0,2048]){x.beginPath();for(let u=0;u<=2048;u+=16){const y=(i*41)%1024+90*Math.sin(u/2048*6.283*2+i)+45*Math.sin(u/2048*6.283*5+i*2.3);u?x.lineTo(u+dx,y):x.moveTo(u+dx,y)}x.stroke()}}
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;marble=new THREE.Group();const b=S(new THREE.MeshPhysicalMaterial({map:t,roughness:.18,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.3,emissive:0x0a3cff,emissiveIntensity:.18}),128);marble.add(b);marble.userData.b=b;
  [-1,1].forEach(q=>{const e=new THREE.Group();const w=S(new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.12,clearcoat:1}),48);w.scale.set(.27,.31,.2);e.add(w);const pu=S(std(0x07070c,{roughness:.1}),32);pu.scale.set(.14,.16,.07);const hi=S(new THREE.MeshBasicMaterial({color:0xffffff}),16);hi.scale.setScalar(.038);e.add(pu);e.add(hi);e.position.set(q*.145,.09,.415);marble.add(e);eyes.push({e,w,pu,hi,q})});
  mouth=S(std(0x2a0512,{roughness:.5}),32);mouth.position.set(0,-.17,.455);marble.add(mouth);sc.add(marble)}
}
const lerpC=(stops,x)=>{for(let i=0;i<stops.length-1;i++){const [a,c]=stops[i],[b,d]=stops[i+1];if(x<=b||i===stops.length-2)return new THREE.Color(c).lerp(new THREE.Color(d),clamp((x-a)/(b-a)))}};
const fmt=m=>{const s=(v,u)=>[v<10?v.toFixed(1):v<1000?Math.round(v).toString():Math.round(v).toLocaleString('en-US'),u];const ly=9.4607e15;
 if(m<1)return s(m*100,'cm');if(m<1000)return s(m,'m');if(m<1e9)return s(m/1e3,'km');if(m<1e12)return s(m/1e9,'million km');if(m<9.46e14)return s(m/1e12,'billion km');if(m<ly)return s(m/1e15,'trillion km');if(m<ly*1e6)return s(m/ly,'light-years');if(m<ly*1e9)return s(m/ly/1e6,'million light-years');return s(m/ly/1e9,'billion light-years')};
const text=(s,x,y,sz,col,maxW=1000,al=1)=>{cx.font=`${sz}px IB, "Noto Color Emoji"`;let w=cx.measureText(s).width;if(w>maxW){sz*=maxW/w;cx.font=`${sz}px IB, "Noto Color Emoji"`}cx.globalAlpha=al;cx.textAlign='center';cx.lineJoin='round';cx.lineWidth=sz*.2;cx.strokeStyle='#000';cx.strokeText(s,x,y);cx.fillStyle=col;cx.fillText(s,x,y);cx.globalAlpha=1};
window.render=(fr)=>{let t=fr/FPS;const loop=t>=TEND;const tt=loop?0:t;const st=state(tt),e=st.e,D=.01*Math.pow(2,e),ld=Math.log10(D);
 const space=ss(4.9,6.2,ld), pop=Math.exp(-st.since*9)*(st.n?1:0);
 // environment
 sky.material.uniforms.a.value.copy(lerpC([[-2,0x5a3a26],[-.7,0x7a5236],[-.1,0x2f7fe0],[3.4,0x1f66cc],[4.6,0x071a44],[5.6,0x01020a],[12,0x030010],[30,0x05000f]],ld));
 sky.material.uniforms.b.value.copy(lerpC([[-2,0xd09a68],[-.7,0xd8a878],[-.1,0xbfe4ff],[3.4,0xa8d2f5],[4.6,0x3f7fc8],[5.6,0x02040f],[12,0x050018],[30,0x0a0020]],ld));
 sky.material.uniforms.ca.value=ss(-.4,.1,ld)*(1-ss(3.3,4.4,ld));
 const u=ground.material.uniforms,l4=Math.log(D)/Math.log(4);u.f.value=l4-Math.floor(l4);u.gr.value=ss(-.75,-.15,ld);u.far.value=ss(1.8,3.6,ld);u.al.value=1-ss(4.5,5.6,ld);u.fog.value.copy(sky.material.uniforms.b.value);ground.visible=u.al.value>0;
 {const p=stars.geometry.attributes.position,c=stars.geometry.attributes.color,vis=ss(4.4,5.6,ld);stars.visible=vis>0;const col=[[1,1,1],[.7,.85,1],[1,.85,.65]];stars.userData.forEach((s,i)=>{let z=(s.z+e*.055)%1;const R=mix(70,2.2,z);p.setXYZ(i,Math.cos(s.a)*R,.8+Math.sin(s.a)*R,-28);const k=s.b*vis*ss(0,.12,z)*ss(1,.75,z),q=col[i%3];c.setXYZ(i,q[0]*k,q[1]*k,q[2]*k)});p.needsUpdate=c.needsUpdate=true}
 hemi.intensity=mix(.7,.12,space);sun.intensity=mix(2.6,3.4,space);sc.environmentIntensity=mix(.55,.3,space);
 // marble
 const MX=.46;marble.position.set(MX,.5+pop*.05*(1-space),0);const sq=pop*.12;marble.scale.set(1+sq*.5,1-sq*.35,1+sq*.5);marble.userData.b.rotation.set(.35,e*.45+t*.4,.2);marble.rotation.set(-.02,-.22,Math.sin(t*2.1)*.03);
 // landmarks to the left
 let acc=0;let near=null;LM.forEach(o=>{const s=o.L/D;const w=(o.g.userData.w||(['human'].includes(o.k)?.42:o.k==='eiffel'?.42:o.k==='avocado'?.75:o.k==='house'?1.05:1));o.vis=s>.012&&s<9;let vis=o.vis;
   if(o.k==='earth'){vis=s<200&&ld>4.4}
   if(o.k==='moon')vis=vis&&s<4; if(['sun','jupiter','solar','nebula','galaxy','universe'].includes(o.k))vis=vis&&s<5;
   o.g.visible=vis;o.s=s;o.w=w});
 for(const o of LM){if(!o.g.visible)continue;const s=o.s,hw=s*o.w/2;let x=MX-.5-.05-acc-hw;acc+=s*o.w+.03;let y=mix(0,.5-s/2,space),z=.12*Math.min(1,s);
   if(o.k==='earth'){const k=ss(27.6,30.6,e);x=mix(MX,x,k);y=mix(-s,.5-s/2,k);z=mix(0,z,k);if(k<1)acc-=(s*o.w+.03)*(1-k)}
   if(['moon'].includes(o.k)){const k=1-ss(26.5,28.4,e);y+=k*.9;}
   if(o.k==='earth')o.g.userData.spin.rotation.x=mix(.95,.3,ss(27.6,30.6,e));o.g.position.set(x,y,z);o.g.scale.setScalar(s);if(o.g.userData.spin)o.g.userData.spin.rotation.y=t*.35+(o.k==='earth'?-1.2:o.k==='jupiter'?2:0);if(o.g.userData.flat)o.g.userData.flat.rotation.z=t*.15;
   if(!near&&s>.3)near=o}
 // face
 const mil=passSet.get(st.n),wow=mil?clamp(1-st.since/.75):0,fin=st.n>=N;const bl=(t%2.7)>2.58&&!wow&&!fin?.12:1;
 let lx=0,ly=0;if(near){lx=clamp((near.g.position.x-MX)*.5,-1,1);ly=clamp((near.g.position.y+near.s*.55-.5)*.55,-1,1);if(st.n===0){lx=-.7;ly=.1}}if(fin){lx=0;ly=0}
 eyes.forEach(o=>{const k=1+.22*Math.max(wow,fin?1:0);o.w.scale.set(.27*k,.31*k*bl,.2);o.pu.position.set(lx*.055,ly*.06,.088);o.pu.scale.set(.14,.16*bl,.07);o.hi.position.set(lx*.055+.035,ly*.06+.045,.122);o.hi.visible=bl===1});
 const mo=Math.max(wow,fin?1:0);mouth.scale.set(mix(.17,.13,mo),mix(.035,.17,mo),.06);
 // camera
 const cy=mix(.9,.55,space);cam.position.set(.04+Math.sin(t*.55)*.10,cy+Math.sin(t*.4)*.04,5.15-pop*.14);cam.lookAt(.02,.62,0);cam.rotation.z+=Math.sin(t*37)*pop*.004;cam.updateMatrixWorld();
 r.render(sc,cam);cx.drawImage(r.domElement,0,0);
 // text
 const g=cx.createLinearGradient(0,0,0,560);g.addColorStop(0,'rgba(0,0,0,.45)');g.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=g;cx.fillRect(0,0,W,560);
 const [v,un]=fmt(.01*Math.pow(2,st.n));const k=1+pop*.13;
 if(st.n===0){text('THIS MARBLE',540,300,128,'#fff');text('DOUBLES 97 TIMES',540,430,112,'#FFD400')}
 else{text(`DOUBLED ${st.n}×`,540,255,66,'#fff');text(v,540,255+165*k,176*k,'#FFD400');text(un,540,510,78,'#fff')}
 let cap=null;if(!loop&&st.n>0){for(let i=st.n;i>=1;i--)if(passSet.has(i)){const dt=t-T[i];if(dt<Math.max(.72,.0)&&dt>=0)cap=[passSet.get(i).t,dt];break}if(fin)cap=['THE OBSERVABLE UNIVERSE',st.since]}
 if(cap){const a=clamp(cap[1]/.09),z=mix(1.35,1,a);text('BIGGER THAN',540,1405,62*z,'#fff',1000,a);text(cap[0]+(fin?' 😳':''),540,1520,116*z,'#FFD400',960,a)}
 else if(st.n===0&&!loop)text('how big will it get? 👀',540,1450,74,'#fff');
 if(!loop&&t>TEND-.12){cx.fillStyle=`rgba(255,255,255,${(t-TEND+.12)/.12})`;cx.fillRect(0,0,W,H)}
 if(loop){const a=1-(t-TEND)/.25;if(a>0){cx.fillStyle=`rgba(255,255,255,${a})`;cx.fillRect(0,0,W,H)}}
 return out.toDataURL('image/jpeg',.93).slice(23)};
init().then(()=>window.ready=1).catch(e=>{window.err=String(e.stack||e)});
