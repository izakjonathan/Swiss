import {revalidatePath,revalidateTag} from 'next/cache';
import {parseTheme} from '@/lib/theme';
import {readTheme,saveTheme,THEME_TAG,ThemeConflict} from '@/lib/theme-store';

const headers={'Cache-Control':'no-store'};
export async function GET(){
 try{return Response.json(await readTheme(),{headers});}
 catch{return Response.json({error:'Settings could not be loaded. Please try again.'},{status:503,headers});}
}
export async function POST(request:Request){
 const origin=request.headers.get('origin');
 if(origin){
  try{const expected=(request.headers.get('x-forwarded-host')||request.headers.get('host')||new URL(request.url).host).split(',')[0].trim();if(new URL(origin).host!==expected)throw Error();}
  catch{return Response.json({error:'Open the editor on this website.'},{status:403,headers});}
 }
 if(!request.headers.get('content-type')?.includes('application/json'))return Response.json({error:'Expected site settings.'},{status:415,headers});
 if(Number(request.headers.get('content-length'))>10000)return Response.json({error:'Too much data.'},{status:413,headers});
 let payload,theme;
 try{
  const text=await request.text();if(text.length>10000)return Response.json({error:'Too much data.'},{status:413,headers});
  payload=JSON.parse(text);theme=parseTheme(payload.theme);
  if(payload.revision!==null&&(typeof payload.revision!=='string'||payload.revision.length>300))throw Error('Invalid revision.');
 }catch{return Response.json({error:'Choose a listed font and case, and six-digit section colours.'},{status:400,headers});}
 try{
  const saved=await saveTheme(theme,payload.revision);
  revalidateTag(THEME_TAG,{expire:0});revalidatePath('/','layout');
  return Response.json(saved,{headers});
 }catch(error){
  if(error instanceof ThemeConflict)return Response.json({error:'Settings changed in another editor. Reload the saved settings before saving again.',conflict:true},{status:409,headers});
  return Response.json({error:'Settings could not be saved. Please try again.'},{status:503,headers});
 }
}
