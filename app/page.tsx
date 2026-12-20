import {Hero,Tile,Footer} from '@/components/Site';
import content from '@/lib/content.json';
export default function Home(){return <div className="site site-home">
 <div className="panel-stack" data-stack="home">
 <div className="stack-scene"><Hero lines={['Swiss','Minimal','Template']} scrollTo="tile-wrapper-2"/></div>
 <div className="stack-scene" id="tile-wrapper-2"><Tile lines={['Works','(6)']} label="2021—2023" href="/works" video={content.video} poster={content.projects[0].images[0].src}/></div>
 <div className="stack-scene"><Tile lines={['The','Studio']} label="About" href="/about"/></div>
 <div className="stack-scene"><Tile lines={['Swiss','Design']} label="Discover our Framer templates" href="https://swissthemes.design/" last/></div>
 </div><Footer/>
 </div>;}
