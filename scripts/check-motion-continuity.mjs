import {chromium,webkit} from '@playwright/test';
import utils from 'playwright-core/lib/utilsBundle';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const engine=process.env.BROWSER_ENGINE||'chromium',type=engine==='webkit'?webkit:chromium;
const url=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const out=`.impeccable/review/continuity-${engine}`,checks=[];let browser;
const passed=name=>checks.push(name);
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await type.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.readyState>=2&&!v.paused});
 const video=await page.locator('video').boundingBox();assert.ok(video.y>=844);passed('Offscreen upcoming video is warmed before entry');
 const entrance=await page.locator('.scroll-link').evaluate(e=>{const a=e.getAnimations()[0];return{duration:a.effect.getTiming().duration,delay:a.effect.getTiming().delay,keyframes:a.effect.getKeyframes()};});
 assert.equal(entrance.duration,2500);assert.equal(entrance.delay,800);assert.equal(entrance.keyframes[0].opacity,'0.001');passed('Bottom entrance uses reference timing and fade');
 await page.waitForTimeout(3300);await page.evaluate(()=>scrollTo({top:500,behavior:'instant'}));await page.waitForTimeout(1100);
 const scale=()=>page.locator('.stack-scene>.panel').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).a);
 const before=await scale();assert.ok(Math.abs(before-.800533)<.00001);
 // Isolate a visual viewport API change without changing the CSS vh scene size.
 await page.evaluate(()=>{window.__heightDescriptor=Object.getOwnPropertyDescriptor(window,'innerHeight');Object.defineProperty(window,'innerHeight',{value:700,configurable:true});dispatchEvent(new Event('resize'));});
 await page.waitForTimeout(900);assert.ok(Math.abs((await scale())-before)<.000001);passed('Browser viewport API changes do not shift card progress');
 await page.evaluate(()=>{if(window.__heightDescriptor)Object.defineProperty(window,'innerHeight',window.__heightDescriptor);else delete window.innerHeight;dispatchEvent(new Event('resize'));});
 await page.evaluate(()=>scrollTo({top:400,behavior:'instant'}));await page.waitForTimeout(900);const panel=await page.locator('.tile-video').boundingBox();mkdirSync(out,{recursive:true});
 const image=utils.jpegjs.decode(await page.screenshot({path:out+'/rounded-video.jpg',type:'jpeg',quality:90}));const index=(Math.round(panel.y+2)*image.width+Math.round(panel.x+2))*4;
 assert.ok(Math.max(image.data[index],image.data[index+1],image.data[index+2])<40);passed('Native rounded overflow clips the video corner');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);assert.equal(await page.locator('html').getAttribute('data-scroll-motion'),'disabled');assert.equal(await page.locator('video').first().evaluate(v=>v.paused),true);passed('Reduced motion stops prewarmed video and transforms');
 assert.deepEqual(errors,[]);passed('No browser JavaScript errors');console.log(JSON.stringify({engine,passed:checks.length,checks}));
}finally{mkdirSync(out,{recursive:true});writeFileSync(out+'/checks.json',JSON.stringify(checks,null,2));await browser?.close();server?.kill();}
