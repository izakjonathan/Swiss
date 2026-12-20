import Link from 'next/link';
import {Hero,Title,Footer,Media} from '@/components/Site';
import content from '@/lib/content.json';
export const metadata={title:'Works'};
export default function Works(){return <div className="site site-works">
 <div className="panel-stack work-track" data-stack="works">
 <div className="stack-scene work-intro"><Hero lines={['The','Works']} scrollTo="collection-list" alternate="Explore"/></div>
 {content.projects.map((p,i)=><div className="stack-scene work-scene" id={i===0?'collection-list':undefined} key={p.slug}><Link className="panel tile project-tile" href={`/works/${p.slug}`}><Media image={p.images[0]} video={[0,2,4].includes(i)?p.video:undefined}/><div className="panel-label">Client: {p.client}<br/>Year: {p.year}</div><div className="tile-content"><Title lines={[p.name]} as="h2"/></div></Link></div>)}
 </div><Footer light lines={['Work with us','Work with us']}/>
 </div>;}
