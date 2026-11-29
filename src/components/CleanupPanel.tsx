import type {Settings,CleanupMode} from '../engine/settings.ts';
import {cleanupDefaults,cleanupSettings} from '../engine/cleanup.ts';
export function CleanupPanel({settings,onChange}:{settings:Settings;onChange:(s:Settings)=>void}){
 const s=cleanupSettings(settings),mode=s.cleanupMode,focus=mode==='auto'||mode==='dim'||mode==='subject';
 const patch=(p:Partial<Settings>)=>onChange({...settings,...p});
 const range=(key:'cleanupStrength'|'cleanupTolerance'|'focusX'|'focusY'|'focusWidth'|'focusHeight',label:string,min=0,max=100)=><label className="range"><span>{label}<output>{s[key]}%</output></span><input type="range" aria-label={label} min={min} max={max} step={1} value={s[key]} onChange={e=>patch({[key]:Number(e.target.value)})}/></label>;
 return <section className="cleanup-panel" aria-label="Background cleanup">
  <h3>Background cleanup</h3>
  <label className="select">Subject focus<select aria-label="Subject focus" value={mode} onChange={e=>patch({cleanupMode:e.target.value as CleanupMode})}>
   <option value="auto">Auto cleanup · recommended</option><option value="original">Original background</option><option value="dim">Dim background · oval</option><option value="simple">Remove simple background</option><option value="subject">Subject only · oval</option>
  </select></label>
  {mode!=='original'&&<>
   <div className="look-actions">{([['Light',35],['Medium',70],['Strong',100]] as const).map(([label,value])=><button key={label} type="button" aria-pressed={s.cleanupStrength===value} onClick={()=>patch({cleanupStrength:value})}>{label}</button>)}</div>
   {range('cleanupStrength','Cleanup strength')}
   {mode==='auto'&&<p className="hint">Automatically removes a confidently plain, edge-connected background. Complex scenes get gentle dimming around the focus area instead of a hard cut. Already transparent sources are preserved.</p>}
   {mode==='simple'&&<>{range('cleanupTolerance','Edge color tolerance',2,50)}<p className="hint">Removes similar colors connected to the outer border. Best on plain backgrounds; complex scenes and matching subject edges may need adjustment.</p></>}
   {focus&&<><div className="crop-grid">{range('focusX','Focus X')}{range('focusY','Focus Y')}{range('focusWidth','Focus width',10)}{range('focusHeight','Focus height',10)}</div><p className="hint">Position and resize the soft oval around your subject. Auto uses it when plain-background removal is uncertain. It stays fixed across frames, not AI tracking.</p></>}
   <div className="look-actions cleanup-mattes"><button type="button" onClick={()=>patch({backdrop:'black'})}>Black</button><button type="button" onClick={()=>patch({backdrop:'solid',backdropColor:'#101018'})}>Soft dark</button><button type="button" onClick={()=>patch({backdrop:'transparent'})}>Transparent</button><button type="button" onClick={()=>patch({backdrop:'blurred',backdropOpacity:40,backdropBlur:12})}>Soft subject</button></div>
   <p className="hint">Affects marks and image layers in preview and exports. Re-select a preset to restore its own backdrop. Transparent animated exports flatten to black.</p>
   <button type="button" className="wide" onClick={()=>patch(cleanupDefaults)}>Reset cleanup</button>
  </>}
  {mode==='original'&&<p className="hint">Reduce background clutter before applying a preset. No uploads or AI model needed.</p>}
 </section>;
}
