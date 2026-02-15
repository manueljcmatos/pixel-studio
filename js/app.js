/**
 * PixelStudio - Main Application Module
 * A professional browser-based pixel art editor.
 * Coordinates all subsystems: Canvas, Layers, Tools, History, Palette.
 */

import { Canvas } from './canvas.js';
import { ToolManager } from './tools.js';
import { LayerManager } from './layers.js';
import { HistoryManager } from './history.js';
import { PaletteManager } from './palette.js';

class PixelStudio {
    constructor() {
        this.size = 32;
        this.zoom = 10;
        this.showGrid = true;
        this.currentColor = '#000000';

        // Initialize subsystems
        this.canvas = new Canvas('canvas', this.size, this.zoom);
        this.layers = new LayerManager(this.size, this);
        this.history = new HistoryManager(this);
        this.tools = new ToolManager(this);
        this.palette = new PaletteManager(this);

        // Wire up UI controls
        this.setupUI();
        this.setupKeyboard();

        // Initial state
        this.canvas.setGrid(this.showGrid);
        this.layers.addLayer('Background');
        this.render();

        console.log('PixelStudio initialized successfully.');
    }

    /**
     * Binds toolbar UI controls to their respective actions.
     */
    setupUI() {
        document.getElementById('btn-new').addEventListener('click', () => this.newCanvas());
        document.getElementById('btn-save').addEventListener('click', () => this.savePNG());
        document.getElementById('btn-undo').addEventListener('click', () => this.history.undo());
        document.getElementById('btn-redo').addEventListener('click', () => this.history.redo());
        document.getElementById('btn-grid').addEventListener('click', () => this.toggleGrid());

        document.getElementById('color-picker').addEventListener('input', (e) => {
            this.currentColor = e.target.value;
        });

        document.getElementById('canvas-size').addEventListener('change', (e) => {
            const newSize = parseInt(e.target.value, 10);
            if (!isNaN(newSize)) {
                this.resize(newSize);
            }
        });

        document.getElementById('zoom').addEventListener('input', (e) => {
            this.zoom = parseInt(e.target.value, 10);
            this.canvas.setZoom(this.zoom);
            this.render();
        });

        document.getElementById('brush-size').addEventListener('input', (e) => {
            this.tools.brushSize = parseInt(e.target.value, 10);
        });
    }

    /**
     * Binds keyboard shortcuts for tools and actions.
     */
    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            // Ignore shortcuts when typing in input fields
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;

            if (e.ctrlKey || e.metaKey) {
                switch (e.key.toLowerCase()) {
                    case 'z':
                        e.preventDefault();
                        this.history.undo();
                        return;
                    case 'y':
                        e.preventDefault();
                        this.history.redo();
                        return;
                    case 's':
                        e.preventDefault();
                        this.savePNG();
                        return;
                    case 'n':
                        e.preventDefault();
                        this.newCanvas();
                        return;
                }
            }

            switch (e.key.toLowerCase()) {
                case 'g': this.toggleGrid(); break;
                case 'p': this.tools.setTool('pencil'); break;
                case 'e': this.tools.setTool('eraser'); break;
                case 'f': this.tools.setTool('fill'); break;
                case 'i': this.tools.setTool('eyedropper'); break;
                case 'l': this.tools.setTool('line'); break;
                case 'r': this.tools.setTool('rect'); break;
                case 'c': this.tools.setTool('circle'); break;
                case 'm': this.tools.setTool('mirror'); break;
            }
        });
    }

    /**
     * Creates a new blank canvas after confirming with the user.
     */
    newCanvas() {
        if (confirm('Create a new canvas? Unsaved changes will be lost.')) {
            this.layers.clear();
            this.layers.addLayer('Background');
            this.history.clear();
            this.render();
        }
    }

    /**
     * Resizes the canvas and all layers to a new size.
     * @param {number} newSize - The new canvas dimension (square)
     */
    resize(newSize) {
        this.size = Math.max(8, Math.min(128, newSize));
        document.getElementById('canvas-size').value = this.size;
        this.canvas.resize(this.size);
        this.layers.resize(this.size);
        this.history.clear();
        this.render();
    }

    /**
     * Toggles the pixel grid overlay on/off.
     */
    toggleGrid() {
        this.showGrid = !this.showGrid;
        this.canvas.setGrid(this.showGrid);
        this.render();
    }

    /**
     * Exports the current artwork as a PNG file download.
     */
    savePNG() {
        const exportCanvas = document.createElement('canvas');
        exportCanvas.width = this.size;
        exportCanvas.height = this.size;
        const ctx = exportCanvas.getContext('2d');
        this.layers.drawAllRaw(ctx);

        const link = document.createElement('a');
        link.download = `pixelstudio-${this.size}x${this.size}-${Date.now()}.png`;
        link.href = exportCanvas.toDataURL('image/png');
        link.click();
    }

    /**
     * Re-renders the full canvas: clears, composites layers, draws grid, updates preview.
     */
    render() {
        this.canvas.clear();
        const ctx = this.canvas.getContext();
        this.layers.drawAll(ctx);
        this.canvas.drawGrid();
        this.updatePreview();
    }

    /**
     * Updates the small preview canvas in the bottom-right corner.
     */
    updatePreview() {
        const preview = document.getElementById('preview-canvas');
        const pCtx = preview.getContext('2d');
        pCtx.clearRect(0, 0, 64, 64);
        pCtx.imageSmoothingEnabled = false;

        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = this.size;
        tmpCanvas.height = this.size;
        const tmpCtx = tmpCanvas.getContext('2d');
        this.layers.drawAllRaw(tmpCtx);
        pCtx.drawImage(tmpCanvas, 0, 0, 64, 64);
    }
}

// Bootstrap the application when the DOM is ready
window.addEventListener('DOMContentLoaded', () => {
    window.pixelStudio = new PixelStudio();
});
