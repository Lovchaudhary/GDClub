import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useStackedSections } from '../hooks/useStackedSections';
import '../styles/NotFound.css';

export default function NotFound() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  return (
    <div className="notfound-page stacked" ref={pageRef}>
      <section className="page-body">
      <div className="notfound-content">
        <div className="glitch-wrapper">
          <h1 className="glitch" data-text="404">404</h1>
        </div>
        <h2>Oops! Page Not Found</h2>
        <p>Looks like you've ventured into uncharted territory. Even our best algorithms couldn't find this page.</p>
        <div className="notfound-ascii">
          <pre>{`
  ¯\\_(ツ)_/¯
  
  The page you're looking for
  has been moved, deleted, or
  maybe never existed at all.
          `}</pre>
        </div>
        <div className="notfound-actions">
          <Link to="/" className="btn btn-gold btn-lg">Go Home</Link>
          <Link to="/projects" className="btn btn-outline btn-lg">Explore Projects</Link>
        </div>
        <div className="floating-elements">
          <span className="float-item" style={{ animationDelay: '0s' }}>{'{ }'}</span>
          <span className="float-item" style={{ animationDelay: '0.5s' }}>{'< />'}</span>
          <span className="float-item" style={{ animationDelay: '1s' }}>{'( )'}</span>
          <span className="float-item" style={{ animationDelay: '1.5s' }}>{'[ ]'}</span>
          <span className="float-item" style={{ animationDelay: '2s' }}>{'# !'}</span>
        </div>
      </div>
      </section>
    </div>
  );
}
