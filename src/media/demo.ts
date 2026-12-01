/// <reference types="vite/client" />
// Original AI-generated botanical asset, optimized locally from the approved image.
import demoUrl from '../assets/demo-lilies.webp?url';
export const demoName='ASCII Visual — Pink Lilies.webp';
let cached:Promise<Blob>|undefined;
export async function demoFile():Promise<File>{
 cached??=fetch(demoUrl).then(async response=>{
  if(!response.ok)throw Error('Unable to load the bundled lily demo.');
  const blob=await response.blob();
  const header=new Uint8Array(await blob.slice(0,12).arrayBuffer());
  if(String.fromCharCode(...header.slice(0,4))!=='RIFF'||String.fromCharCode(...header.slice(8,12))!=='WEBP')throw Error('Invalid lily demo WebP.');
  return blob;
 }).catch(e=>{cached=undefined;throw e;});
 return new File([await cached],demoName,{type:'image/webp'});
}
