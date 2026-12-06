# ai · 五子棋 AI 引擎（子项目）

这里是「小游戏综合平台」中 **五子棋** 子项目的 AI 与规则引擎（其余小游戏各自独立实现，不使用本目录）。纯前端 JavaScript。

- `board.js`：棋盘状态、落子 / 悔棋、胜负判定。
- `minmax.js`、`candidate/minmax.js`、`baseline/minmax.js`：极小化极大 + Alpha-Beta / PVS / VCT / VCF 搜索（`candidate/` 为当前主力）。
- `eval.js`、`shape.js`、`position.js`：评估函数与棋形识别。
- `forbidden.js`：**黑棋禁手判定**（三三 / 四四 / 长连，可开关）。
- `openingBook.js` + `opening-book/`：实战开局库。
- `zobrist.js`、`cache.js`：Zobrist 哈希与置换表 / 缓存。
- `scoreAssessment.js`：局面评估文案；`gameSerialization.js`：对局导入 / 导出。
- `fixtures/`、`tests/`：测试与开局数据；`EXPERIMENTS.md`：棋力实验记录。
