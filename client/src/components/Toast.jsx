import React from 'react';
import { useQuiz } from '../context/QuizContext';

export default function Toast() {
  const { toastMsg, hideToast } = useQuiz();
  if (!toastMsg) return null;

  return (
    <div id="toast">
      <span id="tt">{toastMsg}</span>
      <button onClick={hideToast}>✕</button>
    </div>
  );
}
