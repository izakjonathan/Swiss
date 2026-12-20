import {get,put,BlobPreconditionFailedError} from '@vercel/blob';
import {unstable_cache} from 'next/cache';
import {readFile,writeFile,rename} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {defaultTheme,parseTheme,type Theme,type ThemeSnapshot} from './theme';

const pathname='swiss/section-colours.json';
const localFile='.swiss-theme.local.json';
const local=()=>process.env.SWISS_THEME_LOCAL==='1'||process.env.NODE_ENV==='development';
export const THEME_TAG='swiss-section-colours-v2';
export class ThemeConflict extends Error{}
export async function readTheme():Promise<ThemeSnapshot>{
 if(local()){
  try{const data=JSON.parse(await readFile(/* turbopackIgnore: true */ localFile,'utf8'));return {theme:parseTheme(data.theme),revision:data.revision,available:true};}
  catch(error){if((error as NodeJS.ErrnoException).code==='ENOENT')return {theme:defaultTheme(),revision:null,available:true};throw error;}
 }
 if(!process.env.BLOB_READ_WRITE_TOKEN&&!process.env.BLOB_STORE_ID)throw Error('Colour storage is not configured.');
 const result=await get(pathname,{access:'private',useCache:false,token:process.env.BLOB_READ_WRITE_TOKEN});
 if(!result)return {theme:defaultTheme(),revision:null,available:true};
 if(result.statusCode!==200)throw Error('Could not read the colour settings.');
 return {theme:parseTheme(await new Response(result.stream).json()),revision:result.blob.etag,available:true};
}
export const readCachedTheme=unstable_cache(readTheme,['swiss-section-colours-v2'],{tags:[THEME_TAG],revalidate:300});
let localWrites:Promise<unknown>=Promise.resolve();
export async function saveTheme(theme:Theme,revision:string|null):Promise<ThemeSnapshot>{
 if(local()){
  const operation=localWrites.catch(()=>{}).then(async()=>{
   const current=await readTheme();if(current.revision!==revision)throw new ThemeConflict();
   const next={theme,revision:randomUUID(),available:true};const temporary=`${localFile}.${randomUUID()}`;
   await writeFile(temporary,JSON.stringify(next),'utf8');await rename(temporary,localFile);return next;
  });localWrites=operation;return operation;
 }
 if(!process.env.BLOB_READ_WRITE_TOKEN&&!process.env.BLOB_STORE_ID)throw Error('Colour storage is not configured.');
 try{
  const result=await put(pathname,JSON.stringify(theme),{access:'private',token:process.env.BLOB_READ_WRITE_TOKEN,addRandomSuffix:false,allowOverwrite:revision!==null,ifMatch:revision??undefined,contentType:'application/json',cacheControlMaxAge:60});
  return {theme,revision:result.etag,available:true};
 }catch(error){
  if(error instanceof BlobPreconditionFailedError||(error instanceof Error&&/already exists/i.test(error.message)))throw new ThemeConflict();
  throw error;
 }
}
