import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Navbar.css';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Events', href: '/events' },
  { label: 'Members', href: '/members' },
  { label: 'Projects', href: '/projects' },
  { label: 'Discussion', href: '/discussion' },
  { label: 'Knowledge Hub', href: '/knowledge-hub' },
];

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  /* Condense the bar once the user leaves the top of the page */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} ref={navRef}>
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <span className="logo-text">GSAC</span>
          <span className="logo-dot"></span>
        </Link>

        <div className={`navbar-links ${mobileOpen ? 'open' : ''}`}>
          {navItems.map((item, i) => (
            <Link
              key={item.href}
              to={item.href}
              className={`nav-link ${location.pathname === item.href ? 'active' : ''}`}
              style={{ animationDelay: `${0.06 * i + 0.15}s` }}
              onClick={() => setMobileOpen(false)}
            >
              <span className="nav-link-label">{item.label}</span>
            </Link>
          ))}
          {isAdmin && (
            <Link
              to="/admin"
              className={`nav-link nav-admin ${location.pathname === '/admin' ? 'active' : ''}`}
              style={{ animationDelay: `${0.06 * navItems.length + 0.15}s` }}
              onClick={() => setMobileOpen(false)}
            >
              <span className="nav-link-label">Admin Panel</span>
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="user-menu">
              <span className="user-greeting">
                {user?.name?.split(' ')[0]}
                {isAdmin && <span className="badge-admin" style={{ marginLeft: 8, fontSize: '0.65rem' }}>ADMIN</span>}
              </span>
              <button className="btn btn-ghost btn-sm" onClick={logout}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm nav-login-btn">Login</Link>
          )}
        </div>

        <button
          className={`mobile-toggle ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          <span></span><span></span><span></span>
        </button>
      </div>
    </nav>
  );
}
