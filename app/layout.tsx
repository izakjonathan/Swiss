import type { Metadata, Viewport } from 'next';
import './globals.css';
import {Bricolage_Grotesque} from 'next/font/google';
const bricolage=Bricolage_Grotesque({weight:'400',subsets:['latin'],display:'swap',variable:'--font-bricolage'});
import ScrollMotion from '@/components/ScrollMotion';
import ColorEditor from '@/components/ColorEditor';
import {readCachedTheme} from '@/lib/theme-store';
import {defaultTheme,themeCss} from '@/lib/theme';
export const metadata:Metadata={metadataBase:new URL('https://swiss-five-pi.vercel.app'),applicationName:'Izak Hyllested',appleWebApp:{title:'Izak',capable:false},title:{default:'Izak Hyllested — Graphic Designer & Creative Developer',template:'%s — Izak Hyllested'},description:'Graphic designer and creative developer in Copenhagen. Visual identities, digital interfaces and custom Next.js websites.',robots:{index:true,follow:true}};
export const viewport:Viewport={themeColor:'#000000',colorScheme:'dark',viewportFit:'cover'};
export default async function RootLayout({children}:{children:React.ReactNode}){
 const colours=await readCachedTheme().catch(()=>({theme:defaultTheme(),revision:null,available:false}));
 return <html className={bricolage.variable} lang="en" data-font-family={colours.theme.typography.family} data-text-case={colours.theme.typography.casing} data-scroll-behavior="smooth"><head><style id="section-colours">{themeCss(colours.theme)}</style></head><body><ColorEditor initial={colours}><a className="skip-link" href="#main">Skip to content</a><main id="main">{children}</main><ScrollMotion/><div className="browser-tint browser-tint-top" aria-hidden="true"/><div className="browser-tint browser-tint-bottom" aria-hidden="true"/></ColorEditor></body></html>;
}
