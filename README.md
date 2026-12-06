# 小游戏综合平台 · Mini Game Hub

一个基于 **React 18** 的**小游戏综合平台**：一个入口，畅玩多款经典小游戏。首页是游戏大厅，点击卡片即可进入对应的小游戏。界面同时支持亮色 / 暗色主题。

> 本项目由开源五子棋 AI 项目 [lihongxun945/gobang](https://github.com/lihongxun945/gobang) 扩展改造而来：在其 React + 极小化极大 AI 引擎的基础上，重构为「游戏大厅 + 多游戏子项目」的结构，并新增了多款小游戏与「禁手规则」开关。

## 🎮 包含的游戏

| 游戏 | 说明 |
|---|---|
| **五子棋** | 15×15，极小化极大 AI，难度 / 悔棋 / 实战开局库；黑棋三三 / 四四 / 长连禁手**可开关** |
| **井字棋** | 3×3，简单 / 智能（博弈树搜索）两档难度 |
| **2048** | 方向键 / WASD / 按钮滑动合并，计分与最高分，达成 2048 提示 |
| **扫雷** | 初 / 中 / 高三档，计时 + 最佳成绩，首点保平安，右键插旗、双击快速展开、触屏长按标记 |
| **贪吃蛇** | 方向键控制，吃食物变长，撞墙或咬到自己结束 |
| **俄罗斯方块** | 10×20，旋转 / 移动 / 直落，消行计分 + 下一个方块预览 |
| **记忆翻牌** | 4×4 共 8 对，翻牌配对、步数统计 |

## 🚀 快速开始

```bash
npm install      # 安装依赖
npm start        # 本地开发，默认 http://localhost:3000
npm run build    # 生产构建，产物在 build/
```

构建完成后，用任意静态服务器托管 `build/` 目录即可，例如：

```bash
npx serve -s build
# 或者
python3 -m http.server 3000 --directory build
```

> 扫雷是一个独立单页，放在 `public/minesweeper/index.html`，构建后会输出到 `build/minesweeper/index.html`，由游戏大厅通过 iframe 方式嵌入。

## 🗂️ 目录结构（节选）

```
src/
  App.js             # 游戏大厅外壳 + 视图切换（首页 / 各游戏）
  games/registry.js  # 游戏注册表：新增游戏在此登记即可
  components/
    Home.js          # 游戏大厅首页（卡片 + 介绍）
    TicTacToe.js  Game2048.js  Snake.js  Tetris.js  Memory.js  Minesweeper.js
    board.js  control.js     # 五子棋棋盘与控制面板
  ai/                # 五子棋 AI 引擎 + 禁手判定 forbidden.js
public/
  minesweeper/index.html     # 独立扫雷单页
```

## 🧩 如何扩展一款新游戏

1. 在 `src/games/registry.js` 里追加一条游戏元数据（图标、简介、难度，`status` 设为 `playable`）；
2. 在 `src/components/` 下实现对应组件，并在 `src/App.js` 里挂上对应的渲染分支。

完成后，游戏大厅会自动出现这张可玩卡片。

## 🛠️ 技术栈

React 18 · Redux Toolkit · Ant Design 5 · react-app-rewired（CRA）。五子棋 AI 为纯前端 JavaScript 的极小化极大搜索实现。

## 🙏 致谢

五子棋 AI 引擎与初始项目来自 [lihongxun945/gobang](https://github.com/lihongxun945/gobang)（作者 lihongxun945），感谢原作者的开源分享。
