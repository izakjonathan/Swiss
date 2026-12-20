import {notFound} from 'next/navigation';
import {Hero,Footer,Story,Media} from '@/components/Site';
import content from '@/lib/content.json';
export function generateStaticParams(){return content.projects.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return {title:content.projects.find(p=>p.slug===slug)?.name||'Project'};}
export default async function Project({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=content.projects.find(p=>p.slug===slug);if(!p)notFound();
 return <div className="site site-project">
 <div className="story-track"><span className="story-anchor" id="story"/><div className="hero-scene"><Hero lines={p.title} scrollTo="story" label="Discover more" alternate="Please scroll" image={p.images[0]} video={p.video}/></div></div>
 <Story lines={['The','Story']} copy={p.story} meta={<>Client: {p.client}<br/>Year: {p.year}</>}/>
 <section className="panel-stack gallery" data-stack="gallery" aria-label={`${p.name} project imagery`}>{p.images.slice(1).map((image,i)=><div className="stack-scene" key={image.src}><div className="panel gallery-image"><Media image={image}/></div></div>)}</section>
 <Footer lines={p.closing.slice(0,2)}/>
 </div>;
}
