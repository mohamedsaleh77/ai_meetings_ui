import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from './contexts/ConfigContext';
import { TranslatorProvider } from './contexts/TranslatorContext';
import MainLayout from './components/MainLayout';
import LiveTranslator from './pages/LiveTranslator';
import LiveTranscribe from './pages/LiveTranscribe';
import LiveDisplay from './pages/LiveDisplay';
import Settings from './pages/Settings';
import './App.css';

function App() {
  return (
    <ConfigProvider>
      <TranslatorProvider>
        <Router>
          <Routes>
            <Route path="/" element={<MainLayout />}>
              <Route index element={<LiveTranslator />} />
              <Route path="transcribe" element={<LiveTranscribe />} />
              <Route path="settings" element={<Settings />} />
            </Route>
            <Route path="/live" element={<LiveDisplay />} />
          </Routes>
        </Router>
      </TranslatorProvider>
    </ConfigProvider>
  );
}

export default App;
