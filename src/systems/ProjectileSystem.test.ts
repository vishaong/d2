import { describe, it, expect, beforeEach } from 'vitest';
import { ProjectileSystem } from './ProjectileSystem.js';
import { Projectile, Enemy } from '../types/entities.js';
import { EnemyType } from '../types/core.js';

describe('ProjectileSystem', () => {
  let projectileSystem: ProjectileSystem;
  let mockEnemy: Enemy;
  let mockProjectile: Projectile;

  beforeEach(() => {
    projectileSystem = new ProjectileSystem();

    mockEnemy = {
      id: 'enemy_1',
      type: EnemyType.SCOUT,
      position: { x: 100, y: 100 },
      health: 50,
      maxHealth: 50,
      speed: 1.5,
      goldReward: 10,
      pathIndex: 0,
      statusEffects: [],
    };

    mockProjectile = {
      id: 'projectile_1',
      position: { x: 50, y: 50 },
      target: mockEnemy,
      damage: 15,
      speed: 200,
      source: {
        id: 'tower_1',
        type: 'light' as any,
        position: { row: 1, col: 1 },
        level: 1,
        damage: 15,
        range: 3,
        attackSpeed: 2,
        cost: 50,
        lastAttackTime: 0,
        maxShots: 300,
        shotsRemaining: 300,
        barrelAngle: 0,
      },
    };
  });

  describe('createProjectile', () => {
    it('should add projectile to system', () => {
      projectileSystem.createProjectile(mockProjectile);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(true);
      expect(projectileSystem.getProjectileCount()).toBe(1);
    });
  });

  describe('updateProjectiles', () => {
    it('should move projectile towards target', () => {
      projectileSystem.createProjectile(mockProjectile);
      const initialX = mockProjectile.position.x;
      const initialY = mockProjectile.position.y;

      // No map passed — obstacle check is skipped
      projectileSystem.updateProjectiles([mockEnemy], 0.1);

      expect(mockProjectile.position.x).toBeGreaterThan(initialX);
      expect(mockProjectile.position.y).toBeGreaterThan(initialY);
    });

    it('should remove projectile when target no longer exists', () => {
      projectileSystem.createProjectile(mockProjectile);

      const expired = projectileSystem.updateProjectiles([], 0.1);

      expect(expired).toHaveLength(1);
      expect(expired[0]!.id).toBe(mockProjectile.id);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(false);
    });

    it('should apply damage when projectile hits target', () => {
      mockProjectile.position = { x: 99, y: 99 };
      projectileSystem.createProjectile(mockProjectile);
      const initialHealth = mockEnemy.health;

      const expired = projectileSystem.updateProjectiles([mockEnemy], 0.1);

      expect(expired).toHaveLength(1);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(false);
      expect(mockEnemy.health).toBe(initialHealth - mockProjectile.damage);
    });

    it('should reduce enemy health to 0 when lethal hit', () => {
      mockEnemy.health = 10;
      mockProjectile.position = { x: 99, y: 99 };
      projectileSystem.createProjectile(mockProjectile);

      projectileSystem.updateProjectiles([mockEnemy], 0.1);

      // Damage applied; caller awards gold
      expect(mockEnemy.health).toBe(0);
    });
  });

  describe('checkCollision', () => {
    it('should detect collision when projectile is close to enemy', () => {
      mockProjectile.position = { x: 95, y: 95 };
      expect(projectileSystem.checkCollision(mockProjectile, mockEnemy)).toBe(true);
    });

    it('should not detect collision when projectile is far from enemy', () => {
      mockProjectile.position = { x: 10, y: 10 };
      expect(projectileSystem.checkCollision(mockProjectile, mockEnemy)).toBe(false);
    });
  });

  describe('removeProjectile', () => {
    it('should remove projectile from system', () => {
      projectileSystem.createProjectile(mockProjectile);
      const removed = projectileSystem.removeProjectile(mockProjectile.id);
      expect(removed).toBe(mockProjectile);
      expect(projectileSystem.hasProjectile(mockProjectile.id)).toBe(false);
    });

    it('should return undefined for non-existent projectile', () => {
      expect(projectileSystem.removeProjectile('non_existent')).toBeUndefined();
    });
  });

  describe('getAllProjectiles', () => {
    it('should return all projectiles in system', () => {
      const p2 = { ...mockProjectile, id: 'projectile_2' };
      projectileSystem.createProjectile(mockProjectile);
      projectileSystem.createProjectile(p2);
      const all = projectileSystem.getAllProjectiles();
      expect(all).toHaveLength(2);
      expect(all.map(p => p.id)).toContain(mockProjectile.id);
      expect(all.map(p => p.id)).toContain(p2.id);
    });
  });

  describe('clear', () => {
    it('should remove all projectiles from system', () => {
      projectileSystem.createProjectile(mockProjectile);
      projectileSystem.createProjectile({ ...mockProjectile, id: 'projectile_2' });
      projectileSystem.clear();
      expect(projectileSystem.getProjectileCount()).toBe(0);
    });
  });
});
