'use client';
import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {advanceScrollSpring,cardResponse,contactResponse,galleryResponse,introResponse,aboutResponse,storyResponse,visualRest,type ScrollSpring,type SpringResponse} from '@/lib/scroll-spring';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
type Effect=ScrollSpring&{element:HTMLElement;start:number;height:number;response:SpringResponse;kind:'card'|'fade';written:string;scale:ScrollSpring};
export default function ScrollMotion(){
 const pathname=usePathname();
 useEffect(()=>{
  const root=document.documentElement,preference=matchMedia('(prefers-reduced-motion: reduce)'),displayMode=matchMedia('(display-mode: standalone)');
  const installed=()=>displayMode.matches||!!(navigator as Navigator&{standalone?:boolean}).standalone;
  let installedHeight=parseFloat(root.style.getPropertyValue('--installed-viewport-height'))||0,installedWidth=innerWidth;
  function syncInstalledViewport(){
   const standalone=installed();root.dataset.displayMode=standalone?'standalone':'browser';
   if(!standalone){root.style.removeProperty('--installed-viewport-height');root.style.removeProperty('--installed-safe-bottom');return;}
   const viewport=window.visualViewport;
   // The editor keyboard and pinch zoom must not resize the scroll stages.
   if(document.querySelector('dialog[open]')||document.activeElement?.matches('input,textarea,[contenteditable=true]')||Math.abs((viewport?.scale??1)-1)>.01)return;
   const height=Math.floor(Math.min(innerHeight,viewport?.height??innerHeight));
   if(height<=0||(installedHeight&&innerWidth===installedWidth&&height<installedHeight*.7))return;
   if(height!==installedHeight||innerWidth!==installedWidth){installedHeight=height;installedWidth=innerWidth;root.style.setProperty('--installed-viewport-height',`${height}px`);}
   const bottom=getComputedStyle(root).getPropertyValue('--safe-bottom').trim()||'0px';
   if(root.style.getPropertyValue('--installed-safe-bottom')!==bottom)root.style.setProperty('--installed-safe-bottom',bottom);
  }
  const groups=Array.from(document.querySelectorAll<HTMLElement>('[data-stack]'));
  const lines=Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-line]'));
  const videos=Array.from(document.querySelectorAll<HTMLVideoElement>('video'));
  const visible=new Map<HTMLVideoElement,boolean>(),mediaState=new Map<HTMLVideoElement,boolean>(),sceneStarts=new Map<Element,number>();
  const parallax=document.querySelector<HTMLElement>('.parallax-media'),studio=document.querySelector<HTMLElement>('.studio-scene');
  let effects:Effect[]=[],contact:ScrollSpring|null=null,enabled=false,maximum=1,studioStart=0,frame=0,lastTime=0;
  const lineWritten=new Map<HTMLElement,string>();
  function update(time:number){
   frame=0;const dt=lastTime?Math.max(0,(time-lastTime)/1000):1/60;lastTime=time;const y=scrollY;let moving=false;
   for(const effect of effects){
    const progress=clamp((y-effect.start)/effect.height),target=enabled?(effect.kind==='fade'?1-progress:progress):(effect.kind==='fade'?1:0);
    const next=enabled?advanceScrollSpring(effect,target,dt,effect.response,effect.kind==='fade'?visualRest:undefined):{position:target,velocity:0};Object.assign(effect,next);
    moving ||= next.position!==target||next.velocity!==0;
    const p=clamp(next.position);
    if(effect.kind==='card'){
     const scaleTarget=enabled?1-.35*progress:1;
     effect.scale=enabled?advanceScrollSpring(effect.scale,scaleTarget,dt,effect.response,visualRest):{position:1,velocity:0};
     moving ||= effect.scale.position!==scaleTarget||effect.scale.velocity!==0;
    }
    const scale=Math.max(.65,Math.min(1,effect.scale.position));
    const value=effect.kind==='fade'?String(p):enabled?`perspective(1200px) translateY(${-100*p}px) scale(${scale})`:'';
    if(value!==effect.written){effect.element.style[effect.kind==='fade'?'opacity':'transform']=value;effect.written=value;}
   }
   const target=enabled?clamp((maximum-y)/maximum):0;
   contact=enabled?advanceScrollSpring(contact??{position:target,velocity:0},target,dt,contactResponse):{position:0,velocity:0};
   moving ||= contact.position!==target||contact.velocity!==0;
   const focused=document.activeElement?.closest('.scroll-row');
   for(const line of lines){const x=focused===line.parentElement?0:clamp(contact.position)*Number(line.dataset.offset);const value=`translate3d(${x}px,0,0)`;if(lineWritten.get(line)!==value){line.style.transform=value;lineWritten.set(line,value);}}
   if(parallax)parallax.style.transform=enabled?`translateY(${(y-studioStart-20)*.5}px)`:'';
   if(moving&&enabled&&!document.hidden)frame=requestAnimationFrame(update);
  }
  function schedule(){if(!frame){lastTime=0;frame=requestAnimationFrame(update);}}
  function syncVideos(){
   for(const video of videos){
    const scene=video.closest('.stack-scene'),next=scene?.nextElementSibling,nextStart=next?sceneStarts.get(next):undefined;
    const play=enabled&&!document.hidden&&visible.get(video)===true&&!(nextStart!==undefined&&scrollY>=nextStart);
    if(mediaState.get(video)===play)continue;mediaState.set(video,play);
    if(play)void video.play().catch(()=>{});else video.pause();
   }
  }
  const top=(el:HTMLElement)=>el.getBoundingClientRect().top+scrollY;
  function measure(){
   syncInstalledViewport();
   // Short landscape viewports use the existing reading flow so pinned cards cannot hide copy.
   enabled=(root.dataset.motion?root.dataset.motion==='playing':!preference.matches)&&!matchMedia('(max-height:500px) and (orientation:landscape)').matches;
   root.dataset.scrollMotion=enabled?'enabled':'disabled';
   const previous=new Map(effects.map(e=>[e.element,e]));const next:Effect[]=[];sceneStarts.clear();
   function add(element:HTMLElement,start:number,height:number,kind:Effect['kind'],response:SpringResponse){const old=previous.get(element),p=clamp((scrollY-start)/height);next.push({element,start,height,kind,response,position:old?.position??(kind==='fade'?1-p:p),velocity:old?.velocity??0,written:old?.written??'',scale:old?.scale??{position:1-.35*p,velocity:0}});}
   for(const group of groups){
    const scenes=Array.from(group.children) as HTMLElement[];let start=top(group);const height=scenes[0]?.offsetHeight||innerHeight,viewport=height;
    scenes.forEach((scene,i)=>{
     sceneStarts.set(scene,start);const panel=scene.firstElementChild as HTMLElement;
     if(group.dataset.stack==='works'){
      if(i===0)add(panel,top(group)+height+20-viewport-1,viewport,'fade',introResponse);
      else add(panel,top(group)+2*height-viewport+99+(i-1)*height,viewport,'card',cardResponse);
     }else if(i<scenes.length-1)add(panel,start+scene.offsetHeight+20-viewport-1,viewport,'card',group.dataset.stack==='gallery'?galleryResponse:cardResponse);
     start+=scene.offsetHeight+20;
    });
   }
   const story=document.querySelector<HTMLElement>('.fixed-story'),gallery=document.querySelector<HTMLElement>('.gallery');
   studioStart=studio?top(studio):0;
   if(story){const h=document.querySelector<HTMLElement>('.hero-scene')?.offsetHeight||innerHeight;const about=story.classList.contains('about-story');add(story,about?studioStart-h*.5+79:(gallery?top(gallery):2*h)-h-1,h,'fade',about?aboutResponse:storyResponse);}
   effects=next;
   // Match the CSS scene viewport; collapsing browser chrome must not change progress mid-gesture.
   const viewport=installed()?(installedHeight||innerHeight):(document.querySelector<HTMLElement>('.stack-scene,.hero-scene')?.offsetHeight||innerHeight);
   maximum=Math.max(1,document.documentElement.scrollHeight-viewport);
   contact??={position:enabled?clamp((maximum-scrollY)/maximum):0,velocity:0};mediaState.clear();syncVideos();schedule();
  }
  function onVisualResize(){if(installed())measure();}
  function onScroll(){schedule();syncVideos();}function onVisibility(){syncVideos();if(document.hidden){cancelAnimationFrame(frame);frame=0;lastTime=0;}else{if(installed())measure();schedule();}}
  const observer=new IntersectionObserver(entries=>{entries.forEach(e=>visible.set(e.target as HTMLVideoElement,e.isIntersecting));syncVideos();},{threshold:.01,rootMargin:`${innerHeight}px 0px`});videos.forEach(v=>observer.observe(v));
  const settings=new MutationObserver(measure);settings.observe(root,{attributes:true,attributeFilter:['data-motion']});
  const geometry=new ResizeObserver(measure);const site=document.querySelector('.site');if(site)geometry.observe(site);
  window.visualViewport?.addEventListener('resize',onVisualResize);addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',measure);document.addEventListener('visibilitychange',onVisibility);document.addEventListener('focusin',schedule);document.addEventListener('focusout',schedule);preference.addEventListener('change',measure);measure();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();settings.disconnect();geometry.disconnect();window.visualViewport?.removeEventListener('resize',onVisualResize);removeEventListener('scroll',onScroll);removeEventListener('resize',measure);document.removeEventListener('visibilitychange',onVisibility);document.removeEventListener('focusin',schedule);document.removeEventListener('focusout',schedule);preference.removeEventListener('change',measure);effects.forEach(e=>{e.element.style.transform='';e.element.style.opacity='';});lines.forEach(e=>e.style.transform='');if(parallax)parallax.style.transform='';delete root.dataset.scrollMotion;};
 },[pathname]);
 return null;
}
