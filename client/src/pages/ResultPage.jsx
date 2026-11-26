import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../context/QuizContext';
import { fmt } from '../utils/helpers';
import { playMusic } from '../utils/audio';

export default function ResultPage() {
  const navigate = useNavigate();
  const { lastResult } = useQuiz();

  useEffect(() => {
    playMusic('home');
    if (!lastResult) navigate('/', { replace: true });
  }, [lastResult, navigate]);

  if (!lastResult) return null;

  return (
    <div className="home">
      <h1>🎉 Kết thúc!</h1>
      <div className="rec">
        Điểm tổng kết: <b>{lastResult.sc}</b>
        <br />
        Thời gian: {fmt(lastResult.ms)}
      </div>
      <div className="card">
        <button onClick={() => navigate('/answers')}>📖 Xem đáp án</button>
        <button onClick={() => navigate('/game')}>🔁 Chơi lại</button>
        <button onClick={() => navigate('/')}>🏠 Về trang chủ</button>
      </div>
    </div>
  );
}
