import './minesweeper.css';

// 复用独立的扫雷单页（public/minesweeper/index.html），用 iframe 隔离嵌入，
// 这样无需重写游戏逻辑，样式与全局状态也和主应用互不影响。
const Minesweeper = () => {
  const src = `${process.env.PUBLIC_URL || ''}/minesweeper/index.html`;
  return (
    <div className="ms-wrap">
      <iframe className="ms-frame" title="扫雷 Minesweeper" src={src} />
      <p className="ms-hint">左键翻开 · 右键循环标记 🚩 / ❓ · 双击数字快速展开 · 触屏长按标记</p>
    </div>
  );
};

export default Minesweeper;
