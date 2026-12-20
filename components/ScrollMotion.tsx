'use client';

import {useEffect} from 'react';
import {usePathname} from 'next/navigation';

const clamp=(value:number)=>Math.max(0,Math.min(1,value));

export default function ScrollMotion(){
 const pathname=usePathname();
 useEffect(()=>{
  const root=document.documentElement;
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=Array.from(document.querySelectorAll<HTMLElement>('.stack-scene'));
  const contactLines=Array.from(document.querySelectorAll<HTMLElement>('.contact-marquee>a>span'));
  const videos=Array.from(document.querySelectorAll<HTMLVideoElement>('video'));
  const visibility=new Map<HTMLVideoElement,boolean>();
  let cards:{element:HTMLElement;start:number;height:number}[]=[];
  let frame=0,maximum=1,enabled=false;

  const revealObserver=new IntersectionObserver(entries=>{
   for(const entry of entries){
    if(!entry.isIntersecting)continue;
    const heading=entry.target as HTMLElement;
    heading.dataset.revealState='visible';
    revealObserver.unobserve(heading);
   }
  },{threshold:0,rootMargin:'0px 0px -8% 0px'});
  const headings=Array.from(document.querySelectorAll<HTMLElement>('.display[data-reveal]'));
  for(const heading of headings){
   // The server-rendered page remains readable without JavaScript.
   if(!heading.closest('.panel-stack')&&heading.getBoundingClientRect().top>=window.innerHeight){
    heading.dataset.revealState='pending';revealObserver.observe(heading);
   }
  }

  function update(){
   frame=0;
   const y=window.scrollY;
   for(const card of cards.slice(0,-1)){
    const progress=enabled?clamp((y-card.start-20)/card.height):0;
    card.element.style.transform=progress?`translateY(${-100*progress}px) scale(${1-.35*progress})`:'';
    card.element.style.willChange=progress>0&&progress<1?'transform':'';
   }
   if(!document.activeElement?.closest('.contact-marquee')){
    const remaining=enabled?clamp((maximum-y)/maximum):0;
    contactLines.forEach((line,i)=>{line.style.transform=`translateX(${remaining*window.innerWidth*(i%2?1.08:-.95)}px)`;});
   }
   for(const video of videos){
    const scene=video.closest<HTMLElement>('.stack-scene');
    const index=scene?scenes.indexOf(scene):-1;
    const nextStart=index>=0&&index+1<scenes.length?cards[index+1]?.start:undefined;
    const covered=nextStart!==undefined&&y>=nextStart;
    const play=enabled&&!document.hidden&&visibility.get(video)===true&&!covered;
    if(play&&video.paused)void video.play().catch(()=>{});
    else if(!play&&!video.paused)video.pause();
   }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  function measure(){
   enabled=root.dataset.motion?root.dataset.motion==='playing':!preference.matches;
   root.dataset.scrollMotion=enabled?'enabled':'disabled';
   let start=0;
   const group=document.querySelector<HTMLElement>('.panel-stack');
   if(group)start=group.getBoundingClientRect().top+window.scrollY;
   const allCards=scenes.map(scene=>{
    const card={element:scene.firstElementChild as HTMLElement,start,height:scene.offsetHeight};
    start+=scene.offsetHeight+20;return card;
   });
   cards=allCards;
   maximum=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
   for(const heading of headings){
    if(!enabled){heading.dataset.revealState='settled';revealObserver.unobserve(heading);}
   }
   schedule();
  }
  // The final card leaves with the document instead of shrinking behind the footer.
  const videoObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)visibility.set(entry.target as HTMLVideoElement,entry.isIntersecting);
   schedule();
  },{threshold:.01});
  videos.forEach(video=>videoObserver.observe(video));
  const settingObserver=new MutationObserver(measure);
  settingObserver.observe(root,{attributes:true,attributeFilter:['data-motion']});
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',measure);
  document.addEventListener('visibilitychange',schedule);
  document.addEventListener('focusout',schedule);
  preference.addEventListener('change',measure);
  measure();
  return ()=>{
   cancelAnimationFrame(frame);revealObserver.disconnect();videoObserver.disconnect();settingObserver.disconnect();
   window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);
   document.removeEventListener('visibilitychange',schedule);document.removeEventListener('focusout',schedule);
   preference.removeEventListener('change',measure);
   for(const card of cards){card.element.style.transform='';card.element.style.willChange='';}
   headings.forEach(heading=>delete heading.dataset.revealState);
   delete root.dataset.scrollMotion;
  };
 },[pathname]);
 return null;
}
