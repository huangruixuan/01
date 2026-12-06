# public · 静态资源

构建时会被原样拷贝到 `build/` 根目录。

- `index.html`：单页应用 HTML 模板（标题「小游戏综合平台 · 游戏中心」）。
- `manifest.json`：PWA 应用清单（名称、图标、主题色）。
- `favicon.ico` / `logo192.png` / `logo512.png`：站点图标。
- `minesweeper/index.html`：**扫雷**独立单页（自带 CSS/JS），由 `src/components/Minesweeper.js` 以 iframe 嵌入。
