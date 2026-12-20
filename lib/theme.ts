import content from './content.json';

export const THEME_SECTIONS = [
 {id:'home',label:'Home',description:'The introduction card.'},
 {id:'works',label:'Works',description:'The Works introduction and project-list cards.'},
 {id:'about',label:'About',description:'The About cards on Home and About.'},
 {id:'services',label:'Services',description:'The Services cards on Home and Services.'},
 ...content.projects.map(project=>({id:`project-${project.slug}` as const,label:project.name,description:'The introduction and four case-study cards.'})),
] as const;
export type SectionId = (typeof THEME_SECTIONS)[number]['id'];
export type Palette = {background:string;content:string};
export type FontFamily='switzer'|'bricolage';
export type TextCase='upper'|'title';
export type Theme = {version:2;typography:{family:FontFamily;casing:TextCase};sections:Record<SectionId,Palette>};
export type ThemeSnapshot = {theme:Theme;revision:string|null;available:boolean};
export const HEX_COLOR=/^#[0-9a-f]{6}$/i;
export function defaultTheme():Theme{
 return {version:2,typography:{family:'bricolage',casing:'upper'},sections:Object.fromEntries(THEME_SECTIONS.map(s=>[s.id,{background:'#ffffff',content:'#000000'}])) as Theme['sections']};
}
function record(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value);}
export function parseTheme(value:unknown):Theme{
 if(!record(value)||![1,2].includes(value.version as number)||!record(value.sections)||Object.keys(value).some(k=>!['version','sections',...(value.version===2?['typography']:[])].includes(k)))throw Error('Invalid colour settings.');
 const sections=value.sections;
 if(Object.keys(sections).length!==THEME_SECTIONS.length)throw Error('Every section needs a colour pair.');
 const theme=defaultTheme();
 // Upgrade saved colour-only documents without changing any palette.
 if(value.version===2){
  const type=value.typography;
  if(!record(type)||Object.keys(type).length!==2||!['switzer','bricolage'].includes(type.family as string)||!['upper','title'].includes(type.casing as string))throw Error('Choose one of the two fonts and a text case.');
  theme.typography={family:type.family as FontFamily,casing:type.casing as TextCase};
 }
 for(const section of THEME_SECTIONS){
  const pair=sections[section.id];
  if(!record(pair)||Object.keys(pair).length!==2||typeof pair.background!=='string'||typeof pair.content!=='string'||!HEX_COLOR.test(pair.background)||!HEX_COLOR.test(pair.content))throw Error('Use six-digit hex colours for every section.');
  theme.sections[section.id]={background:pair.background.toLowerCase(),content:pair.content.toLowerCase()};
 }
 return theme;
}
export function themeCss(theme:Theme):string{
 const variables=THEME_SECTIONS.flatMap(s=>[`--theme-${s.id}-background:${theme.sections[s.id].background}`,`--theme-${s.id}-content:${theme.sections[s.id].content}`]).join(';');
 const selectors=THEME_SECTIONS.map(s=>`.panel[data-color-section="${s.id}"]{background:var(--theme-${s.id}-background);color:var(--theme-${s.id}-content)}`).join('');
 return `:root{${variables}}${selectors}`;
}
export function applyTheme(theme:Theme){
 document.documentElement.dataset.fontFamily=theme.typography.family;
 document.documentElement.dataset.textCase=theme.typography.casing;
 for(const section of THEME_SECTIONS)for(const property of ['background','content'] as const){
  const value=theme.sections[section.id][property];
  if(HEX_COLOR.test(value))document.documentElement.style.setProperty(`--theme-${section.id}-${property}`,value);
 }
}
