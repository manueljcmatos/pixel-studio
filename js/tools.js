/**
 * ToolManager - Handles all drawing tools and mouse interaction for PixelStudio.
 * Implements: pencil, eraser, fill, eyedropper, line, rectangle, circle, mirror.
 */
export class ToolManager {
    constructor(app) {
        this.app = app;
        this.currentTool = 'pencil';
        this.brushSize = 1;
        this.isDrawing = false;
        this.startX = 0;
        this.startY = 0;
        this.lastX = -1;
        this.lastY = -1;

        // Snapshot for shape preview (line, rect, circle)
        this.shapeSnapshot = null;

        this.setupToolButtons();
        this.setupMouseEvents();
    }

    /**
     * Binds click events to all tool buttons in the sidebar.
     */
    setupToolButtons() {
        const buttons = document.querySelectorAll('.tool-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setTool(btn.dataset.tool);
            });
        });
    }

    /**
     * Sets the active tool and updates the UI.
     * @param {string} tool - Tool name
     */
    setTool(tool) {
        this.currentTool = tool;
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });
    }

    /**
     * Sets up mouse event listeners on the canvas for drawing interaction.
     */
    setupMouseEvents() {
        const canvasEl = this.app.canvas.el;

        canvasEl.addEventListener('mousedown', (e) => this.onMouseDown(e));
        canvasEl.addEventListener('mousemove', (e) => this.onMouseMove(e));
        canvasEl.addEventListener('mouseup', (e) => this.onMouseUp(e));
        canvasEl.addEventListener('mouseleave', (e) => this.onMouseUp(e));

        // Prevent context menu on right-click
        canvasEl.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    /**
     * Handles mouse down - starts a drawing operation.
     */
    onMouseDown(e) {
        this.isDrawing = true;
        const coords = this.app.canvas.getPixelCoords(e);
        this.startX = coords.x;
        this.startY = coords.y;
        this.lastX = coords.x;
        this.lastY = coords.y;

        const layer = this.app.layers.getActive();
        if (!layer) return;

        // Save state for undo before drawing starts
        this.app.history.saveState();

        switch (this.currentTool) {
            case 'pencil':
                this.drawBrush(coords.x, coords.y, this.app.currentColor);
                break;
            case 'eraser':
                this.erase(coords.x, coords.y);
                break;
            case 'fill':
                this.floodFill(coords.x, coords.y, this.app.currentColor);
                break;
            case 'eyedropper':
                this.pickColor(coords.x, coords.y);
                break;
            case 'line':
            case 'rect':
            case 'circle':
                // Take a snapshot so we can preview the shape while dragging
                this.shapeSnapshot = this.captureLayerSnapshot();
                break;
            case 'mirror':
                this.drawMirror(coords.x, coords.y, this.app.currentColor);
                break;
        }

        this.app.render();
    }

    /**
     * Handles mouse move - continues a drawing operation.
     */
    onMouseMove(e) {
        if (!this.isDrawing) return;
        const coords = this.app.canvas.getPixelCoords(e);

        // Skip if same pixel
        if (coords.x === this.lastX && coords.y === this.lastY) return;

        switch (this.currentTool) {
            case 'pencil':
                this.drawLine(this.lastX, this.lastY, coords.x, coords.y, this.app.currentColor);
                break;
            case 'eraser':
                this.eraseLine(this.lastX, this.lastY, coords.x, coords.y);
                break;
            case 'line':
                this.restoreLayerSnapshot(this.shapeSnapshot);
                this.drawLinePixels(this.startX, this.startY, coords.x, coords.y, this.app.currentColor);
                break;
            case 'rect':
                this.restoreLayerSnapshot(this.shapeSnapshot);
                this.drawRect(this.startX, this.startY, coords.x, coords.y, this.app.currentColor);
                break;
            case 'circle':
                this.restoreLayerSnapshot(this.shapeSnapshot);
                this.drawCircle(this.startX, this.startY, coords.x, coords.y, this.app.currentColor);
                break;
            case 'mirror':
                this.drawMirrorLine(this.lastX, this.lastY, coords.x, coords.y, this.app.currentColor);
                break;
        }

        this.lastX = coords.x;
        this.lastY = coords.y;
        this.app.render();
    }

    /**
     * Handles mouse up - finishes the drawing operation.
     */
    onMouseUp(e) {
        if (!this.isDrawing) return;
        this.isDrawing = false;
        this.shapeSnapshot = null;
        this.app.render();
    }

    // ===================== Drawing Primitives =====================

    /**
     * Draws a single pixel or brush stroke at the given position.
     */
    drawBrush(x, y, color) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        ctx.fillStyle = color;
        const half = Math.floor(this.brushSize / 2);
        for (let dy = -half; dy < this.brushSize - half; dy++) {
            for (let dx = -half; dx < this.brushSize - half; dx++) {
                const px = x + dx;
                const py = y + dy;
                if (px >= 0 && px < this.app.size && py >= 0 && py < this.app.size) {
                    ctx.fillRect(px, py, 1, 1);
                }
            }
        }
    }

    /**
     * Erases pixels at the given position.
     */
    erase(x, y) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        const half = Math.floor(this.brushSize / 2);
        for (let dy = -half; dy < this.brushSize - half; dy++) {
            for (let dx = -half; dx < this.brushSize - half; dx++) {
                const px = x + dx;
                const py = y + dy;
                if (px >= 0 && px < this.app.size && py >= 0 && py < this.app.size) {
                    ctx.clearRect(px, py, 1, 1);
                }
            }
        }
    }

    /**
     * Draws a line between two points using Bresenham's algorithm.
     * Used for continuous pencil strokes.
     */
    drawLine(x0, y0, x1, y1, color) {
        const points = this.bresenham(x0, y0, x1, y1);
        for (const p of points) {
            this.drawBrush(p.x, p.y, color);
        }
    }

    /**
     * Erases along a line between two points.
     */
    eraseLine(x0, y0, x1, y1) {
        const points = this.bresenham(x0, y0, x1, y1);
        for (const p of points) {
            this.erase(p.x, p.y);
        }
    }

    /**
     * Draws a mirror stroke (left-right symmetry) from one point to another.
     */
    drawMirror(x, y, color) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        ctx.fillStyle = color;
        const mirrorX = this.app.size - 1 - x;

        const half = Math.floor(this.brushSize / 2);
        for (let dy = -half; dy < this.brushSize - half; dy++) {
            for (let dx = -half; dx < this.brushSize - half; dx++) {
                const px = x + dx;
                const py = y + dy;
                const mx = mirrorX + dx;
                if (px >= 0 && px < this.app.size && py >= 0 && py < this.app.size) {
                    ctx.fillRect(px, py, 1, 1);
                }
                if (mx >= 0 && mx < this.app.size && py >= 0 && py < this.app.size) {
                    ctx.fillRect(mx, py, 1, 1);
                }
            }
        }
    }

    /**
     * Draws a mirror line stroke between two points.
     */
    drawMirrorLine(x0, y0, x1, y1, color) {
        const points = this.bresenham(x0, y0, x1, y1);
        for (const p of points) {
            this.drawMirror(p.x, p.y, color);
        }
    }

    /**
     * Draws a straight line shape using Bresenham's algorithm (for the line tool).
     */
    drawLinePixels(x0, y0, x1, y1, color) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        ctx.fillStyle = color;
        const points = this.bresenham(x0, y0, x1, y1);
        for (const p of points) {
            if (p.x >= 0 && p.x < this.app.size && p.y >= 0 && p.y < this.app.size) {
                ctx.fillRect(p.x, p.y, 1, 1);
            }
        }
    }

    /**
     * Draws a rectangle outline between two corner points.
     */
    drawRect(x0, y0, x1, y1, color) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        ctx.fillStyle = color;

        const minX = Math.max(0, Math.min(x0, x1));
        const maxX = Math.min(this.app.size - 1, Math.max(x0, x1));
        const minY = Math.max(0, Math.min(y0, y1));
        const maxY = Math.min(this.app.size - 1, Math.max(y0, y1));

        // Top and bottom edges
        for (let x = minX; x <= maxX; x++) {
            ctx.fillRect(x, minY, 1, 1);
            ctx.fillRect(x, maxY, 1, 1);
        }
        // Left and right edges
        for (let y = minY; y <= maxY; y++) {
            ctx.fillRect(minX, y, 1, 1);
            ctx.fillRect(maxX, y, 1, 1);
        }
    }

    /**
     * Draws a circle outline using the midpoint circle algorithm.
     */
    drawCircle(x0, y0, x1, y1, color) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        ctx.fillStyle = color;

        const cx = Math.round((x0 + x1) / 2);
        const cy = Math.round((y0 + y1) / 2);
        const rx = Math.abs(x1 - x0) / 2;
        const ry = Math.abs(y1 - y0) / 2;
        const r = Math.round(Math.max(rx, ry));

        if (r === 0) {
            this.setPixelIfValid(ctx, cx, cy);
            return;
        }

        // Midpoint circle algorithm
        let x = r;
        let y = 0;
        let d = 1 - r;

        while (x >= y) {
            this.setPixelIfValid(ctx, cx + x, cy + y);
            this.setPixelIfValid(ctx, cx - x, cy + y);
            this.setPixelIfValid(ctx, cx + x, cy - y);
            this.setPixelIfValid(ctx, cx - x, cy - y);
            this.setPixelIfValid(ctx, cx + y, cy + x);
            this.setPixelIfValid(ctx, cx - y, cy + x);
            this.setPixelIfValid(ctx, cx + y, cy - x);
            this.setPixelIfValid(ctx, cx - y, cy - x);

            y++;
            if (d < 0) {
                d += 2 * y + 1;
            } else {
                x--;
                d += 2 * (y - x) + 1;
            }
        }
    }

    /**
     * Helper: Sets a pixel only if it falls within the canvas bounds.
     */
    setPixelIfValid(ctx, x, y) {
        if (x >= 0 && x < this.app.size && y >= 0 && y < this.app.size) {
            ctx.fillRect(x, y, 1, 1);
        }
    }

    /**
     * Flood fill (bucket tool) using a stack-based approach.
     */
    floodFill(startX, startY, fillColor) {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        const size = this.app.size;

        if (startX < 0 || startX >= size || startY < 0 || startY >= size) return;

        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;

        // Parse fill color
        const fc = this.hexToRgba(fillColor);

        // Get color at start position
        const startIdx = (startY * size + startX) * 4;
        const sr = data[startIdx];
        const sg = data[startIdx + 1];
        const sb = data[startIdx + 2];
        const sa = data[startIdx + 3];

        // Don't fill if same color
        if (sr === fc.r && sg === fc.g && sb === fc.b && sa === fc.a) return;

        const stack = [[startX, startY]];
        const visited = new Uint8Array(size * size);

        while (stack.length > 0) {
            const [x, y] = stack.pop();
            const idx = y * size + x;

            if (x < 0 || x >= size || y < 0 || y >= size) continue;
            if (visited[idx]) continue;

            const pi = idx * 4;
            if (data[pi] !== sr || data[pi + 1] !== sg || data[pi + 2] !== sb || data[pi + 3] !== sa) continue;

            visited[idx] = 1;
            data[pi] = fc.r;
            data[pi + 1] = fc.g;
            data[pi + 2] = fc.b;
            data[pi + 3] = fc.a;

            stack.push([x + 1, y]);
            stack.push([x - 1, y]);
            stack.push([x, y + 1]);
            stack.push([x, y - 1]);
        }

        ctx.putImageData(imageData, 0, 0);
    }

    /**
     * Picks the color under the cursor and sets it as the current color.
     */
    pickColor(x, y) {
        if (x < 0 || x >= this.app.size || y < 0 || y >= this.app.size) return;

        // Sample from the composite of all visible layers
        const tmpCanvas = document.createElement('canvas');
        tmpCanvas.width = this.app.size;
        tmpCanvas.height = this.app.size;
        const tmpCtx = tmpCanvas.getContext('2d');
        this.app.layers.drawAllRaw(tmpCtx);

        const pixel = tmpCtx.getImageData(x, y, 1, 1).data;
        if (pixel[3] === 0) return; // transparent

        const hex = '#' +
            pixel[0].toString(16).padStart(2, '0') +
            pixel[1].toString(16).padStart(2, '0') +
            pixel[2].toString(16).padStart(2, '0');

        this.app.currentColor = hex;
        document.getElementById('color-picker').value = hex;
    }

    // ===================== Utility Functions =====================

    /**
     * Bresenham's line algorithm - returns an array of {x, y} points.
     */
    bresenham(x0, y0, x1, y1) {
        const points = [];
        let dx = Math.abs(x1 - x0);
        let dy = Math.abs(y1 - y0);
        let sx = x0 < x1 ? 1 : -1;
        let sy = y0 < y1 ? 1 : -1;
        let err = dx - dy;

        while (true) {
            points.push({ x: x0, y: y0 });
            if (x0 === x1 && y0 === y1) break;
            const e2 = 2 * err;
            if (e2 > -dy) {
                err -= dy;
                x0 += sx;
            }
            if (e2 < dx) {
                err += dx;
                y0 += sy;
            }
        }
        return points;
    }

    /**
     * Converts a hex color string to an RGBA object.
     */
    hexToRgba(hex) {
        const bigint = parseInt(hex.slice(1), 16);
        return {
            r: (bigint >> 16) & 255,
            g: (bigint >> 8) & 255,
            b: bigint & 255,
            a: 255
        };
    }

    /**
     * Captures the current active layer pixel data as a snapshot for shape previews.
     */
    captureLayerSnapshot() {
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return null;
        return ctx.getImageData(0, 0, this.app.size, this.app.size);
    }

    /**
     * Restores a layer snapshot (used to clear preview shapes before redrawing).
     */
    restoreLayerSnapshot(snapshot) {
        if (!snapshot) return;
        const ctx = this.app.layers.getActiveContext();
        if (!ctx) return;
        ctx.putImageData(snapshot, 0, 0);
    }
}
