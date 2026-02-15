/**
 * HistoryManager - Implements an undo/redo stack by capturing full layer snapshots.
 * Maintains up to MAX_HISTORY states for memory efficiency.
 */
export class HistoryManager {
    constructor(app) {
        this.app = app;
        this.undoStack = [];
        this.redoStack = [];
        this.MAX_HISTORY = 50;
    }

    /**
     * Captures the current layer state and pushes it onto the undo stack.
     * Clears the redo stack (any redo states are invalidated by a new action).
     */
    saveState() {
        const snapshot = this.app.layers.getSnapshot();
        this.undoStack.push({
            snapshot,
            activeIndex: this.app.layers.activeIndex
        });

        // Trim stack if it exceeds max size
        if (this.undoStack.length > this.MAX_HISTORY) {
            this.undoStack.shift();
        }

        // New action invalidates redo history
        this.redoStack = [];
    }

    /**
     * Restores the most recent undo state. Pushes current state to redo stack.
     */
    undo() {
        if (this.undoStack.length === 0) return;

        // Save current state to redo stack
        const currentSnapshot = this.app.layers.getSnapshot();
        this.redoStack.push({
            snapshot: currentSnapshot,
            activeIndex: this.app.layers.activeIndex
        });

        // Restore previous state
        const state = this.undoStack.pop();
        this.app.layers.restoreSnapshot(state.snapshot);
        this.app.layers.activeIndex = Math.min(
            state.activeIndex,
            this.app.layers.layers.length - 1
        );
        this.app.layers.updateUI();
        this.app.render();
    }

    /**
     * Re-applies the most recent redo state. Pushes current state to undo stack.
     */
    redo() {
        if (this.redoStack.length === 0) return;

        // Save current state to undo stack
        const currentSnapshot = this.app.layers.getSnapshot();
        this.undoStack.push({
            snapshot: currentSnapshot,
            activeIndex: this.app.layers.activeIndex
        });

        // Restore redo state
        const state = this.redoStack.pop();
        this.app.layers.restoreSnapshot(state.snapshot);
        this.app.layers.activeIndex = Math.min(
            state.activeIndex,
            this.app.layers.layers.length - 1
        );
        this.app.layers.updateUI();
        this.app.render();
    }

    /**
     * Clears all undo and redo history (used when creating a new canvas or resizing).
     */
    clear() {
        this.undoStack = [];
        this.redoStack = [];
    }
}
