/* Pack the six Thảo Nguyên poses from the generated transparent 3x2 sheet.
   All poses share a fixed canvas, centre and foot baseline to avoid jumps. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {decode, encode} = require('./png');
const ROOT = path.resolve(__dirname, '..');
const src = decode(fs.readFileSync(path.join(ROOT, 'assets/chibi-sheet.png')));
const A = 90, COLS = 3, BODY_H = 210, FRAME_H = 218, BASELINE = 214, PAD = 2;
const names = ['idle0', 'idle1', 'idle2', 'walk0', 'walk1', 'bouquet'];

function rowBands() {
  const rows = new Uint32Array(src.height);
  for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) {
    if (src.data[(y * src.width + x) * 4 + 3] > A) rows[y]++;
  }
  const bands = []; let start = -1;
  for (let y = 0; y <= src.height; y++) {
    const ink = rows[y] > 3;
    if (ink && start < 0) start = y;
    if (!ink && start >= 0) { if (y - start > 50) bands.push({y: start, h: y - start}); start = -1; }
  }
  if (bands.length !== 2) throw new Error('Expected exactly two separated sprite rows; inspect the generated sheet.');
  return bands;
}
function bounds(rect) {
  let x0 = rect.x + rect.w, y0 = rect.y + rect.h, x1 = -1, y1 = -1;
  for (let y = rect.y; y < rect.y + rect.h; y++) for (let x = rect.x; x < rect.x + rect.w; x++) {
    if (src.data[(y * src.width + x) * 4 + 3] <= A) continue;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < x0 || y1 < y0) throw new Error('Empty pose in generated sheet');
  return {x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1};
}
const rows = rowBands();
const poses = names.map((name, i) => {
  const col = i % COLS, row = rows[Math.floor(i / COLS)];
  const x = Math.round(col * src.width / COLS), right = Math.round((col + 1) * src.width / COLS);
  const box = bounds({x, y: row.y, w: right - x, h: row.h});
  return {name, box, width: Math.round(box.w * BODY_H / box.h)};
});
// 112 px fits a slim outfit; a full lace skirt may need a wider (shared) frame.
const FRAME_W = Math.max(112, 2 * Math.ceil((Math.max(...poses.map(p => p.width)) + 8) / 2));
if (FRAME_W > 160) throw new Error('Pose much wider than expected; inspect proportions before packing.');
const width = PAD + names.length * (FRAME_W + PAD), height = FRAME_H + PAD * 2;
const out = Buffer.alloc(width * height * 4);
const manifest = {
  version: 2,
  character: 'Thảo Nguyên',
  reference: 'portrait.jpg',
  source: 'chibi-sheet.png',
  width, height,
  frameWidth: FRAME_W, frameHeight: FRAME_H,
  footBaseline: BASELINE,
  anchors: {hand: {x: .5, y: .61}, head: {x: .5, y: .20}},
  frames: {},
};
for (const [i, pose] of poses.entries()) {
  const frameX = PAD + i * (FRAME_W + PAD), frameY = PAD;
  const left = Math.round((FRAME_W - pose.width) / 2), top = BASELINE - BODY_H;
  for (let y = 0; y < BODY_H; y++) for (let x = 0; x < pose.width; x++) {
    const sy = pose.box.y + Math.min(pose.box.h - 1, Math.floor((y + .5) * pose.box.h / BODY_H));
    const sx = pose.box.x + Math.min(pose.box.w - 1, Math.floor((x + .5) * pose.box.w / pose.width));
    const s = (sy * src.width + sx) * 4;
    if (src.data[s + 3] <= A) continue;
    const d = ((frameY + top + y) * width + frameX + left + x) * 4;
    out[d] = src.data[s]; out[d + 1] = src.data[s + 1]; out[d + 2] = src.data[s + 2]; out[d + 3] = 255;
  }
  manifest.frames[pose.name] = {x: frameX, y: frameY, w: FRAME_W, h: FRAME_H};
  console.log(pose.name, 'source', pose.box, 'body', pose.width + 'x' + BODY_H);
}
fs.writeFileSync(path.join(ROOT, 'assets/chibi-frames.png'), encode({width, height, data: out}));
fs.writeFileSync(path.join(ROOT, 'assets/chibi-frames.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Packed ${names.length} matching poses: ${width}x${height}, foot baseline ${BASELINE}.`);
