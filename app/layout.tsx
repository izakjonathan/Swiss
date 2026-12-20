import type { Metadata, Viewport } from 'next';
import './globals.css';
import MotionControl from '@/components/MotionControl';
import ScrollMotion from '@/components/ScrollMotion';
export const metadata:Metadata={title:{default:'Swiss Minimal',template:'%s — Swiss Minimal'},description:'A minimal creative studio portfolio. Built with Next.js.',robots:{index:false,follow:false}};
export const viewport:Viewport={themeColor:'#000000',colorScheme:'dark',viewportFit:'cover'};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en" data-scroll-behavior="smooth"><body><a className="skip-link" href="#main">Skip to content</a><main id="main">{children}</main><ScrollMotion/><MotionControl/><div className="browser-tint browser-tint-top" aria-hidden="true"/><div className="browser-tint browser-tint-bottom" aria-hidden="true"/></body></html>;
}
