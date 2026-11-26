import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../context/QuizContext';

export default function ModalHost() {
  const navigate = useNavigate();
  const {
    data,
    me,
    logoutUser,
    updateSettings,
    activeModal,
    setActiveModal,
    exitCallbacks
  } = useQuiz();

  if (!activeModal) return null;

  const close = () => {
    if (activeModal === 'exit' && exitCallbacks?.resumeGame) {
      exitCallbacks.resumeGame();
      return;
    }
    setActiveModal(null);
  };

  const toggleSetting = (k) => {
    const nextVal = data.s[k] ? 0 : 1;
    const patch = { [k]: nextVal };
    if ((k === 'mh' || k === 'mg') && nextVal && !data.s['v' + k[1]]) {
      patch['v' + k[1]] = 50;
    }
    updateSettings(patch);
  };

  const changeVolume = (k, val) => {
    const num = Number(val);
    updateSettings({
      [k]: num,
      ['m' + k[1]]: num > 0 ? 1 : 0
    });
  };

  const s = data.s;

  return (
    <div id="modal">
      <div className="box">
        <button className="x" onClick={close}>
          ✕
        </button>

        {activeModal === 'user' && (
          <>
            <h2>👤 Tài khoản</h2>
            <div>
              {me ? (
                <>
                  <p>
                    Đang đăng nhập: <b>{me}</b>
                  </p>
                  <button
                    onClick={() => {
                      logoutUser();
                      navigate('/');
                    }}
                  >
                    🚪 Đăng xuất
                  </button>
                </>
              ) : (
                <p>Bạn chưa đăng nhập.</p>
              )}
            </div>
          </>
        )}

        {activeModal === 'settings' && (
          <>
            <h2>⚙️ Cài đặt</h2>
            <div>
              <div className="row">
                <span>🎵 Nhạc giao diện</span>
                <button className={`sw ${s.mh ? 'on' : ''}`} onClick={() => toggleSetting('mh')}>
                  {s.mh ? 'Bật' : 'Tắt'}
                </button>
              </div>
              <div className="row">
                <span>Âm lượng giao diện</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={s.vh}
                  onChange={(e) => changeVolume('vh', e.target.value)}
                />
                <b>{s.vh}%</b>
              </div>
              <div className="row">
                <span>🎮 Nhạc trò chơi</span>
                <button className={`sw ${s.mg ? 'on' : ''}`} onClick={() => toggleSetting('mg')}>
                  {s.mg ? 'Bật' : 'Tắt'}
                </button>
              </div>
              <div className="row">
                <span>Âm lượng trò chơi</span>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={s.vg}
                  onChange={(e) => changeVolume('vg', e.target.value)}
                />
                <b>{s.vg}%</b>
              </div>
              <div className="row">
                <span>🔔 Thông báo lỗi</span>
                <button className={`sw ${s.toast ? 'on' : ''}`} onClick={() => toggleSetting('toast')}>
                  {s.toast ? 'Bật' : 'Tắt'}
                </button>
              </div>
              <div className="row">
                <span>🏆 Thông báo kỷ lục</span>
                <button className={`sw ${s.rec ? 'on' : ''}`} onClick={() => toggleSetting('rec')}>
                  {s.rec ? 'Bật' : 'Tắt'}
                </button>
              </div>
            </div>
          </>
        )}

        {activeModal === 'exit' && (
          <>
            <h2>Thoát trò chơi?</h2>
            <p style={{ textAlign: 'center' }}>
              Nếu thoát, lượt chơi này sẽ bị huỷ: không tính điểm và không lưu vào lịch sử.
            </p>
            <div id="exitm" className="two">
              <button onClick={() => exitCallbacks?.resumeGame && exitCallbacks.resumeGame()}>
                ▶ Tiếp tục
              </button>
              <button onClick={() => exitCallbacks?.quitGame && exitCallbacks.quitGame()}>
                Thoát
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
