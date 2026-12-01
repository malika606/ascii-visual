import type {Settings} from './settings.ts';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function classicInk(s:Settings){return s.textInk&&s.textInk!=='auto'&&s.textInk!=='source'?s.textInk:s.backdrop==='solid'?'#000000':'#ffffff';}
export function classicTone(r:number,g:number,b:number,s:Settings){
 const l=(s.textTone==='max'?Math.max(r,g,b):.2126*r+.7152*g+.0722*b)/255;
 const adjusted=clamp((l-.5)*s.contrast+.5+(s.textBrightness??0)/100);
 return (s.backdrop==='solid')!==Boolean(s.invert)?1-adjusted:adjusted;
}
export function classicGlyphs(data:Uint8ClampedArray,cols:number,rows:number,s:Settings){
 const ramp=Array.from(s.ramp),lines:string[][]=[];
 for(let y=0;y<rows;y++){const line:string[]=[];for(let x=0;x<cols;x++){
   const p=(y*cols+x)*4;
   line.push(data[p+3]<16?' ':ramp[Math.round(classicTone(data[p],data[p+1],data[p+2],s)*Math.max(0,ramp.length-1))]??' ');
 }lines.push(line);}
 return lines;
}
// Text and raster are generated from the exact same grid and character choices.
export function drawClassic(ctx:CanvasRenderingContext2D,data:Uint8ClampedArray,cols:number,rows:number,s:Settings){
 const {width:w,height:h}=ctx.canvas,cw=w/cols,ch=h/rows;
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);
 if(s.backdrop!=='transparent'){ctx.fillStyle=s.backdrop==='solid'?'#ffffff':'#000000';ctx.fillRect(0,0,w,h);}
 // Font follows cell width but fits the selected row height. Explicit row density
 // changes line spacing without stretching glyphs.
 ctx.font=(s.glyphWeight??400)+' '+Math.min(ch*.98,cw/.60*(s.markSize??100)/100)+'px ui-monospace, Consolas, monospace';
 ctx.textAlign='center';ctx.textBaseline='middle';
 const lines=classicGlyphs(data,cols,rows,s),ink=classicInk(s);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
   const glyph=lines[y][x];if(glyph===' ')continue;
   const p=(y*cols+x)*4;ctx.globalAlpha=data[p+3]/255;
   ctx.fillStyle=s.textInk==='source'?'rgb('+data[p]+','+data[p+1]+','+data[p+2]+')':ink;
   ctx.fillText(glyph,(x+.5)*cw,(y+.5)*ch,cw);
 }
 ctx.globalAlpha=1;return lines.map(row=>row.join('')).join('\n');
}
