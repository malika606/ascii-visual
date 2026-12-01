// Original botanical still life, drawn locally. No downloaded photo or GIF.
export const demoName='ASCII Visual — Pink Lilies.png';
let cached:Promise<Blob>|undefined;
async function drawDemo():Promise<Blob>{
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1200;
 const context=canvas.getContext('2d');if(!context)throw Error('Canvas unavailable.');
 const c:CanvasRenderingContext2D=context;
 c.fillStyle='#050507';c.fillRect(0,0,1200,1200);
 function leaf(x:number,y:number,angle:number,length:number,width:number){
  c.save();c.translate(x,y);c.rotate(angle);
  const g=c.createLinearGradient(0,-width,0,width);g.addColorStop(0,'#173a29');g.addColorStop(.46,'#80ad59');g.addColorStop(.52,'#4d8248');g.addColorStop(1,'#102c21');
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(length*.25,-width,length*.74,-width*.58,length,0);c.bezierCurveTo(length*.75,width*.8,length*.32,width,0,0);c.fill();
  c.strokeStyle='#adca78';c.globalAlpha=.53;c.lineWidth=2;c.beginPath();c.moveTo(2,0);c.quadraticCurveTo(length*.55,-width*.1,length-5,0);c.stroke();c.restore();
 }
 function stem(x:number,y:number,tx:number,ty:number){const g=c.createLinearGradient(x-12,y,x+12,y);g.addColorStop(0,'#23412b');g.addColorStop(.5,'#8bb663');g.addColorStop(1,'#305c38');c.strokeStyle=g;c.lineCap='round';c.lineWidth=15;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+35,y-180,tx-55,ty+160,tx,ty);c.stroke();}
 stem(650,1100,435,530);stem(650,1100,770,390);
 leaf(625,960,-2.55,315,63);leaf(652,862,-.67,345,70);leaf(574,754,-2.87,250,57);leaf(710,667,-.48,245,47);
 function petal(length:number,width:number,angle:number,bend:number,shade:number){
  c.save();c.rotate(angle);
  const g=c.createLinearGradient(0,0,0,-length);
  g.addColorStop(0,'#a9a65d');g.addColorStop(.16,'#f4b2bb');g.addColorStop(.43,shade?'#d66d9e':'#f7bad1');g.addColorStop(.78,shade?'#b44776':'#e791b6');g.addColorStop(1,'#f7c1d2');
  const path=new Path2D();path.moveTo(0,12);path.bezierCurveTo(-width*.82,-length*.27,-width*1.05+bend,-length*.76,bend,-length);path.bezierCurveTo(width*.77+bend,-length*.82,width*.94,-length*.38,0,12);path.closePath();
  c.fillStyle=g;c.fill(path);c.save();c.clip(path);
  const edge=c.createLinearGradient(-width,0,width,0);edge.addColorStop(0,'rgba(100,12,62,.32)');edge.addColorStop(.44,'rgba(255,246,232,.35)');edge.addColorStop(.57,'rgba(255,242,235,.07)');edge.addColorStop(1,'rgba(100,12,62,.26)');c.fillStyle=edge;c.fillRect(-width*1.5,-length,width*3,length+15);
  for(let j=-5;j<=5;j++){c.beginPath();c.moveTo(j*1.5,-4);c.bezierCurveTo(j*width*.13,-length*.38,bend+j*width*.12,-length*.74,bend+j*width*.025,-length*.97);c.strokeStyle=j===0?'rgba(255,242,216,.55)':'rgba(136,47,91,.14)';c.lineWidth=j===0?2.8:1.2;c.stroke();}
  for(let j=0;j<18;j++){const t=(j+1)/19,a=j*2.39996;const x=Math.cos(a)*width*.43*Math.sqrt(t),y=-length*(.10+.22*t);c.fillStyle='rgba(130,32,66,.4)';c.beginPath();c.ellipse(x,y,2.2,3.1,.2,0,Math.PI*2);c.fill();}
  c.restore();c.strokeStyle='rgba(255,221,228,.45)';c.lineWidth=1.3;c.stroke(path);c.restore();
 }
 function lily(x:number,y:number,scale:number,rotation:number){
  c.save();c.translate(x,y);c.rotate(rotation);c.scale(scale,scale);
  for(const j of [0,2,4,1,3,5])petal(244+(j%3)*21,83+(j%2)*17,j*Math.PI/3,(j%2?1:-1)*21,j%2);
  const center=c.createRadialGradient(0,0,0,0,0,57);center.addColorStop(0,'#d8dd91');center.addColorStop(.5,'#ddc592');center.addColorStop(1,'rgba(221,197,146,0)');c.fillStyle=center;c.beginPath();c.arc(0,0,57,0,Math.PI*2);c.fill();
  for(let j=0;j<6;j++){const a=j*Math.PI/3+.16,dx=Math.sin(a)*96,dy=Math.cos(a)*100;c.strokeStyle='#f3dfb6';c.lineWidth=4.5;c.beginPath();c.moveTo(0,3);c.quadraticCurveTo(dx*.46-12,dy*.7,dx,dy);c.stroke();c.save();c.translate(dx,dy);c.rotate(-a);c.fillStyle='#71321e';c.beginPath();c.ellipse(0,0,6,16,.18,0,Math.PI*2);c.fill();c.fillStyle='#c8833b';c.beginPath();c.ellipse(-1,-3,2.5,11,.18,0,Math.PI*2);c.fill();c.restore();}
  c.fillStyle='#f1d7a1';c.beginPath();c.ellipse(0,0,9,8,0,0,Math.PI*2);c.fill();c.restore();
 }
 lily(779,400,.92,.40);lily(420,560,1.13,-.33);
 return new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Demo generation failed.')),'image/png'));
}
export async function demoFile():Promise<File>{
 cached??=drawDemo().catch(e=>{cached=undefined;throw e;});
 return new File([await cached],demoName,{type:'image/png'});
}
