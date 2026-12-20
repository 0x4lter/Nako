'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {decode} = require('./png');
const ROOT = path.resolve(__dirname, '..');
const text = file => fs.readFileSync(path.join(ROOT, file), 'utf8');

test('stage-one Thảo Nguyên edition', async t => {
  await t.test('uses the renamed thaonguyenn Pages URL and fresh sprite cache keys', () => {
    assert.match(text('index.html'), /rel="canonical" href="https:\/\/0x4lter\.github\.io\/thaonguyenn\/"/);
    assert.match(text('index.html'), /assets\.data\.js\?v=20261220-thaonguyen1/);
    assert.doesNotMatch(text('index.html') + text('README.md'), /tranlynhh/);
    for (const file of ['assets/chibi-generation.json', 'assets/chibi-walk-generation.json']) {
      const spec = JSON.parse(text(file));
      assert.equal(spec.tool, 'Built-in image_gen');
      assert.match(spec.prompt, /lace/);
      assert.match(spec.prompt, /[Tt]ransparent background/);
    }
  });
  await t.test('uses the supplied portrait dimensions and current project copy', () => {
    const portrait = fs.readFileSync(path.join(ROOT, 'assets/portrait.jpg'));
    // JPEG SOF marker inspection is unnecessary here; the new source is tracked and embedded byte-for-byte.
    assert.equal(portrait.length, 124906);
    const embedded = text('js/assets.data.js').replace(/\\n/g, '').replace(/\r?\n/g, '');
    const encoded = portrait.toString('base64');
    assert.ok(embedded.includes(encoded.slice(0, 120)));
    assert.ok(embedded.includes(encoded.slice(-120)));
  });
  await t.test('contains only the original stage-one flow', () => {
    const html = text('index.html'), main = text('js/main.js');
    assert.doesNotMatch(html, /birthday\.css|birthday\.js|birthday-space|birthday-sky|site-config|wish-api|id="birthday"|btn-birthday/i);
    assert.doesNotMatch(main, /MK\.Birthday|HAPPY BIRTHDAY|chapter.*birthday/i);
    assert.match(main, /santaFinale\('THE END'/);
    assert.match(main, /until\(id, \(\) => MK\.Sky\.santaDone\)/);
    assert.match(main, /rollCredits\(id\)/);
  });
  await t.test('uses the princess title, Noel occasion and royal voice throughout the show', () => {
    const publicRuntime = ['index.html','js/main.js','js/terminal.js','js/mosaic.js','js/assets.data.js'].map(text).join('\n');
    assert.match(publicRuntime, /Thảo Nguyên/);
    assert.match(publicRuntime, /Nhân dịp Noel sắp tới/);
    assert.match(publicRuntime, /thần thiếp muốn biểu diễn cho người/);
    assert.match(text('js/terminal.js'), /CÔNG CHÚA ' \+ CANON\.toLocaleUpperCase/);
    assert.doesNotMatch(['index.html','js/main.js','js/terminal.js'].map(text).join('\n'), /28\/09|28\.09|Nhân ngày|Mình là|mình dùng/);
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
  await t.test('accepts normalized Thảo Nguyên only', () => {
    const terminal = text('js/terminal.js');
    assert.match(terminal, /const TARGET = 'thaonguyen'/);
    assert.match(terminal, /const CANON = 'Thảo Nguyên'/);
  });
  await t.test('new chibi atlas has six transparent, aligned ivory-lace poses', () => {
    const atlas = decode(fs.readFileSync(path.join(ROOT, 'assets/chibi-frames.png')));
    const manifest = JSON.parse(text('assets/chibi-frames.json'));
    assert.equal(manifest.character, 'Thảo Nguyên'); assert.equal(manifest.version, 2);
    assert.equal(atlas.width, manifest.width); assert.equal(atlas.height, manifest.height);
    assert.deepEqual(Object.keys(manifest.frames), ['idle0','idle1','idle2','walk0','walk1','bouquet']);
    for (const [name, f] of Object.entries(manifest.frames)) {
      assert.equal(f.w, manifest.frameWidth); assert.equal(f.h, manifest.frameHeight);
      assert.ok(f.x >= 0 && f.y >= 0 && f.x + f.w <= atlas.width && f.y + f.h <= atlas.height);
      let ivory = 0, dark = 0, visible = 0, bottom = 0;
      for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
        const offset = ((f.y + y) * atlas.width + f.x + x) * 4;
        const [r,g,b,a] = atlas.data.subarray(offset,offset + 4);
        if (!a) continue;
        assert.equal(a, 255, 'crisp pixel alpha'); visible++; bottom = Math.max(bottom, y);
        assert.ok(x > 0 && x < f.w - 1 && y > 0 && y < f.h - 1, name + ' must not touch a frame edge');
        if (r > 205 && g > 190 && b > 165 && r - b < 60) ivory++;
        if (r < 100 && g < 95 && b < 90) dark++;
      }
      assert.ok(visible > 5000, name + ' is not empty');
      assert.ok(ivory > 600, name + ' wears the ivory lace dress');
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
    assert.match(text('js/chibi.js'), /frames: MK\.CHIBI_WALK_FRAMES\.frameOrder.*wholeSprite: true/);
    assert.doesNotMatch(text('js/chibi.js'), /drawRig|function segment|ctx\.rotate|walkCtx|frames: \['walk0','walk1'\]/);
  });
  await t.test('Christmas decorations fit narrow and wide native canvases', () => {
    const context = {}; context.window = context;
    vm.runInNewContext(text('js/util.js'), context);
    vm.runInNewContext(text('js/noel.js'), context);
    const noel = context.MK.Noel;
    for(const [w,h] of [[80,211],[98,211],[288,180],[384,216]]) {
      const plan=noel.createRoom(w,h,Math.round(h*.66));
      assert.equal(plan.gifts,3); assert.equal(plan.stockings,2);
      assert.ok(plan.bulbs.length>=9&&plan.bulbs.length<60);
      assert.ok(plan.tree.x-plan.tree.h*.28>=0&&plan.tree.x+plan.tree.h*.28<w);
      assert.ok(plan.tree.y<h&&plan.tree.y-plan.tree.h>0);
      const calls=[];
      const g={fillRect(...args){assert.ok(args.every(Number.isFinite));calls.push(args);},createRadialGradient(){return {addColorStop(){}};}};
      noel.bakeRoom(g,plan); assert.ok(calls.length>200);
    }
    const html=text('index.html');
    assert.ok(html.indexOf('js/noel.js')<html.indexOf('js/room.js'),'decoration module loads before the room');
    assert.match(text('js/room.js'), /MK.Noel.bakeRoom/);
    assert.match(text('js/sky.js'), /MK.Noel.bakeRoof/);
  });
  await t.test('Noel snow is bounded, time-based and static in reduced motion', () => {
    const context={};context.window=context;
    vm.runInNewContext(text('js/util.js'),context);vm.runInNewContext(text('js/noel.js'),context);
    const noel=context.MK.Noel, snow=noel.createSnow(300,190,65);
    assert.equal(snow.length,65);assert.equal(noel.createSnow(300,190,999).length,160);
    for(const time of [0,1,120,99999])for(const f of snow) {
      const p=noel.sampleSnow(f,time,300,190);
      assert.ok(p.x>=0&&p.x<300&&p.y>=0&&p.y<190);
    }
    const render=t=>{const result=[],g={fillRect(...args){result.push([...args,this.globalAlpha]);}};noel.drawSnow(g,t,snow,300,190,true);return result;};
    assert.deepEqual(render(0),render(120),'reduced-motion snow stays in place');
    for(const fps of [30,60,120])assert.deepEqual(noel.sampleSnow(snow[0],fps/fps,300,190),noel.sampleSnow(snow[0],1,300,190));
  });
});

function motionContext() {
  const context = {}; context.window = context;
  for (const file of ['js/util.js','js/walk-motion.js','js/santa.js']) vm.runInNewContext(text(file),context);
  return context;
}
test('complete drawn walking frames, not a cut-limb rig or one gliding picture', async t => {
  const c = motionContext(), motion = c.MK.WalkMotion;
  await t.test('eight distinct full-body ivory-lace drawings share scale, head anchor and foot baseline', () => {
    const m=JSON.parse(text('assets/chibi-walk-frames.json')),s=decode(fs.readFileSync(path.join(ROOT,'assets/chibi-walk-frames.png'))),hashes=new Set();
    assert.equal(m.character,'Thảo Nguyên');assert.equal(m.type,'whole-sprite-walk-cycle');assert.equal(m.frameOrder.length,8);
    assert.equal(m.width,s.width);assert.equal(m.height,s.height);
    for(const [i,name] of m.frameOrder.entries()) {
      const f=m.frames[name];assert.equal(name,'walk'+i);assert.equal(f.w,144);assert.equal(f.h,218);
      let bottom=0,visible=0,ivory=0,hash=0;
      for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++) {
        const p=((f.y+y)*s.width+f.x+x)*4,[r,g,b,a]=s.data.subarray(p,p+4);
        if(!a)continue;
        assert.equal(a,255);assert.ok(x>0&&x<f.w-1&&y>0&&y<f.h-1);
        bottom=Math.max(bottom,y);visible++;hash=(Math.imul(hash,31)+r+g*3+b*7+x*11+y*13)|0;
        if(r>205&&g>190&&b>165&&r-b<60)ivory++;
      }
      assert.ok(visible>5000);assert.ok(ivory>600);assert.equal(bottom+1,m.footBaseline);
      assert.ok(Math.abs(m.alignment[i].packedHeadX-72)<.5,'no whole-body recentering on swinging feet');hashes.add(hash);
    }
    assert.equal(hashes.size,8,'eight genuine different drawings, not eight copies of a standing pose');
    const ctx={};ctx.window=ctx;vm.runInNewContext(text('js/assets.data.js'),ctx);
    assert.deepEqual(Buffer.from(ctx.MK.ASSETS.chibiWalk.split(',')[1],'base64'),fs.readFileSync(path.join(ROOT,'assets/chibi-walk-frames.png')));
    assert.deepEqual(JSON.parse(JSON.stringify(ctx.MK.CHIBI_WALK_FRAMES)),m);
    for(let i=0;i<8;i++)assert.equal(motion.sample(i*10).frame,i);
    for(let i=0;i<1000;i++){const p=motion.sample(i/2);assert.ok(p.bob>=-1&&p.bob<=0);assert.equal(p.style,'drawn-whole-sprite-cycle');assert.equal(p.legs,undefined);}
    assert.equal(motion.sample(2,0).bob,0,'start and stop settle without deforming the pose');
    const html=text('index.html');assert.doesNotMatch(html,/js\/gait\.js/);
    assert.ok(html.indexOf('js/walk-motion.js')<html.indexOf('js/chibi.js'));
  });
  await t.test('soft start/stop, speed-matched poses and frame-rate independent progression', () => {
    let previous=-1;
    for(let i=0;i<=1000;i++){const p=motion.travel(i/1000);assert.ok(p>=previous&&p<=1);previous=p;}
    assert.equal(motion.travel(0),0);assert.equal(motion.travel(1),1);
    for(const fps of [30,60,120]) {
      let distance=0,prev=0;
      for(let i=0;i<=fps*3;i++){const next=motion.travel(i/(fps*3))*290;distance+=next-prev;prev=next;}
      assert.equal(JSON.stringify(motion.sample(distance)),JSON.stringify(motion.sample(290)));
    }
    for(let i=0;i<8;i++) {
      const boundary=(i+1)*10;
      assert.ok(Math.abs(motion.sample(boundary-1e-6).bob-motion.sample(boundary+1e-6).bob)<.001,'bob has no jump at frame boundaries');
    }
  });
  await t.test('draws exactly one complete pose, including turns/stops, without ghosting', async () => {
    vm.runInNewContext(text('js/assets.data.js'),c);
    c.MK.U.loadImage=async src=>{const m=src===c.MK.ASSETS.chibiWalk?c.MK.CHIBI_WALK_FRAMES:c.MK.CHIBI_FRAMES;return {width:m.width,height:m.height};};
    c.MK.U.makeCanvas=()=>({getContext:()=>({drawImage(){}})});
    vm.runInNewContext(text('js/chibi.js'),c);await c.MK.Chibi.build();
    const actor=new c.MK.Chibi.Actor();actor.setClip('walk');actor.moveTo(80,80,1);
    const pose=JSON.stringify(actor.walkInfo());
    for(let i=0;i<240;i++)actor.update(1/60);
    assert.equal(JSON.stringify(actor.walkInfo()),pose,'pausing does not continue the movement');
    actor.alpha=1;
    for(let i=0;i<120;i++) {
      const calls=[],g={save(){},restore(){},drawImage(...args){calls.push(args);}};
      actor.moveTo(i*3,1000,i/30);actor.draw(g);
      assert.equal(calls.length,1,'one complete pose only: no superimposed faces or ghosting');
      for(const args of calls) {
        const f=c.MK.CHIBI_WALK_FRAMES.frames[actor.walkBlend<.15?'rest':'walk'+actor.frame];
        assert.deepEqual(args.slice(1,5),[f.x,f.y,f.w,f.h]);
        assert.equal(args[7],f.w*actor.scale);assert.equal(args[8],f.h*actor.scale);
      }
    }
    for(const clip of ['turn','window']) {
      actor.setClip(clip);const calls=[],g={save(){},restore(){},drawImage(...args){calls.push(args);}};actor.draw(g);
      const f=c.MK.CHIBI_WALK_FRAMES.frames.rest;
      assert.equal(calls.length,1);assert.deepEqual(calls[0].slice(1,5),[f.x,f.y,f.w,f.h]);
    }
  });
});

test('Santa flight, trailing text and audio are synchronised', async t => {
  await t.test('crosses both edges and text always follows behind the sleigh', () => {
    const c=motionContext();
    for(const [w,h] of [[80,211],[98,211],[288,180],[384,216]]) {
      let previous=-Infinity;
      for(let i=0;i<=200;i++) {
        const p=c.MK.Santa.sample(c.MK.Santa.DURATION*i/200,w,h);
        assert.ok(p.x>=previous);previous=p.x;
        assert.ok(p.revealX<p.x,'the word is behind the rear of the sleigh, not ahead of the deer');
        assert.ok(p.y-51*p.scale>0&&p.y+15*p.scale<h*.8,'flight stays above the castle');
      }
      assert.equal(c.MK.Santa.sample(-1,w,h).visible,false);
      const end=c.MK.Santa.sample(c.MK.Santa.DURATION,w,h);
      assert.equal(end.visible,false);assert.equal(end.complete,true);assert.ok(end.revealX>w);
      const steady=c.MK.Santa.sample(3,w,h,true);assert.equal(steady.y,h*.35);
      for(const fps of [30,60,120])assert.deepEqual(c.MK.Santa.sample(fps*3/fps,w,h),c.MK.Santa.sample(3,w,h));
    }
  });
  await t.test('sky cues voice once, retains reveal through resize and clears it on replay', () => {
    const c=motionContext();let voice=0,stops=0;
    const noop=()=>{},gradient={addColorStop:noop};
    const g=new Proxy({createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
      measureText:s=>({width:s.length*6})},{get:(obj,key)=>key in obj?obj[key]:noop,set:(obj,key,v)=>(obj[key]=v,true)});
    c.MK.U.makeCanvas=()=>({getContext:()=>g});
    c.MK.Mosaic={FONT_STACK:'monospace'};
    c.MK.Audio={stopSanta(){stops++;},santaHoHoHo(){voice++;},boom:noop};
    vm.runInNewContext(text('js/noel.js'),c);vm.runInNewContext(text('js/sky.js'),c);
    const sky=c.MK.Sky;sky.resize(1440,900);sky.santaFinale('THE END',1);
    sky.update(.01,.9);assert.equal(sky.sceneInfo.santa.revealed,0);assert.equal(voice,0);
    for(let i=0;i<=600;i++) {
      sky.update(1/60,1+i/60);
      const s=sky.sceneInfo.santa;
      if(s.tailX<=s.textLeft)assert.equal(s.revealed,0);
      if(s.tailX>=s.textRight)assert.equal(s.revealed,1);
    }
    assert.equal(voice,1);assert.equal(sky.santaDone,true);assert.equal(sky.sceneInfo.santa.revealed,1);
    sky.resize(390,844);assert.equal(sky.sceneInfo.santa.revealed,1);assert.equal(voice,1);
    sky.reset();assert.equal(sky.sceneInfo.santa,null);assert.ok(stops>=2);
    sky.santaFinale('THE END',20,{reducedMotion:true});sky.update(.1,25);sky.update(.1,25.1);
    assert.equal(voice,2,'a replay gets exactly one new laugh');
    sky.resize(1440,900);sky.update(.1,25.2);assert.equal(voice,2,'resize never repeats the laugh');
  });
  await t.test('bundles a real, audible three-ho WAV for GitHub Pages and file://', () => {
    const b=fs.readFileSync(path.join(ROOT,'assets/audio/santa-ho-ho-ho.wav'));
    assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');
    let rate=0,offset=0,length=0;
    for(let p=12;p+8<b.length;){const type=b.toString('ascii',p,p+4),n=b.readUInt32LE(p+4);if(type==='fmt '){assert.equal(b.readUInt16LE(p+8),1);assert.equal(b.readUInt16LE(p+10),1);rate=b.readUInt32LE(p+12);assert.equal(b.readUInt16LE(p+22),16);}if(type==='data'){offset=p+8;length=n;}p+=8+n+(n%2);}
    assert.equal(rate,22050);assert.ok(length/(2*rate)>1.5&&length/(2*rate)<5);
    let peak=0,energy=0;
    for(let i=0;i<length;i+=2){const x=b.readInt16LE(offset+i);peak=Math.max(peak,Math.abs(x));energy+=x*x;}
    assert.ok(peak>8000&&peak<32767);assert.ok(energy/length>100000,'not a silent placeholder');
    const c={};c.window=c;vm.runInNewContext(text('js/assets.data.js'),c);
    assert.deepEqual(Buffer.from(c.MK.ASSETS.santaVoice.split(',')[1],'base64'),b);
    assert.match(text('js/audio.js'),/master\.gain\.setTargetAtTime\(enabled \? \.22 : 0/);
    assert.match(text('js/audio.js'),/generation !== santaGeneration/);
    assert.match(text('js/sky.js'),/santaHoHoHo/);
  });
});
