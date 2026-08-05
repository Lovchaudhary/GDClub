import { Link } from 'react-router-dom';
import '../styles/Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3 className="footer-logo">GSAC<span className="gold-dot">.</span></h3>
            <p>Google Student Ambassador Club — Building the next generation of developers through project-first learning.</p>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <Link to="/events">Events</Link>
            <Link to="/projects">Projects</Link>
            <Link to="/members">Members</Link>
            <Link to="/knowledge-hub">Knowledge Hub</Link>
          </div>
          <div className="footer-col">
            <h4>Resources</h4>
            <a href="https://summerofcode.withgoogle.com/" target="_blank" rel="noreferrer">GSoC</a>
            <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://developers.google.com/" target="_blank" rel="noreferrer">Google Developers</a>
          </div>
          <div className="footer-col">
            <h4>Faculty Coordinators</h4>
            <p>Prof. Palika Jajoo (CS)</p>
            <p>Prof. Shivank Lavania (CS)</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Google Student Ambassador Club. Built with ❤️ by GSAC Members.</p>
        </div>
      </div>
    </footer>
  );
}
