import { useEffect, useReducer, useRef } from 'react';
import './snake.css';

const N = 17;
const INIT_SNAKE = [{ r: 8, c: 8 }, { r: 8, c: 7 }, { r: 8, c: 6 }];
const TICK_MS = 130;

const randFood = (snake) => {
  const occ = new Set(snake.map((s) => `${s.r},${s.c}`));
  const free = [];
  for (let r = 0; r < N; r += 1) {
    for (let c = 0; c < N; c += 1) {
      if (!occ.has(`${r},${c}`)) free.push({ r, c });
    }
  }
  if (!free.length) return null;
  return free[Math.floor(Math.random() * free.length)];
};

function Snake() {
  const [, force] = useReducer((x) => x + 1, 0);
  const snakeRef = useRef(INIT_SNAKE.map((s) => ({ ...s })));
  const foodRef = useRef({ r: 8, c: 12 });
  const dirRef = useRef({ r: 0, c: 1 });
  const statusRef = useRef('ready'); // ready | playing | paused | over
  const scoreRef = useRef(0);
  const stepRef = useRef(() => {});

  const reset = () => {
    snakeRef.current = INIT_SNAKE.map((s) => ({ ...s }));
    foodRef.current = { r: 8, c: 12 };
    dirRef.current = { r: 0, c: 1 };
    statusRef.current = 'ready';
    scoreRef.current = 0;
    force();
  };

  stepRef.current = () => {
    if (statusRef.current !== 'playing') return;
    const snake = snakeRef.current;
    const d = dirRef.current;
    const head = snake[0];
    const nh = { r: head.r + d.r, c: head.c + d.c };
    if (nh.r < 0 || nh.r >= N || nh.c < 0 || nh.c >= N) { statusRef.current = 'over'; force(); return; }
    const grow = foodRef.current && nh.r === foodRef.current.r && nh.c === foodRef.current.c;
    const body = grow ? snake : snake.slice(0, snake.length - 1);
    if (body.some((s) => s.r === nh.r && s.c === nh.c)) { statusRef.current = 'over'; force(); return; }
    const ns = [nh, ...(grow ? snake : snake.slice(0, snake.length - 1))];
    snakeRef.current = ns;
    if (grow) {
      scoreRef.current += 1;
      const nf = randFood(ns);
      foodRef.current = nf;
      if (!nf) statusRef.current = 'over';
    }
    force();
  };

  useEffect(() => {
    const id = setInterval(() => stepRef.current(), TICK_MS);
    return () => clearInterval(id);
  }, []);

  const turn = (dr, dc) => {
    const cur = dirRef.current;
    if (cur.r === dr && cur.c === dc) return;
    if (cur.r === -dr && cur.c === -dc) return;
    dirRef.current = { r: dr, c: dc };
    if (statusRef.current === 'ready') statusRef.current = 'playing';
    force();
  };

  const start = () => {
    if (statusRef.current === 'over') reset();
    statusRef.current = 'playing';
    force();
  };
  const pause = () => {
    if (statusRef.current === 'playing') { statusRef.current = 'paused'; force(); }
  };

  useEffect(() => {
    const onKey = (e) => {
      const map = {
        ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
        w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1],
        W: [-1, 0], S: [1, 0], A: [0, -1], D: [0, 1],
      };
      if (map[e.key]) {
        e.preventDefault();
        turn(map[e.key][0], map[e.key][1]);
      } else if (e.key === ' ') {
        e.preventDefault();
        if (statusRef.current === 'playing') statusRef.current = 'paused';
        else if (statusRef.current === 'paused' || statusRef.current === 'ready') statusRef.current = 'playing';
        else if (statusRef.current === 'over') reset();
        force();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const snake = snakeRef.current;
  const food = foodRef.current;
  const occupied = new Map(snake.map((s, i) => [`${s.r},${s.c}`, i]));
  const cells = [];
  for (let r = 0; r < N; r += 1) {
    for (let c = 0; c < N; c += 1) {
      const key = `${r},${c}`;
      const isHead = snake[0].r === r && snake[0].c === c;
      const isBody = occupied.has(key);
      const isFood = food && food.r === r && food.c === c;
      let cls = 'sk-cell';
      if (isHead) cls += ' head';
      else if (isBody) cls += ' body';
      if (isFood) cls += ' food';
      cells.push(<div key={key} className={cls}>{isFood ? '🍎' : ''}</div>);
    }
  }

  let statusText;
  if (statusRef.current === 'ready') statusText = '按方向键开始';
  else if (statusRef.current === 'playing') statusText = `得分：${scoreRef.current}`;
  else if (statusRef.current === 'paused') statusText = '已暂停';
  else statusText = `游戏结束 · 得分：${scoreRef.current}`;

  return (
    <div className="sk-wrap">
      <div className="game-bar">
        <div className="sk-status">{statusText}</div>
        <div className="sk-controls">
          <button type="button" className="reset-btn" onClick={start}>{statusRef.current === 'paused' ? '继续' : '开始'}</button>
          <button type="button" className="reset-btn" onClick={pause}>暂停</button>
          <button type="button" className="reset-btn" onClick={reset}>重开</button>
        </div>
      </div>
      <div className="sk-board" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}>{cells}</div>
      <div className="sk-pad">
        <button type="button" onClick={() => turn(-1, 0)} aria-label="上">▲</button>
        <div>
          <button type="button" onClick={() => turn(0, -1)} aria-label="左">◀</button>
          <button type="button" onClick={() => turn(1, 0)} aria-label="下">▼</button>
          <button type="button" onClick={() => turn(0, 1)} aria-label="右">▶</button>
        </div>
      </div>
      <p className="sk-hint">方向键 / WASD 控制，空格暂停。吃到 🍎 会变长，撞墙或咬到自己就结束。</p>
    </div>
  );
}

export default Snake;
