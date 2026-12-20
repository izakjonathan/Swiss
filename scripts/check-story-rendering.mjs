import {chromium,webkit} from '@playwright/test';
import utils from 'playwright-core/lib/utilsBundle';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const engine=process.env.BROWSER_ENGINE||'chromium',type=engine==='webkit'?webkit:chromium;
const url=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore'});
const out=`.impeccable/review/story-${engine}`,results=[];let browser;
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,200));}
 browser=await type.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 mkdirSync(out,{recursive:true});
 for(const route of ['/about',...['bar-os','rummy-500','product-dashboard','employee-app','portfolio'].map(s=>'/works/'+s)]){
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:process.env.AUDIT_IGNORE_HTTPS_ERRORS==='1'});
  await page.goto(url+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(3300);
  for(const [index,y]of [950,500,950].entries()){
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(1000);
   const box=await page.locator('.story-copy p').boundingBox();
   if(!box||box.y<334||box.y+box.height>738)throw Error('Story copy is outside its unobstructed inspection area: '+route);
   const path=`${out}/${route.slice(1).replaceAll('/','-')}-${index}.jpg`;
   // Check the full rendered viewport, including the surrounding layer composition.
   const image=utils.jpegjs.decode(await page.screenshot({path,type:'jpeg',quality:90}));let ink=0;
   for(let yy=Math.ceil(box.y);yy<Math.floor(box.y+box.height);yy++)for(let xx=Math.ceil(box.x);xx<Math.floor(box.x+box.width);xx++){
    const i=(yy*image.width+xx)*4;if(image.data[i]>120&&image.data[i+1]>120&&image.data[i+2]>120)ink++;
   }
   const passed=ink>box.width*box.height*.02;results.push({route,y,index,ink,passed});
   if(!passed)throw Error(`${engine} ${route} at ${y}: story text did not paint (${ink} bright pixels)`);
  }
  await page.close();console.log(engine,route,'story pixels visible through scroll and reversal');
 }
 console.log(JSON.stringify({engine,screenshots:results.length,passed:results.filter(x=>x.passed).length}));
}finally{mkdirSync(out,{recursive:true});writeFileSync(out+'/checks.json',JSON.stringify(results,null,2));await browser?.close();server?.kill();}
