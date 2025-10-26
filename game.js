// Game Constants
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 800;
const TILE_SIZE = 32;
const FPS = 60;

// Realistic Physics Constants
const GRAVITY = 0.5;
const FRICTION = 0.85;
const BOUNCE = 0.3;

// Colors - More realistic palette
const COLORS = {
    BLACK: '#000000',
    WHITE: '#ffffff',
    RED: '#ff0000',
    GREEN: '#00ff00',
    BLUE: '#0000ff',
    YELLOW: '#ffff00',
    BROWN: '#8b4513',
    GRAY: '#808080',
    DARK_GRAY: '#404040',
    ORANGE: '#ffa500',
    PURPLE: '#800080',
    DARK_RED: '#8b0000',
    DARK_BLUE: '#000080',
    DARK_GREEN: '#006400',
    // Realistic colors
    SKIN: '#fdbcb4',
    BLOOD: '#8b0000',
    DIRT: '#8b7355',
    GRASS: '#228b22',
    STONE: '#696969',
    METAL: '#2f4f4f',
    WOOD: '#8b4513',
    ZOMBIE_SKIN: '#4a4a4a',
    ZOMBIE_BLOOD: '#660000',
    FIRE: '#ff4500',
    SMOKE: '#696969',
    WATER: '#1e90ff',
    SAND: '#f4a460'
};

// Game States
const GameState = {
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'game_over',
    CRAFTING: 'crafting'
};

// Item Types
const ItemType = {
    WOOD: 'wood',
    STONE: 'stone',
    METAL: 'metal',
    CLOTH: 'cloth',
    FOOD: 'food',
    WATER: 'water'
};

// Weapon Types
const WeaponType = {
    FISTS: 'fists',
    STICK: 'stick',
    STONE_AXE: 'stone_axe',
    METAL_SWORD: 'metal_sword',
    BOW: 'bow',
    GUN: 'gun'
};

// Item Class
class Item {
    constructor(type, count = 1) {
        this.type = type;
        this.count = count;
        this.color = this.getColor();
    }
    
    getColor() {
        const colors = {
            [ItemType.WOOD]: COLORS.BROWN,
            [ItemType.STONE]: COLORS.GRAY,
            [ItemType.METAL]: COLORS.DARK_GRAY,
            [ItemType.CLOTH]: COLORS.PURPLE,
            [ItemType.FOOD]: COLORS.ORANGE,
            [ItemType.WATER]: COLORS.BLUE
        };
        return colors[this.type] || COLORS.WHITE;
    }
}

// Weapon Class
class Weapon {
    constructor(type, damage, range, durability = 100) {
        this.type = type;
        this.damage = damage;
        this.range = range;
        this.durability = durability;
        this.maxDurability = durability;
        this.color = this.getColor();
    }
    
    getColor() {
        const colors = {
            [WeaponType.FISTS]: COLORS.WHITE,
            [WeaponType.STICK]: COLORS.BROWN,
            [WeaponType.STONE_AXE]: COLORS.GRAY,
            [WeaponType.METAL_SWORD]: COLORS.DARK_GRAY,
            [WeaponType.BOW]: COLORS.BROWN,
            [WeaponType.GUN]: COLORS.DARK_GRAY
        };
        return colors[this.type] || COLORS.WHITE;
    }
    
    use() {
        this.durability -= 1;
        return this.durability > 0;
    }
}

// Player Class - Enhanced with realistic physics
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0; // velocity x
        this.vy = 0; // velocity y
        this.health = 100;
        this.maxHealth = 100;
        this.hunger = 100;
        this.thirst = 100;
        this.stamina = 100;
        this.inventory = [];
        this.weapon = new Weapon(WeaponType.FISTS, 5, 20);
        this.radius = 15;
        this.speed = 3;
        this.maxSpeed = 5;
        this.lastAttack = 0;
        this.attackCooldown = 500; // milliseconds
        this.isRunning = false;
        this.isMoving = false;
        this.angle = 0; // facing direction
        this.bloodSplatter = []; // blood effects
        this.lastFootstep = 0;
        this.footstepCooldown = 300;
    }
    
    move(dx, dy, worldWidth, worldHeight) {
        // Realistic movement with momentum
        this.isMoving = Math.abs(dx) > 0 || Math.abs(dy) > 0;
        
        if (this.isMoving) {
            this.angle = Math.atan2(dy, dx);
            
            // Check if running (Shift key)
            const currentSpeed = this.isRunning ? this.maxSpeed : this.speed;
            
            // Apply movement with momentum
            this.vx += dx * 0.3;
            this.vy += dy * 0.3;
            
            // Limit speed
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > currentSpeed) {
                this.vx = (this.vx / speed) * currentSpeed;
                this.vy = (this.vy / speed) * currentSpeed;
            }
            
            // Consume stamina when running
            if (this.isRunning && this.stamina > 0) {
                this.stamina -= 0.5;
            }
        } else {
            // Apply friction when not moving
            this.vx *= FRICTION;
            this.vy *= FRICTION;
        }
        
        // Update position
        this.x += this.vx;
        this.y += this.vy;
        
        // Keep within world bounds
        this.x = Math.max(this.radius, Math.min(worldWidth - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(worldHeight - this.radius, this.y));
        
        // Regenerate stamina when not running
        if (!this.isRunning && this.stamina < 100) {
            this.stamina += 0.2;
        }
        
        // Footstep sounds
        if (this.isMoving && Date.now() - this.lastFootstep > this.footstepCooldown) {
            this.lastFootstep = Date.now();
            this.createFootstepEffect();
        }
    }
    
    createFootstepEffect() {
        // Create dust particles for footsteps
        for (let i = 0; i < 3; i++) {
            this.bloodSplatter.push({
                x: this.x + (Math.random() - 0.5) * 20,
                y: this.y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 30,
                color: COLORS.DIRT
            });
        }
    }
    
    addItem(item) {
        const existingItem = this.inventory.find(invItem => invItem.type === item.type);
        if (existingItem) {
            existingItem.count += item.count;
        } else {
            this.inventory.push(item);
        }
    }
    
    removeItem(itemType, count = 1) {
        const itemIndex = this.inventory.findIndex(invItem => invItem.type === itemType);
        if (itemIndex !== -1) {
            const item = this.inventory[itemIndex];
            if (item.count >= count) {
                item.count -= count;
                if (item.count <= 0) {
                    this.inventory.splice(itemIndex, 1);
                }
                return true;
            }
        }
        return false;
    }
    
    getItemCount(itemType) {
        const item = this.inventory.find(invItem => invItem.type === itemType);
        return item ? item.count : 0;
    }
    
    attack(currentTime) {
        if (currentTime - this.lastAttack >= this.attackCooldown) {
            this.lastAttack = currentTime;
            return this.weapon.use();
        }
        return false;
    }
    
    takeDamage(damage) {
        this.health = Math.max(0, this.health - damage);
        
        // Create blood splatter effect
        this.createBloodSplatter();
        
        // Screen shake effect
        this.screenShake = 10;
    }
    
    createBloodSplatter() {
        for (let i = 0; i < 8; i++) {
            this.bloodSplatter.push({
                x: this.x + (Math.random() - 0.5) * 30,
                y: this.y + (Math.random() - 0.5) * 30,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 60,
                color: COLORS.BLOOD
            });
        }
    }
    
    heal(amount) {
        this.health = Math.min(this.maxHealth, this.health + amount);
    }
    
    eat(amount) {
        this.hunger = Math.min(100, this.hunger + amount);
    }
    
    drink(amount) {
        this.thirst = Math.min(100, this.thirst + amount);
    }
}

// Zombie Class - Enhanced with realistic AI
class Zombie {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.health = 30;
        this.maxHealth = 30;
        this.speed = 1.5;
        this.damage = 15;
        this.radius = 12;
        this.lastAttack = 0;
        this.attackCooldown = 1000;
        this.isAlive = true;
        this.angle = 0;
        this.aggression = Math.random() * 0.5 + 0.5; // 0.5 to 1.0
        this.detectionRange = 150;
        this.attackRange = 25;
        this.lastGrowl = 0;
        this.growlCooldown = 3000;
        this.bloodSplatter = [];
        this.isStunned = false;
        this.stunTime = 0;
        this.zombieType = Math.random() < 0.3 ? 'fast' : 'normal';
        
        // Adjust stats based on type
        if (this.zombieType === 'fast') {
            this.speed *= 1.5;
            this.health *= 0.7;
            this.damage *= 0.8;
        }
    }
    
    update(player, currentTime) {
        if (!this.isAlive) return;
        
        // Update stun state
        if (this.isStunned && currentTime > this.stunTime) {
            this.isStunned = false;
        }
        
        if (this.isStunned) return;
        
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Detection and movement AI
        if (distance < this.detectionRange) {
            this.angle = Math.atan2(dy, dx);
            
            // Move towards player with realistic physics
            const moveX = (dx / distance) * this.speed * this.aggression;
            const moveY = (dy / distance) * this.speed * this.aggression;
            
            this.vx += moveX * 0.1;
            this.vy += moveY * 0.1;
            
            // Apply friction
            this.vx *= 0.9;
            this.vy *= 0.9;
            
            this.x += this.vx;
            this.y += this.vy;
            
            // Random growling
            if (distance < 100 && currentTime - this.lastGrowl > this.growlCooldown) {
                this.lastGrowl = currentTime;
                this.createGrowlEffect();
            }
        }
        
        // Attack if close enough
        if (distance < this.attackRange && currentTime - this.lastAttack >= this.attackCooldown) {
            player.takeDamage(this.damage);
            this.lastAttack = currentTime;
            this.createAttackEffect();
        }
        
        // Update blood splatter
        this.updateBloodSplatter();
    }
    
    createGrowlEffect() {
        // Create sound wave effect
        for (let i = 0; i < 5; i++) {
            this.bloodSplatter.push({
                x: this.x + (Math.random() - 0.5) * 40,
                y: this.y + (Math.random() - 0.5) * 40,
                vx: (Math.random() - 0.5) * 1,
                vy: (Math.random() - 0.5) * 1,
                life: 45,
                color: COLORS.SMOKE
            });
        }
    }
    
    createAttackEffect() {
        // Create blood splatter on attack
        for (let i = 0; i < 6; i++) {
            this.bloodSplatter.push({
                x: this.x + (Math.random() - 0.5) * 20,
                y: this.y + (Math.random() - 0.5) * 20,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                life: 40,
                color: COLORS.ZOMBIE_BLOOD
            });
        }
    }
    
    updateBloodSplatter() {
        this.bloodSplatter = this.bloodSplatter.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.vx *= 0.98;
            particle.vy *= 0.98;
            particle.life--;
            return particle.life > 0;
        });
    }
    
    takeDamage(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.isAlive = false;
        }
    }
}

// Resource Node Class
class ResourceNode {
    constructor(x, y, itemType, count, respawnTime = 30000) {
        this.x = x;
        this.y = y;
        this.itemType = itemType;
        this.count = count;
        this.maxCount = count;
        this.respawnTime = respawnTime;
        this.lastHarvested = 0;
        this.radius = 20;
        this.color = this.getColor();
    }
    
    getColor() {
        const colors = {
            [ItemType.WOOD]: '#654321',
            [ItemType.STONE]: '#696969',
            [ItemType.METAL]: '#2f4f4f',
            [ItemType.CLOTH]: '#4b0082',
            [ItemType.FOOD]: '#ff8c00',
            [ItemType.WATER]: '#00bfff'
        };
        return colors[this.itemType] || COLORS.WHITE;
    }
    
    canHarvest(currentTime) {
        return currentTime - this.lastHarvested >= this.respawnTime;
    }
    
    harvest(currentTime) {
        if (this.canHarvest(currentTime)) {
            this.lastHarvested = currentTime;
            return new Item(this.itemType, this.count);
        }
        return null;
    }
}

// Particle Class
class Particle {
    constructor(x, y, color, life = 30) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.life = life;
        this.maxLife = life;
        this.vx = (Math.random() - 0.5) * 4;
        this.vy = (Math.random() - 0.5) * 4;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        this.vx *= 0.98;
        this.vy *= 0.98;
    }
    
    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Main Game Class
class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.state = GameState.PLAYING;
        this.worldWidth = CANVAS_WIDTH * 2;
        this.worldHeight = CANVAS_HEIGHT * 2;
        this.cameraX = 0;
        this.cameraY = 0;
        
        // Keyboard state
        this.keys = {
            w: false, a: false, s: false, d: false,
            ArrowUp: false, ArrowLeft: false, ArrowDown: false, ArrowRight: false
        };
        
        // Time system
        this.gameTime = 0;
        this.dayLength = 60000; // 60 seconds per day
        this.nightStart = 0.7; // Night starts at 70% of day
        
        // Game objects
        this.player = new Player(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        this.zombies = [];
        this.resources = [];
        this.particles = [];
        
        // Crafting recipes
        this.recipes = {
            [WeaponType.STICK]: { [ItemType.WOOD]: 2 },
            [WeaponType.STONE_AXE]: { [ItemType.WOOD]: 3, [ItemType.STONE]: 2 },
            [WeaponType.METAL_SWORD]: { [ItemType.METAL]: 4, [ItemType.WOOD]: 2 },
            [WeaponType.BOW]: { [ItemType.WOOD]: 4, [ItemType.CLOTH]: 2 },
            [WeaponType.GUN]: { [ItemType.METAL]: 6, [ItemType.WOOD]: 3 }
        };
        
        this.generateResources();
        this.spawnInitialZombies();
        this.setupEventListeners();
        this.updateUI();
    }
    
    generateResources() {
        for (let i = 0; i < 50; i++) {
            const x = Math.random() * (this.worldWidth - 100) + 50;
            const y = Math.random() * (this.worldHeight - 100) + 50;
            const itemType = Object.values(ItemType)[Math.floor(Math.random() * Object.values(ItemType).length)];
            const count = Math.floor(Math.random() * 5) + 1;
            this.resources.push(new ResourceNode(x, y, itemType, count));
        }
    }
    
    spawnInitialZombies() {
        for (let i = 0; i < 3; i++) {
            const x = Math.random() * (this.worldWidth - 200) + 100;
            const y = Math.random() * (this.worldHeight - 200) + 100;
            this.zombies.push(new Zombie(x, y));
        }
    }
    
    spawnZombie() {
        const side = Math.floor(Math.random() * 4);
        let x, y;
        
        if (side === 0) { // Top
            x = Math.random() * CANVAS_WIDTH;
            y = -50;
        } else if (side === 1) { // Right
            x = CANVAS_WIDTH + 50;
            y = Math.random() * CANVAS_HEIGHT;
        } else if (side === 2) { // Bottom
            x = Math.random() * CANVAS_WIDTH;
            y = CANVAS_HEIGHT + 50;
        } else { // Left
            x = -50;
            y = Math.random() * CANVAS_HEIGHT;
        }
        
        const worldX = this.cameraX + x;
        const worldY = this.cameraY + y;
        this.zombies.push(new Zombie(worldX, worldY));
    }
    
    updateCamera() {
        this.cameraX = this.player.x - CANVAS_WIDTH / 2;
        this.cameraY = this.player.y - CANVAS_HEIGHT / 2;
        
        this.cameraX = Math.max(0, Math.min(this.worldWidth - CANVAS_WIDTH, this.cameraX));
        this.cameraY = Math.max(0, Math.min(this.worldHeight - CANVAS_HEIGHT, this.cameraY));
    }
    
    isNight() {
        const dayProgress = (this.gameTime % this.dayLength) / this.dayLength;
        return dayProgress > this.nightStart;
    }
    
    getTimeOfDay() {
        const dayProgress = (this.gameTime % this.dayLength) / this.dayLength;
        if (dayProgress < 0.25) return "Dawn";
        if (dayProgress < 0.5) return "Morning";
        if (dayProgress < 0.7) return "Afternoon";
        if (dayProgress < 0.9) return "Evening";
        return "Night";
    }
    
    worldToScreen(worldX, worldY) {
        return {
            x: worldX - this.cameraX,
            y: worldY - this.cameraY
        };
    }
    
    screenToWorld(screenX, screenY) {
        return {
            x: screenX + this.cameraX,
            y: screenY + this.cameraY
        };
    }
    
    setupEventListeners() {
        // Keyboard events
        document.addEventListener('keydown', (e) => {
            // Movement keys
            if (this.keys.hasOwnProperty(e.key)) {
                this.keys[e.key] = true;
            }
            
            // Special keys
            if (e.key === 'Escape') {
                if (this.state === GameState.PLAYING) {
                    this.state = GameState.PAUSED;
                } else if (this.state === GameState.PAUSED) {
                    this.state = GameState.PLAYING;
                } else if (this.state === GameState.CRAFTING) {
                    this.state = GameState.PLAYING;
                }
            }
            
            if (e.key === 'c' && this.state === GameState.PLAYING) {
                this.state = GameState.CRAFTING;
                this.updateCraftingUI();
            }
            
            if (e.key === 'r' && this.state === GameState.GAME_OVER) {
                this.restartGame();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (this.keys.hasOwnProperty(e.key)) {
                this.keys[e.key] = false;
            }
        });
        
        // Mouse events
        this.canvas.addEventListener('click', (e) => {
            if (this.state === GameState.PLAYING) {
                this.handleAttack();
            } else if (this.state === GameState.CRAFTING) {
                this.handleCraftingClick(e);
            }
        });
        
        // Crafting menu clicks
        document.querySelectorAll('.weapon-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const weaponType = e.currentTarget.dataset.weapon;
                this.craftWeapon(weaponType);
            });
        });
    }
    
    handleAttack() {
        const currentTime = Date.now();
        if (this.player.attack(currentTime)) {
            // Find closest zombie in range
            let closestZombie = null;
            let closestDistance = Infinity;
            
            this.zombies.forEach(zombie => {
                if (zombie.isAlive) {
                    const distance = Math.sqrt(
                        Math.pow(zombie.x - this.player.x, 2) + 
                        Math.pow(zombie.y - this.player.y, 2)
                    );
                    if (distance <= this.player.weapon.range && distance < closestDistance) {
                        closestZombie = zombie;
                        closestDistance = distance;
                    }
                }
            });
            
            if (closestZombie) {
                closestZombie.takeDamage(this.player.weapon.damage);
                this.addDamageParticle(closestZombie.x, closestZombie.y);
            }
        }
    }
    
    handleCraftingClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Convert screen coordinates to world coordinates for resource harvesting
        const worldPos = this.screenToWorld(x, y);
        this.harvestResource(worldPos.x, worldPos.y);
    }
    
    harvestResource(x, y) {
        this.resources.forEach(resource => {
            const distance = Math.sqrt(
                Math.pow(resource.x - x, 2) + Math.pow(resource.y - y, 2)
            );
            if (distance < resource.radius) {
                const item = resource.harvest(Date.now());
                if (item) {
                    this.player.addItem(item);
                    this.updateUI();
                }
            }
        });
    }
    
    craftWeapon(weaponType) {
        if (weaponType === WeaponType.FISTS) return;
        
        if (this.recipes[weaponType]) {
            const recipe = this.recipes[weaponType];
            let canCraft = true;
            
            // Check if player has all required materials
            for (const [itemType, requiredCount] of Object.entries(recipe)) {
                if (this.player.getItemCount(itemType) < requiredCount) {
                    canCraft = false;
                    break;
                }
            }
            
            if (canCraft) {
                // Remove materials
                for (const [itemType, requiredCount] of Object.entries(recipe)) {
                    this.player.removeItem(itemType, requiredCount);
                }
                
                // Create weapon
                const weaponStats = {
                    [WeaponType.STICK]: [8, 30, 50],
                    [WeaponType.STONE_AXE]: [15, 25, 80],
                    [WeaponType.METAL_SWORD]: [25, 35, 100],
                    [WeaponType.BOW]: [20, 60, 70],
                    [WeaponType.GUN]: [40, 100, 60]
                };
                
                const [damage, range, durability] = weaponStats[weaponType];
                this.player.weapon = new Weapon(weaponType, damage, range, durability);
                this.updateUI();
                this.updateCraftingUI();
            }
        }
    }
    
    addDamageParticle(x, y) {
        this.particles.push(new Particle(x, y, COLORS.RED));
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.life > 0;
        });
    }
    
    restartGame() {
        this.player = new Player(CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        this.zombies = [];
        this.particles = [];
        this.gameTime = 0;
        this.state = GameState.PLAYING;
        this.spawnInitialZombies();
        this.updateUI();
    }
    
    update() {
        if (this.state !== GameState.PLAYING) return;
        
        this.gameTime = Date.now();
        
        // Update player movement
        this.handlePlayerMovement();
        this.updateCamera();
        
        // Update zombies
        this.zombies = this.zombies.filter(zombie => {
            zombie.update(this.player, this.gameTime);
            return zombie.isAlive;
        });
        
        // Spawn zombies (more at night)
        const spawnRate = this.isNight() ? 2000 : 5000; // milliseconds
        if (this.gameTime % spawnRate < 16) {
            this.spawnZombie();
        }
        
        // Update resources
        this.resources.forEach(resource => {
            if (resource.canHarvest(this.gameTime)) {
                const distance = Math.sqrt(
                    Math.pow(resource.x - this.player.x, 2) + 
                    Math.pow(resource.y - this.player.y, 2)
                );
                if (distance < resource.radius) {
                    const item = resource.harvest(this.gameTime);
                    if (item) {
                        this.player.addItem(item);
                        this.updateUI();
                    }
                }
            }
        });
        
        // Update particles
        this.updateParticles();
        
        // Check game over
        if (this.player.health <= 0) {
            this.state = GameState.GAME_OVER;
            this.updateGameOverUI();
        }
    }
    
    handlePlayerMovement() {
        let dx = 0, dy = 0;
        if (this.keys.w || this.keys.ArrowUp) dy = -this.player.speed;
        if (this.keys.s || this.keys.ArrowDown) dy = this.player.speed;
        if (this.keys.a || this.keys.ArrowLeft) dx = -this.player.speed;
        if (this.keys.d || this.keys.ArrowRight) dx = this.player.speed;
        
        if (dx !== 0 || dy !== 0) {
            this.player.move(dx, dy, this.worldWidth, this.worldHeight);
        }
    }
    
    render() {
        // Clear canvas
        this.ctx.fillStyle = this.isNight() ? '#141428' : '#2d5016';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        if (this.state === GameState.PLAYING) {
            this.renderGame();
        } else if (this.state === GameState.PAUSED) {
            this.renderGame();
            this.renderPauseOverlay();
        } else if (this.state === GameState.CRAFTING) {
            this.renderGame();
            this.renderCraftingOverlay();
        } else if (this.state === GameState.GAME_OVER) {
            this.renderGameOver();
        }
    }
    
    renderGame() {
        // Render resources
        this.resources.forEach(resource => {
            const screenPos = this.worldToScreen(resource.x, resource.y);
            if (screenPos.x >= -50 && screenPos.x <= CANVAS_WIDTH + 50 && 
                screenPos.y >= -50 && screenPos.y <= CANVAS_HEIGHT + 50) {
                
                this.ctx.fillStyle = resource.color;
                this.ctx.beginPath();
                this.ctx.arc(screenPos.x, screenPos.y, 8, 0, Math.PI * 2);
                this.ctx.fill();
                
                if (resource.canHarvest(Date.now())) {
                    this.ctx.strokeStyle = COLORS.WHITE;
                    this.ctx.lineWidth = 2;
                    this.ctx.beginPath();
                    this.ctx.arc(screenPos.x, screenPos.y, 8, 0, Math.PI * 2);
                    this.ctx.stroke();
                }
            }
        });
        
        // Render zombies
        this.zombies.forEach(zombie => {
            if (zombie.isAlive) {
                const screenPos = this.worldToScreen(zombie.x, zombie.y);
                if (screenPos.x >= -50 && screenPos.x <= CANVAS_WIDTH + 50 && 
                    screenPos.y >= -50 && screenPos.y <= CANVAS_HEIGHT + 50) {
                    
                    // Zombie body
                    this.ctx.fillStyle = COLORS.DARK_RED;
                    this.ctx.beginPath();
                    this.ctx.arc(screenPos.x, screenPos.y, zombie.radius, 0, Math.PI * 2);
                    this.ctx.fill();
                    
                    // Health bar
                    const healthWidth = 20;
                    const healthHeight = 4;
                    const healthX = screenPos.x - healthWidth / 2;
                    const healthY = screenPos.y - zombie.radius - 10;
                    
                    this.ctx.fillStyle = COLORS.RED;
                    this.ctx.fillRect(healthX, healthY, healthWidth, healthHeight);
                    
                    this.ctx.fillStyle = COLORS.GREEN;
                    this.ctx.fillRect(healthX, healthY, 
                        healthWidth * (zombie.health / zombie.maxHealth), healthHeight);
                }
            }
        });
        
        // Render player
        const playerScreenPos = this.worldToScreen(this.player.x, this.player.y);
        this.ctx.fillStyle = COLORS.BLUE;
        this.ctx.beginPath();
        this.ctx.arc(playerScreenPos.x, playerScreenPos.y, this.player.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Render weapon
        if (this.player.weapon.type !== WeaponType.FISTS) {
            const weaponX = playerScreenPos.x + 20;
            const weaponY = playerScreenPos.y;
            this.ctx.fillStyle = this.player.weapon.color;
            this.ctx.fillRect(weaponX, weaponY - 2, 15, 4);
        }
        
        // Render particles
        this.particles.forEach(particle => {
            const screenPos = this.worldToScreen(particle.x, particle.y);
            particle.draw(this.ctx);
        });
    }
    
    renderPauseOverlay() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        this.ctx.fillStyle = COLORS.WHITE;
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        
        this.ctx.font = '18px Arial';
        this.ctx.fillText('Press ESC to resume', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
    }
    
    renderCraftingOverlay() {
        // This is handled by CSS, but we can add some visual effects here
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    
    renderGameOver() {
        this.ctx.fillStyle = COLORS.BLACK;
        this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        this.ctx.fillStyle = COLORS.RED;
        this.ctx.font = '48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 50);
        
        this.ctx.fillStyle = COLORS.WHITE;
        this.ctx.font = '24px Arial';
        this.ctx.fillText(`Zombies Defeated: ${this.zombies.length}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        
        this.ctx.font = '18px Arial';
        this.ctx.fillText('Press R to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
    }
    
    updateUI() {
        // Update health bar
        const healthFill = document.getElementById('healthFill');
        const healthText = document.getElementById('healthText');
        const healthPercent = (this.player.health / this.player.maxHealth) * 100;
        
        healthFill.style.width = `${healthPercent}%`;
        healthText.textContent = `Health: ${this.player.health}/${this.player.maxHealth}`;
        
        // Update time display
        const timeText = document.getElementById('timeText');
        timeText.textContent = `Time: ${this.getTimeOfDay()}`;
        
        // Update weapon info
        const weaponText = document.getElementById('weaponText');
        weaponText.textContent = `Weapon: ${this.player.weapon.type.replace('_', ' ').toUpperCase()} (Dmg: ${this.player.weapon.damage})`;
        
        // Update inventory
        const inventoryItems = document.getElementById('inventoryItems');
        inventoryItems.innerHTML = '';
        
        this.player.inventory.slice(0, 10).forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'inventory-item';
            itemDiv.innerHTML = `
                <span>${item.type.toUpperCase()}</span>
                <span class="item-count">${item.count}</span>
            `;
            inventoryItems.appendChild(itemDiv);
        });
    }
    
    updateCraftingUI() {
        document.querySelectorAll('.weapon-item').forEach(item => {
            const weaponType = item.dataset.weapon;
            const canCraft = this.canCraftWeapon(weaponType);
            
            item.classList.remove('craftable', 'crafted');
            if (canCraft) {
                item.classList.add('craftable');
            }
            if (this.player.weapon.type === weaponType) {
                item.classList.add('crafted');
            }
        });
    }
    
    canCraftWeapon(weaponType) {
        if (weaponType === WeaponType.FISTS) return false;
        
        if (this.recipes[weaponType]) {
            const recipe = this.recipes[weaponType];
            for (const [itemType, requiredCount] of Object.entries(recipe)) {
                if (this.player.getItemCount(itemType) < requiredCount) {
                    return false;
                }
            }
            return true;
        }
        return false;
    }
    
    updateGameOverUI() {
        const gameOverStats = document.getElementById('gameOverStats');
        gameOverStats.textContent = `Zombies Defeated: ${this.zombies.length}`;
    }
    
    gameLoop() {
        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    start() {
        this.gameLoop();
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const game = new Game();
    game.start();
});
