import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import './styles/App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Events from './pages/Events';
import Members from './pages/Members';
import MemberDetail from './pages/MemberDetail';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Discussion from './pages/Discussion';
import KnowledgeHub from './pages/KnowledgeHub';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import AdminPanel from './pages/AdminPanel';

/** Reset scroll position on route change (fixes pages opening mid-scroll). */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/members" element={<Members />} />
          <Route path="/member/:id" element={<MemberDetail />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/discussion" element={<Discussion />} />
          <Route path="/knowledge-hub" element={<KnowledgeHub />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminPanel />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

export default App;
