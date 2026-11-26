import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../context/QuizContext';
import { fmt } from '../utils/helpers';
import { playMusic } from '../utils/audio';

export default function HomePage() {
  const navigate = useNavigate();
  const { data, me, loginUser, showToast, loading } = useQuiz();
  const [nameInput, setNameInput] = useState(me);
  const [msg, setMsg] = useState(me ? { type: 'ok', text: 'Tên người chơi hợp lệ' } : { type: '', text: '' });

  useEffect(() => {
    playMusic('home');
  }, []);

  useEffect(() => {
    setNameInput(me);
    setMsg(me ? { type: 'ok', text: 'Tên người chơi hợp lệ' } : { type: '', text: '' });
  }, [me]);

  const bestRecord = [...data.h].sort((a, b) => b.sc - a.sc || a.t - b.t)[0];

  const handleLogin = async () => {
    const n = nameInput.trim();
    if (me && n === me) return;

    let err = '';
    if (me) err = 'Bạn cần đăng xuất tài khoản cũ';
    else if (!n) err = 'Tên người chơi không được để trống';
    else if (/\d/.test(n)) err = 'Tên người chơi không được có chữ số';

    if (err) {
      setMsg({ type: 'bad', text: 'Tên người chơi không hợp lệ' });
      if (data.s.toast) showToast(err);
      return;
    }

    try {
      await loginUser(n);
      setMsg({ type: 'ok', text: 'Tên người chơi hợp lệ' });
    } catch (e) {
      setMsg({ type: 'bad', text: 'Tên người chơi không hợp lệ' });
      if (data.s.toast) showToast(e.message);
    }
  };

  const handleStart = () => {
    const activeCount = data.qs.filter((q) => q.st !== 'del').length;
    if (!activeCount) {
      showToast('Chưa có câu hỏi nào, hãy thêm ở Mục lục!');
      return;
    }
    navigate('/game');
  };

  return (
    <div className="home">
      <h1>🧩 Giải Câu Đố</h1>

      <div id="rec" className={`rec ${data.s.rec ? '' : 'hidden'}`}>
        🏆 Kỷ lục:{' '}
        {loading ? (
          'đang tải dữ liệu MongoDB...'
        ) : bestRecord ? (
          <>
            <b>{bestRecord.n}</b> — {bestRecord.sc} điểm — {fmt(bestRecord.t)}
          </>
        ) : (
          'chưa có'
        )}
      </div>

      <div className="card">
        <input
          id="nm"
          placeholder="Nhập tên người chơi"
          value={nameInput}
          onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
        />
        <button onClick={handleLogin}>Đăng nhập</button>
        <div id="msg" className={msg.type}>
          {msg.text}
        </div>
        <button id="go" className={me ? '' : 'hidden'} onClick={handleStart}>
          ▶ Vào trò chơi
        </button>
      </div>
    </div>
  );
}
