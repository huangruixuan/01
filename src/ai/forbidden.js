// 黑棋禁手判定：三三、四四、长连（六子及以上）
// 规则（按需求）：
//   - 黑棋落子后，若在两条（及以上）线上同时形成“活三” => 三三禁手
//   - 若在两条（及以上）线上同时形成“四”（可一步成五） => 四四禁手
//   - 若落子后形成 6 子及以上连成一线 => 长连禁手
//   - 白棋无禁手；恰好成五按获胜处理（不算禁手）
//   - 被白子（或棋盘边界）堵死、无法再发展成活四/五的三/四不计入禁手
//
// 棋盘表示：15x15 二维数组，值 0=空、1=黑、-1=白。
// analyzeForbidden 假定 board[x][y] 处【已经】落有黑子(role=1)。

const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

// 取以 (x,y) 为中心、沿 (dx,dy) 方向的 9 格窗口（偏移 -4..+4，中心 index=4）
// 映射：X=己方(role)、O=对方、.=空、W=边界外（视作阻挡）
function buildLine(board, x, y, dx, dy, role) {
  const size = board.length;
  const line = [];
  for (let k = -4; k <= 4; k += 1) {
    const nx = x + k * dx;
    const ny = y + k * dy;
    if (nx < 0 || nx >= size || ny < 0 || ny >= size) {
      line.push('W');
      continue;
    }
    const v = board[nx][ny];
    if (v === role) line.push('X');
    else if (v === 0) line.push('.');
    else line.push('O');
  }
  return line;
}

// 包含中心(index 4)的连续 X 段
function centerRun(line) {
  let l = 4;
  let r = 4;
  while (l - 1 >= 0 && line[l - 1] === 'X') l -= 1;
  while (r + 1 < line.length && line[r + 1] === 'X') r += 1;
  return { start: l, end: r, length: r - l + 1 };
}

// 本方向是否构成“四”：存在一个空点，落子后使含中心的连续段恰好为 5（可一步成五）
function lineHasFour(line) {
  for (let e = 0; e < line.length; e += 1) {
    if (line[e] !== '.') continue;
    const copy = line.slice();
    copy[e] = 'X';
    if (centerRun(copy).length === 5) return true;
  }
  return false;
}

// 本方向是否构成“活三”：存在一个空点，落子后使含中心的连续段恰好为 4 且两端皆空（可成活四）
function lineHasOpenThree(line) {
  for (let e = 0; e < line.length; e += 1) {
    if (line[e] !== '.') continue;
    const copy = line.slice();
    copy[e] = 'X';
    const run = centerRun(copy);
    if (run.length === 4 && copy[run.start - 1] === '.' && copy[run.end + 1] === '.') {
      return true;
    }
  }
  return false;
}

// board[x][y] 处已落黑子(role=1)。
// 返回 null 或 'overline' | 'four-four' | 'three-three'
export function analyzeForbidden(board, x, y, role = 1) {
  let fours = 0;
  let openThrees = 0;
  let maxRun = 0;
  let hasFive = false;

  for (let d = 0; d < DIRS.length; d += 1) {
    const [dx, dy] = DIRS[d];
    const line = buildLine(board, x, y, dx, dy, role);
    const run = centerRun(line);
    if (run.length === 5) hasFive = true;
    if (run.length > maxRun) maxRun = run.length;
    if (lineHasFour(line)) fours += 1;
    if (lineHasOpenThree(line)) openThrees += 1;
  }

  if (hasFive) return null; // 恰好成五 => 获胜，不算禁手
  if (maxRun >= 6) return 'overline'; // 长连
  if (fours >= 2) return 'four-four'; // 四四
  if (fours === 0 && openThrees >= 2) return 'three-three'; // 三三（四三属合法，故要求无四）
  return null;
}

// board 为干净棋盘(0空/1黑/-1白)，(x,y) 为空点。模拟落黑子后判定是否禁手。
export function isForbiddenMove(board, x, y) {
  const copy = board.map((row) => row.slice());
  copy[x][y] = 1;
  return analyzeForbidden(copy, x, y, 1);
}

export const FORBIDDEN_LABEL = {
  overline: '长连（六子及以上）',
  'four-four': '四四',
  'three-three': '三三',
};
