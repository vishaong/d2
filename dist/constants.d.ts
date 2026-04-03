export declare const CANVAS_WIDTH = 750;
export declare const CANVAS_HEIGHT = 500;
export declare const GRID_WIDTH = 15;
export declare const GRID_HEIGHT = 10;
export declare const TILE_WIDTH: number;
export declare const TILE_HEIGHT: number;
export declare const PROJECTILE_SPEED = 200;
export declare const PROJECTILE_COLLISION_RADIUS = 10;
export declare const ENEMY_SPEED_SCALE = 100;
export declare const ENEMY_PATH_THRESHOLD = 5;
export declare const ENEMY_GOAL_THRESHOLD = 10;
export declare const BARREL_CONFIG: {
    readonly light: {
        readonly length: 22;
        readonly width: 3;
    };
    readonly medium: {
        readonly length: 25;
        readonly width: 4;
    };
    readonly heavy: {
        readonly length: 28;
        readonly width: 6;
    };
};
export declare const TOWER_VISUAL: {
    readonly light: {
        readonly color: "#f39c12";
        readonly size: 12;
    };
    readonly medium: {
        readonly color: "#e67e22";
        readonly size: 15;
    };
    readonly heavy: {
        readonly color: "#d35400";
        readonly size: 18;
    };
};
export declare const ENEMY_VISUAL: {
    readonly scout: {
        readonly color: "#3498db";
        readonly size: 6;
    };
    readonly soldier: {
        readonly color: "#e67e22";
        readonly size: 8;
    };
    readonly tank: {
        readonly color: "#e74c3c";
        readonly size: 12;
    };
};
export declare const PROJECTILE_VISUAL: {
    readonly light: {
        readonly color: "#f39c12";
        readonly border: "#e67e22";
        readonly size: 2;
        readonly trail: "rgba(243,156,18,0.3)";
    };
    readonly medium: {
        readonly color: "#3498db";
        readonly border: "#2980b9";
        readonly size: 3;
        readonly trail: "rgba(52,152,219,0.3)";
    };
    readonly heavy: {
        readonly color: "#e74c3c";
        readonly border: "#c0392b";
        readonly size: 4;
        readonly trail: "rgba(231,76,60,0.3)";
    };
};
export declare const GAUGE_WIDTH = 20;
export declare const GAUGE_HEIGHT = 2;
export declare const GAUGE_SPACING = 1;
export declare const GAUGE_SEGMENTS = 5;
export declare const GAUGE_Y_OFFSET = 25;
export declare const MIN_PATH_LENGTH = 20;
export declare const MAX_MAP_GEN_ATTEMPTS = 10;
export declare const MAP_CHANGE_WAVES: readonly [4, 7, 10];
export declare const MAP_CHANGE_INTERVAL_AFTER = 10;
export declare const MAP_CHANGE_INTERVAL = 5;
export declare const STARTING_GOLD = 300;
export declare const STARTING_LIVES = 20;
export declare const VICTORY_WAVE = 20;
//# sourceMappingURL=constants.d.ts.map