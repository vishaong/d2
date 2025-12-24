import { TileType } from '../types/index.js';
export class MapSystem {
    constructor() {
        this.map = null;
        this.GRID_WIDTH = 15;
        this.GRID_HEIGHT = 10;
        this.canvasWidth = 750; // Default canvas width
        this.canvasHeight = 500; // Default canvas height
        /**
         * Simple seeded random number generator for reproducible maps
         */
        this.seedValue = Math.random();
    }
    /**
     * Set canvas dimensions for proper coordinate calculations
     */
    setCanvasDimensions(width, height) {
        this.canvasWidth = width;
        this.canvasHeight = height;
    }
    /**
     * Generate a random map with spawn point, goal point, and valid path
     * @param waveNumber Optional wave number for progressive complexity
     */
    generateMap(seed, waveNumber = 1) {
        const MIN_PATH_LENGTH = 20; // Minimum path length requirement
        const MAX_GENERATION_ATTEMPTS = 10; // Maximum attempts to generate valid path
        let attempts = 0;
        let validMap = null;
        while (attempts < MAX_GENERATION_ATTEMPTS && !validMap) {
            attempts++;
            // Use seed for reproducible random generation if provided
            if (seed !== undefined) {
                this.setSeed(seed + attempts); // Add attempts to seed for variation
            }
            else {
                // Use wave number as part of seed for different maps per wave
                this.setSeed(Date.now() + waveNumber * 1000 + attempts * 100);
            }
            // Initialize empty grid
            const tiles = [];
            for (let row = 0; row < this.GRID_HEIGHT; row++) {
                tiles[row] = [];
                for (let col = 0; col < this.GRID_WIDTH; col++) {
                    tiles[row][col] = {
                        type: TileType.BUILDABLE,
                        isOccupied: false
                    };
                }
            }
            // Generate spawn and goal points with progressive complexity
            const { spawnPoint, goalPoint } = this.generateSpawnAndGoalPoints(waveNumber);
            // Convert to grid coordinates for pathfinding
            const spawnGrid = this.positionToGrid(spawnPoint);
            const goalGrid = this.positionToGrid(goalPoint);
            // Generate path using A* algorithm first (without obstacles)
            let pathGrid = this.findPath(spawnGrid, goalGrid, tiles);
            if (!pathGrid || pathGrid.length === 0) {
                console.log(`Failed to generate path (attempt ${attempts}), retrying...`);
                continue;
            }
            // Add obstacles near the path for complexity based on wave number
            this.addObstaclesNearPath(tiles, pathGrid, spawnGrid, goalGrid, waveNumber);
            // Regenerate path with obstacles to ensure it's still valid
            pathGrid = this.findPath(spawnGrid, goalGrid, tiles);
            if (!pathGrid || pathGrid.length === 0) {
                // If no path found with obstacles, try without obstacles
                this.clearObstacles(tiles);
                pathGrid = this.findPath(spawnGrid, goalGrid, tiles);
            }
            // Check if path meets minimum length requirement
            if (pathGrid && pathGrid.length >= MIN_PATH_LENGTH) {
                // Convert path back to world positions
                const path = pathGrid.map(gridPos => this.gridToPosition(gridPos));
                this.setTileTypes(tiles, spawnGrid, goalGrid, pathGrid);
                validMap = {
                    width: this.GRID_WIDTH,
                    height: this.GRID_HEIGHT,
                    tiles,
                    path,
                    spawnPoint,
                    goalPoint
                };
                console.log(`Generated valid map with path length: ${pathGrid.length} (attempt ${attempts})`);
            }
            else {
                console.log(`Path too short: ${pathGrid?.length || 0} tiles (attempt ${attempts}), retrying...`);
            }
        }
        // If we couldn't generate a valid map after all attempts, create a fallback
        if (!validMap) {
            console.warn(`Failed to generate map with minimum path length after ${MAX_GENERATION_ATTEMPTS} attempts, creating fallback map`);
            validMap = this.generateFallbackMap(waveNumber);
        }
        this.map = validMap;
        return this.map;
    }
    /**
     * Generate a fallback map with guaranteed minimum path length
     */
    generateFallbackMap(waveNumber) {
        // Initialize empty grid
        const tiles = [];
        for (let row = 0; row < this.GRID_HEIGHT; row++) {
            tiles[row] = [];
            for (let col = 0; col < this.GRID_WIDTH; col++) {
                tiles[row][col] = {
                    type: TileType.BUILDABLE,
                    isOccupied: false
                };
            }
        }
        // Create a simple but long path from top-left to bottom-right with detours
        const spawnGrid = { row: 0, col: 0 };
        const goalGrid = { row: this.GRID_HEIGHT - 1, col: this.GRID_WIDTH - 1 };
        // Create a zigzag path to ensure minimum length
        const pathGrid = [];
        // Start from spawn
        let currentRow = spawnGrid.row;
        let currentCol = spawnGrid.col;
        pathGrid.push({ row: currentRow, col: currentCol });
        // Create zigzag pattern
        while (currentRow < this.GRID_HEIGHT - 1 || currentCol < this.GRID_WIDTH - 1) {
            // Move right if possible
            if (currentCol < this.GRID_WIDTH - 1) {
                currentCol++;
                pathGrid.push({ row: currentRow, col: currentCol });
            }
            // Move down if possible
            if (currentRow < this.GRID_HEIGHT - 1) {
                currentRow++;
                pathGrid.push({ row: currentRow, col: currentCol });
            }
            // Add some zigzag if we haven't reached minimum length
            if (pathGrid.length < 20 && currentCol > 0 && currentRow < this.GRID_HEIGHT - 1) {
                // Move left then right to add length
                currentCol--;
                pathGrid.push({ row: currentRow, col: currentCol });
                currentCol++;
                pathGrid.push({ row: currentRow, col: currentCol });
            }
        }
        // Convert to world positions
        const spawnPoint = this.gridToPosition(spawnGrid);
        const goalPoint = this.gridToPosition(goalGrid);
        const path = pathGrid.map(gridPos => this.gridToPosition(gridPos));
        // Set tile types
        this.setTileTypes(tiles, spawnGrid, goalGrid, pathGrid);
        console.log(`Generated fallback map with path length: ${pathGrid.length}`);
        return {
            width: this.GRID_WIDTH,
            height: this.GRID_HEIGHT,
            tiles,
            path,
            spawnPoint,
            goalPoint
        };
    }
    /**
     * Get the current map
     */
    getMap() {
        return this.map;
    }
    /**
     * Check if a grid coordinate is valid for tower placement
     */
    isValidPlacement(gridCoordinate) {
        if (!this.map) {
            return false;
        }
        // Check bounds
        if (!this.isWithinBounds(gridCoordinate)) {
            return false;
        }
        const tile = this.map.tiles[gridCoordinate.row]?.[gridCoordinate.col];
        if (!tile) {
            return false;
        }
        // Can only place on buildable tiles that are not occupied
        return tile.type === TileType.BUILDABLE && !tile.isOccupied;
    }
    /**
     * Check if grid coordinates are within map bounds
     */
    isWithinBounds(gridCoordinate) {
        return (gridCoordinate.row >= 0 &&
            gridCoordinate.row < this.GRID_HEIGHT &&
            gridCoordinate.col >= 0 &&
            gridCoordinate.col < this.GRID_WIDTH);
    }
    /**
     * Mark a tile as occupied
     */
    setTileOccupied(gridCoordinate, occupied) {
        if (!this.map || !this.isWithinBounds(gridCoordinate)) {
            return;
        }
        const tile = this.map.tiles[gridCoordinate.row]?.[gridCoordinate.col];
        if (tile) {
            tile.isOccupied = occupied;
        }
    }
    /**
     * Get tile at grid coordinate
     */
    getTile(gridCoordinate) {
        if (!this.map || !this.isWithinBounds(gridCoordinate)) {
            return null;
        }
        const row = this.map.tiles[gridCoordinate.row];
        if (!row) {
            return null;
        }
        return row[gridCoordinate.col] || null;
    }
    /**
     * Check if a grid coordinate is on the path
     */
    isOnPath(gridCoordinate) {
        if (!this.map) {
            return false;
        }
        const tile = this.getTile(gridCoordinate);
        return tile !== null && (tile.type === TileType.PATH ||
            tile.type === TileType.SPAWN ||
            tile.type === TileType.GOAL);
    }
    /**
     * Check if a grid coordinate is buildable (not on path, not occupied, within bounds)
     */
    isBuildable(gridCoordinate) {
        if (!this.map || !this.isWithinBounds(gridCoordinate)) {
            return false;
        }
        const tile = this.getTile(gridCoordinate);
        return tile !== null &&
            tile.type === TileType.BUILDABLE &&
            !tile.isOccupied;
    }
    /**
     * Get all valid placement positions on the map
     */
    getValidPlacementPositions() {
        if (!this.map) {
            return [];
        }
        const validPositions = [];
        for (let row = 0; row < this.GRID_HEIGHT; row++) {
            for (let col = 0; col < this.GRID_WIDTH; col++) {
                const gridCoordinate = { row, col };
                if (this.isValidPlacement(gridCoordinate)) {
                    validPositions.push(gridCoordinate);
                }
            }
        }
        return validPositions;
    }
    /**
     * Get all occupied positions on the map
     */
    getOccupiedPositions() {
        if (!this.map) {
            return [];
        }
        const occupiedPositions = [];
        for (let row = 0; row < this.GRID_HEIGHT; row++) {
            for (let col = 0; col < this.GRID_WIDTH; col++) {
                const tile = this.map.tiles[row]?.[col];
                if (tile?.isOccupied) {
                    occupiedPositions.push({ row, col });
                }
            }
        }
        return occupiedPositions;
    }
    /**
     * Validate grid coordinate with detailed error information
     */
    validateGridCoordinate(gridCoordinate) {
        const errors = [];
        // Check bounds
        if (!this.isWithinBounds(gridCoordinate)) {
            errors.push(`Coordinate (${gridCoordinate.row}, ${gridCoordinate.col}) is out of bounds. Valid range: (0-${this.GRID_HEIGHT - 1}, 0-${this.GRID_WIDTH - 1})`);
        }
        if (!this.map) {
            errors.push('No map has been generated');
            return { isValid: false, errors };
        }
        // If out of bounds, we can't check further
        if (errors.length > 0) {
            return { isValid: false, errors };
        }
        const tile = this.getTile(gridCoordinate);
        if (!tile) {
            errors.push('Unable to retrieve tile information');
            return { isValid: false, errors };
        }
        // Check tile type
        if (tile.type !== TileType.BUILDABLE) {
            errors.push(`Tile type is ${tile.type}, but only ${TileType.BUILDABLE} tiles allow tower placement`);
        }
        // Check occupation
        if (tile.isOccupied) {
            errors.push('Tile is already occupied by another tower');
        }
        return {
            isValid: errors.length === 0,
            errors
        };
    }
    /**
     * Get grid dimensions
     */
    getGridDimensions() {
        return {
            width: this.GRID_WIDTH,
            height: this.GRID_HEIGHT
        };
    }
    /**
     * Check if coordinate is at the edge of the map
     */
    isAtEdge(gridCoordinate) {
        if (!this.isWithinBounds(gridCoordinate)) {
            return false;
        }
        return (gridCoordinate.row === 0 ||
            gridCoordinate.row === this.GRID_HEIGHT - 1 ||
            gridCoordinate.col === 0 ||
            gridCoordinate.col === this.GRID_WIDTH - 1);
    }
    /**
     * Get distance between two grid coordinates (Manhattan distance)
     */
    getGridDistance(from, to) {
        return Math.abs(from.row - to.row) + Math.abs(from.col - to.col);
    }
    /**
     * Get all neighbors of a grid coordinate (4-directional)
     */
    getGridNeighbors(gridCoordinate) {
        const neighbors = [];
        const directions = [
            { row: -1, col: 0 }, // Up
            { row: 1, col: 0 }, // Down
            { row: 0, col: -1 }, // Left
            { row: 0, col: 1 } // Right
        ];
        for (const dir of directions) {
            const neighbor = {
                row: gridCoordinate.row + dir.row,
                col: gridCoordinate.col + dir.col
            };
            if (this.isWithinBounds(neighbor)) {
                neighbors.push(neighbor);
            }
        }
        return neighbors;
    }
    /**
     * Generate spawn and goal points with progressive complexity
     */
    generateSpawnAndGoalPoints(waveNumber) {
        // Determine complexity level based on wave ranges
        let complexityLevel;
        if (waveNumber <= 3) {
            complexityLevel = 1; // Simple left-to-right
        }
        else if (waveNumber <= 6) {
            complexityLevel = 2; // Multi-directional edges
        }
        else if (waveNumber <= 9) {
            complexityLevel = 3; // Complex patterns
        }
        else {
            complexityLevel = 4; // Advanced varied patterns
        }
        switch (complexityLevel) {
            case 1:
                // Simple left-to-right paths
                const spawnRow = Math.floor(this.seededRandom() * this.GRID_HEIGHT);
                const goalRow = Math.floor(this.seededRandom() * this.GRID_HEIGHT);
                return {
                    spawnPoint: this.gridToPosition({ row: spawnRow, col: 0 }),
                    goalPoint: this.gridToPosition({ row: goalRow, col: this.GRID_WIDTH - 1 })
                };
            case 2:
                // Multi-directional edge patterns
                const edges = ['left', 'right', 'top', 'bottom'];
                const spawnEdge = edges[Math.floor(this.seededRandom() * edges.length)];
                let goalEdge = edges[Math.floor(this.seededRandom() * edges.length)];
                // Ensure spawn and goal are on different edges
                while (goalEdge === spawnEdge) {
                    goalEdge = edges[Math.floor(this.seededRandom() * edges.length)];
                }
                const spawnPoint = this.generatePointOnEdge(spawnEdge);
                const goalPoint = this.generatePointOnEdge(goalEdge);
                return { spawnPoint, goalPoint };
            case 3:
                // Complex corner-to-corner patterns
                return this.generateCornerToCornerPoints();
            case 4:
            default:
                // Advanced varied patterns
                const patternType = Math.floor(this.seededRandom() * 4);
                switch (patternType) {
                    case 0: return this.generateCornerToCornerPoints();
                    case 1: return this.generateOppositeEdgePoints();
                    case 2: return this.generateCenterOutPoints();
                    case 3: return this.generateSpiralPoints();
                    default: return this.generateCornerToCornerPoints();
                }
        }
    }
    /**
     * Generate corner-to-corner points for maximum path length
     */
    generateCornerToCornerPoints() {
        const corners = [
            { row: 0, col: 0 }, // Top-left
            { row: 0, col: this.GRID_WIDTH - 1 }, // Top-right
            { row: this.GRID_HEIGHT - 1, col: 0 }, // Bottom-left
            { row: this.GRID_HEIGHT - 1, col: this.GRID_WIDTH - 1 } // Bottom-right
        ];
        const spawnCorner = corners[Math.floor(this.seededRandom() * corners.length)];
        let goalCorner = corners[Math.floor(this.seededRandom() * corners.length)];
        // Ensure different corners
        while (goalCorner === spawnCorner) {
            goalCorner = corners[Math.floor(this.seededRandom() * corners.length)];
        }
        return {
            spawnPoint: this.gridToPosition(spawnCorner),
            goalPoint: this.gridToPosition(goalCorner)
        };
    }
    /**
     * Generate points on opposite edges
     */
    generateOppositeEdgePoints() {
        const edgePairs = [
            ['left', 'right'],
            ['top', 'bottom']
        ];
        const selectedPair = edgePairs[Math.floor(this.seededRandom() * edgePairs.length)];
        const spawnEdge = selectedPair[0];
        const goalEdge = selectedPair[1];
        return {
            spawnPoint: this.generatePointOnEdge(spawnEdge),
            goalPoint: this.generatePointOnEdge(goalEdge)
        };
    }
    /**
     * Generate center-out pattern (center to edge)
     */
    generateCenterOutPoints() {
        const centerRow = Math.floor(this.GRID_HEIGHT / 2);
        const centerCol = Math.floor(this.GRID_WIDTH / 2);
        const edges = ['left', 'right', 'top', 'bottom'];
        const goalEdge = edges[Math.floor(this.seededRandom() * edges.length)];
        return {
            spawnPoint: this.gridToPosition({ row: centerRow, col: centerCol }),
            goalPoint: this.generatePointOnEdge(goalEdge)
        };
    }
    /**
     * Generate spiral-like pattern (edge to near-center)
     */
    generateSpiralPoints() {
        const edges = ['left', 'right', 'top', 'bottom'];
        const spawnEdge = edges[Math.floor(this.seededRandom() * edges.length)];
        // Goal near center but not exactly center
        const centerRow = Math.floor(this.GRID_HEIGHT / 2);
        const centerCol = Math.floor(this.GRID_WIDTH / 2);
        const offsetRow = Math.floor(this.seededRandom() * 3) - 1; // -1, 0, or 1
        const offsetCol = Math.floor(this.seededRandom() * 3) - 1;
        const goalRow = Math.max(1, Math.min(this.GRID_HEIGHT - 2, centerRow + offsetRow));
        const goalCol = Math.max(1, Math.min(this.GRID_WIDTH - 2, centerCol + offsetCol));
        return {
            spawnPoint: this.generatePointOnEdge(spawnEdge),
            goalPoint: this.gridToPosition({ row: goalRow, col: goalCol })
        };
    }
    /**
     * Generate a point on a specific edge
     */
    generatePointOnEdge(edge) {
        switch (edge) {
            case 'left':
                return this.gridToPosition({
                    row: Math.floor(this.seededRandom() * this.GRID_HEIGHT),
                    col: 0
                });
            case 'right':
                return this.gridToPosition({
                    row: Math.floor(this.seededRandom() * this.GRID_HEIGHT),
                    col: this.GRID_WIDTH - 1
                });
            case 'top':
                return this.gridToPosition({
                    row: 0,
                    col: Math.floor(this.seededRandom() * this.GRID_WIDTH)
                });
            case 'bottom':
                return this.gridToPosition({
                    row: this.GRID_HEIGHT - 1,
                    col: Math.floor(this.seededRandom() * this.GRID_WIDTH)
                });
            default:
                return this.gridToPosition({ row: 0, col: 0 });
        }
    }
    /**
     * Add obstacles near the path to increase complexity based on wave number
     */
    addObstaclesNearPath(tiles, pathGrid, spawnGrid, goalGrid, waveNumber) {
        let obstacleCount;
        if (waveNumber <= 3) {
            // Waves 1-3: No obstacles for learning
            obstacleCount = 0;
        }
        else if (waveNumber <= 6) {
            // Waves 4-6: Light obstacles
            obstacleCount = 2 + Math.floor(this.seededRandom() * 2); // 2-3 obstacles
        }
        else if (waveNumber <= 9) {
            // Waves 7-9: Moderate obstacles
            obstacleCount = 3 + Math.floor(this.seededRandom() * 3); // 3-5 obstacles
        }
        else {
            // Waves 10+: Consistent moderate obstacle count
            obstacleCount = 4 + Math.floor(this.seededRandom() * 4); // 4-7 obstacles
        }
        // Create a set of path positions for quick lookup
        const pathPositions = new Set();
        for (const pathPos of pathGrid) {
            pathPositions.add(this.gridToString(pathPos));
        }
        for (let i = 0; i < obstacleCount; i++) {
            const attempts = 30; // Increase attempts since we have more constraints
            for (let attempt = 0; attempt < attempts; attempt++) {
                const row = Math.floor(this.seededRandom() * this.GRID_HEIGHT);
                const col = Math.floor(this.seededRandom() * this.GRID_WIDTH);
                const candidatePos = { row, col };
                // Don't place obstacles on spawn, goal, or path
                if ((row === spawnGrid.row && col === spawnGrid.col) ||
                    (row === goalGrid.row && col === goalGrid.col) ||
                    pathPositions.has(this.gridToString(candidatePos))) {
                    continue;
                }
                // Check if obstacle is within 2 tiles of the path
                const isNearPath = this.isWithinDistanceOfPath(candidatePos, pathGrid, 2);
                if (!isNearPath) {
                    continue;
                }
                // Don't place obstacles too close to spawn or goal (minimum 2 tiles)
                const distanceToSpawn = Math.abs(row - spawnGrid.row) + Math.abs(col - spawnGrid.col);
                const distanceToGoal = Math.abs(row - goalGrid.row) + Math.abs(col - goalGrid.col);
                if (distanceToSpawn < 2 || distanceToGoal < 2) {
                    continue;
                }
                // Place obstacle
                const tile = tiles[row]?.[col];
                if (tile && tile.type === TileType.BUILDABLE) {
                    tile.type = TileType.OBSTACLE;
                    console.log(`Placed obstacle at (${row}, ${col}) near path`);
                    break;
                }
            }
        }
    }
    /**
     * Check if a position is within a certain distance of any path tile
     */
    isWithinDistanceOfPath(position, pathGrid, maxDistance) {
        for (const pathPos of pathGrid) {
            const distance = Math.abs(position.row - pathPos.row) + Math.abs(position.col - pathPos.col);
            if (distance <= maxDistance) {
                return true;
            }
        }
        return false;
    }
    /**
     * Add obstacles to increase path complexity based on wave number (legacy method)
     */
    addObstacles(tiles, spawnGrid, goalGrid, waveNumber) {
        let obstacleCount;
        if (waveNumber <= 3) {
            // Waves 1-3: No obstacles for learning
            obstacleCount = 0;
        }
        else if (waveNumber <= 6) {
            // Waves 4-6: Light obstacles
            obstacleCount = 2 + Math.floor(this.seededRandom() * 2); // 2-3 obstacles
        }
        else if (waveNumber <= 9) {
            // Waves 7-9: Moderate obstacles
            obstacleCount = 3 + Math.floor(this.seededRandom() * 3); // 3-5 obstacles
        }
        else {
            // Waves 10+: Consistent moderate obstacle count
            obstacleCount = 4 + Math.floor(this.seededRandom() * 4); // 4-7 obstacles
        }
        for (let i = 0; i < obstacleCount; i++) {
            const attempts = 20; // Limit attempts to avoid infinite loop
            for (let attempt = 0; attempt < attempts; attempt++) {
                const row = Math.floor(this.seededRandom() * this.GRID_HEIGHT);
                const col = Math.floor(this.seededRandom() * this.GRID_WIDTH);
                // Don't place obstacles on spawn or goal
                if ((row === spawnGrid.row && col === spawnGrid.col) ||
                    (row === goalGrid.row && col === goalGrid.col)) {
                    continue;
                }
                // Don't place obstacles too close to spawn or goal
                const distanceToSpawn = Math.abs(row - spawnGrid.row) + Math.abs(col - spawnGrid.col);
                const distanceToGoal = Math.abs(row - goalGrid.row) + Math.abs(col - goalGrid.col);
                if (distanceToSpawn < 2 || distanceToGoal < 2) {
                    continue;
                }
                // Place obstacle
                const tile = tiles[row]?.[col];
                if (tile && tile.type === TileType.BUILDABLE) {
                    tile.type = TileType.OBSTACLE;
                    break;
                }
            }
        }
    }
    /**
     * Clear all obstacles from the map
     */
    clearObstacles(tiles) {
        for (let row = 0; row < this.GRID_HEIGHT; row++) {
            for (let col = 0; col < this.GRID_WIDTH; col++) {
                const tile = tiles[row]?.[col];
                if (tile && tile.type === TileType.OBSTACLE) {
                    tile.type = TileType.BUILDABLE;
                }
            }
        }
    }
    /**
     * Find path using A* pathfinding algorithm
     */
    findPath(start, goal, tiles) {
        const openSet = [];
        const closedSet = new Set();
        const startNode = {
            position: start,
            gCost: 0,
            hCost: this.calculateHeuristic(start, goal),
            fCost: 0,
            parent: undefined
        };
        startNode.fCost = startNode.gCost + startNode.hCost;
        openSet.push(startNode);
        while (openSet.length > 0) {
            // Find node with lowest fCost
            let currentNode = openSet[0];
            let currentIndex = 0;
            for (let i = 1; i < openSet.length; i++) {
                const node = openSet[i];
                if (node && currentNode && node.fCost < currentNode.fCost) {
                    currentNode = node;
                    currentIndex = i;
                }
            }
            if (!currentNode) {
                break;
            }
            // Remove current node from open set and add to closed set
            openSet.splice(currentIndex, 1);
            closedSet.add(this.gridToString(currentNode.position));
            // Check if we reached the goal
            if (this.gridEquals(currentNode.position, goal)) {
                return this.reconstructPath(currentNode);
            }
            // Check all neighbors
            const neighbors = this.getNeighborsForPathfinding(currentNode.position, tiles);
            for (const neighbor of neighbors) {
                const neighborKey = this.gridToString(neighbor);
                if (closedSet.has(neighborKey)) {
                    continue;
                }
                const gCost = currentNode.gCost + 1;
                const hCost = this.calculateHeuristic(neighbor, goal);
                const fCost = gCost + hCost;
                // Check if this path to neighbor is better
                const existingNode = openSet.find(node => this.gridEquals(node.position, neighbor));
                if (!existingNode) {
                    // Add new node to open set
                    openSet.push({
                        position: neighbor,
                        gCost,
                        hCost,
                        fCost,
                        parent: currentNode
                    });
                }
                else if (gCost < existingNode.gCost) {
                    // Update existing node with better path
                    existingNode.gCost = gCost;
                    existingNode.fCost = fCost;
                    existingNode.parent = currentNode;
                }
            }
        }
        // No path found
        return [];
    }
    /**
     * Get valid neighbors for pathfinding during map generation
     */
    getNeighborsForPathfinding(position, tiles) {
        const neighbors = [];
        const directions = [
            { row: -1, col: 0 }, // Up
            { row: 1, col: 0 }, // Down
            { row: 0, col: -1 }, // Left
            { row: 0, col: 1 } // Right
        ];
        for (const dir of directions) {
            const neighbor = {
                row: position.row + dir.row,
                col: position.col + dir.col
            };
            if (this.isWithinBounds(neighbor)) {
                const tile = tiles[neighbor.row]?.[neighbor.col];
                // Allow movement through buildable tiles and avoid obstacles
                if (tile && tile.type !== TileType.OBSTACLE) {
                    neighbors.push(neighbor);
                }
            }
        }
        return neighbors;
    }
    /**
     * Get valid neighbors for pathfinding
     */
    getNeighbors(position) {
        const neighbors = [];
        const directions = [
            { row: -1, col: 0 }, // Up
            { row: 1, col: 0 }, // Down
            { row: 0, col: -1 }, // Left
            { row: 0, col: 1 } // Right
        ];
        for (const dir of directions) {
            const neighbor = {
                row: position.row + dir.row,
                col: position.col + dir.col
            };
            if (this.isWithinBounds(neighbor) && this.isWalkable(neighbor)) {
                neighbors.push(neighbor);
            }
        }
        return neighbors;
    }
    /**
     * Check if a position is walkable (not an obstacle)
     */
    isWalkable(position) {
        if (!this.map) {
            return true; // During map generation, assume walkable
        }
        const tile = this.map.tiles[position.row]?.[position.col];
        return tile ? tile.type !== TileType.OBSTACLE : true;
    }
    /**
     * Calculate Manhattan distance heuristic
     */
    calculateHeuristic(from, to) {
        return Math.abs(from.row - to.row) + Math.abs(from.col - to.col);
    }
    /**
     * Reconstruct path from goal node back to start
     */
    reconstructPath(goalNode) {
        const path = [];
        let currentNode = goalNode;
        while (currentNode) {
            path.unshift(currentNode.position);
            currentNode = currentNode.parent;
        }
        return path;
    }
    /**
     * Set tile types based on generated path
     */
    setTileTypes(tiles, spawn, goal, path) {
        // Set spawn tile
        const spawnTile = tiles[spawn.row]?.[spawn.col];
        if (spawnTile) {
            spawnTile.type = TileType.SPAWN;
        }
        // Set goal tile
        const goalTile = tiles[goal.row]?.[goal.col];
        if (goalTile) {
            goalTile.type = TileType.GOAL;
        }
        // Set path tiles (excluding spawn and goal)
        for (const pathPos of path) {
            if (!this.gridEquals(pathPos, spawn) && !this.gridEquals(pathPos, goal)) {
                const pathTile = tiles[pathPos.row]?.[pathPos.col];
                if (pathTile) {
                    pathTile.type = TileType.PATH;
                }
            }
        }
    }
    /**
     * Convert grid coordinate to world position (center of tile)
     */
    gridToPosition(gridCoordinate) {
        const tileWidth = this.canvasWidth / this.GRID_WIDTH;
        const tileHeight = this.canvasHeight / this.GRID_HEIGHT;
        return {
            x: (gridCoordinate.col + 0.5) * tileWidth,
            y: (gridCoordinate.row + 0.5) * tileHeight
        };
    }
    /**
     * Convert world position to grid coordinate
     */
    positionToGrid(position) {
        const tileWidth = this.canvasWidth / this.GRID_WIDTH;
        const tileHeight = this.canvasHeight / this.GRID_HEIGHT;
        return {
            row: Math.floor(position.y / tileHeight),
            col: Math.floor(position.x / tileWidth)
        };
    }
    /**
     * Check if two grid coordinates are equal
     */
    gridEquals(a, b) {
        return a.row === b.row && a.col === b.col;
    }
    /**
     * Convert grid coordinate to string for use as map key
     */
    gridToString(grid) {
        return `${grid.row},${grid.col}`;
    }
    setSeed(seed) {
        this.seedValue = seed;
    }
    seededRandom() {
        this.seedValue = (this.seedValue * 9301 + 49297) % 233280;
        return this.seedValue / 233280;
    }
}
//# sourceMappingURL=MapSystem.js.map