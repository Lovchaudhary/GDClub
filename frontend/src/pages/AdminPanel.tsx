import { useState, useEffect, useRef } from 'react';
import { useStackedSections } from '../hooks/useStackedSections';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../styles/Admin.css';

export default function AdminPanel() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('members');
  const [members, setMembers] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [memberForm, setMemberForm] = useState({ collegeId: '', password: '', name: '', role: 'member', batch: '', email: '' });
  const [projectForm, setProjectForm] = useState({ title: '', description: '', techStack: '', maxMembers: '10', githubUrl: '' });
  const [editProjectId, setEditProjectId] = useState<string | null>(null);

  useEffect(() => {
    if (!isAdmin) { navigate('/'); return; }
    fetchData();
  }, [isAdmin]);

  const fetchData = async () => {
    api.getMembers().then(setMembers).catch(() => {});
    api.getProjects().then(setProjects).catch(() => {});
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createMember(memberForm);
      setShowMemberForm(false);
      setMemberForm({ collegeId: '', password: '', name: '', role: 'member', batch: '', email: '' });
      fetchData();
    } catch (err: any) { alert(err.message); }
  };

  const handleDeleteMember = async (id: string) => {
    if (!confirm('Delete this member?')) return;
    await api.deleteMember(id);
    fetchData();
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      ...projectForm,
      techStack: projectForm.techStack.split(',').map(t => t.trim()).filter(Boolean),
      maxMembers: parseInt(projectForm.maxMembers)
    };
    try {
      if (editProjectId) {
        await api.updateProject(editProjectId, body);
      } else {
        await api.createProject(body);
      }
      setShowProjectForm(false);
      setEditProjectId(null);
      setProjectForm({ title: '', description: '', techStack: '', maxMembers: '10', githubUrl: '' });
      fetchData();
    } catch (err: any) { alert(err.message); }
  };

  const handleUpdateProgress = async (id: string) => {
    const progress = prompt('Enter new progress (0-100):');
    const notes = prompt('Progress notes (optional):');
    if (progress === null) return;
    await api.updateProject(id, { progress: parseInt(progress), progressNotes: notes || '' });
    fetchData();
  };

  const handleUpdateStatus = async (id: string) => {
    const status = prompt('Enter status (planning, in-progress, review, completed, on-hold):');
    if (!status) return;
    await api.updateProject(id, { status });
    fetchData();
  };

  if (!isAdmin) return null;

  return (
    <div className="admin-page stacked" ref={pageRef}>
      <section className="page-body">
      <div className="container">
        <div className="page-header">
          <span className="section-label">Administration</span>
          <h1>Admin Panel</h1>
        </div>

        <div className="admin-tabs">
          {['members', 'projects'].map(t => (
            <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* Members Tab */}
        {tab === 'members' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h3>Members ({members.length})</h3>
              <button className="btn btn-gold btn-sm" onClick={() => setShowMemberForm(true)}>+ Add Member</button>
            </div>

            {showMemberForm && (
              <form className="admin-form card" onSubmit={handleAddMember}>
                <h4>Add New Member</h4>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Name</label><input className="form-input" required value={memberForm.name} onChange={e => setMemberForm({ ...memberForm, name: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">College ID</label><input className="form-input" required value={memberForm.collegeId} onChange={e => setMemberForm({ ...memberForm, collegeId: e.target.value })} /></div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Password</label><input className="form-input" type="password" required value={memberForm.password} onChange={e => setMemberForm({ ...memberForm, password: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Role</label>
                    <select className="form-select" value={memberForm.role} onChange={e => setMemberForm({ ...memberForm, role: e.target.value })}>
                      <option value="member">Member</option><option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Batch</label><input className="form-input" value={memberForm.batch} onChange={e => setMemberForm({ ...memberForm, batch: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Email</label><input className="form-input" type="email" value={memberForm.email} onChange={e => setMemberForm({ ...memberForm, email: e.target.value })} /></div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-gold">Create Account</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowMemberForm(false)}>Cancel</button>
                </div>
              </form>
            )}

            <div className="admin-table">
              <div className="table-header">
                <span>Name</span><span>College ID</span><span>Role</span><span>Batch</span><span>Actions</span>
              </div>
              {members.map((m: any) => (
                <div key={m._id} className="table-row">
                  <span>{m.name}</span>
                  <span>{m.collegeId}</span>
                  <span><span className={`badge badge-${m.role === 'admin' ? 'admin' : 'gold'}`}>{m.role}</span></span>
                  <span>{m.batch || '-'}</span>
                  <span className="row-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/member/${m._id}`)}>View</button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDeleteMember(m._id)}>Delete</button>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects Tab */}
        {tab === 'projects' && (
          <div className="admin-section">
            <div className="admin-section-header">
              <h3>Projects ({projects.length})</h3>
              <button className="btn btn-gold btn-sm" onClick={() => { setShowProjectForm(true); setEditProjectId(null); setProjectForm({ title: '', description: '', techStack: '', maxMembers: '10', githubUrl: '' }); }}>
                + Add Project
              </button>
            </div>

            {showProjectForm && (
              <form className="admin-form card" onSubmit={handleProjectSubmit}>
                <h4>{editProjectId ? 'Edit Project' : 'Add New Project'}</h4>
                <div className="form-group"><label className="form-label">Title</label><input className="form-input" required value={projectForm.title} onChange={e => setProjectForm({ ...projectForm, title: e.target.value })} /></div>
                <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" required value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} /></div>
                <div className="form-row">
                  <div className="form-group"><label className="form-label">Tech Stack (comma separated)</label><input className="form-input" value={projectForm.techStack} onChange={e => setProjectForm({ ...projectForm, techStack: e.target.value })} /></div>
                  <div className="form-group"><label className="form-label">Max Members</label><input className="form-input" type="number" value={projectForm.maxMembers} onChange={e => setProjectForm({ ...projectForm, maxMembers: e.target.value })} /></div>
                </div>
                <div className="form-group"><label className="form-label">GitHub URL</label><input className="form-input" value={projectForm.githubUrl} onChange={e => setProjectForm({ ...projectForm, githubUrl: e.target.value })} /></div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-gold">{editProjectId ? 'Update' : 'Create'}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setShowProjectForm(false); setEditProjectId(null); }}>Cancel</button>
                </div>
              </form>
            )}

            <div className="projects-admin-grid">
              {projects.map((p: any) => (
                <div key={p._id} className="project-admin-card card">
                  <div className="pac-header">
                    <h4>{p.title}</h4>
                    <span className={`badge badge-${p.status === 'completed' ? 'success' : p.status === 'in-progress' ? 'warning' : 'info'}`}>{p.status}</span>
                  </div>
                  <div className="pac-progress">
                    <div className="progress-bar"><div className="progress-fill" style={{ width: `${p.progress}%` }}></div></div>
                    <span>{p.progress}%</span>
                  </div>
                  <p>Team: {p.members?.length || 0}/{p.maxMembers}</p>
                  <div className="pac-actions">
                    <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateProgress(p._id)}>Update Progress</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => handleUpdateStatus(p._id)}>Change Status</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/project/${p._id}`)}>View</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setProjectForm({ title: p.title, description: p.description, techStack: p.techStack?.join(', ') || '', maxMembers: String(p.maxMembers), githubUrl: p.githubUrl || '' }); setEditProjectId(p._id); setShowProjectForm(true); }}>Edit</button>
                  </div>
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
