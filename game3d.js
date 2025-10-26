// 3D Zombie Survival Game using Three.js
class Game3D {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.world = null; // Cannon.js physics world
        this.clock = new THREE.Clock();
        
        // Game state
        this.state = 'playing';
        this.gameTime = 0;
        this.dayLength = 60000;
        this.nightStart = 0.7;
        
        // Game objects
        this.player = null;
        this.zombies = [];
        this.resources = [];
        this.particles = [];
        this.weapons = [];
        this.zombieCorpses = [];
        this.playerHouse = null;
        this.craftingTable = null;
        this.craftingRecipes = {};
        
        // Controls
        this.keys = {};
        this.mouse = { x: 0, y: 0 };
        this.isPointerLocked = false;
        
        // Physics
        this.physicsBodies = new Map();
        
        // Lighting
        this.ambientLight = null;
        this.directionalLight = null;
        this.pointLights = [];
        
        this.init();
    }
    
    init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.createLights();
        this.createPhysics();
        this.createPlayer();
        this.createPlayerHouse();
        this.createEnvironment();
        this.setupCraftingRecipes();
        this.createUI();
        this.setupControls();
        this.animate();
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x87CEEB, 50, 200);
    }
    
    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 10, 0);
    }
    
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            alpha: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.setClearColor(0x87CEEB, 1);
        
        document.getElementById('gameCanvas').appendChild(this.renderer.domElement);
    }
    
    createLights() {
        // Ambient light
        this.ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(this.ambientLight);
        
        // Directional light (sun)
        this.directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        this.directionalLight.position.set(50, 50, 50);
        this.directionalLight.castShadow = true;
        this.directionalLight.shadow.mapSize.width = 2048;
        this.directionalLight.shadow.mapSize.height = 2048;
        this.directionalLight.shadow.camera.near = 0.5;
        this.directionalLight.shadow.camera.far = 500;
        this.directionalLight.shadow.camera.left = -100;
        this.directionalLight.shadow.camera.right = 100;
        this.directionalLight.shadow.camera.top = 100;
        this.directionalLight.shadow.camera.bottom = -100;
        this.scene.add(this.directionalLight);
        
        // Point lights for atmosphere
        for (let i = 0; i < 5; i++) {
            const pointLight = new THREE.PointLight(0xffaa00, 0.5, 30);
            pointLight.position.set(
                (Math.random() - 0.5) * 200,
                5,
                (Math.random() - 0.5) * 200
            );
            this.scene.add(pointLight);
            this.pointLights.push(pointLight);
        }
    }
    
    createPhysics() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -9.82, 0);
        this.world.broadphase = new CANNON.NaiveBroadphase();
        this.world.solver.iterations = 10;
    }
    
    createPlayer() {
        // Player geometry
        const playerGeometry = new THREE.CapsuleGeometry(0.5, 1.5, 4, 8);
        const playerMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x4a90e2,
            transparent: true,
            opacity: 0.9
        });
        
        this.player = new THREE.Mesh(playerGeometry, playerMaterial);
        this.player.position.set(0, 2, 0);
        this.player.castShadow = true;
        this.scene.add(this.player);
        
        // Player physics body
        const playerShape = new CANNON.Capsule(0.5, 1.5);
        const playerBody = new CANNON.Body({ mass: 1 });
        playerBody.addShape(playerShape);
        playerBody.position.set(0, 2, 0);
        playerBody.material = new CANNON.Material('player');
        this.world.addBody(playerBody);
        this.physicsBodies.set(this.player, playerBody);
        
        // Player properties
        this.player.userData = {
            health: 100,
            maxHealth: 100,
            speed: 5,
            isRunning: false,
            weapon: 'fists',
            inventory: [],
            zombieParts: {
                bones: 0,
                flesh: 0,
                teeth: 0,
                claws: 0,
                blood: 0
            },
            isNearCraftingTable: false
        };
    }
    
    createEnvironment() {
        // Ground
        const groundGeometry = new THREE.PlaneGeometry(200, 200);
        const groundMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x228b22,
            transparent: true,
            opacity: 0.8
        });
        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
        
        // Ground physics
        const groundShape = new CANNON.Plane();
        const groundBody = new CANNON.Body({ mass: 0 });
        groundBody.addShape(groundShape);
        groundBody.quaternion.setFromAxisAngle(new CANNON.Vec3(1, 0, 0), -Math.PI / 2);
        this.world.addBody(groundBody);
        
        // Trees
        this.createTrees();
        
        // Buildings
        this.createBuildings();
        
        // Resource nodes
        this.createResourceNodes();
    }
    
    createTrees() {
        for (let i = 0; i < 50; i++) {
            const tree = this.createTree();
            tree.position.set(
                (Math.random() - 0.5) * 180,
                0,
                (Math.random() - 0.5) * 180
            );
            this.scene.add(tree);
        }
    }
    
    createTree() {
        const treeGroup = new THREE.Group();
        
        // Trunk
        const trunkGeometry = new THREE.CylinderGeometry(0.3, 0.5, 4, 8);
        const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 2;
        trunk.castShadow = true;
        treeGroup.add(trunk);
        
        // Leaves
        const leavesGeometry = new THREE.SphereGeometry(2, 8, 6);
        const leavesMaterial = new THREE.MeshLambertMaterial({ color: 0x228b22 });
        const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves.position.y = 5;
        leaves.castShadow = true;
        treeGroup.add(leaves);
        
        return treeGroup;
    }
    
    createBuildings() {
        for (let i = 0; i < 10; i++) {
            const building = this.createBuilding();
            building.position.set(
                (Math.random() - 0.5) * 150,
                0,
                (Math.random() - 0.5) * 150
            );
            this.scene.add(building);
        }
    }
    
    createBuilding() {
        const buildingGroup = new THREE.Group();
        
        // Main structure
        const buildingGeometry = new THREE.BoxGeometry(8, 6, 8);
        const buildingMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x696969,
            transparent: true,
            opacity: 0.9
        });
        const building = new THREE.Mesh(buildingGeometry, buildingMaterial);
        building.position.y = 3;
        building.castShadow = true;
        building.receiveShadow = true;
        buildingGroup.add(building);
        
        // Windows
        for (let i = 0; i < 4; i++) {
            const windowGeometry = new THREE.PlaneGeometry(1, 1);
            const windowMaterial = new THREE.MeshBasicMaterial({ 
                color: 0x000000,
                transparent: true,
                opacity: 0.8
            });
            const window = new THREE.Mesh(windowGeometry, windowMaterial);
            window.position.set(
                i % 2 === 0 ? 4.1 : -4.1,
                2,
                i < 2 ? 4.1 : -4.1
            );
            window.rotation.y = i % 2 === 0 ? 0 : Math.PI;
            buildingGroup.add(window);
        }
        
        return buildingGroup;
    }
    
    createPlayerHouse() {
        this.playerHouse = new THREE.Group();
        
        // House foundation
        const foundationGeometry = new THREE.BoxGeometry(12, 0.5, 12);
        const foundationMaterial = new THREE.MeshLambertMaterial({ color: 0x8b7355 });
        const foundation = new THREE.Mesh(foundationGeometry, foundationMaterial);
        foundation.position.y = 0.25;
        foundation.receiveShadow = true;
        this.playerHouse.add(foundation);
        
        // House walls
        const wallGeometry = new THREE.BoxGeometry(10, 6, 0.3);
        const wallMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        
        // Front wall
        const frontWall = new THREE.Mesh(wallGeometry, wallMaterial);
        frontWall.position.set(0, 3, 6);
        frontWall.castShadow = true;
        this.playerHouse.add(frontWall);
        
        // Back wall
        const backWall = new THREE.Mesh(wallGeometry, wallMaterial);
        backWall.position.set(0, 3, -6);
        backWall.castShadow = true;
        this.playerHouse.add(backWall);
        
        // Left wall
        const leftWallGeometry = new THREE.BoxGeometry(0.3, 6, 12);
        const leftWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
        leftWall.position.set(-5, 3, 0);
        leftWall.castShadow = true;
        this.playerHouse.add(leftWall);
        
        // Right wall
        const rightWall = new THREE.Mesh(leftWallGeometry, wallMaterial);
        rightWall.position.set(5, 3, 0);
        rightWall.castShadow = true;
        this.playerHouse.add(rightWall);
        
        // Roof
        const roofGeometry = new THREE.BoxGeometry(12, 0.5, 12);
        const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.y = 6.25;
        roof.castShadow = true;
        this.playerHouse.add(roof);
        
        // Door
        const doorGeometry = new THREE.BoxGeometry(2, 4, 0.1);
        const doorMaterial = new THREE.MeshLambertMaterial({ color: 0x4a4a4a });
        const door = new THREE.Mesh(doorGeometry, doorMaterial);
        door.position.set(0, 2, 6.1);
        this.playerHouse.add(door);
        
        // Windows
        const windowGeometry = new THREE.BoxGeometry(1.5, 2, 0.1);
        const windowMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x000000,
            transparent: true,
            opacity: 0.7
        });
        
        const leftWindow = new THREE.Mesh(windowGeometry, windowMaterial);
        leftWindow.position.set(-2, 3, 6.1);
        this.playerHouse.add(leftWindow);
        
        const rightWindow = new THREE.Mesh(windowGeometry, windowMaterial);
        rightWindow.position.set(2, 3, 6.1);
        this.playerHouse.add(rightWindow);
        
        // Position house
        this.playerHouse.position.set(0, 0, 0);
        this.scene.add(this.playerHouse);
        
        // Create crafting table inside house
        this.createCraftingTable();
    }
    
    createCraftingTable() {
        this.craftingTable = new THREE.Group();
        
        // Table top
        const tableTopGeometry = new THREE.BoxGeometry(3, 0.2, 2);
        const tableTopMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
        const tableTop = new THREE.Mesh(tableTopGeometry, tableTopMaterial);
        tableTop.position.y = 1.1;
        tableTop.castShadow = true;
        tableTop.receiveShadow = true;
        this.craftingTable.add(tableTop);
        
        // Table legs
        const legGeometry = new THREE.BoxGeometry(0.2, 2, 0.2);
        const legMaterial = new THREE.MeshLambertMaterial({ color: 0x654321 });
        
        const legPositions = [
            [-1.2, 0.5, -0.8],
            [1.2, 0.5, -0.8],
            [-1.2, 0.5, 0.8],
            [1.2, 0.5, 0.8]
        ];
        
        legPositions.forEach(pos => {
            const leg = new THREE.Mesh(legGeometry, legMaterial);
            leg.position.set(pos[0], pos[1], pos[2]);
            leg.castShadow = true;
            this.craftingTable.add(leg);
        });
        
        // Crafting tools
        const hammerGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8);
        const hammerMaterial = new THREE.MeshLambertMaterial({ color: 0x2f4f4f });
        const hammer = new THREE.Mesh(hammerGeometry, hammerMaterial);
        hammer.position.set(0.5, 1.3, 0);
        hammer.rotation.z = Math.PI / 4;
        this.craftingTable.add(hammer);
        
        // Anvil
        const anvilGeometry = new THREE.BoxGeometry(0.8, 0.3, 0.6);
        const anvilMaterial = new THREE.MeshLambertMaterial({ color: 0x404040 });
        const anvil = new THREE.Mesh(anvilGeometry, anvilMaterial);
        anvil.position.set(-0.5, 1.2, 0);
        anvil.castShadow = true;
        this.craftingTable.add(anvil);
        
        // Position crafting table inside house
        this.craftingTable.position.set(0, 0, -2);
        this.playerHouse.add(this.craftingTable);
        
        // Add interaction zone
        this.craftingTable.userData = {
            type: 'crafting_table',
            interactionRadius: 3
        };
    }
    
    setupCraftingRecipes() {
        this.craftingRecipes = {
            'bone_knife': {
                materials: { bones: 3, wood: 2 },
                result: { type: 'weapon', name: 'Bone Knife', damage: 12, range: 15 }
            },
            'zombie_claw_gauntlet': {
                materials: { claws: 4, flesh: 2, bones: 1 },
                result: { type: 'weapon', name: 'Zombie Claw Gauntlet', damage: 18, range: 8 }
            },
            'blood_poison_dart': {
                materials: { blood: 3, wood: 1, teeth: 2 },
                result: { type: 'weapon', name: 'Blood Poison Dart', damage: 8, range: 25, poison: true }
            },
            'bone_armor_chest': {
                materials: { bones: 8, flesh: 4, cloth: 3 },
                result: { type: 'armor', name: 'Bone Chestplate', defense: 15 }
            },
            'flesh_healing_potion': {
                materials: { flesh: 2, blood: 1, water: 1 },
                result: { type: 'consumable', name: 'Flesh Healing Potion', healing: 30 }
            },
            'zombie_teeth_ammo': {
                materials: { teeth: 5, bones: 1 },
                result: { type: 'ammo', name: 'Zombie Teeth Ammo', count: 20 }
            },
            'bone_spear': {
                materials: { bones: 4, wood: 3, flesh: 1 },
                result: { type: 'weapon', name: 'Bone Spear', damage: 22, range: 30 }
            },
            'zombie_skin_cloak': {
                materials: { flesh: 6, blood: 2, cloth: 2 },
                result: { type: 'armor', name: 'Zombie Skin Cloak', stealth: 20 }
            }
        };
    }
    
    createResourceNodes() {
        const resourceTypes = [
            { color: 0x8b4513, name: 'wood' },
            { color: 0x696969, name: 'stone' },
            { color: 0x2f4f4f, name: 'metal' },
            { color: 0x800080, name: 'cloth' },
            { color: 0xff8c00, name: 'food' },
            { color: 0x1e90ff, name: 'water' }
        ];
        
        for (let i = 0; i < 30; i++) {
            const resourceType = resourceTypes[Math.floor(Math.random() * resourceTypes.length)];
            const resource = this.createResourceNode(resourceType);
            resource.position.set(
                (Math.random() - 0.5) * 180,
                0.5,
                (Math.random() - 0.5) * 180
            );
            this.scene.add(resource);
            this.resources.push(resource);
        }
    }
    
    createResourceNode(resourceType) {
        const resourceGroup = new THREE.Group();
        
        // Main resource
        const resourceGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
        const resourceMaterial = new THREE.MeshLambertMaterial({ 
            color: resourceType.color,
            transparent: true,
            opacity: 0.8
        });
        const resource = new THREE.Mesh(resourceGeometry, resourceMaterial);
        resource.castShadow = true;
        resourceGroup.add(resource);
        
        // Glow effect
        const glowGeometry = new THREE.SphereGeometry(1, 8, 6);
        const glowMaterial = new THREE.MeshBasicMaterial({ 
            color: resourceType.color,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.y = 0.5;
        resourceGroup.add(glow);
        
        resourceGroup.userData = {
            type: resourceType.name,
            count: Math.floor(Math.random() * 5) + 1,
            lastHarvested: 0,
            respawnTime: 30000
        };
        
        return resourceGroup;
    }
    
    createZombie(x, z) {
        const zombieGroup = new THREE.Group();
        
        // Zombie body
        const zombieGeometry = new THREE.CapsuleGeometry(0.4, 1.2, 4, 8);
        const zombieMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x4a4a4a,
            transparent: true,
            opacity: 0.9
        });
        const zombie = new THREE.Mesh(zombieGeometry, zombieMaterial);
        zombie.position.y = 1;
        zombie.castShadow = true;
        zombieGroup.add(zombie);
        
        // Zombie head
        const headGeometry = new THREE.SphereGeometry(0.3, 8, 6);
        const headMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.8;
        head.castShadow = true;
        zombieGroup.add(head);
        
        zombieGroup.position.set(x, 1, z);
        this.scene.add(zombieGroup);
        
        // Zombie physics
        const zombieShape = new CANNON.Capsule(0.4, 1.2);
        const zombieBody = new CANNON.Body({ mass: 1 });
        zombieBody.addShape(zombieShape);
        zombieBody.position.set(x, 1, z);
        this.world.addBody(zombieBody);
        this.physicsBodies.set(zombieGroup, zombieBody);
        
        zombieGroup.userData = {
            health: 30,
            maxHealth: 30,
            speed: 2,
            damage: 15,
            isAlive: true,
            lastAttack: 0,
            attackCooldown: 1000,
            detectionRange: 20,
            attackRange: 3
        };
        
        this.zombies.push(zombieGroup);
        return zombieGroup;
    }
    
    createUI() {
        // This will be handled by the existing HTML/CSS
        this.updateUI();
    }
    
    setupControls() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (e.code === 'KeyC' && this.state === 'playing') {
                this.state = 'crafting';
                this.updateCraftingUI();
            }
            
            if (e.code === 'Escape') {
                if (this.state === 'playing') {
                    this.state = 'paused';
                } else if (this.state === 'paused') {
                    this.state = 'playing';
                } else if (this.state === 'crafting') {
                    this.state = 'playing';
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Mouse controls
        this.renderer.domElement.addEventListener('click', () => {
            if (this.state === 'playing') {
                this.handleAttack();
            }
        });
        
        // Pointer lock for mouse look
        this.renderer.domElement.addEventListener('click', () => {
            if (!this.isPointerLocked) {
                this.renderer.domElement.requestPointerLock();
            }
        });
        
        document.addEventListener('pointerlockchange', () => {
            this.isPointerLocked = document.pointerLockElement === this.renderer.domElement;
        });
        
        document.addEventListener('mousemove', (e) => {
            if (this.isPointerLocked) {
                this.mouse.x += e.movementX * 0.002;
                this.mouse.y += e.movementY * 0.002;
                this.mouse.y = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.mouse.y));
            }
        });
        
        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }
    
    handleAttack() {
        // Find closest zombie and attack
        let closestZombie = null;
        let closestDistance = Infinity;
        
        this.zombies.forEach(zombie => {
            if (zombie.userData.isAlive) {
                const distance = this.player.position.distanceTo(zombie.position);
                if (distance < 10 && distance < closestDistance) {
                    closestZombie = zombie;
                    closestDistance = distance;
                }
            }
        });
        
        if (closestZombie) {
            closestZombie.userData.health -= 20;
            if (closestZombie.userData.health <= 0) {
                closestZombie.userData.isAlive = false;
                this.createZombieCorpse(closestZombie.position);
                this.scene.remove(closestZombie);
                this.world.removeBody(this.physicsBodies.get(closestZombie));
            }
            this.createBloodEffect(closestZombie.position);
        }
    }
    
    createBloodEffect(position) {
        // Create blood particles
        for (let i = 0; i < 20; i++) {
            const particleGeometry = new THREE.SphereGeometry(0.1, 4, 4);
            const particleMaterial = new THREE.MeshBasicMaterial({ 
                color: 0x8b0000,
                transparent: true,
                opacity: 0.8
            });
            const particle = new THREE.Mesh(particleGeometry, particleMaterial);
            
            particle.position.copy(position);
            particle.position.y += Math.random() * 2;
            
            particle.userData = {
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    Math.random() * 5 + 2,
                    (Math.random() - 0.5) * 10
                ),
                life: 60
            };
            
            this.scene.add(particle);
            this.particles.push(particle);
        }
    }
    
    createZombieCorpse(position) {
        const corpseGroup = new THREE.Group();
        
        // Corpse body
        const corpseGeometry = new THREE.CapsuleGeometry(0.4, 1.2, 4, 8);
        const corpseMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x2a2a2a,
            transparent: true,
            opacity: 0.8
        });
        const corpse = new THREE.Mesh(corpseGeometry, corpseMaterial);
        corpse.position.y = 0.6;
        corpse.castShadow = true;
        corpseGroup.add(corpse);
        
        // Corpse head
        const headGeometry = new THREE.SphereGeometry(0.3, 8, 6);
        const headMaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 1.2;
        head.castShadow = true;
        corpseGroup.add(head);
        
        // Blood pool
        const bloodGeometry = new THREE.CircleGeometry(1, 8);
        const bloodMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x660000,
            transparent: true,
            opacity: 0.6
        });
        const bloodPool = new THREE.Mesh(bloodGeometry, bloodMaterial);
        bloodPool.rotation.x = -Math.PI / 2;
        corpseGroup.add(bloodPool);
        
        corpseGroup.position.copy(position);
        corpseGroup.position.y = 0;
        this.scene.add(corpseGroup);
        
        corpseGroup.userData = {
            type: 'zombie_corpse',
            parts: {
                bones: Math.floor(Math.random() * 3) + 2,
                flesh: Math.floor(Math.random() * 4) + 3,
                teeth: Math.floor(Math.random() * 6) + 4,
                claws: Math.floor(Math.random() * 4) + 2,
                blood: Math.floor(Math.random() * 3) + 1
            },
            decayTime: 300000, // 5 minutes
            createdAt: Date.now(),
            canHarvest: true
        };
        
        this.zombieCorpses.push(corpseGroup);
    }
    
    updatePlayer() {
        const playerBody = this.physicsBodies.get(this.player);
        const speed = this.keys['ShiftLeft'] || this.keys['ShiftRight'] ? 8 : 5;
        
        // Movement
        const velocity = new CANNON.Vec3(0, 0, 0);
        
        if (this.keys['KeyW']) velocity.z -= speed;
        if (this.keys['KeyS']) velocity.z += speed;
        if (this.keys['KeyA']) velocity.x -= speed;
        if (this.keys['KeyD']) velocity.x += speed;
        
        // Apply velocity
        playerBody.velocity.x = velocity.x;
        playerBody.velocity.z = velocity.z;
        
        // Update camera position
        this.camera.position.set(
            this.player.position.x,
            this.player.position.y + 5,
            this.player.position.z + 5
        );
        
        // Mouse look
        this.camera.rotation.x = this.mouse.y;
        this.camera.rotation.y = this.mouse.x;
    }
    
    updateZombies() {
        this.zombies.forEach(zombie => {
            if (zombie.userData.isAlive) {
                const zombieBody = this.physicsBodies.get(zombie);
                const distance = this.player.position.distanceTo(zombie.position);
                
                if (distance < zombie.userData.detectionRange) {
                    // Move towards player
                    const direction = new THREE.Vector3();
                    direction.subVectors(this.player.position, zombie.position);
                    direction.normalize();
                    direction.multiplyScalar(zombie.userData.speed);
                    
                    zombieBody.velocity.x = direction.x;
                    zombieBody.velocity.z = direction.z;
                    
                    // Attack if close enough
                    if (distance < zombie.userData.attackRange) {
                        const currentTime = Date.now();
                        if (currentTime - zombie.userData.lastAttack > zombie.userData.attackCooldown) {
                            this.player.userData.health -= zombie.userData.damage;
                            zombie.userData.lastAttack = currentTime;
                            this.createBloodEffect(this.player.position);
                        }
                    }
                }
            }
        });
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.userData.life--;
            
            if (particle.userData.life <= 0) {
                this.scene.remove(particle);
                return false;
            }
            
            particle.position.add(particle.userData.velocity);
            particle.userData.velocity.y -= 0.1; // Gravity
            particle.material.opacity = particle.userData.life / 60;
            
            return true;
        });
    }
    
    updateResources() {
        this.resources.forEach(resource => {
            const distance = this.player.position.distanceTo(resource.position);
            if (distance < 3) {
                const currentTime = Date.now();
                if (currentTime - resource.userData.lastHarvested > resource.userData.respawnTime) {
                    resource.userData.lastHarvested = currentTime;
                    this.player.userData.inventory.push({
                        type: resource.userData.type,
                        count: resource.userData.count
                    });
                    this.updateUI();
                }
            }
        });
    }
    
    updateUI() {
        // Update health bar
        const healthFill = document.getElementById('healthFill');
        const healthText = document.getElementById('healthText');
        const healthPercent = (this.player.userData.health / this.player.userData.maxHealth) * 100;
        
        healthFill.style.width = `${healthPercent}%`;
        healthText.textContent = `Health: ${this.player.userData.health}/${this.player.userData.maxHealth}`;
        
        // Update inventory
        const inventoryItems = document.getElementById('inventoryItems');
        inventoryItems.innerHTML = '';
        
        this.player.userData.inventory.slice(0, 10).forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'inventory-item';
            itemDiv.innerHTML = `
                <span>${item.name || item.type.toUpperCase()}</span>
                <span class="item-count">${item.count || 1}</span>
            `;
            inventoryItems.appendChild(itemDiv);
        });
        
        // Update zombie parts
        document.getElementById('bones').textContent = this.player.userData.zombieParts.bones;
        document.getElementById('flesh').textContent = this.player.userData.zombieParts.flesh;
        document.getElementById('teeth').textContent = this.player.userData.zombieParts.teeth;
        document.getElementById('claws').textContent = this.player.userData.zombieParts.claws;
        document.getElementById('blood').textContent = this.player.userData.zombieParts.blood;
    }
    
    updateZombieCorpses() {
        this.zombieCorpses = this.zombieCorpses.filter(corpse => {
            const currentTime = Date.now();
            const age = currentTime - corpse.userData.createdAt;
            
            // Check if corpse has decayed
            if (age > corpse.userData.decayTime) {
                this.scene.remove(corpse);
                return false;
            }
            
            // Check if player is near corpse for harvesting
            const distance = this.player.position.distanceTo(corpse.position);
            if (distance < 3 && corpse.userData.canHarvest) {
                // Add harvestable indicator
                corpse.children[0].material.color.setHex(0x00ff00);
            } else {
                corpse.children[0].material.color.setHex(0x2a2a2a);
            }
            
            return true;
        });
    }
    
    updateCraftingTable() {
        if (this.craftingTable) {
            const distance = this.player.position.distanceTo(this.craftingTable.position);
            this.player.userData.isNearCraftingTable = distance < this.craftingTable.userData.interactionRadius;
            
            // Visual feedback when near crafting table
            if (this.player.userData.isNearCraftingTable) {
                this.craftingTable.children[0].material.color.setHex(0x8b4513);
            } else {
                this.craftingTable.children[0].material.color.setHex(0x654321);
            }
        }
    }
    
    handleCorpseHarvest() {
        // Find closest zombie corpse
        let closestCorpse = null;
        let closestDistance = Infinity;
        
        this.zombieCorpses.forEach(corpse => {
            const distance = this.player.position.distanceTo(corpse.position);
            if (distance < 3 && distance < closestDistance) {
                closestCorpse = corpse;
                closestDistance = distance;
            }
        });
        
        if (closestCorpse) {
            this.harvestZombieCorpse(closestCorpse);
        }
    }
    
    updateCraftingUI() {
        // Update crafting menu visibility
        const craftingMenu = document.getElementById('craftingMenu');
        if (this.state === 'crafting') {
            craftingMenu.classList.remove('hidden');
        } else {
            craftingMenu.classList.add('hidden');
        }
    }
    
    spawnZombie() {
        const angle = Math.random() * Math.PI * 2;
        const distance = 30 + Math.random() * 20;
        const x = Math.cos(angle) * distance;
        const z = Math.sin(angle) * distance;
        
        this.createZombie(x, z);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const deltaTime = this.clock.getDelta();
        this.gameTime += deltaTime * 1000;
        
        // Update physics
        this.world.step(1/60);
        
        // Update game objects
        this.updatePlayer();
        this.updateZombies();
        this.updateParticles();
        this.updateResources();
        this.updateZombieCorpses();
        this.updateCraftingTable();
        
        // Spawn zombies
        if (Math.random() < 0.001) {
            this.spawnZombie();
        }
        
        // Update lighting based on time of day
        this.updateLighting();
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }
    
    updateLighting() {
        const dayProgress = (this.gameTime % this.dayLength) / this.dayLength;
        const isNight = dayProgress > this.nightStart;
        
        if (isNight) {
            this.ambientLight.intensity = 0.2;
            this.directionalLight.intensity = 0.3;
            this.scene.fog.near = 20;
            this.scene.fog.far = 100;
        } else {
            this.ambientLight.intensity = 0.6;
            this.directionalLight.intensity = 1;
            this.scene.fog.near = 50;
            this.scene.fog.far = 200;
        }
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    const game = new Game3D();
});
