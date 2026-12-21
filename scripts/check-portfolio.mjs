import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
const content=JSON.parse(readFileSync('lib/content.json','utf8'));
const url=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const routes=['/','/works','/about','/services',...content.projects.map(p=>'/works/'+p.slug)];
const out='.impeccable/review/portfolio';mkdirSync(out,{recursive:true});
let browser;const checks=[],errors=[];const check=(condition,name,detail)=>{assert.ok(condition,name+': '+JSON.stringify(detail));checks.push(name);};
try{
 if(server)for(let i=0;i<80;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox'],...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 for(const width of [320,390,430,1440]){
  const page=await browser.newPage({viewport:{width,height:width===320?740:width===430?932:width===1440?960:844},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',ignoreHTTPSErrors:true});
  page.on('pageerror',e=>errors.push(e.message));
  for(const route of routes){
   const response=await page.goto(url+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);
   check(response.status()===200,`${width} ${route}: responds`,response.status());
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,clipped:[...document.querySelectorAll('.line>span')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect(),parent=e.parentElement.getBoundingClientRect();return {text:e.textContent,width:b.width,available:parent.width};}).filter(x=>x.width>x.available+1),badLinks:[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href')).filter(h=>/framer|swissthemes|mail@email|youtube|instagram/.test(h))}));
   check(!state.overflow,`${width} ${route}: no page overflow`,state);
   check(!state.clipped.length,`${width} ${route}: all heading text fits`,state.clipped);
   check(!state.badLinks.length,`${width} ${route}: personal links only`,state.badLinks);
   check(await page.locator(`a[href="mailto:${content.email}"]`).count()>0,`${width} ${route}: real contact destination`);
   if(route.startsWith('/works/')){const p=content.projects.find(p=>route.endsWith(p.slug));for(const field of ['challenge','approach','solution','outcome'])check(await page.getByText(p[field],{exact:true}).count()===1,`${width} ${route}: ${field} preserved`);}
   for(const image of await page.locator('img').all()){await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());}
   if(width===390||width===1440){await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.screenshot({path:`${out}/${width}-${route.slice(1).replaceAll('/','-')||'home'}.jpg`,fullPage:true,type:'jpeg',quality:80});}
  }
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true});page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForTimeout(3400);await page.evaluate(()=>scrollTo({top:500,behavior:'instant'}));await page.waitForTimeout(1100);
 const scale=await page.locator('.stack-scene>.panel').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).a);
 check(Math.abs(scale-.800533)<.0002,'Swiss home spring response preserved',scale);
 await page.evaluate(()=>scrollTo({top:700,behavior:'instant'}));await page.waitForTimeout(900);await page.touchscreen.tap(195,440);await page.waitForURL('**/works');await page.waitForTimeout(3400);
 check(await page.evaluate(()=>scrollY)===0,'Works navigation starts at top');
 await page.locator('.scroll-link').click();await page.waitForTimeout(1000);check(await page.evaluate(()=>scrollY)===864,'Works native anchor endpoint preserved');
 await page.goto(url+'/works/bar-os');await page.waitForTimeout(3300);await page.evaluate(()=>scrollTo({top:2200,behavior:'instant'}));await page.waitForTimeout(1100);
 const galleryScale=await page.locator('.gallery .panel').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).a);check(Math.abs(galleryScale-.795557)<.0003,'Swiss case study spring response preserved',galleryScale);
 await page.screenshot({path:out+'/390-case-transition.jpg'});
 for(const route of routes){await page.goto(url+route);await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1000);const panels=await page.locator('.stack-scene>.panel').evaluateAll(nodes=>nodes.map(e=>e.getBoundingClientRect().bottom));check(panels.every(bottom=>bottom<=1),route+': cards clear the footer',panels);const copies=await page.locator('footer .scroll-copy').evaluateAll(nodes=>nodes.map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return {left:b.left,right:b.right,size:getComputedStyle(e).fontSize};}));if(copies.length){check(copies[0].size===copies[1].size,route+': footer phrases share a size',copies);check(copies[0].left<0&&copies[0].right>390,route+': first footer phrase bleeds both screen edges',copies);}check(await page.locator('meta[name=theme-color]').getAttribute('content')==='#000000',route+': black browser theme');}
 for(const old of ['/projects','/projects/bar-os']){const response=await page.request.get(url+old,{maxRedirects:0});check(response.status()===308,old+': permanent redirect');}
 const missing=await page.request.get(url+'/works/missing');check(missing.status()===404,'Unknown project returns 404');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(200);check(await page.locator('html').getAttribute('data-scroll-motion')==='disabled','Reduced motion respected');
 check(errors.length===0,'No browser errors',errors);
 console.log(JSON.stringify({routes:routes.length,viewports:4,assertions:checks.length,errors}));
}finally{writeFileSync(out+'/checks.json',JSON.stringify({checks,errors},null,2));await browser?.close();server?.kill();}
