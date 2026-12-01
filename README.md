# ASCII Visual

A browser-based tool for turning photos, GIFs and videos into ASCII art, pixel mosaics and bead illustrations.

[Try ASCII Visual](https://malika606.github.io/ascii-visual/)

Pick a style, adjust it to your liking and download the result. No account needed. Your files stay in your browser.

## Examples

| ASCII | Pixelizer | Bedazzle |
|---|---|---|
| ![Pink Blocks](docs/media/pink-blocks.png) | ![Vivid Mosaic](docs/media/vivid-mosaic.png) | ![Soft Pearls](docs/media/soft-pearls.png) |
| Pink Blocks | Vivid Mosaic | Soft Pearls |

<details>
<summary>Mobile editor</summary>

<img src="docs/media/editor-mobile.png" width="390" alt="ASCII Visual mobile editor, showing the lily demo and Bedazzle styles">

</details>

## Styles

| ASCII | Pixelizer | Bedazzle |
|---|---|---|
| Fine ASCII | Crisp Pixels | Luminous Beads |
| Crisp ASCII | Soft Tiles | Soft Pearls |
| Color ASCII | Vivid Mosaic | Gloss Beads |
| Pink Blocks | Retro Screen | Diamond |

Each style has its own adjustable settings, including density, brightness, contrast and color. You can also crop your image, compare it with the original and save your favorite settings for later.

## Supported formats

| Input | Output |
|---|---|
| PNG, JPG, WebP | PNG, TXT, HTML |
| GIF, MP4, WebM | GIF, MP4, WebM, HTML |

The available output formats depend on the selected style and browser, not just the input format. Text export is available for ASCII styles. Video export depends on browser support.

Files up to 30 MB and videos up to 15 seconds are supported.

## Built with

React, TypeScript, Vite and Canvas 2D.

The rendering engine runs entirely in the browser. There is no backend or external image processing service.

## Run locally

Requires Node.js 22.13 or later.

```bash
git clone https://github.com/malika606/ascii-visual.git
cd ascii-visual
npm ci
npm run dev
```

To check and build the project:

```bash
npm run typecheck
npm test
npm run build
```

See [verification notes](VERIFICATION.md) for test results and browser limitations.

## Feedback

Found a bug or have an idea for a new style? Open an issue in this repository.

Built by [Malika Sirojidinova](https://github.com/malika606).
