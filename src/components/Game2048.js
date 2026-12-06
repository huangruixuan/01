import { useCallback, useEffect, useState } from 'react';
import './game2048.css';

const SIZE = 4;
const emptyGrid = () => Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
const clone = (g) => g.map((r) => r.slice());

const addRandom = (g) => {
  const empties = [];
  for (let i = 0; i < SIZE; i += 1) {
    for (let j = 0; j < SIZE; j += 1) {
      if (g[i][j] === 0) empties.push([i, j]);
    }
  }
  if (!empties.length) return;
  const [i, j] = empties[Math.floor(Math.random() * empties.length)];
  g[i][j] = Math.random() < 0.9 ? 2 : 4;
};

const slideRow = (row) => {
  const arr = row.filter((v) => v !== 0);
  const out = [];
  let gained = 0;
  for (let i = 0; i < arr.length; i += 1) {
    if (i < arr.length - 1 && arr[i] === arr[i + 1]) {
      out.push(arr[i] * 2);
      gained += arr[i] * 2;
      i += 1;
    } else {
      out.push(arr[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { row: out, gained };
};

const moveGrid = (grid, dir) => {
  const g = clone(grid);
  let moved = false;
  let gained = 0;
  if (dir === 'left' || dir === 'right') {
    for (let i = 0; i < SIZE; i += 1) {
      let row = g[i];
      if (dir === 'right') row = row.slice().reverse();
      const r = slideRow(row);
      gained += r.gained;
      let newRow = r.row;
      if (dir === 'right') newRow = newRow.slice().reverse();
      for (let j = 0; j < SIZE; j += 1) {
        if (g[i][j] !== newRow[j]) moved = true;
        g[i][j] = newRow[j];
      }
    }
  } else {
    for (let j = 0; j < SIZE; j += 1) {
      let col = [];
      for (let i = 0; i < SIZE; i += 1) col.push(g[i][j]);
      if (dir === 'down') col = col.slice().reverse();
      const r = slideRow(col);
      gained += r.gained;
      let newCol = r.row;
      if (dir === 'down') newCol = newCol.slice().reverse();
      for (let i = 0; i < SIZE; i += 1) {
        if (g[i][j] !== newCol[i]) moved = true;
        g[i][j] = newCol[i];
      }
    }
  }
  return { grid: g, moved, gained };
};

const canMove = (g) => {
  for (let i = 0; i < SIZE; i += 1) {
    for (let j = 0; j < SIZE; j += 1) {
      if (g[i][j] === 0) return true;
      if (i < SIZE - 1 && g[i][j] === g[i + 1][j]) return true;
      if (j < SIZE - 1 && g[i][j] === g[i][j + 1]) return true;
    }
  }
  return false;
};

const initGrid = () => {
  const g = emptyGrid();
  addRandom(g);
  addRandom(g);
  return g;
};

const TILE_COLORS = {
  2: ['#eee4da', '#776e65'], 4: ['#ede0c8', '#776e65'], 8: ['#f2b179', '#ffffff'],
  16: ['#f59563', '#ffffff'], 32: ['#f67c5f', '#ffffff'], 64: ['#f65e3b', '#ffffff'],
  128: ['#edcf72', '#ffffff'], 256: ['#edcc61', '#ffffff'], 512: ['#edc850', '#ffffff'],
  1024: ['#edc53f', '#ffffff'], 2048: ['#edc22e', '#ffffff'],
};

const KEY_MAP = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down',
  A: 'left', D: 'right', W: 'up', S: 'down',
};

function Game2048() {
  const [grid, setGrid] = useState(initGrid);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [over, setOver] = useState(false);
  const [won, setWon] = useState(false);

  const move = useCallback((dir) => {
    if (over) return;
    const res = moveGrid(grid, dir);
    if (!res.moved) return;
    addRandom(res.grid);
    setGrid(res.grid);
    if (res.gained) setScore((s) => s + res.gained);
    if (!won && res.grid.flat().some((v) => v >= 2048)) setWon(true);
    if (!canMove(res.grid)) setOver(true);
  }, [grid, over, won]);

  useEffect(() => {
    if (score > best) setBest(score);
  }, [score, best]);

  useEffect(() => {
    const onKey = (e) => {
      const dir = KEY_MAP[e.key];
      if (dir) {
        e.preventDefault();
        move(dir);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [move]);

  const restart = () => {
    setGrid(initGrid());
    setScore(0);
    setOver(false);
    setWon(false);
  };

  return (
    <div className="g2048-wrap">
      <div className="g2048-bar">
        <div className="g2048-scores">
          <div className="score-box"><span>得分</span><strong>{score}</strong></div>
          <div className="score-box"><span>最高</span><strong>{best}</strong></div>
        </div>
        <button type="button" className="reset-btn" onClick={restart}>重新开始</button>
      </div>

      <div className="g2048-board">
        {grid.map((row, i) => row.map((v, j) => {
          const colors = TILE_COLORS[v] || ['#3c3a32', '#ffffff'];
          return (
            <div
              key={`${i}-${j}`}
              className={`tile ${v ? 'filled' : ''} ${v >= 1024 ? 'big' : ''}`}
              style={v ? { background: colors[0], color: colors[1] } : undefined}
            >
              {v || ''}
            </div>
          );
        }))}
      </div>

      <div className="g2048-pad">
        <button type="button" onClick={() => move('up')} aria-label="上">▲</button>
        <div>
          <button type="button" onClick={() => move('left')} aria-label="左">◀</button>
          <button type="button" onClick={() => move('down')} aria-label="下">▼</button>
          <button type="button" onClick={() => move('right')} aria-label="右">▶</button>
        </div>
      </div>

      <p className="g2048-hint">用方向键（或 W / A / S / D，或下方按钮）滑动方块，相同数字合并翻倍，凑出 2048。</p>

      {won && !over && <div className="g2048-banner win">🎉 你拼出了 2048！可以继续挑战更高分。</div>}
      {over && <div className="g2048-banner over">游戏结束 · 点击「重新开始」再来一局</div>}
    </div>
  );
}

export default Game2048;
