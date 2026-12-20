import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const target=process.env.MOTION_TARGET||'http://127.0.0.1:3000',phase=process.env.REFINEMENT_PHASE||'after';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const out='.impeccable/review/refinement/'+phase;mkdirSync(out,{recursive:true});let browser;const report=[];
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(target)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox'],...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 for(const [width,height]of (process.env.REFINEMENT_FLOWS_ONLY?[]:[[390,844],[320,568],[844,390],[1440,768],[1440,960]])){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900,reducedMotion:'reduce',ignoreHTTPSErrors:true});
  for(const route of ['/','/works','/about','/services','/works/bar-os']){
   await page.goto(target+route,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   const issues=await page.evaluate(()=>{const found=[];const rect=e=>e.getBoundingClientRect();for(const h of document.querySelectorAll('.display')){const bounds=rect(h.closest('.hero-title')||h.closest('.panel')||h.closest('.story-content'));for(const line of h.querySelectorAll('.line')){const r=rect(line);if(r.top<bounds.top-1||r.bottom>bounds.bottom+1)found.push({type:'heading-height',text:line.textContent,top:r.top-bounds.top,bottom:r.bottom-bounds.bottom});}}
   for(const p of document.querySelectorAll('article p,section[class*=editorial] p,.project-tile p')){const panel=rect(p.closest('.panel')),b=rect(p);if(b.bottom>panel.bottom-16)found.push({type:'copy-clipped',text:p.textContent.slice(0,40),bottom:b.bottom-panel.bottom});const h=p.closest('.panel').querySelector('.display');if(h&&b.top<rect(h).bottom+12)found.push({type:'copy-overlap',text:p.textContent.slice(0,40)});}
   const brand=rect(document.querySelector('.brand')),contact=rect(document.querySelector('.contact')),nav=rect(document.querySelector('.header nav'));if(nav.right>contact.left-8||brand.right>nav.left)found.push({type:'header-collision'});if(document.documentElement.scrollWidth>innerWidth)found.push({type:'page-overflow'});return found;});
   report.push({width,height,route,issues});
   await page.screenshot({path:`${out}/${width}x${height}-${route.slice(1).replaceAll('/','-')||'home'}.jpg`,fullPage:true,type:'jpeg',quality:75});
  }await page.close();
 }
 if(!process.env.REFINEMENT_FLOWS_ONLY)writeFileSync(out+'/checks.json',JSON.stringify(report,null,2));if(phase==='after'){
  const flow=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true});
  await flow.goto(target+'/works/bar-os');await flow.waitForFunction(()=>document.documentElement.dataset.scrollMotion==='disabled');
  assert.equal(await flow.locator('.fixed-story').evaluate(e=>getComputedStyle(e).position),'relative');
  assert.equal(await flow.locator('.fixed-story').evaluate(e=>e.offsetHeight),640);
  for(const copy of await flow.locator('.gallery p').all()){await copy.scrollIntoViewIfNeeded();const box=await copy.boundingBox();assert.ok(box.height<390&&box.y>=0&&box.y+box.height<=390);}
  await flow.screenshot({path:out+'/landscape-reading.jpg',fullPage:true,type:'jpeg'});
  await flow.setViewportSize({width:390,height:844});await flow.waitForFunction(()=>document.documentElement.dataset.scrollMotion==='enabled');
  await flow.goto(target);await flow.waitForTimeout(3400);
  assert.equal(await flow.locator('.header').evaluate(e=>e.offsetHeight),95);assert.equal(await flow.locator('.header nav a').count(),2);
  await flow.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Works',exact:true}).click();await flow.waitForURL('**/works');assert.equal(await flow.evaluate(()=>scrollY),0);
  await flow.close();writeFileSync(out+'/reading-flow.json',JSON.stringify({landscape:'normal reading flow; all four case-study paragraphs reachable',portrait:'motion restored',navigation:'Original 95px landing header; two reference links; Works opens at top'},null,2));
 }
 const failures=report.filter(r=>r.issues.length);console.log(JSON.stringify({phase,pages:report.length,failures},null,2));if(phase==='after'&&failures.length)process.exitCode=1;
}finally{await browser?.close();server?.kill();}
