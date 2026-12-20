'use client';
import {createContext,useCallback,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {applyTheme,defaultTheme,HEX_COLOR,parseTheme,THEME_SECTIONS,type FontFamily,type TextCase,type SectionId,type Theme,type ThemeSnapshot} from '@/lib/theme';
import styles from './ColorEditor.module.css';

const EditorContext=createContext<(()=>void)|null>(null);
export function EditorButton(){
 const open=useContext(EditorContext);
 return <button type="button" className={styles.trigger} onClick={open??undefined} aria-haspopup="dialog">Editor</button>;
}
export default function ColorEditor({initial,children}:{initial:ThemeSnapshot;children:ReactNode}){
 const [saved,setSaved]=useState(initial),[draft,setDraft]=useState<Theme>(initial.theme);
 const [open,setOpen]=useState(false),[loading,setLoading]=useState(false),[saving,setSaving]=useState(false);
 const [error,setError]=useState(''),[status,setStatus]=useState(''),[conflict,setConflict]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),savedRef=useRef(initial),openRef=useRef(false),requestRef=useRef<AbortController|null>(null);
 const valid=THEME_SECTIONS.every(s=>HEX_COLOR.test(draft.sections[s.id].background)&&HEX_COLOR.test(draft.sections[s.id].content));
 const dirty=JSON.stringify(draft)!==JSON.stringify(saved.theme);
 const accept=useCallback((snapshot:ThemeSnapshot)=>{
  savedRef.current=snapshot;setSaved(snapshot);setDraft(snapshot.theme);applyTheme(snapshot.theme);
 },[]);
 const load=useCallback(async()=>{
  requestRef.current?.abort();const controller=new AbortController();requestRef.current=controller;
  setLoading(true);setError('');setStatus('');setConflict(false);
  try{
   const response=await fetch('/api/theme',{cache:'no-store',signal:controller.signal});const data=await response.json();
   if(!response.ok)throw Error(data.error||'Settings could not be loaded.');
   accept({...data,theme:parseTheme(data.theme)});
  }catch(error){if((error as Error).name!=='AbortError'){setError((error as Error).message);setSaved(current=>({...current,available:false}));}}
  finally{if(!controller.signal.aborted)setLoading(false);}
 },[accept]);
 const close=useCallback(()=>{
  if(saving)return;
  requestRef.current?.abort();setLoading(false);applyTheme(savedRef.current.theme);setDraft(savedRef.current.theme);
  openRef.current=false;setOpen(false);setError('');setStatus('');setConflict(false);
 },[saving]);
 const show=useCallback(()=>{openRef.current=true;setOpen(true);void load();},[load]);
 useEffect(()=>{
  const element=dialog.current;if(!element)return;
  if(open&&!element.open)element.showModal();else if(!open&&element.open)element.close();
  if(!open)return;
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;};
 },[open]);
 useEffect(()=>{
  const refresh=async()=>{
   if(openRef.current||document.hidden)return;
   try{const response=await fetch('/api/theme',{cache:'no-store'});if(!response.ok)return;const data=await response.json();if(!openRef.current)accept({...data,theme:parseTheme(data.theme)});}catch{/* Keep the last saved palette while offline. */}
  };
  const visibility=()=>{if(!document.hidden)void refresh();};
  addEventListener('focus',refresh);document.addEventListener('visibilitychange',visibility);
  return()=>{removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',visibility);requestRef.current?.abort();};
 },[accept]);
 function change(id:SectionId,property:'background'|'content',value:string){
  const next={...draft,sections:{...draft.sections,[id]:{...draft.sections[id],[property]:value}}};
  setDraft(next);applyTheme(next);setStatus('');
 }
 function typography(property:'family'|'casing',value:FontFamily|TextCase){
  const next={...draft,typography:{...draft.typography,[property]:value}};setDraft(next);applyTheme(next);setStatus('');
 }
 async function save(){
  if(!valid||saving||loading||!saved.available)return;
  setSaving(true);setError('');setStatus('');setConflict(false);
  try{
   const response=await fetch('/api/theme',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({theme:parseTheme(draft),revision:savedRef.current.revision})});
   const data=await response.json();if(!response.ok){setConflict(!!data.conflict);throw Error(data.error||'Settings could not be saved.');}
   accept({...data,theme:parseTheme(data.theme)});setStatus('Saved for everyone.');
  }catch(error){setError((error as Error).message);}
  finally{setSaving(false);}
 }
 return <EditorContext.Provider value={show}>{children}
  <dialog ref={dialog} className={styles.dialog} aria-labelledby="colour-editor-title" onCancel={event=>{event.preventDefault();close();}}>
   <div className={styles.top}><div><p className={styles.eyebrow}>Testing / Site style</p><h2 id="colour-editor-title">Editor</h2></div><button type="button" className={styles.close} onClick={close} disabled={saving}>Close</button></div>
   <form onSubmit={event=>{event.preventDefault();void save();}}>
    <p className={styles.intro}>One colour pair per section. Saved changes apply to every visitor. Black panels and image cards stay fixed.</p>
    <div className={styles.typography}>
     <h3>Typography</h3><p className={styles.description}>One font and text case for the whole site.</p>
     <fieldset disabled={loading||saving}><legend>Font family</legend><div className={styles.choices}>{([['switzer','Switzer'],['bricolage','Bricolage Grotesque']] as const).map(([value,label])=><label key={value}><input type="radio" name="font-family" value={value} checked={draft.typography.family===value} onChange={()=>typography('family',value)}/><span>{label}</span></label>)}</div></fieldset>
     <fieldset disabled={loading||saving}><legend>Text case</legend><div className={styles.choices}>{([['upper','All caps'],['title','Title caps']] as const).map(([value,label])=><label key={value}><input type="radio" name="text-case" value={value} checked={draft.typography.casing===value} onChange={()=>typography('casing',value)}/><span>{label}</span></label>)}</div></fieldset>
    </div>
    {THEME_SECTIONS.map((section,index)=>{
     const pair=draft.sections[section.id];
     return <section className={styles.section} key={section.id} aria-labelledby={`colours-${section.id}`}>
      <div className={styles.sectionTitle}><span>{String(index+1).padStart(2,'0')}</span><h3 id={`colours-${section.id}`}>{section.label}</h3></div>
      <p className={styles.description}>{section.description}</p>
      <div className={styles.fields}>{(['background','content'] as const).map(property=>{
       const value=pair[property],isValid=HEX_COLOR.test(value),label=property==='background'?'Background':'Content';
       return <div className={styles.field} key={property}><label htmlFor={`${section.id}-${property}`}>{label}</label><div className={styles.inputRow}>
        <input type="color" aria-label={`${section.label} ${label.toLowerCase()} picker`} value={isValid?value:'#ffffff'} onChange={event=>change(section.id,property,event.target.value)} disabled={loading||saving}/>
        <input id={`${section.id}-${property}`} aria-label={`${section.label} ${label.toLowerCase()}`} type="text" spellCheck={false} autoComplete="off" maxLength={7} pattern="#[0-9a-fA-F]{6}" value={value} aria-invalid={!isValid} onChange={event=>change(section.id,property,event.target.value)} disabled={loading||saving}/>
       </div>{!isValid&&<span className={styles.invalid}>Use #RRGGBB</span>}</div>;
      })}</div>
      <div className={styles.sample} style={{background:HEX_COLOR.test(pair.background)?pair.background:'#ffffff',color:HEX_COLOR.test(pair.content)?pair.content:'#000000'}} aria-label={`${section.label} colour preview`}>Design + code<span>Typography, rules and content</span></div>
     </section>;
    })}
    <div className={styles.actions}>
     <p className={error?styles.error:styles.status} role="status" aria-live="polite">{loading?'Loading saved settings…':error||status||(dirty?'Unsaved changes':'Settings are up to date.')}</p>
     {(conflict||(!saved.available&&!loading))&&<button type="button" className={styles.retry} onClick={()=>void load()} disabled={saving}>Reload saved settings</button>}
     <div className={styles.buttons}><button type="button" className={styles.reset} disabled={loading||saving} onClick={()=>{const next={...draft,sections:defaultTheme().sections};setDraft(next);applyTheme(next);setStatus('');}}>Reset colours</button><button type="submit" className={styles.save} disabled={!dirty||!valid||loading||saving||!saved.available||conflict}>{saving?'Saving…':'Save globally'}</button></div>
    </div>
   </form>
  </dialog>
 </EditorContext.Provider>;
}
