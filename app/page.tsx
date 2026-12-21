import {Hero,Tile,Footer} from '@/components/Site';
import content from '@/lib/content.json';
export default function Home(){return <div className="site site-home">
 <div className="panel-stack" data-stack="home">
 <div className="stack-scene"><Hero titleLayout="landing" lines={content.hero} scrollTo="tile-wrapper-2"/></div>
 <div className="stack-scene" id="tile-wrapper-2"><Tile lines={['Works',`(${content.projects.length})`]} label="Selected work / 2026" href="/works" poster={content.artwork.src}/></div>
 <div className="stack-scene"><Tile section="about" lines={['Izak','Hyllested']} label="About / Copenhagen" href="/about"/></div>
 <div className="stack-scene"><Tile section="services" lines={['Design','+ Code']} label="Services / From concept to deployment" href="/services" last/></div>
 </div><Footer/>
 </div>;}
