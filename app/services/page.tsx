import {Hero,Title,Footer} from '@/components/Site';
import content from '@/lib/content.json';
import styles from '@/components/Portfolio.module.css';
export const metadata={title:'Services',description:content.servicesIntro};
export default function Services(){return <div className="site site-services">
 <div className="panel-stack" data-stack="home">
 <div className="stack-scene"><Hero section="services" lines={['Design','+ Code']} scrollTo="services-list" alternate="My services"/></div>
 {content.services.map((service,i)=><div className="stack-scene" id={i===0?'services-list':undefined} key={service.label}><section data-color-section="services" className={`panel ${styles.editorial}`}><div className="panel-label">{service.label}</div><div className={styles.editorialContent}><Title lines={service.title} as="h2"/><p className={styles.copy}>{service.copy}</p><p className={styles.tags}>{service.tags.join(' / ')}</p></div></section></div>)}
 </div><section className={styles.intro} aria-label="Design and development"><p>{content.servicesIntro}</p></section><Footer/>
 </div>;}
