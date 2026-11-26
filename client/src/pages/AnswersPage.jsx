import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../context/QuizContext';

export default function AnswersPage() {
  const navigate = useNavigate();
  const { lastResult } = useQuiz();

  useEffect(() => {
    if (!lastResult) navigate('/', { replace: true });
  }, [lastResult, navigate]);

  if (!lastResult) return null;

  return (
    <div className="home">
      {lastResult.log.map((q, i) => (
        <div key={q.id || i} className="item">
          <pre>
            {i + 1}. {q.q}
          </pre>
          <b>✔ {q.a[q.c]}</b>
        </div>
      ))}
      <div className="fix">
        <button onClick={() => navigate('/')}>Quay về trang chủ</button>
      </div>
    </div>
  );
}
