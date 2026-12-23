// Artwork coordinates are those of the complete image target, including its clear margins.
async function makeBadge(T,ease,preview=false){
 const logo=document.querySelector('.side img');
 await logo.decode();
 const W=524,H=532,scale=preview?2:1;
 const canvas=document.createElement('canvas');
 canvas.width=W*scale;canvas.height=H*scale;
 const g=canvas.getContext('2d');g.scale(scale,scale);
 const tex=new T.CanvasTexture(canvas);
 tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const panel=new T.Mesh(new T.PlaneGeometry(1,H/W),new T.MeshBasicMaterial({
  map:tex,transparent:true,depthWrite:false,side:T.DoubleSide
 }));
 const ink='#0e2515', {sin,cos,PI,min,max,hypot}=Math;
 const clamp=x=>max(0,min(1,x)),lerp=(a,b,u)=>a+(b-a)*u;
 const mix=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
 const add=([x,y],u,v)=>[x+u,y+v];
 function disc([x,y],a,b=a,r=0){
  g.beginPath();g.ellipse(x,y,a,b,r,0,2*PI);g.fill();
 }
 function fill(d,c=ink){g.fillStyle=c;g.fill(new Path2D(d))}
 function line(a,b,w){
  g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
 }
 // Trace only the moving window of the badge. The rim, firs, lettering,
 // insignia and outer mountain slopes remain the original image.
 const opening=new Path2D('M89 132 L141 104 L363 102 L401 130 L402 272 L398 287 L330 286 L205 284 L96 282 L93 262Z');
 const profile=[[70,290],[97,278],[113,271],[135,263],[144,263],[157,253],[181,245],[201,244],[215,237],[245,228],[263,228],[289,237],[319,242],[329,255],[343,257],[369,265],[385,272],[398,286],[425,302]];
 function original(x){
  for(let i=1;i<profile.length;i++){
   const [l,a]=profile[i-1],[r,b]=profile[i];
   if(x<=r)return lerp(a,b,clamp((x-l)/(r-l)));
  }
  return 302;
 }
 // Feather the moving window into the original illustrated slopes.
 const frame=document.createElement('canvas');
 frame.width=canvas.width;frame.height=canvas.height;
 const layer=frame.getContext('2d');layer.scale(scale,scale);
 const mask=layer.createLinearGradient(90,0,400,0);
 for(const [stop,color] of [[0,'transparent'],[.023,'black'],[.96,'black'],[1,'transparent']])mask.addColorStop(stop,color);
 const topMask=layer.createLinearGradient(0,105,0,285);
 for(const [stop,color] of [[0,'transparent'],[.095,'black'],[.946,'black'],[1,'transparent']])topMask.addColorStop(stop,color);
 const sky=g.createLinearGradient(0,112,0,200);
 sky.addColorStop(0,'#f6b332');sky.addColorStop(1,'#f9ba43');
 const snow=g.createLinearGradient(0,145,0,230);
 snow.addColorStop(0,'#fcf4dc');snow.addColorStop(1,'#efe7d0');
 const blue=g.createLinearGradient(0,196,0,287);
 blue.addColorStop(0,'#80a4b9');blue.addColorStop(1,'#395f75');
 let pathY;
 function landscape(t,travel){
  const g=layer;g.clearRect(0,0,W,H);
  const paint=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
  // Travel with the party over the crest; taper to the untouched firs.
  const drift=ease(1,6.95,t)*(1-ease(12.4,17.8,t));
  pathY=x=>{
   let u=x+travel;
   const y=250-.202*(min(x,316)-242)+.13*max(0,x-316)+1.2*sin(.092*u)+1.9*sin(.039*u);
   return lerp(original(x),y,drift*ease(94,121,x)*(1-ease(383,397,x)));
  };
  g.save();g.clip(opening);
  g.fillStyle=sky;g.fillRect(90,99,311,190);
  g.save();g.translate(-travel*.018,0);
  paint('M146 119L183 116L236 120L184 119Z M323 131L361 129L384 132Z M334 155L425 151L414 161Z','#fff6e4');
  g.restore();
  paint('M78 185 L95 166 L116 175 L148 165 Q167 152 185 164 Q209 147 222 149 Q245 146 264 144 C284 146 301 173 318 176 Q333 183 359 173 Q382 161 404 181 L410 292H79Z',snow);
  paint('M81 216L103 225L123 223L145 233L166 224L201 214L226 226L246 221L263 229L289 221L310 232L319 224L338 231L360 219L389 213L404 203V289H81Z',blue);
  paint('M106 230L145 233L166 224L186 219L173 229L159 227L130 241Z M188 222L201 214L223 225L207 221L216 230Z M316 226L335 233L320 231L304 243Z M358 222L397 209L369 226L386 226L350 245Z','#a0bbcb');
  paint('M80 250L108 238L150 247L177 240L205 245L246 227L277 239L314 246L333 256L355 244L380 240L413 224L404 297H78Z','#547c90');
  g.beginPath();g.moveTo(85,295);
  for(let x=85;x<=404;x++)g.lineTo(x,pathY(x)-1.35+.55*sin((x+travel)*.55));
  g.lineTo(404,295);g.fillStyle=ink;g.fill();
  g.restore();
  g.save();g.globalCompositeOperation='destination-in';
  for(const blend of [mask,topMask]){g.fillStyle=blend;g.fillRect(0,0,W,H)}
  g.restore();
 }
 // All positions are measured along the ground before the camera pan is subtracted.
 // Each step has a heel roll, fixed support, toe-off and a bent-knee recovery.
 const startX=[117,175,237,293,355],endX=[125,181,234,313,366];
 const startAt=[1.72,1.51,1.36,1.13,.96],stopAt=[7.8,7.55,7.18,7.38,7.67];
 const count=[9,8,9,10,9],size=[1.01,.985,1,.976,.99];
 function walkPlan(t,i){
  const second=t>=12;
  const a=second?12.65-i*.13:startAt[i],b=second?17.94-i*.09:stopAt[i];
  const n=second?[8,7,8,9,8][i]:count[i];
  const recovery=i===2?19:i===3?4:0;
  const from=second?endX[i]+recovery:startX[i];
  const to=second?startX[i]:endX[i];
  const distance=(second?180:205)+to-from;
  const step=distance/n;
  let p=clamp((t-a)/(b-a))*n;
  p+=.051*sin(2*PI*p)+.07*sin(4*PI*p/n);
  const u=p%1,k=Math.floor(p);
  const travel=second?180*clamp((t-12.35)/5.42):205*clamp((t-1.29)/6.14);
  // Separate the contacts from the torso rhythm. Only the airborne boot advances.
  const track=j=>from+step*(j+.5)+1.6*sin(j*2.17+i);
  function foot(side){
   const j=k-((k+side)%2),f=clamp((p-j-.055)/.84);
   const release=ease(0,.3,f),land=ease(.74,1,f);
   const roll=.85*release*(1-ease(.36,.8,f))-.15*land*(1-ease(.87,1,f));
   const x=lerp(track(j-1),track(j+1),ease(.12,.95,f))-travel;
   const lift=(7+i%3)*sin(PI*f)*(.72+.28*release);
   return {x,y:pathY(x)-lift,roll};
  }
  const moving=ease(a-.1,a+.31,t)*(1-ease(b-.31,b+.1,t));
  const angle=PI*(p+.12);
  const x=from+step*p-travel-.9*sin(u*2*PI);
  const feet=[foot(0),foot(1)];
  // Match the last support boot to the first new contact. The lifted boot
  // steps under the hips during the reset rather than switching sides.
  if(!second&&t>11.4){
   const next=(180+startX[i]-endX[i]-recovery)/[8,7,8,9,8][i];
   feet.forEach((f,j)=>{
    const blend=ease(11.45+.16*j,11.8+.16*j,t);
    if(i===2){f.x=j?242:262;f.y=pathY(f.x)}
    const slot=n%2===0?j:1-j;
    const tx=endX[i]+recovery+(slot-.5)*next+1.6*sin((slot-1)*2.17+i);
    f.x=lerp(f.x,tx,blend);
    f.y=lerp(f.y,pathY(tx),blend)-4*sin(PI*blend);
   });
  }
  return {x,feet,p,track,travel,moving,angle};
 }
 // A tapered capsule between two anatomical landmarks.
 function limb(a,b,r,q){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1;
  const x=-dy/d,y=dx/d;
  g.beginPath();g.moveTo(...add(a,x*r,y*r));g.lineTo(...add(b,x*q,y*q));
  g.lineTo(...add(b,-x*q,-y*q));g.lineTo(...add(a,-x*r,-y*r));g.fill();
  disc(a,r);disc(b,q);
 }
 function hinge(a,b,side,len){
  const dx=b[0]-a[0],dy=b[1]-a[1],d=hypot(dx,dy)||1;
  const q=side*Math.sqrt(max(0,len*len-d*d/4))/d;
  return [(a[0]+b[0])*.5+dy*q,(a[1]+b[1])*.5-dx*q];
 }
 function boot(foot,facing){
  const {x,y,roll}=foot,dir=facing>=0?1:-1;
  const a=[x+dir*(8-8*cos(roll)+4*sin(roll)),y-4*cos(roll)-8*sin(roll)];
  g.save();g.translate(...a);g.scale(dir,1);g.rotate(roll);
  fill('M-4 -5L3 -6L5 -1Q6 0 10 1L11 3L10 4H-4Z');g.restore();
  return a;
 }
 function torso(person,i,t,glance){
  const {hip,lean,face,moving,angle,look}=person;
  const wide=.16+.84*Math.abs(face),dir=face<0?-1:1;
  const shoulder=add(hip,27*sin(lean),-27*cos(lean));
  g.save();g.translate(...hip);g.rotate(lean);g.scale(dir*size[i],size[i]);
  // A daypack shifts just after the upper body.
  g.save();g.translate(-8*wide,-13+moving*1.2*cos(2*angle-.8));
  g.rotate(-.065+.055*moving*sin(angle-.65));
  g.scale(wide,1);
  fill('M0 3Q-9 5 -13 0Q-15 -5 -13 -11L-13 -18Q-12 -26 -7 -26L0 -26Q5 -25 6 -20L6 0Z');
  if(i===0)fill('M-10 0L-13 23L-9 24L-7 1Z');
  g.restore();
  fill('M-11 3L-9 -14L-11 -20Q-13 -30 -7 -35L-4 -37L6 -36Q12 -32 11 -24L10 -16L9 -9L11 2L4 5Z');
  g.restore();
  const head=add(shoulder,face*3+sin(lean)*7,-16*cos(lean)+2*Math.abs(sin(lean)));
  limb(shoulder,head,6,5);

  g.save();g.translate(...head);g.rotate(.47*lean+look);g.scale(dir*(glance>.5?-1:1),1);
  disc([0,0],7,8.1);disc([1.9,3],5.1,6);
  fill('M4 -2L8 2L6 3L6 7L2 8Z');
  if(i!==3)fill('M-7 -1Q-8 -9 0 -9Q7 -9 7 -4L11 -3Q13 -1 10 -1L6 -1Z');
  else {disc([0,-3],7.2,6);line([4,-3],[10,-2],2.5)}
  g.restore();
  person.shoulder=shoulder;
 }

 function hikers(t){
  g.lineCap='round';g.fillStyle=g.strokeStyle=ink;
  const e=(a,b)=>ease(a,b,t);
  const catchToe=e(6.88,7.04),fall=e(7.04,7.42),rise=e(9.12,10.84);
  const kneel=fall*(1-rise),pitch=e(6.92,7.39)*(1-e(7.52,8.38));
  const flail=e(6.9,7.14)*(1-e(7.12,7.43)),brace=e(7.15,7.41)*(1-e(7.65,8.4));
  const turn=e(7.19,7.88)*(1-e(11.41,12.15));
  const reach=e(7.69,8.62)*(1-e(9.25,10.94));
  const pull=e(8.25,8.91)*(1-e(11.25,11.61));
  const people=startX.map((_,i)=>{
   const walk=walkPlan(t,i),{moving,angle,feet}=walk;
   const help=i===3,trip=i===2;
   let x=walk.x,face=help?cos(turn*PI):1;
   // The lead hiker glances back when the party stops.
   const glance=i===4?e(7.65,8.25)*(1-e(10.95,11.8)):0;
   if(t<12)x+=trip?10*fall+9*rise:help?4*rise:0;

   const load=sin(angle*2-.6);
   let lean=face*(.073+moving*(.108+.031*load+.02*sin(angle))+.014*sin(3*t+i));
   let look=.058*sin(2.1*t+i)+.026*moving*cos(angle);
   if(trip){
    lean+=.88*pitch+.13*kneel;
    look+=.16*flail-.42*e(7.6,8.45)*(1-e(10.9,11.6));
    if(t<=11.4){
     const set=(j,tx,u,r)=>{
      const f=feet[j];
      f.x=lerp(f.x,tx,u);f.y=lerp(f.y,pathY(tx),u);f.roll=lerp(f.roll,r,u);
     };
     set(0,250+12*fall,catchToe,0);
     set(1,216+26*rise,fall,1.13*(1-rise));
     feet[1].y-=12*flail;
    }
   }
   if(help){
    lean-=.59*reach+.065*pull;
    look-=.31*turn*(1-rise);
    // Small pivot step, then set the uphill boot to take the load.
    const f=feet[0];
    f.y-=7*sin(PI*turn);
    feet[1].x+=7*reach;feet[1].y=lerp(feet[1].y,pathY(feet[1].x),reach);
   }
   let hipY=pathY(x)-size[i]*53+moving*(1.3+2.2*cos(2*angle-.4))+.45*sin(2.4*t+i);
   // Limit hip height by the supporting leg, giving the knee room to absorb weight.
   for(const f of feet){
    const dx=f.x-x;
    const limit=f.y-5-Math.sqrt(max(0,53*53-dx*dx))-5*sin(f.roll);
    hipY+=max(0,limit-hipY)*(1-ease(1,6,pathY(f.x)-f.y));
   }
   if(trip)hipY+=25*kneel+3*e(7.32,7.43)*(1-e(7.43,7.65));
   if(help)hipY+=12*reach;
   const hip=[x,hipY];
   for(let j=0;j<2;j++){
    const ankle=boot(feet[j],face);
    const joint=add(hip,(j?1:-1)*(2+4*(1-Math.abs(face))),0);
    let knee=hinge(joint,ankle,face,25.2*size[i]);
    if(trip&&j===1)knee=mix(knee,[x-4,pathY(x-4)-4.4],kneel);
    limb(joint,knee,7.5,5.5);limb(knee,ankle,5.6,4.1);
   }
   const pose={...walk,hip,lean,face,look};
   torso(pose,i,t,glance);
   return pose;
  });
  const A=people[2].shoulder,B=people[3].shoulder;
  const mid=mix(A,B,.5),dx=B[0]-A[0],dy=B[1]-A[1],length=hypot(dx,dy)||1;
  const grip=(u,v)=>add(mid,(dx*u-dy*v)/length,(dy*u+dx*v)/length);
  people.forEach(({shoulder,hip,face,moving,angle,p,track,travel},i)=>{
   for(let j=0;j<2;j++){
    const s=j===0?-1:1,trip=i===2,help=i===3;
    const pole=j===0&&(i===1||trip||i===4);
    const swing=-s*face*moving*cos(angle+.32+.09*sin(t+i))*(i===0?12:16);
    const a=add(shoulder,s*(1.5+2*sin(angle)*moving),0);
    let hand=add(a,face*(10+2*sin(1.8*t+i))+swing,33-.28*Math.abs(swing)-swing*.21);
    if(pole){
     // Pole opposite the lead boot stays fixed through the weight transfer.
     const n=Math.floor((p+.14)/2)*2,u=p+.14-n;
     const cycle=ease(1.1,1.94,u);
     let tx=lerp(track(n),track(n+2),cycle)-travel;
     tx=lerp(hip[0]+26,tx+8,moving);
     if(i===4)tx=min(381,tx);
     const trailing=trip?e(6.52,7.16)*(1-e(10.98,11.98)):0;
     tx=lerp(tx,208,trailing);
     const ty=pathY(tx)-7*sin(PI*cycle)*moving;
     const hx=lerp(a[0]+(i===4?16:20)+8*moving*cos(angle-.23),hip[0]-19,trailing);
     // Choke up on the grip on a steep downslope.
     const gripY=ty-Math.sqrt(max(0,56*56-(tx-hx)**2));
     hand=[hx,min(gripY,a[1]+31)];
     line([tx,ty],mix([tx,ty],hand,1.09),1.65);
     line(add(hand,0,-4),add(hand,0,3),3.3);
    }
    if(trip&&j===1){
     hand=mix(hand,add(a,35,-4),flail);
     hand=mix(hand,[285,pathY(285)-3],brace);
    }
    if(help&&j===0)hand=add(hand,24*reach,-19*reach);
    if(help&&j===1)hand=mix(hand,add(a,-30,22),reach);
    let elbow=hinge(a,hand,-face,20.4);
    if((trip||help)&&j===1){
     const dir=trip?1:-1;
     hand=mix(hand,grip(dir*8,-dir*1.8),pull);
     elbow=mix(elbow,grip(-dir*13,dir*2.6),pull);
    }
    limb(a,elbow,5.4,4.1);limb(elbow,hand,4.2,2.65);disc(hand,3.55,3.9);
   }
  });
 }
 let settled=false;
 function paint(t){
  if(settled&&t>=19.55)return;
  settled=t>=19.55;
  g.clearRect(0,0,W,H);
  // The camera already supplies the static print. Only the preview needs the
  // original pixels, so a noisy pose cannot double the type or outer edge.
  if(preview)g.drawImage(logo,0,0,W,H);
  const live=ease(.28,.94,t)*(1-ease(18.6,19.55,t));
  panel.material.opacity=live;
  if(live>0){
   const travel=t<12?205*clamp((t-1.29)/6.14):205+180*clamp((t-12.35)/5.42);
   landscape(t,travel);
   g.drawImage(frame,0,0,W,H);
   hikers(t);
   if(preview&&live<1){
    g.save();g.beginPath();g.rect(68,87,352,209);g.clip();
    g.globalAlpha=1-live;g.drawImage(logo,0,0,W,H);g.restore();
   }
  }
  const caption=ease(10.94,11.49,t)*(1-ease(17.98,18.83,t));
  if(caption>0){
   g.save();g.globalAlpha=caption;g.fillStyle='#fff1cd';g.font='bold 23px Georgia,serif';
   g.textAlign='center';g.fillText('No veteran climbs alone.',262,310-3*caption,316);
   g.restore();
  }
  tex.needsUpdate=true;
 }
 return {panel,canvas,paint};
}
