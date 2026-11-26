import React, { useEffect, useState } from 'react';
import { useQuiz } from '../context/QuizContext';
import { fmt, LV, topicsOf } from '../utils/helpers';
import { playMusic } from '../utils/audio';

export default function HistoryPage() {
  const { data, changeQuestionStatus, removeQuestionPermanent } = useQuiz();
  const [tab, setTab] = useState(0); // 0: Lịch sử chơi, 1: Trạng thái câu hỏi
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    playMusic(null);
  }, []);

  const switchTab = (nextTab) => {
    setTab(nextTab);
    setSearch('');
    setLevelFilter('');
    setTopicFilter('');
    setStatusFilter('');
  };

  const peopleCount = new Set(data.h.map((x) => x.n)).size;
  const allTopics = topicsOf(data.tp, data.qs, true);

  useEffect(() => {
    if (topicFilter && !allTopics.includes(topicFilter)) {
      setTopicFilter('');
    }
  }, [data.qs, data.tp]);

  // Tab 0: Nhóm lịch sử theo người chơi
  const groupedHistory = {};
  data.h.forEach((x) => {
    (groupedHistory[x.n] = groupedHistory[x.n] || []).push(x);
  });
  const rawSearch = search.trim();

  const historyItems = Object.keys(groupedHistory)
    .map((playerName) => {
      const rows = groupedHistory[playerName]
        .map((x, i) => ({ x, i }))
        .filter(
          (r) =>
            !rawSearch ||
            playerName.includes(rawSearch) ||
            String(r.x.sc).includes(rawSearch)
        );
      if (!rows.length) return null;
      return (
        <div key={playerName} className="item">
          <b>{playerName}</b>
          {rows.map((r) => (
            <div key={r.x.id || r.i}>
              Lần {r.i + 1}: {r.x.sc} điểm — {fmt(r.x.t)} —{' '}
              {new Date(r.x.at).toLocaleString('vi-VN')}
            </div>
          ))}
        </div>
      );
    })
    .filter(Boolean);

  // Tab 1: Câu hỏi đã thêm / đã xoá
  const sLower = search.trim().toLowerCase();
  const statusItems = data.qs
    .filter(
      (q) =>
        q.st &&
        (!statusFilter || q.st === statusFilter) &&
        (levelFilter === '' || String(q.l) === levelFilter) &&
        (!topicFilter || q.t === topicFilter) &&
        q.q.toLowerCase().includes(sLower)
    )
    .sort((a, b) => b.at - a.at);

  return (
    <div className="page">
      <h2>🕘 Lịch sử</h2>
      <div className="pbox">
        <div className="eyebrow">THỐNG KÊ</div>
        <div className="stats">
          <div>
            <small>Tổng lượt chơi</small>
            <b>{data.h.length}</b>
          </div>
          <div>
            <small>Số người tham gia</small>
            <b>{peopleCount}</b>
          </div>
        </div>

        <div className="tabs">
          <button className={tab === 0 ? 'on' : ''} onClick={() => switchTab(0)}>
            Lịch sử chơi
          </button>
          <button className={tab === 1 ? 'on' : ''} onClick={() => switchTab(1)}>
            Trạng thái câu hỏi
          </button>
        </div>

        {tab === 0 ? (
          <div className="filt">
            <input
              placeholder="Tìm theo tên người chơi hoặc điểm số..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        ) : (
          <div className="filt">
            <input
              placeholder="Tìm câu hỏi..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={levelFilter} onChange={(e) => setLevelFilter(e.target.value)}>
              <option value="">Mọi cấp độ</option>
              {LV.map((x, i) => (
                <option key={i} value={i}>
                  {x}
                </option>
              ))}
            </select>
            <select
              id="htS"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
            >
              <option value="">Mọi chủ đề</option>
              {allTopics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Trạng thái</option>
              <option value="add">Thêm</option>
              <option value="del">Xoá</option>
            </select>
          </div>
        )}

        <div id="hl">
          {tab === 0 ? (
            historyItems.length ? (
              historyItems
            ) : (
              <p>
                {data.h.length ? 'Không tìm thấy kết quả phù hợp.' : 'Chưa có lượt chơi nào.'}
              </p>
            )
          ) : statusItems.length ? (
            statusItems.map((q) => (
              <div key={q.id} className="qr">
                <span>
                  {q.q.split('\n')[0]}
                  <br />
                  <small>
                    {q.t} · {LV[q.l]} · <b>{q.st === 'add' ? 'Thêm' : 'Xoá'}</b> ·{' '}
                    {new Date(q.at).toLocaleString('vi-VN')}
                  </small>
                </span>
                {q.st === 'add' ? (
                  <button onClick={() => changeQuestionStatus(q.id, 'del')}>Xoá</button>
                ) : (
                  <>
                    <button onClick={() => removeQuestionPermanent(q.id)}>Xoá vĩnh viễn</button>
                    <button onClick={() => changeQuestionStatus(q.id, 'restore')}>
                      Khôi phục
                    </button>
                  </>
                )}
              </div>
            ))
          ) : (
            <p>
              {data.qs.some((q) => q.st)
                ? 'Không tìm thấy kết quả phù hợp.'
                : 'Chưa có thay đổi nào.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
