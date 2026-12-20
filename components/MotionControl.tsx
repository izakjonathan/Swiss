'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
export default function MotionControl(){
 const [paused,setPaused]=useState(false);
 const path=usePathname();
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setPaused(preference.matches);
  sync();preference.addEventListener('change',sync);
  return ()=>preference.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{
  document.documentElement.dataset.motion=paused?'paused':'playing';
  for(const video of document.querySelectorAll('video')){
   if(paused)video.pause();else void video.play().catch(()=>{});
  }
 },[paused,path]);
 return <button className="motion-toggle" type="button" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?'Resume motion':'Pause motion'}</button>;
}
