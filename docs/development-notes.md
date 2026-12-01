# Development notes

Archive of the README before the first public release. The notes below describe earlier builds, not the current public interface. See the current [README](../README.md) for supported features.

# ASCII Visual · v3.0.0

Local-first image, GIF and short-video artwork studio. The v3 rendering upgrade adds 27 styles, 16 mark modes, measured glyph mapping, six dither algorithms, spatial Braille, hybrid layers, true PNG alpha, geometry, lighting, levels and non-destructive framing. The accepted intro and local-only media workflow are preserved. Release candidate verification is tracked in GitHub Actions; see VERIFICATION.md for limitations.

## Quick start

Node.js 22.13+ and npm are required.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173). For production:

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

Deploy `dist/` to a static HTTPS host. Vite uses relative asset paths (`base: './'`) for subdirectory hosting. No backend, API credentials, analytics or upload service. Do not open index.html directly from the file system. The committed lockfile supports reproducible installs with `npm ci`.

**Historical verification (v1.3.1):** `npm ci`, TypeScript, all 14 unit tests, and the production Vite build passed. The real Vite/React app passed desktop and mobile Chromium UI smoke tests, including uploads, settings, intro/editor navigation, and PNG/GIF/WebM/MP4 downloads in the tested browser. See [VERIFICATION.md](VERIFICATION.md) for commands, environment, and device limitations.

## Introduction and editor lifecycle

- The first screen has one action: **MAKE IT ASCII**. The editor chunk is imported lazily after the first click, and the intro is unmounted. The editor remains mounted but hidden on return, so file, settings, resolution and playhead survive. Playback and Canvas animation stop while the editor is hidden. Opening it again leaves playback paused. The return button is disabled during decoding, seeking, restarting or export; cancel export to leave. State is retained during this page session only, not across reloads.
- `src/assets/hero.mp4` is the supplied MP4, byte-for-byte unchanged: H.264, 1280 × 768, 24 FPS, 20.208 s, no audio, 5,105,145 bytes. `hero-poster.webp` is a locally extracted frame at 2.4 s. The media is fitted without cropping, and a separate black scrim protects text contrast on desktop. On narrow screens the video is above the copy, with natural overflow on unusually short screens or large text.
- The video is muted, inline and loops. Since the last flower differs from the first, a black fade of 0.38 s on each side of the native loop smooths the cut without re-encoding, duplicating the video or running a second decoder.
- Reduced motion and supported `navigator.connection.saveData` skip/unload the MP4 and show the poster. A hidden document pauses playback and shows the poster; the MP4 may remain buffered until the intro is left. Returning to a visible tab resumes if allowed. An autoplay or decoding failure unloads the video and retains the poster; the button still works. Leaving the intro pauses and detaches the source and cancels its animation callback.
- All assets are local, addressed through Vite's `new URL(..., import.meta.url)` asset handling. No external fonts, CDN or upload service. Physical mobile Safari and actual network transfer/code-splitting still require verification.

## How to use

- The original procedural bouquet is generated locally and loaded automatically on first opening the editor, using Bloom; no remote assets. Restore it with **Use demo** (restores default preset/settings). Replace it using the pink **Upload file** button or drop a file on the preview. The demo is explicitly labeled.
- Choose Bloom (bottom-up reveal and saturation), Terminal (green glimmer), Mosaic (large glyphs with wave), or Fine (dense static glyphs). Adjust Detail (existing cell size; smaller symbols mean more detail), Contrast, and Color intensity. Characters offers Classic, Numbers, Binary, and Blocks. Non-Classic presets also retain their original character ramp option. Choosing a preset resets appearance; subsequent adjustments keep its name with an adjusted indicator. Advanced settings contains background mode, color/tolerance (when relevant), dark threshold (applies to all modes), motion, speed (when relevant), monochrome, and reduced motion. Effect speed changes the character animation, not source playback speed.
- GIF/video have a time slider and current/total time. Scrubbing pauses the preview, requests the chosen source time, and redraws after the decode/seek has settled. New requests abort stale seeks. The right edge targets the final frame rather than wrapping to the beginning. Play resumes from the selected position; Restart resets to the beginning and plays unless reduced motion is active. Video uses the browser's media clock; GIF uses decoded per-frame delays. The effect clock resets to the selected time on seek, so a reveal can be incomplete near the beginning; select Fine or Motion=None to inspect source frames without the extra effect. Native video seeking is frame-granular, not sub-frame editing.
- System reduced-motion preference starts paused and suppresses generated effects; users may explicitly play real moving source frames. Hiding the tab pauses preview.
- Set **Background mode** and tolerance in Advanced settings if needed. At the bottom select Format and Export resolution, then click the single **Download** button. The actual dimensions and animation duration are displayed for the selected format. Native video formats are omitted when the browser does not advertise support; a fallback note explains available formats. If a native encoder reports an unsupported/invalid container or recognized recorder failure, the format is removed for the page session and GIF is selected. PNG saves the current Canvas, including the paused position. WebM, MP4 and GIF create independent animations **from the beginning**, with current appearance settings; they do not start from the preview playhead. Reduced-motion suppresses the extra effect in the exported animation, but does not freeze the real source frames.
- Video recording is silent, real-time; keep the tab visible. Cancel export stops without downloading partial output. GIF uses a bounded frame-by-frame local encoder (no recording API required).

## Background controls

- **Dark / transparent**: original alpha and luminance threshold filter. Fully transparent input and pixels at/below the dark threshold do not produce characters. Output remains opaque black.
- **Light**: removes sampled cells with original luminance >= `255 - tolerance * 2.55`. For an off-white background start around 5–15%; decrease tolerance if light parts of the subject disappear.
- **Chosen color**: choose the background RGB color and tolerance (0–100%). Removes sampled cells when RGB Euclidean distance / sqrt(3) is <= `tolerance * 2.55`. Start around 5–10% for a uniform backdrop. Keying is performed before contrast/saturation; it applies to the entire sampled grid. Color key removes matching colors on the subject too, and anti-aliased edges may leave a fringe. Neither mode is object segmentation or semantic background removal. Complex backgrounds require a separate technique. Transparency in PNG input is supported, but the output PNG/GIF/video has a black background, not an alpha channel.

## Formats and bounds

| Input | Support and limit |
| --- | --- |
| PNG / JPG / JPEG / static WebP | createImageBitmap; 24 MP maximum after decode. Animated WebP/APNG are not supported as animation. |
| GIF | Local LZW decoder, global/local palettes, interlacing, transparency, per-frame timing, rectangles, disposal 2/3; repeated playback. Max 2 MP logical screen, 300 frames, 96 MiB stored RGBA. Delays under 20 ms are clamped; zero delay defaults to 100 ms. |
| MP4 / WebM | Native HTMLVideoElement decoding; codec-dependent. Max 15 s and 24 MP. Source audio muted. |
| All files | Max 30 MiB, supported MIME or extension for generic MIME; invalid files produce a single accessible alert immediately above the preview. A failed replacement keeps the previous source, settings and paused preview; a subsequent successful upload clears the alert. |

| Output | Support and limits |
| --- | --- |
| Preview / PNG | Source aspect ratio, no cropping, longest side <= min(original longest side, 960 px). PNG exports the actual current Canvas. |
| WebM | Native Canvas capture + MediaRecorder VP9/VP8/generic WebM; only shown if capability detected. Silent; 24 FPS target; 5 s photos, 2–15 s moving sources (short ones loop). |
| MP4 | Native Canvas capture + MediaRecorder with explicit H.264/AVC MIME; only shown if capability detected. Real MP4 verified in Chromium 144 with FFprobe/FFmpeg. Same video duration/FPS policy. Odd dimensions rounded **down** to even dimensions, fitted without stretching/cropping; actual size displayed separately. Extremely narrow output (<2 px in either direction) disables MP4. No WebM renaming, no software transcoder. |
| GIF | Original local GIF89a encoder, fixed RGB332 palette (256 colors), looping, 10 FPS, at most 5 s / 50 frames, longest side <= 480 px and selected/native size. Video frames seek to 0.1 s intervals; source GIF delays sampled by timestamp. Duration rounded up to a 0.1 s frame boundary. Actual output dimensions shown separately. |

### Resolution policy

Options: source/render maximum, 720, 480, 320 px longest side, excluding options exceeding the maximum. Small sources have only their valid native-size option(s); no hidden upscaling. Actual width/height are shown. The ASCII grid is derived from the source's canonical working size (max 960 px); output selection scales that same grid and character sizes, preserving composition rather than claiming more detail. Low output resolutions may make a dense grid less legible. MP4 uses an explicit even-sized output; GIF has its own cap. Both exceptions are displayed in the UI before export.

The renderer runs on the main thread. GIF input decodes synchronously, bounded by memory and frame limits; large GIFs may temporarily block the interface. Image dimensions are checked after decode. Native MP4/WebM capability detection is advisory; device encoders may fail at runtime. MP4 may be fragmented, and native WebM/MP4 seek/duration metadata and editing compatibility vary by browser. Output MIME and container header are verified before download; actual decode and frame differences are independently tested on Chromium. No source audio is included. GIF uses a limited palette and may band colors. Safari/mobile encoders, extreme input dimensions and worst-case performance need device testing. Current source uses modern AbortSignal.any and throwIfAborted APIs. The intro and editor visual designs are implemented; no publication is implied.

## Architecture

```text
src/
  Site.tsx                intro/editor navigation, lazy import, retained editor
  components/Hero.tsx     intro, media lifecycle and single CTA
  components/hero.css     isolated editorial/retro intro styles
  assets/                 local hero video and poster
  App.tsx                 editor state, playback timeline, source lifecycle, export selection
  main.tsx                React root
  styles.css              shared base styles and variables
  components/
    SettingsPanel.tsx     presets, character sets, primary/advanced settings
    editor.css            isolated editor layout and tactile controls
  media/
    validation.ts         formats and input limits
    gif.ts                GIF parsing, LZW, compositing and frame timing
    source.ts             image/GIF/video adapters; position/seek/play/pause/dispose
    demo.ts               original procedural bouquet PNG
  engine/
    settings.ts           typed presets and settings
    pixels.ts             background keys, luminance/glyph conversion, resolution policy
    motion.ts             deterministic reveal, wave and glimmer
    renderer.ts           sample grid, aspect-preserving Canvas output
  export/
    download.ts           PNG Blob / object URL download
    record.ts             WebM and MP4 capability/container checks and capture
    gif.ts                bounded RGB332/LZW GIF encoder + frame iterator
```

File → validation → Source.frame(time) → sample grid → mask → glyph + RGB → seeded animation → Canvas 2D → PNG/MediaRecorder/GIF encoder. `Source` owns decoder/media resources; disposal closes ImageBitmap, releases GIF frames, aborts pending video seeks and revokes object URLs. Preview and exports own independent source/canvas resources. There are no per-character DOM nodes. Editor layout and styling are isolated in `components/editor.css`; UI state and export orchestration live in `App.tsx` and settings in `SettingsPanel.tsx`. Retain engine/media/export APIs. Intro styling is in `components/hero.css`. Do not describe the character reveal on a photo as actual physical motion (e.g., a flower opening).

## Tests

Unit tests require Node 22.13+ and no external npm packages:

```sh
npm test
npx tsc -p tsconfig.core.json
```

Browser tests use Python Playwright, Pillow, Chromium, FFmpeg and FFprobe on PATH. Fixtures are original generated geometry/test patterns, including three-color videos with known content per second.

```sh
python -m pip install playwright Pillow
python -m playwright install chromium
npm run dev
```

In another terminal:

```sh
python tests/browser_smoke.py
python tests/v11_browser.py
python tests/ui_smoke.py
python tests/hero_smoke.py
```

`ASCII_TEST_URL` overrides the default dev URL; `CHROMIUM_PATH` selects a system Chromium. The first two scripts exercise the engine via `/tests/browser.html` on Vite dev, not the React UI. The UI smoke requires the actual Vite app (dev or preview). `v11_browser.py` verifies selected timestamps against known source colors, stale seek cancellation, final GIF frame, background keys, resolution, real H.264/MP4 and GIF output, GIF cancellation and original demo exports. `ui_smoke.py` and `hero_smoke.py` have passed in v1.3.1 using the test-only local React 18.2.0 runtime; the default Vite mode has not run. `hero_smoke.py` checks CTA, real looping media, simulated visibility, fallback states, editor round-trip state and mobile widths. The editor smoke checks unsupported, oversized and corrupt uploads at desktop and 390/320 px, verifies a single visible alert near Upload, preserves the previous GIF frame/time/settings and checks a successful replacement. It additionally checks four distinct ramp outputs at pixel level, adjusted style indicator, collapsed advanced settings, unified downloads, cancellation, mobile order and simulated native recorder unavailability. Native formats are tested only when supported; a skipped MP4 is not a pass.

Independent engine-only path (no Vite or npm packages required if global TypeScript exists):

```sh
TYPESCRIPT_PATH=$(npm root -g)/typescript node scripts/offline-browser-bundle.cjs /tmp/ascii-browser-bundle.js
ASCII_OFFLINE_BUNDLE=/tmp/ascii-browser-bundle.js CHROMIUM_PATH=/usr/bin/chromium python tests/browser_smoke.py
ASCII_OFFLINE_BUNDLE=/tmp/ascii-browser-bundle.js CHROMIUM_PATH=/usr/bin/chromium python tests/v11_browser.py
```

Set `ASCII_SAMPLE_DIR` to save actual generated demo/verification outputs. The offline bundle is test-only, never the application. On Windows use equivalent environment variable syntax. Refer to `VERIFICATION.md` for actual execution outcomes and remaining acceptance tasks.

### Rendering quality (stage 1)
Detail ranges from 2–32 reference pixels. The preview shows the actual grid and when a cell budget limits it. Auto uses up to 24,000 cells while playing and 240,000 paused; Fast uses 24,000 and High uses up to 90,000 playing / 240,000 paused. PNG is independently rendered from the current source at up to 3840 pixels on the long side, never above source resolution. The grid is based on a 960-pixel reference, so larger PNGs sharpen glyphs rather than implying extra source detail. Animation export uses up to 60,000 cells, WebM/MP4 retain 960px maximum, GIF 480px. High density may still be slower on mobile; use Auto or Fast. Video recording is real time.

### Creative Styles (stage 2)
18 selectable looks, with real thumbnails generated locally by the same Canvas renderer from the original procedural bouquet. The four original presets remain unchanged. The extended library includes ten mark modes: text, variable-size dots, pixel tiles, ordered dither, Unicode Braille density, local-gradient contours, stipple, LED dots, hatch and drifting particles. Braille maps sampled cell brightness to eight-dot coverage (not eight independently sampled subpixels). Contours use neighboring sampled luminance, not vector tracing. Geometric styles hide the character ramp because they do not use text; other appearance and motion controls remain available. All modes use the same renderer for preview and PNG/GIF/WebM/MP4. Effects stacking and custom palettes are planned separately. No new dependencies or third-party artwork.

### Effects & Colors (stage 3)
Choose original color, white, amber, paper, four duotones or a custom shadow/highlight gradient. Choosing a palette disables the old green monochrome override; selecting a style restores that style's own palette and effect defaults. Palette mapping uses luminance, so saturation changes original colors only. Six independently adjustable, combinable Canvas passes: distortion, RGB channel split, glow, deterministic grain, CRT scanlines, and vignette (fixed processing order). Effects are static to avoid flashing and are baked into the same shared renderer for preview, PNG, GIF, MP4 and WebM. The glow uses a lightweight downsampled halo, not CSS filters. High effects/density can be slower on mobile and high-resolution PNGs; no guaranteed frame rate. Reset effects clears the effect stack. No external assets, uploads or new dependencies.

### Motion Studio (stage 4)
Ten new deterministic creative motions complement the original reveal, wave and glimmer: Assemble, Disintegrate, Breathing, Digital rain (directional waves of marks), Scan reveal, Spiral reveal, Flow, Glitch loop (smooth band displacement), Dissolve and Shimmer. Intensity and speed are adjustable; creative modes also support base duration (1–5 seconds), seamless periodic cycle or play once, and direction for directional motions. The effective period is base duration divided by speed, rounded to 0.1 seconds and bounded to 1–5 seconds. Still images have a separate scrub control, and once stops playback at the end; animated source media retain their own time and duration. Still-image GIF and video export use one selected creative cycle; actual video capture is real-time and source GIF/video seams and encoder timing are not guaranteed seamless. Reduced motion suppresses generated motion in all formats. The new motions use smooth envelopes, not rapid whole-frame flashes; no new dependencies, external assets or uploads.

### Studio Experience (stage 5)
The appearance panel is divided into five keyboard-navigable tabs: Style, Adjust, Color, Motion and Effects. The main preview and export controls stay in place. Undo/Redo keep up to 60 look changes (settings + selected style); a pointer slider gesture is grouped. Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z work outside text editing. History covers appearance only, not files, playback, export format or the comparison slider.
Compare shows a synchronized original source frame over the processed canvas using a movable split; it is preview-only and never changes exports. Custom character ramps accept 1–64 printable Unicode code points ordered sparse to dense; unsupported fonts may display replacement glyphs. Surprise me chooses a curated style/palette/effects combination while preserving the current background mask. My looks stores up to 30 named settings-only recipes in browser localStorage; they survive reload on that origin, are not uploaded, and may disappear if browser storage is cleared. Duplicate names are not silently overwritten. No new dependencies or changes to the intro, decoder, or encoding algorithms.

### Advanced Export (stage 6)
PNG and still HTML can be rendered up to 3840px on the long edge, bounded by the source. Native WebM/MP4 offer up to 1920px long edge (MP4 dimensions rounded down to even numbers), 12/24/30 target FPS and balanced/high target bitrate. Preview remains capped at 960px. Video is recorded in real time, so frame rate, actual bitrate and codec availability depend on the browser and device. If a large export fails, choose a smaller size or another format. 4K video is not promised; GIF remains 480px / 10 FPS / 5 seconds maximum.
Choose HTML · still or HTML · animated to download a standalone responsive page with embedded processed PNG or GIF, not original source media. Animated HTML has a PNG fallback for prefers-reduced-motion and requires no script, network connection, or installed library. Open the file directly or upload it to your own static site and embed it with an iframe. The HTML contains raster artwork rather than an editable character-by-character runtime. The animated version follows GIF limits; it is not a real-time renderer.

### Product polish
The export resolution is now resolved from the actual format-specific list and used consistently in the preview, metadata and encoder, including after replacing a source. MP4 availability checks all usable resolutions for the current aspect ratio. Static still images stop scheduling animation frames; the preview reuses its renderer and uses elapsed time rather than slowing the clock when drawing is expensive. Source video/GIF remains playable with reduced generated motion. On roomy desktops the preview stays in view while browsing the settings; Go to export moves focus to the existing export section. No new dependencies.

### Compositing controls (Rendering Engine Upgrade stage 2)
Color → Layers & backdrop separates the mark layer from black, solid, original-frame, blurred-frame or transparent backdrops. Hybrid look combines a low-opacity blurred original with screen-blended marks. Mark opacity applies to the whole mark layer. Original and blurred backdrops include the unmasked source; source masking affects marks only. Blur is a bounded downsample/resample approximation. PNG and still HTML preserve true alpha; GIF, MP4, WebM and animated HTML flatten transparency to black. The existing opaque post effects and blend modes are bypassed on transparent artwork until alpha-aware effects are implemented. Default black + normal + 100% marks preserves pure ASCII behavior.

### Glyph intelligence (Rendering Engine Upgrade stage 3)
Measured glyph mapping (default) uses actual Canvas glyph alpha coverage at a supersampled reference size to build a monotonic 256-entry tone-to-character lookup; Original ramp order preserves the supplied sequence. Ink compensation shares the measurement cache. Density (50–160%) remaps midtones without changing the grid. Mark size (50–130%) changes geometry independently, and edge emphasis (0–100%) increases density near sampled luminance boundaries without reviving masked cells. Controls are contextual; density/edge emphasis are hidden for Pixel, LED and Contours, where these do not affect the current geometry. Mark size may overlap cells at large values. All settings work in the common renderer, saved looks and history. Measured coverage is a reference approximation and depends on the available font; it does not guarantee exact perceptual luminance or semantic edge detection.

### Advanced dithering (Rendering Engine Upgrade stage 4)
Dither now supports Bayer 4×4, Bayer 8×8, Floyd–Steinberg, Atkinson, deterministic seeded noise and hard threshold. Error diffusion runs in row-major order, skips masked cells and never writes error into them. The threshold adjusts occupancy; palette settings still control mark colors. Seeded noise is not blue noise. Braille defaults to spatial sampling: a 2×4 source sample per glyph, independent source masking and tone threshold per dot, and Unicode dot positions 1–8. Mark color averages the enabled subcells; individual dots share the glyph color. Legacy density ramp remains selectable. Spatial Braille uses eight times the sample count of the same cell grid, bounded by the existing grid budget; it may be slower on dense animated previews. Tests compare algorithm patterns, verify each Unicode dot position, check masks and verify PNG parity.

### Geometric rendering (Rendering Engine Upgrade stage 5)
Seven new presets: Cross, Diamond, Lines, Diagonal, Stud mosaic, Voxel and Disco. Six independent geometric mark modes bring the totals to 25 presets and 16 mark modes. Shapes are Canvas paths, not text or CSS. Line angle controls orientation; surface relief controls simulated shading on stud, voxel and reflective tiles. These are 2D geometric approximations, not physical 3D meshes. All use the same source masking, tone, density, mark-size, motion and export pipeline. Existing Mosaic is unchanged. The Bayer regression now compares a gradient, not only a 50% flat field; both matrices correctly share the 50% checkerboard. The browser test targets the unique source-mask panel instead of matching both advanced sections.

### Lighting & post-processing (Rendering Engine Upgrade stage 6)
Effects → Lighting & finish adds independent glow radius and threshold, RGB split angle, scanline spacing, vignette radius, positional spotlight (amount, X/Y, radius), four-neighbor sharpening and output levels (black point, white point, gamma). The original six effects and their neutral defaults remain compatible. Spotlight is a radial gain on existing composite pixels, not physical lighting; bloom uses a downsampled halo and threshold approximation. Output levels and sharpening run on the full composite, including the backdrop, and use a full-frame pixel read when enabled. High-resolution animation with these passes may be slower; transparent backdrop still bypasses opaque post effects. No new dependencies. Reset finish resets the extended controls; Reset effects resets the full stack.

### Creative workspace (Rendering Engine Upgrade stage 7)
Preview zoom Fit/150/200/300/400% enlarges the preview only, with scrollable overflow. Crop & rotate trims up to 90% per axis before quarter-turn rotation and optional horizontal flip. Framing is non-destructive, source-specific and separate from saved style recipes/history; reset framing restores the full original, successful source replacement resets framing and zoom, and switching styles leaves them intact. The same transformed source is used for sampling, comparison, PNG/HTML, GIF and video exports, with dimensions recalculated from the crop. Transformed frames are bounded to a 3840-pixel long edge for raster memory. Mask feather fades mark opacity near the dark/color threshold; fully excluded pixels stay hidden. Image backdrops remain unmasked, and spatial Braille uses average enabled-dot mask opacity per glyph. No AI segmentation or arbitrary-angle crop. 

### Final quality audit (stage 8)
Run `python tests/quality_audit.py` against Vite with Playwright Chromium. Six fixed scenes (the procedural bouquet and five synthetic fixtures) generate 30 real artwork variants, a comparison sheet, individual PNGs and timing/pixel statistics in the CI artifact `ascii-visual-browser-screenshots/quality`. Ordered-no-comp disables ink compensation and measured mapping on the **current** engine; it is not a v1 screenshot. Tests check nonempty distinct frames, reproducibility, fresh-render parity, dimensions and masked borders. Timing includes PNG encoding and is descriptive, not a device FPS guarantee. Static-source edge/dither analysis is reused across animated mark frames. Browser smoke now selects Style explicitly before starting motion tests and checks native video crop dimensions when codecs are available. Final subjective review, physical mobile testing and direct comparison against ASCII Magic remain outside the automated guarantee.

### Preset-first editor
The editor opens with nine featured looks: Noir, Fine, Hybrid, Bloom, Terminal, Halftone, Pixel, Dither and Braille. This curated selection covers recognizable ASCII, hybrid color, animation, retro terminal, print and raster aesthetics; it is not based on measured user popularity. Hybrid is a new complete preset using the existing blurred backdrop, screen blending and ink compensation. Advanced editor opens the full five-tab studio, all 27 styles through Browse all, history and My looks. Back to presets keeps the selected look, edits, source and framing; a non-featured selected look remains visible. The thumbnail artwork is generated from the local demo, not the user's upload. Preview and export remain accessible in both modes.

### Cat GIF demo
The editor starts with the supplied local `src/assets/demo-cat.gif` (360 × 360, 56 frames, 2.24 seconds), rendered in the new Noir preset: white glyphs on black, no green monochrome or generated motion. The source animation remains editable, with playback/scrub, original comparison and export. Use demo restores the GIF and Noir. Reduced-motion preference pauses playback. Thumbnail previews use the GIF's first frame. The former procedural bouquet is retained only as a static regression fixture. The verification workflow checks the exact uploaded GIF SHA-256 before running tests. The asset must be present before merging.

### Brighter preset collection
The demo now opens in Bright Mono, with a larger glyph grid, bold white characters, lifted shadows, softer contrast and mild output gamma. Clean ASCII is a more restrained classic treatment; Soft Mono uses lifted grayscale colors and ink compensation; Hybrid uses a stronger, less blurred source layer. Eight featured presets prioritize straightforward visual treatments: Bright Mono, Clean ASCII, Soft Mono, Hybrid, Terminal, Halftone, Mosaic, Pixel. All 30 looks remain available in Advanced editor; Noir, Dither, Braille and other experimental treatments are no longer featured. Fine and Bloom remain available in advanced essentials. Thumbnails now render the actual preset settings at native demo resolution, rather than artificially shrinking cell size. The original GIF and hero remain unchanged. Cat quality verification generates three source/old/new comparisons, fixed-patch mean RGB measurements and real PNG artifacts. This is a readability regression check, not an aesthetic guarantee.

### Editorial recipes and optimized Shrek demo
Eight featured looks now combine actual texture, color and finishing: Noir Film (default), Matrix Glow, Vapor Drift, Warm Print, RGB Screen, Soft Hybrid, Bright Mono and Amber Signal. Seven are new, for 37 total styles and 18 render modes. RGB Screen draws three independent color emitters per cell; Warm Print renders variable horizontal ink strokes on cream and retains black at zero threshold. These are original recipes inspired by visual references, not exact copies of proprietary shaders. Independent backdrop saturation supports a genuinely grayscale image layer in Noir Film. The new 384×304 GIF preserves 35 frames and the 2.34-second cycle with a reduced palette, 1,005,343 bytes. It must be added as src/assets/demo-shrek.gif before merging; workflows verify its SHA-256. The previous cat remains a separate regression fixture. The new comparison sheet is generated on three real GIF frames. Visual approval on actual devices remains separate from CI.

### Editorial clarity retune
All eight featured recipes use 4–5px cells (123–154 columns for the 384px Shrek GIF under the existing Auto budget). Adaptive source levels use 2nd/98th percentile statistics and bounded expansion; flat or tiny samples bypass normalization. Source clarity is a restrained local luminance pass, available in Adjust and saved looks; original masking and Before/After source remain unchanged. The source layer now keeps its native texture instead of a heavily blurred backdrop; glow, grain, RGB splitting and scanlines are reduced. Bright Mono has a longer density ramp, Matrix Glow has multiple density steps, RGB subpixels are taller, and Warm Print remains cream paper. The default remains grayscale Noir Film. No change to original GIF, resolution limits, other presets or hero. CI compares each new recipe against its frozen PR #24 version on the same three frames and records low-pass luma correlation and tonal span as diagnostic metrics, not subjective ratings. Per-frame auto levels can vary on rapidly changing scenes; no temporal exposure stabilization is claimed.

### Background cleanup / subject focus
The main Presets workspace includes Original background (default), Dim background, Remove simple background and Subject only. Simple removal samples the dominant corner color and floods matching border-connected regions; it is not semantic segmentation. Dim and Subject only use an adjustable soft oval (X/Y, width/height) fixed across the animation. Strength shortcuts and a slider control opacity, with edge color tolerance for simple removal. The cleaned source is shared by mark sampling and image backdrops in preview, PNG, GIF, video and HTML; Before/After retains the original. Choose black, soft dark, transparent or a blurred subject backdrop, or re-select the preset for its usual backdrop. Cleanup settings survive preset selection, are undoable and can be saved in looks. Reset cleanup restores original source pixels; it does not reset separate backdrop settings. The 320px analysis mask is resampled onto a source-bounded raster (up to 3840px); no external model, uploads or binary assets are required. Border removal can affect a subject touching the border; the oval is manual and does not track moving subjects. Original remains opt-in neutral, not an automatic mask on every upload.

### Automatic cleanup on every interactive preset
The demo and every interactive preset now start with Auto cleanup, including all 37 demo thumbnail renders. The user's selected cleanup mode and focus settings persist when switching presets, including an explicit Original background override. Auto preserves already-transparent inputs, removes plain border-connected backgrounds only with corner consensus and a conservative central/area guard, and otherwise dims the outer region rather than cutting off a subject. Original remains available, and Reset cleanup restores Original. Raw engine recipes used by prior regression tests remain neutral, and previously saved looks keep their stored settings. No semantic segmentation; automatic decisions may vary between animated frames. Tests exercise every recipe's real renderer with a synthetic foreground and compare the auto and original output.

### Subject-preserving cleanup guard
Both Auto and Remove simple background now require strict border-color consensus plus a bounded removal mask with a protected central region. Uncertain color masks are rejected at every strength, including 100%. Manual simple removal then preserves the original; Auto only applies shallow outer dimming (at most 20% alpha reduction), not a hard cut. This directly addresses the Shrek GIF regression where similar brown shadows were classified as background. The Black and Soft dark matte controls preserve the source layer of hybrid recipes. Tests cover ambiguous matching colors and the exact 35-frame demo at tolerance 16%, strength 100%. No AI segmentation is claimed, and manual oval modes still deliberately mask outside their selected region.

### Classic ASCII — manual-first workspace
The editor now opens in a neutral pure-text workspace: 100 columns, aspect-based row density (0.46 ratio, 46 rows on a square image), ordered 10-level ramp, contrast 100%, brightness 0, transparent canvas, automatic white ink, no automatic source cleanup or image overlay. Controls include 20–300 columns, automatic or manual rows, ramp presets/custom ramp, contrast/brightness, black/white/none backgrounds (white reverses polarity), fixed/custom/source ink, inversion and reset. Text copy/download uses exactly the glyph grid of the current preview; PNG, GIF and video use the same classic renderer (animated transparency flattened). Save settings JSON exports the full settings for future recipes. Existing presets and advanced editor remain accessible via Presets & creative tools; advanced Adjust now selects any render mode directly. Switching workspace initializes its baseline; Undo or saved looks restore earlier settings. Reference settings are independently implemented from user screenshots; no claim of matching proprietary sampling or font rendering pixel-for-pixel. Existing 37 creative recipes are unchanged.

Advanced Adjust also has a Start from neutral button for creative experiments without any preset processing. Classic source cleanup does not change the separate canvas background selection.

### Quality reset: Render Lab
Render Lab captures one locally loaded source frame (including a paused GIF/video and crop) and renders 12 experimental candidates with the shared Renderer. ASCII, Pixel and Crystal filters, favorite selection, individual PNG download, selected-settings JSON and Apply support visual review before creating any approved public preset. Crystal candidates reuse existing mark modes; this is not a dedicated gem renderer. Square-cell candidates have direct column control in Advanced Adjust. Classic and square-cell preview rerasterize at 960px long edge independently of source size/export size, with a larger viewport, while the previous creative render paths and export limits remain unchanged. The 37 existing presets remain available; no approval or ranking is asserted. User-provided reference photos and video are not included in the public repository. All media stay local. Existing Shrek GIF is retained for regression and current demo until a public static default is chosen.

Classic studies include an expanded dense-mark ramp and a stronger-channel color study. Classic controls now expose tone sampling (luma or maximum RGB channel), character weight and character size. These are experimental settings, not claimed universal improvements. Snapshot captures at source resolution up to 3840 pixels long edge; animated Apply seeks back to the captured source time.

### Render Lab series 2 — compact recipe controls
Series 1 is unchanged, including the six shortlisted IDs A02, A04, P02, P03, P04 and C04 from the two user selections. Series 2 adds A05–A08, P05–P08 and C05–C08. New pearl/faceted/gloss shading is opt-in for dots; existing flat marks and 37 public recipes remain unchanged. Each study has a compact Adjust panel inspired by the reference tool's visible controls, with output width, contrast, brightness, background, color, mark size and only relevant ramp/inversion or color intensity/bead finish. Update preview commits the draft to the real shared renderer; selection JSON and Apply use exactly those rendered settings. Square-cell studies also expose quick controls in the main editor. Series and shortlist filters keep the grid manageable; sticky preview is disabled while the lab is open to avoid intercepting clicks. No new assets, no claim of pixel-identical reference rendering or approved aesthetic quality.

### Curated collection — release preparation
The default workspace now presents ASCII, Pixelizer and Bedazzle, with four selected recipes in each. Frozen settings are taken from the user's exported selection files, with no automatic exposure or cleanup added. Fine ASCII uses the manually adjusted A02 (201 columns, contrast 125%), Vivid Mosaic the adjusted P03 (100 columns, brightness 170), Diamond the adjusted C02 (99 columns, brightness 140), Pink Blocks the custom recipe (175 columns, 148 manual rows, #fa63cb, transparent). The remaining eight are the exact A05, A07, P05, P06, P08, C05, C06 and C08 selections. The tuned P02 is retained under Manual & experimental tools. Recipe selection resets to its frozen settings; Undo preserves the previous look. Quick controls, optional cleanup, text/JSON exports and saved looks remain available. Full settings opens the current settings in the previous manual or advanced editor. The 37 legacy recipes and 24 lab candidates are unchanged, and accessible through experimental tools and Render Lab. No new media published; the hero and Shrek demo are unchanged for this PR. Preview grid caps can reduce requested density during playback; actual grid is shown. This is release preparation, not a claim of cross-device visual acceptance or popularity. Final thumbnail/demo/mobile UX and release audit remain separate steps.

### Final UX: Pink Lilies demo
The public demo and all preset previews now use an original 1200 × 1200 botanical still life drawn in the browser. Two pink lilies on a near-black background, with petal gradients and leaf detail; no external assets, image model or uploaded reference photos. The former GIF remains in the repository only as a historical animation test fixture and is no longer imported by production code. Production build checks reject shipped Shrek-named assets. Curated thumbnails are generated using the shared renderer and the exact frozen recipes, cached for the session. The mobile editor adds Choose a look, View artwork and Export navigation with larger touch targets. Existing upload, motion support, export formats, hero and recipes remain unchanged. Browser screenshots cover three families and 320/390px widths; visual review on physical iPhone remains outstanding.

### Release candidate acceptance
The production-bundle release audit (not just Vite development modules) checks all 12 curated recipes with identical 960px preview/PNG dimensions, PNG uniqueness and nonempty output, transparent Pink Blocks alpha, the exact text grid for four ASCII recipes, embedded still HTML and moving GIFs in all three families, and no external requests or browser errors during the tested workflow. It saves actual PNGs, GIFs, a comparison sheet, and JSON metrics in CI's screenshot artifact. Existing tests retain MP4/WebM capability checks, upload/crop/reduced-motion/export cancellation, legacy regression fixtures and responsive screenshots. Release acceptance also requires a manual real-device Safari/iPhone pass and visual approval of the new default illustration; automated checks do not establish aesthetic quality. No settings or media are altered by this audit.

### Approved botanical demo asset
The public default source is now the original AI-generated two-pink-lily image approved by the project owner, optimized from 1254 × 1254 to 1200 × 1200 WebP (96,032 bytes), at `src/assets/demo-lilies.webp`. The same bundled source feeds every curated and legacy thumbnail. No procedural illustration, third-party photo or remote image service is used. The verification and deployment workflows check the exact SHA-256 before building; the asset must be present on the PR branch before merging. The 12 recipes and resolution limits are unchanged. The image was generated with a reference for subject and style rather than copied; this is not a legal guarantee of exclusive rights.

### Public editor cleanup
Production builds expose only the three curated categories and twelve approved looks, compact controls, optional source cleanup, history, curated saved looks, media tools and artwork exports. Render Lab, experimental/manual editor entry points, tuned studies and settings JSON export remain available on the local Vite development server only, for future research and existing browser regression tests. Production uses Vite's compile-time DEV flag, not a URL switch. Legacy saved looks are filtered from the public list without deleting stored records; they remain available during local development. The former experiment heading and technical planning labels are removed from the public interface. The production release test now asserts that internal controls are absent and verifies mobile layout; all existing export checks remain. No preset settings, demo asset or hero changes.
