import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const base=process.env.MOTION_AUDIT_DIR||'.impeccable/review/continuous';
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}}:{}),args:['--no-sandbox']});
const sites=process.env.MOTION_TARGET?[[process.env.MOTION_NAME||'updated',process.env.MOTION_TARGET]]:[['reference','https://swissminimal.framer.website'],['baseline','https://swiss-five-pi.vercel.app']];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
try{
 for(const [name,url] of sites){
  for(const [device,width,height] of [['desktop',1440,960],['mobile',390,844]].filter(([device])=>!process.env.MOTION_DEVICE||device===process.env.MOTION_DEVICE)){
   const dir=path.resolve(base,`${name}-${device}`);mkdirSync(dir,{recursive:true});
   const context=await b.newContext({viewport:{width,height},isMobile:device==='mobile',hasTouch:device==='mobile',reducedMotion:'no-preference'});
   const p=await context.newPage();await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});await p.evaluate(()=>document.fonts.ready);await wait(3800);
   const cdp=await context.newCDPSession(p);
   const first=name==='reference'?'[data-framer-name="Tile Intro"]':'.stack-scene>.panel';
   await p.evaluate(selector=>{
    const node=document.querySelector(selector);const samples=[];let running=true;
    function sample(t){if(!running)return;const s=getComputedStyle(node),m=new DOMMatrixReadOnly(s.transform);samples.push({t,y:scrollY,scale:m.a,translate:m.m42,viewport:innerHeight});requestAnimationFrame(sample);}
    window.__motionAudit={samples,stop:()=>{running=false;}};requestAnimationFrame(sample);
   },first);
   const frames=[];let accepting=true;
   cdp.on('Page.screencastFrame',async event=>{
    void cdp.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
    if(!accepting)return;
    const file=path.join(dir,`frame-${String(frames.length).padStart(5,'0')}.jpg`);
    frames.push({file,timestamp:event.metadata.timestamp,received:Date.now()});writeFileSync(file,Buffer.from(event.data,'base64'));
   });
   await cdp.send('Page.startScreencast',{format:'jpeg',quality:65,maxWidth:device==='desktop'?720:390,maxHeight:device==='desktop'?480:844,everyNthFrame:1});
   await wait(120);const start=Date.now();const events=[];
   async function gesture(distance,speed){events.push({at:Date.now()-start,distance,speed});await cdp.send('Input.synthesizeScrollGesture',{x:Math.round(width*.8),y:Math.round(height*.7),yDistance:distance,speed,gestureSourceType:'mouse',preventFling:true});}
   await gesture(-height*.9,700);await wait(350);
   await gesture(height*.35,1000);await wait(250);
   await gesture(-height*1.65,1200);await wait(450);
   const end=Date.now();accepting=false;await cdp.send('Page.stopScreencast');
   const samples=await p.evaluate(()=>{window.__motionAudit.stop();return window.__motionAudit.samples;});
   const intervals=samples.slice(1).map((s,i)=>s.t-samples[i].t).sort((a,b)=>a-b);
   const changed=samples.slice(1).map((s,i)=>({s,previous:samples[i]})).filter(({s,previous})=>Math.abs(s.y-previous.y)>.1);
   if(changed.length<10)throw Error('Scroll input did not move the page: '+name+' '+device);
   const lag=changed.map(({s})=>Math.abs(s.scale-(1-.35*Math.max(0,Math.min(1,(s.y-20)/s.viewport)))));
   const metrics={frames:frames.length,samples:samples.length,rafP95:intervals[Math.floor(intervals.length*.95)],framesOver25ms:intervals.filter(x=>x>25).length,meanScaleLag:lag.reduce((a,b)=>a+b,0)/lag.length,maxScaleLag:Math.max(...lag),finalY:samples.at(-1)?.y};
   const selected=frames.filter(f=>f.received>=start&&f.received<=end);let list='';
   selected.forEach((f,i)=>{list+=`file '${f.file}'\noption framerate 1000\n`;if(i<selected.length-1)list+=`duration ${Math.max(.001,selected[i+1].timestamp-f.timestamp).toFixed(6)}\n`;});
   writeFileSync(path.join(dir,'frames.txt'),list);writeFileSync(path.join(dir,'audit.json'),JSON.stringify({name,url,device,width,height,start,end,events,metrics,samples,frames},null,2));
   const encode=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',path.join(dir,'frames.txt'),'-vf','fps=60','-fps_mode','cfr','-c:v','libx264','-preset','fast','-crf','23','-profile:v','main','-level:v','4.0','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dir,'scroll.mp4')],{encoding:'utf8'});
   if(encode.status)throw Error(encode.stderr);
   console.log(JSON.stringify({name,device,...metrics}));await context.close();
  }
 }
}finally{await b.close();}
