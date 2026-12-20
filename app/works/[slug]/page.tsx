import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Hero, Title, Footer } from '@/components/Site';
import content from '@/lib/content.json';
export function generateStaticParams(){return content.projects.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:content.projects.find(p=>p.slug===slug)?.name||'Project'};}
export default async function Project({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=content.projects.find(p=>p.slug===slug);if(!p)notFound();const next=content.projects[(content.projects.indexOf(p)+1)%content.projects.length];
 return <><Hero lines={p.title} scrollTo="story" image={p.images[0]}/><section className="panel story" id="story"><div className="story-meta">Client: {p.client}<br/>Year: {p.year}</div><Title lines={['The','Story']} as="h2"/><p>{p.story}</p></section><section className="gallery" aria-label={`${p.name} project imagery`}>{p.images.slice(1).map((image,i)=><div className={`panel gallery-image image-${i}`} key={image.src}><img src={image.src} alt={image.alt} loading="lazy"/></div>)}</section><section className="panel closing"><Title lines={p.closing.slice(0,2)} as="h2"/><Link className="next-project" href={`/works/${next.slug}`}>Next project: {next.name} ↗</Link></section><Footer contact={false}/></>;
}
