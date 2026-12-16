/* The original show's complete-pose approach, now with eight drawn walk poses.
   No limb rig. Whole-frame changes follow distance, and a soft path avoids
   rushing through the middle of the room or cycling feet while stationary. */
window.MK = window.MK || {};
MK.WalkMotion = (function () {
  'use strict';
  const U = MK.U;
  const FPS = 9, STRIDE = 80, BOB = Object.freeze([0, -.5, -1, -.5, 0, -.5, -1, -.5]);
  function sample(distance, blend = 1) {
    const frame = Math.max(0, distance) / STRIDE * BOB.length;
    const index = Math.floor(frame) % BOB.length;
    const fraction = frame - Math.floor(frame);
    // A tiny whole-body lift, not a rotation or a replacement for leg drawings.
    const bob = U.lerp(BOB[index], BOB[(index + 1) % BOB.length], U.smooth(0, 1, fraction));
    return {style: 'drawn-whole-sprite-cycle', phase: (frame % BOB.length) / BOB.length,
      frame: index, bob: bob * U.clamp(blend, 0, 1) || 0, blend: U.clamp(blend, 0, 1)};
  }
  function travel(p) {
    const r = .16;
    p = U.clamp(p, 0, 1);
    if (p < r) return p * p / (2 * r * (1 - r));
    if (p > 1 - r) return 1 - (1 - p) ** 2 / (2 * r * (1 - r));
    return (p - r / 2) / (1 - r);
  }
  function duration(distance) { return U.clamp(distance / (STRIDE * FPS / BOB.length * .84), 2.6, 4.5); }
  return {FPS, STRIDE, BOB, sample, travel, duration};
})();
