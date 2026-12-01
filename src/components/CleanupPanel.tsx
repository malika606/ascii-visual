import {presets,type Settings,type CleanupMode} from '../engine/settings.ts';
import {cleanupDefaults,cleanupSettings} from '../engine/cleanup.ts';
export function CleanupPanel({settings,style,onChange}:{settings:Settings;style:string;onChange:(s:Settings)=>void}){
 const s=cleanupSettings(settings),mode=s.cleanupMode,focus=mode==='auto'||mode==='dim'||mode==='subject';
 const patch=(p:Partial<Settings>)=>onChange({...settings,...p});
 // Matte changes must not discard the subject image layer of a hybrid recipe.
 const matte=(color:string)=>{const base=presets[style],imageBacked=base.backdrop==='source'||base.backdrop==='blurred';patch(imageBacked?{backdrop:'source',backdropColor:color,backdropOpacity:settings.backdropOpacity??base.backdropOpacity??80}:{backdrop:'solid',backdropColor:color});};
 const range=(key:'cleanupStrength'|'cleanupTolerance'|'focusX'|'focusY'|'focusWidth'|'focusHeight',label:string,min=0,max=100)=><label className="range"><span>{label}<output>{s[key]}%</output></span><input type="range" aria-label={label} min={min} max={max} step={1} value={s[key]} onChange={e=>patch({[key]:Number(e.target.value)})}/></label>;
 return <section className="cleanup-panel" aria-label="Background cleanup">
  <h3>Background cleanup</h3>
  <label className="select">Subject focus<select aria-label="Subject focus" value={mode} onChange={e=>patch({cleanupMode:e.target.value as CleanupMode})}>
   <option value="auto">Auto cleanup · recommended</option><option value="original">Original background</option><option value="dim">Dim background · oval</option><option value="simple">Remove simple background · safe</option><option value="subject">Subject only · oval</option>
  </select></label>
  {mode!=='original'&&<>
   <div className="look-actions">{([['Light',35],['Medium',70],['Strong',100]] as const).map(([label,value])=><button key={label} type="button" aria-pressed={s.cleanupStrength===value} onClick={()=>patch({cleanupStrength:value})}>{label}</button>)}</div>
   {range('cleanupStrength','Cleanup strength')}
   {mode==='auto'&&<p className="hint">Automatically removes a confidently plain, edge-connected background. When unsure, only lightly dims the outer region. Already transparent sources are preserved.</p>}
   {mode==='simple'&&<>{range('cleanupTolerance','Edge color tolerance',2,50)}<p className="hint">Removes only confidently plain, border-connected colors. If the mask would remove the central subject or too much of the frame, the original is kept even at 100% strength. Complex scenes need a true subject mask.</p></>}
   {focus&&<><div className="crop-grid">{range('focusX','Focus X')}{range('focusY','Focus Y')}{range('focusWidth','Focus width',10)}{range('focusHeight','Focus height',10)}</div><p className="hint">Position and resize the soft oval around your subject. Auto uses it when plain-background removal is uncertain. It stays fixed across frames, not AI tracking.</p></>}
   {import.meta.env.DEV&&!settings.classicText&&<><div className="look-actions cleanup-mattes"><button type="button" onClick={()=>matte('#000000')}>Black</button><button type="button" onClick={()=>matte('#101018')}>Soft dark</button><button type="button" onClick={()=>patch({backdrop:'transparent'})}>Transparent</button><button type="button" onClick={()=>patch({backdrop:'blurred',backdropOpacity:40,backdropBlur:12})}>Soft subject</button></div>
   <p className="hint">Black and Soft dark retain the subject image layer in hybrid presets. Affects marks and image layers in preview and exports. Re-select a preset to restore its own backdrop. Transparent animated exports flatten to black.</p></>}
   {(settings.classicText||!import.meta.env.DEV)&&<p className="hint">Source cleanup changes the image before the effect is applied. Use Background to change the artwork canvas.</p>}
   <button type="button" className="wide" onClick={()=>patch(cleanupDefaults)}>Reset cleanup</button>
  </>}
  {mode==='original'&&<p className="hint">Reduce background clutter before applying a preset. No uploads or AI model needed.</p>}
 </section>;
}
