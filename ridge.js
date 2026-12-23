// One upright sheet. The same joint solver drives both versions of the story.
async function makeRidge(T,grade,ease){
 const sky=new Image();
 sky.src='alpenglow.webp';
 await sky.decode();
 const W=1536,H=1024,S=504,ink='#081b21';
 const sheet=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
 const canvas=sheet(),base=sheet(),g=canvas.getContext('2d'),b=base.getContext('2d');
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=false;map.minFilter=T.LinearFilter;
 const panel=new T.Mesh(new T.PlaneGeometry(1.08,.72).translate(0,.36,0),
  new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false}));
 panel.rotation.x=Math.PI/2;
 panel.position.set(0,.21,.002);
 const X=x=>W/2+x*S,Y=y=>861-y*S,ground=x=>Y(grade((x-W/2)/S)+.032);
 let seed=211;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 b.drawImage(sky,0,0,W,H);
 b.fillStyle=ink;
 b.beginPath();b.moveTo(0,H);
 for(let x=0;x<=W;x+=4)b.lineTo(x,ground(x)+rnd()*5-3);
 b.lineTo(W,H);b.fill();
 for(let i=0;i<860;i++){
  const x=rnd()*W,y=ground(x)+5,h=(.1+rnd())*(Math.abs(x-W/2)>570?57:10);
  b.beginPath();b.moveTo(x-3,y);b.lineTo(x+(rnd()-.3)*h,y-h);
  b.lineTo(x+2,y);b.fill();
 }
 for(let i=0;i<380;i++){
  const x=rnd()*W,y=ground(x)+rnd()*60,w=4+rnd()*58;
  b.fillStyle=rnd()<.55?'#21404a66':'#030f1977';
  b.beginPath();b.moveTo(x,y);b.lineTo(x+w*.65,y-w*.13);b.lineTo(x+w,y-w*.08);
  b.lineTo(x+w*.34,y+w*.13);b.fill();
 }
 function path(points){
  g.beginPath();
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();g.fill();
 }
 function line(a,b,width){
  g.lineWidth=width;g.beginPath();g.moveTo(X(a.x),Y(a.y));g.lineTo(X(b.x),Y(b.y));g.stroke();
 }
 function limb(a,b,r,q){
  const x=X(a.x),y=Y(a.y),u=X(b.x),v=Y(b.y),l=Math.hypot(x-u,y-v)||1;
  const dx=(y-v)/l,dy=(u-x)/l;
  path([[x+r*dx,y+r*dy],[u+q*dx,v+q*dy],[u-q*dx,v-q*dy],[x-r*dx,y-r*dy]]);
  for(const [cx,cy,radius] of [[x,y,r],[u,v,q]]){
   g.beginPath();g.arc(cx,cy,radius,0,Math.PI*2);g.fill();
  }
 }
 const artist={
  torso(at,i){
   const cut=points=>path(points.map(([f,h])=>{
    const p=at(f*.001,h*.001,0);return [X(p.x),Y(p.y)];
   }));
   // Keep a full head and chest profile as the helper pivots toward us.
   const face=at(.005,.183,0);
   g.beginPath();g.ellipse(X(face.x),Y(face.y),16,19,0,0,Math.PI*2);g.fill();
   line(at(0,.12,0),face,18);
   limb(at(0,.015,0),at(0,.106,0),17,20);
   // Jacket, collar, neck, profile and cap.
   cut([[-37,-13],[-32,62],[-45,116],[-34,137],[-17,145],[-19,166],[20,165],[21,140],[36,134],[46,97],[37,53],[43,8],[36,-12]]);
   cut([[-16,143],[-31,176],[-26,199],[-11,211],[22,209],[39,195],[37,183],[48,171],[40,168],[37,150],[30,143]]);
   if(i!==3)cut([[-32,184],[-28,210],[-10,222],[13,223],[32,215],[40,201],[71,193],[68,188],[27,191]]);
   else cut([[-36,184],[-31,211],[-13,223],[15,221],[33,211],[41,186]]);
   if(i===2)cut([[-19,191],[-46,188],[-63,140],[-43,148]]);
   const h=i===1?132:156;
   cut([[-25,46],[-42,h-8],[-53,h],[-83,h-2],[-94,h-16],[-87,88],[-100,80],[-97,38],[-83,24],[-45,20]]);
   line(at(0,.015,-.035),at(0,.015,.035),33);
   line(at(0,.115,-.048),at(0,.115,.048),35);
  },
  leg(a,k,f,dir){
   limb(a,k,15,11);limb(k,f,11,8);
   const x=X(f.x),y=Y(f.y),d=dir.x;
   path([[-15,-9],[10,-10],[16,1],[37,6],[38,14],[-17,14]].map(([u,v])=>[x+d*u,y+v]));
   line(f,{x:f.x,y:f.y-.015},16);
  },
  arm(a,e,h,pole){
   limb(a,e,12,9);limb(e,h,9,6);
   line(h,{x:h.x,y:h.y-.006},16);
   if(pole)line({x:h.x+.006,y:h.y+.024},{x:h.x-.05,y:grade(h.x-.05)+.023},3.6);
  }
 };
 const birds=[[0,0,1],[-58,29,.67],[-94,-12,.52]];
 function flight(t){
  g.fillStyle='#172937';
  for(const [dx,dy,k] of birds){
   const x=(t*56+310)%1850-130+dx,y=203+dy+49*Math.sin(.37*t+k);
   const w=11*Math.sin(t*4.6+k*8)*Math.max(0,Math.sin(t*1.8)) - 7;
   g.save();g.translate(x,y);g.scale(k,k);
   path([[-29,w-3],[-14,w*.5-3],[0,-1],[16,w*.5-3],[29,w-3],[19,w*.5+1],[5,3],[0,8],[-4,3],[-19,w*.5+1]]);
   g.restore();
  }
 }
 let previous=-1;
 const toward=new T.Vector3(),inverse=new T.Quaternion();
 function paint(t,hike,standingAt,anchor){
  const fade=ease(0,.85,t);
  panel.material.opacity=fade;
  // Keep the text readable from either side of the card.
  toward.copy(anchor.position).negate().applyQuaternion(inverse.copy(anchor.quaternion).invert());
  panel.scale.x=toward.y>0?-1:1;
  if(t>=previous&&t-previous<1/30-.001)return;
  previous=t;
  g.drawImage(base,0,0);
  flight(t);
  g.lineCap='round';g.fillStyle=g.strokeStyle=ink;
  const story=t-2.8;
  hike(story,artist);
  const title=ease(standingAt+.1,standingAt+.86,story);
  if(title){
   g.save();g.globalAlpha=title;
   g.fillStyle='#fff1ce';g.font='bold 79px Georgia,serif';g.textAlign='center';
   g.fillText('No veteran climbs alone.',768,939-18*title,1330);
   g.fillStyle='#e7ad61';
   for(const x of [556,820])g.fillRect(x,965,160,3);
   g.translate(768,966);g.beginPath();
   for(let j=0;j<10;j++){
    const r=j%2?7:17;
    g.lineTo(r*Math.sin(j*Math.PI/5),-r*Math.cos(j*Math.PI/5));
   }
   g.fill();g.restore();
  }
  map.needsUpdate=true;
 }
 return {panel,paint,canvas};
}
