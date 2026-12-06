# 项目说明（给开发者 / AI 编码代理）

**小游戏综合平台** —— 基于 React 18 的一站式小游戏合集：一个游戏大厅 + 多款独立小游戏 + 五子棋子项目。
本项目由开源五子棋 AI 仓库 [lihongxun945/gobang](https://github.com/lihongxun945/gobang) 扩展改造而来。

## 技术栈
React 18 · Redux Toolkit · Ant Design 5 · react-app-rewired（CRA）。五子棋 AI 为纯前端 JavaScript。

## 常用命令
```bash
npm install          # 安装依赖
npm start            # 本地开发，默认 http://localhost:3000
npm run build        # 生产构建，产物在 build/
npm test             # 运行测试
npm run ai:evaluate  # 五子棋 AI 棋力评测（另有 ai:tactics / ai:score-stability）
```

## 目录结构
- `src/App.js`：应用外壳与视图切换（大厅 ⇄ 各游戏）。
- `src/games/registry.js`：游戏注册表（新增游戏在此登记）。
- `src/components/`：大厅首页与各游戏 UI（含五子棋棋盘/控制面板）。
- `src/ai/`：**五子棋** AI 引擎与禁手判定。
- `src/store/`：Redux（五子棋对局状态）。
- `public/`：静态资源（含 `minesweeper/` 独立扫雷单页）。

## 新增一款小游戏
1. 在 `src/games/registry.js` 追加元数据（`status: 'playable'`）；
2. 在 `src/components/` 实现组件；
3. 在 `src/App.js` 挂渲染分支。

## 部署（GitHub Pages）
仓库名为 `01` → 站点在 `/01/` 子路径。用独立输出目录 + 子路径构建，再推 `gh-pages` 分支：
```bash
PUBLIC_URL=/01/ BUILD_PATH=./pages-build npm run build
# 将 pages-build/ 内容（含 .nojekyll）推到 gh-pages 分支
```
