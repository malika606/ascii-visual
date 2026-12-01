import {useEffect,useState} from 'react';
import {curatedRecipes} from '../engine/curated.ts';
import {Renderer} from '../engine/renderer.ts';
import {demoFile} from '../media/demo.ts';
import {loadSource} from '../media/source.ts';
let cache:Record<string,string>={};
let pending:Promise<Record<string,string>>|undefined;
async function generate(){
 const media=await loadSource(await demoFile());
 try{
  const canvas=document.createElement('canvas'),renderer=new Renderer(canvas),frame=media.frame(0);
  for(const recipe of curatedRecipes){
   renderer.draw(frame,media.width,media.height,recipe.settings,0,true,960,false,{previewSide:960,budget:240000,staticSource:true});
   cache={...cache,[recipe.id]:canvas.toDataURL('image/webp',.86)};
   await new Promise<void>(resolve=>setTimeout(resolve,0));
  }
  return cache;
 }finally{media.dispose();}
}
export function useCuratedThumbs(){
 const [thumbs,setThumbs]=useState(cache);
 useEffect(()=>{let alive=true;pending??=generate().catch(()=>{pending=undefined;return cache;});void pending.then(t=>{if(alive)setThumbs(t);});return()=>{alive=false;};},[]);
 return thumbs;
}
