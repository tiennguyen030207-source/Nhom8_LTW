import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuiz } from '../context/QuizContext';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setActiveModal, exitCallbacks } = useQuiz();

  const isHome = location.pathname === '/';
  const isGame = location.pathname === '/game';
  const isView = !isHome && !isGame;

  return (
    <header id="top">
      {!isView && !isGame && (
        <div id="left">
          <button onClick={() => navigate('/toc')}>📚 Mục lục</button>
          <button onClick={() => navigate('/history')}>🕘 Lịch sử</button>
        </div>
      )}

      {isView && (
        <button id="back" style={{ display: 'block' }} onClick={() => navigate('/')}>
          ← Quay về trang chủ
        </button>
      )}

      {isGame && (
        <button
          id="exit"
          style={{ display: 'block' }}
          onClick={() => exitCallbacks?.askExit && exitCallbacks.askExit()}
        >
          ⛔ Thoát trò chơi
        </button>
      )}

      <div>
        {!isGame && (
          <button id="usr" onClick={() => setActiveModal('user')} title="Tài khoản">
            👤
          </button>
        )}
        <button onClick={() => setActiveModal('settings')} title="Cài đặt">
          ⚙️
        </button>
      </div>
    </header>
  );
}
