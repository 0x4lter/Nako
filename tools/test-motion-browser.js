/* Real-Edge regression: intact whole-sprite movement, Santa and audio. */
'use strict';
const {spawn}=require('node:child_process');
const fs=require('node:fs/promises'),path=require('node:path'),assert=require('node:assert/strict');
const os=require('node:os');
const {createServer}=require('./serve');
const ROOT=path.resolve(__dirname,'..'),TEST=path.join(os.tmpdir(),'Nako-browser-tests'),SHOTS=path.join(ROOT,'.shots');
const EDGE=process.env.EDGE_PATH||'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
  await fs.mkdir(TEST,{recursive:true});await fs.mkdir(SHOTS,{recursive:true});
  const temp=await fs.mkdtemp(path.join(TEST,'motion-browser-'));let browser,ws,server;
  try {
    server=await createServer();await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port,profile=path.join(temp,'profile');
    browser=spawn(EDGE,['--headless=new','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required',
      '--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1440,900','about:blank'],{stdio:'ignore',windowsHide:true});
    let port;
    for(let i=0;i<450;i++){try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);if(port)break;}catch{}await sleep(100);}
    assert.ok(port,'Edge starts');
    const pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
    let id=0;const pending=new Map(),errors=[];
    ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const p=pending.get(msg.id);pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.reject(new Error(JSON.stringify(msg.error))):p.resolve(msg.result);}if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);});
    const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(new Error('CDP timeout '+method));},25000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});
    const js=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;};
    const wait=async expression=>{for(let i=0;i<150;i++){if(await js(expression))return;await sleep(100);}throw new Error('Timeout '+expression);};
    const png=async(name,code)=>{const uri=await js(code);await fs.writeFile(path.join(SHOTS,name+'.png'),Buffer.from(uri.split(',')[1],'base64'));};
    await send('Page.enable');await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    await send('Page.navigate',{url:base+'/'});await wait(`!!window.MK?.Chibi?.sprite && MK.Santa.artReady`);
    assert.equal(await js(`MK.GUIDE.name`),'Tomie');
    assert.equal(await js(`MK.Room.sceneInfo.theme`),'dark-gothic');
    assert.deepEqual(await js(`({bats:MK.Sky.sceneInfo.bats,ravens:MK.Sky.sceneInfo.ravens})`),{bats:20,ravens:6});
    await js(`MK.Audio.unlock()`);await wait(`MK.Audio.santaInfo.loaded`);
    const restDiff=await js(`(async()=>{const m=MK.CHIBI_WALK_FRAMES,w=m.frameWidth,h=m.frameHeight,c=document.createElement('canvas'),d=document.createElement('canvas');c.width=d.width=w;c.height=d.height=h;const a=new MK.Chibi.Actor();a.scale=1;a.alpha=1;a.x=w/2;a.y=h;a.setClip('walk');a.draw(c.getContext('2d'));const im=await MK.U.loadImage(MK.ASSETS.chibiWalk),f=m.frames.rest;d.getContext('2d').drawImage(im,f.x,f.y,w,h,0,0,w,h);const x=c.getContext('2d').getImageData(0,0,w,h).data,y=d.getContext('2d').getImageData(0,0,w,h).data;let diff=0;for(let i=0;i<x.length;i++)if(x[i]!==y[i])diff++;return diff;})()`);
    assert.equal(restDiff,0,'movement starts/stops on the matching planted-feet pose, not an overlaid or floating leg');
    const distortedFrames=await js(`(async()=>{const m=MK.CHIBI_WALK_FRAMES,w=m.frameWidth,h=m.frameHeight,c=document.createElement('canvas'),d=document.createElement('canvas');c.width=d.width=w;c.height=d.height=h;const g=c.getContext('2d'),dg=d.getContext('2d'),im=await MK.U.loadImage(MK.ASSETS.chibiWalk);let failures=0;for(let frame=0;frame<90;frame++){const a=new MK.Chibi.Actor();a.scale=1;a.alpha=1;a.x=w/2;a.setClip('walk');a.walkDistance=frame*80/90;a.walkBlend=1;a.frame=a.walkInfo().frame;a.y=h-a.walkInfo().bob;g.clearRect(0,0,w,h);a.draw(g);const f=m.frames['walk'+a.frame];dg.clearRect(0,0,w,h);dg.drawImage(im,f.x,f.y,w,h,0,0,w,h);const expected=dg.getImageData(0,0,w,h).data,actual=g.getImageData(0,0,w,h).data;for(let i=0;i<actual.length;i++)if(actual[i]!==expected[i]){failures++;break;}}return failures;})()`);
    assert.equal(distortedFrames,0,'all 90 normalised frames exactly match their complete source drawing');
    const direct=await fetch(base+'/assets/audio/santa-ho-ho-ho.wav');
    assert.equal(direct.headers.get('content-type'),'audio/wav');
    assert.deepEqual(Buffer.from(await direct.arrayBuffer()),await fs.readFile(path.join(ROOT,'assets/audio/santa-ho-ho-ho.wav')));
    await png('chibi-drawn-walk-cycle',`(()=>{const c=document.createElement('canvas');c.width=1440;c.height=580;const g=c.getContext('2d');g.fillStyle='#130c24';g.fillRect(0,0,c.width,c.height);g.fillStyle='#d0b187';g.font='20px monospace';g.fillText('8 complete walking poses / real heel-to-toe changes / no cut limbs',28,48);g.fillStyle='#4a3b55';g.fillRect(20,476,1400,1);for(let i=0;i<8;i++){const a=new MK.Chibi.Actor();a.alpha=1;a.scale=1.4;a.x=90+i*180;a.y=480;a.setClip('walk');a.walkDistance=i*10;a.walkBlend=1;a.frame=i;a.draw(g);g.fillStyle='#d0b187';g.font='17px monospace';g.fillText(''+(i+1),a.x-5,520);}return c.toDataURL();})()`);
    // Same face/flowers at all phases. Native canvas pixels, not generated art.
    assert.equal(await js(`(()=>{const a=new MK.Chibi.Actor();a.setClip('walk');a.moveTo(90,100,1);const p=JSON.stringify(a.walkInfo());for(let i=0;i<120;i++)a.update(1/30);return p===JSON.stringify(a.walkInfo());})()`),true);
    if(process.argv.includes('--record')) {
      // A moving comparison, not another still-image-only visual check.
      const {execFileSync}=require('node:child_process');
      const oldURI='data:image/png;base64,'+execFileSync('git',['show','e37a39e:assets/chibi-frames.png'],{cwd:ROOT,maxBuffer:10000000}).toString('base64');
      const oldMap=JSON.parse(execFileSync('git',['show','e37a39e:assets/chibi-frames.json'],{cwd:ROOT,encoding:'utf8'}));
      const video=await js(`(async()=>{
        const old=await MK.U.loadImage(${JSON.stringify(oldURI)}),frames=${JSON.stringify(oldMap.frames)};
        const c=document.createElement('canvas');c.width=960;c.height=800;const g=c.getContext('2d');
        const a=new MK.Chibi.Actor();a.scale=1.3;a.alpha=1;a.x=280;a.y=755;a.setClip('walk');
        const stream=c.captureStream(30),type=MediaRecorder.isTypeSupported('video/webm;codecs=vp9')?'video/webm;codecs=vp9':'video/webm';
        const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:1800000}),chunks=[];
        const stopped=new Promise(resolve=>{recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=resolve;});
        recorder.start();const start=performance.now();
        await new Promise(resolve=>{function render(now){
          const time=(now-start)/1000,t=Math.max(0,time-.6),duration=MK.WalkMotion.duration(375/1.3),p=Math.min(1,t/duration),e=MK.WalkMotion.travel(p),x=280+375*e;
          g.fillStyle='#130c24';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
          g.fillStyle='#d0b187';g.font='22px monospace';g.fillText('Original e37a39e: five whole-sprite beats',32,40);
          g.fillText('Ngoc Anh: 8 complete poses, NO cut-up legs',32,435);
          g.fillStyle='#4a3b55';g.fillRect(25,367,910,1);g.fillRect(25,757,910,1);
          const oldP=Math.min(1,t/3),oldX=280+375*MK.U.ease.inOutCubic(oldP),i=oldP>0&&oldP<1?Math.floor(t*9)%5:0,f=frames['idle'+i],bob=[0,-2,-3,-2,-1][i];
          g.drawImage(old,f.x,f.y,f.w,f.h,Math.round(oldX-f.w*1.3/2),Math.round(365-f.h*1.3+bob*1.3),f.w*1.3,f.h*1.3);
          a.moveTo(x,(655-x),Math.min(t,duration));a.draw(g);
          if(time<5.3)requestAnimationFrame(render);else resolve();
        }requestAnimationFrame(render);});
        recorder.stop();await stopped;stream.getTracks().forEach(track=>track.stop());
        return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob(chunks,{type}));});
      })()`);
      const file=Buffer.from(video.split(',')[1],'base64');assert.ok(file.length>20000);
      await fs.writeFile(path.join(SHOTS,'chibi-drawn-comparison.webm'),file);
      console.log('Recorded original/restored motion comparison:',file.length,'bytes.');
    }
    const voice=await js(`MK.Audio.santaHoHoHo()`);assert.equal(voice,true);
    assert.equal(await js(`MK.Audio.santaInfo.playing`),true);
    await js(`MK.Audio.setEnabled(false)`);assert.equal(await js(`MK.Audio.santaInfo.playing`),false);
    assert.equal(await js(`MK.Audio.santaHoHoHo()`),false,'mute blocks a new voice too');
    await js(`MK.Audio.setEnabled(true);MK.Sky.reset();MK.Sky.resize(1440,900);MK.Sky.santaFinale('THE END',0);`);
    const plays=await js(`MK.Audio.santaInfo.plays`);
    const frame=async(name,time)=>{
      await js(`MK.Sky.update(0,${time})`);
      const info=await js(`MK.Sky.sceneInfo.santa`);
      assert.ok(info.revealed===0||info.tailX>info.textLeft);
      if(info.tailX>=info.textRight)assert.equal(info.revealed,1);
      await png(name,`(()=>{const c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;MK.Sky.draw(c.getContext('2d'),${time},1);return c.toDataURL();})()`);
      return info;
    };
    assert.equal((await frame('santa-desktop-enter',2.9)).revealed,0);
    const mid=await frame('santa-desktop-writing',5.7);assert.ok(mid.revealed>0&&mid.revealed<1);
    await wait(`MK.Audio.santaInfo.plays===${plays+1}`);
    await frame('santa-desktop-pass',7.3);
    const end=await frame('santa-desktop-complete',9.4);assert.equal(end.revealed,1);assert.equal(end.complete,true);
    assert.equal(await js(`MK.Audio.santaInfo.plays`),plays+1);
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await js(`MK.Sky.resize(390,844)`);assert.equal(await js(`MK.Sky.sceneInfo.santa.progress`),1);
    await frame('santa-mobile-complete',9.4);
    assert.equal(await js(`MK.Audio.santaInfo.plays`),plays+1,'resize never repeats the voice');
    await js(`MK.Sky.reset();MK.Sky.santaFinale('THE END',0,{reducedMotion:true})`);
    await frame('santa-mobile-pass',5.7);
    await wait(`MK.Audio.santaInfo.plays===${plays+2}`);
    await js(`MK.Sky.reset()`);assert.equal(await js(`MK.Audio.santaInfo.playing`),false);
    assert.equal(await js(`MK.Sky.sceneInfo.santa`),null);
    const rendered=await js(`(async()=>{const raw=Uint8Array.from(atob(MK.ASSETS.santaVoice.split(',')[1].replace(/\\s/g,'')),c=>c.charCodeAt(0));const off=new OfflineAudioContext(1,22050*4,22050),buf=await off.decodeAudioData(raw.buffer);const src=off.createBufferSource(),gain=off.createGain();src.buffer=buf;src.playbackRate.value=.9;gain.gain.value=.22*2.3;src.connect(gain);gain.connect(off.destination);src.start();const out=await off.startRendering(),d=out.getChannelData(0);let power=0,peak=0;for(const x of d){power+=x*x;peak=Math.max(peak,Math.abs(x));}return {duration:buf.duration,channels:buf.numberOfChannels,rms:Math.sqrt(power/d.length),peak};})()`);
    assert.equal(rendered.channels,1);assert.ok(rendered.rms>.005&&rendered.peak>.1&&rendered.peak<1);
    // File-open delivery also works: all sounds and sprite textures are embedded.
    await send('Page.navigate',{url:'file:///'+ROOT.replace(/\\/g,'/')+'/index.html'});
    await wait(`!!window.MK?.Chibi?.sprite`);await js(`MK.Audio.unlock()`);await wait(`MK.Audio.santaInfo.loaded`);
    assert.equal(await js(`MK.Audio.santaHoHoHo()`),true);await js(`MK.Audio.stopSanta()`);
    assert.deepEqual(errors,[]);
    await fs.writeFile(path.join(SHOTS,'motion-browser-report.json'),JSON.stringify({passed:true,style:'drawn-whole-sprite-cycle',drawnPoses:8,originalReference:'e37a39e',distortedFrames,rendered,desktop:mid,complete:end,voiceCuesPerFlight:1,viewports:[[1440,900],[390,844]],fileOpen:true},null,2));
    console.log('PASS motion: 8 complete walking drawings, 90/90 unmodified frames; Santa + trailing THE END; WAV/mute/replay/resize; desktop, mobile, file://.');
    await send('Browser.close').catch(()=>{});
  } finally {
    if(ws)ws.close();if(browser)browser.kill();if(server)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
    const relative=path.relative(TEST,path.resolve(temp));assert.ok(relative&&!relative.startsWith('..')&&!path.isAbsolute(relative));
    await fs.rm(temp,{recursive:true,force:true,maxRetries:10,retryDelay:300});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
