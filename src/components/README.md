# components · UI 组件

游戏大厅与各游戏的界面组件（React 函数组件 + 独立 CSS）。

- `Home.js` + `home.css`：游戏大厅首页（Hero 介绍 + 游戏卡片网格）。
- 六款小游戏组件（各带同名 `.css`）：`TicTacToe.js`（井字棋）、`Game2048.js`（2048）、`Snake.js`（贪吃蛇）、`Tetris.js`（俄罗斯方块）、`Memory.js`（记忆翻牌）、`Minesweeper.js`（扫雷，用 iframe 嵌入 `public/minesweeper/index.html`）。
- `board.js` + `board.css`：**五子棋**棋盘（15×15，落子、最后一手标记、胜负横幅）。
- `control.js` + `control.css`：**五子棋**控制面板（开始 / 悔棋 / 认输、难度、「电脑先手」、「禁手规则」开关、开局库、手数显示、棋局导入导出）。
