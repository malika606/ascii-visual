import {useEffect,useState} from 'react';
import {classicRamps,classicSettings,type Settings} from '../engine/settings.ts';
import {validRamp} from '../engine/studio.ts';
const inks=[['Auto','auto'],['White','#ffffff'],['Black','#000000'],['Mint','#ccffdd'],['Green','#39ff55'],['Amber','#ffb000'],['Cyan','#00cbe8'],['Pink','#fa63cb'],['Source colors','source']] as const;
export function ClassicPanel({settings:s,onChange,grid,onCopy,onText,onRecipe,ready}:{settings:Settings;onChange:(s:Settings)=>void;grid:{cols:number;rows:number;limited:boolean}|null;onCopy:()=>void;onText:()=>void;onRecipe:()=>void;ready:boolean}){
 const [custom,setCustom]=useState(false),[draft,setDraft]=useState(s.ramp);
 useEffect(()=>setDraft(s.ramp),[s.ramp]);
 const patch=(p:Partial<Settings>)=>onChange({...s,...p});
 const rampName=Object.entries(classicRamps).find(([,r])=>r===s.ramp)?.[0]??'Custom';
 const range=(label:string,value:number,min:number,max:number,update:(v:number)=>void,suffix='')=><label className="range"><span>{label}<output>{value}{suffix}</output></span><input aria-label={label} type="range" min={min} max={max} step={1} value={value} onChange={e=>update(Number(e.target.value))}/></label>;
 return <section className="classic-controls" aria-label="Classic ASCII settings">
  <p className="hint">Pure characters, no photograph under the text. Start neutral and build your own look.</p>
  {range('Output width',s.textColumns??100,20,300,v=>patch({textColumns:v}),' chars')}
  <p className="hint">Columns across the image, independent of source resolution.</p>
  <label className="select">Row density<select aria-label="Row density" value={(s.textRows??0)>0?'manual':'auto'} onChange={e=>patch({textRows:e.target.value==='auto'?0:grid?.rows??46})}><option value="auto">Auto · aspect ratio</option><option value="manual">Manual rows</option></select></label>
  {(s.textRows??0)>0&&range('Output rows',s.textRows??46,1,600,v=>patch({textRows:v}),' rows')}
  {grid&&<p className="hint" aria-label="Actual character grid">{grid.cols} × {grid.rows} · {(grid.cols*grid.rows).toLocaleString()} cells{grid.limited?' · quality cap':''}</p>}
  <label className="select">Character ramp<select aria-label="Character ramp" value={custom?'Custom':rampName} onChange={e=>{const name=e.target.value;setCustom(name==='Custom');if(name!=='Custom')patch({ramp:classicRamps[name as keyof typeof classicRamps]});}}>{Object.keys(classicRamps).map(name=><option key={name}>{name}</option>)}<option>Custom</option></select></label>
  {(custom||rampName==='Custom')&&<label className="select">Custom ramp<input aria-label="Custom ramp" value={draft} maxLength={128} onChange={e=>setDraft(e.target.value)}/></label>}
  {(custom||rampName==='Custom')&&<button type="button" disabled={!validRamp(draft)||draft===s.ramp} onClick={()=>patch({ramp:draft})}>Apply ramp</button>}
  <p className="hint">Light to dense, from left to right: <code>{s.ramp}</code></p>
  {range('Classic contrast',Math.round(s.contrast*100),50,200,v=>patch({contrast:v/100}),'%')}
  {range('Classic brightness',s.textBrightness??0,-100,100,v=>patch({textBrightness:v}))}
  <label className="select">Tone sampling<select aria-label="Tone sampling" value={s.textTone??'luma'} onChange={e=>patch({textTone:e.target.value as 'luma'|'max'})}><option value="luma">Perceived brightness</option><option value="max">Strongest color channel</option></select></label>
  <p className="hint">Strongest channel preserves saturated reds and blues in the density mapping.</p>
  {range('Character weight',s.glyphWeight??400,400,700,v=>patch({glyphWeight:v}))}
  {range('Character size',s.markSize??100,50,130,v=>patch({markSize:v}),'%')}
  <p className="classic-label">Background</p>
  <div className="classic-buttons">{([['Black','black'],['White','solid'],['None','transparent']] as const).map(([label,value])=><button type="button" key={value} aria-pressed={s.backdrop===value} onClick={()=>patch({backdrop:value})}>{label}</button>)}</div>
  <p className="hint">White reverses density for black ink. None exports transparent PNG, without deleting the source background.</p>
  <p className="classic-label">Character colour</p>
  <div className="classic-inks">{inks.map(([label,value])=><button type="button" key={value} aria-label={'Ink '+label} title={label} aria-pressed={(s.textInk??'auto')===value} onClick={()=>patch({textInk:value})} style={value.startsWith('#')?{background:value,color:value==='#000000'?'white':'black'}:undefined}>{label}</button>)}</div>
  <label className="select">Custom ink colour<input aria-label="Custom ink colour" type="color" value={s.textInk?.startsWith('#')?s.textInk:'#ffffff'} onChange={e=>patch({textInk:e.target.value})}/></label>
  <label className="check"><input type="checkbox" checked={!!s.invert} onChange={e=>patch({invert:e.target.checked})}/>Invert light and dark</label>
  <button type="button" className="wide" onClick={()=>{setCustom(false);onChange(classicSettings());}}>Reset classic settings</button>
  <div className="classic-buttons"><button type="button" disabled={!ready} onClick={onCopy}>Copy as text</button><button type="button" disabled={!ready} onClick={onText}>Download .txt</button></div>
  <p className="hint">Text uses the current preview frame and grid; colour is available in PNG or video, not plain text.</p>
  <button type="button" className="wide" onClick={onRecipe}>Save settings JSON</button>
 </section>;
}
