import {shadeColor} from './geometry.ts';
import type {Settings} from './settings.ts';
// Shading is contained inside each bead. Keep the sampled hue, with highlights
// proportional to the source tone so dark regions do not become white noise.
export function drawBead(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,tone:number,finish:NonNullable<Settings['beadFinish']>){
 if(tone<=0||r<.25)return;
 const base=String(ctx.fillStyle),light=Math.min(1,Math.max(0,tone)),shine=.18+.62*light;
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
 const g=ctx.createRadialGradient(x-r*.36,y-r*.40,r*.04,x,y,r*1.06);
 g.addColorStop(0,shadeColor(base,shine*(finish==='pearl'?.65:1)));
 g.addColorStop(.32,shadeColor(base,shine*.28));
 g.addColorStop(.72,base);g.addColorStop(1,shadeColor(base,finish==='pearl'?-.24:-.55));
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
 if(finish==='faceted'){
   for(let k=0;k<8;k++){
     const a=k*Math.PI/4,b=(k+1)*Math.PI/4;
     ctx.beginPath();ctx.moveTo(x+r*.08,y+r*.08);ctx.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r);ctx.closePath();
     ctx.fillStyle=shadeColor(base,Math.cos(a+2.1)*shine*.55);ctx.fill();
   }
 }
 if(finish!=='pearl'){ctx.fillStyle=shadeColor(base,shine*.96);ctx.beginPath();ctx.ellipse(x-r*.29,y-r*.36,r*.19,r*.09,-.65,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
