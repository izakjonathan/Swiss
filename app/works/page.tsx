import Link from 'next/link';
import {Hero,Title,Footer} from '@/components/Site';
import content from '@/lib/content.json';
import styles from '@/components/Portfolio.module.css';
export const metadata={title:'Selected Work',description:'Selected design and development projects by Izak Hyllested.'};
export default function Works(){return <div className="site site-works">
 <div className="panel-stack work-track" data-stack="home">
 <div className="stack-scene"><Hero section="works" lines={['The','Works']} scrollTo="collection-list" alternate="Explore"/></div>
 {content.projects.map((p,i)=><div className="stack-scene" id={i===0?'collection-list':undefined} key={p.slug}><Link data-color-section="works" className={`panel tile project-tile ${styles.project}`} href={`/works/${p.slug}`}><div className="panel-label">{p.category}<br/>{p.year} / {p.status}</div><div className={`tile-content ${styles.projectContent}`}><Title lines={p.title} as="h2" entrance/><p className={styles.copy}>{p.description}</p></div></Link></div>)}
 </div><Footer light/>
 </div>;}
