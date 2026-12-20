import Link from 'next/link';
import type {ReactNode} from 'react';

export function Roll({children,alternate=children}:{children:ReactNode;alternate?:ReactNode}){
 return <span className="roll"><span>{children}</span><span aria-hidden="true">{alternate}</span></span>;
}
export function Header(){
 return <header className="header"><div className="header-left"><Link className="brand" href="/" aria-label="Swiss Themes home"><Roll>Swiss<br/>Themes®</Roll></Link><nav aria-label="Main navigation"><Link href="/works"><Roll>Works</Roll></Link><Link href="/about"><Roll>About</Roll></Link></nav></div><a className="contact" href="mailto:mail@email.com"><Roll>Contact</Roll></a></header>;
}
export function Title({lines,as='h1',entrance=false}:{lines:string[];as?:'h1'|'h2';entrance?:boolean}){
 const Tag=as;
 return <Tag className={`display${entrance?' entrance':''}`}>{lines.map((line,i)=><span className="line" key={`${i}-${line}`}><span style={{'--line':i} as React.CSSProperties}>{line}</span></span>)}</Tag>;
}
export function Media({image,video,priority=false,parallax=false}:{image:{src:string;alt:string};video?:string;priority?:boolean;parallax?:boolean}){
 return <div className={`media${parallax?' parallax-media':''}`}><img src={image.src} alt={image.alt} loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'}/>{video&&<video autoPlay muted loop playsInline preload={priority?'auto':'metadata'} poster={image.src} aria-hidden="true"><source src={video} type="video/mp4"/></video>}</div>;
}
export function Hero({lines,scrollTo,label='Please scroll',alternate='Discover more',image,video}:{lines:string[];scrollTo:string;label?:string;alternate?:string;image?:{src:string;alt:string};video?:string}){
 return <section className={`panel hero${image?' hero-image':''}`}>{image&&<Media image={image} video={video} priority/>}<Header/><div className="hero-title"><Title lines={lines} entrance/></div><a className="scroll-link" href={`#${scrollTo}`}><span className="scroll-link-inner"><Roll alternate={alternate}>{label}</Roll></span></a></section>;
}
export function Tile({lines,href,label,video,poster,id,last=false}:{lines:string[];href:string;label:string;video?:string;poster?:string;id?:string;last?:boolean}){
 return <Link href={href} target={href.startsWith('http')?'_blank':undefined} rel={href.startsWith('http')?'noreferrer':undefined} id={id} className={`panel tile${video?' tile-video':''}${last?' template-tile':''}`}>
 {poster&&<Media image={{src:poster,alt:''}} video={video}/>}
 <span className="panel-label">{label}</span><div className="tile-content"><Title lines={lines} as="h2" entrance/></div>
 </Link>;
}
export type ContactLine={text:string;href?:string};
export function SlidingLines({items,fitFirst=false,className=''}:{items:ContactLine[];fitFirst?:boolean;className?:string}){
 return <div className={`contact-marquee ${className}`}><div className="sliders">{items.map((item,i)=>{
  const text=<span className="scroll-line" data-scroll-line data-offset={i%2?1550:-1360}><span className={`scroll-copy${fitFirst&&i===0?' fit-copy':''}`}>{item.text}</span></span>;
  return item.href?<a className="scroll-row" href={item.href} key={i}>{text}</a>:<div className="scroll-row" key={i}>{text}</div>;
 })}</div></div>;
}
export function Footer({contact=true,lines,light=false}:{contact?:boolean;lines?:string[];light?:boolean}){
 const items=(lines||['Work with us','Hit us up']).map(text=>({text,href:lines&&!light?undefined:'mailto:support@swissthemes.design'}));
 return <footer className={light?'light-footer':''}>{contact&&<SlidingLines items={items} fitFirst={!lines}/>}<div className="footer-links"><Link href="/"><Roll>Swiss<br/>Themes®</Roll></Link><div><a href="https://www.youtube.com/" target="_blank" rel="noreferrer"><Roll>Youtube</Roll></a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Roll>Instagram</Roll></a></div><a href="https://shop.swissthemes.design/buy/04266b88-3e7b-4841-b67b-508bdd3d07b7" target="_blank" rel="noreferrer"><Roll>Get this<br/>template</Roll></a></div></footer>;
}
export function Story({lines,copy,meta,about=false}:{lines:string[];copy:string;meta:ReactNode;about?:boolean}){
 return <section className={`fixed-story${about?' about-story':''}`} aria-label={about?'About the studio':'Project story'}><div className="story"><div className="story-meta">{meta}</div><div className="story-content"><Title lines={lines} as="h2"/><div className="story-copy"><p>{copy}</p></div></div></div></section>;
}
