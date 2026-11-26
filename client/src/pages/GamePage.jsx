import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuiz } from '../context/QuizContext';
import { BASE, LV, sh } from '../utils/helpers';
import { playMusic, playSfx } from '../utils/audio';

export default function GamePage() {
  const navigate = useNavigate();
  const {
    data,
    me,
    showToast,
    setActiveModal,
    setExitCallbacks,
    setLastResult,
    recordGameHistory
  } = useQuiz();

  const [phase, setPhase] = useState('init'); // 'intro' | 'q' | 'wait'
  const [introTopic, setIntroTopic] = useState('');
  const [introCount, setIntroCount] = useState(5);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [qi, setQi] = useState(0);
  const [ti, setTi] = useState(0);
  const [nq, setNq] = useState(0);
  const [nt, setNt] = useState(0);
  const [progressW, setProgressW] = useState(0);
  const [cur, setCur] = useState(null);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [timedOut, setTimedOut] = useState(false);

  const gameRef = useRef({
    seq: [],
    i: -1,
    sc: 0,
    ms: 0,
    log: [],
    nq: 0,
    nt: 0,
    qi: 0,
    ti: 0,
    cur: null,
    ph: 'init',
    ic: 5,
    pa: 0
  });
  const timerRef = useRef(null);

  const clearTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const finishGame = async () => {
    clearTimers();
    playMusic('home');
    const g = gameRef.current;
    await recordGameHistory({ n: me, sc: g.sc, t: g.ms });
    setLastResult({ sc: g.sc, ms: g.ms, log: g.log });
    navigate('/result', { replace: true });
  };

  const advanceStep = () => {
    clearTimers();
    const g = gameRef.current;
    g.i += 1;
    const step = g.seq[g.i];

    if (!step) {
      finishGame();
      return;
    }

    if (step.intro) {
      g.ti += 1;
      g.ic = 5;
      g.ph = 'intro';
      setTi(g.ti);
      setIntroTopic(step.intro);
      setIntroCount(5);
      setPhase('intro');

      timerRef.current = setInterval(() => {
        g.ic -= 1;
        setIntroCount(g.ic);
        if (g.ic <= 0) {
          advanceStep();
        }
      }, 1000);
      return;
    }

    g.qi += 1;
    const shuffledAns = sh(step.q.a.map((t, idx) => ({ t, ok: idx === step.q.c })));
    const qObj = {
      q: step.q,
      ans: shuffledAns,
      left: 30,
      t0: Date.now(),
      done: 0,
      u5: 0,
      uT: 0,
      hid: []
    };
    g.cur = qObj;
    g.ph = 'q';

    setQi(g.qi);
    setCur({ ...qObj });
    setTimeLeft(30);
    setSelectedIdx(null);
    setIsCorrect(null);
    setTimedOut(false);
    setPhase('q');
    setProgressW(((g.qi - 1) / g.nq) * 100);

    timerRef.current = setInterval(() => {
      qObj.left -= 1;
      if (qObj.left <= 0) {
        submitAnswer(-1);
      } else {
        setTimeLeft(qObj.left);
      }
    }, 1000);
  };

  const submitAnswer = (idx) => {
    const g = gameRef.current;
    const c = g.cur;
    if (!c || c.done || (idx >= 0 && c.hid.includes(idx))) return;

    c.done = 1;
    g.ph = 'wait';
    clearTimers();

    g.ms += Date.now() - c.t0;
    g.log.push(c.q);

    const ok = idx >= 0 && c.ans[idx].ok;
    if (ok) {
      g.sc += BASE[c.q.l] - 5 * c.u5 - 2 * c.uT;
    }

    setScore(g.sc);
    setSelectedIdx(idx);
    setIsCorrect(ok);
    setTimedOut(idx < 0);
    setPhase('wait');
    setProgressW((g.qi / g.nq) * 100);
    playSfx(ok);

    timerRef.current = setTimeout(() => {
      advanceStep();
    }, 1500);
  };

  const use5050 = () => {
    const c = gameRef.current.cur;
    if (!c || c.done || c.u5) return;
    c.hid = sh(c.ans.map((_, idx) => idx).filter((idx) => !c.ans[idx].ok)).slice(0, 2);
    c.u5 = 1;
    setCur({ ...c });
  };

  const usePlus15 = () => {
    const c = gameRef.current.cur;
    if (!c || c.done || c.uT) return;
    c.left += 15;
    c.uT = 1;
    setTimeLeft(c.left);
    setCur({ ...c });
  };

  useEffect(() => {
    if (!me) {
      navigate('/', { replace: true });
      return;
    }

    const byTopic = {};
    data.qs
      .filter((q) => q.st !== 'del')
      .forEach((q) => {
        (byTopic[q.t] = byTopic[q.t] || []).push(q);
      });

    const seq = [];
    sh(Object.keys(byTopic)).forEach((t) => {
      seq.push({ intro: t });
      sh(byTopic[t]).forEach((q) => seq.push({ q }));
    });

    if (!seq.length) {
      showToast('Chưa có câu hỏi nào, hãy thêm ở Mục lục!');
      navigate('/', { replace: true });
      return;
    }

    const totalQ = seq.filter((x) => x.q).length;
    const totalT = seq.filter((x) => x.intro).length;

    gameRef.current = {
      seq,
      i: -1,
      sc: 0,
      ms: 0,
      log: [],
      nq: totalQ,
      nt: totalT,
      qi: 0,
      ti: 0,
      cur: null,
      ph: 'init',
      ic: 5,
      pa: 0
    };
    setNq(totalQ);
    setNt(totalT);

    playMusic('game');

    setExitCallbacks({
      askExit: () => {
        const g = gameRef.current;
        if (g.pa) return;
        clearTimers();
        g.pa = Date.now();
        setActiveModal('exit');
      },
      resumeGame: () => {
        const g = gameRef.current;
        const pausedDuration = Date.now() - g.pa;
        g.pa = 0;
        setActiveModal(null);

        if (g.ph === 'intro') {
          timerRef.current = setInterval(() => {
            g.ic -= 1;
            setIntroCount(g.ic);
            if (g.ic <= 0) advanceStep();
          }, 1000);
        } else if (g.ph === 'q' && g.cur) {
          g.cur.t0 += pausedDuration;
          timerRef.current = setInterval(() => {
            g.cur.left -= 1;
            if (g.cur.left <= 0) submitAnswer(-1);
            else setTimeLeft(g.cur.left);
          }, 1000);
        } else {
          advanceStep();
        }
      },
      quitGame: () => {
        clearTimers();
        setActiveModal(null);
        navigate('/');
      }
    });

    advanceStep();

    return () => {
      clearTimers();
      setExitCallbacks(null);
    };
  }, []);

  if (phase === 'intro') {
    return (
      <div className="intro" style={{ background: data.tp[introTopic] || '#8ed1fc' }}>
        <p>Chủ đề tiếp theo</p>
        <h1>{introTopic}</h1>
        <p>
          Bắt đầu sau <b id="c">{introCount}</b>s
        </p>
      </div>
    );
  }

  if (!cur) return null;

  const isDisabled = phase === 'wait';

  return (
    <div className="game">
      <div className="bar">
        <span>👤 {me}</span>
        <span id="sc">⭐ {score}</span>
        <span>
          ⏱ <b id="tl">{timeLeft}</b>s
        </span>
        <button id="b5" onClick={use5050} disabled={isDisabled || !!cur.u5}>
          50/50 (−5)
        </button>
        <button id="bt" onClick={usePlus15} disabled={isDisabled || !!cur.uT}>
          +15s (−2)
        </button>
      </div>

      <div className="prog">
        <div className="pl">
          ⚡ Câu {qi}/{nq}
        </div>
        <div className="track">
          <div className="fill" id="fill" style={{ width: `${progressW}%` }} />
        </div>
        <div className="segs">
          {Array.from({ length: nt }, (_, i) => (
            <i key={i} className={i < ti ? 'on' : ''} />
          ))}
        </div>
        <div className="pl">
          Màn {ti}/{nt}
        </div>
      </div>

      <div className="tag" style={{ background: data.tp[cur.q.t] }}>
        {cur.q.t} · {LV[cur.q.l]}
        {timedOut ? ' · ⏰ Hết giờ!' : ''}
      </div>

      <pre className="q">{cur.q.q}</pre>

      <div className="ans">
        {cur.ans.map((ansObj, idx) => {
          const classes = [];
          if (cur.hid.includes(idx)) classes.push('off');
          if (selectedIdx === idx) classes.push(isCorrect ? 'good' : 'bad');
          return (
            <button
              key={idx}
              id={`a${idx}`}
              className={classes.join(' ')}
              disabled={isDisabled}
              onClick={() => submitAnswer(idx)}
            >
              {'ABCD'[idx]}. {ansObj.t}
            </button>
          );
        })}
      </div>
    </div>
  );
}
