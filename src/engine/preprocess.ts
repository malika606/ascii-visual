import type {Settings} from './settings.ts';
const clamp=(v:number,min=0,max=255)=>Math.max(min,Math.min(max,v));
const luma=(r:number,g:number,b:number)=>.2126*r+.7152*g+.0722*b;
export function sourcePreparationActive(s:Partial<Settings>){return (s.sourceLevels??0)>0||(s.sourceClarity??0)>0;}
export function robustLevels(data:Uint8ClampedArray){
 const hist=new Uint32Array(256);let n=0;
 for(let p=0;p<data.length;p+=4){if(data[p+3]<32)continue;hist[Math.round(luma(data[p],data[p+1],data[p+2]))]++;n++;}
 const q=(f:number)=>{let sum=0;for(let i=0;i<256;i++){sum+=hist[i];if(sum>=n*f)return i;}return 255;};
 const low=q(.02),high=q(.98);
 return n>=64&&high-low>=48?{low,high}:null;
}
// Expand the useful range conservatively; preserve black and white endpoints,
// avoid unstable gain on flat frames, and retain a toe below the 2nd percentile.
export function normalizedLuma(l:number,levels:ReturnType<typeof robustLevels>,strength:number){
 if(!levels||!strength||l<=0||l>=255)return l;
 const {low,high}=levels,lo=low*.55,hi=Math.max(high,Math.min(235,low+(high-low)*2.8));
 const target=l<=low?(low>0?l*lo/low:l):l>=high?hi+(255-hi)*(l-high)/Math.max(1,255-high):lo+(hi-lo)*(l-low)/(high-low);
 return clamp(l+(target-l)*clamp(strength,0,100)/100);
}
// Source-only luminance clarity; hue is retained by scaling chroma into gamut.
// No alpha is created, and source masks can still be evaluated on original pixels.
export function prepareSource(data:Uint8ClampedArray,w:number,h:number,s:Partial<Settings>,levels=robustLevels(data)){
 if(!sourcePreparationActive(s))return data;
 const out=new Uint8ClampedArray(data),n=w*h,tones=new Float32Array(n);
 const amount=clamp(s.sourceLevels??0,0,100),clarity=clamp(s.sourceClarity??0,0,100)/100;
 for(let i=0;i<n;i++){const p=i*4;tones[i]=normalizedLuma(luma(data[p],data[p+1],data[p+2]),levels,amount);}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,p=i*4;if(!data[p+3])continue;
   const r=data[p],g=data[p+1],b=data[p+2],l=luma(r,g,b);if(l<=0||l>=255)continue;
   let target=tones[i];
   if(clarity){
     let sum=0,count=0;
     for(const j of [x>0?i-1:i,x<w-1?i+1:i,y>0?i-w:i,y<h-1?i+w:i]){
       if(data[j*4+3]<32)continue;sum+=tones[j];count++;
     }
     if(count)target=clamp(target+clamp((target-sum/count)*clarity*.8,-18,18));
   }
   const dr=r-l,dg=g-l,db=b-l,pos=Math.max(dr,dg,db,0),neg=Math.max(-dr,-dg,-db,0);
   // Keep chroma proportional to light in dark regions, but never independently clip channels.
   const k=Math.max(0,Math.min(target/Math.max(1,l),pos?(255-target)/pos:Infinity,neg?target/neg:Infinity));
   out[p]=target+dr*k;out[p+1]=target+dg*k;out[p+2]=target+db*k;
 }
 return out;
}
