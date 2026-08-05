import { useState, useEffect, useRef } from 'react';
import { useStackedSections } from '../hooks/useStackedSections';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/ProjectDetail.css';

export default function ProjectDetail() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin, isAuthenticated } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applications, setApplications] = useState<any[]>([]);
  const [applyForm, setApplyForm] = useState({
    collegeId: '', batch: '', cgpa: '', projectsBrief: '', achievementsBrief: ''
  });
  const [myApp, setMyApp] = useState<any>(null);

  const fetchProject = async () => {
    try {
      const data = await api.getProject(id!);
      setProject(data);
    } catch { navigate('/projects'); }
    setLoading(false);
  };

  useEffect(() => {
    fetchProject();
    if (isAdmin && id) {
      api.getApplications(id).then(setApplications).catch(() => {});
    }
  }, [id, isAdmin]);

  useEffect(() => {
    if (isAuthenticated && id) {
      api.getMyApplications().then(apps => {
        const thisApp = apps.find((a: any) => a.project?._id === id || a.project === id);
        setMyApp(thisApp || null);
      }).catch(() => {});
    }
  }, [id, isAuthenticated]);

  const isMember = project?.members?.some((m: any) => m._id === user?._id);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.applyToProject(id!, { ...applyForm, cgpa: parseFloat(applyForm.cgpa) });
      setShowApplyForm(false);
      alert('Application submitted! The admin will review it.');
      const apps = await api.getMyApplications();
      setMyApp(apps.find((a: any) => a.project?._id === id || a.project === id) || null);
    } catch (err: any) { alert(err.message); }
  };

  const handleReview = async (appId: string, status: string) => {
    let rejectionReason = '';
    if (status === 'rejected') {
      rejectionReason = prompt('Please provide a reason for rejection (required - helps the candidate improve):') || '';
      if (!rejectionReason) return alert('Rejection reason is required.');
    }
    try {
      await api.reviewApplication(appId, { status, rejectionReason });
      api.getApplications(id!).then(setApplications);
      fetchProject();
    } catch (err: any) { alert(err.message); }
  };

  if (loading) return <div className="page-loader"><div className="loader-ring"></div><span>Loading…</span></div>;
  if (!project) return <div className="page-loader">Project not found</div>;

  return (
    <div className="project-detail-page stacked" ref={pageRef}>
      <section className="page-body">
      <div className="container">
        <button className="btn btn-ghost" onClick={() => navigate('/projects')}>← Back to Projects</button>

        <div className="project-hero">
          <div className="project-hero-info">
            <span className={`badge badge-${project.status === 'completed' ? 'success' : project.status === 'in-progress' ? 'warning' : 'info'}`}>
              {project.status?.replace('-', ' ')}
            </span>
            <h1>{project.title}</h1>
            <p className="project-desc">{project.description}</p>
          </div>
        </div>

        <div className="project-detail-grid">
          <div className="project-main">
            <div className="project-section card">
              <h3>Progress</h3>
              <div className="progress-large">
                <div className="progress-bar-lg">
                  <div className="progress-fill-lg" style={{ width: `${project.progress}%` }}></div>
                </div>
                <span>{project.progress}%</span>
              </div>
              {project.progressNotes && <p className="progress-notes">{project.progressNotes}</p>}
            </div>

            {project.techStack?.length > 0 && (
              <div className="project-section card">
                <h3>Tech Stack</h3>
                <div className="tech-stack-list">
                  {project.techStack.map((t: string, i: number) => (
                    <span key={i} className="tech-tag-lg">{t}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="project-section card">
              <h3>Team ({project.members?.length || 0}/{project.maxMembers})</h3>
              {project.members?.length > 0 ? (
                <div className="team-list">
                  {project.members.map((m: any) => (
                    <div key={m._id} className="team-member">
                      <div className="tm-avatar">{m.name?.[0]}</div>
                      <span>{m.name}</span>
                    </div>
                  ))}
                </div>
              ) : <p>No members yet. Be the first to apply!</p>}
            </div>

            {/* Application for Members */}
            {isAuthenticated && !isAdmin && !isMember && (
              <div className="project-section card">
                <h3>Join This Project</h3>
                {myApp?.status === 'pending' && (
                  <div className="app-status badge badge-warning">Your application is under review</div>
                )}
                {myApp?.status === 'rejected' && (
                  <div className="rejection-info">
                    <div className="app-status badge badge-danger">Application was not accepted</div>
                    <div className="rejection-reason">
                      <strong>Feedback to improve:</strong>
                      <p>{myApp.rejectionReason}</p>
                    </div>
                  </div>
                )}
                {myApp?.status === 'accepted' && (
                  <div className="app-status badge badge-success">You are part of this project!</div>
                )}
                {(!myApp || myApp.status === 'rejected') && (
                  <>
                    {!showApplyForm ? (
                      <button className="btn btn-gold" onClick={() => setShowApplyForm(true)}>Apply Now</button>
                    ) : (
                      <form onSubmit={handleApply} className="apply-form">
                        <div className="form-group">
                          <label className="form-label">College ID</label>
                          <input className="form-input" required value={applyForm.collegeId} onChange={e => setApplyForm({ ...applyForm, collegeId: e.target.value })} />
                        </div>
                        <div className="form-row">
                          <div className="form-group">
                            <label className="form-label">Batch</label>
                            <input className="form-input" required value={applyForm.batch} onChange={e => setApplyForm({ ...applyForm, batch: e.target.value })} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">CGPA</label>
                            <input className="form-input" type="number" step="0.01" min="0" max="10" required value={applyForm.cgpa} onChange={e => setApplyForm({ ...applyForm, cgpa: e.target.value })} />
                          </div>
                        </div>
                        <div className="form-group">
                          <label className="form-label">Your Projects (brief description)</label>
                          <textarea className="form-textarea" required value={applyForm.projectsBrief} onChange={e => setApplyForm({ ...applyForm, projectsBrief: e.target.value })} />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Achievements</label>
                          <textarea className="form-textarea" required value={applyForm.achievementsBrief} onChange={e => setApplyForm({ ...applyForm, achievementsBrief: e.target.value })} />
                        </div>
                        <div className="form-actions">
                          <button type="submit" className="btn btn-gold">Submit Application</button>
                          <button type="button" className="btn btn-ghost" onClick={() => setShowApplyForm(false)}>Cancel</button>
                        </div>
                      </form>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="project-sidebar">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noreferrer" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                View on GitHub →
              </a>
            )}
            <div className="sidebar-info card">
              <div className="sidebar-row"><span>Status</span><strong>{project.status}</strong></div>
              <div className="sidebar-row"><span>Created by</span><strong>{project.createdBy?.name}</strong></div>
              <div className="sidebar-row"><span>Team size</span><strong>{project.members?.length}/{project.maxMembers}</strong></div>
            </div>
          </div>
        </div>

        {/* Admin: Application Review */}
        {isAdmin && applications.length > 0 && (
          <div className="applications-section card">
            <h3>Applications ({applications.filter((a: any) => a.status === 'pending').length} pending)</h3>
            <div className="applications-list">
              {applications.map((app: any) => (
                <div key={app._id} className={`application-card ${app.status}`}>
                  <div className="app-header">
                    <strong>{app.applicant?.name}</strong>
                    <span className={`badge badge-${app.status === 'pending' ? 'warning' : app.status === 'accepted' ? 'success' : 'danger'}`}>{app.status}</span>
                  </div>
                  <div className="app-details">
                    <span>ID: {app.collegeId}</span>
                    <span>Batch: {app.batch}</span>
                    <span>CGPA: {app.cgpa}</span>
                  </div>
                  <p><strong>Projects:</strong> {app.projectsBrief}</p>
                  <p><strong>Achievements:</strong> {app.achievementsBrief}</p>
                  {app.status === 'pending' && (
                    <div className="app-actions">
                      <button className="btn btn-success btn-sm" onClick={() => handleReview(app._id, 'accepted')}>Accept</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleReview(app._id, 'rejected')}>Reject</button>
                    </div>
                  )}
                  {app.status === 'rejected' && app.rejectionReason && (
                    <p className="rejection-note"><em>Rejection reason: {app.rejectionReason}</em></p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      </section>
    </div>
  );
}
