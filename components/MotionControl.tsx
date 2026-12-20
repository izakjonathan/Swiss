'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
export default function MotionControl(){
 const [paused,setPaused]=useState<boolean|null>(null);
 const path=usePathname();
 useEffect(()=>{
  const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setPaused(preference.matches);
  sync();preference.addEventListener('change',sync);
  return ()=>preference.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{
  if(paused!==null)document.documentElement.dataset.motion=paused?'paused':'playing';
 },[paused,path]);
 return <button className="motion-toggle" type="button" aria-pressed={paused??false} disabled={paused===null} onClick={()=>setPaused(value=>!value)}>{paused?'Resume motion':'Pause motion'}</button>;
}
