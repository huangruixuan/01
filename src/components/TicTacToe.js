import { useRef, useState } from 'react';
import './tictactoe.css';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

const winnerOf = (b) => {
  for (let i = 0; i < LINES.length; i += 1) {
    const [a, c, d] = LINES[i];
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
  }
  return null;
};
const isFull = (b) => b.every(Boolean);
const emptyCells = (b) => {
  const e = [];
  for (let i = 0; i < 9; i += 1) if (!b[i]) e.push(i);
  return e;
};

// 极小化极大：智能电脑('O')几乎不会失误
function minimax(b, player, depth) {
  const w = winnerOf(b);
  if (w === 'O') return { score: 10 - depth };
  if (w === 'X') return { score: depth - 10 };
  const moves = emptyCells(b);
  if (!moves.length) return { score: 0 };
  if (player === 'O') {
    let best = { score: -Infinity, move: moves[0] };
    for (let i = 0; i < moves.length; i += 1) {
      const m = moves[i];
      const nb = b.slice(); nb[m] = 'O';
      const r = minimax(nb, 'X', depth + 1);
      if (r.score > best.score) best = { score: r.score, move: m };
    }
    return best;
  }
  let best = { score: Infinity, move: moves[0] };
  for (let i = 0; i < moves.length; i += 1) {
    const m = moves[i];
    const nb = b.slice(); nb[m] = 'X';
    const r = minimax(nb, 'O', depth + 1);
    if (r.score < best.score) best = { score: r.score, move: m };
  }
  return best;
}

function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [mode, setMode] = useState('smart'); // smart | easy
  const [thinking, setThinking] = useState(false);
  const gen = useRef(0);

  const w = winnerOf(board);
  const full = isFull(board);
  const over = Boolean(w) || full;

  const reset = () => {
    gen.current += 1;
    setBoard(Array(9).fill(null));
    setThinking(false);
  };

  const changeMode = (m) => {
    setMode(m);
    reset();
  };

  const placeAi = (nb) => {
    const myGen = gen.current;
    setThinking(true);
    setTimeout(() => {
      if (gen.current !== myGen) return; // 已被重开/切模式，丢弃这一步
      let move = minimax(nb, 'O', 0).move;
      if (mode === 'easy') {
        const cells = emptyCells(nb);
        move = Math.random() < 0.55
          ? cells[Math.floor(Math.random() * cells.length)]
          : move;
      }
      const fb = nb.slice();
      if (move != null && fb[move] == null) fb[move] = 'O';
      setBoard(fb);
      setThinking(false);
    }, 260);
  };

  const click = (i) => {
    if (over || thinking || board[i]) return;
    const nb = board.slice();
    nb[i] = 'X';
    setBoard(nb);
    if (winnerOf(nb) || isFull(nb)) return;
    placeAi(nb);
  };

  let statusText;
  if (w === 'X') statusText = '🎉 你赢了！';
  else if (w === 'O') statusText = '电脑获胜，再来一局？';
  else if (full) statusText = '平局';
  else if (thinking) statusText = '电脑思考中…';
  else statusText = '轮到你落子（X）';

  return (
    <div className="ttt-wrap">
      <div className="game-bar">
        <div className="ttt-status">{statusText}</div>
        <div className="ttt-controls">
          <div className="seg">
            <button type="button" className={mode === 'easy' ? 'on' : ''} onClick={() => changeMode('easy')}>简单</button>
            <button type="button" className={mode === 'smart' ? 'on' : ''} onClick={() => changeMode('smart')}>智能</button>
          </div>
          <button type="button" className="reset-btn" onClick={reset}>重新开始</button>
        </div>
      </div>

      <div className="ttt-board">
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={`ttt-cell ${cell === 'X' ? 'x' : ''} ${cell === 'O' ? 'o' : ''}`}
            onClick={() => click(i)}
            disabled={Boolean(cell) || over || thinking}
          >
            {cell || ''}
          </button>
        ))}
      </div>

      <p className="ttt-hint">你执 X（先手），电脑执 O。横、竖、斜任意方向三子连成一线即获胜。</p>
    </div>
  );
}

export default TicTacToe;
