/* Trần Linh from the new photograph: matching idle/blink, walk and bouquet poses.
   A fixed frame, foot baseline and unpatched art keep the character consistent. */
window.MK = window.MK || {};
MK.Chibi = (function () {
  'use strict';
  const U = MK.U;
  let sheet = null, map = null, flat = null;
  let BODY_W = 112, BODY_H = 218;
  let anchors = {hand: {x: .5, y: .61}, head: {x: .5, y: .20}};
  const clips = {};
  function glow(g, x, y, r, a0, a1) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, a0); gr.addColorStop(1, a1);
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function twinkle(g, x, y, size, color) {
    const s = Math.max(1, Math.round(size));
    g.fillStyle = color;
    g.fillRect(Math.round(x - s * 1.5), Math.round(y - s * .5), s * 3, s);
    g.fillRect(Math.round(x - s * .5), Math.round(y - s * 1.5), s, s * 3);
    g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - s * .5), Math.round(y - s * .5), s, s);
  }
  function defineClips() {
    // A short blink amid a long open-eyed idle, not five unrelated faces.
    clips.idle = {frames: ['idle0','idle0','idle0','idle0','idle0','idle1','idle0','idle0','idle2','idle2','idle0','idle0'], fps: 5, loop: true, breathe: true};
    clips.walk = {frames: ['walk0','walk1'], fps: 5, loop: true, bob: [0, -1]};
    clips.arrive = {frames: Array(7).fill('idle0'), fps: 12, loop: false, grow: true};
    clips.conjure = {frames: ['idle0','idle0','bouquet','bouquet'], fps: 5, loop: false, bob: [0,-1,-1,0], spark: true};
    clips.hold = {frames: ['bouquet'], fps: 4, loop: true, breathe: true};
  }
  function Actor() {
    this.x = 0; this.y = 0; this.scale = 2;
    this.clipName = 'idle'; this.frame = 0; this.time = 0; this.clock = 0; this.clipElapsed = 0;
    this.alpha = 0; this.onEnd = null;
  }
  Actor.prototype.setClip = function (name, onEnd) {
    if (!clips[name]) name = 'idle';
    if (this.clipName === name && clips[name].loop) return;
    this.clipName = name; this.frame = 0; this.time = 0; this.clipElapsed = 0;
    this.onEnd = onEnd || null;
  };
  Actor.prototype.update = function (dt) {
    const c = clips[this.clipName];
    if (!c) return;
    this.clock += dt; this.clipElapsed += dt; this.time += dt;
    const step = 1 / c.fps;
    while (this.time >= step) {
      this.time -= step; this.frame++;
      if (this.frame >= c.frames.length) {
        if (c.loop) this.frame = 0;
        else {
          this.frame = c.frames.length - 1;
          if (this.onEnd) { const cb = this.onEnd; this.onEnd = null; cb(); return; }
          break;
        }
      }
    }
  };
  Actor.prototype.draw = function (ctx) {
    if (this.alpha <= .01 || !sheet) return;
    const c = clips[this.clipName], i = Math.min(this.frame, c.frames.length - 1), f = map[c.frames[i]];
    const bob = (c.bob ? c.bob[i] || 0 : 0) + (c.breathe ? Math.sin(this.clock * 2.1) * .65 : 0);
    const grow = c.grow ? U.lerp(.86, 1, U.ease.outBack(U.clamp(this.clipElapsed / .55, 0, 1), 1.6)) : 1;
    const w = f.w * this.scale * grow, h = f.h * this.scale * grow;
    const dx = Math.round(this.x - w / 2), dy = Math.round(this.y - h + bob * this.scale);
    ctx.save(); ctx.globalAlpha = this.alpha; ctx.imageSmoothingEnabled = false;
    if (c.spark || c.grow) glow(ctx, this.x, this.y - h * .55, h * .5, 'rgba(255,190,240,0.22)', 'rgba(255,190,240,0)');
    ctx.drawImage(sheet, f.x, f.y, f.w, f.h, dx, dy, w, h);
    if (c.spark) {
      const rnd = U.mulberry32(0x9a1 + i), hand = this.handWorld();
      for (let k = 0; k < 14; k++) {
        const a = rnd() * U.TAU, rr = (10 + rnd() * 46) * this.scale * .5;
        twinkle(ctx, hand.x + Math.cos(a) * rr, hand.y + Math.sin(a) * rr * .8, 1 + rnd() * 2, 'hsl(' + (320 + rnd() * 50) + ',100%,84%)');
      }
    }
    ctx.restore();
  };
  function world(actor, anchor) {
    return {x: actor.x + (anchor.x - .5) * BODY_W * actor.scale, y: actor.y - (1 - anchor.y) * BODY_H * actor.scale};
  }
  Actor.prototype.handWorld = function () { return world(this, anchors.hand); };
  Actor.prototype.headWorld = function () { return world(this, anchors.head); };
  return {
    get W() { return BODY_W; }, get H() { return BODY_H; },
    async build() {
      const raw = await U.loadImage(MK.ASSETS.chibi);
      const manifest = MK.CHIBI_FRAMES;
      if (manifest.character !== 'Trần Linh' || manifest.version !== 2) throw new Error('Expected the new Trần Linh sprite sheet.');
      if (raw.width !== manifest.width || raw.height !== manifest.height) throw new Error('Sprite sheet dimensions do not match the manifest.');
      map = manifest.frames;
      for (const name of ['idle0','idle1','idle2','walk0','walk1','bouquet']) {
        const f = map[name];
        if (!f || f.x < 0 || f.y < 0 || f.x + f.w > raw.width || f.y + f.h > raw.height || f.w !== manifest.frameWidth || f.h !== manifest.frameHeight) {
          throw new Error('Invalid matching chibi pose: ' + name);
        }
      }
      sheet = raw; // Flowers already belong to this new outfit; no old rose-patch coordinates.
      BODY_W = manifest.frameWidth; BODY_H = manifest.frameHeight; anchors = manifest.anchors;
      defineClips();
      flat = U.makeCanvas(BODY_W, BODY_H);
      U.ctxOf(flat, false).drawImage(sheet, map.idle0.x, map.idle0.y, BODY_W, BODY_H, 0, 0, BODY_W, BODY_H);
      return {clips: Object.keys(clips).length, frames: this.frameCount(), poses: Object.keys(map).length};
    },
    frameCount() { return Object.values(clips).reduce((n, c) => n + c.frames.length, 0); },
    get sprite() { return flat; },
    get character() { return MK.CHIBI_FRAMES.character; },
    Actor,
  };
})();
