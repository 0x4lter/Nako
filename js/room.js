/* Dark gothic castle stage. Render architecture once; animate bounded ambience. */
window.MK=window.MK||{};
MK.Room=(()=>{
 'use strict';const U=MK.U;
 let W=0,H=0,S=1,base,live,ctx,scene;
 return {
  resize(w,h){S=U.clamp(Math.round(h/210),2,10);W=Math.ceil(w/S);H=Math.ceil(h/S);base=U.makeCanvas(W,H);live=U.makeCanvas(W,H);ctx=U.ctxOf(live,false);scene=MK.Gothic.plan(W,H);MK.Gothic.bakeRoom(U.ctxOf(base,false),scene);},
  get groundY(){return scene.floor*S+(H-scene.floor)*S*.62;},
  get scale(){return S;},
  get sceneInfo(){return scene?{theme:'dark-gothic',windows:scene.windows.length,roseWindow:1,candles:scene.candles.length,fog:scene.fog,bats:scene.bats,ravens:scene.ravens,tree:0,gifts:0}:null;},
  draw(g,t,opts={}){
   ctx.clearRect(0,0,W,H);ctx.drawImage(base,0,0);MK.Gothic.draw(ctx,scene,t,opts.reducedMotion);
   const v=ctx.createRadialGradient(W*.5,H*.45,Math.min(W,H)*.27,W*.5,H*.45,Math.max(W,H)*.7);v.addColorStop(0,'#03030900');v.addColorStop(1,'#03030988');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
   if(opts.flash>.001){ctx.fillStyle='rgba(214,198,203,'+(opts.reducedMotion?0:Math.min(.24,opts.flash))+')';ctx.fillRect(0,0,W,H);}
   g.imageSmoothingEnabled=false;g.drawImage(live,0,0,W,H,0,0,W*S,H*S);
   if(opts.dim>.001){g.fillStyle='rgba(3,3,8,'+U.clamp(opts.dim,0,1)+')';g.fillRect(0,0,W*S,H*S);}
  }
 };
})();
