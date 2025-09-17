// 種子類型定義
class SeedType {
    constructor(id, name, cost, sellPrice, growthTime, description, emoji) {
        this.id = id;
        this.name = name;
        this.cost = cost;
        this.sellPrice = sellPrice;
        this.growthTime = growthTime;
        this.description = description;
        this.emoji = emoji;
    }

    getProfit() {
        return this.sellPrice - this.cost;
    }

    getProfitRatio() {
        return this.sellPrice / this.cost;
    }
}

// 預定義種子類型
const SEED_TYPES = {
    CARROT: new SeedType(
        'carrot',
        '蘿蔔',
        10,
        18,
        60 * 1000, // 1分鐘 (模擬3天)
        '最基礎的作物，適合新手',
        '🥕'
    ),

    CORN: new SeedType(
        'corn',
        '玉米',
        50,
        85,
        3 * 60 * 1000,
        '中等收益的經濟作物',
        '🌽'
    ),

    STRAWBERRY: new SeedType(
        'strawberry',
        '草莓',
        200,
        380,
        60 * 1000, // 1分鐘 (模擬3天)
        '高價值精品水果',
        '🍓'
    )
};

// 植物實例類別
class Plant {
    constructor(seedType, plantedTime) {
        this.seedType = seedType;
        this.plantedTime = plantedTime;
        this.isHarvested = false;
    }

    getGrowthProgress() {
        const elapsed = Date.now() - this.plantedTime;
        return Math.min(elapsed / this.seedType.growthTime, 1);
    }

    isReadyToHarvest() {
        return this.getGrowthProgress() >= 1 && !this.isHarvested;
    }

    getGrowthStage() {
        const progress = this.getGrowthProgress();
        if (progress < 0.33) return 'seed';
        if (progress < 0.66) return 'sprout';
        if (progress < 1) return 'growing';
        return 'ready';
    }

    getTimeRemaining() {
        const elapsed = Date.now() - this.plantedTime;
        const remaining = Math.max(this.seedType.growthTime - elapsed, 0);
        return remaining;
    }
}

// 成長系統
class GrowthSystem {
    static getGrowthVisual(stage, seedType) {
        const visuals = {
            seed: '🌱',
            sprout: '🌿',
            growing: '🌾',
            ready: seedType.emoji
        };
        return visuals[stage] || '🌱';
    }

    static getGrowthDescription(stage, timeRemaining = 0) {
        const descriptions = {
            seed: '種子剛種下',
            sprout: '開始發芽了',
            growing: '茁壯成長中',
            ready: '可以收穫了！'
        };

        if (stage !== 'ready' && timeRemaining > 0) {
            const minutes = Math.ceil(timeRemaining / 1000 / 60);
            return descriptions[stage] + '<br>還需 ' + minutes + ' 分鐘';
        }

        return descriptions[stage];
    }
}

// 玩家類別
class Player {
    constructor() {
        this.money = 100;
        this.level = 1;
        this.experience = 0;
        this.unlockedSeeds = ['carrot'];
        this.achievements = [];
        this.stats = {
            totalHarvests: 0,
            totalEarnings: 0,
            startTime: Date.now()
        };
    }

    buySeed(seedType, quantity = 1) {
        const totalCost = seedType.cost * quantity;
        if (this.money < totalCost) return false;

        this.money -= totalCost;
        this.gainExperience(quantity * 2);
        return true;
    }

    sellHarvest(seedType, quantity = 1) {
        const totalEarning = seedType.sellPrice * quantity;
        this.money += totalEarning;
        this.stats.totalEarnings += totalEarning;
        this.stats.totalHarvests += quantity;
        this.gainExperience(quantity * 5);

        this.checkSeedUnlocks();
        this.checkAchievements();
        return totalEarning;
    }

    gainExperience(exp) {
        this.experience += exp;
        const newLevel = Math.floor(this.experience / 100) + 1;

        if (newLevel > this.level) {
            const oldLevel = this.level;
            this.level = newLevel;
            this.onLevelUp(oldLevel);
        }
    }

    onLevelUp(oldLevel) {
        const bonus = this.level * 50;
        this.money += bonus;

        gameUI.showNotification(
            '🎉 升級到等級 ' + this.level + '！獲得 ' + bonus + ' 金錢獎勵！',
            'success'
        );

        this.checkSeedUnlocks();
    }

    checkSeedUnlocks() {
        const unlockConditions = {
            corn: { level: 2, money: 100 },
            strawberry: { level: 5, money: 300 }
        };

        for (const [seedId, condition] of Object.entries(unlockConditions)) {
            if (!this.unlockedSeeds.includes(seedId) &&
                this.level >= condition.level &&
                this.money >= condition.money) {
                this.unlockSeed(seedId);
            }
        }
    }

    unlockSeed(seedId) {
        this.unlockedSeeds.push(seedId);
        const seedType = SEED_TYPES[seedId.toUpperCase()];
        gameUI.showNotification(
            '🔓 解鎖新種子：' + seedType.name + ' ' + seedType.emoji + '！',
            'success'
        );
        gameUI.updateShop();
    }

    checkAchievements() {
        const achievements = [
            {
                id: 'first_harvest',
                name: '初次收穫',
                description: '收穫你的第一株植物',
                condition: () => this.stats.totalHarvests >= 1,
                reward: 50
            },
            {
                id: 'money_maker',
                name: '小富翁',
                description: '累積1000金錢',
                condition: () => this.money >= 1000,
                reward: 100
            },
            {
                id: 'plant_master',
                name: '種植大師',
                description: '總共收穫50株植物',
                condition: () => this.stats.totalHarvests >= 50,
                reward: 500
            },
            {
                id: 'level_master',
                name: '等級達人',
                description: '達到等級10',
                condition: () => this.level >= 10,
                reward: 1000
            }
        ];

        achievements.forEach(achievement => {
            if (!this.achievements.includes(achievement.id) && achievement.condition()) {
                this.achievements.push(achievement.id);
                this.money += achievement.reward;
                gameUI.showAchievement(achievement);
            }
        });
    }

    getPlayTime() {
        return Math.floor((Date.now() - this.stats.startTime) / 1000 / 60);
    }
}

// 花園類別
class Garden {
    constructor(maxPlots = 6) {
        this.plots = Array(maxPlots).fill(null);
    }

    plant(plotIndex, seedType) {

        if (this.plots[plotIndex] !== null) {
            return false;
        }

        this.plots[plotIndex] = new Plant(seedType, Date.now());
        return true;
    }

    harvest(plotIndex) {
        const plant = this.plots[plotIndex];
        if (!plant || !plant.isReadyToHarvest()) return null;

        plant.isHarvested = true;
        const seedType = plant.seedType;
        this.plots[plotIndex] = null;

        return seedType.sellPrice;
    }

    update() {
        let hasReadyPlants = false;
        this.plots.forEach((plant, index) => {
            if (plant && plant.isReadyToHarvest()) {
                hasReadyPlants = true;
            }
        });

        if (hasReadyPlants) {
            document.title = '🌱✨ 小農夫花園 - 植物可收穫！';
        } else {
            document.title = '🌱 小農夫花園';
        }
    }
}

// 商店類別
class Shop {
    constructor(player) {
        this.player = player;
    }

    getAvailableSeeds() {
        return this.player.unlockedSeeds.map(seedId => {
            const seedType = SEED_TYPES[seedId.toUpperCase()];
            return {
                ...seedType,
                canAfford: this.player.money >= seedType.cost,
                profitMargin: ((seedType.sellPrice - seedType.cost) / seedType.cost * 100).toFixed(1)
            };
        });
    }

    purchaseSeed(seedType, quantity = 1) {
        if (this.player.buySeed(seedType, quantity)) {
            gameUI.showNotification(
                `購買了 ${quantity} 個 ${seedType.name} 種子，花費 ${seedType.cost * quantity} 金錢`,
                'info'
            );
            return true;
        }
        return false;
    }

    getSeedRecommendation() {
        const available = this.getAvailableSeeds().filter(seed => seed.canAfford);
        if (available.length === 0) return null;

        return available.reduce((best, current) =>
            current.getProfitRatio() > best.getProfitRatio() ? current : best
        );
    }
}

// 存檔系統
class SaveSystem {
    constructor(gameManager) {
        this.game = gameManager;
        this.saveKey = 'farmingGame_save';
        this.autoSaveInterval = 30000;
        this.setupAutoSave();
    }

    serializeGameState() {
        const gameState = {
            version: '1.0.0',
            timestamp: Date.now(),
            player: {
                money: this.game.player.money,
                level: this.game.player.level,
                experience: this.game.player.experience,
                unlockedSeeds: this.game.player.unlockedSeeds,
                achievements: this.game.player.achievements,
                stats: this.game.player.stats
            },
            garden: {
                plots: this.game.garden.plots.map(plant => {
                    if (plant === null) return null;
                    return {
                        seedTypeId: plant.seedType.id,
                        plantedTime: plant.plantedTime,
                        isHarvested: plant.isHarvested
                    };
                })
            }
        };

        return JSON.stringify(gameState);
    }

    deserializeGameState(saveData) {
        try {
            const gameState = JSON.parse(saveData);

            if (!this.isCompatibleVersion(gameState.version)) {
                throw new Error('存檔版本不相容');
            }

            return gameState;
        } catch (error) {
            console.error('存檔載入失敗:', error);
            return null;
        }
    }

    saveGame() {
        try {
            const saveData = this.serializeGameState();
            localStorage.setItem(this.saveKey, saveData);

            gameUI.showNotification('💾 遊戲已自動保存', 'info');
            return true;
        } catch (error) {
            console.error('保存失敗:', error);
            gameUI.showNotification('💾 保存失敗！', 'error');
            return false;
        }
    }

    loadGame() {
        try {
            const saveData = localStorage.getItem(this.saveKey);
            if (!saveData) return null;

            const gameState = this.deserializeGameState(saveData);
            if (!gameState) return null;

            this.loadPlayerData(gameState.player);
            this.loadGardenData(gameState.garden, gameState.timestamp);

            return gameState;
        } catch (error) {
            console.error('載入失敗:', error);
            return null;
        }
    }

    loadPlayerData(playerData) {
        // 明確載入每個屬性，避免淺拷貝問題
        this.game.player.money = playerData.money || 100;
        this.game.player.level = playerData.level || 1;
        this.game.player.experience = playerData.experience || 0;
        this.game.player.unlockedSeeds = playerData.unlockedSeeds || ['carrot'];
        this.game.player.achievements = playerData.achievements || [];

        // 確保統計資料存在
        this.game.player.stats = playerData.stats || {
            totalHarvests: 0,
            totalEarnings: 0,
            startTime: Date.now()
        };

        // 數據載入完成
    }

    loadGardenData(gardenData, lastSaveTime) {
        const offlineTime = Date.now() - lastSaveTime;
        let offlineEarnings = 0;
        let harvestedPlants = 0;

        gardenData.plots.forEach((plotData, index) => {
            if (plotData === null) {
                this.game.garden.plots[index] = null;
                return;
            }

            const seedType = this.getSeedTypeById(plotData.seedTypeId);
            const plant = new Plant(seedType, plotData.plantedTime);
            plant.isHarvested = plotData.isHarvested;

            const totalGrowthTime = Date.now() - plotData.plantedTime;
            if (totalGrowthTime >= seedType.growthTime && !plant.isHarvested) {
                offlineEarnings += seedType.sellPrice;
                harvestedPlants++;
                this.game.garden.plots[index] = null;
            } else {
                this.game.garden.plots[index] = plant;
            }
        });

        if (offlineEarnings > 0) {
            this.game.player.money += offlineEarnings;
            this.game.player.stats.totalEarnings += offlineEarnings;
            this.game.player.stats.totalHarvests += harvestedPlants;
            this.game.player.gainExperience(harvestedPlants * 5);

            gameUI.showOfflineEarnings(offlineEarnings, harvestedPlants, Math.floor(offlineTime / 1000 / 60));
        }
    }

    getSeedTypeById(seedId) {
        const seedKey = seedId.toUpperCase();
        return SEED_TYPES[seedKey] || SEED_TYPES.CARROT;
    }

    isCompatibleVersion(version) {
        return version === '1.0.0';
    }

    setupAutoSave() {
        setInterval(() => {
            this.saveGame();
        }, this.autoSaveInterval);

        window.addEventListener('beforeunload', () => {
            this.saveGame();
        });

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveGame();
            }
        });
    }

    resetGame() {
        if (confirm('確定要重置遊戲嗎？所有進度將會遺失！')) {
            localStorage.removeItem(this.saveKey);
            location.reload();
        }
    }
}

// 遊戲UI管理器
class GameUI {
    constructor(gameManager) {
        this.game = gameManager;
        this.selectedPlotIndex = null;
        this.initializeUI();
        this.setupEventListeners();
    }

    initializeUI() {
        this.createGardenPlots();
        this.updateAllDisplays();
    }

    setupEventListeners() {
        document.getElementById('save-btn').addEventListener('click', () => {
            this.game.saveSystem.saveGame();
        });

        document.getElementById('reset-btn').addEventListener('click', () => {
            this.game.saveSystem.resetGame();
        });

        document.getElementById('cancel-plant').addEventListener('click', () => {
            this.hidePlantDialog();
        });

        document.getElementById('plant-dialog').addEventListener('click', (e) => {
            if (e.target === document.getElementById('plant-dialog')) {
                this.hidePlantDialog();
            }
        });
    }

    createGardenPlots() {
        const gardenGrid = document.getElementById('garden-grid');
        gardenGrid.innerHTML = '';

        for (let i = 0; i < 6; i++) {
            const plotElement = document.createElement('div');
            plotElement.className = 'plot';
            plotElement.dataset.plotIndex = i;

            plotElement.addEventListener('click', () => this.handlePlotClick(i));
            gardenGrid.appendChild(plotElement);
        }
    }

    handlePlotClick(plotIndex) {
        const plot = this.game.garden.plots[plotIndex];

        if (plot === null) {
            this.showPlantingDialog(plotIndex);
        } else if (plot.isReadyToHarvest()) {
            this.harvestPlant(plotIndex);
        } else {
            const timeRemaining = plot.getTimeRemaining();
            const minutes = Math.ceil(timeRemaining / 1000 / 60);
            this.showNotification(
                `${plot.seedType.name} 還需要 ${minutes} 分鐘才能收穫`,
                'info'
            );
        }
    }

    showPlantingDialog(plotIndex) {
        this.selectedPlotIndex = plotIndex;
        const availableSeeds = this.game.shop.getAvailableSeeds();

        // 確保至少有蘿蔔種子可用
        if (availableSeeds.length === 0) {
            this.showNotification('沒有可用的種子！', 'error');
            return;
        }

        // 只顯示可負擔的種子，但如果沒有則顯示所有種子
        let seedsToShow = availableSeeds.filter(seed => seed.canAfford);
        if (seedsToShow.length === 0) {
            seedsToShow = availableSeeds; // 顯示所有種子，讓玩家知道需要多少錢
        }


        const optionsContainer = document.getElementById('plant-seed-options');
        optionsContainer.innerHTML = '';

        seedsToShow.forEach((seed, index) => {
            const seedOption = document.createElement('div');
            seedOption.className = 'seed-card ' + (seed.canAfford ? 'affordable' : 'locked');
            seedOption.style.cursor = 'pointer';
            seedOption.innerHTML =
                '<div class="seed-header">' +
                    '<span class="seed-emoji">' + seed.emoji + '</span>' +
                    '<div>' +
                        '<div class="seed-name">' + seed.name + '</div>' +
                        '<div class="seed-details">' + seed.description + '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="seed-pricing">' +
                    '<span class="seed-price">💰 ' + seed.cost + '</span>' +
                    '<span class="profit-info">利潤 ' + seed.profitMargin + '%</span>' +
                '</div>';

            // Edge相容的事件處理
            seedOption.addEventListener('click', function(event) {
                event.preventDefault();
                event.stopPropagation();

                if (seed.canAfford) {
                    if (gameUI.plantSeed(plotIndex, seed)) {
                        gameUI.hidePlantDialog();
                    }
                } else {
                    gameUI.showNotification('需要 ' + seed.cost + ' 金錢才能購買 ' + seed.name, 'warning');
                }
            });

            optionsContainer.appendChild(seedOption);
        });

        document.getElementById('plant-dialog').style.display = 'flex';
    }

    hidePlantDialog() {
        const dialog = document.getElementById('plant-dialog');
        if (dialog) {
            dialog.style.display = 'none';
        }
        this.selectedPlotIndex = null;
    }

    plantSeed(plotIndex, seedType) {
        // 先檢查地塊是否為空
        if (this.game.garden.plots[plotIndex] !== null) {
            this.showNotification('這個地塊已經有植物了！', 'error');
            return false;
        }

        // 嘗試購買種子
        if (this.game.shop.purchaseSeed(seedType)) {
            // 種植到地塊
            const plantSuccess = this.game.garden.plant(plotIndex, seedType);

            if (plantSuccess) {
                this.updateAllDisplays();
                this.showNotification('種植了 ' + seedType.name + '！等待 1 分鐘收穫', 'success');
                return true;
            } else {
                this.showNotification('種植失敗！', 'error');
                return false;
            }
        } else {
            this.showNotification('金錢不足！需要 ' + seedType.cost + ' 金錢', 'error');
            return false;
        }
    }

    harvestPlant(plotIndex) {
        const plant = this.game.garden.plots[plotIndex];
        const earnings = this.game.garden.harvest(plotIndex);

        if (earnings) {
            this.game.player.sellHarvest(plant.seedType);
            this.updateAllDisplays();
            this.showNotification(
                `收穫了 ${plant.seedType.name}！獲得 ${earnings} 金錢！`,
                'success'
            );
        }
    }

    updateAllDisplays() {
        this.updatePlayerInfo();
        this.updateGardenDisplay();
        this.updateShop();
        this.updateStats();
    }

    updatePlayerInfo() {
        document.getElementById('player-money').textContent = this.game.player.money;
        document.getElementById('player-level').textContent = this.game.player.level;
        document.getElementById('player-exp').textContent = this.game.player.experience;
    }

    updateGardenDisplay() {
        this.game.garden.plots.forEach((plant, index) => {
            this.updatePlotDisplay(index);
        });
    }

    updatePlotDisplay(plotIndex) {
        const plotElement = document.querySelector('[data-plot-index="' + plotIndex + '"]');
        const plant = this.game.garden.plots[plotIndex];


        if (!plotElement) {
            console.error('找不到地塊元素 ' + plotIndex);
            return;
        }

        if (plant === null) {
            plotElement.className = 'plot';
            plotElement.innerHTML =
                '<div class="plant-visual">🌱</div>' +
                '<div class="plant-info">空地塊<br>點擊種植</div>';
        } else {
            const stage = plant.getGrowthStage();
            const progress = plant.getGrowthProgress();
            const visual = GrowthSystem.getGrowthVisual(stage, plant.seedType);
            const description = GrowthSystem.getGrowthDescription(stage, plant.getTimeRemaining());

            plotElement.className = 'plot planted ' + (stage === 'ready' ? 'ready' : '');
            plotElement.innerHTML =
                '<div class="plant-visual">' + visual + '</div>' +
                '<div class="plant-info">' +
                    plant.seedType.name + '<br>' +
                    description +
                '</div>' +
                '<div class="progress-bar">' +
                    '<div class="progress-fill" style="width: ' + (progress * 100) + '%"></div>' +
                '</div>';
        }
    }

    updateShop() {
        const seedInventory = document.getElementById('seed-inventory');
        const availableSeeds = this.game.shop.getAvailableSeeds();

        seedInventory.innerHTML = '';

        availableSeeds.forEach(seed => {
            const seedCard = document.createElement('div');
            seedCard.className = 'seed-card ' + (seed.canAfford ? 'affordable' : 'locked');
            seedCard.innerHTML =
                '<div class="seed-header">' +
                    '<span class="seed-emoji">' + seed.emoji + '</span>' +
                    '<div>' +
                        '<div class="seed-name">' + seed.name + '</div>' +
                        '<div class="seed-details">' + seed.description + '</div>' +
                    '</div>' +
                '</div>' +
                '<div class="seed-pricing">' +
                    '<span class="seed-price">成本: ' + seed.cost + ' | 收益: ' + seed.sellPrice + '</span>' +
                    '<span class="profit-info">利潤率: ' + seed.profitMargin + '%</span>' +
                '</div>';

            seedInventory.appendChild(seedCard);
        });

        // 更新推薦
        const recommendation = this.game.shop.getSeedRecommendation();
        const recommendationDiv = document.getElementById('shop-recommendation');

        if (recommendation) {
            recommendationDiv.innerHTML =
                '<h4>💡 推薦種子</h4>' +
                '<p>' + recommendation.emoji + ' <strong>' + recommendation.name + '</strong> - 利潤率最高 (' + recommendation.profitMargin + '%)</p>';
        } else {
            recommendationDiv.innerHTML = '<h4>💰 存更多錢來解鎖新種子！</h4>';
        }
    }

    updateStats() {
        document.getElementById('total-harvests').textContent = this.game.player.stats.totalHarvests;
        document.getElementById('total-earnings').textContent = this.game.player.stats.totalEarnings;
        document.getElementById('play-time').textContent = this.game.player.getPlayTime();
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        document.getElementById('notifications').appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 4000);
    }

    showOfflineEarnings(earnings, plants, minutes) {
        const notification = document.createElement('div');
        notification.className = 'notification offline-earnings';
        notification.innerHTML = `
            <h4>🌙 離線收益</h4>
            <p>離線了 ${minutes} 分鐘</p>
            <p>自動收穫了 ${plants} 株植物</p>
            <p>獲得了 ${earnings} 金錢！</p>
        `;

        document.getElementById('notifications').appendChild(notification);

        setTimeout(() => {
            notification.remove();
        }, 8000);
    }

    showAchievement(achievement) {
        const popup = document.getElementById('achievement-popup');
        const details = document.getElementById('achievement-details');

        details.innerHTML = `
            <h4>${achievement.name}</h4>
            <p>${achievement.description}</p>
            <p><strong>獎勵: ${achievement.reward} 金錢</strong></p>
        `;

        popup.style.display = 'block';

        setTimeout(() => {
            popup.style.display = 'none';
        }, 4000);
    }
}

// 遊戲主管理器
class GameManager {
    constructor() {
        this.player = new Player();
        this.garden = new Garden();
        this.shop = new Shop(this.player);
        this.saveSystem = new SaveSystem(this);
        this.ui = new GameUI(this);

        this.loadGame();
        this.startGameLoop();
    }

    loadGame() {
        const gameState = this.saveSystem.loadGame();
        if (gameState) {
            // 載入現有存檔
        } else {
            // 開始新遊戲
        }
        this.ui.updateAllDisplays();
    }

    startGameLoop() {
        setInterval(() => {
            this.garden.update();
            this.ui.updateGardenDisplay();
            this.ui.updateStats();
        }, 1000);
    }
}

// 全局變量
let gameManager;
let gameUI;

// 遊戲初始化
document.addEventListener('DOMContentLoaded', () => {
    gameManager = new GameManager();
    gameUI = gameManager.ui;
});