import {classicSettings,classicRamps,neutralCreativeSettings,type Settings} from './settings.ts';
export type LabFamily='ASCII'|'Pixel'|'Crystal';
export interface LabCandidate {id:string;name:string;family:LabFamily;settings:Settings}
const text=(p:Partial<Settings>):Settings=>({...classicSettings(),backdrop:'black',...p});
const tile=(p:Partial<Settings>):Settings=>({...neutralCreativeSettings(),squareCells:true,textColumns:60,backdrop:'black',threshold:0,cleanupMode:'original',sourceLevels:0,sourceClarity:0,contrast:1,saturation:1,gamma:1,brightness:100,markSize:100,...p});
export const favoriteStudyIds=['A02','A04','P02','P03','P04','C04'] as const;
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
  {id:'C04',name:'Luminous beads',family:'Crystal',settings:tile({mode:'dots',textColumns:72,gamma:1.3,saturation:1.1,markSize:120})},
  {id:'A05',name:'Fine crisp',family:'ASCII',settings:text({textColumns:144,ramp:' .:-=+*#%@▓█',contrast:1.16,textBrightness:4,glyphWeight:600,markSize:125})},
  {id:'A06',name:'Bright type',family:'ASCII',settings:text({textColumns:112,ramp:' .:-=+*#%@▓█',contrast:1.1,textBrightness:15,glyphWeight:700,markSize:125})},
  {id:'A07',name:'Color type',family:'ASCII',settings:text({textColumns:120,ramp:' .:-=+*#%@▓█',textInk:'source',textTone:'max',textBrightness:9,glyphWeight:600,markSize:125})},
  {id:'A08',name:'Poster blocks',family:'ASCII',settings:text({textColumns:82,ramp:' ░▒▓█',contrast:1.45,textBrightness:0,textInk:'#ffbfdc',textTone:'max',glyphWeight:600,markSize:130})},
  {id:'P05',name:'Crisp pixels',family:'Pixel',settings:tile({mode:'pixel',textColumns:120,markSize:104,sourceClarity:25,contrast:1.08})},
  {id:'P06',name:'Soft color tiles',family:'Pixel',settings:tile({mode:'pixel',textColumns:76,markSize:98,saturation:.85,gamma:1.18,brightness:108})},
  {id:'P07',name:'Vivid mosaic',family:'Pixel',settings:tile({mode:'pixel',textColumns:68,markSize:90,saturation:1.4,gamma:1.22,contrast:1.12,sourceClarity:18})},
  {id:'P08',name:'Retro phosphor',family:'Pixel',settings:tile({mode:'led',textColumns:84,markSize:125,saturation:1.2,gamma:1.35,brightness:110})},
  {id:'C05',name:'Fine luminous beads',family:'Crystal',settings:tile({mode:'dots',textColumns:100,gamma:1.35,saturation:1.15,markSize:125,sourceClarity:20})},
  {id:'C06',name:'Soft pearls',family:'Crystal',settings:tile({mode:'dots',textColumns:56,beadFinish:'pearl',gamma:1.4,saturation:.85,markSize:120})},
  {id:'C07',name:'Rhinestone grid',family:'Crystal',settings:tile({mode:'dots',textColumns:64,beadFinish:'faceted',gamma:1.35,saturation:1.15,markSize:125})},
  {id:'C08',name:'Gloss beads',family:'Crystal',settings:tile({mode:'dots',textColumns:76,beadFinish:'gloss',gamma:1.38,saturation:1.2,markSize:125})}
 ];
}
