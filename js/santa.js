/* Illustrated Santa, silver sleigh and two reindeer, drawn at display resolution.
   Flight geometry is a function of scene time so resize/FPS cannot desync text. */
window.MK = window.MK || {};
MK.Santa = (function () {
  'use strict';
  const U = MK.U, DURATION = 9.4, WIDTH = 171;
  function layout(w, h) {
    return {scale: U.clamp(Math.min(w / 260, h / 180), .55, 1.2), width: w, height: h};
  }
  function sample(elapsed, w, h, reducedMotion = false) {
    const l = layout(w, h), p = U.clamp(elapsed / DURATION, 0, 1);
    const startX = -WIDTH * l.scale - 12, endX = w + 14;
    const x = U.lerp(startX, endX, p);
    const arc = reducedMotion ? 0 : Math.sin(p * Math.PI) * h * .035;
    const bob = reducedMotion ? 0 : Math.sin(elapsed * 2.4) * l.scale * 1.1;
    const y = h * .35 - arc + bob;
    return {progress: p, x, y, scale: l.scale, revealX: x - 3 * l.scale,
      visible: elapsed >= 0 && elapsed < DURATION && x + WIDTH * l.scale > 0 && x < w,
      entered: elapsed >= 0 && x + 25 * l.scale > w * .05,
      complete: elapsed >= DURATION};
  }
  let art=null;
  async function build(){art=await U.loadImage(MK.ASSETS.santaArt);return {width:art.width,height:art.height};}
  function draw(g,elapsed,w,h,reducedMotion=false){
    const pose=sample(elapsed,w,h,reducedMotion);
    if(!pose.visible||!art)return;
    const height=WIDTH*art.height/art.width;
    g.save();g.translate(pose.x,pose.y);g.scale(pose.scale,pose.scale);
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(art,0,6-height,WIDTH,height);
    g.restore();
  }
  return {DURATION, WIDTH, layout, sample, draw, build, get artReady(){return !!art;}};
})();
