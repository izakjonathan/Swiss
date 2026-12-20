import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const target=process.env.MOTION_TARGET||'http://127.0.0.1:3000',content=JSON.parse(readFileSync('lib/content.json','utf8'));
const routes=['/','/works','/about','/services',...content.projects.map(p=>'/works/'+p.slug)];
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const out='.impeccable/review/shared-chrome';mkdirSync(out,{recursive:true});let browser;const report=[],errors=[];
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(target)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox'],...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 for(const [width,height]of [[320,568],[390,844],[1440,960]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',ignoreHTTPSErrors:true});page.on('pageerror',e=>errors.push(e.message));
  for(const route of routes){
   assert.equal((await page.goto(target+route,{waitUntil:'networkidle'})).status(),200);await page.evaluate(()=>document.fonts.ready);
   const header=await page.locator('.header').evaluate(el=>{const box=e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height,right:b.right};};return{...box(el),brand:box(el.querySelector('.brand')),nav:box(el.querySelector('nav')),contact:box(el.querySelector('.contact')),links:[...el.querySelectorAll('nav a')].map(e=>({href:e.getAttribute('href'),...box(e)}))};});
   assert.equal(header.height,95);assert.equal(header.brand.y,52);assert.equal(header.brand.x,width<1200?36:50);assert.equal(header.links.length,2);assert.equal(header.links[0].href,'/works');assert.equal(header.links[1].href,'/about');assert.equal(header.links[1].y,66);assert.ok(Math.abs(header.contact.height-16)<.1);assert.ok(header.nav.right<=header.contact.x);
   if(width===390){assert.equal(header.nav.x,141);assert.equal(header.contact.x,269);}if(width===1440)assert.equal(header.nav.x,222.5);
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
   const footer=await page.locator('.footer-links').evaluate(el=>{const b=el.getBoundingClientRect();const box=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,height:r.height};};return{top:b.top,height:b.height,columns:[...el.children].map(box),links:[...el.querySelectorAll('a,button')].map(e=>({href:e.getAttribute('href'),...box(e)})),background:getComputedStyle(el.parentElement).backgroundColor,color:getComputedStyle(el.parentElement).color};});
   assert.equal(footer.height,width<1200?118:103);assert.ok(Math.abs(footer.top-(height-footer.height))<1);assert.equal(footer.columns.length,3);assert.ok(Math.abs(footer.columns[0].y-(height-(width<1200?93:78)))<1);assert.equal(footer.links.length,4);assert.ok(footer.links.every(l=>l.height===14||l.height===28));
   if(width===390)for(const [i,x]of [36,140.9375,245.875].entries())assert.ok(Math.abs(footer.columns[i].x-x)<.05);
   if(width===1440)for(const [i,x]of [50,224.1875,398.375].entries())assert.ok(Math.abs(footer.columns[i].x-x)<.05);
   assert.equal(footer.background,route==='/works'?'rgb(255, 255, 255)':'rgb(0, 0, 0)');assert.equal(footer.color,route==='/works'?'rgb(0, 0, 0)':'rgb(255, 255, 255)');
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal(await page.locator('meta[name=theme-color]').getAttribute('content'),'#000000');
   if(width!==320&&(route==='/'||route==='/works'||route==='/about'))await page.screenshot({path:`${out}/updated-${width}-${route.slice(1)||'home'}-footer.jpg`,type:'jpeg'});
   report.push({width,height,route,header,footer});
  }await page.close();
 }
 assert.deepEqual(errors,[]);console.log(JSON.stringify({pages:report.length,routes:routes.length,viewports:3,referenceGeometry:'matched',errors}));
}finally{writeFileSync(out+'/checks.json',JSON.stringify({report,errors},null,2));await browser?.close();server?.kill();}
