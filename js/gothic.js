/* Native canvas architecture. Static stonework is baked; only fog/flames move. */
window.MK=window.MK||{};
MK.Gothic=(()=>{
 'use strict';
 const U=MK.U,TAU=Math.PI*2;
 const P={ink:'#09090d',stone:'#202128',edge:'#4b4750',silver:'#aaa6ad',red:'#671d31',glass:'#3c1627',wax:'#cabcb9'};
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
 const line=(g,x,y,xx,yy,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.stroke();};
 function archPath(g,a){const {x,y,w,h}=a;g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w*.62);g.quadraticCurveTo(x,y+w*.23,x+w/2,y);g.quadraticCurveTo(x+w,y+w*.23,x+w,y+w*.62);g.lineTo(x+w,y+h);g.closePath();}
 function plan(w,h){
  const floor=h*.69,wh=h*.46,ww=Math.min(w*.16,h*.24);
  return {w,h,floor,windows:[.29,.8].map(v=>({x:w*v-ww/2,y:h*.09,w:ww,h:wh})),
   candles:[.07,.17,.43,.62,.94].flatMap((v,i)=>[-1,0,1].map(j=>({x:w*v+j*2.6,y:h*(i%2?.44:.49)-Math.abs(j)*2,phase:i+j*.7}))),
   rose:{x:w*.55,y:h*.205,r:Math.min(w*.082,h*.135)},fog:6,bats:6,ravens:4};
 }
 function roseWindow(g,r){
  g.fillStyle='#101017';g.beginPath();g.arc(r.x,r.y,r.r+3,0,TAU);g.fill();
  for(let k=0;k<12;k++){
   const a=k*TAU/12;g.fillStyle=k%2?'#612238':'#371b2e';g.beginPath();g.moveTo(r.x,r.y);g.arc(r.x,r.y,r.r,a+.035,a+TAU/12-.035);g.closePath();g.fill();
   line(g,r.x,r.y,r.x+Math.cos(a)*r.r,r.y+Math.sin(a)*r.r,'#82717a');
  }
  for(const f of [1,.66,.24]){g.strokeStyle='#9d8c95';g.lineWidth=1;g.beginPath();g.arc(r.x,r.y,r.r*f,0,TAU);g.stroke();}
  for(let i=0;i<8;i++){const a=i*TAU/8;g.strokeStyle='#6b5963';g.beginPath();g.arc(r.x+Math.cos(a)*r.r*.45,r.y+Math.sin(a)*r.r*.45,r.r*.2,0,TAU);g.stroke();}
 }
 function web(g,x,y,dir){
  for(let i=0;i<5;i++){const a=.15+i*.3;line(g,x,y,x+Math.cos(a)*23*dir,y+Math.sin(a)*20,'#58515a55');}
  for(const rr of [7,13,20]){g.strokeStyle='#77707a44';g.beginPath();for(let i=0;i<5;i++){const a=.15+i*.3,xx=x+Math.cos(a)*rr*dir,yy=y+Math.sin(a)*rr;(i?g.lineTo:g.moveTo).call(g,xx,yy);}g.stroke();}
 }
 function bird(g,kind,x,y,size,phase,facing=1){
  g.save();g.translate(x,y);g.scale(size*facing,size);
  const flap=Math.sin(phase),bat=kind==='bat';
  g.fillStyle=bat?'#07070f':'#10111b';g.strokeStyle='#66607199';g.lineWidth=.3;
  // Membranous scalloped bat wings versus long feathered raven wings.
  for(const side of [-1,1]){
   g.beginPath();g.moveTo(0,0);g.lineTo(side*3,-2-flap*3);g.lineTo(side*(bat?7:10),-1-flap*(bat?5:6));
   if(bat){g.quadraticCurveTo(side*4,1-flap*2,side*5,3);g.quadraticCurveTo(side*2,-.5,side*2,2);}
   else{g.lineTo(side*7,2-flap*3);g.lineTo(side*8,3-flap*3);g.lineTo(side*5,3);g.lineTo(side*6,4);g.lineTo(side*2,3);}
   g.closePath();g.fill();g.stroke();
  }
  g.beginPath();g.ellipse(0,1,bat?1:1.5,bat?2:3,.2,0,TAU);g.fill();
  if(bat){for(const s of [-1,1]){g.beginPath();g.moveTo(0,-1);g.lineTo(s*1.8,-3);g.lineTo(s*1.2,.2);g.fill();}}
  else{g.beginPath();g.moveTo(.2,-1);g.lineTo(4,-1);g.lineTo(1,.5);g.closePath();g.fill();g.beginPath();g.moveTo(-1,3);g.lineTo(-3,6);g.lineTo(1,5);g.closePath();g.fill();}
  g.restore();
 }
 function flockPose(kind,i,t,w,h,reduced=false){
  const raven=kind==='raven',speed=raven?7:4.5,span=w+40;
  const x=reduced?w*(i+.5)/(raven?6:20):((t*speed+i*(raven?47:23))%span)-20;
  return {x:raven?w-x:x,y:h*(raven?.62+(i%3)*.04:.08+(i%5)*.035)+(reduced?0:Math.sin(t*.8+i)*h*.022),size:raven?.7+(i%2)*.1:.35+(i%3)*.09,phase:reduced?.4:t*(raven?3.8:6)+i,facing:raven?-1:1};
 }
 function flock(g,t,w,h,reduced=false){for(const kind of ['bat','raven'])for(let i=0;i<(kind==='bat'?20:6);i++){const p=flockPose(kind,i,t,w,h,reduced);bird(g,kind,p.x,p.y,p.size,p.phase,p.facing);}}
 function bakeRoom(g,p){
  const {w,h,floor}=p,rnd=U.mulberry32(0x4e414b4f);
  rect(g,0,0,w,h,P.ink);
  for(let y=0;y<floor;y+=9)for(let x=-20;x<w;x+=20){const xx=x+(Math.floor(y/9)%2)*10;rect(g,xx,y,19,8,rnd()>.55?'#24232b':'#1c1d24');if(rnd()>.88)line(g,xx+3,y+2,xx+8,y+7,'#111219');}
  const shade=g.createLinearGradient(0,0,0,floor);shade.addColorStop(0,'#030309dc');shade.addColorStop(1,'#08080b22');g.fillStyle=shade;g.fillRect(0,0,w,floor);
  // Ribbed vaults and slender stone columns, not a recoloured Christmas room.
  for(const f of [.035,.205,.405,.695,.965]){const x=w*f;rect(g,x-2,0,4,floor,P.stone);line(g,x-2,0,x-2,floor,'#4b4651');rect(g,x-4,floor-3,8,3,'#49424c');g.strokeStyle='#48404d';g.lineWidth=1;g.beginPath();g.moveTo(x,floor*.75);g.quadraticCurveTo(x,h*.12,w*.5,-h*.09);g.stroke();}
  for(const a of p.windows){
   archPath(g,a);g.fillStyle='#090c17';g.fill();g.strokeStyle='#68606d';g.lineWidth=2;g.stroke();
   g.save();archPath(g,a);g.clip();
   const light=g.createLinearGradient(a.x,a.y,a.x+a.w,a.y+a.h);light.addColorStop(0,'#3b334c');light.addColorStop(1,'#0e1423');g.fillStyle=light;g.fillRect(a.x,a.y,a.w,a.h);
   for(let yy=a.y;yy<a.y+a.h;yy+=9){line(g,a.x,yy,a.x+a.w,yy+20,'#8c68712a');line(g,a.x+a.w,yy,a.x,yy+20,'#8c68712a');}
   g.fillStyle='#bdafb9';g.beginPath();g.arc(a.x+a.w*.6,a.y+a.h*.27,Math.max(3,a.w*.18),0,TAU);g.fill();
   // Black thorn branches beyond the stained-glass windows.
   for(let i=0;i<4;i++){const bx=a.x+a.w*(.2+i*.25);line(g,bx,a.y+a.h,bx-4,a.y+a.h*.56,'#10121b');line(g,bx-2,a.y+a.h*.75,bx-8,a.y+a.h*.64,'#10121b');}
   g.restore();
   line(g,a.x+a.w/2,a.y+3,a.x+a.w/2,a.y+a.h,'#72616b');line(g,a.x,a.y+a.h*.58,a.x+a.w,a.y+a.h*.58,'#5c505e');
   rect(g,a.x-3,a.y+a.h,a.w+6,3,'#615760');
  }
  roseWindow(g,p.rose);
  // Weathered crimson curtains at both edges.
  for(const side of [0,1])for(let k=0;k<6;k++){const cw=Math.max(1,w*.012),x=side?w-(k+1)*cw:k*cw;rect(g,x,0,cw,h*(.39+k*.018),k%2?'#32141e':'#4b1a29');}
  web(g,w*.08,1,1);web(g,w*.92,1,-1);
  rect(g,0,floor,w,h-floor,'#15151c');
  for(let y=floor,row=0;y<h;row++){const hh=3+row*2;line(g,0,y,w,y,'#3c343d');for(let x=-25;x<w;x+=22+row*6)line(g,x,y,x-3,y+hh,'#302a34');y+=hh;}
  // Long worn velvet aisle; muted silver ornament instead of gold trim.
  for(let y=floor+5;y<h;y++){const t=(y-floor)/(h-floor),half=w*(.13+t*.23);rect(g,w/2-half,y,half*2,1,'#371420');rect(g,w/2-half+2,y,1,1,'#74616a');rect(g,w/2+half-2,y,1,1,'#74616a');if(Math.round(y)%12===0)line(g,w/2-half+5,y,w/2+half-5,y,'#532332');}
  for(const c of p.candles){rect(g,c.x-1,c.y-6,2,6,P.wax);rect(g,c.x,c.y-5,1,4,'#8d7780');line(g,c.x,c.y,c.x,c.y+4,'#9c8791');line(g,c.x-2,c.y+4,c.x+2,c.y+4,'#9c8791');}
  // Silver-framed haunted mirror beneath the rose window.
  const mx=w*.55,my=h*.46,mw=Math.min(w*.078,h*.08),mh=h*.14;
  g.fillStyle='#08090e';g.beginPath();g.ellipse(mx,my,mw,mh,0,0,TAU);g.fill();g.strokeStyle='#5d525f';g.lineWidth=2;g.stroke();
  line(g,mx-mw*.3,my-mh*.7,mx+mw*.3,my+mh*.8,'#463640');line(g,mx,my,mx+mw*.7,my-mh*.2,'#463640');
  // Perched ravens watch the stage from the stone corbels.
  for(const x of [w*.13,w*.9]){rect(g,x-4,h*.59,8,2,'#625460');g.fillStyle='#0b0c14';g.beginPath();g.ellipse(x,h*.565,2.3,4,-.3,0,TAU);g.fill();rect(g,x+1,h*.54,2,3,'#10121a');line(g,x+2,h*.55,x+5,h*.551,'#10121a');line(g,x-1,h*.58,x-4,h*.6,'#0b0c14',2);rect(g,x+2,h*.545,1,1,'#b19ba8');}
 }
 function draw(g,p,time,reduced){
  const t=reduced?0:time;
  for(const c of p.candles){const pulse=.8+Math.sin(t*2.2+c.phase)*.15;rect(g,c.x,c.y-9,1,3,'#e1b8a3');rect(g,c.x,c.y-9,1,1,'#fff1d9');const r=11,gr=g.createRadialGradient(c.x,c.y-7,0,c.x,c.y-7,r);gr.addColorStop(0,'rgba(190,97,91,'+(.16*pulse)+')');gr.addColorStop(1,'#b9535800');g.fillStyle=gr;g.fillRect(c.x-r,c.y-7-r,r*2,r*2);}
  // Low, slow mist. No full-screen flashing or unexpected jump scare.
  for(let i=0;i<p.fog;i++){const x=((i*p.w/5+t*(1+i*.2))%(p.w+60))-30,y=p.h*(.74+(i%3)*.065);const gr=g.createRadialGradient(x,y,0,x,y,p.w*.28);gr.addColorStop(0,'#9292a20b');gr.addColorStop(1,'#77778800');g.save();g.translate(0,y);g.scale(1,.22);g.translate(0,-y);g.fillStyle=gr;g.fillRect(x-p.w*.3,y-p.w*.3,p.w*.6,p.w*.6);g.restore();}
  for(const a of p.windows){g.save();archPath(g,a);g.clip();for(let i=0;i<4;i++){const x=a.x+((t*2+i*9)%a.w),y=a.y+a.h*(.34+i*.08);bird(g,i===3?'raven':'bat',x,y,.3,reduced?.4:t*5+i);}g.restore();}
 }
 function bakeRoof(g,w,h){for(let x=2;x<w;x+=13){rect(g,x,h*.93,1,h*.07,'#78717a');line(g,x-2,h*.93+3,x,h*.93-2,'#78717a');line(g,x,h*.93-2,x+2,h*.93+3,'#78717a');}for(let i=0;i<6;i++){const x=w*(i+.5)/6;rect(g,x,h*.84,2,3,'#5f2639');}}
 return {P,plan,archPath,bakeRoom,draw,bakeRoof,bird,flock,flockPose};
})();
