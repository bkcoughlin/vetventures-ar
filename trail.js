const $=s=>document.querySelector(s),stage=$('#stage'),msg=$('#msg'),video=$('video'),btn=$('#start'),url=location.href.split(/[?#]/)[0];
for(let i=0;i<16;i++){let x=i<8?i*11:336-(i-8)*11,h=34+28*(1+Math.cos(i*7.8));$('#trees').innerHTML+='<path transform="translate('+x+' 161) scale('+h/90+')" d="M0 -90L-12 -56H-6L-18 -32H-11L-24 0H24L11 -32H18L6 -56H12Z"/>'}
if(location.protocol==='https:'){
const qr=qrcode(0,'M');qr.addData(url);qr.make();
let n=qr.getModuleCount(),code=$('#code');code.width=code.height=n*16;
let pen=code.getContext('2d');for(let i=0;i<n;i++)for(let j=0;j<n;j++){pen.fillStyle=qr.isDark(i,j)?'#10271b':'white';pen.fillRect(j*16,i*16,16,16)}
}else{$('.back').innerHTML='<div><small>VETVENTURES &nbsp; / &nbsp; PROOF</small><br><strong>Take the trail.</strong><br><br>Open the prototype, tap Start AR and aim at the logo on the other side.</div>'}
const T=THREE,renderer=new T.WebGLRenderer({canvas:$('#art'),alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.01,100),world=new T.Group();
const V=T.Vector3,{sin,cos,PI}=Math;
const light=new T.HemisphereLight(0xfff5e1,0x9eb4ce,1.76),sun=new T.DirectionalLight(0xffdc97,2);
sun.position.set(-4,4,2);scene.add(world,light,sun);
let seed=52;
const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
function ease(a,b,t){let u=T.MathUtils.clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
function surface(){
 const pos=[],rgb=[];
 function face(a,b,c,color,gain=1){
  const tint=new T.Color(color).multiplyScalar(gain);
  for(const v of [a,b,c]){pos.push(...v);rgb.push(tint.r,tint.g,tint.b)}
 }
 function finish(){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));world.add(m);return m
 }
 return {face,finish}
}
const ridge=surface(),land=surface();
for(const [x,z,h,w] of [[-.98,-.44,.71,.49],[.93,-.48,.87,.53],[.46,-.55,1.13,.69],[-.63,-.47,1.01,.68],[-.11,-.48,1.46,.83]]){
 let prev=[],N=38,steps=14;
 const spurs=Array.from({length:N},(_,i)=>.86+.11*sin(i*2.3)+.17*rand());
 for(let j=0;j<=steps;j++){
  const row=[];
  for(let i=0;i<N;i++){
   let a=i*2*PI/N+.035*sin(j+i),q=j/steps,r=w*q*spurs[i]*(.94+rand()*.12);
   row.push([x+r*cos(a)+.1*q,h*(1-q)+.06+(j&&j<steps?(rand()-.5)*.11:0),z+.63*r*sin(a)])
  }
  if(j)for(let i=0;i<N;i++){
   let k=(i+1)%N;
   for(const tri of [[prev[i],row[k],row[i]],[prev[i],prev[k],row[k]]]){
    const snow=j<3||j<5+2*sin(i*1.7)+rand()*2;
    ridge.face(...tri,snow?0xe5edf0:(j<10?0x506377:0x354d50),.63+.5*rand())
   }
  }
  prev=row
 }
}
const mountains=ridge.finish();
function pathZ(x){return .37+.13*sin(4*x+.25)}
function grade(x){return .19+.103*x+.105*ease(.18,.43,x)+.022*sin(6*x)}
function depth(x){return .88*Math.sqrt(Math.max(0,1-(x/1.57)**2))}
function ground(x,z){return grade(x)+Math.min(.15,Math.max(0,Math.abs(z-pathZ(x))-.11))*(.22+.14*sin(14*x+z*4)+.22*cos(z*17-x*3))}
let last;
for(let i=0;i<=84;i++){
 const x=1.57*(i/42-1),d=depth(x),row=[];
 for(let j=0;j<=24;j++){
  let z=d*(j/12-1);row.push([x,ground(x,z),z])
 }
 if(last){
  for(let j=0;j<24;j++){
   let c=Math.abs(row[j][2]-pathZ(x))<.16?0x958247:0x506c3b;
   land.face(last[j],row[j+1],row[j],c,.76+rand()*.4);land.face(last[j],last[j+1],row[j+1],c,.75+rand()*.42)
  }
  for(const j of [0,24]){
   const a=last[j],b=row[j],low=p=>[p[0]*.88,-.21-.045*sin(15*p[0]),p[2]*.86];
   land.face(a,b,low(a),0x414342,.6+rand()*.55);land.face(b,low(b),low(a),0x554c3e,.5+rand()*.74);
   land.face(low(a),low(b),[0,-.28,0],0x463b32)
  }
 }
 last=row
}
let strip;
for(let i=0;i<=125;i++){
 let x=-1.18+2.37*i/125,z=pathZ(x),width=.096+.014*rand(),y=grade(x)+.009;
 let pair=[[x,y,z-width],[x,y,z+width]];
 if(strip){land.face(strip[0],pair[1],pair[0],0xe2ae64);land.face(strip[0],strip[1],pair[1],0xe7b677)}
 strip=pair
}
land.finish();
const orb=new T.IcosahedronGeometry(1,1),rock=new T.IcosahedronGeometry(1,0),fir=new T.ConeGeometry(1,1,8),rod=new T.CylinderGeometry(.83,1,1,8);
function batch(g,n){
 const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({flatShading:true}),n);m.frustumCulled=false;m.count=0;world.add(m);return m
}
const stone=batch(rock,500),forest=batch(fir,1250),body=batch(orb,140),bones=batch(rod,90);
const temp=new T.Object3D(),tint=new T.Color();
function put(m,c,x,y,z,w,h,d,rot=0){
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,0,rot);stamp(m,c)
}
function stamp(m,c){temp.updateMatrix();m.setMatrixAt(m.count,temp.matrix);m.setColorAt(m.count++,tint.set(c))}
for(let i=0;i<475;i++){
 let x=(rand()-.5)*3.08,z=(rand()*2-1)*depth(x),y=ground(x,z);
 if(Math.abs(z-pathZ(x))<.135)continue;
 let r=.009+rand()**3*(z>.48?.046:.12);
 put(stone,[0x354841,0x7a785e,0x596335,0x414640,0xd89c3c][i%5],x,y,z,r*1.4,r,r,rand())
}
const trees=[];
for(let i=0;i<245;i++){
 let x=(rand()-.5)*3.04,z=depth(x)*(2*rand()-1);
 if(Math.abs(z-pathZ(x))<.18||z>pathZ(x)&&Math.abs(x)<1.19||Math.abs(x)<.9&&z<-.18)continue;
 let h=(.09+rand()*.42)*(.5+.6*Math.abs(x));
 if(z>pathZ(x))h*=.55;
 trees.push([x,ground(x,z),z,h,rand()])
}
function grow(t){
 forest.count=0;
 for(const [x,y,z,H,start] of trees){
  let h=H*ease(1+start,2.4+start,t);
  if(h<.003)continue;
  for(let j=0;j<5;j++){
   let w=h*(.24-.031*j);
   put(forest,[0x0e2826,0x153932,0x184837,0x275941,0x416c47][j],x,y+h*(.2+.155*j),z,w,h*.41,w)
  }
 }
 forest.instanceMatrix.needsUpdate=forest.instanceColor.needsUpdate=true
}
grow(4);

const up=new V(0,1,0),dir=new V();
function segment(a,b,r,color){
 const len=dir.subVectors(b,a).length();temp.position.addVectors(a,b).multiplyScalar(.5);temp.scale.set(r,len+.005,r);temp.quaternion.setFromUnitVectors(up,dir.normalize());stamp(bones,color)
}
function hike(t){
 body.count=bones.count=0;
 const help=ease(5,6,t)*(1-ease(8.3,9.2,t));
 let xs=[];
 for(let i=0;i<5;i++){
  let start=-.06-i*.273,wait=.445-i*.278,end=1.08-i*.261;
  xs.push(start+(wait-start)*ease(1.9,5.5,t)+(end-wait)*ease(i?6.15+i*.47:7.5,13+i*.36,t))
 }
 const grip=new V((xs[0]+xs[1])/2,(grade(xs[0])+grade(xs[1]))/2+.205,(pathZ(xs[0])+pathZ(xs[1]))/2+.045);
 xs.forEach((x,i)=>{
  const z=pathZ(x),step=x*41+i,walk=Math.min(1,Math.max(0,Math.min((t-1.9)*4,(5.5-t)*3)))+ease(i?6.15+i*.47:7.5,i?7+i*.47:8,t)*(1-ease(12+i*.36,13+i*.36,t));
  const y=grade(x)+.012+.007*Math.abs(sin(step))*walk,lean=.015+(i===0?-.048*help:i===1?.026*help:0);
  const coat=[0xf36a24,0xffbc28,0x228ab0,0xb73727,0xd79736][i],skin=[0xac6636,0x8f5232,0xc58b5c,0x76452e,0xe1a979][i];
  const dot=(c,a,b,d,w,h,r,rot=0)=>put(body,c,x+a,y+b,z+d,w,h,r,rot);
  dot(0x253334,0,.14,0,.038,.033,.043);
  dot(coat,lean*.65,.20,0,.043,.071,.051,-lean*6);
  dot(0x273735,lean-.055,.209,0,.035,.071,.045,-lean*6);
  dot(0x73836d,lean-.061,.247,0,.029,.019,.048);
  dot(skin,lean+.012,.286,0,.033,.041,.032);
  dot(0x19292a,lean+.01,.311,0,.038,.023,.035);
  dot(0x27373a,lean+.039*(i===0?1-2*help:1),.305,0,.031,.005,.031);
  dot(0x1f302c,0,-.003,0,.079,.004,.035);
  for(let s of [-1,1]){
   const swing=s*sin(step)*walk,lift=Math.max(0,s*cos(step))*walk,dx=.054*swing+s*.023*(1-walk);
   let hip=new V(x,y+.142,z+.022*s),knee=new V(x+.022+.024*swing+.02*lift,y+.08,z+.023*s),foot=new V(x+dx,grade(x+dx)+.03+.034*lift,z+.023*s);
   segment(hip,knee,.021,0x263843);segment(knee,foot,.016,0x233344);
   dot(0x281e1b,dx+.009,foot.y-y, .023*s,.032,.015,.019);
   let shoulder=new V(x+lean,y+.235,z+s*.045),wrist=new V(x+.045-.056*swing+.005*sin(t*2+i),y+.135+.025*swing,z+.064*s);
   let reach=i<2&&s===1?help:0;
   wrist.lerp(grip,reach);
   let elbow=shoulder.clone().lerp(wrist,.5);elbow.x-=.035*(1-reach);elbow.y-=.024;
   segment(shoulder,elbow,.018,coat);segment(elbow,wrist,.014,coat);
   dot(skin,wrist.x-x,wrist.y-y,wrist.z-z,.015,.016,.014);
   if(s<0)segment(wrist,new V(wrist.x-.052,grade(wrist.x-.052)+.01,wrist.z),.0037,0x292f32)
  }
 });
 for(let m of [body,bones])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
}
function sprite(width,height,paint){
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;paint(canvas.getContext('2d'));
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const obj=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}));world.add(obj);return obj
}
const dawn=sprite(512,512,g=>{
 let f=g.createRadialGradient(256,256,0,256,256,256);
 for(let [k,c] of [[0,'#fffce9'],[.365,'#ffc14e'],[.37,'#ffb52c99'],[1,'#ff992000']])f.addColorStop(k,c);
 g.fillStyle=f;g.fillRect(0,0,512,512)
});dawn.scale.set(1.62,1.62,1);
const motto=sprite(1024,150,g=>{
 g.shadowColor='#0a1f1e';g.shadowBlur=13;g.shadowOffsetY=4;g.textAlign='center';g.fillStyle='#fff4ce';g.font='bold 75px Georgia,serif';
 for(let i=0;i<3;i++)g.fillText('No veteran climbs alone.',512,98)
});motto.scale.set(2.15,.315,1);
const clouds=[];
for(let i=0;i<5;i++){
 const cloud=sprite(512,128,g=>{
  for(let j=0;j<26;j++){
   let x=70+rand()*375,y=67+rand()*16,r=16+rand()*37;
   let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'#fff6dc90');f.addColorStop(1,'#ffffff00');g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r)
  }
 });cloud.scale.set(1.13,.24,1);clouds.push(cloud)
}
const eagle=new T.Group();world.add(eagle);
const wings=[];
for(let s of [-1,1]){
 const g=new T.BufferGeometry();
 let verts=[[0,0,0],[.072,.018,-.039],[.19,0,-.029],[.154,0,.012],[.078,.01,.024],[0,0,.025]];
 g.setAttribute('position',new T.Float32BufferAttribute(verts.flatMap(([x,y,z])=>[x*s,y,z]),3));g.setIndex([0,1,4,1,2,3,1,3,4,0,4,5]);
 let w=new T.Mesh(g,new T.MeshBasicMaterial({color:0x241f1c,side:T.DoubleSide}));eagle.add(w);wings.push(w)
}
for(let [z,r,c] of [[0,.056,0x35291d],[-.049,.02,0xfff8d1],[.053,.031,0xfff1bf]]){
 const m=new T.Mesh(orb,new T.MeshBasicMaterial({color:c}));m.scale.set(.018,.014,r);m.position.z=z;eagle.add(m)
}
// The target is XY. Map the landscape's up axis to the outward normal.
world.rotation.x=PI/2;
const clock={value:0},power={value:0};
const treated=new Set();
world.traverse(o=>{
 if(!o.isMesh||treated.has(o.material))return;
 treated.add(o.material);
 o.material.onBeforeCompile=shader=>{
  shader.uniforms.signalTime=clock;
  shader.uniforms.signalPower=power;
  shader.fragmentShader='uniform float signalTime,signalPower;\n'+shader.fragmentShader.replace(
   '#include <opaque_fragment>',`
    float lum=dot(outgoingLight,vec3(.24,.66,.10));
    float band=.5+.5*cos(gl_FragCoord.y*1.55+signalTime*2.);
    float sweep=pow(max(0.,cos(gl_FragCoord.y*.015-signalTime*2.)),24.);
    vec3 blue=vec3(.035,.58,1.)*(.12+1.5*lum)+vec3(.32,.67,.78)*pow(lum,2.);
    outgoingLight=mix(outgoingLight,blue,signalPower)*(.80+.2*band)
                  +vec3(.01,.3,.5)*sweep*.24;
    #include <opaque_fragment>
   `);
 };
});
const projector=new T.Group();projector.position.y=-.16;
function glow(color,opacity){
 return new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false});
}
const rings=[];
for(const [r,w] of [[.115,.009],[.152,.003],[.32,.004],[.44,.002]]){
 const ring=new T.Mesh(new T.RingGeometry(r-w,r,96),glow(0x65efff,.9));
 projector.add(ring);rings.push(ring);
}
const shaft=new T.Mesh(new T.CylinderGeometry(.55,.108,1,72,1,true),glow(0x2bcfff,.13));
shaft.rotation.x=PI/2;projector.add(shaft);
const rays=[];
for(let i=0;i<54;i++){
 const a=i*PI/27;
 rays.push(.106*cos(a),.106*sin(a),0,.55*cos(a),.55*sin(a),1);
}
const lines=new T.BufferGeometry();lines.setAttribute('position',new T.Float32BufferAttribute(rays,3));
const fan=new T.LineSegments(lines,new T.LineBasicMaterial({color:0x8deaff,transparent:true,opacity:.25,depthWrite:false}));
projector.add(fan);
const pool=new T.Mesh(new T.CircleGeometry(.14,64),glow(0xb6ffff,.78));projector.add(pool);
function project(t){
 const lift=ease(.22,1.7,t),size=.44*ease(.24,1.64,t);
 const intensity=1-ease(1.55,3.7,t);
 const shimmer=1+(.015+.085*intensity)*sin(25*t)*sin(13*t);
 clock.value=t;power.value=.39+.59*intensity+.018*sin(t*9);
 world.visible=size>.0001;
 world.scale.setScalar(size);
 world.position.set(0,0,.012+.445*lift+.009*sin(t*1.8)*lift);
 projector.scale.setScalar(.05+.95*ease(0,.45,t));
 const height=.006+.367*lift;
 shaft.scale.set(.72*size/.44,height,.36*size/.44);shaft.position.z=height/2;
 fan.scale.set(.72*size/.44,.36*size/.44,height);
 fan.material.opacity=(.34+.08*sin(4*t))*shimmer;
 shaft.material.opacity=(.21+.12*intensity)*shimmer;
 rings.forEach((m,i)=>m.material.opacity=(.65+.32*sin(4*t-i))*shimmer);
 pool.material.opacity=.82*shimmer;
}
const replay=$('#replay'),cover=$('#cover');
replay.onclick=()=>{if(active&&anchor.visible){elapsed=0;lastFrame=null}};
const goal=new T.Object3D(),sample=new T.Matrix4();
let elapsed=0,lastFrame=null;
function updatePose(matrix,center){
 if(!matrix){
  if(anchor.visible)msg.textContent='Paused • Aim at the logo to resume';
  anchor.visible=false;lastFrame=null;replay.hidden=true;renderer.clear();return;
 }
 sample.fromArray(matrix).multiply(center);
 if(!sample.elements.every(Number.isFinite))return;
 sample.decompose(goal.position,goal.quaternion,goal.scale);
 goal.quaternion.normalize();
 if(!anchor.visible){
  // Reacquire at the new location without flying in from the old one.
  anchor.position.copy(goal.position);anchor.quaternion.copy(goal.quaternion);
  anchor.scale.copy(goal.scale);anchor.visible=true;lastFrame=null;
  replay.hidden=false;msg.textContent='Keep the logo in view. Lower your phone for a side view.';
 }
}
function smoothPose(dt){
 const distance=anchor.position.distanceTo(goal.position)/Math.max(1,goal.scale.x);
 const angle=anchor.quaternion.angleTo(goal.quaternion);
 // Damp small tremors more than intentional camera movement.
 const motion=Math.min(1,Math.max(distance/.09,angle/.25));
 const weight=1-Math.exp(-dt/(.095-.069*motion));
 anchor.position.lerp(goal.position,weight);
 anchor.quaternion.slerp(goal.quaternion,weight);
 anchor.scale.lerp(goal.scale,weight);
 anchor.updateMatrix();
}
let active=false,controller,anchor=new T.Group(),W,H,proj;
scene.add(anchor);anchor.add(world,projector);anchor.visible=false;anchor.matrixAutoUpdate=false;
function resize(){W=stage.clientWidth;H=stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,active?1.5:2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(active&&proj){let a=video.videoWidth/video.videoHeight,b=W/H;cam.projectionMatrix.fromArray(proj);cam.projectionMatrix.elements[0]*=Math.max(1,a/b);cam.projectionMatrix.elements[5]*=Math.max(1,b/a);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}}
resize();window.addEventListener('resize',resize);
function stop(){active=false;controller?.stopProcessVideo();video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;anchor.matrix.identity();anchor.matrixWorldNeedsUpdate=true;anchor.visible=false;renderer.clear();cover.hidden=false;replay.hidden=true;btn.textContent='Start AR';msg.textContent='Lay the card flat, logo up. View it from an angle.';resize()}
btn.onclick=async()=>{if(active){stop();return}
btn.disabled=true;msg.textContent='Opening camera…';
try{video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}},audio:false});await video.play();cover.hidden=true;
let {Controller}=await import('./mind.js');video.width=video.videoWidth;video.height=video.videoHeight;
let center=new T.Matrix4().makeTranslation(262,266,0).scale(new T.Vector3(524,524,524));
const session=new Controller({inputWidth:video.width,inputHeight:video.height,maxTrack:1,warmupTolerance:2,missTolerance:3,onUpdate:d=>{
if(controller!==session||!active||d.type!=='updateMatrix')return;
updatePose(d.worldMatrix,center);
}});
controller=session;await controller.addImageTargets('./logo.mind');await controller.dummyRun(video);proj=controller.getProjectionMatrix();elapsed=0;lastFrame=null;active=true;anchor.visible=false;resize();controller.processVideo(video);btn.textContent='Exit AR';msg.textContent='Flip the card and aim at the logo.'
}catch(e){console.error(e);stop();msg.textContent='Camera or tracking unavailable. Use Safari or Chrome on HTTPS and allow camera access.'}finally{btn.disabled=false}};
window.addEventListener('pagehide',stop);
function draw(t){
 if(!active||!anchor.visible)return;
 const dt=lastFrame===null?0:Math.min(.1,Math.max(0,t-lastFrame)/1000);
 lastFrame=t;elapsed+=dt;
 smoothPose(dt);
 project(elapsed);
 const time=Math.max(0,elapsed-.48);
mountains.scale.y=.07+.93*ease(.15,2.1,time);
if(time<3.6||!forest.userData.grown)grow(time);
forest.userData.grown=time>=3.6;
hike(time);body.visible=bones.visible=time>1.86;
let sunrise=ease(4,13,time);
sun.intensity=1.25+1.36*sunrise;light.color.set(0xcfe6ff).lerp(tint.set(0xfff0d3),sunrise);
dawn.position.set(-.56,.23+1.01*sunrise,-.87);dawn.material.opacity=ease(2,6,time);
motto.position.set(0,1.69+.14*ease(13,15,time),-.14);motto.material.opacity=ease(13,15,time);
clouds.forEach((c,i)=>{c.position.set((i%2?1:-1)*(.76+.39*sin(.21*time+i)),.62+i*.16,-.22+.19*cos(i));c.material.opacity=.65*ease(1,3,time)});
let angle=.69*time;
eagle.visible=time>2;eagle.position.set(1.06*cos(angle),1.34+.11*sin(angle*2),.53*sin(angle));
eagle.rotation.set(.13,-angle+PI,.21*sin(angle),'YXZ');
wings.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.1+.37*sin(time*7)*Math.max(0,cos(time*1.3))));
renderer.render(scene,cam)}
function loop(t){draw(t);requestAnimationFrame(loop)}requestAnimationFrame(loop)
