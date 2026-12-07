import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';

import Navigation from './components/Navigation';
import RequireAuth from './components/RequireAuth';
import { Today, Boards, NewBoard, BoardDetail, Join, Stats, Profile } from './pages';

function App() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <RequireAuth>
      <div className={`app ${navOpen ? 'navOpen' : ''}`}>
        <a href="#main" className="skipLink">
          Skip to content
        </a>
        <Navigation open={navOpen} setOpen={setNavOpen} />
        <div className="navBackdrop" onClick={() => setNavOpen(false)} />

        <main id="main" className="content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Navigate to="/today" replace />} />
            <Route path="/today" element={<Today />} />
            <Route path="/boards" element={<Boards />} />
            <Route path="/boards/new" element={<NewBoard />} />
            <Route path="/boards/:boardId" element={<BoardDetail />} />
            <Route path="/join/:code" element={<Join />} />
            <Route path="/stats" element={<Stats />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/today" replace />} />
          </Routes>
        </main>
      </div>
    </RequireAuth>
  );
}

export default App;
