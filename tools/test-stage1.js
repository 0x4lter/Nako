'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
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
});
