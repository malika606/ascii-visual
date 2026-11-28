/// <reference types="vite/client" />
// The supplied GIF is a local bundled asset, loaded only when opening the editor.
export const demoName='ASCII Visual — shrek.gif';
import demoUrl from '../assets/demo-shrek.gif?url';
let cached:Promise<Blob>|undefined;
export async function demoFile():Promise<File>{
 const url=demoUrl;
 cached??=fetch(url).then(async response=>{
   if(!response.ok)throw Error('Unable to load the local demo GIF.');
   const blob=await response.blob();
   const magic=new Uint8Array(await blob.slice(0,6).arrayBuffer());
   if(!['GIF87a','GIF89a'].includes(String.fromCharCode(...magic)))throw Error('Invalid demo GIF.');
   return blob;
 }).catch(e=>{cached=undefined;throw e;});
 return new File([await cached],demoName,{type:'image/gif'});
}
