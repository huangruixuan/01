# store · Redux 状态

- `store.js`：`configureStore`，注册 `game` reducer。
- `gameSlice.js`：**五子棋对局**的状态与异步 action（开始对局、落子、悔棋、认输、导入棋局），对接 `bridge.js` 的 Web Worker；含难度、禁手开关（`forbiddenRule`）、开局库等设置。

> 其余小游戏使用组件内部 state，不经过 Redux。
