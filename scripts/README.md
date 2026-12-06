# scripts · 五子棋 AI 开发工具

用于「小游戏综合平台」中 **五子棋** 引擎的棋力评测、战术校验、性能基准等脚本（Node.js，多数以 `ai:` 前缀注册在 `package.json`）。与游戏大厅的运行无关，仅供引擎开发/回归使用。

- `ai-evaluate-strength.cjs`：候选引擎 vs 基线（HEAD）的 Elo 评测（颜色互换、开局库、置信区间）。
- `ai-tactical-suite.cjs`：战术题库正确性（必须全过）。
- `ai-score-stability.cjs`：评分稳定性 / 一致性。
- 其余 `ai-*.js` runner：搜索一致性、PVS 性能、开局库生成与验证、Gomocup 对局、节点/耗时基准等。
- `build-ai.cjs`：构建 AI 相关产物。
