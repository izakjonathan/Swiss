import {Hero,Footer,SlidingLines,Story,Media} from '@/components/Site';
import content from '@/lib/content.json';
export const metadata={title:'About',description:content.about.story};
export default function About(){return <div className="site site-about">
 <div className="story-track"><span className="story-anchor" id="studio"/><div className="hero-scene"><Hero section="about" lines={['Izak','Hyllested']} scrollTo="studio" alternate="Discover more"/></div></div>
 <Story lines={['Design','+ Code']} copy={content.about.story} meta={<>{content.location}<br/>{content.role} / {content.availability}</>} about/>
 <section className="studio-scene" id="studio-image"><div className="panel studio-image"><Media image={content.about.image} parallax/><div className="image-caption"><span>{content.name}</span><span>{content.location}</span></div></div></section>
 <SlidingLines className="contact-list" items={[{text:'Email me',href:`mailto:${content.email}`},{text:'The works',href:'/works'},{text:'Services',href:'/services'}]}/>
 <Footer contact={false}/>
 </div>;}
