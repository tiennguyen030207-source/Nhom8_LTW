import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';
import { syncAudioSettings } from '../utils/audio';

const QuizContext = createContext(null);

export function QuizProvider({ children }) {
  const [data, setData] = useState({
    qs: [],
    h: [],
    u: [],
    tp: {},
    s: { mh: 1, mg: 1, vh: 50, vg: 50, toast: 1, rec: 1 }
  });
  const [me, setMe] = useState(() => sessionStorage.getItem('quiz_me') || localStorage.getItem('quiz_me') || '');
  const [loading, setLoading] = useState(true);
  const [toastMsg, setToastMsg] = useState('');
  const [activeModal, setActiveModal] = useState(null); // 'user' | 'settings' | 'exit' | null
  const [exitCallbacks, setExitCallbacks] = useState(null);
  const [lastResult, setLastResult] = useState(null);

  const showToast = (msg) => setToastMsg(msg);
  const hideToast = () => setToastMsg('');

  const refreshAll = async () => {
    try {
      const res = await api.bootstrap();
      setData(res);
      syncAudioSettings(res.s);
    } catch (err) {
      showToast('Không kết nối được Express/MongoDB: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    syncAudioSettings(data.s);
  }, [data.s]);

  const loginUser = async (name) => {
    const res = await api.login(name);
    setMe(res.name);
    localStorage.setItem('quiz_me', res.name);
    setData((prev) => ({ ...prev, u: res.users }));
    return res.name;
  };

  const logoutUser = () => {
    setMe('');
    localStorage.removeItem('quiz_me');
    setActiveModal(null);
  };

  const updateSettings = async (patch) => {
    const nextSettings = { ...data.s, ...patch };
    setData((prev) => ({ ...prev, s: nextSettings }));
    syncAudioSettings(nextSettings);
    try {
      const saved = await api.updateSettings(nextSettings);
      setData((prev) => ({ ...prev, s: saved }));
    } catch (err) {
      showToast(err.message);
    }
  };

  const addQuestion = async (payload) => {
    const res = await api.addQuestion(payload);
    setData((prev) => ({
      ...prev,
      qs: [...prev.qs, res.question],
      tp: res.tp
    }));
  };

  const changeQuestionStatus = async (id, action) => {
    const updated = await api.updateQuestionStatus(id, action);
    setData((prev) => ({
      ...prev,
      qs: prev.qs.map((q) => (q.id === id ? updated : q))
    }));
  };

  const removeQuestionPermanent = async (id) => {
    const res = await api.deleteQuestionPermanent(id);
    setData((prev) => ({
      ...prev,
      qs: prev.qs.filter((q) => q.id !== id),
      tp: res.tp
    }));
  };

  const recordGameHistory = async (payload) => {
    const saved = await api.saveHistory(payload);
    setData((prev) => ({
      ...prev,
      h: [...prev.h, saved]
    }));
  };

  return (
    <QuizContext.Provider
      value={{
        data,
        me,
        loading,
        toastMsg,
        showToast,
        hideToast,
        activeModal,
        setActiveModal,
        exitCallbacks,
        setExitCallbacks,
        lastResult,
        setLastResult,
        loginUser,
        logoutUser,
        updateSettings,
        addQuestion,
        changeQuestionStatus,
        removeQuestionPermanent,
        recordGameHistory
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export const useQuiz = () => useContext(QuizContext);
