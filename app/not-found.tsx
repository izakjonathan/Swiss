import Link from 'next/link';
import {Hero,Footer} from '@/components/Site';
export default function NotFound(){return <div className="site"><div className="hero-scene"><Hero lines={['Not','Found']} scrollTo="return-home"/></div><div className="panel error-panel" id="return-home"><p>This page could not be found.</p><Link href="/">Return home</Link></div><Footer contact={false}/></div>;}
