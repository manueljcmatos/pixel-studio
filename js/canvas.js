/**
 * Canvas - Manages the main HTML5 Canvas element for PixelStudio.
 * Handles rendering, zoom, grid overlay, and coordinate translation.
 */
export class Canvas {
    constructor(id, size, zoom) {
        this.el = document.getElementById(id);
        this.ctx = this.el.getContext('2d');
        this.size = size;
        this.zoom = zoom;
        this.showGrid = true;
        this.updateSize();
    }

    /**
     * Recalculates the canvas element dimensions based on current size and zoom.
     */
    updateSize() {
        this.el.width = this.size * this.zoom;
        this.el.height = this.size * this.zoom;
        this.ctx.imageSmoothingEnabled = false;
    }

    /**
     * Updates the zoom level and resizes the canvas accordingly.
     * @param {number} zoom - New zoom multiplier
     */
    setZoom(zoom) {
        this.zoom = zoom;
        this.updateSize();
    }

    /**
     * Updates the pixel grid size and resizes the canvas.
     * @param {number} size - New canvas size in pixels
     */
    resize(size) {
        this.size = size;
        this.updateSize();
    }

    /**
     * Toggles grid visibility.
     * @param {boolean} show - Whether to show the grid
     */
    setGrid(show) {
        this.showGrid = show;
    }

    /**
     * Clears the entire canvas.
     */
    clear() {
        this.ctx.clearRect(0, 0, this.el.width, this.el.height);
    }

    /**
     * Returns the canvas 2D rendering context.
     * @returns {CanvasRenderingContext2D}
     */
    getContext() {
        return this.ctx;
    }

    /**
     * Draws the pixel grid overlay on the canvas.
     * Only draws if grid is enabled and zoom is sufficient.
     */
    drawGrid() {
        if (!this.showGrid || this.zoom < 3) return;

        const w = this.size * this.zoom;
        const h = this.size * this.zoom;

        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        this.ctx.lineWidth = 0.5;

        this.ctx.beginPath();
        for (let x = 0; x <= this.size; x++) {
            const px = x * this.zoom;
            this.ctx.moveTo(px, 0);
            this.ctx.lineTo(px, h);
        }
        for (let y = 0; y <= this.size; y++) {
            const py = y * this.zoom;
            this.ctx.moveTo(0, py);
            this.ctx.lineTo(w, py);
        }
        this.ctx.stroke();
        this.ctx.restore();
    }

    /**
     * Converts mouse event coordinates to pixel grid coordinates.
     * @param {MouseEvent} e - The mouse event
     * @returns {{ x: number, y: number }} Pixel coordinates
     */
    getPixelCoords(e) {
        const rect = this.el.getBoundingClientRect();
        return {
            x: Math.floor((e.clientX - rect.left) / this.zoom),
            y: Math.floor((e.clientY - rect.top) / this.zoom)
        };
    }
}
