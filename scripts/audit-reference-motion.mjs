import {chromium} from '@playwright/test';
import{mkdirSync,writeFileSync}from'node:fs';import{spawn}from'node:child_process';
const root=process.cwd();
const server=process.env.MOTION_TARGET?.includes('127.0.0.1')?spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{cwd:root,stdio:'ignore'}):null;
process.on('exit',()=>server?.kill());
if(server)for(let i=0;i<60;i++){try{if((await fetch(process.env.MOTION_TARGET)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
const b=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}}:{}),args:['--no-sandbox']});
const out=root+'/.impeccable/review/corners-footer/continuous';mkdirSync(out,{recursive:true});
const sites=process.env.MOTION_TARGET?[[process.env.MOTION_NAME||'updated',process.env.MOTION_TARGET]]:[['reference','https://swissminimal.framer.website/'],['production','https://swiss-five-pi.vercel.app/']];
for(const[name,url]of sites)for(const[width,height]of[[390,844],[1440,960]]){
const dir=`${out}/${name}-${width}`;mkdirSync(dir,{recursive:true});const context=await b.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<700,hasTouch:width<700,ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1',recordVideo:{dir,size:{width:width<700?390:720,height:width<700?844:480}}});const page=await context.newPage();await page.goto(url,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(3300);
const card=name==='reference'?'[data-framer-name="Tile Intro"]':'.stack-scene>.panel';const footer=name==='reference'?'[data-framer-name="Scrolling Line"]':'.contact-marquee>a>span';
await page.evaluate(({card,footer})=>{window.__samples=[];window.__capture=true;const c=document.querySelector(card),f=document.querySelector(footer);function tick(t){if(!window.__capture)return;const m=new DOMMatrixReadOnly(getComputedStyle(c).transform),n=new DOMMatrixReadOnly(getComputedStyle(f).transform);window.__samples.push({t,y:scrollY,scale:m.a,translate:m.m42,footer:n.m41});requestAnimationFrame(tick)}requestAnimationFrame(tick)},{card,footer});
const cdp=await context.newCDPSession(page);const gesture=async(distance,speed)=>cdp.send('Input.synthesizeScrollGesture',{x:Math.round(width*.8),y:Math.round(height*.7),yDistance:distance,speed,gestureSourceType:'mouse',preventFling:true});
for(const[distance,speed]of[[-height*.6,650],[height*.25,850],[-height*2.7,1400],[-height*1.9,1000],[height*.55,900],[-height,900]]){await gesture(distance,speed);await page.waitForTimeout(400);}
await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1400);await page.screenshot({path:dir+'/bottom.png'});
const samples=await page.evaluate(()=>{window.__capture=false;return window.__samples});writeFileSync(dir+'/samples.json',JSON.stringify(samples));console.log(name,width,'captured',samples.length,'frames');await context.close();}
await b.close();server?.kill();
