'use client';

import {useEffect} from 'react';
import {usePathname} from 'next/navigation';
import {advanceScrollSpring, contactResponse, type ScrollSpring} from '@/lib/scroll-spring';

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
  type Card=ScrollSpring & {element:HTMLElement;start:number;height:number;written:string};
  let cards:Card[]=[];
  let frame=0,previousTime=0,maximum=1,enabled=false;
  let contact:ScrollSpring|null=null;
  const contactWritten=new Map<HTMLElement,string>();
  const mediaState=new Map<HTMLVideoElement,boolean>();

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

  function update(time:number){
   frame=0;
   const seconds=previousTime?Math.min(.05,(time-previousTime)/1000):1/60;
   previousTime=time;
   const y=window.scrollY;
   let moving=false;
   for(let i=0;i<cards.length-1;i++){
    const card=cards[i];
    const target=enabled?clamp((y-card.start-20)/card.height):0;
    const next=enabled?advanceScrollSpring(card,target,seconds):{position:0,velocity:0};
    card.position=next.position;card.velocity=next.velocity;
    moving ||= next.position!==target||next.velocity!==0;
    const progress=clamp(next.position);
    const transform=enabled?`perspective(1200px) translateY(${-100*progress}px) scale(${1-.35*progress})`:'';
    if(transform!==card.written){card.element.style.transform=transform;card.written=transform;}
   }
   const contactTarget=enabled?clamp((maximum-y)/maximum):0;
   contact=enabled?advanceScrollSpring(contact??{position:contactTarget,velocity:0},contactTarget,seconds,contactResponse):{position:0,velocity:0};
   moving ||= contact.position!==contactTarget||contact.velocity!==0;
   const focusedLine=document.activeElement?.closest('.contact-marquee>a');
   contactLines.forEach((line,i)=>{
    const offset=focusedLine===line.parentElement?0:clamp(contact!.position)*(i%2?1550:-1360);
    const transform=`translate3d(${offset}px,0,0)`;
    if(contactWritten.get(line)!==transform){line.style.transform=transform;contactWritten.set(line,transform);}
   });
   if(moving&&enabled&&!document.hidden)frame=requestAnimationFrame(update);
  }
  function schedule(){if(!frame){previousTime=0;frame=requestAnimationFrame(update);}}
  function syncVideos(){
   const y=window.scrollY;
   for(const video of videos){
    const scene=video.closest<HTMLElement>('.stack-scene');
    const index=scene?scenes.indexOf(scene):-1;
    const nextStart=index>=0&&index+1<scenes.length?cards[index+1]?.start:undefined;
    const covered=nextStart!==undefined&&y>=nextStart;
    const play=enabled&&!document.hidden&&visibility.get(video)===true&&!covered;
    if(mediaState.get(video)===play)continue;
    mediaState.set(video,play);
    if(play)void video.play().catch(()=>{});
    else video.pause();
   }
  }
  function onScroll(){schedule();syncVideos();}
  function onVisibility(){syncVideos();schedule();}
  function measure(){
   enabled=root.dataset.motion?root.dataset.motion==='playing':!preference.matches;
   root.dataset.scrollMotion=enabled?'enabled':'disabled';
   let start=0;
   const group=document.querySelector<HTMLElement>('.panel-stack');
   if(group)start=group.getBoundingClientRect().top+window.scrollY;
   const existing=new Map(cards.map(card=>[card.element,card]));
   const allCards=scenes.map(scene=>{
    const element=scene.firstElementChild as HTMLElement;
    const previous=existing.get(element);
    const initial=enabled?clamp((window.scrollY-start-20)/scene.offsetHeight):0;
    const card={element,start,height:scene.offsetHeight,position:previous?.position??initial,velocity:previous?.velocity??0,written:previous?.written??''};
    start+=scene.offsetHeight+20;return card;
   });
   cards=allCards;
   maximum=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
   for(const heading of headings){
    if(!enabled){heading.dataset.revealState='settled';revealObserver.unobserve(heading);}
   }
   contact??={position:enabled?clamp((maximum-window.scrollY)/maximum):0,velocity:0};
   mediaState.clear();syncVideos();schedule();
  }
  // The final card leaves with the document instead of shrinking behind the footer.
  const videoObserver=new IntersectionObserver(entries=>{
   for(const entry of entries)visibility.set(entry.target as HTMLVideoElement,entry.isIntersecting);
   syncVideos();
  },{threshold:.01});
  videos.forEach(video=>videoObserver.observe(video));
  const settingObserver=new MutationObserver(measure);
  settingObserver.observe(root,{attributes:true,attributeFilter:['data-motion']});
  const geometryObserver=new ResizeObserver(measure);
  const track=document.querySelector('.panel-stack');
  const footer=document.querySelector('footer');
  if(track)geometryObserver.observe(track);
  if(footer)geometryObserver.observe(footer);
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',measure);
  document.addEventListener('visibilitychange',onVisibility);
  document.addEventListener('focusin',schedule);
  document.addEventListener('focusout',schedule);
  preference.addEventListener('change',measure);
  measure();
  return ()=>{
   cancelAnimationFrame(frame);revealObserver.disconnect();videoObserver.disconnect();settingObserver.disconnect();geometryObserver.disconnect();
   window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',measure);
   document.removeEventListener('visibilitychange',onVisibility);document.removeEventListener('focusin',schedule);
   document.removeEventListener('focusout',schedule);
   preference.removeEventListener('change',measure);
   for(const card of cards)card.element.style.transform='';
   contactLines.forEach(line=>line.style.transform='');
   headings.forEach(heading=>delete heading.dataset.revealState);
   delete root.dataset.scrollMotion;
  };
 },[pathname]);
 return null;
}
