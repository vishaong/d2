export class Renderer {
    constructor(canvas) {
        this.dirtyRectangles = [];
        this.enableDirtyRectangles = false;
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            throw new Error('Could not get 2D rendering context from canvas');
        }
        this.ctx = ctx;
    }
    /**
     * Enable or disable dirty rectangle optimization
     */
    setDirtyRectangleOptimization(enabled) {
        this.enableDirtyRectangles = enabled;
    }
    /**
     * Add a dirty rectangle to be updated
     */
    addDirtyRectangle(rect) {
        if (this.enableDirtyRectangles) {
            this.dirtyRectangles.push(rect);
        }
    }
    /**
     * Clear all dirty rectangles
     */
    clearDirtyRectangles() {
        this.dirtyRectangles = [];
    }
    /**
     * Clear the entire canvas or just dirty rectangles
     */
    clear(color = '#2c3e50') {
        if (this.enableDirtyRectangles && this.dirtyRectangles.length > 0) {
            // Clear only dirty rectangles
            this.dirtyRectangles.forEach(rect => {
                this.ctx.clearRect(rect.x, rect.y, rect.width, rect.height);
                this.ctx.fillStyle = color;
                this.ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
            });
        }
        else {
            // Clear entire canvas
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = color;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
    /**
     * Draw a filled rectangle
     */
    drawRectangle(x, y, width, height, options = {}) {
        this.applyRenderOptions(options);
        if (options.fillStyle) {
            this.ctx.fillRect(x, y, width, height);
        }
        if (options.strokeStyle) {
            this.ctx.strokeRect(x, y, width, height);
        }
        this.addDirtyRectangle({ x, y, width, height });
    }
    /**
     * Draw a filled circle
     */
    drawCircle(x, y, radius, options = {}) {
        this.applyRenderOptions(options);
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
        if (options.fillStyle) {
            this.ctx.fill();
        }
        if (options.strokeStyle) {
            this.ctx.stroke();
        }
        this.addDirtyRectangle({
            x: x - radius,
            y: y - radius,
            width: radius * 2,
            height: radius * 2
        });
    }
    /**
     * Draw text
     */
    drawText(text, x, y, options = {}) {
        this.applyRenderOptions(options);
        if (options.fillStyle) {
            this.ctx.fillText(text, x, y);
        }
        if (options.strokeStyle) {
            this.ctx.strokeText(text, x, y);
        }
        // Estimate text dimensions for dirty rectangle
        const metrics = this.ctx.measureText(text);
        const textHeight = parseInt(this.ctx.font) || 16;
        this.addDirtyRectangle({
            x: x - metrics.width / 2,
            y: y - textHeight,
            width: metrics.width,
            height: textHeight
        });
    }
    /**
     * Draw a line
     */
    drawLine(startX, startY, endX, endY, options = {}) {
        this.applyRenderOptions(options);
        this.ctx.beginPath();
        this.ctx.moveTo(startX, startY);
        this.ctx.lineTo(endX, endY);
        this.ctx.stroke();
        const minX = Math.min(startX, endX);
        const minY = Math.min(startY, endY);
        const maxX = Math.max(startX, endX);
        const maxY = Math.max(startY, endY);
        const lineWidth = options.lineWidth || 1;
        this.addDirtyRectangle({
            x: minX - lineWidth,
            y: minY - lineWidth,
            width: maxX - minX + lineWidth * 2,
            height: maxY - minY + lineWidth * 2
        });
    }
    /**
     * Draw a sprite (placeholder for future image rendering)
     */
    drawSprite(imageSrc, x, y, width, height, options = {}) {
        // For now, draw a colored rectangle as a placeholder
        // In the future, this would load and draw actual images
        this.drawRectangle(x, y, width, height, {
            fillStyle: options.fillStyle || '#3498db',
            strokeStyle: options.strokeStyle || '#2980b9',
            lineWidth: options.lineWidth || 1
        });
        // TODO: Implement actual image loading and rendering
        // const image = new Image();
        // image.onload = () => {
        //   this.ctx.drawImage(image, x, y, width, height);
        // };
        // image.src = imageSrc;
    }
    /**
     * Draw a grid
     */
    drawGrid(gridWidth, gridHeight, tileWidth, tileHeight, options = {}) {
        const strokeStyle = options.strokeStyle || '#34495e';
        const lineWidth = options.lineWidth || 1;
        this.applyRenderOptions({ strokeStyle, lineWidth });
        // Draw vertical lines
        for (let col = 0; col <= gridWidth; col++) {
            const x = col * tileWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, gridHeight * tileHeight);
            this.ctx.stroke();
        }
        // Draw horizontal lines
        for (let row = 0; row <= gridHeight; row++) {
            const y = row * tileHeight;
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(gridWidth * tileWidth, y);
            this.ctx.stroke();
        }
        this.addDirtyRectangle({
            x: 0,
            y: 0,
            width: gridWidth * tileWidth,
            height: gridHeight * tileHeight
        });
    }
    /**
     * Draw a tile at grid coordinates
     */
    drawTile(gridCoordinate, tileWidth, tileHeight, options = {}) {
        const x = gridCoordinate.col * tileWidth;
        const y = gridCoordinate.row * tileHeight;
        this.drawRectangle(x, y, tileWidth, tileHeight, options);
    }
    /**
     * Draw a health bar
     */
    drawHealthBar(x, y, width, height, currentHealth, maxHealth, options = {}) {
        const healthPercentage = Math.max(0, Math.min(1, currentHealth / maxHealth));
        // Background
        this.drawRectangle(x, y, width, height, {
            fillStyle: '#e74c3c',
            strokeStyle: options.strokeStyle || '#c0392b',
            lineWidth: options.lineWidth || 1
        });
        // Health fill
        if (healthPercentage > 0) {
            this.drawRectangle(x, y, width * healthPercentage, height, {
                fillStyle: '#27ae60'
            });
        }
    }
    /**
     * Get the canvas context for advanced operations
     */
    getContext() {
        return this.ctx;
    }
    /**
     * Get the canvas element
     */
    getCanvas() {
        return this.canvas;
    }
    /**
     * Save the current canvas state
     */
    save() {
        this.ctx.save();
    }
    /**
     * Restore the canvas state
     */
    restore() {
        this.ctx.restore();
    }
    /**
     * Apply render options to the context
     */
    applyRenderOptions(options) {
        if (options.fillStyle) {
            this.ctx.fillStyle = options.fillStyle;
        }
        if (options.strokeStyle) {
            this.ctx.strokeStyle = options.strokeStyle;
        }
        if (options.lineWidth !== undefined) {
            this.ctx.lineWidth = options.lineWidth;
        }
        if (options.font) {
            this.ctx.font = options.font;
        }
        if (options.textAlign) {
            this.ctx.textAlign = options.textAlign;
        }
        if (options.textBaseline) {
            this.ctx.textBaseline = options.textBaseline;
        }
    }
}
//# sourceMappingURL=Renderer.js.map