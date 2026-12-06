import { useEffect, useReducer, useRef } from 'react';
import './tetris.css';

const COLS = 10;
const ROWS = 20;
const GRAVITY_MS = 650;

const SHAPES = {
  I: [[1, 1, 1, 1]],
  O: [[1, 1], [1, 1]],
  T: [[0, 1, 0], [1, 1, 1]],
  S: [[0, 1, 1], [1, 1, 0]],
  Z: [[1, 1, 0], [0, 1, 1]],
  J: [[1, 0, 0], [1, 1, 1]],
  L: [[0, 0, 1], [1, 1, 1]],
};
const COLORS = { I: '#4bc0c0', O: '#f2c14e', T: '#b06ee0', S: '#5bc46b', Z: '#e26d6d', J: '#5b8ce0', L: '#e7943f' };
const KEYS = Object.keys(SHAPES);

const emptyBoard = () => Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const rotate = (m) => {
  const rows = m.length;
  const cols = m[0].length;
  const out = Array.from({ length: cols }, () => Array(rows).fill(0));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      out[c][rows - 1 - r] = m[r][c];
    }
  }
  return out;
};

const randPiece = () => {
  const k = KEYS[Math.floor(Math.random() * KEYS.length)];
  return { cells: SHAPES[k].map((row) => row.slice()), color: COLORS[k] };
};

function Tetris() {
  const [, force] = useReducer((x) => x + 1, 0);
  const boardRef = useRef(emptyBoard());
  const pieceRef = useRef(null);
  const nextRef = useRef(null);
  const statusRef = useRef('ready'); // ready | playing | paused | over
  const scoreRef = useRef(0);
  const linesRef = useRef(0);

  const collides = (cells, x, y) => {
    const b = boardRef.current;
    for (let r = 0; r < cells.length; r += 1) {
      for (let c = 0; c < cells[r].length; c += 1) {
        if (!cells[r][c]) continue;
        const by = y + r;
        const bx = x + c;
        if (bx < 0 || bx >= COLS || by >= ROWS) return true;
        if (by >= 0 && b[by][bx]) return true;
      }
    }
    return false;
  };

  const spawn = () => {
    const p = nextRef.current || randPiece();
    nextRef.current = randPiece();
    const width = p.cells[0].length;
    const x = Math.floor((COLS - width) / 2);
    const y = 0;
    pieceRef.current = { cells: p.cells, color: p.color, x, y };
    if (collides(p.cells, x, y)) statusRef.current = 'over';
  };

  const lockAndNext = () => {
    const b = boardRef.current.map((row) => row.slice());
    const p = pieceRef.current;
    for (let r = 0; r < p.cells.length; r += 1) {
      for (let c = 0; c < p.cells[r].length; c += 1) {
        if (p.cells[r][c]) {
          const by = p.y + r;
          const bx = p.x + c;
          if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) b[by][bx] = p.color;
        }
      }
    }
    const remaining = b.filter((row) => row.some((v) => v));
    const cleared = ROWS - remaining.length;
    while (remaining.length < ROWS) remaining.unshift(Array(COLS).fill(0));
    boardRef.current = remaining;
    if (cleared > 0) {
      linesRef.current += cleared;
      scoreRef.current += [0, 100, 300, 500, 800][cleared] || 800;
    }
    spawn();
    force();
  };

  const stepDown = () => {
    if (statusRef.current !== 'playing') return;
    const p = pieceRef.current;
    if (collides(p.cells, p.x, p.y + 1)) lockAndNext();
    else { p.y += 1; force(); }
  };

  const moveX = (dx) => {
    if (statusRef.current !== 'playing') return;
    const p = pieceRef.current;
    if (!collides(p.cells, p.x + dx, p.y)) { p.x += dx; force(); }
  };

  const rotatePiece = () => {
    if (statusRef.current !== 'playing') return;
    const p = pieceRef.current;
    const rc = rotate(p.cells);
    const kicks = [0, -1, 1, -2, 2];
    for (let i = 0; i < kicks.length; i += 1) {
      if (!collides(rc, p.x + kicks[i], p.y)) {
        p.cells = rc;
        p.x += kicks[i];
        force();
        return;
      }
    }
  };

  const hardDrop = () => {
    if (statusRef.current !== 'playing') return;
    const p = pieceRef.current;
    while (!collides(p.cells, p.x, p.y + 1)) p.y += 1;
    lockAndNext();
  };

  const reset = () => {
    boardRef.current = emptyBoard();
    pieceRef.current = null;
    nextRef.current = randPiece();
    scoreRef.current = 0;
    linesRef.current = 0;
    statusRef.current = 'ready';
    force();
  };

  const startGame = () => {
    reset();
    statusRef.current = 'playing';
    spawn();
    force();
  };

  const togglePause = () => {
    if (statusRef.current === 'playing') { statusRef.current = 'paused'; force(); }
    else if (statusRef.current === 'paused') { statusRef.current = 'playing'; force(); }
    else { startGame(); }
  };

  const stepRef = useRef(stepDown);
  stepRef.current = stepDown;
  useEffect(() => {
    const id = setInterval(() => { if (statusRef.current === 'playing') stepRef.current(); }, GRAVITY_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      const k = e.key;
      if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' '].includes(k)) e.preventDefault();
      if (statusRef.current === 'ready' || statusRef.current === 'over') {
        if (k === ' ' || k === 'Enter') startGame();
        return;
      }
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') moveX(-1);
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') moveX(1);
      else if (k === 'ArrowDown' || k === 's' || k === 'S') stepDown();
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') rotatePiece();
      else if (k === ' ') hardDrop();
      else if (k === 'p' || k === 'P') togglePause();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const display = boardRef.current.map((row) => row.slice());
  const p = pieceRef.current;
  if (p && (statusRef.current === 'playing' || statusRef.current === 'paused')) {
    for (let r = 0; r < p.cells.length; r += 1) {
      for (let c = 0; c < p.cells[r].length; c += 1) {
        if (p.cells[r][c]) {
          const by = p.y + r;
          const bx = p.x + c;
          if (by >= 0 && by < ROWS && bx >= 0 && bx < COLS) display[by][bx] = p.color;
        }
      }
    }
  }

  const cells = [];
  for (let r = 0; r < ROWS; r += 1) {
    for (let c = 0; c < COLS; c += 1) {
      const v = display[r][c];
      cells.push(<div key={`${r}-${c}`} className="tet-cell" style={v ? { background: v } : undefined} />);
    }
  }

  const nextP = nextRef.current;
  const nextCells = [];
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      let col = null;
      if (nextP && nextP.cells[r] && nextP.cells[r][c]) col = nextP.color;
      nextCells.push(<div key={`${r}-${c}`} className="tet-next-cell" style={col ? { background: col } : undefined} />);
    }
  }

  let statusText;
  if (statusRef.current === 'ready') statusText = '按空格 / 点击开始';
  else if (statusRef.current === 'playing') statusText = `分数：${scoreRef.current}　行：${linesRef.current}`;
  else if (statusRef.current === 'paused') statusText = '已暂停';
  else statusText = `游戏结束 · 分数：${scoreRef.current}`;

  return (
    <div className="tet-wrap">
      <div className="tet-main">
        <div className="game-bar">
          <div className="tet-status">{statusText}</div>
          <div className="sk-controls">
            <button type="button" className="reset-btn" onClick={togglePause}>{statusRef.current === 'paused' ? '继续' : '开始/暂停'}</button>
            <button type="button" className="reset-btn" onClick={startGame}>重开</button>
          </div>
        </div>
        <div className="tet-board" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>{cells}</div>
      </div>
      <aside className="tet-side">
        <div className="tet-next-label">下一个</div>
        <div className="tet-next">{nextCells}</div>
        <div className="tet-pad">
          <button type="button" onClick={rotatePiece}>旋转 ↑</button>
          <div>
            <button type="button" onClick={() => moveX(-1)} aria-label="左">◀</button>
            <button type="button" onClick={stepDown} aria-label="下">▼</button>
            <button type="button" onClick={() => moveX(1)} aria-label="右">▶</button>
          </div>
          <button type="button" onClick={hardDrop}>直落 ⤓</button>
        </div>
        <p className="tet-hint">←→ 移动 · ↑ 旋转 · ↓ 下落 · 空格直落 · P 暂停</p>
      </aside>
    </div>
  );
}

export default Tetris;
