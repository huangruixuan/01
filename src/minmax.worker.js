import Board from './ai/board';
import { minmax, resetSearchStats, searchStats } from './ai/candidate/minmax';
import { assessScore } from './ai/scoreAssessment';
import { analyzeForbidden } from './ai/forbidden';
import { board_size } from './config';

// @ts-ignore
onmessage = function (event) {
  const { action, payload } = event.data;
  let res = null;
  switch (action) {
    case 'start':
      res = start(
        payload.board_size, payload.aiFirst, payload.depth,
        payload.openingBook, payload.openingBookMode, payload.forbiddenRule,
      );
      break;
    case 'move':
      res = move(payload.position, payload.depth, payload.openingBook, payload.openingBookMode, payload.forbiddenRule);
      break;
    case 'undo':
      res = undo();
      break;
    case 'load':
      res = load(payload);
      break;
    case 'end':
      res = end();
      break;
    default:
      break;
  }
  postMessage({
    action,
    payload: res,
  });
};

let board = new Board(board_size);
let currentAiFirst = true;
let forbiddenEnabled = true; // 黑棋禁手规则开关（由前端设置传入）
let score = 0, bestPath = [], currentDepth = 0;
let scoreAssessment = assessScore(0, []);
let openingBookDebug = {
  enabled: true, hit: false, adopted: false, selectedMove: null, candidates: [],
};

const getBoardData = () => {
  return {
    board: JSON.parse(JSON.stringify(board.board)),
    winner: board.getWinner(),
    current_player: board.role,
    history: JSON.parse(JSON.stringify(board.history)),
    size: board.size,
    aiFirst: currentAiFirst,
    gameOver: board.isGameOver(),
    score,
    scoreAssessment,
    bestPath,
    currentDepth,
    openingBookDebug,
  }
};

// 判断黑棋在 (x,y) 落子是否构成禁手（三三/四四/长连）。返回 null=合法，字符串=禁手类型，'occupied'=该点已有子。
const blackForbiddenAt = (x, y) => {
  if (!board.board[x] || board.board[x][y] !== 0) return 'occupied';
  const copy = board.board.map((row) => row.slice());
  copy[x][y] = 1;
  return analyzeForbidden(copy, x, y, 1);
};

// 当 AI 执黑、且其搜索选点构成禁手时，改选一个不构成禁手、评估最高的合法点。
const pickLegalBlackMove = (suggested) => {
  if (!forbiddenEnabled) return suggested; // 关闭禁手规则时不做任何约束
  if (suggested && blackForbiddenAt(suggested[0], suggested[1]) === null) {
    return suggested; // 原选点合法，直接采用
  }
  let candidates = [];
  try {
    candidates = board.getValuableMoves(1).filter(([x, y]) => board.board[x][y] === 0);
  } catch (e) {
    candidates = [];
  }
  if (!candidates.length) candidates = board.getValidMoves();

  let best = null;
  let bestScore = -Infinity;
  for (let idx = 0; idx < candidates.length; idx += 1) {
    const [x, y] = candidates[idx];
    if (board.board[x][y] !== 0) continue;
    if (blackForbiddenAt(x, y) !== null) continue;
    board.put(x, y, 1);
    const s = board.evaluate(1);
    board.undo();
    if (s > bestScore) {
      bestScore = s;
      best = [x, y];
    }
  }
  if (best) return best;

  // 极端兜底：候选里全禁手，则全盘找一个非禁手空点
  const all = board.getValidMoves();
  for (let idx = 0; idx < all.length; idx += 1) {
    const [x, y] = all[idx];
    if (blackForbiddenAt(x, y) === null) return [x, y];
  }
  return suggested;
};

const search = (depth, openingBook = true, openingBookMode = 'strength') => {
  resetSearchStats();
  const result = minmax(board, board.role, depth, true, {
    disableOpeningBook: !openingBook,
    openingBookMode,
  });
  openingBookDebug = {
    enabled: openingBook,
    mode: openingBookMode,
    hit: openingBook && searchStats.bookHits > 0,
    adopted: searchStats.openingBook?.adopted === true,
    selectedMove: searchStats.openingBook?.selectedMove || null,
    candidates: searchStats.openingBook?.candidates || [],
  };
  return result;
};

export const start = (
  board_size, aiFirst = true, depth = 4, openingBook = true, openingBookMode = 'strength', forbiddenRule = true,
) => {
  console.log('start', board_size, aiFirst, depth);
  forbiddenEnabled = forbiddenRule !== false;
  board = new Board(board_size);
  currentAiFirst = aiFirst;
  score = 0;
  scoreAssessment = assessScore(0, []);
  openingBookDebug = {
    enabled: openingBook, mode: openingBookMode,
    hit: false, adopted: false, selectedMove: null, candidates: [],
  };
  try {
    if (aiFirst) {
      const res = search(depth, openingBook, openingBookMode);
      let move;
      // 电脑先手 => AI 执黑，需遵守黑棋禁手
      [score, move, bestPath, currentDepth] = res;
      scoreAssessment = assessScore(score, searchStats.scoreTrace, searchStats.openingBook?.adopted === true);
      move = pickLegalBlackMove(move);
      board.put(move[0], move[1]);
    }
  } catch (e) {
    console.log(e);
  }
  return getBoardData();
};

export const move = (
  position, depth, openingBook = true, openingBookMode = 'strength', forbiddenRule = true,
) => {
  forbiddenEnabled = forbiddenRule !== false;
  openingBookDebug = {
    enabled: openingBook, mode: openingBookMode,
    hit: false, adopted: false, selectedMove: null, candidates: [],
  };
  // 人类执黑时，若落点是禁手则拒绝（正常情况下前端已拦截，这里作为防御性校验）
  if (forbiddenEnabled && board.role === 1) {
    const f = blackForbiddenAt(position[0], position[1]);
    if (f && f !== 'occupied') {
      return { ...getBoardData(), illegalForbidden: f };
    }
  }
  try {
    board.put(position[0], position[1]);
  } catch (e) {
    console.log(e);
  }
  if (!board.isGameOver()) {
    const res = search(depth, openingBook, openingBookMode);
    let move;
    [score, move, bestPath, currentDepth] = res;
    scoreAssessment = assessScore(score, searchStats.scoreTrace, searchStats.openingBook?.adopted === true);
    // 若此刻轮到黑棋（AI 执黑），且 AI 选点构成禁手，则改选合法点
    if (board.role === 1) {
      move = pickLegalBlackMove(move);
    }
    board.put(move[0], move[1]);
  }
  return getBoardData();
};

export const load = ({
  size, aiFirst, depth, openingBook, history, forbiddenRule = true,
}) => {
  forbiddenEnabled = forbiddenRule !== false;
  currentAiFirst = Boolean(aiFirst);
  const loadedDepth = Number(depth) || 6;
  const loadedBook = Boolean(openingBook);
  board = new Board(Number(size) || 15);
  score = 0;
  bestPath = [];
  currentDepth = 0;
  scoreAssessment = assessScore(0, []);
  openingBookDebug = {
    enabled: loadedBook, mode: 'strength',
    hit: false, adopted: false, selectedMove: null, candidates: [],
  };

  try {
    for (const { i, j, role } of history) {
      board.put(i, j, role);
    }
  } catch (e) {
    console.log(e);
  }

  // 棋局未结束且轮到 AI 时，自动走一步，保持“导入后轮到玩家或已结束”的交互一致性。
  const aiRole = currentAiFirst ? 1 : -1;
  if (!board.isGameOver() && board.role === aiRole) {
    try {
      const res = search(loadedDepth, loadedBook, 'strength');
      let move;
      [score, move, bestPath, currentDepth] = res;
      scoreAssessment = assessScore(score, searchStats.scoreTrace, searchStats.openingBook?.adopted === true);
      if (board.role === 1) {
        move = pickLegalBlackMove(move);
      }
      board.put(move[0], move[1]);
    } catch (e) {
      console.log(e);
    }
  }
  return getBoardData();
};

export const end = () => {
  // do nothing
  return getBoardData();
};

export const undo = () => {
  board.undo();
  board.undo();
  return getBoardData();
}
