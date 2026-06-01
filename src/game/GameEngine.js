import { GAME_CONFIG, UNIT_STATS, UPGRADE_CONFIGS } from './Config';
import { AudioSys } from './AudioSystem';

class GameEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.animationFrameId = null;
    this.timerInterval = null;

    // State callbacks
    this.onStateChange = null;
    this.onGameOver = null;
    this.onNotification = null;

    // Gameplay States
    this.isPaused = false;
    this.isGameOver = false;
    this.difficulty = "easy";
    
    this.gameTimer = 0;
    this.playerGold = GAME_CONFIG.STARTING_GOLD;
    this.playerPop = 0;
    this.playerPopCap = GAME_CONFIG.STARTING_POP_CAP;
    this.playerStance = "defend";
    this.playerRallyX = 600;
    this.playerStatueHP = GAME_CONFIG.BASE_STATUE_HP;

    this.aiGold = GAME_CONFIG.STARTING_GOLD;
    this.aiPop = 0;
    this.aiPopCap = GAME_CONFIG.STARTING_POP_CAP;
    this.aiStance = "defend";
    this.aiStatueHP = GAME_CONFIG.BASE_STATUE_HP;
    this.aiDecisionTimer = 0;

    this.playerUpgrades = {
      fasterMining: 0,
      betterYield: 0,
      popCap: 0,
      armorTraining: 0,
      weaponTraining: 0,
      discipline: 0
    };
    this.aiUpgrades = {
      fasterMining: 0,
      betterYield: 0,
      popCap: 0,
      armorTraining: 0,
      weaponTraining: 0,
      discipline: 0
    };

    this.stats = {
      startTime: 0,
      goldMined: 0,
      unitsSpawned: 0,
      unitsLost: 0
    };

    // Entities
    this.units = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];

    // Camera
    this.camera = {
      x: 0,
      targetX: 0,
      width: 0,
      height: 0,
      zoom: 1.0,
      targetZoom: 1.0,
      shakeAmount: 0
    };

    this.keys = {};
    this.debugMode = false;
    this.lastFrameTime = 0;

    // Object Pools
    this.sparksPool = [];
    this.dustPool = [];
    this.floatingTextsPool = [];

    // Bindings
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handleMouseDown = this.handleMouseDown.bind(this);
    this.handleWheel = this.handleWheel.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  // Math Utils
  clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }
  lerp(start, end, amt) { return (1 - amt) * start + amt * end; }
  rndRange(min, max) { return Math.random() * (max - min) + min; }
  colorLuminance(hex, lum) {
    hex = String(hex).replace(/[^0-9a-f]/gi, '');
    if (hex.length < 6) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
    lum = lum || 0;
    let rgb = "#", c, i;
    for (i = 0; i < 3; i++) {
      c = parseInt(hex.substr(i * 2, 2), 16);
      c = Math.round(Math.min(Math.max(0, c + (c * lum)), 255)).toString(16);
      rgb += ("00" + c).substr(c.length);
    }
    return rgb;
  }

  // Pools
  spawnSpark(x, y, vx, vy, color) {
    let s = this.sparksPool.find(p => !p.active);
    if (!s) {
      s = { active: true };
      this.particles.push(s);
      this.sparksPool.push(s);
    }
    s.active = true;
    s.type = "spark";
    s.x = x;
    s.y = y;
    s.vx = vx;
    s.vy = vy;
    s.color = color || "#ffdd33";
    s.life = 1.0;
    s.decay = this.rndRange(1.5, 3.0);
    s.size = this.rndRange(2, 4);
  }

  spawnDust(x, y, vx, vy, size) {
    let d = this.dustPool.find(p => !p.active);
    if (!d) {
      d = { active: true };
      this.particles.push(d);
      this.dustPool.push(d);
    }
    d.active = true;
    d.type = "dust";
    d.x = x;
    d.y = y;
    d.vx = vx;
    d.vy = vy;
    d.life = 1.0;
    d.decay = this.rndRange(1.0, 2.0);
    d.size = size || this.rndRange(4, 10);
  }

  spawnText(x, y, text, color, size, isCrit) {
    let t = this.floatingTextsPool.find(ft => !ft.active);
    if (!t) {
      t = { active: true };
      this.floatingTexts.push(t);
      this.floatingTextsPool.push(t);
    }
    t.active = true;
    t.x = x;
    t.y = y;
    t.text = text;
    t.color = color || "#fff";
    t.size = size || 16;
    t.isCrit = isCrit || false;
    t.vy = -this.rndRange(1.5, 3.0);
    t.vx = this.rndRange(-0.8, 0.8);
    t.life = 1.0;
    t.decay = isCrit ? 1.0 : 1.4;
  }

  initEngine(canvasElement, config = {}) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext("2d");
    
    this.onStateChange = config.onStateChange || (() => {});
    this.onGameOver = config.onGameOver || (() => {});
    this.onNotification = config.onNotification || (() => {});
    this.difficulty = config.difficulty || "easy";

    // Setup input events
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("resize", this.handleResize);
    this.canvas.addEventListener("mousedown", this.handleMouseDown);
    window.addEventListener("wheel", this.handleWheel, { passive: true });

    this.handleResize();
    this.lastFrameTime = performance.now();
    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  cleanup() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    window.removeEventListener("resize", this.handleResize);
    if (this.canvas) {
      this.canvas.removeEventListener("mousedown", this.handleMouseDown);
    }
    window.removeEventListener("wheel", this.handleWheel);

    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);
    if (this.timerInterval) clearInterval(this.timerInterval);
  }

  // Setup/Start game
  startGame(difficulty = "easy") {
    this.difficulty = difficulty;
    this.isPaused = false;
    this.isGameOver = false;

    this.stats = {
      startTime: Date.now(),
      goldMined: 0,
      unitsSpawned: 0,
      unitsLost: 0
    };

    this.gameTimer = 0;
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if (!this.isPaused && !this.isGameOver) {
        this.gameTimer++;
        this.notifyState();
      }
    }, 1000);

    // Initial resources
    this.playerGold = GAME_CONFIG.STARTING_GOLD;
    this.playerPop = 0;
    this.playerPopCap = GAME_CONFIG.STARTING_POP_CAP;
    this.playerStatueHP = GAME_CONFIG.BASE_STATUE_HP;
    this.playerStance = "defend";
    this.playerRallyX = 600;

    this.aiGold = GAME_CONFIG.STARTING_GOLD;
    this.aiPop = 0;
    this.aiPopCap = GAME_CONFIG.STARTING_POP_CAP;
    this.aiStatueHP = GAME_CONFIG.BASE_STATUE_HP;
    this.aiStance = "defend";
    this.aiDecisionTimer = 0;

    // Upgrades reset
    Object.keys(this.playerUpgrades).forEach(k => this.playerUpgrades[k] = 0);
    Object.keys(this.aiUpgrades).forEach(k => this.aiUpgrades[k] = 0);

    // Entities reset
    this.units = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];

    // Spawn initial miners
    this.spawnUnit("miner", "player", true);
    this.spawnUnit("miner", "player", true);
    this.spawnUnit("miner", "ai", true);
    this.spawnUnit("miner", "ai", true);

    // Camera reset
    this.camera.zoom = 1.0;
    this.camera.targetZoom = 1.0;
    this.camera.x = 0;
    this.camera.targetX = 0;

    this.notifyState();
  }

  notifyState() {
    if (this.onStateChange) {
      this.onStateChange({
        gold: Math.round(this.playerGold),
        pop: this.playerPop,
        popCap: this.playerPopCap,
        playerStatueHP: this.playerStatueHP,
        aiStatueHP: this.aiStatueHP,
        stance: this.playerStance,
        upgrades: { ...this.playerUpgrades },
        gameTimer: this.gameTimer,
        isPaused: this.isPaused,
        isGameOver: this.isGameOver
      });
    }
  }

  pauseGame() {
    if (this.isGameOver) return;
    this.isPaused = true;
    this.notifyState();
  }

  resumeGame() {
    this.isPaused = false;
    this.notifyState();
  }

  // Spawning logic
  spawnUnit(type, team, forceFree = false) {
    const statsTable = UNIT_STATS[type];
    const hpUpgrade = team === "player" ? this.playerUpgrades.armorTraining : this.aiUpgrades.armorTraining;
    const dmgUpgrade = team === "player" ? this.playerUpgrades.weaponTraining : this.aiUpgrades.weaponTraining;

    const finalMaxHp = statsTable.hp * (1.0 + hpUpgrade * 0.20);
    const finalDamage = statsTable.damage * (1.0 + dmgUpgrade * 0.25);

    if (team === "player") {
      if (!forceFree) {
        if (this.playerPop + statsTable.pop > this.playerPopCap) {
          this.onNotification("Không Đủ Chỗ Cho Binh Lính! Hãy nâng cấp hạn mức quân.");
          return false;
        }
        if (this.playerGold < statsTable.cost) {
          this.onNotification("Không Đủ Vàng!");
          return false;
        }
        if (this.units.length >= GAME_CONFIG.MAX_ENTITIES) {
          this.onNotification("Giới Hạn Quân Lính Trên Bản Đồ (Tối đa 80)!");
          return false;
        }
        this.playerGold -= statsTable.cost;
      }
      this.playerPop += statsTable.pop;
    } else {
      // AI checks
      if (!forceFree) {
        if (this.aiPop + statsTable.pop > this.aiPopCap) return false;
        if (this.aiGold < statsTable.cost) return false;
        if (this.units.length >= GAME_CONFIG.MAX_ENTITIES) return false;
        this.aiGold -= statsTable.cost;
      }
      this.aiPop += statsTable.pop;
    }

    const isPlayer = (team === "player");
    const newUnit = {
      id: Math.random().toString(36).substr(2, 9),
      type: type,
      team: team,
      x: isPlayer ? GAME_CONFIG.PLAYER_STATUE_X - 60 : GAME_CONFIG.AI_STATUE_X + 60,
      y: 0,
      hp: finalMaxHp,
      maxHp: finalMaxHp,
      damage: finalDamage,
      range: statsTable.range,
      cooldown: statsTable.cooldown,
      cooldownTimer: 0,
      speed: statsTable.speed,
      popCost: statsTable.pop,
      state: "walk",
      facing: isPlayer ? 1 : -1,
      animTime: Math.random() * 10,
      attackProgress: 0.0,
      mineTimer: 0,
      goldCarried: 0,
      ragdoll: null,
      moraleCount: 0,
      moraleBuff: false
    };

    this.units.push(newUnit);
    if (team === "player") {
      this.stats.unitsSpawned++;
    }
    AudioSys.playSpawn();
    this.notifyState();
    return true;
  }

  buyUpgrade(key) {
    const currentLevel = this.playerUpgrades[key];
    if (currentLevel >= 3) return;

    const cost = UPGRADE_CONFIGS[key].baseCost + currentLevel * UPGRADE_CONFIGS[key].costStep;
    if (this.playerGold >= cost) {
      this.playerGold -= cost;
      this.playerUpgrades[key]++;
      
      // Apply immediate modifiers
      if (key === "popCap") {
        this.playerPopCap += 10;
      }
      AudioSys.playSpawn();
      this.notifyState();
    }
  }

  setPlayerStance(stance) {
    this.playerStance = stance;
    this.notifyState();
  }

  // Keyboard events
  handleKeyDown(e) {
    this.keys[e.code] = true;

    if (this.isPaused || this.isGameOver) return;

    // Hotkey triggers in game
    if (e.code === "Digit1") this.spawnUnit("miner", "player");
    if (e.code === "Digit2") this.spawnUnit("swordsman", "player");
    if (e.code === "Digit3") this.spawnUnit("spearman", "player");
    if (e.code === "Digit4") this.spawnUnit("archer", "player");
    if (e.code === "Digit5") this.spawnUnit("giant", "player");

    if (e.code === "KeyQ") this.setPlayerStance("defend");
    if (e.code === "KeyE") this.setPlayerStance("attack");

    if (e.code === "F1") {
      e.preventDefault();
      this.debugMode = !this.debugMode;
    }

    if (e.code === "Space") {
      e.preventDefault();
      this.camera.targetX = 0;
    }
  }

  handleKeyUp(e) {
    this.keys[e.code] = false;
  }

  handleWheel(e) {
    if (this.isPaused || this.isGameOver) return;
    const dir = e.deltaY > 0 ? -1 : 1;
    this.camera.targetZoom = this.clamp(this.camera.targetZoom + dir * 0.05, 0.85, 1.25);
  }

  handleMouseDown(e) {
    if (this.isPaused || this.isGameOver) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / this.camera.zoom) + this.camera.x;
    const clickY = (e.clientY - rect.top) / this.camera.zoom;
    
    const groundLevel = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;

    // Click near ground floor sets rally point
    if (clickY > groundLevel - 150 && clickY < groundLevel + 100) {
      this.playerRallyX = this.clamp(clickX, 300, GAME_CONFIG.MAP_WIDTH - 300);
      AudioSys.playClick();
      this.spawnSparkSplatter(this.playerRallyX, groundLevel - 2, 1, 8, "rgba(0, 240, 255, 0.8)");
    }
  }

  handleResize() {
    if (!this.canvas) return;
    const pixelRatio = window.devicePixelRatio || 1;
    this.canvas.width = window.innerWidth * pixelRatio;
    this.canvas.height = window.innerHeight * pixelRatio;
    this.ctx.scale(pixelRatio, pixelRatio);

    this.canvas.style.width = window.innerWidth + "px";
    this.canvas.style.height = window.innerHeight + "px";

    this.camera.width = window.innerWidth;
    this.camera.height = window.innerHeight;
  }

  // Combat Arrow triggers
  spawnArrow(startX, startY, targetX, targetY, damage, team) {
    const dx = targetX - startX;
    const gravity = 0.45;
    
    const horizontalDist = Math.abs(dx);
    const speed = horizontalDist > 300 ? 9 : 7;
    const duration = horizontalDist / speed;
    
    const vx = dx / duration;
    const vy = -0.5 * gravity * duration + (targetY - startY) / duration;

    this.projectiles.push({
      x: startX,
      y: startY,
      vx,
      vy,
      gravity,
      damage,
      team,
      angle: Math.atan2(vy, vx),
      active: true
    });
  }

  spawnSparkSplatter(x, y, dir, count, color) {
    for (let i = 0; i < count; i++) {
      const angle = (dir === 1 ? 0 : Math.PI) + this.rndRange(-0.5, 0.5);
      const spd = this.rndRange(2, 6);
      this.spawnSpark(x, y, Math.cos(angle) * spd, Math.sin(angle) * spd - this.rndRange(1, 4), color);
    }
  }

  spawnDustCloud(x, y, count, size) {
    for (let i = 0; i < count; i++) {
      this.spawnDust(x + this.rndRange(-10, 10), y + this.rndRange(-5, 0), this.rndRange(-0.5, 0.5), this.rndRange(-0.4, 0.1), size);
    }
  }

  // Update Game Logic
  loop(timestamp) {
    const dt = this.clamp((timestamp - this.lastFrameTime) / 1000, 0, 0.1);
    this.lastFrameTime = timestamp;

    if (!this.isPaused && !this.isGameOver) {
      this.updateCamera(dt);
      this.updateAI(dt);
      this.updateCombat(dt);
      this.updateFX(dt);
      this.updateRagdolls(dt);
    }

    this.render();

    this.animationFrameId = requestAnimationFrame(this.loop);
  }

  updateCamera(dt) {
    let moveDir = 0;
    if (this.keys["KeyA"] || this.keys["ArrowLeft"]) moveDir = -1;
    if (this.keys["KeyD"] || this.keys["ArrowRight"]) moveDir = 1;
    
    const scrollSpeed = 16 * (1 / this.camera.zoom);
    this.camera.targetX += moveDir * scrollSpeed;

    const minX = 0;
    const maxX = GAME_CONFIG.MAP_WIDTH - (this.camera.width / this.camera.zoom);
    this.camera.targetX = this.clamp(this.camera.targetX, minX, maxX);

    this.camera.x = this.lerp(this.camera.x, this.camera.targetX, 0.1);
    this.camera.zoom = this.lerp(this.camera.zoom, this.camera.targetZoom, 0.1);

    if (this.camera.shakeAmount > 0.1) {
      this.camera.shakeAmount *= 0.88;
    } else {
      this.camera.shakeAmount = 0;
    }
  }

  updateAI(dt) {
    this.aiDecisionTimer += dt;
    const threshold = this.difficulty === "easy" ? 1.5 : this.difficulty === "normal" ? 0.8 : 0.4;
    if (this.aiDecisionTimer < threshold) return;
    
    this.aiDecisionTimer = 0;

    const aiMiners = this.units.filter(u => u.team === "ai" && u.type === "miner");
    const aiMilitary = this.units.filter(u => u.team === "ai" && u.type !== "miner");
    const playerMilitary = this.units.filter(u => u.team === "player" && u.type !== "miner");

    let goldMulti = 1.0;
    if (this.difficulty === "easy") goldMulti = 0.8;
    if (this.difficulty === "hard") goldMulti = 1.25;
    
    this.aiGold += 0.18 * goldMulti;

    // Spawn miners
    const idealMiners = this.difficulty === "easy" ? 2 : this.difficulty === "normal" ? 4 : 5;
    if (aiMiners.length < idealMiners && this.aiGold >= UNIT_STATS.miner.cost && this.aiPop + 1 <= this.aiPopCap) {
      this.spawnUnit("miner", "ai");
      return;
    }

    // Pop upgrade
    if (this.aiPop >= this.aiPopCap - 2 && this.aiUpgrades.popCap < 3) {
      const cost = UPGRADE_CONFIGS.popCap.baseCost + this.aiUpgrades.popCap * UPGRADE_CONFIGS.popCap.costStep;
      if (this.aiGold >= cost) {
        this.aiGold -= cost;
        this.aiUpgrades.popCap++;
        this.aiPopCap += 10;
        return;
      }
    }

    // Passive military upgrades
    const statsUpgrades = ["armorTraining", "weaponTraining", "discipline"];
    const chosenStat = statsUpgrades[Math.floor(Math.random() * statsUpgrades.length)];
    if (this.aiGold > 450 && this.aiUpgrades[chosenStat] < 3) {
      const cost = UPGRADE_CONFIGS[chosenStat].baseCost + this.aiUpgrades[chosenStat] * UPGRADE_CONFIGS[chosenStat].costStep;
      if (this.aiGold >= cost) {
        this.aiGold -= cost;
        this.aiUpgrades[chosenStat]++;
        return;
      }
    }

    // Recruit units
    const composition = [];
    if (this.gameTimer < 120) {
      composition.push("swordsman", "swordsman", "archer");
    } else if (this.gameTimer < 240) {
      composition.push("swordsman", "spearman", "spearman", "archer");
    } else {
      composition.push("swordsman", "spearman", "archer", "giant");
    }

    const unitToSpawn = composition[Math.floor(Math.random() * composition.length)];
    const unitStats = UNIT_STATS[unitToSpawn];
    if (this.aiGold >= unitStats.cost && this.aiPop + unitStats.pop <= this.aiPopCap) {
      this.spawnUnit(unitToSpawn, "ai");
    }

    // Stance AI decisions
    let aiPower = 0;
    aiMilitary.forEach(u => aiPower += (u.hp * 0.5 + u.damage * 2));
    let playerPower = 0;
    playerMilitary.forEach(u => playerPower += (u.hp * 0.5 + u.damage * 2));

    if (this.aiStatueHP < GAME_CONFIG.BASE_STATUE_HP * 0.4 || aiPower < playerPower * 0.8) {
      this.aiStance = "defend";
    } else if (aiPower > playerPower * 1.25 || aiMilitary.length > 8) {
      this.aiStance = "attack";
    }
  }

  updateCombat(dt) {
    const groundLevel = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;
    const pDiscipline = this.playerUpgrades.discipline;
    const aiDiscipline = this.aiUpgrades.discipline;

    this.units.forEach(u => {
      if (u.ragdoll) return;

      // Cooldown timer
      if (u.cooldownTimer > 0) {
        const disciplineLvl = u.team === "player" ? pDiscipline : aiDiscipline;
        const cdFactor = 1.0 - disciplineLvl * 0.15;
        u.cooldownTimer -= dt * (1 / cdFactor);
      }

      // Squad Morale
      let squadCount = 0;
      this.units.forEach(friend => {
        if (friend.team === u.team && friend.type === u.type && !friend.ragdoll && this.dist(u.x, 0, friend.x, 0) < 150) {
          squadCount++;
        }
      });
      u.moraleCount = squadCount;
      u.moraleBuff = squadCount >= 3;

      const finalSpeed = u.speed * (u.moraleBuff ? 1.15 : 1.0);

      // Attack swings
      if (u.state === "attack") {
        u.attackProgress += dt * (1 / (u.cooldown * 0.5));
        if (u.attackProgress >= 1.0) {
          u.attackProgress = 0.0;
          u.state = "idle";
        }
      }

      // Mining actions
      if (u.type === "miner" && u.state === "mine") {
        u.mineTimer += dt;
        const minerLvl = u.team === "player" ? this.playerUpgrades.fasterMining : this.aiUpgrades.fasterMining;
        const miningDuration = 2.5 * (1.0 - minerLvl * 0.25);

        if (u.mineTimer >= miningDuration) {
          u.mineTimer = 0;
          const carryLvl = u.team === "player" ? this.playerUpgrades.betterYield : this.aiUpgrades.betterYield;
          const goldCapacity = 20 + carryLvl * 15;
          u.goldCarried = goldCapacity;
          u.state = "retreat";
        }
      }

      // Navigation & Interactions
      if (u.type === "miner") {
        let threat = null;
        this.units.forEach(enemy => {
          if (enemy.team !== u.team && !enemy.ragdoll && this.dist(u.x, 0, enemy.x, 0) < 220) {
            threat = enemy;
          }
        });

        if (threat && u.x > 300 && u.x < GAME_CONFIG.MAP_WIDTH - 300) {
          u.state = "retreat";
          u.facing = u.team === "player" ? -1 : 1;
          u.x += finalSpeed * u.facing;
        } else if (u.goldCarried > 0) {
          u.state = "walk";
          u.facing = u.team === "player" ? -1 : 1;
          const baseX = u.team === "player" ? GAME_CONFIG.PLAYER_STATUE_X - 40 : GAME_CONFIG.AI_STATUE_X + 40;
          if (Math.abs(u.x - baseX) < 20) {
            if (u.team === "player") {
              this.playerGold += u.goldCarried;
              this.stats.goldMined += u.goldCarried;
              this.spawnText(u.x, groundLevel - u.height - 10, `+${u.goldCarried}g`, "#ffd700", 15);
            } else {
              this.aiGold += u.goldCarried;
            }
            u.goldCarried = 0;
            this.notifyState();
          } else {
            u.x += finalSpeed * u.facing;
          }
        } else {
          const closestMineX = this.findClosestMine(u.x);
          u.facing = closestMineX > u.x ? 1 : -1;
          if (Math.abs(u.x - closestMineX) < 40) {
            u.state = "mine";
            if (Math.random() < 0.05) {
              this.spawnSparkSplatter(closestMineX, groundLevel - 15, -u.facing, 4, "#ffd700");
            }
          } else {
            u.state = "walk";
            u.x += finalSpeed * u.facing;
          }
        }
      } else {
        // Combat Units
        let target = null;
        let minDist = Infinity;

        this.units.forEach(enemy => {
          if (enemy.team !== u.team && !enemy.ragdoll) {
            const d = Math.abs(enemy.x - u.x);
            if (d < minDist) {
              minDist = d;
              target = enemy;
            }
          }
        });

        const enemyStatueX = u.team === "player" ? GAME_CONFIG.AI_STATUE_X : GAME_CONFIG.PLAYER_STATUE_X;
        const statueDist = Math.abs(enemyStatueX - u.x);
        let targetStatue = false;
        
        if (statueDist < minDist) {
          minDist = statueDist;
          targetStatue = true;
        }

        if (minDist <= u.range) {
          u.facing = (targetStatue ? enemyStatueX : target.x) > u.x ? 1 : -1;

          if (u.cooldownTimer <= 0 && u.state !== "attack") {
            u.state = "attack";
            u.attackProgress = 0.0;
            u.cooldownTimer = u.cooldown;
            
            setTimeout(() => {
              if (u.ragdoll || this.isPaused || this.isGameOver) return;
              
              if (targetStatue) {
                this.dealDamageToStatue(u.damage, u.team);
                this.spawnSparkSplatter(enemyStatueX, groundLevel - 40, -u.facing, 6, "#ffffff");
                if (u.type === "giant") {
                  this.camera.shakeAmount = 14;
                  AudioSys.playGiantSlam();
                } else {
                  AudioSys.playSwordHit();
                }
              } else if (target && !target.ragdoll) {
                if (u.type === "archer") {
                  AudioSys.playArrowRelease();
                  this.spawnArrow(u.x + u.facing * 15, groundLevel - u.height * 0.7, target.x, groundLevel - target.height * 0.5, u.damage, u.team);
                } else {
                  let isCrit = Math.random() < 0.12 && u.type !== "miner";
                  let finalDmg = isCrit ? u.damage * 2 : u.damage;
                  
                  target.hp -= finalDmg;
                  this.spawnSparkSplatter(target.x, groundLevel - target.height * 0.6, u.facing, isCrit ? 12 : 5, u.team === "player" ? "#ff2a5f" : "#00f0ff");
                  this.spawnText(target.x, groundLevel - target.height - 10, isCrit ? `CRIT! -${Math.round(finalDmg)}` : `-${Math.round(finalDmg)}`, isCrit ? "#ff3b30" : "#ffffff", isCrit ? 18 : 14, isCrit);

                  if (u.type === "giant") {
                    this.camera.shakeAmount = 12;
                    AudioSys.playGiantSlam();
                  } else if (u.type === "spearman") {
                    AudioSys.playSpearThrust();
                  } else {
                    AudioSys.playSwordHit();
                  }

                  target.x += u.facing * (isCrit ? 12 : 3);

                  if (target.hp <= 0) {
                    this.killUnit(target);
                  }
                }
              }
            }, u.cooldown * 300);
          }
        } else {
          u.state = "walk";
          let destX = u.x;

          // Aggro check: if there is a nearby enemy unit within aggro range, engage it
          if (!targetStatue && target && minDist <= GAME_CONFIG.AGGRO_RANGE) {
            destX = target.x;
          } else {
            // Default stance-based destination
            if (u.team === "player") {
              if (this.playerStance === "attack") {
                destX = GAME_CONFIG.AI_STATUE_X;
              } else {
                destX = this.playerRallyX;
              }
            } else {
              if (this.aiStance === "attack") {
                destX = GAME_CONFIG.PLAYER_STATUE_X;
              } else {
                destX = GAME_CONFIG.AI_STATUE_X - 100;
              }
            }
          }

          u.facing = destX > u.x ? 1 : -1;
          const distToDest = Math.abs(destX - u.x);
          const step = Math.min(finalSpeed, distToDest);
          u.x += step * u.facing;

          if (Math.random() < 0.08) {
            this.spawnDust(u.x - u.facing * 10, groundLevel - 5, -u.facing * 0.5, -0.2, u.type === "giant" ? 10 : 5);
          }
        }
      }
    });

    // Arrow motion
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.angle = Math.atan2(p.vy, p.vx);

      if (p.y >= groundLevel) {
        this.projectiles.splice(i, 1);
        this.spawnDustCloud(p.x, groundLevel - 2, 2, 3);
        continue;
      }

      let hit = false;
      for (let j = 0; j < this.units.length; j++) {
        const u = this.units[j];
        if (u.team !== p.team && !u.ragdoll) {
          const boxLeft = u.x - 15;
          const boxRight = u.x + 15;
          const boxTop = groundLevel - u.height;
          const boxBottom = groundLevel;

          if (p.x >= boxLeft && p.x <= boxRight && p.y >= boxTop && p.y <= boxBottom) {
            u.hp -= p.damage;
            this.spawnSparkSplatter(p.x, p.y, p.vx > 0 ? 1 : -1, 4, p.team === "player" ? "#ff2a5f" : "#00f0ff");
            this.spawnText(u.x, groundLevel - u.height - 10, `-${Math.round(p.damage)}`, "#ffffff", 13);
            AudioSys.playSwordHit();

            if (u.hp <= 0) {
              this.killUnit(u);
            }
            hit = true;
            break;
          }
        }
      }

      if (hit) {
        this.projectiles.splice(i, 1);
      }
    }
  }

  findClosestMine(unitX) {
    let closest = GAME_CONFIG.MINE_POSITIONS[0];
    let minDist = Math.abs(closest - unitX);
    for (let i = 1; i < GAME_CONFIG.MINE_POSITIONS.length; i++) {
      const dist = Math.abs(GAME_CONFIG.MINE_POSITIONS[i] - unitX);
      if (dist < minDist) {
        minDist = dist;
        closest = GAME_CONFIG.MINE_POSITIONS[i];
      }
    }
    return closest;
  }

  dealDamageToStatue(dmg, attackerTeam) {
    if (attackerTeam === "player") {
      this.aiStatueHP = Math.max(0, this.aiStatueHP - dmg);
      this.notifyState();
      if (this.aiStatueHP <= 0) this.endGame(true);
    } else {
      this.playerStatueHP = Math.max(0, this.playerStatueHP - dmg);
      this.notifyState();
      if (this.playerStatueHP <= 0) this.endGame(false);
    }
  }

  killUnit(u) {
    const groundLevel = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;
    const f = u.facing;

    if (u.team === "player") {
      this.playerPop = Math.max(0, this.playerPop - u.popCost);
      this.stats.unitsLost++;
    } else {
      this.aiPop = Math.max(0, this.aiPop - u.popCost);
    }

    u.ragdoll = {
      fade: 1.0,
      head: { x: u.x, y: groundLevel - u.height * 0.9, vx: -f * this.rndRange(1, 3), vy: -this.rndRange(2, 5), angle: 0, vangle: this.rndRange(-0.2, 0.2) },
      torso: { x: u.x, y: groundLevel - u.height * 0.6, vx: -f * this.rndRange(0.5, 2), vy: -this.rndRange(1.5, 4), angle: 0, vangle: this.rndRange(-0.1, 0.1) },
      arms: [
        { x: u.x, y: groundLevel - u.height * 0.7, vx: -f * this.rndRange(1, 3) + this.rndRange(-1, 1), vy: -this.rndRange(1, 3), angle: 0, vangle: this.rndRange(-0.3, 0.3) },
        { x: u.x, y: groundLevel - u.height * 0.7, vx: -f * this.rndRange(1, 3) + this.rndRange(-1, 1), vy: -this.rndRange(1, 3), angle: 0, vangle: this.rndRange(-0.3, 0.3) }
      ],
      legs: [
        { x: u.x, y: groundLevel - u.height * 0.3, vx: -f * this.rndRange(0.2, 1), vy: -this.rndRange(0.5, 2), angle: 0, vangle: this.rndRange(-0.1, 0.1) },
        { x: u.x, y: groundLevel - u.height * 0.3, vx: -f * this.rndRange(0.2, 1), vy: -this.rndRange(0.5, 2), angle: 0, vangle: this.rndRange(-0.1, 0.1) }
      ]
    };
    this.notifyState();
  }

  updateFX(dt) {
    this.particles.forEach(p => {
      if (!p.active) return;
      p.life -= dt * p.decay;
      if (p.life <= 0) {
        p.active = false;
        return;
      }
      
      if (p.type === "spark") {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
      } else if (p.type === "dust") {
        p.x += p.vx;
        p.y += p.vy;
        p.size += dt * 5;
      }
    });

    this.floatingTexts.forEach(ft => {
      if (!ft.active) return;
      ft.life -= dt * ft.decay;
      if (ft.life <= 0) {
        ft.active = false;
        return;
      }
      ft.x += ft.vx;
      ft.y += ft.vy;
    });
  }

  updateRagdolls(dt) {
    const groundLevel = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;
    
    for (let i = this.units.length - 1; i >= 0; i--) {
      const u = this.units[i];
      if (!u.ragdoll) continue;

      u.ragdoll.fade -= dt * 0.9;
      if (u.ragdoll.fade <= 0) {
        this.units.splice(i, 1);
        continue;
      }

      const g = 0.35;
      const updateLimb = (limb) => {
        limb.vy += g;
        limb.x += limb.vx;
        limb.y += limb.vy;
        limb.angle += limb.vangle;

        if (limb.y > groundLevel) {
          limb.y = groundLevel;
          limb.vy = -limb.vy * 0.3;
          limb.vx *= 0.5;
          limb.vangle *= 0.5;
        }
      };

      updateLimb(u.ragdoll.head);
      updateLimb(u.ragdoll.torso);
      u.ragdoll.arms.forEach(updateLimb);
      u.ragdoll.legs.forEach(updateLimb);
    }
  }

  endGame(playerWon) {
    this.isGameOver = true;
    if (this.timerInterval) clearInterval(this.timerInterval);

    if (playerWon) {
      AudioSys.playVictory();
    } else {
      AudioSys.playDefeat();
    }

    this.notifyState();
    if (this.onGameOver) {
      this.onGameOver({
        won: playerWon,
        time: this.gameTimer,
        gold: this.stats.goldMined,
        spawned: this.stats.unitsSpawned,
        lost: this.stats.unitsLost
      });
    }
  }

  // Draw Logic
  render() {
    if (!this.ctx) return;
    this.ctx.save();

    this.ctx.fillStyle = "#0c0b16";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    if (this.camera.shakeAmount > 0) {
      const dx = (Math.random() - 0.5) * this.camera.shakeAmount;
      const dy = (Math.random() - 0.5) * this.camera.shakeAmount;
      this.ctx.translate(dx, dy);
    }

    this.ctx.scale(this.camera.zoom, this.camera.zoom);
    this.ctx.translate(-this.camera.x, 0);

    this.drawBackgroundLayers();
    this.drawScenery();

    if (this.playerStance === "defend") {
      this.drawRallyFlag(this.playerRallyX);
    }

    this.drawProjectiles();

    this.units.forEach(u => {
      if (u.ragdoll) {
        this.drawRagdoll(u);
      } else {
        this.drawUnitStickman(u);
      }
    });

    this.drawParticles();
    this.drawFloatingTexts();

    if (this.debugMode) {
      this.drawDebugOverlays();
    }

    this.ctx.restore();
  }

  drawBackgroundLayers() {
    const h = this.canvas.height;
    const w = this.canvas.width;
    const skyGrad = this.ctx.createLinearGradient(0, 0, 0, h);
    skyGrad.addColorStop(0, "#08060f");
    skyGrad.addColorStop(0.6, "#14102b");
    skyGrad.addColorStop(1.0, "#2c1c3f");

    this.ctx.fillStyle = skyGrad;
    this.ctx.fillRect(this.camera.x, 0, w / this.camera.zoom, h / this.camera.zoom);

    this.ctx.fillStyle = "rgba(255,255,255,0.7)";
    for (let i = 0; i < 40; i++) {
      const starX = (Math.sin(i * 123.45) * 0.5 + 0.5) * GAME_CONFIG.MAP_WIDTH;
      const starY = (Math.cos(i * 456.78) * 0.5 + 0.5) * (h * 0.4);
      this.ctx.fillRect(starX, starY, 1.5, 1.5);
    }

    this.ctx.fillStyle = "#16132b";
    this.ctx.beginPath();
    this.ctx.moveTo(this.camera.x * 0.85, h);
    for (let x = this.camera.x * 0.85; x <= this.camera.x * 0.85 + w / this.camera.zoom + 100; x += 100) {
      const hillY = h * 0.65 + Math.sin(x * 0.001) * 60 + Math.cos(x * 0.003) * 20;
      this.ctx.lineTo(x, hillY);
    }
    this.ctx.lineTo(this.camera.x * 0.85 + w / this.camera.zoom + 100, h);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.fillStyle = "#1e1a38";
    this.ctx.beginPath();
    this.ctx.moveTo(this.camera.x * 0.6, h);
    for (let x = this.camera.x * 0.6; x <= this.camera.x * 0.6 + w / this.camera.zoom + 100; x += 80) {
      const hillY = h * 0.70 + Math.sin(x * 0.002) * 40 + Math.cos(x * 0.005) * 15;
      this.ctx.lineTo(x, hillY);
    }
    this.ctx.lineTo(this.camera.x * 0.6 + w / this.camera.zoom + 100, h);
    this.ctx.closePath();
    this.ctx.fill();
  }

  drawScenery() {
    const h = this.canvas.height;
    const groundY = h * GAME_CONFIG.GROUND_HEIGHT_RATIO;

    this.ctx.fillStyle = "#25203d";
    this.ctx.fillRect(0, groundY, GAME_CONFIG.MAP_WIDTH, h - groundY);

    this.ctx.fillStyle = "#302b52";
    this.ctx.fillRect(0, groundY, GAME_CONFIG.MAP_WIDTH, 4);

    GAME_CONFIG.MINE_POSITIONS.forEach((mineX, idx) => {
      this.ctx.save();
      this.ctx.translate(mineX, groundY);
      
      const glowGrad = this.ctx.createRadialGradient(0, -20, 5, 0, -20, 60);
      glowGrad.addColorStop(0, "rgba(255, 215, 0, 0.4)");
      glowGrad.addColorStop(1, "rgba(255, 215, 0, 0)");
      this.ctx.fillStyle = glowGrad;
      this.ctx.beginPath();
      this.ctx.arc(0, -20, 60, 0, Math.PI * 2);
      this.ctx.fill();

      this.ctx.fillStyle = "#ffc800";
      this.ctx.strokeStyle = "#ff7700";
      this.ctx.lineWidth = 2.5;

      const drawCryst = (x, y, w, h, rot) => {
        this.ctx.save();
        this.ctx.translate(x, y);
        this.ctx.rotate(rot);
        this.ctx.beginPath();
        this.ctx.moveTo(0, -h);
        this.ctx.lineTo(w/2, -h*0.3);
        this.ctx.lineTo(w/2, 0);
        this.ctx.lineTo(-w/2, 0);
        this.ctx.lineTo(-w/2, -h*0.3);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
        this.ctx.restore();
      };

      if (idx === 1) {
        this.ctx.fillStyle = "#00f0ff";
        this.ctx.strokeStyle = "#0055ff";
      }

      drawCryst(-20, 0, 18, 45, -0.4);
      drawCryst(0, 0, 24, 60, 0.1);
      drawCryst(22, 0, 16, 38, 0.5);

      this.ctx.restore();
    });

    this.drawStatue(GAME_CONFIG.PLAYER_STATUE_X, groundY, "#00f0ff", true);
    this.drawStatue(GAME_CONFIG.AI_STATUE_X, groundY, "#ff2a5f", false);
  }

  drawStatue(x, groundY, themeColor, isPlayer) {
    this.ctx.save();
    this.ctx.translate(x, groundY);

    this.ctx.fillStyle = "#161622";
    this.ctx.strokeStyle = "#323246";
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(-60, 0);
    this.ctx.lineTo(-45, -25);
    this.ctx.lineTo(45, -25);
    this.ctx.lineTo(60, 0);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    const pulse = 1.0 + 0.12 * Math.sin(Date.now() * 0.003);
    const crystalHP = isPlayer ? this.playerStatueHP : this.aiStatueHP;
    const healthPct = Math.max(0, crystalHP / GAME_CONFIG.BASE_STATUE_HP);

    if (healthPct > 0) {
      const glowGrad = this.ctx.createRadialGradient(0, -110, 5, 0, -110, 80 * pulse);
      glowGrad.addColorStop(0, themeColor);
      glowGrad.addColorStop(0.4, this.colorLuminance(themeColor, -0.3) + "88");
      glowGrad.addColorStop(1, "rgba(0,0,0,0)");
      this.ctx.fillStyle = glowGrad;
      this.ctx.beginPath();
      this.ctx.arc(0, -110, 80 * pulse, 0, Math.PI*2);
      this.ctx.fill();
    }

    this.ctx.fillStyle = healthPct > 0 ? themeColor : "#444";
    this.ctx.strokeStyle = isPlayer ? "#0066aa" : "#aa0033";
    this.ctx.lineWidth = 2.5;

    this.ctx.beginPath();
    this.ctx.moveTo(0, -180 * healthPct);
    this.ctx.lineTo(25 * healthPct, -110 * healthPct);
    this.ctx.lineTo(30 * healthPct, -75 * healthPct);
    this.ctx.lineTo(0, -25 * healthPct);
    this.ctx.lineTo(-30 * healthPct, -75 * healthPct);
    this.ctx.lineTo(-25 * healthPct, -110 * healthPct);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    this.ctx.moveTo(0, -180 * healthPct);
    this.ctx.lineTo(0, -25 * healthPct);
    this.ctx.moveTo(-25 * healthPct, -110 * healthPct);
    this.ctx.lineTo(25 * healthPct, -110 * healthPct);
    this.ctx.moveTo(-30 * healthPct, -75 * healthPct);
    this.ctx.lineTo(30 * healthPct, -75 * healthPct);
    this.ctx.stroke();

    this.ctx.restore();
  }

  drawRallyFlag(x) {
    const groundY = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;
    this.ctx.save();
    this.ctx.translate(x, groundY);

    this.ctx.strokeStyle = "#888899";
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(0, -75);
    this.ctx.stroke();

    const t = Date.now() * 0.006;
    this.ctx.fillStyle = "rgba(0, 200, 255, 0.85)";
    this.ctx.strokeStyle = "#00f0ff";
    this.ctx.lineWidth = 1.5;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -75);
    
    const flagWidth = 35;
    const flagHeight = 22;
    for (let px = 0; px <= flagWidth; px += 2) {
      const wy = -75 + Math.sin(t + px * 0.15) * 3;
      this.ctx.lineTo(px, wy);
    }
    for (let px = flagWidth; px >= 0; px -= 2) {
      const wy = -75 + flagHeight + Math.sin(t + px * 0.15) * 3;
      this.ctx.lineTo(px, wy);
    }
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.strokeStyle = "rgba(0, 240, 255, 0.25)";
    this.ctx.lineWidth = 2.5;
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2);
    this.ctx.stroke();

    this.ctx.restore();
  }

  drawUnitStickman(u) {
    const groundLevel = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;
    const statsTable = UNIT_STATS[u.type];
    
    const scale = u.type === "giant" ? 2.4 : 1.0;
    const h = statsTable.height;
    const thickness = statsTable.thickness;
    const headR = statsTable.headRadius;
    const accentColor = u.team === "player" ? "var(--cyan)" : "var(--red)";

    u.animTime += 0.05 * u.speed;

    this.ctx.save();
    this.ctx.fillStyle = "rgba(0,0,0,0.3)";
    this.ctx.beginPath();
    this.ctx.ellipse(u.x, groundLevel, 16 * scale, 5 * scale, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();

    this.ctx.save();
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";

    if (u.moraleBuff) {
      this.ctx.save();
      this.ctx.strokeStyle = u.team === "player" ? "rgba(0, 240, 255, 0.45)" : "rgba(255, 42, 95, 0.45)";
      this.ctx.lineWidth = 2 * scale;
      this.ctx.beginPath();
      this.ctx.ellipse(u.x, groundLevel, 20 * scale, 6 * scale, 0, 0, Math.PI * 2);
      this.ctx.stroke();
      
      if (Math.random() < 0.03) {
        this.spawnText(u.x + this.rndRange(-15, 15), groundLevel - this.rndRange(10, 40), "^", u.team === "player" ? "#00f0ff" : "#ff2a5f", 10);
      }
      this.ctx.restore();
    }

    let bounce = 0;
    let limbPhase = u.animTime * 2.8;

    if (u.state === "walk") {
      bounce = Math.abs(Math.sin(limbPhase)) * 4.5 * scale;
    } else if (u.state === "idle") {
      bounce = Math.sin(Date.now() * 0.003) * 1.5 * scale;
    }

    let swayAngle = 0;
    if (u.state === "walk") swayAngle = 0.08 * u.facing;
    if (u.state === "attack") swayAngle = 0.15 * u.facing;

    const pelvisX = u.x;
    const pelvisY = groundLevel - h * 0.42 + bounce;
    const neckY = groundLevel - h * 0.82 + bounce;
    const headY = groundLevel - h * 0.94 + bounce;
    const neckX = u.x + Math.sin(swayAngle) * (h * 0.4);
    const headX = neckX;

    const head = { x: headX, y: headY };
    const neck = { x: neckX, y: neckY };
    const pelvis = { x: pelvisX, y: pelvisY };

    let legL_hipAngle = 0.2;
    let legL_kneeAngle = 0.4;
    let legR_hipAngle = -0.2;
    let legR_kneeAngle = 0.4;

    if (u.state === "walk") {
      legL_hipAngle = 0.55 * Math.sin(limbPhase);
      legL_kneeAngle = 0.4 * Math.sin(limbPhase - Math.PI * 0.5) + 0.5;

      legR_hipAngle = 0.55 * Math.sin(limbPhase + Math.PI);
      legR_kneeAngle = 0.4 * Math.sin(limbPhase + Math.PI - Math.PI * 0.5) + 0.5;
    } else if (u.state === "attack" && u.type !== "miner") {
      legL_hipAngle = 0.3 * u.facing;
      legR_hipAngle = -0.15 * u.facing;
    }

    const drawLimb = (startX, startY, len1, len2, angle1, angle2) => {
      const jointX = startX + Math.sin(angle1) * len1;
      const jointY = startY + Math.cos(angle1) * len1;
      const endX = jointX + Math.sin(angle1 + angle2) * len2;
      const endY = jointY + Math.cos(angle1 + angle2) * len2;

      this.ctx.beginPath();
      this.ctx.moveTo(startX, startY);
      this.ctx.lineTo(jointX, jointY);
      this.ctx.lineTo(endX, endY);
      this.ctx.stroke();

      this.ctx.fillStyle = "#16161c";
      this.ctx.beginPath();
      this.ctx.arc(jointX, jointY, thickness * 0.7, 0, Math.PI*2);
      this.ctx.fill();

      return { x: endX, y: endY };
    };

    this.ctx.strokeStyle = "#16161c";
    this.ctx.lineWidth = thickness;

    const legLen = h * 0.22;
    const hipLX = pelvisX - u.facing * scale * 2;
    const hipRX = pelvisX + u.facing * scale * 2;

    if (u.facing === 1) {
      drawLimb(hipLX, pelvisY, legLen, legLen, legL_hipAngle, legL_kneeAngle);
      drawLimb(hipRX, pelvisY, legLen, legLen, legR_hipAngle, legR_kneeAngle);
    } else {
      drawLimb(hipRX, pelvisY, legLen, legLen, legR_hipAngle, legR_kneeAngle);
      drawLimb(hipLX, pelvisY, legLen, legLen, legL_hipAngle, legL_kneeAngle);
    }

    this.ctx.beginPath();
    this.ctx.moveTo(pelvis.x, pelvis.y);
    this.ctx.lineTo(neck.x, neck.y);
    this.ctx.stroke();

    let armL_shoulderAngle = Math.PI * 0.85;
    let armL_elbowAngle = -Math.PI * 0.25;
    let armR_shoulderAngle = -Math.PI * 0.85;
    let armR_elbowAngle = -Math.PI * 0.25;

    if (u.state === "walk") {
      armL_shoulderAngle = Math.PI * 0.8 + 0.3 * Math.sin(limbPhase);
      armR_shoulderAngle = Math.PI * 0.8 - 0.3 * Math.sin(limbPhase);
    }

    if (u.state === "attack" || u.state === "mine") {
      const prog = u.attackProgress;
      if (u.type === "swordsman") {
        if (prog < 0.3) {
          armR_shoulderAngle = u.facing * -1.8;
          armR_elbowAngle = 0.5;
        } else if (prog < 0.6) {
          const hitLerp = (prog - 0.3) / 0.3;
          armR_shoulderAngle = this.lerp(u.facing * -1.8, u.facing * 1.5, hitLerp);
          armR_elbowAngle = 0.2;
        } else {
          const recLerp = (prog - 0.6) / 0.4;
          armR_shoulderAngle = this.lerp(u.facing * 1.5, Math.PI * 0.8, recLerp);
        }
      } else if (u.type === "spearman") {
        if (prog < 0.3) {
          armR_shoulderAngle = u.facing * -1.2;
          armR_elbowAngle = -0.5;
        } else if (prog < 0.6) {
          armR_shoulderAngle = u.facing * 1.5;
          armR_elbowAngle = 0.0;
        } else {
          armR_shoulderAngle = Math.PI * 0.8;
        }
      } else if (u.type === "miner") {
        const cycle = (Date.now() * 0.007) % (Math.PI * 2);
        armR_shoulderAngle = u.facing * (Math.sin(cycle) * 1.2 - 0.4);
      } else if (u.type === "giant") {
        if (prog < 0.4) {
          armR_shoulderAngle = u.facing * -2.2;
          armL_shoulderAngle = u.facing * -2.0;
        } else if (prog < 0.65) {
          armR_shoulderAngle = u.facing * 1.2;
          armL_shoulderAngle = u.facing * 1.0;
        } else {
          armR_shoulderAngle = Math.PI * 0.85;
        }
      } else if (u.type === "archer") {
        if (prog < 0.7) {
          armL_shoulderAngle = u.facing * 1.5;
          armL_elbowAngle = 0;
          armR_shoulderAngle = u.facing * -0.8;
          armR_elbowAngle = -0.6;
        } else {
          armL_shoulderAngle = u.facing * 1.5;
          armR_shoulderAngle = u.facing * 1.2;
        }
      }
    }

    const armLen = h * 0.20;
    const handL = drawLimb(neck.x - u.facing * scale * 2, neck.y + scale * 2, armLen, armLen, armL_shoulderAngle, armL_elbowAngle);
    const handR = drawLimb(neck.x + u.facing * scale * 2, neck.y + scale * 2, armLen, armLen, armR_shoulderAngle, armR_elbowAngle);

    this.ctx.fillStyle = "#16161c";
    this.ctx.beginPath();
    this.ctx.arc(head.x, head.y, headR, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.strokeStyle = accentColor === "var(--cyan)" ? "#00f0ff" : "#ff2a5f";
    this.ctx.lineWidth = thickness * 0.65;
    this.ctx.beginPath();
    this.ctx.moveTo(head.x - u.facing * headR, head.y - headR * 0.2);
    this.ctx.lineTo(head.x - u.facing * (headR + 4 * scale), head.y + headR * 0.2);
    this.ctx.stroke();

    this.ctx.strokeStyle = "#a5a5b2";
    this.ctx.fillStyle = "#a5a5b2";
    this.ctx.lineWidth = thickness * 0.8;

    if (u.type === "miner") {
      this.ctx.fillStyle = "#ffdd33";
      this.ctx.beginPath();
      this.ctx.arc(head.x, head.y - headR * 0.3, headR * 1.1, Math.PI, 0);
      this.ctx.fill();
      
      this.ctx.save();
      this.ctx.translate(handR.x, handR.y);
      this.ctx.rotate(armR_shoulderAngle + armR_elbowAngle + Math.PI*0.5);
      this.ctx.strokeStyle = "#5a423a";
      this.ctx.beginPath();
      this.ctx.moveTo(0, 10 * scale);
      this.ctx.lineTo(0, -25 * scale);
      this.ctx.stroke();
      
      this.ctx.strokeStyle = "#a5a5b2";
      this.ctx.beginPath();
      this.ctx.arc(0, -25 * scale, 15 * scale, 0.4, Math.PI - 0.4);
      this.ctx.stroke();
      this.ctx.restore();
    } else if (u.type === "swordsman") {
      this.ctx.save();
      this.ctx.translate(handR.x, handR.y);
      this.ctx.rotate(armR_shoulderAngle + armR_elbowAngle - Math.PI*0.5);
      this.ctx.strokeStyle = "#c5c5d2";
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(0, -32 * scale);
      this.ctx.stroke();
      this.ctx.strokeStyle = "#ffb000";
      this.ctx.beginPath();
      this.ctx.moveTo(-6 * scale, -4 * scale);
      this.ctx.lineTo(6 * scale, -4 * scale);
      this.ctx.stroke();
      this.ctx.restore();
    } else if (u.type === "spearman") {
      this.ctx.save();
      this.ctx.translate(handR.x, handR.y);
      this.ctx.rotate(armR_shoulderAngle + armR_elbowAngle - Math.PI*0.5);
      this.ctx.strokeStyle = "#7a554a";
      this.ctx.lineWidth = thickness * 0.6;
      this.ctx.beginPath();
      this.ctx.moveTo(0, 25 * scale);
      this.ctx.lineTo(0, -65 * scale);
      this.ctx.stroke();

      this.ctx.fillStyle = "#e2e2e8";
      this.ctx.beginPath();
      this.ctx.moveTo(0, -65 * scale);
      this.ctx.lineTo(-4 * scale, -75 * scale);
      this.ctx.lineTo(0, -82 * scale);
      this.ctx.lineTo(4 * scale, -75 * scale);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.restore();
    } else if (u.type === "archer") {
      this.ctx.save();
      this.ctx.translate(handL.x, handL.y);
      this.ctx.rotate(armL_shoulderAngle + armL_elbowAngle);
      this.ctx.strokeStyle = "#9e6e5d";
      this.ctx.lineWidth = thickness * 0.7;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, 16 * scale, -Math.PI*0.4, Math.PI*0.4);
      this.ctx.stroke();
      
      this.ctx.strokeStyle = "rgba(255,255,255,0.4)";
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(10 * scale, -13 * scale);
      this.ctx.lineTo(10 * scale, 13 * scale);
      this.ctx.stroke();
      this.ctx.restore();
    } else if (u.type === "giant") {
      this.ctx.save();
      this.ctx.translate(handR.x, handR.y);
      this.ctx.rotate(armR_shoulderAngle + armR_elbowAngle - Math.PI*0.5);
      this.ctx.fillStyle = "#4a3c31";
      this.ctx.strokeStyle = "#251e18";
      this.ctx.beginPath();
      this.ctx.moveTo(-3 * scale, 20 * scale);
      this.ctx.lineTo(3 * scale, 20 * scale);
      this.ctx.lineTo(8 * scale, -55 * scale);
      this.ctx.lineTo(-8 * scale, -55 * scale);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.fillStyle = "#fff";
      const drawSpike = (sx, sy) => {
        this.ctx.beginPath();
        this.ctx.arc(sx, sy, 2 * scale, 0, Math.PI*2);
        this.ctx.fill();
      };
      drawSpike(-6*scale, -45*scale);
      drawSpike(6*scale, -35*scale);
      drawSpike(0, -50*scale);
      this.ctx.restore();
    }

    const maxHpTable = statsTable.hp * (1.0 + (u.team === "player" ? this.playerUpgrades.armorTraining : this.aiUpgrades.armorTraining) * 0.20);
    if (u.hp < maxHpTable) {
      const hpBarW = 24 * scale;
      const hpBarH = 3.5 * scale;
      const hpBarY = headY - headR - 8 * scale;
      this.ctx.fillStyle = "rgba(0,0,0,0.5)";
      this.ctx.fillRect(u.x - hpBarW/2, hpBarY, hpBarW, hpBarH);
      
      const healthPct = Math.max(0, u.hp / maxHpTable);
      this.ctx.fillStyle = u.team === "player" ? "#00f0ff" : "#ff2a5f";
      this.ctx.fillRect(u.x - hpBarW/2, hpBarY, hpBarW * healthPct, hpBarH);
    }

    if (u.type === "miner" && u.goldCarried > 0) {
      this.ctx.fillStyle = "#ffd700";
      this.ctx.strokeStyle = "#ff7700";
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.arc(u.x - u.facing * 8 * scale, pelvis.y, 6 * scale, 0, Math.PI*2);
      this.ctx.fill();
      this.ctx.stroke();
    }

    this.ctx.restore();
  }

  drawRagdoll(u) {
    const r = u.ragdoll;
    this.ctx.save();
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.strokeStyle = `rgba(22, 22, 28, ${r.fade})`;
    this.ctx.fillStyle = `rgba(22, 22, 28, ${r.fade})`;
    
    const scale = u.type === "giant" ? 2.4 : 1.0;
    const statsTable = UNIT_STATS[u.type];
    const thickness = statsTable.thickness;
    const headR = statsTable.headRadius;
    this.ctx.lineWidth = thickness;

    const drawRagLimb = (part, len) => {
      this.ctx.save();
      this.ctx.translate(part.x, part.y);
      this.ctx.rotate(part.angle);
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.lineTo(0, len);
      this.ctx.stroke();
      this.ctx.restore();
    };

    const legLen = statsTable.height * 0.22;
    drawRagLimb(r.legs[0], legLen);
    drawRagLimb(r.legs[1], legLen);

    const torsoLen = statsTable.height * 0.4;
    drawRagLimb(r.torso, torsoLen);

    const armLen = statsTable.height * 0.2;
    drawRagLimb(r.arms[0], armLen);
    drawRagLimb(r.arms[1], armLen);

    this.ctx.save();
    this.ctx.translate(r.head.x, r.head.y);
    this.ctx.rotate(r.head.angle);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, headR, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();
    this.ctx.restore();

    this.ctx.restore();
  }

  drawProjectiles() {
    this.ctx.save();
    this.projectiles.forEach(p => {
      this.ctx.strokeStyle = "#c5c5d2";
      this.ctx.lineWidth = 1.8;
      this.ctx.beginPath();
      this.ctx.moveTo(p.x, p.y);
      this.ctx.lineTo(p.x - Math.cos(p.angle) * 14, p.y - Math.sin(p.angle) * 14);
      this.ctx.stroke();

      this.ctx.strokeStyle = "#e2e2e8";
      this.ctx.lineWidth = 1.0;
      this.ctx.beginPath();
      this.ctx.moveTo(p.x - Math.cos(p.angle) * 12, p.y - Math.sin(p.angle) * 12);
      this.ctx.lineTo(p.x - Math.cos(p.angle + 0.35) * 16, p.y - Math.sin(p.angle + 0.35) * 16);
      this.ctx.moveTo(p.x - Math.cos(p.angle) * 12, p.y - Math.sin(p.angle) * 12);
      this.ctx.lineTo(p.x - Math.cos(p.angle - 0.35) * 16, p.y - Math.sin(p.angle - 0.35) * 16);
      this.ctx.stroke();
    });
    this.ctx.restore();
  }

  drawParticles() {
    this.ctx.save();
    this.particles.forEach(p => {
      if (!p.active) return;
      this.ctx.globalAlpha = p.life;
      if (p.type === "spark") {
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(p.x, p.y, p.size, p.size);
      } else if (p.type === "dust") {
        this.ctx.fillStyle = "rgba(100, 100, 120, 0.4)";
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        this.ctx.fill();
      }
    });
    this.ctx.restore();
  }

  drawFloatingTexts() {
    this.ctx.save();
    this.floatingTexts.forEach(ft => {
      if (!ft.active) return;
      this.ctx.globalAlpha = ft.life;
      this.ctx.fillStyle = ft.color;
      
      if (ft.isCrit) {
        this.ctx.font = `italic 800 ${ft.size}px Outfit`;
        this.ctx.strokeStyle = "rgba(255, 0, 0, 0.5)";
        this.ctx.lineWidth = 3;
        this.ctx.strokeText(ft.text, ft.x, ft.y);
      } else {
        this.ctx.font = `600 ${ft.size}px Inter`;
      }
      this.ctx.fillText(ft.text, ft.x, ft.y);
    });
    this.ctx.restore();
  }

  drawDebugOverlays() {
    const groundLevel = this.canvas.height * GAME_CONFIG.GROUND_HEIGHT_RATIO;
    this.ctx.save();
    this.ctx.lineWidth = 1.0;

    this.ctx.strokeStyle = "#ff00ff";
    this.ctx.beginPath();
    this.ctx.moveTo(0, groundLevel);
    this.ctx.lineTo(GAME_CONFIG.MAP_WIDTH, groundLevel);
    this.ctx.stroke();

    this.units.forEach(u => {
      if (u.ragdoll) return;
      this.ctx.strokeStyle = u.team === "player" ? "#00ffcc" : "#ff0066";
      this.ctx.strokeRect(u.x - 15, groundLevel - u.height, 30, u.height);
      
      this.ctx.strokeStyle = "rgba(255,255,255,0.06)";
      this.ctx.beginPath();
      this.ctx.arc(u.x, groundLevel - u.height/2, u.range, 0, Math.PI*2);
      this.ctx.stroke();
    });

    GAME_CONFIG.MINE_POSITIONS.forEach(mineX => {
      this.ctx.strokeStyle = "#ffd700";
      this.ctx.strokeRect(mineX - 40, groundLevel - 60, 80, 60);
    });

    this.ctx.restore();
  }
}

export const Game = new GameEngine();
