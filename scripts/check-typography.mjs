import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const target=process.env.MOTION_TARGET||'http://127.0.0.1:3000';
const server=process.env.MOTION_TARGET?null:spawn('node',['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1'],{stdio:'ignore',env:{...process.env,SWISS_THEME_LOCAL:'1'}});
const out='.impeccable/review/typography';mkdirSync(out,{recursive:true});let browser,context,original,latestRevision;const checks=[],errors=[];
const check=(value,name)=>{assert.ok(value,name);checks.push(name)};
try{
 if(server)for(let i=0;i<60;i++){try{if((await fetch(target)).ok)break}catch{}await new Promise(r=>setTimeout(r,200))}
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,...(process.env.MOTION_TARGET&&process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{})});
 context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true,reducedMotion:'reduce'});
 const api=context.request;original=await(await api.get(target+'/api/theme')).json();latestRevision=original.revision;
 const legacy={version:1,sections:original.theme.sections};const migration=await api.post(target+'/api/theme',{data:{theme:legacy,revision:latestRevision},headers:{Origin:target}});assert.equal(migration.status(),200);const migrated=await migration.json();latestRevision=migrated.revision;
 assert.deepEqual(migrated.theme.sections,original.theme.sections);check(migrated.theme.version===2&&migrated.theme.typography.family==='bricolage','Legacy colours migrate without palette loss');
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(target,{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Editor',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Editor',exact:true});await page.waitForFunction(()=>![...document.querySelectorAll('dialog input')].some(e=>e.disabled));
 check(await dialog.locator('input[name=font-family]').count()===2,'Exactly two font families');check(await dialog.locator('input[name=text-case]').count()===2,'Exactly two casing options');
 const desired=structuredClone(original.theme);desired.typography={family:'switzer',casing:'title'};
 await dialog.getByRole('radio',{name:'Switzer',exact:true}).check();await dialog.getByRole('radio',{name:'Title caps',exact:true}).check();
 check(await page.locator('html').getAttribute('data-font-family')==='switzer','Live font preview');check(await page.locator('.display').first().evaluate(e=>getComputedStyle(e).textTransform)==='capitalize','Live casing preview');
 await dialog.getByRole('button',{name:'Save globally',exact:true}).click();await dialog.getByText('Saved for everyone.',{exact:true}).waitFor();const saved=await(await api.get(target+'/api/theme')).json();latestRevision=saved.revision;
 assert.deepEqual(saved.theme.sections,original.theme.sections,'Typography save preserves all palettes');check(saved.theme.typography.family==='switzer'&&saved.theme.typography.casing==='title','Typography persists globally');
 const second=await browser.newContext({javaScriptEnabled:false,ignoreHTTPSErrors:true});const fresh=await second.newPage();await fresh.goto(target);check(await fresh.locator('html').getAttribute('data-font-family')==='switzer'&&await fresh.locator('html').getAttribute('data-text-case')==='title','Another visitor gets saved typography before JavaScript');await second.close();
 const bad=structuredClone(saved.theme);bad.typography.family='Arial';check((await api.post(target+'/api/theme',{data:{theme:bad,revision:latestRevision},headers:{Origin:target}})).status()===400,'Other font families rejected by server');
 await dialog.getByRole('button',{name:'Close',exact:true}).click();await page.getByRole('button',{name:'Editor',exact:true}).click();await page.waitForFunction(()=>![...document.querySelectorAll('dialog input')].some(e=>e.disabled));await dialog.getByRole('radio',{name:'Bricolage Grotesque',exact:true}).check();await page.keyboard.press('Escape');check(await page.locator('html').getAttribute('data-font-family')==='switzer','Closing cancels unsaved typography');
 if(!process.env.TYPOGRAPHY_PERSISTENCE_ONLY)for(const family of ['switzer','bricolage'])for(const casing of ['upper','title']){
  const theme={...original.theme,typography:{family,casing}};const response=await api.post(target+'/api/theme',{data:{theme,revision:latestRevision},headers:{Origin:target}});assert.equal(response.status(),200);latestRevision=(await response.json()).revision;
  console.log('Checking',family,casing);
  for(const [width,height]of [[320,568],[390,844],[430,932],[1440,960]]){
   await page.setViewportSize({width,height});
   for(const route of ['/','/works','/about','/services','/works/bar-os','/works/rummy-500','/works/product-dashboard','/works/employee-app','/works/portfolio']){
    await page.goto(target+route,{waitUntil:'domcontentloaded'});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(100);
    const issues=await page.evaluate(()=>{const issues=[];for(const e of document.querySelectorAll('.line>span')){const range=document.createRange();range.selectNodeContents(e);const r=range.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();if(r.width>p.width+1)issues.push({text:e.textContent,width:r.width,available:p.width});}if(document.documentElement.scrollWidth>innerWidth)issues.push('horizontal overflow');for(const selector of ['.hero-title','.tile-content','[class*=editorialContent]'])for(const e of document.querySelectorAll(selector)){const p=e.getBoundingClientRect();for(const child of e.children){const r=child.getBoundingClientRect();if(r.bottom>p.bottom+3||r.top<p.top-3)issues.push({selector,text:child.textContent?.slice(0,30),top:r.top-p.top,bottom:r.bottom-p.bottom});}}return issues});
    assert.deepEqual(issues,[],`${family}/${casing}/${width}${route}`);checks.push(`${family}/${casing}/${width}${route}`);
    if(route==='/'&&width===390)await page.screenshot({path:`${out}/${family}-${casing}.png`});
   }
  }
 }
 check(errors.length===0,'No browser errors');console.log(JSON.stringify({passed:checks.length,errors}));
}finally{
 if(context&&original&&latestRevision!==undefined&&latestRevision!==original.revision){const response=await context.request.post(target+'/api/theme',{data:{theme:original.theme,revision:latestRevision},headers:{Origin:target}});if(response.status()!==200){console.error('Restore conflict',response.status());process.exitCode=1}else for(const route of ['/','/works','/about','/services','/works/bar-os','/works/rummy-500','/works/product-dashboard','/works/employee-app','/works/portfolio'])await context.request.get(target+route)}
 writeFileSync(out+'/checks.json',JSON.stringify({checks,errors},null,2));await browser?.close();server?.kill();
}
