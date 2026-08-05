import { useState, useRef } from 'react';
import { useStackedSections } from '../hooks/useStackedSections';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/Login.css';

export default function Login() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const [collegeId, setCollegeId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(collegeId, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    }
    setLoading(false);
  };

  return (
    <div className="login-page stacked" ref={pageRef}>
      <section className="page-body">
      <div className="login-container">
        <div className="login-visual">
          <div className="login-visual-content">
            <h2>GSAC<span className="gold-dot">.</span></h2>
            <p>Google Student Ambassador Club</p>
            <div className="visual-decoration">
              <div className="deco-circle c1"></div>
              <div className="deco-circle c2"></div>
              <div className="deco-circle c3"></div>
            </div>
          </div>
        </div>
        <div className="login-form-section">
          <div className="login-form-wrapper">
            <h1>Welcome Back</h1>
            <p className="login-subtitle">Sign in with your club credentials</p>

            {error && <div className="login-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">College ID</label>
                <input
                  className="form-input"
                  type="text"
                  value={collegeId}
                  onChange={e => setCollegeId(e.target.value)}
                  placeholder="Enter your College ID"
                  required
                  autoFocus
                />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  className="form-input"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>
              <button type="submit" className="btn btn-gold btn-lg" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <p className="login-note">
              Accounts are created by club administrators only. Contact your coordinator if you need access.
            </p>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
}
