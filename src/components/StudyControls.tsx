import {classicRamps,type Settings,type StylePalette} from '../engine/settings.ts';
import {paletteLabels} from '../engine/palette.ts';
// The compact recipe controls change only the requested field. Hidden
// recipe parameters are retained verbatim, including approved defaults.
export function StudyControls({settings:s,onChange,rows=46}:{settings:Settings;onChange:(s:Settings)=>void;rows?:number}){
 const patch=(p:Partial<Settings>)=>onChange({...s,...p});
 const classic=!!s.classicText;
 const range=(label:string,value:number,min:number,max:number,change:(n:number)=>void,step=1,suffix='')=><label className="range"><span>{label}<output>{value}{suffix}</output></span><input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={e=>change(Number(e.target.value))}/></label>;
 return <div className="study-controls">
  {range('Output width',s.textColumns??100,20,300,v=>patch({textColumns:v}),1,classic?' chars':' tiles')}
  {classic&&<><label className="select">Row density<select aria-label="Study row density" value={(s.textRows??0)>0?'manual':'auto'} onChange={e=>patch({textRows:e.target.value==='auto'?0:rows})}><option value="auto">Auto</option><option value="manual">Manual</option></select></label>{(s.textRows??0)>0&&range('Output rows',s.textRows??rows,1,600,v=>patch({textRows:v}))}</>}
  {classic&&<label className="select">Character ramp<select aria-label="Study character ramp" value={s.ramp} onChange={e=>patch({ramp:e.target.value})}>{!Object.values(classicRamps).some(r=>r===s.ramp)&&<option value={s.ramp}>Original ramp</option>}{Object.entries(classicRamps).map(([n,r])=><option key={n} value={r}>{n}</option>)}</select></label>}
  {range('Contrast',Math.round(s.contrast*100),50,200,v=>patch({contrast:v/100}),1,'%')}
  {classic?range('Brightness',s.textBrightness??0,-100,100,v=>patch({textBrightness:v})):range('Brightness',(s.brightness??100)-100,-50,100,v=>patch({brightness:v+100}))}
  <label className="select">Background<select aria-label="Study background" value={s.backdrop??'black'} onChange={e=>patch({backdrop:e.target.value as Settings['backdrop'],backdropColor:'#ffffff'})}><option value="black">Black</option><option value="solid">White</option><option value="transparent">None</option></select></label>
  {classic?<><label className="select">Character colour<select aria-label="Study character colour" value={s.textInk??'auto'} onChange={e=>patch({textInk:e.target.value})}>{!['auto','source','#ffffff','#000000','#ffbfdc','#fa63cb','#39ff55','#ffb000'].includes(s.textInk??'auto')&&<option value={s.textInk}>Custom</option>}<option value="auto">Auto</option><option value="source">Source colors</option><option value="#ffffff">White</option><option value="#000000">Black</option><option value="#ffbfdc">Soft pink</option><option value="#fa63cb">Hot pink</option><option value="#39ff55">Green</option><option value="#ffb000">Amber</option></select></label><label className="select">Custom ink colour<input aria-label="Study custom ink colour" type="color" value={s.textInk?.startsWith('#')?s.textInk:'#ffffff'} onChange={e=>patch({textInk:e.target.value})}/></label><label className="check"><input type="checkbox" checked={!!s.invert} onChange={e=>patch({invert:e.target.checked})}/>Invert light and dark</label></>:<>
   <label className="select">Colour palette<select aria-label="Study colour palette" value={s.palette??'source'} onChange={e=>patch({palette:e.target.value as StylePalette})}>{Object.entries(paletteLabels).filter(([k])=>k!=='custom'||s.palette==='custom').map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
   {range('Color intensity',Math.round(s.saturation*100),0,200,v=>patch({saturation:v/100}),1,'%')}
  </>}
  {range(classic?'Character size':'Mark size',s.markSize??100,50,130,v=>patch({markSize:v}),1,'%')}
  {!classic&&s.mode==='dots'&&<label className="select">Bead finish<select aria-label="Bead finish" value={s.beadFinish??'flat'} onChange={e=>patch({beadFinish:e.target.value as Settings['beadFinish']})}><option value="flat">Flat</option><option value="pearl">Pearl</option><option value="faceted">Faceted</option><option value="gloss">Gloss</option></select></label>}
 </div>;
}
