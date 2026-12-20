import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
const engine=process.env.BROWSER_ENGINE||'chromium',type=engine==='webkit'?webkit:chromium;
const target=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore',env:{...process.env,SWISS_THEME_LOCAL:'1'}});
const out='.impeccable/review/installed-prompt/'+engine;mkdirSync(out,{recursive:true});let browser;const report=[],errors=[];
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(target)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await type.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 for(const [width,height,visible,bottom,legacy]of [[390,844,797,34,844],[430,932,873,34,932],[375,812,768,34,812]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true});
  await context.addInitScript(({visible,bottom})=>{Object.defineProperty(navigator,'standalone',{get:()=>true});window.__visibleHeight=visible;Object.defineProperty(window.visualViewport,'height',{get:()=>window.__visibleHeight});addEventListener('DOMContentLoaded',()=>{document.documentElement.style.setProperty('--safe-bottom',bottom+'px');dispatchEvent(new Event('resize'));});},{visible,bottom});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(target,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(3400);
  assert.equal(await page.locator('html').getAttribute('data-display-mode'),'standalone');
  const usable=visible-bottom;
  if(width===390){
   await page.evaluate(legacy=>document.documentElement.style.setProperty('--scene-height',legacy+'px'),legacy);await page.waitForTimeout(100);
   const before=await page.locator('.scroll-link .roll').boundingBox();assert.ok(before.y+before.height>usable,'The reported-height mismatch reproduces the clipped prompt');await page.screenshot({path:out+'/before.jpg',type:'jpeg'});
   await page.evaluate(()=>document.documentElement.style.removeProperty('--scene-height'));await page.waitForTimeout(150);
  }
  const stage=await page.locator('.stack-scene').first().evaluate(e=>e.offsetHeight);assert.equal(stage,usable);
  const samples=[];
  for(const family of ['switzer','bricolage'])for(const casing of ['upper','title']){
  await page.evaluate(({family,casing})=>{document.documentElement.dataset.fontFamily=family;document.documentElement.dataset.textCase=casing;},{family,casing});await page.evaluate(()=>document.fonts.ready);
  for(const [name,time]of [['please',1000],['discover',4000],['please-again',7000],['discover-again',10000]]){
   await page.locator('.scroll-link .roll').evaluate((el,time)=>{for(const a of el.getAnimations({subtree:true})){a.pause();a.currentTime=time;}},time);
   const box=await page.locator('.scroll-link .roll').boundingBox();assert.ok(box.y>=0&&box.y+box.height<usable-20,'Prompt sits inside the usable Home Screen area');
   const colours=await page.locator('.hero').first().evaluate(e=>{const s=getComputedStyle(e);return{ink:s.color.match(/[\d.]+/g).slice(0,3).map(Number),paper:s.backgroundColor.match(/[\d.]+/g).slice(0,3).map(Number)};});
   const screenshot=await page.screenshot({path:`${out}/${width}-${family}-${casing}-${name}.png`});const ink=await sharp(screenshot).extract({left:Math.floor(box.x),top:Math.floor(box.y),width:Math.ceil(box.width),height:Math.ceil(box.height)}).removeAlpha().raw().toBuffer();let dark=0;for(let i=0;i<ink.length;i+=3){const toInk=colours.ink.reduce((n,c,j)=>n+(c-ink[i+j])**2,0),toPaper=colours.paper.reduce((n,c,j)=>n+(c-ink[i+j])**2,0);if(toInk<toPaper)dark++;}
   assert.ok(dark>20,`${engine} ${width} ${name}: text pixels did not paint`);samples.push({family,casing,name,box,dark});
  }
  }
  const loop=await page.locator('.scroll-link .roll').evaluate(el=>{
   const animations=el.getAnimations({subtree:true});const at=time=>{for(const a of animations){a.pause();a.currentTime=time;}const nodes=[...el.children].map(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42);return nodes};
   return{out:Array.from({length:13},(_,i)=>at(3000+i*50)),back:Array.from({length:13},(_,i)=>at(6000+i*50)),before:at(8999),after:at(9000)};
  });
  for(const rows of [loop.out,loop.back])for(const row of rows)assert.ok(Math.abs((row[1]-row[0])-14)<.02,'Both phrases travel together without a gap');
  assert.ok(loop.out.every((row,i)=>i===0||row[0]<=loop.out[i-1][0]),'First swap rolls upward');
  assert.ok(loop.back.every((row,i)=>i===0||row[0]>=loop.back[i-1][0]),'Return swap rolls downward');
  assert.ok(Math.abs(loop.before[0]-loop.after[0])<.02,'Cycle boundary has no reset jump');
  const scale=await page.locator('.stack-scene>.panel').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).a);assert.equal(scale,1);
  await page.evaluate(()=>scrollTo({top:300,behavior:'instant'}));await page.waitForTimeout(800);assert.equal(await page.locator('.stack-scene').first().evaluate(e=>e.offsetHeight),stage,'Scroll gestures do not change scene height');
  await page.getByRole('button',{name:'Editor',exact:true}).click();await page.getByRole('dialog',{name:'Editor',exact:true}).waitFor();await page.waitForFunction(()=>![...document.querySelectorAll('dialog input')].some(e=>e.disabled));
  await page.evaluate(()=>{window.__visibleHeight=360;visualViewport.dispatchEvent(new Event('resize'));});await page.waitForTimeout(100);assert.equal(await page.locator('.stack-scene').first().evaluate(e=>e.offsetHeight),stage,'Editor keyboard does not shrink the page stages');
  await page.getByRole('dialog').getByRole('button',{name:'Close',exact:true}).click();await page.evaluate(visible=>{window.__visibleHeight=visible;visualViewport.dispatchEvent(new Event('resize'));scrollTo({top:0,behavior:'instant'});},visible);
  await page.getByRole('link',{name:'Please scroll',exact:true}).click();await page.waitForTimeout(1000);assert.equal(await page.evaluate(()=>Math.round(scrollY)),stage+20,'Native anchor follows the installed scene height');
  await page.evaluate(visible=>{window.__visibleHeight=visible-20;document.dispatchEvent(new Event('visibilitychange'));},visible);await page.waitForTimeout(100);assert.equal(await page.locator('.stack-scene').first().evaluate(e=>e.offsetHeight),stage-20,'Returning to the app refreshes the usable viewport');
  report.push({width,height,visible,bottom,stage,samples});await context.close();
 }
 const normal=await browser.newPage({viewport:{width:390,height:844},ignoreHTTPSErrors:true});await normal.goto(target);assert.equal(await normal.locator('.stack-scene').first().evaluate(e=>e.offsetHeight),844,'Normal browser geometry is preserved');await normal.close();assert.deepEqual(errors,[]);
 console.log(JSON.stringify({engine,sizes:report.length,paintedStates:report.reduce((n,r)=>n+r.samples.length,0),errors,note:'Home Screen metrics are simulated; WebKit is the browser engine, not a physical installed iPhone app.'}));
}finally{writeFileSync(out+'/checks.json',JSON.stringify({report,errors},null,2));await browser?.close();server?.kill();}
