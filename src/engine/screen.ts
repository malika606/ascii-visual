// Real channel-separated phosphor marks: each cell has three independent RGB emitters.
export function phosphorChannels(color:string):[number,number,number]{
  const hex=/^#([0-9a-f]{6})$/i.exec(color);
  if(hex){const n=parseInt(hex[1],16);return [n>>16,(n>>8)&255,n&255];}
  const rgb=/^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)/i.exec(color);
  return rgb?rgb.slice(1,4).map(Number) as [number,number,number]:[255,255,255];
}
export function phosphorDotRadius(cw:number,ch:number){return Math.max(.1,Math.min(cw/6,ch*.42)*.88);}
export function inkLineHeight(light:number,ch:number){return ch*.94*Math.max(0,Math.min(1,light/255));}
export function drawPhosphor(ctx:CanvasRenderingContext2D,x:number,y:number,cw:number,ch:number){
 const base=String(ctx.fillStyle),channels=phosphorChannels(base),r=phosphorDotRadius(cw,ch);
 channels.forEach((value,i)=>{if(value<=0)return;
   const rgb=[0,0,0];rgb[i]=Math.round(value);ctx.fillStyle='rgb('+rgb.join(',')+')';
   ctx.beginPath();ctx.ellipse(x+(i-1)*cw/3,y,r,Math.max(r,ch*.39),0,0,Math.PI*2);ctx.fill();
 });ctx.fillStyle=base;
}
