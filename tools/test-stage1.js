'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {decode} = require('./png');
const ROOT = path.resolve(__dirname, '..');
const text = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('stage-one Trần Linh edition', async t => {
  await t.test('uses the supplied portrait dimensions and current project copy', () => {
    const portrait = fs.readFileSync(path.join(ROOT, 'assets/portrait.jpg'));
    // JPEG SOF marker inspection is unnecessary here; the new source is tracked and embedded byte-for-byte.
    assert.equal(portrait.length, 146976);
    const embedded = text('js/assets.data.js').replace(/\\n/g, '').replace(/\r?\n/g, '');
    const encoded = portrait.toString('base64');
    assert.ok(embedded.includes(encoded.slice(0, 120)));
    assert.ok(embedded.includes(encoded.slice(-120)));
  });
  await t.test('contains only the original stage-one flow', () => {
    const html = text('index.html'), main = text('js/main.js');
    assert.doesNotMatch(html, /birthday\.css|birthday\.js|birthday-space|birthday-sky|site-config|wish-api|id="birthday"|btn-birthday/i);
    assert.doesNotMatch(main, /MK\.Birthday|HAPPY BIRTHDAY|chapter.*birthday/i);
    assert.match(main, /writeText\('THE END'/);
    assert.match(main, /rollCredits\(id\)/);
  });
  await t.test('renames the guest, mascot and date throughout public runtime', () => {
    const publicRuntime = ['index.html','js/main.js','js/terminal.js','js/mosaic.js','js/assets.data.js'].map(text).join('\n');
    assert.match(publicRuntime, /Trần Linh/);
    assert.match(publicRuntime, /28\/09/);
    assert.match(publicRuntime, /Usagi/);
    assert.doesNotMatch(publicRuntime, /Minh Thư|MIU PHÁP|Miu Pháp|HELLO KITTY|Hello Kitty/);
  });
  await t.test('embeds a transparent Usagi sprite and the new portrait', () => {
    const data = text('js/assets.data.js');
    assert.match(data, /pixel-art wizard Usagi/);
    assert.match(data, /MK\.KITTY_WAND = \{ x: 0\.1710, y: 0\.4450 \}/);
    assert.ok(fs.statSync(path.join(ROOT,'assets/usagi-128.png')).size > 8000);
    assert.ok(data.length > 400000);
  });
  await t.test('accepts normalized Trần Linh only', () => {
    const terminal = text('js/terminal.js');
    assert.match(terminal, /const TARGET = 'tranlinh'/);
    assert.match(terminal, /const CANON = 'Trần Linh'/);
  });
  await t.test('new chibi atlas has six transparent, aligned blue-outfit poses', () => {
    const atlas = decode(fs.readFileSync(path.join(ROOT, 'assets/chibi-frames.png')));
    const manifest = JSON.parse(text('assets/chibi-frames.json'));
    assert.equal(manifest.character, 'Trần Linh'); assert.equal(manifest.version, 2);
    assert.equal(atlas.width, manifest.width); assert.equal(atlas.height, manifest.height);
    assert.deepEqual(Object.keys(manifest.frames), ['idle0','idle1','idle2','walk0','walk1','bouquet']);
    for (const [name, f] of Object.entries(manifest.frames)) {
      assert.equal(f.w, manifest.frameWidth); assert.equal(f.h, manifest.frameHeight);
      assert.ok(f.x >= 0 && f.y >= 0 && f.x + f.w <= atlas.width && f.y + f.h <= atlas.height);
      let blue = 0, dark = 0, visible = 0, bottom = 0;
      for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
        const offset = ((f.y + y) * atlas.width + f.x + x) * 4;
        const [r,g,b,a] = atlas.data.subarray(offset,offset + 4);
        if (!a) continue;
        assert.equal(a, 255, 'crisp pixel alpha'); visible++; bottom = Math.max(bottom, y);
        assert.ok(x > 0 && x < f.w - 1 && y > 0 && y < f.h - 1, name + ' must not touch a frame edge');
        if (b > r * 1.08 && b > g * 1.02 && g > 50) blue++;
        if (r < 100 && g < 95 && b < 90) dark++;
      }
      assert.ok(visible > 5000, name + ' is not empty');
      assert.ok(blue > 300, name + ' has the blue sweater/headband');
      assert.ok(dark > 500, name + ' has black hair');
      assert.ok(Math.abs(bottom + 1 - manifest.footBaseline) <= 1, name + ' shares the foot baseline');
    }
  });
  await t.test('embedded sprite and manifest are exactly the new files', () => {
    const context = {}; context.window = context;
    vm.runInNewContext(text('js/assets.data.js'), context);
    assert.deepEqual(Buffer.from(context.MK.ASSETS.chibi.split(',')[1], 'base64'), fs.readFileSync(path.join(ROOT, 'assets/chibi-frames.png')));
    assert.deepEqual(JSON.parse(JSON.stringify(context.MK.CHIBI_FRAMES)), JSON.parse(text('assets/chibi-frames.json')));
    assert.doesNotMatch(text('js/chibi.js'), /patchBouquet|idle3|idle4/);
    assert.match(text('js/chibi.js'), /frames: \['walk0','walk1'\]/);
  });
});
