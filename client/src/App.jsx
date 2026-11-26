import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QuizProvider } from './context/QuizContext';
import Navbar from './components/Navbar';
import ModalHost from './components/ModalHost';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import GamePage from './pages/GamePage';
import ResultPage from './pages/ResultPage';
import AnswersPage from './pages/AnswersPage';
import TocPage from './pages/TocPage';
import HistoryPage from './pages/HistoryPage';

export default function App() {
  return (
    <QuizProvider>
      <BrowserRouter>
        <Navbar />
        <main id="app">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/game" element={<GamePage />} />
            <Route path="/result" element={<ResultPage />} />
            <Route path="/answers" element={<AnswersPage />} />
            <Route path="/toc" element={<TocPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <ModalHost />
        <Toast />
      </BrowserRouter>
    </QuizProvider>
  );
}
