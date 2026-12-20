import Link from 'next/link';
import type { ReactNode } from 'react';

export function Roll({children}:{children:ReactNode}) {
  return <span className="roll"><span>{children}</span><span aria-hidden="true">{children}</span></span>;
}
export function Header(){
 return <header className="header"><Link href="/" aria-label="Swiss Themes home"><Roll>Swiss<br/>Themes®</Roll></Link><nav aria-label="Main navigation"><Link href="/works"><Roll>Works</Roll></Link><Link href="/about"><Roll>About</Roll></Link></nav><a className="contact" href="mailto:mail@email.com"><Roll>Contact</Roll></a></header>;
}
export function Title({lines,as='h1'}:{lines:string[],as?:'h1'|'h2'}){
 const Tag=as;
 return <Tag className="display">{lines.map((line,i)=><span className="line" key={`${i}-${line}`}><span style={{'--line':i} as React.CSSProperties}>{line}</span></span>)}</Tag>;
}
export function Hero({lines,scrollTo,label='Discover more',image}:{lines:string[],scrollTo:string,label?:string,image?:{src:string,alt:string}}){
 return <section className={`panel hero ${image?'hero-image':''}`}>{image&&<img className="cover" src={image.src} alt={image.alt} fetchPriority="high"/>}<Header/><div className="hero-title"><Title lines={lines}/></div><a className="scroll-link" href={`#${scrollTo}`}><Roll>{label}</Roll></a></section>;
}
export function Tile({lines,href,label,video,poster,id}:{lines:string[],href:string,label:string,video?:string,poster?:string,id?:string}){
 return <Link href={href} id={id} className={`panel tile ${video?'tile-video':''}`}>
 {poster&&<img className="cover" src={poster} alt="" aria-hidden="true" loading="lazy"/>}
 {video&&<video className="cover" autoPlay muted loop playsInline preload="metadata" poster={poster} aria-hidden="true"><source src={video} type="video/mp4"/></video>}
 <span className="panel-label">{label}</span><Title lines={lines} as="h2"/><span className="bottom-rule"/>
 </Link>;
}
export function Footer({contact=true}:{contact?:boolean}){
 return <footer>{contact&&<div className="contact-marquee"><a href="mailto:support@swissthemes.design"><span>Work with us<span aria-hidden="true">&nbsp; Work with us&nbsp;</span></span></a><a href="mailto:support@swissthemes.design"><span>Hit us up<span aria-hidden="true">&nbsp; Hit us up&nbsp;</span></span></a></div>}<div className="footer-links"><Link href="/"><Roll>Swiss<br/>Themes®</Roll></Link><div><a href="https://www.youtube.com/" target="_blank" rel="noreferrer"><Roll>Youtube</Roll></a><a href="https://www.instagram.com/" target="_blank" rel="noreferrer"><Roll>Instagram</Roll></a></div><a href="https://shop.swissthemes.design/buy/04266b88-3e7b-4841-b67b-508bdd3d07b7" target="_blank" rel="noreferrer"><Roll>Get this<br/>template</Roll></a></div></footer>;
}
