import Link from 'next/link';
import { Hero, Title, Footer } from '@/components/Site';
import content from '@/lib/content.json';
export const metadata={title:'Works'};
export default function Works(){return <><div className="work-track"><div className="work-intro"><Hero lines={['The','Works']} scrollTo="collection-list" label="Please scroll"/></div><section id="collection-list" className="work-list" aria-label="Selected work">{content.projects.map(p=><Link className="panel project-tile" href={`/works/${p.slug}`} key={p.slug}><img className="cover" src={p.images[0].src} alt={p.images[0].alt} loading="lazy"/><div className="project-meta"><span>Client: {p.client}</span><span>Year: {p.year}</span></div><Title lines={[p.name]} as="h2"/><span className="bottom-rule"/></Link>)}</section></div><Footer/></>;}
