import { Position, GridCoordinate } from '../types/index.js';
export interface InputEvent {
    type: 'click' | 'mousemove' | 'keydown' | 'keyup';
    position: Position;
    gridCoordinate: GridCoordinate;
    key?: string;
    button?: number;
}
export type InputEventHandler = (event: InputEvent) => void;
export declare class InputManager {
    private canvas;
    private eventHandlers;
    private gridSize;
    private tileSize;
    private isEnabled;
    constructor(canvas: HTMLCanvasElement, gridWidth?: number, gridHeight?: number);
    /**
     * Enable or disable input processing
     */
    setEnabled(enabled: boolean): void;
    /**
     * Add an event handler for a specific event type
     */
    addEventListener(eventType: string, handler: InputEventHandler): void;
    /**
     * Remove an event handler for a specific event type
     */
    removeEventListener(eventType: string, handler: InputEventHandler): void;
    /**
     * Convert screen coordinates to grid coordinates
     */
    screenToGrid(screenX: number, screenY: number): GridCoordinate;
    /**
     * Convert grid coordinates to screen coordinates (center of tile)
     */
    gridToScreen(gridCoordinate: GridCoordinate): Position;
    /**
     * Check if grid coordinates are within bounds
     */
    isValidGridCoordinate(gridCoordinate: GridCoordinate): boolean;
    /**
     * Get the current tile size
     */
    getTileSize(): {
        width: number;
        height: number;
    };
    /**
     * Get the current grid size
     */
    getGridSize(): {
        width: number;
        height: number;
    };
    /**
     * Update grid and tile sizes (useful for canvas resizing)
     */
    updateDimensions(canvasWidth: number, canvasHeight: number): void;
    /**
     * Dispatch an input event to all registered handlers
     */
    private dispatchEvent;
    /**
     * Get mouse position relative to canvas
     */
    private getMousePosition;
    /**
     * Setup DOM event listeners
     */
    private setupEventListeners;
    /**
     * Clean up event listeners
     */
    destroy(): void;
}
//# sourceMappingURL=InputManager.d.ts.map