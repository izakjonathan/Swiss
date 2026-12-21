import {chromium,webkit} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const engine=process.env.BROWSER_ENGINE||'chromium',type=engine==='webkit'?webkit:chromium;
const target=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore',env:{...process.env,SWISS_THEME_LOCAL:'1'}});
const out='.impeccable/review/landing-footer/'+engine;mkdirSync(out,{recursive:true});let browser;const report=[],errors=[];
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(target)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await type.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 for(const [width,height]of [[320,568],[390,844],[430,932],[768,1024],[1440,960],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce',ignoreHTTPSErrors:true});page.on('pageerror',e=>errors.push(e.message));await page.goto(target,{waitUntil:'domcontentloaded'});
  for(const family of ['bricolage','switzer'])for(const casing of ['upper','title']){
   await page.evaluate(({family,casing})=>{document.documentElement.dataset.fontFamily=family;document.documentElement.dataset.textCase=casing;scrollTo({top:0,behavior:'instant'})},{family,casing});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(100);
   const title=await page.locator('.hero h1').evaluate(e=>{const box=x=>{const b=x.getBoundingClientRect();return{left:b.left,right:b.right,top:b.top,bottom:b.bottom,width:b.width}};const range=x=>{const r=document.createRange();r.selectNodeContents(x);return box(r)};return{box:box(e),container:box(e.parentElement),label:e.getAttribute('aria-label'),lines:[...e.querySelectorAll('.line>span')].map(x=>({text:x.textContent,range:range(x),children:[...x.children].map(c=>({text:c.textContent,...box(c)}))}))}});
   assert.equal(title.label,'Graphic Design & Creative Development');assert.deepEqual(title.lines.map(l=>l.text),['Graphic','Design&','Creative','Development']);
   assert.ok(Math.abs(title.lines[0].range.left-title.box.left)<1,'Graphic is left aligned');
   const split=title.lines[1].children;assert.deepEqual(split.map(s=>s.text),['Design','&']);assert.ok(Math.abs(split[0].left-title.box.left)<1,'Design is left aligned');assert.ok(Math.abs(split[1].right-title.box.right)<1,'Ampersand is right aligned');
   for(const line of title.lines.slice(2))assert.ok(Math.abs(line.range.right-title.box.right)<1,'Creative / Development are right aligned');
   assert.ok(title.box.top>=title.container.top&&title.box.bottom<=title.container.bottom,'Title fits vertically');assert.ok(title.lines.every(l=>l.range.left>=title.box.left-1&&l.range.right<=title.box.right+1),'Every word fits horizontally');
   if(width===390||width===1440)await page.screenshot({path:`${out}/${width}-${family}-${casing}-hero.png`});
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(100);
   const footer=await page.locator('footer .scroll-copy').evaluateAll(nodes=>nodes.map(e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return{text:e.textContent,size:getComputedStyle(e).fontSize,left:b.left,right:b.right}}));
   assert.equal(footer.length,2);assert.equal(footer[0].size,footer[1].size,'Both footer phrases use the same size');assert.ok(footer[0].left<0&&footer[0].right>width,'Work with me bleeds beyond both screen edges');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Bleeding text never widens the document');
   if(width===390||width===1440)await page.screenshot({path:`${out}/${width}-${family}-${casing}-footer.png`});report.push({width,height,family,casing,title,footer});
  }await page.close();
 }
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',ignoreHTTPSErrors:true});
 for(const route of ['/works','/about','/services','/works/bar-os','/works/rummy-500','/works/product-dashboard','/works/employee-app','/works/portfolio']){
  await page.goto(target+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('.hero h1').evaluate(e=>getComputedStyle(e).textAlign),'center','Other page hero layouts are unchanged');
  const sizes=await page.locator('footer .scroll-copy').evaluateAll(es=>es.map(e=>getComputedStyle(e).fontSize));if(sizes.length)assert.equal(sizes[0],sizes[1]);
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({engine,combinations:report.length,otherRoutes:8,passed:true,errors}));
}finally{writeFileSync(out+'/checks.json',JSON.stringify({report,errors},null,2));await browser?.close();server?.kill()}
