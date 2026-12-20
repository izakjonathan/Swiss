import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
import sharp from 'sharp';
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY='1';
const out='.impeccable/review/motion';
const reduced=process.env.MOTION_REDUCED==='1';
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,...(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY,bypass:'127.0.0.1,localhost'}}:{}),args:['--no-sandbox']});
async function snapshot(page){return page.evaluate(()=>({scrollY,bodyHeight:document.body.scrollHeight,headings:[...document.querySelectorAll('h1,h2')].slice(0,16).map(el=>{let node=el;const chain=[];for(let i=0;node&&i<5;i++,node=node.parentElement){const s=getComputedStyle(node),r=node.getBoundingClientRect();chain.push({tag:node.tagName,name:node.getAttribute('data-framer-name')||node.className,position:s.position,transform:s.transform,opacity:s.opacity,clip:s.clipPath,top:r.top,height:r.height,width:r.width});}return {text:el.textContent,chain};})}));}
async function filmstrip(paths,file,width,height){const thumb=320,h=Math.round(height/width*thumb);const buffers=await Promise.all(paths.map(p=>sharp(p).resize(thumb,h).toBuffer()));await sharp({create:{width:thumb*4,height:h*Math.ceil(paths.length/4),channels:3,background:'#666'}}).composite(buffers.map((input,i)=>({input,left:(i%4)*thumb,top:Math.floor(i/4)*h}))).jpeg({quality:85}).toFile(file);}
for(const [site,url] of process.env.MOTION_TARGET?[[process.env.MOTION_NAME||'local',process.env.MOTION_TARGET]]:[['reference','https://swissminimal.framer.website'],['live','https://swiss-five-pi.vercel.app']]){
 for(const [device,width,height] of [['desktop',1440,960],['mobile',390,844]]){
  const dir=`${out}/${site}-${device}`;mkdirSync(dir,{recursive:true});
  const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference',isMobile:device==='mobile',hasTouch:device==='mobile'});
  const report={site,device,url,load:[],scroll:[]};
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});const start=Date.now();const loadPaths=[];
  for(const ms of [0,250,500,900,1500,2400,3500]){
   await page.waitForTimeout(Math.max(0,ms-(Date.now()-start)));const path=`${dir}/load-${ms}.png`;await page.screenshot({path});loadPaths.push(path);report.load.push({ms:Date.now()-start,...await snapshot(page)});
  }
  await filmstrip(loadPaths,`${dir}/load.jpg`,width,height);
  const scrollPaths=[];
  for(const fraction of [0,.25,.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.5,4]){
   await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),Math.round(height*fraction));await page.waitForTimeout(700);
   const path=`${dir}/scroll-${fraction}.png`;await page.screenshot({path});scrollPaths.push(path);report.scroll.push({fraction,...await snapshot(page)});
  }
  await filmstrip(scrollPaths,`${dir}/scroll.jpg`,width,height);
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(500);
  const hover=page.locator('header a[href$="/works"]').first();
  if(await hover.count()){const paths=[];await hover.hover();const hoverStart=Date.now();for(const t of [0,100,300,600]){await page.waitForTimeout(Math.max(0,t-(Date.now()-hoverStart)));const path=`${dir}/hover-${t}.png`;await page.screenshot({path});paths.push(path);}await filmstrip(paths,`${dir}/hover.jpg`,width,height);}
  writeFileSync(`${dir}/report.json`,JSON.stringify(report,null,2));await page.close();console.log(`${site} ${device} captured`);
 }
}
await browser.close();
