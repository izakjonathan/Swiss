import Link from 'next/link';
import Image from 'next/image';
import type {ReactNode} from 'react';
import content from '@/lib/content.json';
import fontMetrics from '@/lib/font-metrics.json';
import {EditorButton} from '@/components/ColorEditor';
import type {SectionId} from '@/lib/theme';
import styles from './Site.module.css';

export function Roll({children,alternate=children}:{children:ReactNode;alternate?:ReactNode}){
 return <span className="roll"><span>{children}</span><span aria-hidden="true">{alternate}</span></span>;
}
export function Header(){
 return <header className="header"><div className="header-left"><Link className="brand" href="/" aria-label="Izak Hyllested home"><Roll>Izak<br/>Hyllested</Roll></Link><nav aria-label="Main navigation"><Link href="/works"><Roll>Works</Roll></Link><Link href="/about"><Roll>About</Roll></Link></nav></div><a className="contact" href={`mailto:${content.email}`}><Roll>Contact</Roll></a></header>;
}
export function Title({lines,as='h1',entrance=false,layout='center'}:{lines:string[];as?:'h1'|'h2';entrance?:boolean;layout?:'center'|'landing'}){
 const Tag=as;
 // Precomputed advances keep server-rendered titles fitted before hydration.
 const style:Record<string,number>={'--title-lines':lines.length};
 for(const family of ['switzer','bricolage'] as const)for(const casing of ['upper','title'] as const){
  const widths:Record<string,number>=fontMetrics[family];
  style[`--measure-${family}-${casing}`]=Math.max(1,...lines.map(line=>{
   const text=casing==='upper'?line.toUpperCase():line.replace(/(^|\s)(\S)/g,(_,space,letter)=>space+letter.toUpperCase());
   return Array.from(text).reduce((sum,char)=>sum+(widths[char]??.75)-.06,0)+.12;
  }));
 }
 return <Tag className={`display${entrance?' entrance':''}${layout==='landing'?' '+styles.landingTitle:''}`} aria-label={lines.join(' ')} style={style as React.CSSProperties}>{lines.map((line,i)=><span className="line" key={`${i}-${line}`}><span style={{'--line':i} as React.CSSProperties}>{layout==='landing'&&i===1?<><span>{line.slice(0,line.lastIndexOf('&')).trim()}</span><span>&</span></>:line}</span></span>)}</Tag>;
}
export function Media({image,video,priority=false,parallax=false}:{image:{src:string;alt:string};video?:string;priority?:boolean;parallax?:boolean}){
 return <div className={`media${parallax?' parallax-media':''}`}><Image src={image.src} alt={image.alt} fill sizes="100vw" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>{video&&<video autoPlay muted loop playsInline preload={priority?'auto':'metadata'} poster={image.src} aria-hidden="true"><source src={video} type="video/mp4"/></video>}</div>;
}
export function Hero({lines,scrollTo,label='Please scroll',alternate='Discover more',image,video,section='home',titleLayout='center'}:{lines:string[];scrollTo:string;label?:string;alternate?:string;image?:{src:string;alt:string};video?:string;section?:SectionId;titleLayout?:'center'|'landing'}){
 return <section className={`panel hero${image?' hero-image':''}`} data-color-section={image?undefined:section}>{image&&<Media image={image} video={video} priority/>}<Header/><div className="hero-title"><Title lines={lines} entrance layout={titleLayout}/></div><a className="scroll-link" href={`#${scrollTo}`} aria-label={label}><span className="scroll-link-inner"><Roll alternate={alternate}>{label}</Roll></span></a></section>;
}
export function Tile({lines,href,label,video,poster,id,last=false,section='home'}:{lines:string[];href:string;label:string;video?:string;poster?:string;id?:string;last?:boolean;section?:SectionId}){
 return <Link href={href} target={href.startsWith('http')?'_blank':undefined} rel={href.startsWith('http')?'noreferrer':undefined} id={id} data-color-section={poster?undefined:section} className={`panel tile${poster?' tile-image':''}${video?' tile-video':''}${last?' template-tile':''}`}>
 {poster&&<Media image={{src:poster,alt:''}} video={video}/>}
 <span className="panel-label">{label}</span><div className="tile-content"><Title lines={lines} as="h2" entrance/></div>
 </Link>;
}
export type ContactLine={text:string;href?:string};
export function SlidingLines({items,className=''}:{items:ContactLine[];className?:string}){
 return <div className={`contact-marquee ${className}`}><div className="sliders">{items.map((item,i)=>{
  const text=<span className="scroll-line" data-scroll-line data-offset={i%2?1550:-1360}><span className="scroll-copy">{item.text}</span></span>;
  return item.href?<a className="scroll-row" href={item.href} key={i}>{text}</a>:<div className="scroll-row" key={i}>{text}</div>;
 })}</div></div>;
}
export function Footer({contact=true,lines,light=false}:{contact?:boolean;lines?:string[];light?:boolean}){
 const items=(lines||['Work with me','Let’s talk']).map(text=>({text,href:`mailto:${content.email}`}));
 return <footer className={light?'light-footer':''}>{contact&&<SlidingLines items={items} className={styles.footerMarquee}/>}<div className="footer-links"><Link href="/"><Roll>Izak<br/>Hyllested</Roll></Link><div><EditorButton/><Link href="/services"><Roll>Services</Roll></Link></div><a href={`mailto:${content.email}`}><Roll>Start a<br/>project</Roll></a></div></footer>;
}
export function Story({lines,copy,meta,about=false}:{lines:string[];copy:string;meta:ReactNode;about?:boolean}){
 return <section className={`fixed-story${about?' about-story':''}`} aria-label={about?'About Izak':'Project overview'}><div className="story"><div className="story-meta">{meta}</div><div className="story-content"><Title lines={lines} as="h2"/><div className="story-copy"><p>{copy}</p></div></div></div></section>;
}
