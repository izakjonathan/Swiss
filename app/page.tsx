import { Hero, Tile, Footer } from '@/components/Site';
import content from '@/lib/content.json';
export default function Home(){return <>
 <Hero lines={['Swiss','Minimal','Template']} scrollTo="tile-wrapper-2"/>
 <Tile id="tile-wrapper-2" lines={['Works','(6)']} label="2021—2023" href="/works" video={content.video} poster={content.projects[0].images[0].src}/>
 <Tile lines={['The','Studio']} label="About" href="/about"/>
 <Tile lines={['Swiss','Design']} label="Discover our Framer templates" href="https://swissthemes.design/"/>
 <Footer/>
 </>;}
