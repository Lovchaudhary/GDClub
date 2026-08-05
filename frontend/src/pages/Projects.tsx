import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useStackedSections } from '../hooks/useStackedSections';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
// @ts-ignore
import FallingText from '../components/FallingText';
import '../styles/Projects.css';

const statusColors: Record<string, string> = {
  'planning': 'info', 'in-progress': 'warning', 'review': 'gold', 'completed': 'success', 'on-hold': 'info',
};

/** Non-breaking spaces keep each project title as ONE physics word. */
const NBSP = ' ';
const asOneWord = (title: string) => title.trim().replace(/\s+/g, NBSP);
const fromOneWord = (word: string) => word.replace(new RegExp(NBSP, 'g'), ' ');

export default function Projects() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const fallingRef = useRef<HTMLDivElement>(null);
  const downPos = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    api.getProjects()
      .then(d => setProjects(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  /* Click a falling project name → open the project (drag still works). */
  useEffect(() => {
    const el = fallingRef.current;
    if (!el || projects.length === 0) return;

    const onDown = (e: MouseEvent) => { downPos.current = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: MouseEvent) => {
      const start = downPos.current;
      downPos.current = null;
      if (!start) return;
      const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y);
      if (moved > 6) return; // it was a drag, not a click
      const target = (e.target as HTMLElement)?.closest?.('.word');
      if (!target) return;
      const title = fromOneWord(target.textContent || '');
      const project = projects.find(p => p.title.trim() === title.trim());
      if (project) navigate(`/project/${project._id}`);
    };

    el.addEventListener('mousedown', onDown);
    el.addEventListener('mouseup', onUp);
    return () => {
      el.removeEventListener('mousedown', onDown);
      el.removeEventListener('mouseup', onUp);
    };
  }, [projects, navigate]);

  if (loading) {
    return (
      <div className="page-loader">
        <div className="loader-ring" />
        <span>Loading projects…</span>
      </div>
    );
  }

  const fallingTextContent = projects.map(p => asOneWord(p.title)).join(' ');

  return (
    <div className="projects-page stacked" ref={pageRef}>
      <section className="page-intro">
        <div className="container">
          <div className="page-header">
          <span className="section-label">Build</span>
          <h1>Projects</h1>
          <p className="section-subtitle">Real-world projects that make a difference. Build, learn, and grow.</p>
        </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">

        {projects.length > 0 && (
          <div className="falling-projects card" ref={fallingRef}>
            <span className="falling-hint">Our projects — drag them around, click one to open it ↓</span>
            <FallingText
              text={fallingTextContent}
              highlightWords={projects.slice(0, 3).map(p => asOneWord(p.title))}
              highlightClass="falling-highlight"
              trigger="scroll"
              gravity={0.9}
              fontSize="clamp(1.1rem, 2.4vw, 1.8rem)"
              mouseConstraintStiffness={0.5}
            />
          </div>
        )}

        {projects.length > 0 ? (
          <div className="projects-grid">
            {projects.map((project: any) => (
              <Link to={`/project/${project._id}`} key={project._id} className="project-card card">
                <div className="project-card-header">
                  <span className={`badge badge-${statusColors[project.status] || 'info'}`}>
                    {project.status?.replace('-', ' ')}
                  </span>
                  {project.githubUrl && (
                    <a href={project.githubUrl} target="_blank" rel="noreferrer" className="github-link" onClick={e => e.stopPropagation()}>
                      ⌂ GitHub
                    </a>
                  )}
                </div>
                <h3>{project.title}</h3>
                <p>{project.description?.substring(0, 120)}{project.description?.length > 120 ? '…' : ''}</p>
                <div className="project-progress">
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${project.progress || 0}%` }}></div>
                  </div>
                  <span className="progress-text">{project.progress || 0}%</span>
                </div>
                {project.techStack?.length > 0 && (
                  <div className="project-tech">
                    {project.techStack.slice(0, 4).map((t: string, i: number) => (
                      <span key={i} className="tech-tag">{t}</span>
                    ))}
                  </div>
                )}
                <div className="project-meta">
                  <span>👥 {project.members?.length || 0}/{project.maxMembers || 10}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Projects Launching Soon 🚀"
            message="The team is designing impactful projects. Check back soon to apply!"
            icon="🏗️"
          />
        )}

        {!isAuthenticated && projects.length > 0 && (
          <div className="login-prompt card">
            <p>Want to join a project? <Link to="/login" className="btn btn-gold btn-sm">Login to Apply</Link></p>
          </div>
        )}
        </div>
      </section>
    </div>
  );
}
