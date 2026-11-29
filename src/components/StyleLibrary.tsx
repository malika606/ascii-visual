import {useEffect,useState} from 'react';
import {presets,styleDescriptions,featuredPresets,featuredCaptions,interactivePreset} from '../engine/settings.ts';
import {Renderer} from '../engine/renderer.ts';
import {demoFile} from '../media/demo.ts';
import {loadSource,type Source} from '../media/source.ts';
const initial:readonly string[]=featuredPresets;
const names=[...initial,...Object.keys(presets).filter(name=>!initial.includes(name))];

export function StyleLibrary({style,onSelect,advanced}:{style:string;onSelect:(name:string)=>void;advanced:boolean}){
  const [expanded,setExpanded]=useState(false);
  const [thumbs,setThumbs]=useState<Record<string,string>>({});
  useEffect(()=>{
    let cancelled=false;
    let media:Source|undefined;
    async function generate(){
      try{
        media=await loadSource(await demoFile());
        if(cancelled)return;
        const source=document.createElement('canvas');source.width=media.width;source.height=media.height;
        source.getContext('2d')!.drawImage(media.frame(Math.min(1.8,media.duration*.8)),0,0,source.width,source.height);
        media.dispose();media=undefined;
        const canvas=document.createElement('canvas'),renderer=new Renderer(canvas);
        for(const name of names){
          if(cancelled)return;
          const preset=interactivePreset(name);
          renderer.draw(source,source.width,source.height,preset,3,true,Math.max(source.width,source.height),false,{budget:24000,staticSource:true});
          const url=canvas.toDataURL('image/png');
          setThumbs(prev=>({...prev,[name]:url}));
          await new Promise<void>(resolve=>setTimeout(resolve,0));
        }
      }catch{ /* Keep labelled buttons usable if a thumbnail cannot be generated. */ }
      finally{media?.dispose();}
    }
    void generate();return()=>{cancelled=true;};
  },[]);
  const essentials=advanced?[...initial,...['Fine','Bloom','Clean ASCII','Soft Mono','Hybrid','Terminal','Halftone','Mosaic','Pixel'].filter(n=>!initial.includes(n))]:initial;
  const visible=advanced&&expanded?names:[...essentials,...(!essentials.includes(style)?[style]:[])];
  return <div className={'style-library'+(!advanced?' featured-library':'')}>
    {!advanced&&<p className="preset-intro">Choose a look. Every preset is ready to use.</p>}
    <div className="presets style-grid" role="group" aria-label="Style">
      {visible.map(name=><button type="button" className="style-card" key={name} aria-pressed={style===name} aria-label={name} title={styleDescriptions[name]} onClick={()=>onSelect(name)}>
        {thumbs[name]?<img src={thumbs[name]} alt="" width={160} height={127}/>:<span className="style-placeholder" aria-hidden="true">.:*#@</span>}
        <span>{name}</span>{!advanced&&featuredCaptions[name]&&<span className="preset-caption">{featuredCaptions[name]}</span>}
      </button>)}
    </div>
    {advanced&&<button type="button" className="style-expand" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}>{expanded?'Show essentials':`Browse all ${names.length} styles`}</button>}
    <p className="hint style-description">{styleDescriptions[style]}</p>{!advanced&&<p className="hint preset-preview-note">Thumbnails use the demo frame with automatic background cleanup and each recipe's actual settings.</p>}
  </div>;
}
