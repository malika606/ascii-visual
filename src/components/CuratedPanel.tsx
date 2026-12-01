import {curatedFamilies,curatedRecipes,curatedSettings,type CuratedRecipe} from '../engine/curated.ts';
import type {Settings} from '../engine/settings.ts';
import {useCuratedThumbs} from './CuratedThumbs.ts';
import {StudyControls} from './StudyControls.tsx';
import {CleanupPanel} from './CleanupPanel.tsx';
import {SavedLooks} from './SavedLooks.tsx';
import {sameSettings} from '../engine/studio.ts';
interface Props{
 recipe:CuratedRecipe;settings:Settings;onChange:(s:Settings,style?:string)=>void;disabled:boolean;
 grid:{cols:number;rows:number;limited:boolean}|null;ready:boolean;
 onCopyText:()=>void;onDownloadText:()=>void;onRecipe:()=>void;
 onUndo:()=>void;onRedo:()=>void;canUndo:boolean;canRedo:boolean;onGestureStart:()=>void;
 onManual:()=>void;onExperimental:()=>void;onFull:()=>void;onTuned:()=>void;
}
export function CuratedPanel({recipe,settings,onChange,disabled,grid,ready,onCopyText,onDownloadText,onRecipe,onUndo,onRedo,canUndo,canRedo,onGestureStart,onManual,onExperimental,onFull,onTuned}:Props){
 const thumbs=useCuratedThumbs();
 const choose=(id:string)=>onChange(curatedSettings(id),id);
 const adjusted=!sameSettings(settings,recipe.settings);
 return <fieldset className="settings curated-settings" disabled={disabled} onPointerDownCapture={e=>{if(e.target instanceof HTMLInputElement&&e.target.type==='range')onGestureStart();}}>
  <legend>Choose a look</legend>
  <div className="curated-families" role="group" aria-label="Effect category">{curatedFamilies.map(family=><button key={family} type="button" aria-pressed={family===recipe.family} onClick={()=>{if(family!==recipe.family)choose(curatedRecipes.find(r=>r.family===family)!.id);}}>{family}</button>)}</div>
  <div className="curated-grid" role="group" aria-label={recipe.family+' collection'}>
   {curatedRecipes.filter(r=>r.family===recipe.family).map(r=><button key={r.id} type="button" aria-pressed={r.id===recipe.id} aria-label={r.name} onClick={()=>choose(r.id)}>{thumbs[r.id]?<img src={thumbs[r.id]} alt="" width={180} height={180}/>:<span className="curated-placeholder" aria-hidden="true">.:*#@</span>}<strong>{r.name}</strong><span>{r.description}</span></button>)}
  </div>
  <p className="hint curated-thumb-note">Choose a style, then make it your own.</p>
  <button type="button" className="wide mobile-view-art" onClick={()=>document.querySelector('.stage')?.scrollIntoView({block:'start',behavior:'auto'})}>↑ View artwork</button>
  <div className="curated-title"><strong>{recipe.name}</strong><span className="hint">{adjusted?'Customized':'Selected'}</span></div>
  <StudyControls settings={settings} onChange={onChange} rows={grid?.rows??46}/>
  {grid&&<p className="hint" aria-label="Actual character grid">{grid.cols} × {grid.rows} · {(grid.cols*grid.rows).toLocaleString()} cells{grid.limited?' · preview quality cap':''}</p>}
  <button type="button" className="wide" onClick={()=>choose(recipe.id)}>{import.meta.env.DEV?'Reset recipe':'Reset settings'}</button>
  <div className="history-actions"><button type="button" disabled={!canUndo} onClick={onUndo}>Undo</button><button type="button" disabled={!canRedo} onClick={onRedo}>Redo</button></div>
  {settings.classicText&&<div className="classic-buttons curated-actions"><button type="button" disabled={!ready} onClick={onCopyText}>Copy as text</button><button type="button" disabled={!ready} onClick={onDownloadText}>Download .txt</button></div>}
  {import.meta.env.DEV&&<button type="button" className="wide" onClick={onRecipe}>Save settings JSON</button>}
  <details className="advanced"><summary>Optional source cleanup</summary><CleanupPanel settings={settings} style="Fine" onChange={onChange}/></details>
  <SavedLooks curatedOnly={!import.meta.env.DEV} look={{style:recipe.id,settings}} onApply={look=>onChange(look.settings,look.style)}/>
  {import.meta.env.DEV&&<details className="advanced curated-extra"><summary>Manual &amp; experimental tools</summary><p className="hint">All earlier tools and studies remain available. Open the full editor with the current settings, or start from another baseline.</p>
   <button type="button" className="wide" onClick={onFull}>Full settings for this look</button>
   <button type="button" className="wide" onClick={onManual}>Start Classic ASCII manually</button>
   <button type="button" className="wide" onClick={onExperimental}>Presets &amp; creative tools →</button>
   <button type="button" className="wide" onClick={onTuned}>Fine Pixels · tuned study</button>
  </details>}
 </fieldset>;
}
