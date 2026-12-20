import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const url=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const results=[];let browser;
const check=(ok,name,detail)=>{results.push({name,passed:!!ok,detail});if(!ok)throw Error(name+': '+JSON.stringify(detail));};
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{}),args:['--no-sandbox']});
 const routes=['/','/works','/about',...['spotify','patagonia','oneill','air-jordan','breitling','tokyo'].map(s=>'/works/'+s)];
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const route of routes){
  const response=await page.goto(url+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(3400);
  check(response.status()===200,route+': page responds',response.status());
  const geometry=await page.evaluate(()=>({height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth,headline:document.querySelector('.hero .line>span').getBoundingClientRect().top,font:getComputedStyle(document.querySelector('.hero .display')).fontSize,videos:document.querySelectorAll('video').length,copy:[...document.querySelectorAll('.story p')].map(e=>getComputedStyle(e).fontSize)}));
  const expected=route==='/'?4398:route==='/works'?6990:route==='/about'?3338:5222;
  check(Math.abs(geometry.height-expected)<=1,route+': reference document height',geometry);
  check(!geometry.overflow,route+': no document overflow');
  check(Math.abs(geometry.headline-(route==='/'?342.109375:369.40625))<.1,route+': reference headline position',geometry.headline);
  check(geometry.videos===(route==='/'?1:route==='/works'?3:route==='/about'?0:1),route+': restored video coverage',geometry.videos);
  check(geometry.copy.every(size=>size==='12px'),route+': reference body typography',geometry.copy);
  await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(1300);
  const footer=await page.locator('.footer-links').evaluate(e=>{const b=e.getBoundingClientRect();return{top:b.top,height:b.height};});
  check(Math.abs(footer.top-726)<1&&footer.height===118,route+': footer placement',footer);
 }
 await page.goto(url);await page.waitForTimeout(3400);await page.evaluate(()=>scrollTo({top:500,behavior:'instant'}));await page.waitForTimeout(1200);
 const homeScale=await page.locator('.stack-scene>.panel').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).a);
 check(Math.abs(homeScale-.800533)<.0002,'Home: source scale at y=500',homeScale);
 await page.goto(url+'/works');await page.waitForTimeout(300);await page.evaluate(()=>scrollTo({top:1000,behavior:'instant'}));await page.waitForTimeout(1200);
 const works=await page.evaluate(()=>({scale:new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.work-scene>.panel')).transform).a,intro:+getComputedStyle(document.querySelector('.work-intro>.hero')).opacity}));
 check(Math.abs(works.scale-.976363)<.0002&&works.intro<.001,'Works: stack response and intro fade match',works);
 await page.goto(url+'/works/spotify');await page.waitForTimeout(300);await page.evaluate(()=>scrollTo({top:2200,behavior:'instant'}));await page.waitForTimeout(1200);
 const gallery=await page.locator('.gallery .panel').first().evaluate(e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).a);
 check(Math.abs(gallery-.795557)<.0003,'Gallery: source shrink at y=2200',gallery);
 await page.goto(url+'/about');await page.waitForTimeout(300);await page.evaluate(()=>scrollTo({top:1500,behavior:'instant'}));await page.waitForTimeout(1200);
 const about=await page.evaluate(()=>({opacity:+getComputedStyle(document.querySelector('.fixed-story')).opacity,parallax:new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.parallax-media')).transform).m42}));
 check(Math.abs(about.opacity-.816351)<.002&&Math.abs(about.parallax+104)<.1,'About: fade and image parallax match',about);
 await page.goto(url);await page.waitForTimeout(3400);await page.evaluate(()=>scrollTo({top:700,behavior:'instant'}));await page.waitForTimeout(1200);await page.touchscreen.tap(195,440);await page.waitForURL('**/works');await page.waitForTimeout(3400);
 check(await page.evaluate(()=>scrollY)===0,'Works link opens new page at top');
 const anchor=await page.locator('.scroll-link').boundingBox();await page.touchscreen.tap(anchor.x+anchor.width/2,anchor.y+anchor.height/2);await page.waitForTimeout(1000);
 check(await page.evaluate(()=>scrollY)===864,'Works anchor matches source endpoint');
 check(await page.getByRole('button',{name:/pause motion|resume motion/i}).count()===0,'No motion toggle rendered');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(120);
 check(await page.locator('html').getAttribute('data-scroll-motion')==='disabled','System reduced-motion preference disables motion');
 check(await page.locator('video').first().evaluate(e=>e.paused),'System reduced-motion preference stops video');
 check(errors.length===0,'No browser errors',errors);await page.close();
 for(const width of [320,430,1440]){
  const p=await browser.newPage({viewport:{width,height:width===320?740:width===430?932:960},isMobile:width<700,hasTouch:width<700,ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1'});
  for(const route of ['/','/works','/about','/works/spotify']){await p.goto(url+route);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${width} ${route}: responsive overflow`);}
  await p.close();
 }
 const reduced=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1'});
 for(const route of ['/','/works','/about','/works/spotify']){await reduced.goto(url+route);await reduced.waitForTimeout(150);check(await reduced.locator('html').getAttribute('data-scroll-motion')==='disabled',route+': reduced motion respected');check(await reduced.locator('.hero .line>span').first().evaluate(e=>getComputedStyle(e).transform)==='none',route+': reduced-motion headings visible');if(route!=='/about')check(await reduced.locator('video').first().evaluate(e=>e.paused),route+': reduced-motion video paused');}
 await reduced.close();console.log(JSON.stringify({assertions:results.length,passed:results.filter(x=>x.passed).length}));
}finally{mkdirSync('.impeccable/review/parity',{recursive:true});writeFileSync('.impeccable/review/parity/checks.json',JSON.stringify(results,null,2));await browser?.close();server?.kill();}
