/* ============================================================
   sky.js - the curtain call
   A snowy castle sky. Santa's sleigh leaves a warm star trail;
   THE END is revealed only where the back of the sleigh has passed.
   ============================================================ */
window.MK = window.MK || {};

MK.Sky = (function () {
  'use strict';
  const U = MK.U;

  let W = 0, H = 0, S = 1;
  let base = null, live = null, lctx = null;
  let stars = [], snow = [];
  const shells = [];
  const sparks = [];
  let textPending = [];
  let santa = null, endCard = null, endBounds = null, lastClock = 0;
  let rnd = U.mulberry32(0x5217);

  const HUES = [345, 315, 285, 200, 45, 15, 160];

  function px(g, x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(x | 0, y | 0, Math.max(1, w | 0), Math.max(1, h | 0));
  }

  /* ---------- static backdrop ---------- */
  function bake() {
    base = U.makeCanvas(W, H);
    const g = U.ctxOf(base, false);

    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#07070d');
    sky.addColorStop(0.45, '#14111d');
    sky.addColorStop(0.78, '#271723');
    sky.addColorStop(1, '#3b1e2b');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // moon, low and full
    const mx = W * 0.78, my = H * 0.20, mr = Math.max(6, W * 0.045);
    const halo = g.createRadialGradient(mx, my, 0, mx, my, mr * 4);
    halo.addColorStop(0, 'rgba(255,243,207,0.30)');
    halo.addColorStop(1, 'rgba(255,243,207,0)');
    g.fillStyle = halo;
    g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
    g.fillStyle = '#d7cbd2';
    g.beginPath(); g.arc(mx, my, mr, 0, U.TAU); g.fill();
    g.fillStyle = '#b2a6b1';
    g.beginPath(); g.arc(mx - mr * 0.3, my + mr * 0.2, mr * 0.22, 0, U.TAU); g.fill();
    g.beginPath(); g.arc(mx + mr * 0.35, my - mr * 0.3, mr * 0.14, 0, U.TAU); g.fill();

    /* --- castle roofline along the bottom --- */
    const ground = Math.round(H * 0.84);
    const below = g.createLinearGradient(0, ground, 0, H);
    below.addColorStop(0, '#111019');
    below.addColorStop(1, '#070311');
    g.fillStyle = below;
    g.fillRect(0, ground, W, H - ground);

    function tower(cx, wdt, top) {
      px(g, cx - wdt / 2, top, wdt, ground - top, '#111019');
      // battlements
      for (let x = cx - wdt / 2; x < cx + wdt / 2; x += 6) px(g, x, top - 3, 3, 3, '#111019');
      // spire
      g.fillStyle = '#191520';
      g.beginPath();
      g.moveTo(cx - wdt / 2 - 2, top - 3);
      g.lineTo(cx, top - 3 - wdt * 0.9);
      g.lineTo(cx + wdt / 2 + 2, top - 3);
      g.closePath(); g.fill();
      px(g,cx-wdt/2-1,top-4,wdt+2,1,MK.Noel.COLORS.snow);
      // a few lit windows
      for (let i = 0; i < 3; i++) {
        const wy = top + 8 + i * 11;
        if (wy > ground - 6) break;
        if (rnd() < 0.65) px(g, cx - 2, wy, 4, 5, '#b7838d');
      }
    }
    px(g, 0, ground - 14, W, 14, '#111019');
    tower(W * 0.13, 20, ground - 42);
    tower(W * 0.30, 14, ground - 30);
    tower(W * 0.50, 24, ground - 56);
    tower(W * 0.71, 15, ground - 34);
    tower(W * 0.89, 19, ground - 46);
    for (let x = 0; x < W; x += 8) px(g, x, ground - 17, 4, 3, '#111019');

    // a nearer rampart across the very bottom, to give the shot depth
    const near = Math.round(H * 0.945);
    px(g, 0, near, W, H - near, '#08080d');
    for (let x = 0; x < W; x += 10) px(g, x, near - 4, 6, 4, '#08080d');
    for (let i = 0; i < 5; i++) {          // torches along the wall
      const tx = Math.round(W * (0.10 + i * 0.2));
      px(g, tx, near - 8, 2, 5, '#3a2414');
      px(g, tx - 1, near - 11, 4, 4, '#ffb347');
      px(g, tx, near - 12, 2, 3, '#fff0b0');
    }
    MK.Gothic.bakeRoof(g,W,H);
    snow = MK.Noel.createSnow(W,H,65,0x2512);

    stars = [];
    for (let i = 0; i < 150; i++) {
      stars.push({
        x: rnd() * W, y: rnd() * H * 0.76,
        p: rnd() * U.TAU, s: rnd() < 0.15 ? 2 : 1,
      });
    }
  }

  /* ---------- fireworks ---------- */
  function addSpark(x, y, o) {
    sparks.push({
      x, y,
      vx: o.vx || 0, vy: o.vy || 0,
      tx: o.tx, ty: o.ty,                 // a text target, if any
      life: o.life, max: o.life,
      hold: o.hold || 0,
      hue: o.hue, size: o.size || 2,
      grav: o.grav === undefined ? 26 : o.grav,
      t: 0, dur: o.dur || 0.9,
      sx: x, sy: y,
    });
  }

  function burst(x, y, hue, count, power) {
    for (let i = 0; i < count; i++) {
      const a = rnd() * U.TAU;
      const v = power * (0.25 + rnd() * 0.95);
      addSpark(x, y, {
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 1.1 + rnd() * 0.9,
        hue: hue + (rnd() - 0.5) * 26,
        size: rnd() < 0.25 ? 3 : 2,
      });
    }
  }

  function launch(targetX, targetY, hue, payload) {
    shells.push({
      x: targetX + (rnd() - 0.5) * W * 0.1,
      y: H + 6,
      tx: targetX, ty: targetY,
      t: 0, dur: 0.85 + rnd() * 0.35,
      hue, payload: payload || null,
    });
  }

  /* sample the glyph shapes of a word into a cloud of points */
  function samplePoints(text, boxW, boxH) {
    const c = U.makeCanvas(boxW, boxH);
    const g = c.getContext('2d', { willReadFrequently: true });
    let size = Math.floor(boxH * 0.9);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    // shrink until it fits the width
    for (;;) {
      g.font = 'bold ' + size + 'px ' + MK.Mosaic.FONT_STACK;
      if (g.measureText(text).width <= boxW * 0.94 || size <= 10) break;
      size -= 2;
    }
    g.clearRect(0, 0, boxW, boxH);
    g.fillStyle = '#fff';
    g.fillText(text, boxW / 2, boxH / 2);
    const d = g.getImageData(0, 0, boxW, boxH).data;
    const step = Math.max(2, Math.round(size / 22));
    const pts = [];
    for (let y = 0; y < boxH; y += step) {
      for (let x = 0; x < boxW; x += step) {
        if (d[(y * boxW + x) * 4 + 3] > 140) pts.push([x, y]);
      }
    }
    return pts;
  }

  function bakeEndCard() {
    if (!santa) return;
    endCard = U.makeCanvas(W, H);
    const g = U.ctxOf(endCard, false), maxWidth = W * .86;
    let size = Math.round(H * .23);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (;;) {
      g.font = 'bold ' + size + 'px ' + MK.Mosaic.FONT_STACK;
      if (g.measureText(santa.text).width <= maxWidth || size <= 8) break;
      size--;
    }
    const width = g.measureText(santa.text).width, y = Math.round(H * .48);
    endBounds = {left: (W - width) / 2, right: (W + width) / 2, width, y};
    // A solid, readable pixel-font word, rather than disconnected exploding dots.
    g.fillStyle = '#805b46'; g.fillText(santa.text, W / 2 + 1, y + 2);
    g.fillStyle = '#ffe4a3'; g.fillText(santa.text, W / 2, y + 1);
    g.fillStyle = '#fff4d4'; g.fillText(santa.text, W / 2, y);
  }
  function santaPose() {
    return santa ? MK.Santa.sample(lastClock - santa.start, W, H, santa.reducedMotion) : null;
  }
  function drawSantaFinale(g) {
    if (!santa || !endCard) return;
    const elapsed = lastClock - santa.start, pose = santaPose();
    if (elapsed < 0) return;
    const reveal = U.clamp(pose.revealX, 0, W);
    // The reveal uses the SAME geometry as the sleigh, even after a resize.
    if (reveal > 0) {
      g.save(); g.beginPath(); g.rect(0, 0, reveal, H); g.clip();
      g.drawImage(endCard, 0, 0); g.restore();
    }
    if (pose.visible && !santa.reducedMotion) {
      const rng = U.mulberry32(0xdec25);
      for (let i = 0; i < 54; i++) {
        const age = (elapsed * .85 + rng()) % 1;
        const x = pose.revealX - age * 52 * pose.scale;
        const y = pose.y + 2 * pose.scale + age * 20 * pose.scale + Math.sin(age * 8 + i) * 3 * pose.scale;
        if (x < 0 || x > W) continue;
        g.globalAlpha = (1 - age) * .85;
        px(g, x, y, 1, 1, i % 3 ? '#ffe1a0' : '#fff7df');
        if (i % 9 === 0) {
          px(g, x - 1, y, 3, 1, '#ffe1a0'); px(g, x, y - 1, 1, 3, '#fff3c7');
        }
      }
      g.globalAlpha = 1;
    }
    // High-resolution Santa is composited after upscaling the pixel scenery.
  }

  const api = {
    resize(cssW, cssH) {
      S = U.clamp(Math.round(cssH / 190), 2, 10);
      W = Math.ceil(cssW / S);
      H = Math.ceil(cssH / S);
      live = U.makeCanvas(W, H);
      lctx = U.ctxOf(live, false);
      rnd = U.mulberry32(0x5217);
      bake();
      bakeEndCard(); // preserve flight time, reveal position and the once-only voice cue
    },

    reset() {
      shells.length = 0;
      sparks.length = 0;
      textPending = [];
      santa = null; endCard = null; endBounds = null; lastClock = 0;
      MK.Audio.stopSanta();
    },

    santaFinale(text, start, opts = {}) {
      MK.Audio.stopSanta();
      textPending = []; // no older text rockets may write ahead of the sleigh
      santa = {text, start, reducedMotion: !!opts.reducedMotion, soundCued: false};
      bakeEndCard();
    },
    get santaActive() { return !!santa && !santaPose().complete; },
    get santaDone() { return !!santa && santaPose().complete; },

    /** schedule the word, written left to right by successive shells */
    writeText(text, delay) {
      const boxW = Math.round(W * 0.86), boxH = Math.round(H * 0.30);
      const pts = samplePoints(text, boxW, boxH);
      const offX = Math.round((W - boxW) / 2), offY = Math.round(H * 0.24);

      const GROUPS = 5;
      const buckets = [];
      for (let i = 0; i < GROUPS; i++) buckets.push([]);
      for (const p of pts) buckets[Math.min(GROUPS - 1, Math.floor((p[0] / boxW) * GROUPS))].push(p);

      buckets.forEach((b, i) => {
        if (!b.length) return;
        let sx = 0, sy = 0;
        for (const p of b) { sx += p[0]; sy += p[1]; }
        textPending.push({
          at: (delay || 0) + i * 0.55,
          x: offX + sx / b.length,
          y: offY + sy / b.length,
          hue: HUES[i % HUES.length],
          pts: b.map(p => [offX + p[0], offY + p[1]]),
        });
      });
    },

    ambient() {
      launch(W * (0.12 + rnd() * 0.76), H * (0.16 + rnd() * 0.34),
        HUES[(rnd() * HUES.length) | 0], null);
    },

    update(dt, clock) {
      lastClock = clock;
      if (santa) {
        const pose = santaPose();
        if (pose.entered && !pose.complete && !santa.soundCued) {
          santa.soundCued = true;
          MK.Audio.santaHoHoHo();
        }
      }
      // due text shells
      for (let i = textPending.length - 1; i >= 0; i--) {
        if (clock >= textPending[i].at) {
          const p = textPending[i];
          launch(p.x, p.y, p.hue, p.pts);
          textPending.splice(i, 1);
        }
      }

      for (let i = shells.length - 1; i >= 0; i--) {
        const s = shells[i];
        s.t += dt;
        const k = U.clamp(s.t / s.dur, 0, 1);
        s.x = U.lerp(s.x, s.tx, Math.min(1, dt * 3));
        s.y = U.lerp(H + 6, s.ty, U.ease.outQuad(k));
        if (k >= 1) {
          MK.Audio.boom();
          if (s.payload) {
            for (const p of s.payload) {
              const a = rnd() * U.TAU, v = 40 + rnd() * 90;
              addSpark(s.x, s.y, {
                vx: Math.cos(a) * v, vy: Math.sin(a) * v,
                tx: p[0], ty: p[1],
                // the word is the last thing anyone sees: it stays lit
                life: 900, hold: 1,
                dur: 0.55 + rnd() * 0.3,
                hue: s.hue + (rnd() - 0.5) * 20,
                size: rnd() < 0.3 ? 3 : 2, grav: 0,
              });
            }
          } else {
            burst(s.x, s.y, s.hue, 46, 120);
          }
          shells.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life -= dt; p.t += dt;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        if (p.tx !== undefined) {
          // homing sparks settle onto their letter, then drift a little
          const k = U.clamp(p.t / p.dur, 0, 1);
          const e = U.ease.outCubic(k);
          const fx = p.sx + p.vx * p.dur * 0.35, fy = p.sy + p.vy * p.dur * 0.35;
          p.x = U.lerp(fx, p.tx, e);
          p.y = U.lerp(fy, p.ty, e);
          if (k >= 1) {
            // settled on the letter: just a slow shimmer in place
            p.x = p.tx + Math.sin(p.t * 1.7 + p.sx) * 0.5;
            p.y = p.ty + Math.cos(p.t * 1.3 + p.sy) * 0.4;
          }
        } else {
          p.vy += p.grav * dt;
          p.vx -= p.vx * 0.9 * dt;
          p.vy -= p.vy * 0.9 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
      }
    },

    get busy() { return shells.length + sparks.length + textPending.length + (api.santaActive ? 1 : 0); },

    get sceneInfo() {
      const p = santaPose();
      return {theme:'dark-gothic',snowflakes:snow.length,bats:20,ravens:6,clock:lastClock,
        santa: p ? {active: !p.complete, visible: p.visible, progress: p.progress,
          revealed: U.clamp((p.revealX - endBounds.left) / endBounds.width, 0, 1),
          complete:p.complete, soundCued:santa.soundCued, tailX:p.revealX / W,
          textLeft:endBounds.left / W, textRight:endBounds.right / W} : null};
    },

    draw(ctx, t, alpha, opts={}) {
      if (alpha <= 0.005) return;
      const g = lctx;
      g.clearRect(0, 0, W, H);
      g.drawImage(base, 0, 0);

      for (const s of stars) {
        g.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 2 + s.p));
        px(g, s.x, s.y, s.s, s.s, '#fff6d8');
      }
      g.globalAlpha = 1;

      MK.Noel.drawSnow(g,t,snow,W,H,opts.reducedMotion);
      MK.Gothic.flock(g,t,W,H,opts.reducedMotion);

      for (const s of shells) {
        px(g, s.x, s.y, 2, 3, '#fff2c0');
        g.globalAlpha = 0.5;
        px(g, s.x, s.y + 3, 1, 4, 'hsl(' + s.hue + ',100%,70%)');
        g.globalAlpha = 1;
      }

      for (const p of sparks) {
        const k = p.life / p.max;
        const a = p.hold
          ? U.clamp(p.life / 1.2, 0, 1) * (0.72 + 0.28 * Math.sin(p.t * 3 + p.sx))
          : (k > 0.65 ? 1 : k / 0.65);
        g.globalAlpha = a;
        const light = 62 + 30 * a;
        px(g, p.x, p.y, p.size, p.size, 'hsl(' + p.hue + ',100%,' + light + '%)');
        if (p.size > 2) px(g, p.x, p.y, 1, 1, '#ffffff');
      }
      g.globalAlpha = 1;

      drawSantaFinale(g);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(live, 0, 0, W, H, 0, 0, W * S, H * S);
      if(santa){ctx.scale(S,S);MK.Santa.draw(ctx,lastClock-santa.start,W,H,santa.reducedMotion);}
      ctx.restore();
    },
  };
  return api;
})();
