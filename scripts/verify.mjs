import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
const routes=['/','/works','/about',...['spotify','patagonia','oneill','air-jordan','breitling','tokyo'].map(s=>'/works/'+s)];
const errors=[];const results=[];mkdirSync('.impeccable/review',{recursive:true});
for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:960},deviceScaleFactor:1,reducedMotion:'reduce'});
 page.on('pageerror',err=>errors.push(err.message));
 page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`)});
 for(const route of routes){
  const response=await page.goto('http://127.0.0.1:3000'+route,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  for(const image of await page.locator('img').all()){await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());}
  await page.evaluate(()=>window.scrollTo(0,0));
  const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,heading:document.querySelector('h1')?.innerText,missingImages:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)}));
  if(response.status()!==200||state.overflow||state.missingImages.length)errors.push(JSON.stringify({width,route,...state}));
  results.push({width,route,status:response.status(),...state});
  if(['/', '/works','/about','/works/spotify'].includes(route))await page.screenshot({path:`.impeccable/review/${width}-${route==='/'?'home':route.slice(1).replaceAll('/','-')}.png`,fullPage:true});
 }
 await page.goto('http://127.0.0.1:3000');
 await page.getByRole('navigation').getByRole('link',{name:'Works'}).click();await page.waitForURL('**/works');
 await page.locator('.project-tile').first().click();await page.waitForURL('**/works/spotify');
 await page.getByRole('link',{name:'Swiss Themes home'}).click();await page.waitForURL('http://127.0.0.1:3000/');
 await page.getByRole('navigation').getByRole('link',{name:'About'}).click();await page.waitForURL('**/about');
 await page.goto('about:blank');await page.goto('http://127.0.0.1:3000');await page.keyboard.press('Tab');
 if((await page.locator(':focus').innerText()).toLowerCase()!=='skip to content')errors.push('Missing keyboard skip link');
 await page.getByRole('link',{name:'Please scroll',exact:true}).click();
 if(!page.url().endsWith('#tile-wrapper-2'))errors.push('Home scroll anchor failed');
 if(await page.getByRole('button',{name:/pause motion|resume motion/i}).count())errors.push('Motion toggle still present');
 if(!await page.evaluate(()=>document.querySelector('video').paused))errors.push('Reduced-motion preference did not pause video');
 await page.close();
}
const page=await browser.newPage();const missing=await page.goto('http://127.0.0.1:3000/works/missing');if(missing.status()!==404)errors.push('Unknown project must return 404');
await browser.close();writeFileSync('.impeccable/review/results.json',JSON.stringify({results,errors},null,2));
console.log(JSON.stringify({pagesChecked:results.length,errors},null,2));if(errors.length)process.exit(1);
