import {noEffects,type Settings} from './settings.ts';
export type CuratedFamily='ASCII'|'Pixelizer'|'Bedazzle';
export interface CuratedRecipe {id:string;name:string;family:CuratedFamily;origin:string;description:string;settings:Settings}
export const curatedFamilies=['ASCII','Pixelizer','Bedazzle'] as const;
// Frozen from the user's exported study selections, not dynamically derived
// from legacy presets or future versions of the experimental lab.
const base:Settings={background:'dark',keyColor:'#ffffff',tolerance:30,cell:6,contrast:1,saturation:0,threshold:0,speed:1,effect:'none',ramp:' .:-=+*#%@',monochrome:false};
const text=(p:Partial<Settings>):Settings=>({...base,classicText:true,textColumns:100,textRows:0,textBrightness:0,textInk:'auto',mode:'glyph',glyphWeight:400,backdrop:'black',backdropColor:'#ffffff',cleanupMode:'original',invert:false,effects:{...noEffects},...p});
const tile=(p:Partial<Settings>):Settings=>({...base,saturation:1,mode:'pixel',palette:'source',cleanupMode:'original',backdrop:'black',effects:{...noEffects},squareCells:true,textColumns:60,sourceLevels:0,sourceClarity:0,gamma:1,brightness:100,markSize:100,...p});
export const curatedRecipes:readonly CuratedRecipe[]=[
 {id:'curated-fine-ascii',name:'Fine ASCII',family:'ASCII',origin:'A02 · user tuned',description:'Dense, detailed characters',settings:text({textColumns:201,ramp:' .:-=+*#%@▓█',contrast:1.25,textBrightness:5,glyphWeight:600,markSize:125})},
 {id:'curated-crisp-ascii',name:'Crisp ASCII',family:'ASCII',origin:'A05',description:'Clean, crisp typography',settings:text({textColumns:144,ramp:' .:-=+*#%@▓█',contrast:1.16,textBrightness:4,glyphWeight:600,markSize:125})},
 {id:'curated-color-ascii',name:'Color ASCII',family:'ASCII',origin:'A07',description:'Saturated source colors',settings:text({textColumns:120,ramp:' .:-=+*#%@▓█',textInk:'source',textTone:'max',textBrightness:9,glyphWeight:600,markSize:125})},
 {id:'curated-pink-blocks',name:'Pink Blocks',family:'ASCII',origin:'Custom user recipe',description:'Pink block characters · transparent',settings:text({textColumns:175,textRows:148,ramp:' ░▒▓█',contrast:1.3,textBrightness:-3,textInk:'#fa63cb',backdrop:'transparent',textTone:'luma',markSize:121})},
 {id:'curated-crisp-pixels',name:'Crisp Pixels',family:'Pixelizer',origin:'P05',description:'Fine, sharp pixel tiles',settings:tile({textColumns:120,markSize:104,sourceClarity:25,contrast:1.08})},
 {id:'curated-soft-tiles',name:'Soft Tiles',family:'Pixelizer',origin:'P06',description:'Soft colors and fine texture',settings:tile({textColumns:76,markSize:98,saturation:.85,gamma:1.18,brightness:108})},
 {id:'curated-vivid-mosaic',name:'Vivid Mosaic',family:'Pixelizer',origin:'P03 · user tuned',description:'Vivid separated square tiles',settings:tile({textColumns:100,markSize:90,saturation:1.25,contrast:1.3,brightness:170})},
 {id:'curated-retro-screen',name:'Retro Screen',family:'Pixelizer',origin:'P08',description:'Rounded luminous pixels',settings:tile({mode:'led',textColumns:84,markSize:125,saturation:1.2,gamma:1.35,brightness:110})},
 {id:'curated-luminous-beads',name:'Luminous Beads',family:'Bedazzle',origin:'C05',description:'Fine colored beads',settings:tile({mode:'dots',textColumns:100,gamma:1.35,saturation:1.15,markSize:125,sourceClarity:20})},
 {id:'curated-soft-pearls',name:'Soft Pearls',family:'Bedazzle',origin:'C06',description:'Soft pearlescent shading',settings:tile({mode:'dots',textColumns:56,beadFinish:'pearl',gamma:1.4,saturation:.85,markSize:120})},
 {id:'curated-gloss-beads',name:'Gloss Beads',family:'Bedazzle',origin:'C08',description:'Glossy dimensional beads',settings:tile({mode:'dots',textColumns:76,beadFinish:'gloss',gamma:1.38,saturation:1.2,markSize:125})},
 {id:'curated-diamond',name:'Diamond',family:'Bedazzle',origin:'C02 · user tuned',description:'Colorful diamond-shaped marks',settings:tile({mode:'diamond',textColumns:99,gamma:1.35,markSize:118,contrast:1.35,saturation:1.2,brightness:140})}
];
export const curatedDefault=curatedRecipes[0].id;
export function findCurated(id:string){return curatedRecipes.find(recipe=>recipe.id===id);}
export function curatedSettings(id=curatedDefault):Settings{const s=(findCurated(id)??curatedRecipes[0]).settings;return {...s,effects:{...noEffects,...s.effects}};}
// Additional manually tuned selection, retained outside the twelve public looks.
export function tunedFinePixels():Settings{return tile({textColumns:125,contrast:1.2,saturation:1.1,brightness:135,markSize:110});}
