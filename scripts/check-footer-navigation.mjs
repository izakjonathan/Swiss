import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const url=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:['ignore','pipe','pipe']});
server?.stderr.on('data',d=>process.stderr.write(d));
let browser;const report=[];
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--no-sandbox']});
 mkdirSync('.impeccable/review/footer-navigation',{recursive:true});
 for(const width of [320,390,430,1440]){
  const page=await browser.newPage({viewport:{width,height:width<700?740:960},isMobile:width<700,hasTouch:width<700,ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1'});
  await page.goto(url,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(3300);
  await page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1200);
  const cards=await page.locator('.stack-scene>.panel').evaluateAll(nodes=>nodes.map(e=>({bottom:e.getBoundingClientRect().bottom,radius:getComputedStyle(e).borderRadius})));
  if(cards.some(c=>c.bottom>0))throw Error(`${width}: a panel remains visible at the bottom`);
  if(cards.some(c=>c.radius!=='36px'))throw Error(`${width}: panel corners differ from the reference`);
  const text=await page.locator('.contact-marquee .scroll-copy').evaluateAll(nodes=>nodes.map(el=>{const r=document.createRange();r.selectNodeContents(el);const b=r.getBoundingClientRect();return {text:el.textContent,left:b.left,right:b.right,width:innerWidth};}));
  if(text.length!==2)throw Error(`${width}: contact text was not found`);
  if(text.some(t=>t.left<9||t.right>width-9))throw Error(`${width}: footer text clipped: ${JSON.stringify(text)}`);
  await page.screenshot({path:`.impeccable/review/footer-navigation/updated-${width}-bottom.png`});
  if(width===390||width===1440){
   // Tap the visible Works card without locator-driven scrollIntoView.
   await page.evaluate(()=>scrollTo({top:700,behavior:'instant'}));await page.waitForTimeout(1000);
   await page.evaluate(()=>{window.__routeFrames=[];let active=true;window.__stopRouteCapture=()=>active=false;function frame(t){if(!active)return;window.__routeFrames.push({t,path:location.pathname,y:scrollY,hero:document.querySelector('h1')?.textContent});requestAnimationFrame(frame)}requestAnimationFrame(frame)});
   const box=await page.locator('.tile-video').boundingBox();const point={x:width/2,y:Math.min(500,box.y+box.height/2)};
   if(width<700)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
   await page.waitForURL('**/works');await page.waitForTimeout(650);
   const frames=await page.evaluate(()=>{window.__stopRouteCapture();return window.__routeFrames});
   const incoming=frames.filter(f=>f.path==='/works'&&f.hero==='TheWorks');
   if(incoming.length<3||incoming.some(f=>f.y>1))throw Error(`${width}: route scrolled through incoming page: ${JSON.stringify(incoming)}`);
   await page.waitForTimeout(2600);await page.screenshot({path:`.impeccable/review/footer-navigation/updated-${width}-works.png`});
   // The genuine in-page scroll control must keep working.
   await page.locator('.scroll-link').click();await page.waitForTimeout(900);
   const anchor=await page.locator('#collection-list').evaluate(e=>e.getBoundingClientRect().top);
   if(Math.abs(anchor)>25)throw Error(`${width}: in-page anchor was broken`);
   report.push({width,text,routeSamples:incoming,anchor});
  }else report.push({width,text});
  await page.close();
 }
 console.log(JSON.stringify({viewports:report.length,footer:'fully visible',worksNavigation:'no reverse scroll',anchors:'working'},null,2));
 writeFileSync('.impeccable/review/footer-navigation/checks.json',JSON.stringify(report,null,2));
}finally{await browser?.close();server?.kill('SIGTERM');}
