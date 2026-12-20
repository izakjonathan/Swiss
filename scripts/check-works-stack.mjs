import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const target=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const out='.impeccable/review/works-stack';mkdirSync(out,{recursive:true});let browser;const report=[],errors=[];
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(target)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox'],...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 for(const [width,height]of [[390,844],[1440,960]]){
  const page=await browser.newPage({viewport:{width:width*2,height},ignoreHTTPSErrors:true});page.on('pageerror',e=>errors.push(e.message));
  await page.route(target+'/__works-comparison',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html><body style="margin:0;display:grid;grid-template-columns:1fr 1fr;height:100vh;background:black"><iframe name="home" src="${target}/" style="width:100%;height:100%;border:0"></iframe><iframe name="works" src="${target}/works" style="width:100%;height:100%;border:0"></iframe></body></html>`}));
  await page.goto(target+'/__works-comparison');
  const home=page.frames().find(f=>f.name()==='home'),works=page.frames().find(f=>f.name()==='works');
  for(const frame of [home,works]){await frame.locator('html[data-scroll-motion="enabled"]').waitFor();await frame.evaluate(()=>document.fonts.ready);}
  await page.waitForTimeout(3400);
  const appearance=await works.evaluate(()=>({background:getComputedStyle(document.querySelector('.site')).backgroundColor,footer:getComputedStyle(document.querySelector('footer')).backgroundColor,cards:[...document.querySelectorAll('.stack-scene>.panel')].map(e=>({background:getComputedStyle(e).backgroundColor,color:getComputedStyle(e).color,radius:getComputedStyle(e).borderRadius})),overflow:document.documentElement.scrollWidth>innerWidth}));
  assert.equal(appearance.background,'rgb(0, 0, 0)');assert.equal(appearance.footer,'rgb(255, 255, 255)');assert.equal(appearance.cards.length,6);assert.ok(appearance.cards.every(c=>c.background===appearance.cards[0].background&&c.color===appearance.cards[0].color&&c.radius==='36px'));assert.equal(appearance.overflow,false);
  const responses=[];
  for(const [index,delta]of [[0,500],[0,200],[1,500],[1,200]]){
   const samples=await page.evaluate(async({index,delta})=>{
    const windows=[...document.querySelectorAll('iframe')].map(e=>e.contentWindow),start=performance.now();
    windows.forEach(w=>w.scrollTo({top:index*(w.innerHeight+20)+delta,behavior:'instant'}));
    const samples=[];
    await new Promise(resolve=>{function tick(t){const values=windows.map(w=>{const el=w.document.querySelectorAll('.stack-scene>.panel')[index],m=new w.DOMMatrixReadOnly(w.getComputedStyle(el).transform);return{scale:m.a,lift:m.m42,opacity:+w.getComputedStyle(el).opacity};});samples.push({t:performance.now()-start,values});if(performance.now()-start<1100)requestAnimationFrame(tick);else resolve();}requestAnimationFrame(tick);});return samples;
   },{index,delta});
   const last=samples.at(-1),maxScaleDifference=Math.max(...samples.map(s=>Math.abs(s.values[0].scale-s.values[1].scale))),maxLiftDifference=Math.max(...samples.map(s=>Math.abs(s.values[0].lift-s.values[1].lift)));
   assert.ok(maxScaleDifference<.025,`${width}: frame-by-frame scale differs: ${maxScaleDifference}`);assert.ok(maxLiftDifference<8,`${width}: lift differs: ${maxLiftDifference}`);assert.ok(Math.abs(last.values[0].scale-last.values[1].scale)<.0002);assert.equal(last.values[1].opacity,1,'Intro shrinks rather than fading');
   responses.push({index,delta,maxScaleDifference,maxLiftDifference,samples});
   await page.screenshot({path:`${out}/${width}-card-${index}-scroll-${delta}.jpg`,type:'jpeg',quality:85});
  }
  await works.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1100);
  assert.ok((await works.locator('.stack-scene>.panel').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().bottom))).every(bottom=>bottom<=1),'All cards leave the footer');
  await works.goto(target+'/works');await page.waitForTimeout(3400);await works.locator('.scroll-link').click();await page.waitForTimeout(1000);assert.equal(await works.evaluate(()=>scrollY),height+20);await works.locator('.project-tile').first().click();await works.waitForURL('**/works/bar-os');
  await works.goto(target+'/works');await page.emulateMedia({reducedMotion:'reduce'});await works.waitForFunction(()=>document.documentElement.dataset.scrollMotion==='disabled');assert.equal(await works.locator('.stack-scene').first().evaluate(e=>getComputedStyle(e).position),'relative');
  report.push({width,height,appearance,responses});await page.close();console.log(`${width}: cards, synchronized movement, reversal, footer and navigation pass`);
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({viewports:report.length,comparisons:report.reduce((n,r)=>n+r.responses.length,0),errors}));
}finally{writeFileSync(out+'/checks.json',JSON.stringify({report,errors},null,2));await browser?.close();server?.kill();}
