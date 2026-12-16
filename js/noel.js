/* Christmas dressing for the existing pixel-art stage. Static art is baked once;
   light shimmer and snow are bounded, time-based and still in reduced motion. */
window.MK = window.MK || {};
MK.Noel = (() => {
  'use strict';
  const U = MK.U;
  const COLORS = Object.freeze({pine: '#24543e', pineDark: '#14372d', pineHi: '#4b8a5b',
    berry: '#d86573', ribbon: '#aa344e', gold: '#f0ce86', snow: '#edf5ee', ice: '#9dbfc4'});
  const LIGHTS = [COLORS.gold, '#ef9092', '#a4d5b2', '#fff0ca'];
  const px = (g,x,y,w,h,c) => { g.fillStyle=c; g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h))); };
  const mod = (n,d) => ((n%d)+d)%d;
  function star(g,x,y,r) {
    px(g,x-1,y-r,2,r*2+1,COLORS.gold); px(g,x-r,y-1,r*2+1,2,COLORS.gold);
    px(g,x-2,y-2,4,4,'#fff0bd'); px(g,x,y,1,1,'#ffffff');
  }
  function bow(g,x,y,s) {
    px(g,x-s*2,y-s,s*2,s*2,COLORS.ribbon); px(g,x+s,y-s,s*2,s*2,COLORS.berry);
    px(g,x-s,y+s,s,s*3,COLORS.ribbon); px(g,x+s,y+s,s,s*3,COLORS.ribbon);
    px(g,x,y,s,s,COLORS.gold);
  }
  function gift(g,x,y,w,h,color) {
    px(g,x+1,y+h,w,1,'#0e1820'); px(g,x,y,w,h,color);
    px(g,x-1,y-1,w+2,2,color); px(g,x+w*.45,y,2,h,COLORS.gold);
    px(g,x,y+h*.35,w,1,COLORS.gold); bow(g,x+w*.5,y-2,1);
  }
  function createRoom(width,height,floor) {
    const treeH=Math.min(height*.44,width*.42), bulbs=[];
    for(let x=4,i=0;x<width-3;x+=8,i++) {
      const u=mod(x/(width/3),1);
      bulbs.push({x,y:3+Math.sin(Math.PI*u)*height*.045+5,color:LIGHTS[i%LIGHTS.length],phase:i*.81});
    }
    return {width,height,bulbs,tree:{x:Math.max(treeH*.29+3,width*.09),y:floor+height*.10,h:treeH},
      wreath:{x:width*.545,y:height*.285,r:Math.min(width*.072,height*.12)},
      gifts:3,stockings:2};
  }
  function bakeGarland(g,p) {
    for(let x=0;x<p.width;x+=2) {
      const u=mod(x/(p.width/3),1), y=3+Math.sin(Math.PI*u)*p.height*.045;
      px(g,x,y,3,3,COLORS.pineDark); px(g,x-1,y+1,4,2,COLORS.pine);
      px(g,x,y+3,2,1,x%4?COLORS.pine:COLORS.pineHi);
      if(x%12===0)px(g,x,y,1,1,COLORS.gold);
    }
    for(const x of [p.width/3,p.width*2/3])bow(g,x,4,1.4);
  }
  function bakeWreath(g,w) {
    // A continuous, bushy pine ring rather than separated square beads.
    const edge=Math.ceil(w.r+3), thickness=Math.max(2,w.r*.20);
    for(let y=-edge;y<=edge;y++)for(let x=-edge;x<=edge;x++) {
      const d=Math.hypot(x,y);
      if(Math.abs(d-w.r)<thickness)px(g,w.x+x,w.y+y,1,1,(x+y)%4?COLORS.pine:COLORS.pineHi);
    }
    for(let i=0;i<42;i++) {
      const a=i/42*U.TAU, x=w.x+Math.cos(a)*w.r, y=w.y+Math.sin(a)*w.r;
      px(g,x-1,y-1,3,2,i%3?COLORS.pine:COLORS.pineHi);
      if(i%7===0){px(g,x,y,2,2,COLORS.berry);px(g,x,y,1,1,'#ffe1b5');}
    }
    bow(g,w.x,w.y+w.r-1,1.6);
  }
  function bakeTree(g,tree) {
    const {x,y,h}=tree, top=y-h;
    px(g,x-h*.04,y-h*.2,h*.08,h*.2,'#78513a');
    for(let tier=0;tier<4;tier++) {
      const ty=top+h*(.05+tier*.16), th=h*.32, half=h*(.13+tier*.05);
      for(let row=0;row<th;row++) {
        const w=half*(row/th);
        px(g,x-w,ty+row,w*2+1,1,tier%2?COLORS.pine:COLORS.pineDark);
        if(row>th-3)px(g,x-w+1,ty+row,w*2-1,1,COLORS.pineHi);
      }
    }
    for(const [dx,dy,color] of [[0,.23,COLORS.gold],[-.08,.38,COLORS.berry],[.09,.48,COLORS.snow],
      [-.13,.58,COLORS.gold],[.14,.68,COLORS.berry],[-.20,.80,COLORS.berry],[.04,.79,COLORS.gold]]) {
      const bx=x+dx*h, by=top+dy*h;
      px(g,bx-1,by-1,3,3,color);px(g,bx-1,by-1,1,1,'#fff2cc');
    }
    // A ribbon winds down the branches; no per-frame paths or gradients.
    for(let i=0;i<3;i++)for(let j=0;j<13;j++) {
      const u=j/12, span=h*(.11+i*.05);
      px(g,x-span+u*span*2,top+h*(.31+i*.19)+Math.sin(u*Math.PI)*h*.035,1,1,COLORS.gold);
    }
    star(g,x,top+1,Math.max(2,Math.round(h*.045)));
  }
  function bakeRoom(g,p) {
    bakeGarland(g,p); bakeWreath(g,p.wreath); bakeTree(g,p.tree);
    const {x,y,h}=p.tree, size=Math.max(4,Math.min(11,h*.15));
    gift(g,x-h*.28,y-size*.25,size*1.15,size,COLORS.ribbon);
    gift(g,x+h*.09,y-size*.05,size,size*.75,COLORS.pineHi);
    gift(g,x-h*.03,y+size*.30,size*.65,size*.65,'#b18b58');
    for(let i=0;i<p.stockings;i++) {
      const sx=p.width*(.89+i*.047), sy=p.height*(.37+i*.03), s=Math.max(1,Math.min(2,p.width/180));
      px(g,sx,sy-5,1,5,COLORS.gold);px(g,sx,sy,4*s,7*s,COLORS.ribbon);
      px(g,sx,sy+6*s,6*s,3*s,COLORS.berry);px(g,sx-1,sy,5*s,2*s,COLORS.snow);
      px(g,sx+s,sy+3*s,s,s,COLORS.gold);
    }
    // Glow is baked, not recreated every animation frame.
    for(const b of p.bulbs) {
      const glow=g.createRadialGradient(b.x,b.y,0,b.x,b.y,5);
      glow.addColorStop(0,b.color+'55');glow.addColorStop(1,b.color+'00');
      g.fillStyle=glow;g.fillRect(b.x-5,b.y-5,10,10);
    }
  }
  function drawLights(g,t,p,reduced) {
    for(const b of p.bulbs) {
      g.globalAlpha=reduced?.9:.70+.25*(.5+.5*Math.sin(t*.85+b.phase));
      px(g,b.x,b.y,2,3,b.color);px(g,b.x,b.y,1,1,'#fff6d7');
    }
    g.globalAlpha=1;
  }
  function createSnow(width,height,count,seed=0x1225) {
    const rnd=U.mulberry32(seed);
    return Array.from({length:Math.min(160,Math.max(0,count))},()=>({x:rnd()*width,y:rnd()*height,
      speed:2+rnd()*6,phase:rnd()*U.TAU,sway:1+rnd()*3,size:rnd()>.85?2:1,alpha:.28+rnd()*.42}));
  }
  function sampleSnow(f,t,width,height) {
    return {x:mod(f.x+Math.sin(t*.35+f.phase)*f.sway,width),y:mod(f.y+t*f.speed,height)};
  }
  function drawSnow(g,t,flakes,width,height,reduced) {
    for(const f of flakes) {
      const pos=sampleSnow(f,reduced?0:t,width,height);
      g.globalAlpha=f.alpha;px(g,pos.x,pos.y,f.size,f.size,COLORS.snow);
    }
    g.globalAlpha=1;
  }
  function bakeRoof(g,width,height) {
    const ground=Math.round(height*.84), near=Math.round(height*.945);
    for(let x=0;x<width;x+=8)px(g,x,ground-18,4,1,COLORS.snow);
    for(let x=0,i=0;x<width;x+=9,i++) {
      px(g,x,ground-9,4,1,COLORS.pineHi);px(g,x+2,ground-7,1,2,LIGHTS[i%LIGHTS.length]);
    }
    for(let x=0;x<width;x+=10)px(g,x,near-5,6,1,COLORS.snow);
  }
  return {COLORS,createRoom,bakeRoom,drawLights,createSnow,sampleSnow,drawSnow,bakeRoof};
})();
