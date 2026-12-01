import {useEffect,useRef,useState} from 'react';
import {Renderer} from '../engine/renderer.ts';
import {StudyControls} from './StudyControls.tsx';
import {labCandidates,favoriteStudyIds,type LabCandidate,type LabFamily} from '../engine/renderLab.ts';
import {settingsGrid,PNG_CELLS} from '../engine/quality.ts';
import {download} from '../export/download.ts';
import type {Settings} from '../engine/settings.ts';
export interface LabSnapshot {frame:HTMLCanvasElement;width:number;height:number;name:string;time:number}
interface Result {candidate:LabCandidate;url:string;cols:number;rows:number}
export function RenderLab({snapshot,onClose,onApply}:{snapshot:LabSnapshot;onClose:()=>void;onApply:(s:Settings)=>void}){
 const [results,setResults]=useState<Result[]>([]),[picked,setPicked]=useState<string[]>([]),[family,setFamily]=useState<LabFamily|'All'>('All'),[error,setError]=useState('');
 const [series,setSeries]=useState<'first'|'second'|'favorites'>('first'),[editing,setEditing]=useState<string|null>(null),[draft,setDraft]=useState<Settings|null>(null);
 const [original,setOriginal]=useState('');const region=useRef<HTMLElement>(null);
 useEffect(()=>{region.current?.scrollIntoView({block:'start',behavior:'auto'});},[snapshot]);
 useEffect(()=>{
   let cancelled=false,raf=0,index=0;
   setResults([]);setPicked([]);setEditing(null);setDraft(null);setError('');setOriginal(snapshot.frame.toDataURL('image/png'));
   const candidates=labCandidates(),canvas=document.createElement('canvas'),r=new Renderer(canvas);
   const next=()=>{
     if(cancelled||index>=candidates.length)return;
     try{
       const candidate=candidates[index++],s=candidate.settings;
       r.draw(snapshot.frame,snapshot.width,snapshot.height,s,0,true,960,false,{previewSide:960,budget:PNG_CELLS,staticSource:true});
       const {cols,rows}=settingsGrid(snapshot.width,snapshot.height,s,PNG_CELLS);
       const result={candidate,url:canvas.toDataURL('image/png'),cols,rows};
       setResults(old=>[...old,result]);raf=requestAnimationFrame(next);
     }catch(e){setError(e instanceof Error?e.message:String(e));}
   };
   raf=requestAnimationFrame(next);return()=>{cancelled=true;cancelAnimationFrame(raf);canvas.width=canvas.height=0;};
 },[snapshot]);
 const shown=results.filter(r=>(series==='favorites'?(favoriteStudyIds as readonly string[]).includes(r.candidate.id):series==='first'?Number(r.candidate.id.slice(1))<=4:Number(r.candidate.id.slice(1))>4)&&(family==='All'||r.candidate.family===family));
 function updateStudy(id:string,settings:Settings){
   try{const canvas=document.createElement('canvas'),renderer=new Renderer(canvas);renderer.draw(snapshot.frame,snapshot.width,snapshot.height,settings,0,true,960,false,{previewSide:960,budget:PNG_CELLS,staticSource:true});const {cols,rows}=settingsGrid(snapshot.width,snapshot.height,settings,PNG_CELLS),url=canvas.toDataURL('image/png');setResults(old=>old.map(r=>r.candidate.id===id?{candidate:{...r.candidate,settings},url,cols,rows}:r));canvas.width=canvas.height=0;setEditing(null);setDraft(null);setError('');}catch(e){setError(e instanceof Error?e.message:String(e));}
 }
 const toggle=(id:string)=>setPicked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
 function save(){
   const selected=results.filter(r=>picked.includes(r.candidate.id)).map(r=>({id:r.candidate.id,name:r.candidate.name,family:r.candidate.family,style:'Fine',settings:r.candidate.settings,grid:{cols:r.cols,rows:r.rows}}));
   download(new Blob([JSON.stringify({source:snapshot.name,time:snapshot.time,variants:selected},null,2)],{type:'application/json'}),'ascii-visual-lab-selection.json');
 }
 return <section ref={region} className="render-lab" aria-label="Render Lab">
   <header className="lab-heading"><div><div className="eyebrow">EXPERIMENTAL / VISUAL QA</div><h2>Render Lab</h2><p className="hint">One frozen frame. Two series of twelve independent studies. No preset approval implied.</p></div><button type="button" onClick={onClose}>Close lab</button></header>
   <div className="lab-source">{original&&<img src={original} alt="Original comparison frame"/>}<div><strong>{snapshot.name}</strong><p className="hint">{snapshot.width} × {snapshot.height} source · {snapshot.time.toFixed(2)} s · {results.length}/24 rendered</p><p className="hint">Choose favorites, then save their exact settings. Apply any variant to the live editor to refine it.</p></div></div>
   <div className="lab-filters" aria-label="Study series">{([['first','Series 1'],['second','Series 2 · new'],['favorites','Your shortlist']] as const).map(([value,label])=><button type="button" key={value} aria-pressed={series===value} onClick={()=>{setSeries(value);setFamily('All');setEditing(null);setDraft(null);}}>{label}</button>)}</div>
   <div className="lab-filters" aria-label="Filter studies">{(['All','ASCII','Pixel','Crystal'] as const).map(f=><button type="button" key={f} aria-pressed={family===f} onClick={()=>{setFamily(f);setEditing(null);setDraft(null);}}>{f}</button>)}<button type="button" disabled={!picked.length||editing!==null} onClick={save}>Save selected JSON ({picked.length})</button></div>
   {error&&<p role="alert">{error}</p>}
   <div className="lab-grid">{shown.map(({candidate:c,url,cols,rows})=><article key={c.id} className="lab-card" data-variant={c.id}>
     <img src={url} alt={c.id+' '+c.name}/>
     <div className="lab-caption"><strong>{c.id} / {c.name}</strong><span className="hint">{cols} × {rows} · {c.family}</span>
     <div className="lab-actions"><button type="button" aria-pressed={picked.includes(c.id)} aria-label={'Select '+c.id} onClick={()=>toggle(c.id)}>{picked.includes(c.id)?'Selected':'Select'}</button><button type="button" aria-label={'Adjust '+c.id} aria-expanded={editing===c.id} onClick={()=>{setEditing(editing===c.id?null:c.id);setDraft(editing===c.id?null:{...c.settings});}}>Adjust</button><button type="button" disabled={editing===c.id} aria-label={'Apply '+c.id} onClick={()=>onApply({...c.settings})}>Apply</button><a href={url} download={c.id+'-study.png'}>PNG</a></div>{editing===c.id&&draft&&<div className="study-tune" aria-label={'Settings '+c.id}><StudyControls settings={draft} onChange={setDraft} rows={rows}/><div className="lab-actions"><button type="button" onClick={()=>updateStudy(c.id,draft)}>Update preview</button><button type="button" onClick={()=>{const original=labCandidates().find(x=>x.id===c.id);if(original)updateStudy(c.id,original.settings);}}>Reset</button><button type="button" onClick={()=>{setEditing(null);setDraft(null);}}>Cancel</button></div></div>}</div>
   </article>)}</div>
   <p className="hint">960px long-edge raster is regenerated from the source, not bitmap-enlarged. Series 2 adds experimental pearl, faceted and gloss bead shading. These are not approved public presets. Adjustments are applied to one study with Update preview; saved JSON uses the rendered settings.</p>
 </section>;
}
