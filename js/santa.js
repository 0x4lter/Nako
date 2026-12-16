/* Native pixel-canvas Santa: sleigh, gifts, reins and two flying reindeer.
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
  function polygon(g, points, color) {
    g.fillStyle = color; g.beginPath();
    points.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.closePath(); g.fill();
  }
  function rect(g, x, y, w, h, color) {
    g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function line(g, points, color, width = 1) {
    g.strokeStyle = color; g.lineWidth = width; g.beginPath();
    points.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.stroke();
  }
  function deer(g, x, y, t, lead, reduced) {
    g.save(); g.translate(x, y);
    const phase = reduced ? .4 : t * 7 + (lead ? .8 : 0);
    const bounce = reduced ? 0 : Math.sin(phase * 2) * .55;
    g.translate(0, bounce);
    // Far and near legs alternate, each with a knee and a hoof (no frame flips).
    for (const far of [true, false]) {
      for (const hind of [true, false]) {
        const a = phase + (hind ? Math.PI : 0) + (far ? Math.PI : 0);
        const hx = hind ? 4 : 22, hy = -8;
        const kx = hx + Math.sin(a) * 5 + 2, ky = hy + 7 + Math.cos(a) * 1.5;
        const fx = kx + Math.sin(a + .7) * 7 + 2, fy = ky + 6 - Math.max(0, Math.sin(a)) * 4;
        line(g, [[hx,hy],[kx,ky],[fx,fy]], far ? '#71412e' : '#bd8051', far ? 2 : 3);
        rect(g, fx - 1, fy - 1, 5, 2, '#30223a');
      }
      if (far) {
        polygon(g, [[-2,-15],[4,-20],[21,-19],[28,-13],[23,-6],[5,-6],[-1,-9]], '#9f6340');
        rect(g, 4, -18, 16, 5, '#ca9060');
        polygon(g, [[19,-12],[23,-24],[28,-27],[32,-24],[29,-11],[24,-7]], '#b67a4c');
        polygon(g, [[26,-28],[33,-28],[39,-24],[40,-20],[32,-19],[27,-22]], '#d09a68');
        polygon(g, [[26,-27],[23,-33],[29,-31],[31,-27]], '#d9a878');
        line(g, [[28,-29],[26,-35],[26,-41]], '#e4c191', 1.5);
        line(g, [[26,-35],[21,-38],[20,-41]], '#e4c191', 1.5);
        line(g, [[26,-37],[30,-40],[30,-43]], '#e4c191', 1.5);
        line(g, [[32,-28],[34,-34],[33,-38]], '#e4c191', 1.5);
        line(g, [[34,-34],[38,-37]], '#e4c191', 1.5);
        rect(g, 33, -25, 2, 2, '#221827');
        rect(g, 33, -25, 1, 1, '#fff1d2');
        rect(g, 39, -23, 3, 3, lead ? '#ff6275' : '#4b2e2e');
        if (lead) {
          g.save(); g.globalAlpha = .25;
          rect(g, 37, -25, 7, 7, '#ff7282'); g.restore();
        }
        line(g, [[23,-18],[28,-13],[26,-8]], '#a72e43', 2);
        rect(g, 25, -12, 3, 3, '#ffe1a0');
        polygon(g, [[-1,-14],[-7,-18],[-6,-13],[-1,-10]], '#e6c59b');
      }
    }
    g.restore();
  }
  function sleigh(g, t, reduced) {
    // Sack and presents sit behind Santa, on the same sleigh rather than floating.
    polygon(g, [[0,-12],[-1,-23],[4,-30],[12,-29],[16,-20],[15,-11]], '#2e6a55');
    rect(g, 3, -28, 8, 2, '#e4ba79');
    rect(g, 5, -23, 10, 12, '#a63855'); rect(g, 9, -23, 2, 12, '#f2d49a');
    rect(g, -1, -18, 9, 8, '#e9c781'); rect(g, 2, -18, 2, 8, '#b95062');

    // Santa's boots, red coat, white cuffs, smiling face and generous beard.
    rect(g, 20, -18, 10, 8, '#9d2f42');
    rect(g, 27, -13, 9, 4, '#30243a');
    polygon(g, [[13,-31],[23,-33],[28,-27],[27,-16],[13,-15],[10,-22]], '#d44b58');
    rect(g, 13, -19, 15, 3, '#f7e9cf');
    rect(g, 12, -21, 16, 2, '#40293a'); rect(g, 21, -22, 4, 4, '#e9c26e');
    rect(g, 22, -21, 2, 2, '#49313a');
    line(g, [[25,-28],[31,-24],[36,-24]], '#d84f5a', 5);
    rect(g, 32, -27, 3, 5, '#fff1d9'); rect(g, 35, -26, 4, 4, '#e3ad87');
    const wave = reduced ? 0 : Math.sin(t * 6) * 2;
    line(g, [[12,-28],[7,-32],[6 + wave,-38]], '#cc4453', 4);
    rect(g, 4 + wave, -39, 5, 3, '#fff1d9'); rect(g, 5 + wave, -42, 4, 4, '#f0c19a');
    polygon(g, [[15,-43],[24,-44],[28,-39],[27,-31],[22,-27],[15,-31],[12,-38]], '#fff4df');
    rect(g, 16, -41, 10, 7, '#f0c099');
    rect(g, 18, -39, 2, 1, '#453140'); rect(g, 24, -39, 2, 1, '#453140');
    rect(g, 20, -37, 4, 2, '#df987f');
    rect(g, 16, -36, 5, 2, '#fff9e8'); rect(g, 23, -36, 5, 2, '#fff9e8');
    rect(g, 21, -34, 3, 2, '#98424b');
    rect(g, 18, -32, 7, 2, '#fff9e8');
    polygon(g, [[12,-43],[16,-50],[23,-50],[27,-44],[18,-45],[10,-46]], '#d74b59');
    rect(g, 12, -44, 16, 3, '#fff4df'); rect(g, 7, -48, 5, 5, '#fff4df');

    // Curved front, gold trim and runners keep the silhouette recognisable.
    polygon(g, [[0,-11],[7,-10],[10,-16],[31,-16],[40,-24],[46,-24],[43,-11],[36,-5],[5,-5]], '#9d2f48');
    polygon(g, [[7,-12],[13,-14],[31,-14],[39,-21],[42,-21],[39,-11],[34,-8],[8,-8]], '#cf4d5b');
    line(g, [[0,-12],[7,-11],[11,-17],[31,-17],[40,-25],[46,-25]], '#f1cf87', 2);
    line(g, [[11,-5],[14,1]], '#dcb16c', 2); line(g, [[32,-6],[35,0]], '#dcb16c', 2);
    line(g, [[-2,1],[4,3],[36,3],[44,0],[48,-6]], '#f2d291', 2);
    rect(g, 23, -13, 1, 5, '#ffe7a7'); rect(g, 21, -11, 5, 1, '#ffe7a7');
  }
  function draw(g, elapsed, w, h, reducedMotion = false) {
    const pose = sample(elapsed, w, h, reducedMotion);
    if (!pose.visible) return;
    g.save(); g.translate(pose.x, pose.y); g.scale(pose.scale, pose.scale);
    g.lineCap = 'round'; g.lineJoin = 'round';
    // Slack reins curve from Santa's mitten to both harnesses.
    g.strokeStyle = '#dec28d'; g.lineWidth = .8;
    g.beginPath(); g.moveTo(36,-24); g.quadraticCurveTo(59,-9,99,-22);
    g.moveTo(36,-23); g.quadraticCurveTo(90,-2,150,-23); g.stroke();
    deer(g, 70, -2, elapsed, false, reducedMotion);
    deer(g, 121, -3, elapsed, true, reducedMotion);
    sleigh(g, elapsed, reducedMotion);
    g.restore();
  }
  return {DURATION, WIDTH, layout, sample, draw};
})();
