import { useEffect, useState } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import Board from './components/board';
import Control from './components/control';
import Home from './components/Home';
import TicTacToe from './components/TicTacToe';
import Game2048 from './components/Game2048';
import Minesweeper from './components/Minesweeper';
import Snake from './components/Snake';
import Tetris from './components/Tetris';
import Memory from './components/Memory';
import { games, getGame } from './games/registry';
import './App.css';
import packageInfo from '../package.json';

const LAST_UPDATED = '2026-09-02';

const getInitialTheme = () => {
  const savedTheme = window.localStorage.getItem('gobang-theme');
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem('gobang-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  const activeGame = activeId ? getGame(activeId) : null;
  const backToLobby = () => setActiveId(null);

  return (
    <ConfigProvider theme={{
      algorithm: theme === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: theme === 'dark' ? '#74b98e' : '#2d6a4f',
        borderRadius: 10,
        fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
      },
    }}>
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true"><span /><span /></div>
          <div>
            <h1>{activeGame ? activeGame.name : '游戏中心'}</h1>
            <p>{activeGame ? activeGame.tagline : '多种小游戏合集 · 点击卡片开始'}</p>
          </div>
        </div>
        <div className="header-actions">
          {activeGame && (
            <button type="button" className="back-btn" onClick={backToLobby}>← 返回大厅</button>
          )}
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`切换到${theme === 'dark' ? '亮色' : '暗色'}模式`}>
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            {theme === 'dark' ? '亮色' : '暗色'}
          </button>
        </div>
      </header>

      <main className="app-main">
        {!activeGame && <Home games={games} onSelect={setActiveId} />}

        {activeGame && activeGame.id === 'gobang' && (
          <div className="game-layout">
            <section className="board-panel" aria-label="五子棋棋盘">
              <div className="board-heading">
                <div><span className="eyebrow">15 × 15 · 禁手可开关</span><h2>对局</h2></div>
                <span className="engine-badge"><i /> AI Engine</span>
              </div>
              <Board />
            </section>
            <aside className="side-panel"><Control /></aside>
          </div>
        )}

        {activeGame && activeGame.id === 'tictactoe' && <TicTacToe />}
        {activeGame && activeGame.id === 'game2048' && <Game2048 />}
        {activeGame && activeGame.id === 'minesweeper' && <Minesweeper />}
        {activeGame && activeGame.id === 'snake' && <Snake />}
        {activeGame && activeGame.id === 'tetris' && <Tetris />}
        {activeGame && activeGame.id === 'memory' && <Memory />}
      </main>

      <footer className="app-version">游戏中心 · Gobang AI · v{packageInfo.version} · {LAST_UPDATED}</footer>
    </div>
    </ConfigProvider>
  );
}

export default App;
