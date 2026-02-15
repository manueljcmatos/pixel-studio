/**
 * LayerManager - Manages an ordered stack of offscreen canvases acting as layers.
 * Supports add, delete, merge down, visibility toggle, and rendering.
 */
export class LayerManager {
    constructor(size, app) {
        this.size = size;
        this.app = app;
        this.layers = [];
        this.activeIndex = 0;
        this.container = document.getElementById('layers-list');

        document.getElementById('btn-add-layer').addEventListener('click', () => {
            this.addLayer(`Layer ${this.layers.length + 1}`);
            this.app.render();
        });
        document.getElementById('btn-del-layer').addEventListener('click', () => this.deleteActive());
        document.getElementById('btn-merge-layer').addEventListener('click', () => this.mergeDown());
    }

    /**
     * Creates a new layer with the given name and an offscreen canvas.
     * @param {string} name - Display name for the layer
     */
    addLayer(name) {
        const canvas = document.createElement('canvas');
        canvas.width = this.size;
        canvas.height = this.size;
        this.layers.push({ name, canvas, visible: true, opacity: 1 });
        this.activeIndex = this.layers.length - 1;
        this.updateUI();
    }

    /**
     * Returns the currently active layer object.
     * @returns {{ name: string, canvas: HTMLCanvasElement, visible: boolean, opacity: number } | undefined}
     */
    getActive() {
        return this.layers[this.activeIndex];
    }

    /**
     * Returns the 2D context for the active layer's offscreen canvas.
     * @returns {CanvasRenderingContext2D | null}
     */
    getActiveContext() {
        const layer = this.layers[this.activeIndex];
        return layer ? layer.canvas.getContext('2d') : null;
    }

    /**
     * Composites all visible layers onto the given context, scaled by the app zoom.
     * Used for rendering to the main display canvas.
     * @param {CanvasRenderingContext2D} ctx - Target context
     */
    drawAll(ctx) {
        const z = this.app.zoom || 1;
        for (const layer of this.layers) {
            if (!layer.visible) continue;
            ctx.globalAlpha = layer.opacity;
            ctx.drawImage(layer.canvas, 0, 0, this.size * z, this.size * z);
        }
        ctx.globalAlpha = 1;
    }

    /**
     * Composites all visible layers at 1:1 (no zoom).
     * Used for export and eyedropper sampling.
     * @param {CanvasRenderingContext2D} ctx - Target context
     */
    drawAllRaw(ctx) {
        for (const layer of this.layers) {
            if (!layer.visible) continue;
            ctx.globalAlpha = layer.opacity;
            ctx.drawImage(layer.canvas, 0, 0);
        }
        ctx.globalAlpha = 1;
    }

    /**
     * Deletes the currently active layer (prevents deleting the last layer).
     */
    deleteActive() {
        if (this.layers.length <= 1) return;
        this.app.history.saveState();
        this.layers.splice(this.activeIndex, 1);
        this.activeIndex = Math.min(this.activeIndex, this.layers.length - 1);
        this.updateUI();
        this.app.render();
    }

    /**
     * Merges the active layer down into the layer below it.
     */
    mergeDown() {
        if (this.activeIndex <= 0) return;
        this.app.history.saveState();
        const upper = this.layers[this.activeIndex];
        const lower = this.layers[this.activeIndex - 1];
        const lowerCtx = lower.canvas.getContext('2d');
        lowerCtx.globalAlpha = upper.opacity;
        lowerCtx.drawImage(upper.canvas, 0, 0);
        lowerCtx.globalAlpha = 1;
        this.layers.splice(this.activeIndex, 1);
        this.activeIndex--;
        this.updateUI();
        this.app.render();
    }

    /**
     * Clears all layers (used when creating a new canvas).
     */
    clear() {
        this.layers = [];
        this.activeIndex = 0;
        this.updateUI();
    }

    /**
     * Resizes all layer canvases to a new size, preserving existing pixel data.
     * @param {number} size - New canvas size in pixels
     */
    resize(size) {
        this.size = size;
        for (const layer of this.layers) {
            const newCanvas = document.createElement('canvas');
            newCanvas.width = size;
            newCanvas.height = size;
            newCanvas.getContext('2d').drawImage(layer.canvas, 0, 0);
            layer.canvas = newCanvas;
        }
    }

    /**
     * Returns a serializable snapshot of all layer data for undo/redo.
     * @returns {Array} Snapshot array
     */
    getSnapshot() {
        return this.layers.map(layer => ({
            name: layer.name,
            visible: layer.visible,
            opacity: layer.opacity,
            imageData: layer.canvas.getContext('2d').getImageData(0, 0, this.size, this.size)
        }));
    }

    /**
     * Restores layers from a snapshot (used by undo/redo).
     * @param {Array} snapshot - Snapshot from getSnapshot()
     */
    restoreSnapshot(snapshot) {
        this.layers = snapshot.map(s => {
            const canvas = document.createElement('canvas');
            canvas.width = this.size;
            canvas.height = this.size;
            canvas.getContext('2d').putImageData(s.imageData, 0, 0);
            return {
                name: s.name,
                canvas,
                visible: s.visible,
                opacity: s.opacity
            };
        });
        this.activeIndex = Math.min(this.activeIndex, this.layers.length - 1);
        this.updateUI();
    }

    /**
     * Refreshes the layers panel UI to reflect the current layer state.
     */
    updateUI() {
        this.container.innerHTML = '';
        // Render layers in reverse order so the top layer appears first in the list
        for (let i = this.layers.length - 1; i >= 0; i--) {
            const layer = this.layers[i];
            const el = document.createElement('div');
            el.className = `layer-item${i === this.activeIndex ? ' active' : ''}`;

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.checked = layer.visible;
            checkbox.addEventListener('change', (e) => {
                layer.visible = e.target.checked;
                this.app.render();
            });

            const label = document.createElement('span');
            label.textContent = layer.name;

            el.appendChild(checkbox);
            el.appendChild(label);

            const layerIndex = i;
            el.addEventListener('click', (e) => {
                if (e.target.tagName !== 'INPUT') {
                    this.activeIndex = layerIndex;
                    this.updateUI();
                    this.app.render();
                }
            });

            this.container.appendChild(el);
        }
    }
}
