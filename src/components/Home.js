import './home.css';

const DIFF_CLASS = { 简单: 'easy', 中等: 'medium', 困难: 'hard' };

function Home({ games, onSelect }) {
  const playable = games.filter((g) => g.status === 'playable').length;
  const aiGames = games.filter((g) => g.tags.includes('AI 对战')).length;

  return (
    <div className="home">
      <section className="home-hero">
        <span className="eyebrow">Game Center</span>
        <h2>小游戏综合平台</h2>
        <p>一个入口，畅玩多种经典小游戏。挑一个感兴趣的，点开即可开始 —— 当前已有 {playable} 款可立即开玩，更多正在陆续上线。</p>
        <div className="home-stats">
          <div><strong>{games.length}</strong><span>款游戏</span></div>
          <div><strong>{playable}</strong><span>可立即畅玩</span></div>
          <div><strong>{aiGames}</strong><span>个 AI 对手</span></div>
        </div>
      </section>

      <section className="game-grid" aria-label="游戏列表">
        {games.map((g) => (
          <article
            key={g.id}
            className={`game-card ${g.status === 'soon' ? 'is-soon' : ''}`}
            style={{ '--card-accent': g.accent }}
          >
            <div className="game-card-top">
              <div className="game-icon" aria-hidden="true">{g.icon}</div>
              <div className="game-card-head">
                <h3>{g.name}</h3>
                <span className="game-en">{g.en}</span>
              </div>
            </div>
            <p className="game-tagline">{g.tagline}</p>
            <p className="game-desc">{g.description}</p>
            <div className="game-tags">
              {g.tags.map((t) => <span key={t} className="tag">{t}</span>)}
            </div>
            <div className="game-card-foot">
              <div className="game-meta">
                <span className={`diff ${DIFF_CLASS[g.difficulty] || ''}`}>{g.difficulty}</span>
                <span className="players">{g.players}</span>
              </div>
              {g.status === 'playable' ? (
                <button type="button" className="play-btn" onClick={() => onSelect(g.id)}>开始游戏 →</button>
              ) : (
                <span className="soon-badge">敬请期待</span>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}

export default Home;
