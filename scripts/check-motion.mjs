import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
const server=spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:['ignore','pipe','pipe']});
server.stderr.on('data',d=>process.stderr.write(d));
const assertions=[];
function check(ok,label){assertions.push({label,passed:!!ok});if(!ok)throw Error(label);}
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch('http://127.0.0.1:3000')).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));}
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:width===390?844:960},reducedMotion:'no-preference'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:3000');await page.waitForTimeout(3600);
  check(await page.locator('html').getAttribute('data-scroll-motion')==='enabled',`${width}: normal motion enabled`);
  const height=await page.evaluate(()=>innerHeight);await page.evaluate(h=>scrollTo({top:h/2,behavior:'instant'}),height);await page.waitForTimeout(1000);
  const first=await page.locator('.stack-scene>.panel').first().evaluate(e=>{const r=e.getBoundingClientRect();return {width:r.width,top:r.top,transform:getComputedStyle(e).transform};});
  check(Math.abs(first.width/(width-20)-(1-.35*(height/2-20)/height))<.003,`${width}: measured panel scale matches reference`);
  check(first.top>10&&first.top<100,`${width}: outgoing panel stays pinned and lifts`);
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await page.waitForTimeout(1000);
  check(await page.locator('.stack-scene>.panel').first().evaluate(e=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(e).transform).a-1)<.0005),`${width}: reverse scroll restores panel`);
  await page.getByRole('link',{name:'Discover more',exact:true}).click();await page.waitForTimeout(1300);
  check(await page.locator('#tile-wrapper-2').evaluate(e=>Math.abs(e.getBoundingClientRect().top)<25),`${width}: scroll link targets scene`);
  await page.evaluate(()=>scrollTo({top:document.body.scrollHeight,behavior:'instant'}));await page.waitForTimeout(200);
  const footer=page.locator('.contact-marquee>a>span').first();const before=await footer.evaluate(e=>getComputedStyle(e).transform);await page.waitForTimeout(500);
  check(before===await footer.evaluate(e=>getComputedStyle(e).transform),`${width}: footer does not loop without scrolling`);
  await page.getByRole('button',{name:'Pause motion'}).click();await page.waitForTimeout(80);
  check(await page.locator('html').getAttribute('data-scroll-motion')==='disabled',`${width}: pause disables scroll motion`);
  check(await page.locator('video').evaluate(e=>e.paused),`${width}: pause stops video`);
  await page.goto('http://127.0.0.1:3000/works');await page.waitForTimeout(150);await page.evaluate(()=>scrollTo({top:480,behavior:'instant'}));await page.waitForTimeout(80);
  check(await page.locator('html').getAttribute('data-scroll-motion')==='enabled',`${width}: fresh load initializes motion`);
  check(await page.locator('.work-intro').evaluate(e=>Math.abs(e.getBoundingClientRect().top)<2),`${width}: works intro stays pinned`);
  await page.goto('http://127.0.0.1:3000/about');await page.waitForTimeout(150);await page.evaluate(()=>scrollTo({top:480,behavior:'instant'}));await page.waitForTimeout(80);
  check(await page.locator('.hero').evaluate(e=>e.getBoundingClientRect().top)<-400,`${width}: about intro uses normal document scroll`);
  check(errors.length===0,`${width}: no browser JavaScript errors`);await page.close();
  const reduced=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
  await reduced.goto('http://127.0.0.1:3000');await reduced.waitForTimeout(200);
  check(await reduced.locator('html').getAttribute('data-scroll-motion')==='disabled',`${width}: system reduced motion respected`);
  check(await reduced.locator('.hero .line>span').first().evaluate(e=>getComputedStyle(e).transform)==='none',`${width}: reduced motion title is immediately visible`);
  check(await reduced.locator('video').evaluate(e=>e.paused),`${width}: reduced motion video stays stopped`);
  await reduced.evaluate(()=>scrollTo({top:400,behavior:'instant'}));await reduced.waitForTimeout(80);
  check(await reduced.locator('.stack-scene').first().evaluate(e=>getComputedStyle(e).position)==='relative',`${width}: reduced motion removes sticky stacking`);
  await reduced.getByRole('button',{name:'Resume motion'}).click();await reduced.waitForTimeout(120);
  check(await reduced.locator('html').getAttribute('data-scroll-motion')==='enabled',`${width}: explicit resume works even with reduced-motion preference`);
  await reduced.close();
 }
 console.log(JSON.stringify({assertions:assertions.length,passed:assertions.filter(x=>x.passed).length},null,2));
}finally{
 mkdirSync('.impeccable/review/motion',{recursive:true});writeFileSync('.impeccable/review/motion/checks.json',JSON.stringify(assertions,null,2));await browser?.close();server.kill('SIGTERM');
}
