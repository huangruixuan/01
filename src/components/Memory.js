import { useEffect, useRef, useState } from 'react';
import './memory.css';

const SYMBOLS = ['🍎', '🍌', '🍇', '🍓', '🍑', '🍊', '🍉', '🥝'];

const shuffle = (arr) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
};

const buildDeck = () => shuffle([...SYMBOLS, ...SYMBOLS].map((s, i) => ({ id: i, symbol: s, matched: false })));

function Memory() {
  const [deck, setDeck] = useState(buildDeck);
  const [flipped, setFlipped] = useState([]);
  const [moves, setMoves] = useState(0);
  const [lock, setLock] = useState(false);
  const timerRef = useRef(null);

  const matchedCount = deck.filter((c) => c.matched).length;
  const won = matchedCount === deck.length;

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const reset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setDeck(buildDeck());
    setFlipped([]);
    setMoves(0);
    setLock(false);
  };

  const click = (idx) => {
    if (lock || won) return;
    if (deck[idx].matched || flipped.includes(idx)) return;
    if (flipped.length === 0) { setFlipped([idx]); return; }
    const first = flipped[0];
    setFlipped([first, idx]);
    setMoves((m) => m + 1);
    setLock(true);
    if (deck[first].symbol === deck[idx].symbol) {
      timerRef.current = setTimeout(() => {
        setDeck((d) => d.map((c, i) => (i === first || i === idx ? { ...c, matched: true } : c)));
        setFlipped([]);
        setLock(false);
      }, 420);
    } else {
      timerRef.current = setTimeout(() => { setFlipped([]); setLock(false); }, 720);
    }
  };

  return (
    <div className="mem-wrap">
      <div className="game-bar">
        <div className="mem-status">
          {won ? '🎉 全部配对成功！' : `步数：${moves}　已配对：${matchedCount / 2} / ${deck.length / 2}`}
        </div>
        <button type="button" className="reset-btn" onClick={reset}>重新开始</button>
      </div>
      <div className="mem-grid">
        {deck.map((card, i) => {
          const faceUp = card.matched || flipped.includes(i);
          return (
            <button
              key={card.id}
              type="button"
              className={`mem-card ${faceUp ? 'up' : ''} ${card.matched ? 'matched' : ''}`}
              onClick={() => click(i)}
              disabled={card.matched}
            >
              <span className="mem-face">{faceUp ? card.symbol : '❓'}</span>
            </button>
          );
        })}
      </div>
      <p className="mem-hint">翻开两张卡片，图案相同即配对消除。用最少的步数把全部卡片配对。</p>
    </div>
  );
}

export default Memory;
