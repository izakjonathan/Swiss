import Link from 'next/link';
import {notFound} from 'next/navigation';
import {Hero,Footer,Story,Title} from '@/components/Site';
import content from '@/lib/content.json';
import styles from '@/components/Portfolio.module.css';
export function generateStaticParams(){return content.projects.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const p=content.projects.find(p=>p.slug===slug);return {title:p?.name||'Project',description:p?.description};}
export default async function Project({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const index=content.projects.findIndex(p=>p.slug===slug);const p=content.projects[index];if(!p)notFound();
 const previous=content.projects[(index+content.projects.length-1)%content.projects.length];
 const next=content.projects[(index+1)%content.projects.length];
 const sections=[{label:'Challenge',lines:['The','Challenge'],copy:p.challenge},{label:'Approach',lines:['The','Approach'],copy:p.approach},{label:'Solution',lines:['The','Solution'],copy:p.solution},{label:'Outcome',lines:['The','Outcome'],copy:p.outcome}];
 return <div className="site site-project">
 <div className="story-track"><span className="story-anchor" id="story"/><div className="hero-scene"><Hero section={`project-${p.slug}`} lines={p.title} scrollTo="story" label="Discover more" alternate="Please scroll"/></div></div>
 <Story lines={['The','Project']} copy={p.description} meta={<>{p.subtitle}<br/>{p.year} / {p.status}</>}/>
 <section className="panel-stack gallery" data-stack="gallery" aria-label={`${p.name} case study`}>{sections.map((section,i)=><div className="stack-scene" key={section.label}><article data-color-section={`project-${p.slug}`} className={`panel ${styles.editorial}`}><div className="panel-label">{String(i+1).padStart(2,'0')} / {section.label}</div><div className={styles.editorialContent}><Title lines={section.lines} as="h2"/><p className={styles.copy}>{section.copy}</p></div></article></div>)}</section>
 <nav className={styles.projectNav} aria-label="More projects"><Link href={`/works/${previous.slug}`}><span className={styles.navLabel}>Previous project</span><span className={styles.navName}>{previous.name}</span></Link><Link href="/works">All works</Link><Link href={`/works/${next.slug}`}><span className={styles.navLabel}>Next project</span><span className={styles.navName}>{next.name}</span></Link></nav>
 <Footer/>
 </div>;
}
