import type { Metadata, Viewport } from 'next';
import './globals.css';
import ScrollMotion from '@/components/ScrollMotion';
export const metadata:Metadata={metadataBase:new URL('https://swiss-five-pi.vercel.app'),applicationName:'Izak Hyllested',appleWebApp:{title:'Izak',capable:false},title:{default:'Izak Hyllested — Graphic Designer & Creative Developer',template:'%s — Izak Hyllested'},description:'Graphic designer and creative developer in Copenhagen. Visual identities, digital interfaces and custom Next.js websites.',robots:{index:true,follow:true}};
export const viewport:Viewport={themeColor:'#000000',colorScheme:'dark',viewportFit:'cover'};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en" data-scroll-behavior="smooth"><body><a className="skip-link" href="#main">Skip to content</a><main id="main">{children}</main><ScrollMotion/><div className="browser-tint browser-tint-top" aria-hidden="true"/><div className="browser-tint browser-tint-bottom" aria-hidden="true"/></body></html>;
}
