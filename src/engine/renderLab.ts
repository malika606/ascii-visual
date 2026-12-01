import {classicSettings,classicRamps,neutralCreativeSettings,type Settings} from './settings.ts';
export type LabFamily='ASCII'|'Pixel'|'Crystal';
export interface LabCandidate {id:string;name:string;family:LabFamily;settings:Settings}
const text=(p:Partial<Settings>):Settings=>({...classicSettings(),backdrop:'black',...p});
const tile=(p:Partial<Settings>):Settings=>({...neutralCreativeSettings(),squareCells:true,textColumns:60,backdrop:'black',threshold:0,cleanupMode:'original',sourceLevels:0,sourceClarity:0,contrast:1,saturation:1,gamma:1,brightness:100,markSize:100,...p});
export function labCandidates():LabCandidate[]{
 return [
  {id:'A01',name:'Classic 80',family:'ASCII',settings:text({textColumns:80})},
  {id:'A02',name:'Fine contrast',family:'ASCII',settings:text({textColumns:120,ramp:' .:-=+*#%@▓█',contrast:1.08,textBrightness:5,glyphWeight:600,markSize:125})},
  {id:'A03',name:'Paper ink',family:'ASCII',settings:text({textColumns:100,backdrop:'solid',contrast:1.10})},
  {id:'A04',name:'Color blocks',family:'ASCII',settings:text({textColumns:100,ramp:classicRamps.Blocks,textInk:'source',textTone:'max',textBrightness:6,glyphWeight:600,markSize:125})},
  {id:'P01',name:'Bold pixels',family:'Pixel',settings:tile({mode:'pixel',textColumns:42,markSize:104})},
  {id:'P02',name:'Fine pixels',family:'Pixel',settings:tile({mode:'pixel',textColumns:88,markSize:104})},
  {id:'P03',name:'Color mosaic',family:'Pixel',settings:tile({mode:'pixel',textColumns:56,markSize:90,saturation:1.25,contrast:1.10})},
  {id:'P04',name:'Round screen',family:'Pixel',settings:tile({mode:'led',textColumns:68,saturation:1.20,gamma:1.2,markSize:112})},
  {id:'C01',name:'Faceted tiles',family:'Crystal',settings:tile({mode:'disco',textColumns:48,shapeRelief:90,gamma:1.2,markSize:110})},
  {id:'C02',name:'Diamond study',family:'Crystal',settings:tile({mode:'diamond',textColumns:64,gamma:1.35,markSize:118})},
  {id:'C03',name:'Raised studs',family:'Crystal',settings:tile({mode:'stud',textColumns:52,shapeRelief:95,gamma:1.25,markSize:112})},
  {id:'C04',name:'Luminous beads',family:'Crystal',settings:tile({mode:'dots',textColumns:72,gamma:1.3,saturation:1.1,markSize:120})}
 ];
}
