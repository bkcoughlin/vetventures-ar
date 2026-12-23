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
const orb=new T.IcosahedronGeometry(1,1),rock=new T.IcosahedronGeometry(1,0),fir=new T.ConeGeometry(1,1,6),rod=new T.CylinderGeometry(.83,1,1,7);
function batch(g,n){
 const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({flatShading:true}),n);m.frustumCulled=false;m.count=0;world.add(m);return m
}
const stone=batch(rock,500),forest=batch(fir,1250),body=batch(new T.SphereGeometry(1,8,6),160),bones=batch(rod,120);
const temp=new T.Object3D(),tint=new T.Color();
function put(m,c,x,y,z,w,h,d,rot=0){
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(0,0,rot);stamp(m,c)
}
function stamp(m,c){temp.updateMatrix();m.setMatrixAt(m.count,temp.matrix);if(!m.userData.colored)m.setColorAt(m.count,tint.set(c));m.count++}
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
// Coordinates are in ridge space. Each walk cycle advances two planted steps.
const box=batch(new T.BoxGeometry(),80);
const v=(x,y,z)=>new V(x,y,z);
function shape(mesh,c,p,a,b,d,q){
 temp.position.copy(p);temp.scale.set(a,b,d);temp.quaternion.copy(q);stamp(mesh,c)
}
function hinge(a,b,bend,len){
 const axis=b.clone().sub(a),half=axis.length()*.5;
 axis.normalize();
 bend.addScaledVector(axis,-bend.dot(axis)).normalize();
 return a.clone().lerp(b,.5).addScaledVector(bend,Math.sqrt(Math.max(0,len*len-half*half)))
}
const crew=[
 [0xef6621,0x293832,0xb3673d,0x363f31],
 [0xffc12e,0x303947,0x8c492d,0x465664],
 [0x249abc,0x252e39,0xe5aa7c,0x984425],
 [0xb94030,0x414538,0x694431,0x253842],
 [0xd38a31,0x25343d,0xd09464,0x434832]
];
// Distinct stride lengths, starting phases and arm ranges. Keep each
// hiker in balance with their own footsteps even when the group slows.
const gait=[
 [.119, .35, .89], [.103, 3.72, 1.04], [.128, 1.16, .76],
 [.097, 4.93, .96], [.112, 2.58, .81]
];
const standingAt=8.04;
function hike(t,ink=null){
 body.count=bones.count=box.count=0;
 const fall=ease(4.36,4.69,t),rise=ease(6.27,standingAt,t);
 const down=fall*(1-rise),turn=ease(4.49,5.14,t)*(1-ease(8.9,9.86,t));
 const brace=ease(5.02,5.85,t)*(1-ease(6.45,7.95,t));
 const grip=ease(5.39,6.04,t)*(1-ease(8.34,8.83,t));
 // Boot snags mid-stride. Shoulders pitch forward before the knee hits.
 const snag=ease(4.12,4.29,t),trip=ease(4.25,4.68,t)*(1-ease(4.92,5.87,t));
 const impact=ease(4.57,4.69,t)*(1-ease(4.69,4.91,t));
 const flail=ease(4.22,4.43,t)*(1-ease(4.43,4.67,t));
 const palm=ease(4.43,4.68,t)*(1-ease(4.99,5.56,t));

 const actors=crew.map(([coat,pants,skin,pack],i)=>{
  const lead=i===0,kneel=i===1,wait=.37-i*.332;
  const begin=-.45+i*.073;
  const walkIn=ease(begin,4.66+i*.07,t);
  const start=-.309-i*.232,depart=11.12+i*.16;
  const x=start+(wait-start)*(kneel?(.84*ease(begin,4.89,t)+.16*ease(4.26,4.69,t)+.035*trip):walkIn)+(1.026-.283*i-wait)*ease(depart,16+i*.35,t)
    +(kneel?.044*rise:0)+(lead?.028*ease(6.3,7.84,t):0);
  const z=pathZ(x),y=grade(x)+.013;
  const walk=ease(begin,begin+.51,t)*(1-(kneel?ease(4.26,4.55,t):ease(4+i*.07,4.66+i*.07,t)))+ease(depart,depart+.52,t)*(1-ease(15.34+i*.35,16+i*.35,t));
  const [stride,offsetPhase,range]=gait[i];
  const phase=(x-start)*PI/stride+offsetPhase;
  const swingPhase=phase+.22*sin(1.8*t+offsetPhase)+.09*sin(3.4*t+i);
  const amplitude=range*(.91+.09*sin(t*2.2+i));
  const yaw=lead?turn*PI:0;
  const forward=v(cos(yaw),0,sin(yaw)),side=v(-sin(yaw),0,cos(yaw));
  const lean=.116+.019*sin(2.9*t+i)*(1-walk)+(lead?.54*brace+.09*grip:kneel?.87*trip+.19*impact+.12*down:0);
  const height=.196+.006*Math.abs(sin(phase))*walk-(kneel?.092*down+.018*impact:lead?.049*brace:0);
  const hip=v(x,y+height,z);
  const spine=forward.clone().multiplyScalar(sin(lean)).addScaledVector(up,cos(lean));
  const front=forward.clone().multiplyScalar(cos(lean)).addScaledVector(up,-sin(lean));
  const at=(f,h,s)=>hip.clone().addScaledVector(front,f).addScaledVector(spine,h).addScaledVector(side,s);
  const q=new T.Quaternion().setFromEuler(new T.Euler(0,-yaw,-lean,'YXZ'));
  const qFlat=new T.Quaternion().setFromAxisAngle(up,-yaw);
  const round=(c,p,a,b,d,rot=q)=>shape(body,c,p,a,b,d,rot);
  const rect=(c,p,a,b,d,rot=q)=>shape(box,c,p,a,b,d,rot);
  if(ink)ink.torso(at,i);
  // Pelvis, windbreaker, pack, bedroll and shoulder webbing.
  round(pants,hip,.039,.032,.046);
  round(coat,at(0,.068,0),.042,.078,.058);
  round(coat,at(0,.113,0),.044,.036,.066);
  rect(0x272d2c,at(0,.022,0),.08,.015,.098);
  rect(0xc8ae7e,at(.041,.022,0),.007,.012,.022);
  rect(pack,at(-.055,.081,0),.054,.111,.094);
  round(pack,at(-.059,.127,0),.036,.027,.052);
  rect(0x253334,at(-.084,.066,0),.016,.05,.078);
  segment(at(-.068,.143,-.052),at(-.068,.143,.052),.016,0x859276);
  const neck=at(.004,.147,0),head=at(.012,.177,0);
  segment(neck,head,.021,skin);
  round(skin,head,.032,.041,.031);
  round(skin,at(.042,.176,0),.008,.009,.009);
  round(0x2b211b,at(-.007,.187,0),.026,.036,.032);
  round(i===2?0xb64b1e:0x233131,at(.009,.202,0),.038,.023,.035);
  round(0x202723,at(.042,.196,0),.028,.005,.032);
  rect(0x16212a,at(.041,.183,0),.008,.011,.044);
  if(lead||i===3)round(0x392720,at(.027,.154,0),.019,.014,.025);
  round(0x363526,v(x,y+.002,z),.102,.004,.039,qFlat);
  for(const s of [-1,1]){
   segment(at(-.014,.144,s*.042),at(.038,.118,s*.037),.009,pack);
   segment(at(.038,.118,s*.037),at(.029,.044,s*.032),.007,pack);
   const hipJoint=hip.clone().addScaledVector(side,s*.025);
   const cycle=(phase+(s>0?PI:0))/(2*PI),u=cycle-Math.floor(cycle);
   const lift=u<.5?0:sin((u-.5)*2*PI);
   const offset=u<.5?stride*(.5-2*u):stride*(ease(.5,1,u)-.5);
   let foot=v(x,y+.028,z).addScaledVector(forward,offset*walk+(1-walk)*s*.039).addScaledVector(side,s*.033);
   foot.y=grade(foot.x)+.04+lift*.048*walk;
   if(lead)foot.x-=.028*ease(6.3,7.84,t)*(1-ease(8.9,10.05,t));
   if(kneel){
    const planted=s>0?.098:-.113;
    foot.lerp(v(x+planted,grade(x+planted)+.04,z+s*.035),down);
    if(s>0){foot.x-=.044*rise*(1-down)*(1-ease(8.05,9.02,t));foot.lerp(v(.014,grade(.014)+.04,pathZ(-.035)+.035),snag*(1-ease(4.38,4.72,t)));}
    else {foot.x-=.061*flail;foot.y+=.086*flail;}
   }
   const knee=hinge(hipJoint,foot,forward.clone(),.095);
   if(kneel&&s<0)knee.lerp(v(x+.003,y+.022,z-.03),down);
   if(ink)ink.leg(hipJoint,knee,foot,forward);
   segment(hipJoint,knee,.026,pants);segment(knee,foot,.021,pants);
   round(pants,knee,.023,.022,.022,qFlat);
   round(0x28221d,foot.clone().addScaledVector(forward,.012),.041,.022,.023,qFlat);
   rect(0x171b19,foot.clone().addScaledVector(forward,.012).addScaledVector(up,-.017),.073,.009,.043,qFlat);
  }
  return {lead,kneel,skin,coat,forward,at,round,swingPhase,amplitude,walk};
 });
 // Local +side is forward cross up, the anatomical right even after turning.
 // Both hands pass the opposite wrist and close on the forearm.
 const A=actors[0].at(.005,.116,.055),B=actors[1].at(.005,.116,.055);
 const mid=A.clone().lerp(B,.5),line=B.clone().sub(A).normalize();
 for(const {lead,kneel,skin,coat,forward,at,round,swingPhase,amplitude,walk} of actors){
  for(const s of [-1,1]){
   const shoulder=at(.005,.116,s*.055),swing=-s*cos(swingPhase+s*.12)*amplitude*walk;
   const arm=(lead||kneel)&&s===1;
   let hand=at(.055-.084*swing,-.043+.038*Math.abs(swing),s*.073);
   if(kneel){
    hand.lerp(shoulder.clone().add(v(s>0?.139:-.122,.026,s*.103)),flail);
    if(s>0)hand.lerp(v(.233,grade(.233)+.019,pathZ(.038)+.086),palm);
    else hand.lerp(shoulder.clone().add(v(-.137,-.018,-.11)),trip);
   }
   if(lead&&arm)hand.addScaledVector(forward,.11*brace*(1-grip));
   if(arm)hand.lerp(mid.clone().addScaledVector(line,lead?.037:-.037).addScaledVector(up,lead?.011:-.011),grip);
   else if(lead)hand.addScaledVector(forward,-.132*brace);
   const elbow=hinge(shoulder,hand,forward.clone().negate().addScaledVector(up,-.85),.093);
   if(arm){
    // Offset parallel forearms so each palm wraps the opposite sleeve.
    const flank=v(-line.y,line.x,0).normalize().multiplyScalar(lead?1:-1);
    const joint=mid.clone().addScaledVector(line,lead?-.064:.064).addScaledVector(flank,.016);
    elbow.lerp(joint,grip);
    hand.lerp(mid.clone().addScaledVector(line,lead?.037:-.037).addScaledVector(flank,-.009),grip);
   }
   if(ink)ink.arm(shoulder,elbow,hand,!lead&&!kneel&&s<0);
   segment(shoulder,elbow,.022,coat);
   round(coat,elbow,.019,.02,.019);
   const cuff=elbow.clone().lerp(hand,.65);
   segment(elbow,cuff,.018,coat);
   segment(cuff,hand,.014,skin);
   round(skin,hand,.018,.019,.017);
   if(!lead&&!kneel&&s<0)segment(hand,v(hand.x-.05,grade(hand.x-.05)+.011,hand.z),.003,0x252729)
  }
 }
 for(const m of [body,bones,box]){
  m.instanceMatrix.needsUpdate=true;
  if(!m.userData.colored){m.instanceColor.needsUpdate=true;m.userData.colored=true}
 }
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
// A camera-facing inscription just out from the lip of the trail.
const motto=sprite(1024,150,g=>{
 g.font='bold 79px Georgia,serif';g.textAlign='center';
 g.shadowColor='#061e21';g.shadowBlur=13;g.shadowOffsetY=4;
 g.fillStyle='#fff4ce';g.strokeStyle='#0b262bc9';g.lineWidth=6;
 const words='No veteran climbs alone.';
 g.strokeText(words,512,99,952);g.fillText(words,512,99,952);
});
motto.visible=false;motto.renderOrder=20;motto.material.depthTest=false;
const labelPoint=new V();
function showMotto(t){
 const fade=ease(standingAt+.1,standingAt+.86,t);
 motto.visible=fade>0;
 if(!motto.visible)return;
 motto.material.opacity=fade;
 motto.position.set(.02,.062+.056*fade+.009*sin(t*1.9),.74);
 // Preserve perspective until the lettering approaches the viewport width.
 motto.getWorldPosition(labelPoint);
 const span=world.matrixWorld.elements;
 const unit=Math.hypot(span[0],span[1],span[2]);
 const width=Math.min(2.13,1.84*Math.abs(labelPoint.z)/(unit*cam.projectionMatrix.elements[0]));
 motto.scale.set(width,width*150/1024,1);
}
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
for(const m of [body,bones,box]){
 m.material.customProgramCacheKey=()=> 'hiker-v6';
 m.material.emissive.setHex(0xffffff);
 m.material.emissiveIntensity=.48;

}
const treated=new Set();
world.traverse(o=>{
 if(!o.isMesh||treated.has(o.material))return;
 treated.add(o.material);
 o.material.onBeforeCompile=shader=>{
  if(o===body||o===bones||o===box){
   shader.fragmentShader=shader.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * diffuse * vColor.rgb;');
  }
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
replay.onclick=()=>{if(active&&anchor.visible){elapsed=0;lastFrame=null;motto.visible=false}};
const goal=new T.Object3D(),sample=new T.Matrix4();
let elapsed=0,lastFrame=null;
function updatePose(matrix,center){
 if(!matrix){
  motto.visible=false;meter.hidden=true;since=samples=frames=0;
  if(anchor.visible)msg.textContent='Paused • Aim at the logo to resume';
  anchor.visible=false;lastFrame=null;zoom.hidden=replay.hidden=true;renderer.clear();return;
 }
 sample.fromArray(matrix).multiply(center);
 if(!sample.elements.every(Number.isFinite))return;
 sample.decompose(goal.position,goal.quaternion,goal.scale);
 goal.quaternion.normalize();
 if(!anchor.visible){
  // Reacquire at the new location without flying in from the old one.
  anchor.position.copy(goal.position);anchor.quaternion.copy(goal.quaternion);
  anchor.scale.copy(goal.scale);anchor.visible=true;lastFrame=null;
  zoom.hidden=logoMode;replay.hidden=false;
  msg.textContent=logoMode?'Keep the whole logo in view.':flatMode?'Lower your phone for a front view. Tap × to change size.':'Keep the logo in view. Tap × to change size.';
 }
}
function smoothPose(dt){
 const distance=anchor.position.distanceTo(goal.position)/Math.max(1,goal.scale.x);
 const angle=anchor.quaternion.angleTo(goal.quaternion);
 // Filter tilt independently so a translation cannot amplify angular noise
 // at the top of the enlarged projection. Never extrapolate past a sample.
 const motion=ease(.013,.052,distance);
 const rotation=ease(.032,.115,angle);
 const weight=1-Math.exp(-dt/(logoMode ? .052-.041*motion:.112-.098*motion));
 const turnWeight=1-Math.exp(-dt/(logoMode ? .065-.051*rotation:.14-.119*rotation));
 anchor.position.lerp(goal.position,weight);
 anchor.quaternion.slerp(goal.quaternion,turnWeight);
 anchor.scale.lerp(goal.scale,weight);
 anchor.updateMatrix();
}
// Optional local diagnostics. No camera frames or metrics leave the browser.
const diagnostics=new URLSearchParams(location.search).has('stats');
const meter=document.createElement('output');
if(diagnostics){
 meter.style.cssText='position:absolute;top:10px;left:10px;background:#061621db;color:#adf6ff;padding:7px 10px;border-radius:8px;font:12px monospace;pointer-events:none';
 stage.append(meter);meter.hidden=true;
}
let samples=0,frames=0,since=0;
function measure(t){
 if(!since)since=t;
 frames++;
 const period=(t-since)/1000;
 if(period<1)return;
 const fps=video.srcObject?.getVideoTracks()[0]?.getSettings().frameRate;
 meter.textContent='Render '+Math.round(frames/period)+' fps · Pose '+Math.round(samples/period)+'/s'+(fps?' · Camera '+Math.round(fps)+' fps':'');
 meter.hidden=false;samples=frames=0;since=t;
}
let active=false,controller,anchor=new T.Group(),W,H,proj;
const projection=new T.Group(),zoom=$('#zoom'),sizes=[2.5,3,1,2];
let sizeIndex=0;
projection.add(world,projector);projection.scale.setScalar(sizes[0]);
let flatMode=false,logoMode=false,illustration,badge;
const query=new URLSearchParams(location.search);
function choose(mode){
 flatMode=mode==='silhouette';logoMode=mode==='logo';
 $('#badgeMode').setAttribute('aria-pressed',String(logoMode));
 $('#classic').setAttribute('aria-pressed',String(!flatMode&&!logoMode));
 $('#flat').setAttribute('aria-pressed',String(flatMode));
 projection.visible=!logoMode;
 world.visible=projector.visible=!flatMode&&!logoMode;
 if(illustration)illustration.panel.visible=flatMode;
 if(badge)badge.panel.visible=logoMode;
 msg.textContent=logoMode?'Point your camera straight at the VetVentures logo.':flatMode?'Lay the card flat, logo up. Lower your phone to face the upright scene.':'Lay the card flat, logo up. View it from an angle.';
}
$('#classic').onclick=()=>choose('3d');
$('#flat').onclick=()=>choose('silhouette');
$('#badgeMode').onclick=()=>choose('logo');
choose(query.get('scene')||(query.get('v')==='11'?'3d':'logo'));
zoom.onclick=()=>{
 sizeIndex=(sizeIndex+1)%sizes.length;
 projection.scale.setScalar(sizes[sizeIndex]);
 zoom.textContent=sizes[sizeIndex]+'×';
};
scene.add(anchor);anchor.add(projection);anchor.visible=false;anchor.matrixAutoUpdate=false;
function resize(){W=stage.clientWidth;H=stage.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,active?1.25:2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();if(active&&proj){let a=video.videoWidth/video.videoHeight,b=W/H;cam.projectionMatrix.fromArray(proj);cam.projectionMatrix.elements[0]*=Math.max(1,a/b);cam.projectionMatrix.elements[5]*=Math.max(1,b/a);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()}}
resize();window.addEventListener('resize',resize);
function stop(){motto.visible=false;meter.hidden=true;since=samples=frames=0;active=false;controller?.stopProcessVideo();video.srcObject?.getTracks().forEach(t=>t.stop());video.srcObject=null;anchor.matrix.identity();anchor.matrixWorldNeedsUpdate=true;anchor.visible=false;renderer.clear();cover.hidden=false;zoom.hidden=replay.hidden=true;btn.textContent='Start AR';choose(logoMode?'logo':flatMode?'silhouette':'3d');resize()}
btn.onclick=async()=>{if(active){stop();return}
btn.disabled=true;msg.textContent='Opening camera…';
try{video.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:800},height:{ideal:600},frameRate:{ideal:60}},audio:false});await video.play();cover.hidden=true;
if(logoMode&&!badge){
 badge=await makeBadge(T,ease);
 // Bind to the full tracked rectangle, bypass all projection and zoom transforms.
 anchor.add(badge.panel);
}
if(flatMode&&!illustration){
 illustration=await makeRidge(T,grade,ease);
 projection.add(illustration.panel);
}
let {Controller}=await import('./mind.js');video.width=video.videoWidth;video.height=video.videoHeight;
let center=new T.Matrix4().makeTranslation(262,266,0).scale(new T.Vector3(524,524,524));
const session=new Controller({inputWidth:video.width,inputHeight:video.height,maxTrack:1,warmupTolerance:2,missTolerance:3,onUpdate:d=>{
if(controller!==session||!active||d.type!=='updateMatrix')return;
if(diagnostics&&d.worldMatrix)samples++;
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
 if(logoMode||flatMode){
  if(logoMode)badge.paint(elapsed);
  else illustration.paint(elapsed,hike,standingAt,anchor);
  renderer.render(scene,cam);if(diagnostics)measure(t);
  return;
 }
 project(elapsed);
 const time=Math.max(0,elapsed-.48);
mountains.scale.y=.07+.93*ease(.15,2.1,time);
if(time<3.6||!forest.userData.grown)grow(time);
forest.userData.grown=time>=3.6;
// The boot catches at 2.80 + 4.12 seconds of tracked playback.
const trailTime=elapsed-2.8;
hike(trailTime);box.visible=body.visible=bones.visible=time>1.86;
let sunrise=ease(4,13,time);
sun.intensity=1.25+1.36*sunrise;light.color.set(0xcfe6ff).lerp(tint.set(0xfff0d3),sunrise);
dawn.position.set(-.56,.23+1.01*sunrise,-.87);dawn.material.opacity=ease(2,6,time);
showMotto(trailTime);
clouds.forEach((c,i)=>{c.position.set((i%2?1:-1)*(.76+.39*sin(.21*time+i)),.62+i*.16,-.22+.19*cos(i));c.material.opacity=.65*ease(1,3,time)});
let angle=.69*time;
eagle.visible=time>2;eagle.position.set(1.06*cos(angle),1.34+.11*sin(angle*2),.53*sin(angle));
eagle.rotation.set(.13,-angle+PI,.21*sin(angle),'YXZ');
wings.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.1+.37*sin(time*7)*Math.max(0,cos(time*1.3))));
renderer.render(scene,cam);if(diagnostics)measure(t)}
function loop(t){draw(t);requestAnimationFrame(loop)}requestAnimationFrame(loop)

// Optional, user-initiated screening link for a meeting without a printed card.
if((flatMode||logoMode)&&query.has('preview')){
 if(logoMode)document.body.classList.add('logo');
 document.body.classList.add('screening');
 $('#modes').style.display='none';
 const printButton=zoom.nextElementSibling;
 printButton.hidden=true;
 btn.textContent='Play preview';
 msg.textContent=logoMode?'Animated logo • No camera needed':'Silhouette preview • No camera needed';
 const launch=document.createElement('a');
 launch.href=logoMode?'?scene=logo&v=13':'?scene=silhouette&v=13';launch.textContent='Open AR';
 btn.after(launch);
 btn.onclick=async()=>{
  btn.disabled=true;
  try{
   if(!illustration){
    illustration=logoMode?await makeBadge(T,ease,true):await makeRidge(T,grade,ease);
    illustration.canvas.style.cssText='width:100%;height:100%;object-fit:contain;position:absolute;inset:0';
    stage.append(illustration.canvas);
   }
   cover.hidden=true;
   btn.textContent='Replay';
   let start;
   cancelAnimationFrame(btn.frame);
   function screenFrame(now){
    start??=now;
    illustration.paint((now-start)/1000,hike,standingAt,anchor);
    if(!logoMode||now-start<19600)btn.frame=requestAnimationFrame(screenFrame);
   }
   btn.frame=requestAnimationFrame(screenFrame);
  }catch(e){msg.textContent='Could not load the illustration. Tap to retry.'}
  finally{btn.disabled=false}
 };
}
