import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import Layout from './components/Layout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Bots from './pages/Bots.jsx';
import StickerStudio from './pages/StickerStudio.jsx';
import Groups from './pages/Groups.jsx';
import Builder from './pages/Builder.jsx';

import { probeBackend } from './services/api.js';

export default function App() {
  useEffect(() => {
    probeBackend();
  }, []);

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/bots" element={<Bots />} />
        <Route path="/stickers" element={<StickerStudio />} />
        <Route path="/groups" element={<Groups />} />
        <Route path="/builder" element={<Builder />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
