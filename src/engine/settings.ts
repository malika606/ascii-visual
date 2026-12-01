export type CreativeMotion = 'assemble' | 'disintegrate' | 'breathing' | 'rain' | 'scan' | 'spiral' | 'flow' | 'glitch' | 'dissolve' | 'shimmer';
export type Effect = 'reveal' | 'wave' | 'glimmer' | 'none' | CreativeMotion;
export type MotionDirection = 'up' | 'down' | 'left' | 'right' | 'outward' | 'inward';
export type BackdropMode = 'black' | 'solid' | 'source' | 'blurred' | 'transparent';
export type MarkBlend = 'source-over' | 'screen' | 'multiply' | 'overlay' | 'soft-light' | 'difference' | 'lighten';
export type BackgroundMode = 'dark' | 'light' | 'color';
export type DitherAlgorithm='bayer4'|'bayer8'|'floyd-steinberg'|'atkinson'|'noise'|'threshold';
export type BrailleSampling='spatial'|'density';
export type GeometricMode = 'cross'|'diamond'|'lines'|'stud'|'voxel'|'disco';
export type RenderMode = GeometricMode | 'glyph' | 'dots' | 'pixel' | 'dither' | 'braille' | 'contours' | 'stipple' | 'led' | 'hatch' | 'particles' | 'rgb-screen' | 'ink-lines';
export type StylePalette = 'source' | 'white' | 'amber' | 'paper' | 'rose' | 'ocean' | 'sunset' | 'ice' | 'custom';
export type VisualEffects = {glow:number;rgbSplit:number;scanlines:number;grain:number;distortion:number;vignette:number};
export const noEffects:VisualEffects={glow:0,rgbSplit:0,scanlines:0,grain:0,distortion:0,vignette:0};
export type CleanupMode='auto'|'original'|'dim'|'simple'|'subject';
export interface Settings { squareCells?:boolean; beadFinish?:'flat'|'pearl'|'faceted'|'gloss'; textTone?:'luma'|'max'; classicText?:boolean; textColumns?:number; textRows?:number; textBrightness?:number; textInk?:string; cleanupMode?:CleanupMode; cleanupStrength?:number; cleanupTolerance?:number; focusX?:number; focusY?:number; focusWidth?:number; focusHeight?:number; sourceLevels?:number; sourceClarity?:number; backdropSaturation?:number; maskFeather?:number; glowRadius?:number; glowThreshold?:number; rgbAngle?:number; scanSpacing?:number; vignetteRadius?:number; postBlack?:number; postWhite?:number; postGamma?:number; sharpen?:number; lightAmount?:number; lightX?:number; lightY?:number; lightRadius?:number; shapeAngle?:number; shapeRelief?:number; ditherAlgorithm?:DitherAlgorithm; ditherThreshold?:number; brailleSampling?:BrailleSampling; brailleThreshold?:number; glyphMapping?:'measured'|'ordered'; density?:number; markSize?:number; edgeEmphasis?:number; backdrop?:BackdropMode; backdropColor?:string; backdropOpacity?:number; backdropBlur?:number; markOpacity?:number; markBlend?:MarkBlend; coverageCompensation?:number; brightness?:number; gamma?:number; shadows?:number; highlights?:number; colorBoost?:number; glyphWeight?:number; invert?:boolean; motionIntensity?:number; motionDuration?:number; motionLoop?:boolean; motionDirection?:MotionDirection; mode?: RenderMode; palette?: StylePalette; gradientLow?:string; gradientHigh?:string; effects?:VisualEffects; background: BackgroundMode; keyColor: string; tolerance: number; cell: number; contrast: number; saturation: number; threshold: number; speed: number; effect: Effect; ramp: string; monochrome: boolean }
export const presets: Record<string, Settings> = {
  Bloom: {background:'dark',keyColor:'#ffffff',tolerance:30,cell:9,contrast:1.25,saturation:1.5,threshold:16,speed:1,effect:'reveal',ramp:'.:-=+*oO#@',monochrome:false},
  Terminal: {background:'dark',keyColor:'#ffffff',tolerance:30,cell:10,contrast:1.4,saturation:1,threshold:22,speed:0.8,effect:'glimmer',ramp:'.:;il1tfLCG08@',monochrome:true},
  Mosaic: {background:'dark',keyColor:'#ffffff',tolerance:30,cell:13,contrast:1.05,saturation:1.2,threshold:8,speed:0.8,effect:'wave',ramp:'.-+*#@',monochrome:false},
  Fine: {background:'dark',keyColor:'#ffffff',tolerance:30,cell:6,contrast:1.1,saturation:1,threshold:10,speed:1,effect:'none',ramp:'.,:;irsXA253hMHGS#9B&@',monochrome:false}
};
export const defaultSettings = {...presets.Bloom};
const look=(changes:Partial<Settings>):Settings=>({...presets.Fine,effect:'none',...changes});
Object.assign(presets,{
  Microtype:look({cell:3,contrast:1.2,ramp:'.:ilI1tfLCG08@'}),
  Matrix:look({cell:8,monochrome:true,ramp:'01',effect:'glimmer',contrast:1.3}),
  Dither:look({mode:'dither',palette:'white',cell:5,contrast:1.1}),
  Halftone:look({mode:'dots',cell:12,saturation:1.25,contrast:1.1}),
  Pixel:look({mode:'pixel',cell:12,saturation:1.3,contrast:1.1}),
  Braille:look({mode:'braille',palette:'white',cell:7,contrast:1.1}),
  Contours:look({mode:'contours',cell:6,contrast:1.15,saturation:1.4}),
  Stipple:look({mode:'stipple',palette:'paper',cell:6,contrast:1.15}),
  Typography:look({cell:10,ramp:' .asciiVISUAL#@',contrast:1.15}),
  LED:look({mode:'led',cell:9,saturation:1.45,contrast:1.15,effect:'glimmer'}),
  Engraving:look({mode:'hatch',palette:'paper',cell:8,contrast:1.1}),
  Particles:look({mode:'particles',cell:9,saturation:1.4,effect:'wave'}),
  Newspaper:look({mode:'dots',palette:'paper',cell:8,contrast:1.55}),
  Amber:look({palette:'amber',cell:8,ramp:'.:;il1tfLCG08@',effect:'glimmer'}),
  Cross:look({mode:'cross',cell:10,contrast:1.1}),
  Diamond:look({mode:'diamond',cell:10,contrast:1.1}),
  Lines:look({mode:'lines',cell:9,shapeAngle:0}),
  Diagonal:look({mode:'lines',cell:9,shapeAngle:45}),
  'Stud mosaic':look({mode:'stud',cell:14,shapeRelief:75}),
  Voxel:look({mode:'voxel',cell:14,shapeRelief:75}),
  Disco:look({mode:'disco',cell:12,shapeRelief:80}),
  Noir:look({cell:4,contrast:1.15,saturation:0,threshold:1,gamma:1.35,glyphWeight:500,palette:'white',ramp:' .,:;irsXA253hMHGS#9B&@',backdrop:'black'}),
  'Clean ASCII':look({cell:7,contrast:1,saturation:0,threshold:1,gamma:1.5,shadows:15,glyphWeight:500,palette:'white',ramp:' .:-=+*oO#@',markSize:105,backdrop:'black'}),
  'Bright Mono':look({cell:4,sourceLevels:65,sourceClarity:22,contrast:1.06,gamma:1.75,shadows:28,brightness:112,saturation:0,threshold:0,palette:'white',glyphWeight:700,ramp:' .,:;irsXA253hMHGS#9B&@▓█',markSize:102,postGamma:1.12,backdrop:'black'}),
  'Soft Mono':look({cell:7,contrast:.95,saturation:0,threshold:0,gamma:2,shadows:30,brightness:110,glyphWeight:500,palette:'source',ramp:' .,:;irsXA253hMHGS#9B&@',markSize:115,coverageCompensation:100,postGamma:1.25,backdrop:'black'}),
  Hybrid:look({cell:7,contrast:.95,saturation:1.1,threshold:1,gamma:1.55,shadows:22,coverageCompensation:90,backdrop:'blurred',backdropColor:'#000000',backdropOpacity:60,backdropBlur:12,markOpacity:100,markBlend:'screen'}),
  'Noir Film':look({cell:4,sourceLevels:85,sourceClarity:26,contrast:1.1,gamma:1.4,shadows:18,brightness:108,threshold:0,saturation:0,palette:'white',glyphWeight:500,markSize:98,ramp:' .,:;irsXA253hMHGS#9B&@',backdrop:'source',backdropOpacity:76,backdropSaturation:0,markOpacity:62,markBlend:'screen',effects:{...noEffects,glow:9,grain:10,vignette:12},glowRadius:20,glowThreshold:35,postGamma:1.12}),
  'Matrix Glow':look({cell:4,sourceLevels:85,sourceClarity:28,contrast:1.12,gamma:1.5,shadows:20,brightness:110,threshold:0,monochrome:true,ramp:' .:;i1tfLCG08@',glyphWeight:700,coverageCompensation:100,markSize:103,backdrop:'source',backdropOpacity:48,backdropSaturation:0,backdropColor:'#001009',markBlend:'screen',effects:{...noEffects,glow:20,scanlines:10,vignette:10},glowRadius:20,glowThreshold:30,postGamma:1.13}),
  'Vapor Drift':look({mode:'pixel',cell:5,sourceLevels:80,sourceClarity:25,contrast:1.1,gamma:1.28,shadows:12,threshold:0,saturation:1.3,palette:'custom',gradientLow:'#170c48',gradientHigh:'#ff81ca',backdrop:'source',backdropOpacity:72,markOpacity:62,markBlend:'screen',markSize:94,effects:{...noEffects,rgbSplit:18,glow:13,scanlines:8,distortion:4},rgbAngle:25,glowRadius:22,glowThreshold:35,postGamma:1.07}),
  'Warm Print':look({mode:'ink-lines',cell:4,sourceLevels:80,sourceClarity:30,contrast:1.17,gamma:1.02,shadows:8,brightness:108,saturation:1.15,threshold:0,invert:true,backdrop:'solid',backdropColor:'#f2e6cf',markBlend:'multiply',markSize:92,effects:{...noEffects,grain:8},postGamma:1.04}),
  'RGB Screen':look({mode:'rgb-screen',cell:5,sourceLevels:85,sourceClarity:25,contrast:1.08,gamma:1.4,shadows:18,threshold:0,saturation:1.16,brightness:112,backdrop:'source',backdropOpacity:77,markOpacity:90,markBlend:'screen',markSize:98,effects:{...noEffects,glow:10,scanlines:6},glowRadius:20,glowThreshold:35,postGamma:1.1}),
  'Soft Hybrid':look({cell:4,sourceLevels:85,sourceClarity:30,contrast:1.08,gamma:1.4,shadows:20,brightness:108,saturation:1.08,threshold:0,coverageCompensation:90,backdrop:'source',backdropOpacity:92,markSize:98,markOpacity:52,markBlend:'screen',effects:{...noEffects,glow:6},glowRadius:20,glowThreshold:35,postGamma:1.06}),
  'Amber Signal':look({mode:'lines',cell:4,sourceLevels:85,sourceClarity:26,contrast:1.12,gamma:1.45,shadows:18,brightness:110,threshold:0,palette:'amber',shapeAngle:0,markSize:98,backdrop:'source',backdropOpacity:57,backdropSaturation:0,backdropColor:'#160903',markBlend:'screen',effects:{...noEffects,glow:18,scanlines:6,vignette:8},glowRadius:22,glowThreshold:30,postGamma:1.1})
});
export const styleDescriptions:Record<string,string>={
 Bloom:'Colorful animated characters',Terminal:'Green phosphor text',Mosaic:'Bold moving symbols',Fine:'Detailed character art',
 Microtype:'Extra-small characters',Matrix:'Green binary code',Dither:'Ordered or error-diffused raster screen',Halftone:'Colored variable-size dots',
 Pixel:'Color mosaic tiles',Braille:'Eight independently sampled Unicode dots',Contours:'Local brightness edges',Stipple:'Scattered ink dots',
 Typography:'Letter-based texture',LED:'Round colored display cells',Engraving:'Layered diagonal strokes',Particles:'Drifting specks',
 Newspaper:'High-contrast cream halftone',Amber:'Warm monochrome terminal',Cross:'Density-scaled plus shapes',Diamond:'Faceted diamond halftone',Lines:'Adjustable line screen',Diagonal:'Slanted line screen','Stud mosaic':'Raised round studs on colored tiles',Voxel:'Isometric shaded blocks',Disco:'Seeded reflective tile mosaic',Hybrid:'Detailed characters over a soft original-image layer',Noir:'White characters on black, with fine grayscale detail','Clean ASCII':'Classic white text with balanced midtones','Bright Mono':'Bold white characters with lifted shadow detail','Soft Mono':'Soft grayscale character art with smooth tonal transitions','Noir Film':'Grayscale cinema with fine ASCII texture, grain and soft bloom','Matrix Glow':'Green tonal code with restrained phosphor bloom and CRT scanlines','Vapor Drift':'Magenta and blue mosaic with chromatic drift','Warm Print':'Horizontal colored ink strokes on warm paper','RGB Screen':'Separate red, green and blue phosphor dots','Soft Hybrid':'Soft original-image layer with readable text texture','Amber Signal':'Warm luminous line screen with an amber halo'
};

// Editorial starter collection: diverse, recognizable treatments, not usage rankings.
export const featuredPresets=['Soft Hybrid','Bright Mono','Noir Film','Warm Print','Matrix Glow','Amber Signal','Vapor Drift','RGB Screen'] as const;
export const featuredCaptions:Record<string,string>={'Noir Film':'Cinema · monochrome','Matrix Glow':'Code · CRT','Vapor Drift':'Chromatic · neon','Warm Print':'Ink · vintage paper','RGB Screen':'Phosphor · RGB dots','Soft Hybrid':'Rich colors · soft texture','Bright Mono':'Classic · bright ASCII','Amber Signal':'Amber · luminous lines'};

export const demoStyle='Noir Film';
// Interactive preset selection starts with automatic background cleanup. Raw recipes
// remain neutral for existing saved looks and explicit renderer calls.
export function interactivePreset(name:string):Settings{return {...presets[name],cleanupMode:'auto'};}
export const demoSettings=interactivePreset(demoStyle);

// Neutral character-first starting point. No image layer, implicit exposure,
// background removal, motion or effects; all choices are explicit.
export const classicRamps={Standard:' .:-=+*#%@',Fine:' .,:;irsXA253hMHGS#9B&@',Blocks:' ░▒▓█',Binary:' 01',Minimal:' .#'} as const;
export function classicSettings():Settings{return {...presets.Fine,classicText:true,textColumns:100,textRows:0,textBrightness:0,textInk:'auto',mode:'glyph',ramp:classicRamps.Standard,contrast:1,saturation:0,threshold:0,glyphWeight:400,background:'dark',backdrop:'transparent',backdropColor:'#ffffff',cleanupMode:'original',invert:false,effect:'none',effects:{...noEffects}};}

export function neutralCreativeSettings():Settings{return {...presets.Fine,mode:'glyph',palette:'source',ramp:classicRamps.Standard,contrast:1,saturation:1,threshold:0,cleanupMode:'original',backdrop:'black',effect:'none',effects:{...noEffects}};}
