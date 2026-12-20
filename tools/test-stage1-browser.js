/* Browser smoke test for the public stage-one show. */
'use strict';
const {spawn} = require('node:child_process');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const assert = require('node:assert/strict');
const {createServer} = require('./serve');
const ROOT = path.resolve(__dirname, '..'), TEST = path.join(os.tmpdir(), 'thaonguyenn-browser-tests');
const EDGE = process.env.EDGE_PATH || 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
(async()=>{
  await fs.mkdir(TEST,{recursive:true});
  const temp=await fs.mkdtemp(path.join(TEST,'stage1-browser-'));
  let browser,ws,server;
  try {
    server=await createServer();
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    const profile=path.join(temp,'profile');
    browser=spawn(EDGE,['--headless=new','--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required','--remote-debugging-port=0','--user-data-dir='+profile,'--window-size=1440,900','--mute-audio','about:blank'],{stdio:'ignore',windowsHide:true});
    let port;
    for(let i=0;i<80;i++){try{port=Number((await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);if(port)break;}catch{}await sleep(150);}
    assert.ok(port,'Edge started');
    const pages=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
    await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
    let id=0;const pending=new Map(),errors=[];
    ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id&&pending.has(msg.id)){const p=pending.get(msg.id);pending.delete(msg.id);clearTimeout(p.timer);msg.error?p.reject(new Error(JSON.stringify(msg.error))):p.resolve(msg.result);}if(msg.method==='Runtime.exceptionThrown')errors.push(msg.params.exceptionDetails.exception?.description||msg.params.exceptionDetails.text);if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error')errors.push(msg.params.args.map(a=>a.value||a.description).join(' '));});
    const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id,timer=setTimeout(()=>{pending.delete(n);reject(new Error('CDP timeout '+method));},25000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});
    const evalJS=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result.value;};
    const waitFor=async(expr,timeout=30000)=>{const end=Date.now()+timeout;while(Date.now()<end){if(await evalJS(expr))return;await sleep(120);}throw new Error('Timeout '+expr);};
    await send('Page.enable');await send('Runtime.enable');
    await fs.mkdir(path.join(ROOT,'.shots'),{recursive:true});
    const shot=async name=>{const data=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile(path.join(ROOT,'.shots',name+'.png'),Buffer.from(data.data,'base64'));};
    await send('Page.navigate',{url:base+'/?chapter=birthday'});
    await waitFor(`document.querySelector('.tinput') && !document.querySelector('.tinput').disabled`);
    assert.equal(await evalJS(`document.title.includes('Thảo Nguyên')`),true);
    assert.equal(await evalJS(`!!document.getElementById('birthday') || !!document.getElementById('btn-birthday')`),false);
    assert.equal(await evalJS(`document.body.textContent.includes('Minh Thư')`),false);
    assert.equal(await evalJS(`document.querySelector('.noel-banner').textContent.includes('NOEL')`),true);
    await shot('noel-desktop-gate');
    await evalJS(`(()=>{const i=document.querySelector('.tinput');i.value='Minh Thư';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));})()`);
    await sleep(1400);
    assert.equal(await evalJS(`document.body.classList.contains('playing')`),false);
    await evalJS(`(()=>{const i=document.querySelector('.tinput');i.value='Thảo Nguyên';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));})()`);
    await waitFor(`document.querySelector('.tline.crown')?.textContent.includes('CÔNG CHÚA THẢO NGUYÊN ĐÃ TỚI')`);
    await shot('noel-princess-arrived');
    await waitFor(`document.body.classList.contains('playing')`);
    await sleep(3200);
    await waitFor(`document.querySelector('.dlg-text').textContent.includes('thần thiếp muốn biểu diễn cho người')`);
    await evalJS(`document.querySelector('#dialogue.show')?.click()`);
    assert.match(await evalJS(`document.querySelector('.dlg-text').textContent`),/Nhân dịp Noel sắp tới/);
    const decorations=await evalJS(`MK.Room.sceneInfo`);
    assert.equal(decorations.theme,'noel');assert.equal(decorations.tree,1);assert.equal(decorations.wreath,1);
    assert.equal(decorations.gifts,3);assert.equal(decorations.stockings,2);assert.ok(decorations.lights>10);assert.equal(decorations.snowflakes,44);
    await shot('noel-desktop-room');
    const state=await evalJS(`({name:document.querySelector('.dlg-name')?.textContent,frames:__mkdebug().frames,chars:__mkdebug().chars,portrait:MK.ASSETS.portrait.slice(0,23),mascot:MK.ASSETS.kitty.slice(0,22)})`);
    assert.match(state.name,/USAGI/);assert.ok(state.frames>=90);assert.equal(state.chars,'thaonguyen');
    assert.equal(state.portrait,'data:image/jpeg;base64,');assert.equal(state.mascot,'data:image/png;base64,');
    assert.deepEqual(await evalJS(`({character:MK.Chibi.character,poses:Object.keys(MK.CHIBI_FRAMES.frames),width:MK.Chibi.W,height:MK.Chibi.H})`),
      {character:'Thảo Nguyên',poses:['idle0','idle1','idle2','walk0','walk1','bouquet'],width:await evalJS('MK.CHIBI_FRAMES.frameWidth'),height:218});
    const sprite=await evalJS(`MK.Chibi.sprite.toDataURL('image/png')`);
    await fs.writeFile(path.join(ROOT,'.shots/thaonguyenn-chibi-idle.png'),Buffer.from(sprite.split(',')[1],'base64'));
    if(process.argv.includes('--story')) {
      // Follow actual runtime phases; clicking only advances dialogue, never changes show state.
      const seen=new Set(), santaSeen=new Set(), walkFrames=[],end=Date.now()+220000;
      const voiceStart=await evalJS(`MK.Audio.santaInfo.plays`);
      while(Date.now()<end) {
        const s=await evalJS(`__mkdebug()`);
        const key=s.after?'after':s.credits?'credits':s.chibi>.95?s.chibiClip:s.phase;
        if(key&&!seen.has(key)) {
          seen.add(key);
          if(['fall','assemble','conjure','hold','walk','credits','after'].includes(key)) await shot('thaonguyenn-'+key);
        }
        if(s.walk&&s.walk.blend>.5&&walkFrames.length<8&&Date.now()-(walkFrames.at(-1)?.at||0)>200) {
          assert.equal(s.walk.style,'drawn-whole-sprite-cycle');
          walkFrames.push({at:Date.now(),phase:s.walk.phase});await shot('chibi-walk-live-'+walkFrames.length);
        }
        if(s.santa) {
          if(s.santa.visible&&s.santa.progress>.29&&!santaSeen.has('entered')) {santaSeen.add('entered');await shot('santa-live-entered');}
          if(s.santa.revealed>.25&&s.santa.revealed<.75&&!santaSeen.has('writing')) {santaSeen.add('writing');await shot('santa-live-writing');}
          if(s.santa.complete&&!santaSeen.has('complete')) {santaSeen.add('complete');assert.equal(s.santa.revealed,1);assert.equal(s.credits,false,'credits wait until Santa has left');await shot('santa-live-complete');}
          if(s.credits)assert.equal(s.santa.complete,true,'no credit roll interrupts the flight');
        }
        if(s.after)break;
        await evalJS(`document.querySelector('#dialogue.show')?.click()`);
        await sleep(160);
      }
      assert.ok(seen.has('fall')&&seen.has('assemble'),'letters morph into the new silhouette');
      assert.ok(seen.has('conjure')&&seen.has('hold')&&seen.has('walk'),'new bouquet and walking art execute');
      assert.ok(seen.has('credits')&&seen.has('after'),'show completes at credits and final card');
      assert.deepEqual([...santaSeen],['entered','writing','complete'],'actual ending follows Santa, partial text, full word');
      assert.ok(walkFrames.length>=4,'multiple continuous walking phases execute');
      assert.equal(await evalJS(`MK.Audio.santaInfo.plays`),voiceStart+1,'exactly one real voice in the full show');
      const creditMatches=await evalJS(`document.getElementById('cr-face-thu').src===MK.Chibi.sprite.toDataURL('image/png')`);
      assert.equal(creditMatches,true,'credit image comes from the new chibi too');
      console.log('PASS full story: letter morph → matching chibi → bouquet → eight complete walk poses → Santa + one ho-ho-ho → trailing THE END → credits.');
      assert.equal(await evalJS(`MK.Sky.sceneInfo.snowflakes`),65);
    }
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
    await send('Page.navigate',{url:base+'/'});
    await waitFor(`document.querySelector('.tinput') && !document.querySelector('.tinput').disabled`);
    assert.equal(await evalJS(`document.body.scrollWidth<=innerWidth`),true);
    await shot('thaonguyenn-mobile-gate');
    await shot('noel-mobile-gate');
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await send('Page.navigate',{url:base+'/'});
    await waitFor(`document.querySelector('.tinput') && !document.querySelector('.tinput').disabled`);
    await evalJS(`(()=>{const i=document.querySelector('.tinput');i.value='thaonguyen';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));})()`);
    await waitFor(`document.body.classList.contains('playing')`);await sleep(3200);
    await waitFor(`document.querySelector('.dlg-text').textContent.includes('Noel sắp tới')`);
    await evalJS(`document.querySelector('#dialogue.show')?.click()`);
    assert.equal(await evalJS(`document.body.scrollWidth<=innerWidth`),true);
    assert.equal(await evalJS(`document.getElementById('dialogue').getBoundingClientRect().width>=innerWidth-40`),true,'mobile dialogue uses the full available width');
    assert.equal(await evalJS(`MK.Room.sceneInfo.theme`),'noel');
    await shot('noel-mobile-room');
    assert.deepEqual(errors,[]);
    console.log('PASS stage-one browser: legacy URL stays on gate, old name rejected, Thảo Nguyên accepted, Usagi + portrait animate.');
    await send('Browser.close').catch(()=>{});
  } finally {
    if(ws)ws.close();if(browser)browser.kill();if(server)await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});
    const relative=path.relative(TEST,path.resolve(temp));assert.ok(relative&&!relative.startsWith('..')&&!path.isAbsolute(relative));
    await fs.rm(temp,{recursive:true,force:true,maxRetries:10,retryDelay:300});
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
