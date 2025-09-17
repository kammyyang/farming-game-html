# Git 設定說明

## 快速設定步驟

1. **初始化 Git 倉庫**
```bash
git init
```

2. **添加所有檔案**
```bash
git add .
```

3. **第一次提交**
```bash
git commit -m "🌱 初始版本：小農夫養植遊戲 v1.0.0

✨ 功能特色：
- 完整的種植收穫系統
- 三種作物：蘿蔔、玉米、草莓
- 等級與經驗系統
- 成就系統
- 離線收益功能
- 自動存檔系統
- 響應式UI設計
- 跨瀏覽器相容 (Chrome、Firefox、Safari、Edge)

🎮 純HTML+CSS+JavaScript，無需額外依賴
📱 支援桌面和手機瀏覽器"
```

4. **連接到 GitHub**
```bash
# 替換為你的 GitHub 倉庫URL
git remote add origin https://github.com/你的用戶名/小農夫養植遊戲.git
git branch -M main
git push -u origin main
```

## 檔案結構
```
小農夫養植遊戲/
├── index.html      # 主頁面
├── game.js         # 遊戲邏輯
├── styles.css      # 樣式文件
├── README.md       # 專案說明
├── .gitignore      # Git忽略檔案
└── git-setup.md    # 此說明檔案
```

## 建議的 GitHub 專案名稱
- `farming-game-html`
- `simple-farming-game`
- `html-farming-simulator`
- `browser-farming-game`

## GitHub 專案描述
```
🌱 一個純HTML/CSS/JavaScript的簡單養植遊戲，支援種植收穫、等級系統、成就解鎖等功能。跨瀏覽器相容，響應式設計。
```

## 標籤建議
```
html5, css3, javascript, game, farming, browser-game, responsive, localStorage
```