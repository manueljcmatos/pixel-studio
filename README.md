```
    ____  _          _______ __            ___
   / __ \(_)  _____ / / ___// /___  ______/ (_)___
  / /_/ / / |/_/ _ \/ /\__ \/ __/ / / / __  / / __ \
 / ____/ />  </  __/ /___/ / /_/ /_/ / /_/ / / /_/ /
/_/   /_/_/|_|\___/_//____/\__/\__,_/\__,_/_/\____/
```

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/Canvas-API-orange?style=for-the-badge" alt="Canvas API">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="MIT License">
  <img src="https://img.shields.io/badge/Dependencies-Zero-blue?style=for-the-badge" alt="Zero Dependencies">
</p>

<p align="center">
  <strong>A powerful, zero-dependency pixel art editor that runs entirely in your browser. Create stunning pixel art with layers, animations, custom palettes, and export to PNG/GIF.</strong>
</p>

---

## Features

- **Drawing Tools** - Pencil, Eraser, Fill Bucket, Line, Rectangle, Circle, Eyedropper
- **Layer System** - Multiple layers with visibility toggles, opacity control, and merge down
- **Mirror Drawing** - Symmetrical drawing mode for creating balanced pixel art
- **Custom Color Palettes** - Multiple built-in palettes (Default, Pico-8, Gameboy, Grayscale) with click-to-select
- **Undo / Redo** - Full history stack with up to 50 steps
- **Export PNG** - Export your artwork as a clean PNG file
- **Grid Toggle** - Pixel grid overlay for precision work
- **Zoom Control** - Adjustable zoom from 1x to 20x
- **Live Preview** - Real-time 64x64 preview of your artwork
- **Keyboard Shortcuts** - Full keyboard shortcut support for fast workflows
- **Configurable Canvas** - Canvas sizes from 8x8 up to 128x128
- **Brush Sizes** - Adjustable brush size from 1 to 5 pixels
- **Dark Theme** - Professional dark interface designed for extended creative sessions

## Live Demo

> **[Launch PixelStudio](#)** *(deploy to GitHub Pages to activate)*

## Screenshots

| Editor View | Layer System | Color Palettes |
|:-----------:|:------------:|:--------------:|
| *screenshot* | *screenshot* | *screenshot* |

## Getting Started

No build tools, no dependencies, no setup required. Just open the file in your browser.

```bash
# Clone the repository
git clone https://github.com/yourusername/pixel-studio.git

# Open in your browser
cd pixel-studio
open index.html
# or on Windows:
start index.html
# or on Linux:
xdg-open index.html
```

Or simply deploy to **GitHub Pages** for instant web hosting.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `P` | Pencil tool |
| `E` | Eraser tool |
| `F` | Fill bucket tool |
| `I` | Eyedropper / Color picker |
| `L` | Line tool |
| `R` | Rectangle tool |
| `C` | Circle tool |
| `M` | Mirror drawing mode |
| `G` | Toggle grid |
| `Ctrl + Z` | Undo |
| `Ctrl + Y` | Redo |
| `Ctrl + S` | Save as PNG |
| `Ctrl + N` | New canvas |

## Project Structure

```
pixel-studio/
  index.html          Main HTML entry point
  css/
    style.css          Complete dark theme styling
  js/
    app.js             Main application module & initialization
    canvas.js          Canvas rendering & coordinate management
    tools.js           All drawing tool implementations
    layers.js          Layer management system
    history.js         Undo/Redo history stack
    palette.js         Color palette manager
  LICENSE              MIT License
  .gitignore           Git ignore rules
```

## Architecture

PixelStudio is built with a clean modular architecture using ES6 modules:

- **PixelStudio** (app.js) - Central application controller that coordinates all subsystems
- **Canvas** (canvas.js) - Manages the HTML5 Canvas element, zoom, grid rendering, and coordinate translation
- **ToolManager** (tools.js) - Handles mouse events and dispatches to the active drawing tool with implementations for pencil, eraser, flood fill, line, rectangle, circle, eyedropper, and mirror drawing
- **LayerManager** (layers.js) - Manages an ordered stack of offscreen canvases acting as layers, with visibility, opacity, add/delete/merge operations
- **HistoryManager** (history.js) - Captures full layer state snapshots for undo/redo with a configurable max depth
- **PaletteManager** (palette.js) - Provides built-in color palettes and renders the palette UI

## Contributing

Contributions are welcome! Here is how you can help:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please make sure your code follows the existing style and that all drawing tools remain functional after your changes.

### Ideas for Contributions

- Animation timeline with onion skinning
- GIF export support
- Sprite sheet export
- Selection tool (move, copy, paste)
- Custom palette creation and saving
- Touch / stylus support for tablets
- Tiling preview mode

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Made with pixels and passion.
</p>
