# games · 游戏注册表

`registry.js` 是小游戏平台的「目录」：数组里每一项是一款游戏的元数据（`id` / 中英文名 / 图标 / `tagline` / `description` 简介 / 标签 / 难度 / 人数 / `status` / 主题色）。

- `status: 'playable'` → 大厅显示「开始游戏 →」按钮，可进入；
- `status: 'soon'` → 显示「敬请期待」占位。
- `getGame(id)` 按 id 查游戏。

新增游戏只需在此追加一项，并在 `src/App.js` 里为它挂上组件即可，大厅卡片会自动出现。
