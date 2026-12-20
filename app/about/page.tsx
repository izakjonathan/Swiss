import {Hero,Title,Footer,SlidingLines,Story,Media} from '@/components/Site';
import content from '@/lib/content.json';
export const metadata={title:'About'};
export default function About(){return <div className="site site-about">
 <div className="story-track"><span className="story-anchor" id="studio"/><div className="hero-scene"><Hero lines={['The','Studio']} scrollTo="studio" alternate="This is us"/></div></div>
 <Story lines={['Tokyo','JPN']} copy={content.about.story} meta="Swiss Themes Studio" about/>
 <section className="studio-scene" id="studio-image"><div className="panel studio-image"><Media image={content.about.image} parallax/><div className="image-caption"><span>Swiss Themes Studio</span><span>Tokyo City</span></div></div></section>
 <SlidingLines className="contact-list" items={[{text:'Drop us a line',href:'mailto:mail@email.com'},{text:'Framer',href:'https://www.framer.com?via=swissthemes'},{text:'Instagram',href:'https://www.instagram.com'},{text:'Twitter',href:'https://www.twitter.com'},{text:'+81 3 543 256',href:'tel:+813543256'}]}/>
 <Footer contact={false}/>
 </div>;}
