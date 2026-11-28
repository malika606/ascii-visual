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
export interface Settings { backdropSaturation?:number; maskFeather?:number; glowRadius?:number; glowThreshold?:number; rgbAngle?:number; scanSpacing?:number; vignetteRadius?:number; postBlack?:number; postWhite?:number; postGamma?:number; sharpen?:number; lightAmount?:number; lightX?:number; lightY?:number; lightRadius?:number; shapeAngle?:number; shapeRelief?:number; ditherAlgorithm?:DitherAlgorithm; ditherThreshold?:number; brailleSampling?:BrailleSampling; brailleThreshold?:number; glyphMapping?:'measured'|'ordered'; density?:number; markSize?:number; edgeEmphasis?:number; backdrop?:BackdropMode; backdropColor?:string; backdropOpacity?:number; backdropBlur?:number; markOpacity?:number; markBlend?:MarkBlend; coverageCompensation?:number; brightness?:number; gamma?:number; shadows?:number; highlights?:number; colorBoost?:number; glyphWeight?:number; invert?:boolean; motionIntensity?:number; motionDuration?:number; motionLoop?:boolean; motionDirection?:MotionDirection; mode?: RenderMode; palette?: StylePalette; gradientLow?:string; gradientHigh?:string; effects?:VisualEffects; background: BackgroundMode; keyColor: string; tolerance: number; cell: number; contrast: number; saturation: number; threshold: number; speed: number; effect: Effect; ramp: string; monochrome: boolean }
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
  'Bright Mono':look({cell:6,contrast:.9,saturation:0,threshold:0,gamma:2.1,shadows:30,glyphWeight:700,palette:'white',ramp:' .:-=+*oO#@',markSize:110,density:105,postGamma:1.15,backdrop:'black'}),
  'Soft Mono':look({cell:7,contrast:.95,saturation:0,threshold:0,gamma:2,shadows:30,brightness:110,glyphWeight:500,palette:'source',ramp:' .,:;irsXA253hMHGS#9B&@',markSize:115,coverageCompensation:100,postGamma:1.25,backdrop:'black'}),
  Hybrid:look({cell:7,contrast:.95,saturation:1.1,threshold:1,gamma:1.55,shadows:22,coverageCompensation:90,backdrop:'blurred',backdropColor:'#000000',backdropOpacity:60,backdropBlur:12,markOpacity:100,markBlend:'screen'}),
  'Noir Film':look({cell:6,contrast:1.02,gamma:1.8,shadows:22,threshold:0,saturation:0,palette:'white',glyphWeight:500,markSize:105,ramp:' .:-=+*oO#@',backdrop:'blurred',backdropOpacity:72,backdropBlur:6,backdropSaturation:0,markOpacity:62,markBlend:'screen',effects:{...noEffects,glow:28,grain:24,vignette:24},glowRadius:35,postGamma:1.25}),
  'Matrix Glow':look({cell:6,contrast:1.1,gamma:1.8,shadows:24,threshold:1,monochrome:true,ramp:'01',glyphWeight:700,coverageCompensation:90,markSize:105,backdrop:'blurred',backdropOpacity:24,backdropSaturation:0,backdropColor:'#00160b',backdropBlur:10,markBlend:'screen',effects:{...noEffects,glow:58,scanlines:35,vignette:22},glowRadius:35,postGamma:1.15}),
  'Vapor Drift':look({mode:'pixel',cell:8,contrast:1.05,gamma:1.7,shadows:18,threshold:1,saturation:1.35,palette:'custom',gradientLow:'#30208b',gradientHigh:'#ff8cdd',backdrop:'blurred',backdropOpacity:45,backdropBlur:9,markOpacity:90,markBlend:'screen',effects:{...noEffects,rgbSplit:65,glow:44,scanlines:22,distortion:15},rgbAngle:25,glowRadius:38,postGamma:1.15}),
  'Warm Print':look({mode:'ink-lines',cell:5,contrast:1.08,gamma:1.12,saturation:1.15,threshold:0,invert:true,backdrop:'solid',backdropColor:'#f3e5c8',markBlend:'multiply',markSize:100,effects:{...noEffects,grain:24}}),
  'RGB Screen':look({mode:'rgb-screen',cell:10,contrast:1.02,gamma:1.8,shadows:18,threshold:1,saturation:1.2,brightness:115,backdrop:'blurred',backdropOpacity:28,backdropBlur:9,markBlend:'screen',effects:{...noEffects,glow:48,scanlines:12},glowRadius:32,postGamma:1.1}),
  'Soft Hybrid':look({cell:6,contrast:1,gamma:1.7,shadows:25,saturation:1.08,threshold:0,coverageCompensation:95,backdrop:'blurred',backdropOpacity:82,backdropBlur:4,markOpacity:74,markBlend:'screen',effects:{...noEffects,glow:16},postGamma:1.12}),
  'Amber Signal':look({mode:'lines',cell:6,contrast:1.03,gamma:1.8,shadows:20,threshold:1,palette:'amber',shapeAngle:0,markSize:120,backdrop:'blurred',backdropOpacity:18,backdropSaturation:0,backdropColor:'#100603',markBlend:'screen',effects:{...noEffects,glow:68,scanlines:14,vignette:18},glowRadius:45,postGamma:1.2})
});
export const styleDescriptions:Record<string,string>={
 Bloom:'Colorful animated characters',Terminal:'Green phosphor text',Mosaic:'Bold moving symbols',Fine:'Detailed character art',
 Microtype:'Extra-small characters',Matrix:'Green binary code',Dither:'Ordered or error-diffused raster screen',Halftone:'Colored variable-size dots',
 Pixel:'Color mosaic tiles',Braille:'Eight independently sampled Unicode dots',Contours:'Local brightness edges',Stipple:'Scattered ink dots',
 Typography:'Letter-based texture',LED:'Round colored display cells',Engraving:'Layered diagonal strokes',Particles:'Drifting specks',
 Newspaper:'High-contrast cream halftone',Amber:'Warm monochrome terminal',Cross:'Density-scaled plus shapes',Diamond:'Faceted diamond halftone',Lines:'Adjustable line screen',Diagonal:'Slanted line screen','Stud mosaic':'Raised round studs on colored tiles',Voxel:'Isometric shaded blocks',Disco:'Seeded reflective tile mosaic',Hybrid:'Detailed characters over a soft original-image layer',Noir:'White characters on black, with fine grayscale detail','Clean ASCII':'Classic white text with balanced midtones','Bright Mono':'Bold white characters with lifted shadow detail','Soft Mono':'Soft grayscale character art with smooth tonal transitions','Noir Film':'Grayscale cinema with fine ASCII texture, grain and soft bloom','Matrix Glow':'Binary code with phosphor bloom and CRT scanlines','Vapor Drift':'Magenta and blue mosaic with chromatic drift','Warm Print':'Horizontal colored ink strokes on warm paper','RGB Screen':'Separate red, green and blue phosphor dots','Soft Hybrid':'Soft original-image layer with readable text texture','Amber Signal':'Warm luminous line screen with an amber halo'
};

// Editorial starter collection: diverse, recognizable treatments, not usage rankings.
export const featuredPresets=['Noir Film','Matrix Glow','Vapor Drift','Warm Print','RGB Screen','Soft Hybrid','Bright Mono','Amber Signal'] as const;
export const featuredCaptions:Record<string,string>={'Noir Film':'Cinema · monochrome','Matrix Glow':'Binary · CRT','Vapor Drift':'Chromatic · neon','Warm Print':'Ink · vintage paper','RGB Screen':'Phosphor · RGB dots','Soft Hybrid':'Rich colors · soft texture','Bright Mono':'Classic · bright ASCII','Amber Signal':'Amber · luminous lines'};

export const demoStyle='Noir Film';
export const demoSettings={...presets[demoStyle]};
