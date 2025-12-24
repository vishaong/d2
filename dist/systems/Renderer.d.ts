import { GridCoordinate } from '../types/index.js';
export interface RenderOptions {
    fillStyle?: string;
    strokeStyle?: string;
    lineWidth?: number;
    font?: string;
    textAlign?: CanvasTextAlign;
    textBaseline?: CanvasTextBaseline;
}
export interface DirtyRectangle {
    x: number;
    y: number;
    width: number;
    height: number;
}
export declare class Renderer {
    private ctx;
    private canvas;
    private dirtyRectangles;
    private enableDirtyRectangles;
    constructor(canvas: HTMLCanvasElement);
    /**
     * Enable or disable dirty rectangle optimization
     */
    setDirtyRectangleOptimization(enabled: boolean): void;
    /**
     * Add a dirty rectangle to be updated
     */
    addDirtyRectangle(rect: DirtyRectangle): void;
    /**
     * Clear all dirty rectangles
     */
    clearDirtyRectangles(): void;
    /**
     * Clear the entire canvas or just dirty rectangles
     */
    clear(color?: string): void;
    /**
     * Draw a filled rectangle
     */
    drawRectangle(x: number, y: number, width: number, height: number, options?: RenderOptions): void;
    /**
     * Draw a filled circle
     */
    drawCircle(x: number, y: number, radius: number, options?: RenderOptions): void;
    /**
     * Draw text
     */
    drawText(text: string, x: number, y: number, options?: RenderOptions): void;
    /**
     * Draw a line
     */
    drawLine(startX: number, startY: number, endX: number, endY: number, options?: RenderOptions): void;
    /**
     * Draw a sprite (placeholder for future image rendering)
     */
    drawSprite(imageSrc: string, x: number, y: number, width: number, height: number, options?: RenderOptions): void;
    /**
     * Draw a grid
     */
    drawGrid(gridWidth: number, gridHeight: number, tileWidth: number, tileHeight: number, options?: RenderOptions): void;
    /**
     * Draw a tile at grid coordinates
     */
    drawTile(gridCoordinate: GridCoordinate, tileWidth: number, tileHeight: number, options?: RenderOptions): void;
    /**
     * Draw a health bar
     */
    drawHealthBar(x: number, y: number, width: number, height: number, currentHealth: number, maxHealth: number, options?: RenderOptions): void;
    /**
     * Get the canvas context for advanced operations
     */
    getContext(): CanvasRenderingContext2D;
    /**
     * Get the canvas element
     */
    getCanvas(): HTMLCanvasElement;
    /**
     * Save the current canvas state
     */
    save(): void;
    /**
     * Restore the canvas state
     */
    restore(): void;
    /**
     * Apply render options to the context
     */
    private applyRenderOptions;
}
//# sourceMappingURL=Renderer.d.ts.map