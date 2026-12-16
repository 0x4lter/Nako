/* Continuous two-bone walk rig. The cycle follows distance, never render FPS. */
window.MK = window.MK || {};
MK.Gait = (function () {
  'use strict';
  const U = MK.U;
  const STRIDE = 48, HIP_Y = 147, ANKLE_Y = 205, THIGH = 31, SHIN = 27;
  const fract = n => n - Math.floor(n);

  function knee(hip, ankle, direction) {
    const dx = ankle.x - hip.x, dy = ankle.y - hip.y;
    const distance = Math.max(.001, Math.hypot(dx, dy));
    const d = Math.min(THIGH + SHIN, distance);
    const along = (THIGH * THIGH - SHIN * SHIN + d * d) / (2 * d);
    const bend = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
    return {x: hip.x + dx / distance * along + dy / distance * bend * direction,
      y: hip.y + dy / distance * along - dx / distance * bend * direction};
  }

  function sample(distance, blend = 1, direction = 1) {
    blend = U.clamp(blend, 0, 1);
    const phase = fract(distance / STRIDE);
    // Lower the pelvis at heel strike, rise gently at the passing pose.
    const bob = 2.4 * Math.pow(Math.cos(phase * U.TAU), 2) * blend;
    // Centres of the two source trouser strips. At blend=0 every pixel maps
    // exactly back to the unmodified bouquet pose (including the hip seam).
    const legs = [41, 63.5].map((x, i) => {
      const p = fract(phase + i * .5);
      const stance = p < .5, swing = (p - .5) * 2;
      // During stance: world X = root X + 12 - distance. A planted foot
      // therefore stays on the floor while the body moves past it.
      const offset = stance ? 12 - STRIDE * p : U.lerp(-12, 12, U.smooth(0, 1, swing));
      const lift = stance ? 0 : 9 * Math.pow(Math.sin(Math.PI * swing), 2);
      const hip = {x, y: HIP_Y};
      const ankle = {x: x + offset * blend * direction, y: ANKLE_Y - bob - lift * blend};
      return {hip, knee: knee(hip, ankle, direction), ankle, planted: stance, lift: lift * blend};
    });
    return {phase, bob, blend, legs};
  }

  // A long constant-speed middle with soft acceleration/deceleration. Unlike
  // cubic easing, this does not rush the actor through the middle of the room.
  function travel(p, ramp = .18) {
    p = U.clamp(p, 0, 1);
    if (p < ramp) return p * p / (2 * ramp * (1 - ramp));
    if (p > 1 - ramp) return 1 - (1 - p) ** 2 / (2 * ramp * (1 - ramp));
    return (p - ramp / 2) / (1 - ramp);
  }
  return {STRIDE, HIP_Y, ANKLE_Y, THIGH, SHIN, sample, travel};
})();
