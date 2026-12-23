const $=s=>document.querySelector(s),stage=$('#stage'),msg=$('#msg'),video=$('video'),btn=$('#start'),url=location.href.split(/[?#]/)[0];
for(let i=0;i<16;i++){let x=i<8?i*11:336-(i-8)*11,h=34+28*(1+Math.cos(i*7.8));$('#trees').innerHTML+='<path transform="translate('+x+' 161) scale('+h/90+')" d="M0 -90L-12 -56H-6L-18 -32H-11L-24 0H24L11 -32H18L6 -56H12Z"/>'}
if(location.protocol==='https:'){
const qr=qrcode(0,'M');qr.addData(url);qr.make();
let n=qr.getModuleCount(),code=$('#code');code.width=code.height=n*16;
let pen=code.getContext('2d');for(let i=0;i<n;i++)for(let j=0;j<n;j++){pen.fillStyle=qr.isDark(i,j)?'#10271b':'white';pen.fillRect(j*16,i*16,16,16)}
}else{$('.back').innerHTML='<div><small>VETVENTURES &nbsp; / &nbsp; PROOF</small><br><strong>Take the trail.</strong><br><br>Open the prototype, tap Start AR and aim at the logo on the other side.</div>'}
const T=THREE,renderer=new T.WebGLRenderer({canvas:$('#art'),alpha:true,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.01,100),world=new T.Group();
scene.add(world,new T.HemisphereLight(0xfff8db,0xadc4cd,1.9));let sun=new T.DirectionalLight(0xffdea3,2.3);sun.position.set(-4,6,3);scene.add(sun);
let mats={},geos={};function add(parent,geo,col,x,y,z){let m=new T.Mesh(geo,mats[col]??=new T.MeshStandardMaterial({color:col,flatShading:true}));m.position.set(x,y,z);parent.add(m);return m}
function cone(p,x,y,z,r,h,c,k=8,r2=0){return add(p,geos[[r,h,k,r2]]??=new T.CylinderGeometry(r2,r,h,k),c,x,y+h/2,z)}
function ball(p,x,y,z,r,c){return add(p,geos['b'+r]??=new T.IcosahedronGeometry(r,1),c,x,y,z)}
cone(world,0,-.16,0,1.03,.16,0x664a35,36,1.11);cone(world,0,0,0,1.11,.04,0x58754b,36,1.08);
for(let [x,z,r,h,c] of [[-.48,-.36,.53,.86,0x597581],[.48,-.33,.5,.76,0x476471],[.03,-.41,.65,1.29,0x385462]]){
cone(world,x,.04,z,r,h,c,7);cone(world,x,.04+h*.69,z,r*.321,h*.32,0xfff6da,7)}
let disk=ball(world,.4,1.11,-.84,.35,0xffac24);disk.material.emissive.setHex(0xd27512);
for(let i=0;i<37;i++){let a=i*2.4,r=.77+.23*Math.sin(13*i),x=r*Math.cos(a),z=r*Math.sin(a);if(z>.13&&Math.abs(x)<.82)continue;let h=.17+.19*(1+Math.sin(i*8))*.5;cone(world,x,.04,z,.025,.09,0x533520);for(let j=0;j<3;j++)cone(world,x,.09+j*h*.23,z,h*(.31-.055*j),h*.59,j===2?0x286048:0x123c30,7)}
function trail(x){return .5+.115*Math.sin(x*5)}
for(let i=-42;i<=42;i++){let x=i/50;let b=ball(world,x,.04,trail(x),.099,0xe3b56e);b.scale.y=.09}
let people=[];for(let i=0;i<5;i++){
let p=new T.Group();world.add(p);people.push(p);
let c=[0xf3a321,0x376890,0xa43c24,0xeec355,0xe66721][i];
cone(p,0,.115,0,.043,.109,c,8,.052);ball(p,0,.257,0,.036,0xb87549);cone(p,0,.27,0,.041,.025,0x132c29,10,.03);cone(p,.028,.268,0,.032,.005,0x132c29);
let bag=ball(p,-.05,.18,0,.049,0x263838);bag.scale.y=1.28;
p.limbs=[];for(let s of [-1,1])for(let arm of [false,true]){let joint=new T.Group();p.add(joint);joint.position.set(0,arm?.205:.126,s*(arm?.052:.024));cone(joint,0,-.114,0,.014,.114,arm?c:0x182732);if(!arm)ball(joint,.009,-.11,0,.018,0x2a211b).scale.x=1.48;p.limbs.push([joint,s,arm])}}
// Batch identical stationary geometry so the camera tracker has more GPU time.
const batches=new Map();
for(const m of world.children.filter(m=>m.isMesh)){
 const key=m.geometry.id+'-'+m.material.id;
 if(!batches.has(key))batches.set(key,[]);
 batches.get(key).push(m);
}
for(const group of batches.values()){
 if(group.length<2)continue;
 const mesh=new T.InstancedMesh(group[0].geometry,group[0].material,group.length);
 group.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);world.remove(m)});
 world.add(mesh);
}
const goal=new T.Object3D(),sample=new T.Matrix4();
let elapsed=0,lastFrame=null;
function updatePose(matrix,center){
 if(!matrix){
  if(anchor.visible)msg.textContent='Paused • Aim at the logo to resume';
  anchor.visible=false;lastFrame=null;return;
 }
 sample.fromArray(matrix).multiply(center);
 if(!sample.elements.every(Number.isFinite))return;
 sample.decompose(goal.position,goal.quaternion,goal.scale);
 goal.quaternion.normalize();
 if(!anchor.visible){
  // Reacquire at the new location without flying in from the old one.
  anchor.position.copy(goal.position);anchor.quaternion.copy(goal.quaternion);
  anchor.scale.copy(goal.scale);anchor.visible=true;lastFrame=null;
  msg.textContent='On the ridge • Keep the logo in view';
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
scene.add(anchor);anchor.add(world);anchor.matrixAutoUpdate=false;
function resize(){W=stage.clientWidth;H=stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,active?1.5:2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(active&&proj){let a=video.videoWidth/video.videoHeight,b=W/H;cam.projectionMatrix.fromArray(proj);cam.projectionMatrix.elements[0]*=Math.max(1,a/b);cam.projectionMatrix.elements[5]*=Math.max(1,b/a);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}}
resize();window.addEventListener('resize',resize);
function stop(){active=false;controller?.stopProcessVideo();video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;anchor.matrix.identity();anchor.matrixWorldNeedsUpdate=true;anchor.visible=true;btn.textContent='Start AR';msg.textContent='Flip the card and point your camera at the five hikers.';resize()}
btn.onclick=async()=>{if(active){stop();return}
btn.disabled=true;msg.textContent='Opening camera…';
try{video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}},audio:false});await video.play();
let {Controller}=await import('./mind.js');video.width=video.videoWidth;video.height=video.videoHeight;
let center=new T.Matrix4().makeTranslation(262,266,0).scale(new T.Vector3(524,524,524));
controller=new Controller({inputWidth:video.width,inputHeight:video.height,maxTrack:1,warmupTolerance:2,missTolerance:3,onUpdate:d=>{
if(!active||d.type!=='updateMatrix')return;
updatePose(d.worldMatrix,center);
}});
await controller.addImageTargets('./logo.mind');await controller.dummyRun(video);proj=controller.getProjectionMatrix();elapsed=0;lastFrame=null;active=true;anchor.visible=false;resize();controller.processVideo(video);btn.textContent='Exit AR';msg.textContent='Flip the card and aim at the logo.'
}catch(e){console.error(e);stop();msg.textContent='Camera or tracking unavailable. Use Safari or Chrome on HTTPS and allow camera access.'}finally{btn.disabled=false}};
window.addEventListener('pagehide',stop);
function draw(t){
 let time=t/1000;
 if(active && anchor.visible){
  const dt=lastFrame===null?0:Math.min(.1,Math.max(0,t-lastFrame)/1000);
  lastFrame=t;elapsed+=dt;time=elapsed;
  smoothPose(dt);
 }else if(active){renderer.clear();return}

if(active){world.position.set(0,-.12,.04);world.scale.setScalar(.45*Math.min(1,.08+time*.86));world.rotation.set(.39,0,0)}
else{world.position.set(0,-.62,-5);world.scale.setScalar(Math.min(1.50,1.78*W/H));world.rotation.set(.39,.21*Math.sin(time*.6),0)}
people.forEach((p,i)=>{let x=-.82+((.328*i+.1*time+.16)%1.64),phase=5*time+i*1.8;p.scale.setScalar(Math.min(1,(.82-Math.abs(x))*9));p.position.set(x,.054+.009*Math.abs(Math.sin(phase)),trail(x));p.rotation.y=-Math.atan(.575*Math.cos(5*x));p.limbs.forEach(([j,s,a])=>j.rotation.z=s*(a?-.46:.48)*Math.sin(phase))});
renderer.render(scene,cam)}
function loop(t){draw(t);requestAnimationFrame(loop)}requestAnimationFrame(loop)
