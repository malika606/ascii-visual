import type {Settings,CleanupMode} from './settings.ts';
export const cleanupDefaults={cleanupMode:'original' as CleanupMode,cleanupStrength:100,cleanupTolerance:16,focusX:50,focusY:50,focusWidth:80,focusHeight:95};
export function cleanupSettings(s:Settings){
 return {cleanupMode:s.cleanupMode??cleanupDefaults.cleanupMode,cleanupStrength:s.cleanupStrength??100,cleanupTolerance:s.cleanupTolerance??16,focusX:s.focusX??50,focusY:s.focusY??50,focusWidth:s.focusWidth??80,focusHeight:s.focusHeight??95};
}
export function preserveCleanup(current:Settings,next:Settings):Settings{
 const patch:Partial<Settings>={};
 for(const k of Object.keys(cleanupDefaults) as (keyof typeof cleanupDefaults)[]){if(current[k]!==undefined)Object.assign(patch,{[k]:current[k]});}
 return {...next,cleanupMode:current.cleanupMode??next.cleanupMode??'original',...patch};
}
const clamp=(v:number,min=0,max=1)=>Math.max(min,Math.min(max,v));
type RGB=[number,number,number];
const distance=(a:RGB,b:RGB)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/Math.sqrt(3);
function cornerColors(data:Uint8ClampedArray,w:number,h:number):RGB[]{
 const r=Math.max(1,Math.floor(Math.min(w,h)*.035)),colors:RGB[]=[];
 for(const [cx,cy] of [[0,0],[w-r,0],[0,h-r],[w-r,h-r]]){
  let red=0,green=0,blue=0,n=0;
  for(let y=cy;y<Math.min(h,cy+r);y++)for(let x=cx;x<Math.min(w,cx+r);x++){
   const p=(y*w+x)*4;if(data[p+3]<32)continue;red+=data[p];green+=data[p+1];blue+=data[p+2];n++;
  }
  if(n)colors.push([red/n,green/n,blue/n]);
 }
 return colors;
}
// Background flood fill is connected to the image border, not a global color key.
// Similar-looking details enclosed within a subject are not automatically removed.
function candidateBackgroundMask(data:Uint8ClampedArray,w:number,h:number,tolerance:number){
 const n=w*h,mask=new Uint8ClampedArray(n).fill(255),colors=cornerColors(data,w,h);
 if(colors.length<3)return null;
 const limit=clamp(tolerance/100)*255;
 // Use the corner with greatest support; do not merge unrelated foreground colors.
 const key=colors.reduce((best,c)=>colors.filter(k=>distance(k,c)<=limit).length>colors.filter(k=>distance(k,best)<=limit).length?c:best,colors[0]);
 // Require independent evidence along the border, not just similar corner averages.
 const strict=Math.min(14,Math.max(4,limit*.55));
 if(colors.filter(c=>distance(c,key)<=strict).length<3)return null;
 let matches=0,count=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(x!==0&&x!==w-1&&y!==0&&y!==h-1)continue;
   const p=(y*w+x)*4;if(data[p+3]<32)continue;count++;
   if(distance([data[p],data[p+1],data[p+2]],key)<=strict)matches++;
 }
 if(!count||matches/count<.72)return null;
 const visited=new Uint8Array(n),queue=new Int32Array(n);let head=0,tail=0;
 function visit(i:number){
  if(visited[i])return;visited[i]=1;const p=i*4;
  const d=distance([data[p],data[p+1],data[p+2]],key);
  if(data[p+3]<32||d<=limit){
   queue[tail++]=i;
   const edge=limit>0?clamp((limit-d)/Math.max(1,limit*.2)):1;
   mask[i]=Math.round(255*(1-edge));
  }
 }
 for(let x=0;x<w;x++){visit(x);visit((h-1)*w+x);}
 for(let y=0;y<h;y++){visit(y*w);visit(y*w+w-1);}
 while(head<tail){const i=queue[head++],x=i%w,y=Math.floor(i/w);if(x>0)visit(i-1);if(x<w-1)visit(i+1);if(y>0)visit(i-w);if(y<h-1)visit(i+w);}
 // Reject ambiguous masks before applying strength; lowering strength must not
 // hide a bad candidate. Protect a broad central region and reject near-total removal.
 let removed=0,centerLost=0,centerCount=0,hardLost=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const loss=1-mask[y*w+x]/255;removed+=loss;if(loss>.8)hardLost++;
   if(x>=w*.35&&x<w*.65&&y>=h*.30&&y<h*.70){centerLost+=loss;centerCount++;}
 }
 if(!n||removed/n<.03||removed/n>.82||hardLost/n>.80||centerLost/Math.max(1,centerCount)>.035)return null;
 return mask;
}
function scaleMask(mask:Uint8ClampedArray,strength:number){return Uint8ClampedArray.from(mask,v=>255-(255-v)*clamp(strength/100));}
export function simpleBackgroundMask(data:Uint8ClampedArray,w:number,h:number,tolerance:number,strength:number){
 const full=new Uint8ClampedArray(w*h).fill(255);if(strength<=0)return full;
 // Manual color removal uses the same safety gate as Auto. When uncertain,
 // preserve every source pixel instead of punching holes into the subject.
 const candidate=candidateBackgroundMask(data,w,h,tolerance);
 return candidate?scaleMask(candidate,strength):full;
}
export function focusMask(w:number,h:number,s:ReturnType<typeof cleanupSettings>){
 const mask=new Uint8ClampedArray(w*h),cx=s.focusX/100,cy=s.focusY/100,rx=Math.max(.05,s.focusWidth/200),ry=Math.max(.05,s.focusHeight/200);
 // Subject mode has a soft 10% edge; Dim has a wider transition and retains some background.
 const dim=s.cleanupMode==='dim',feather=dim ? .36 : .10,amount=clamp(s.cleanupStrength/100)*(dim ? .8 : 1);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const d=Math.hypot(((x+.5)/w-cx)/rx,((y+.5)/h-cy)/ry);
  const t=clamp((d-(1-feather))/feather),smooth=t*t*(3-2*t);
  mask[y*w+x]=Math.round(255*(1-amount*smooth));
 }
 return mask;
}
// Conservative automatic cleanup: existing alpha is respected; only confidently
// uniform corner colors may be removed. Otherwise dim a broad central area.
// No semantic recognition, tracking or model download.
export function automaticBackgroundMask(data:Uint8ClampedArray,w:number,h:number,s:ReturnType<typeof cleanupSettings>){
 const n=w*h,full=()=>new Uint8ClampedArray(n).fill(255);
 if(!n||s.cleanupStrength===0)return full();
 let transparent=0;for(let i=0;i<n;i++)if(data[i*4+3]<32)transparent++;
 if(transparent/n>.02)return full();
 const candidate=candidateBackgroundMask(data,w,h,Math.min(11,s.cleanupTolerance));
 if(candidate)return scaleMask(candidate,s.cleanupStrength);
 // Complex scenes are not safely separable by color alone. A broad, shallow
 // attenuation is optional but never creates fully transparent source pixels.
 return focusMask(w,h,{...s,cleanupMode:'dim',cleanupStrength:Math.min(25,s.cleanupStrength),focusWidth:Math.max(92,s.focusWidth),focusHeight:Math.max(98,s.focusHeight)});
}
export class SourceCleanup{
 private analysis?:HTMLCanvasElement;
 private matte?:HTMLCanvasElement;
 private result?:HTMLCanvasElement;
 private cached?:{frame:CanvasImageSource;key:string};
 apply(frame:CanvasImageSource,w:number,h:number,settings:Settings,still=false):CanvasImageSource{
  const s=cleanupSettings(settings);
  if(s.cleanupMode==='original'||s.cleanupStrength===0){this.cached=undefined;return frame;}
  const key=JSON.stringify([s,w,h]);
  if(still&&this.cached?.frame===frame&&this.cached.key===key&&this.result)return this.result;
  const scale=Math.min(1,320/Math.max(w,h)),mw=Math.max(1,Math.round(w*scale)),mh=Math.max(1,Math.round(h*scale));
  const m=this.matte??=document.createElement('canvas');if(m.width!==mw||m.height!==mh){m.width=mw;m.height=mh;}
  const mc=m.getContext('2d')!;let alpha:Uint8ClampedArray;
  if(s.cleanupMode==='simple'||s.cleanupMode==='auto'){
   const a=this.analysis??=document.createElement('canvas');if(a.width!==mw||a.height!==mh){a.width=mw;a.height=mh;}
   const ac=a.getContext('2d',{willReadFrequently:true})!;ac.clearRect(0,0,mw,mh);ac.drawImage(frame,0,0,mw,mh);
   const pixels=ac.getImageData(0,0,mw,mh).data;
   alpha=s.cleanupMode==='auto'?automaticBackgroundMask(pixels,mw,mh,s):simpleBackgroundMask(pixels,mw,mh,s.cleanupTolerance,s.cleanupStrength);
  }else alpha=focusMask(mw,mh,s);
  const image=mc.createImageData(mw,mh);for(let i=0;i<alpha.length;i++)image.data[i*4+3]=alpha[i];mc.putImageData(image,0,0);
  const b=this.result??=document.createElement('canvas'),ratio=Math.min(1,3840/Math.max(w,h)),bw=Math.max(1,Math.round(w*ratio)),bh=Math.max(1,Math.round(h*ratio));
  if(b.width!==bw||b.height!==bh){b.width=bw;b.height=bh;}
  const c=b.getContext('2d')!;c.globalCompositeOperation='copy';c.drawImage(frame,0,0,bw,bh);
  c.globalCompositeOperation='destination-in';c.imageSmoothingEnabled=true;c.drawImage(m,0,0,bw,bh);c.globalCompositeOperation='source-over';
  this.cached=still?{frame,key}:undefined;return b;
 }
}
