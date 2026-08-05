import { useState, useEffect, useRef } from 'react';
import { useStackedSections } from '../hooks/useStackedSections';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/MemberDetail.css';

export default function MemberDetail() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const { id } = useParams();
  const { user, isAdmin, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [member, setMember] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});

  const isOwnProfile = user?._id === id;
  const canEdit = isOwnProfile || isAdmin;

  useEffect(() => {
    if (!id) return;
    api.getMember(id).then(data => {
      setMember(data);
      setForm({
        name: data.name || '',
        bio: data.bio || '',
        experience: data.experience || '',
        achievements: data.achievements || '',
        skills: data.skills?.join(', ') || '',
        testimonial: data.testimonial || '',
        socialLinks: data.socialLinks || { github: '', linkedin: '', twitter: '' },
      });
    }).catch(() => navigate('/members')).finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    try {
      await api.updateMember(id!, {
        ...form,
        skills: form.skills.split(',').map((s: string) => s.trim()).filter(Boolean),
      });
      const data = await api.getMember(id!);
      setMember(data);
      setEditing(false);
      if (isOwnProfile) refreshUser();
    } catch (err: any) { alert(err.message); }
  };

  if (loading) return <div className="page-loader"><div className="loader-ring"></div><span>Loading…</span></div>;
  if (!member) return <div className="page-loader">Member not found</div>;

  return (
    <div className="member-detail-page stacked" ref={pageRef}>
      <section className="page-body">
      <div className="container">
        <button className="btn btn-ghost" onClick={() => navigate('/members')}>← Back to Members</button>

        <div className="member-profile">
          <div className="profile-header">
            <div className="profile-avatar-large">
              {member.profileImage ? (
                <img src={member.profileImage} alt={member.name} />
              ) : (
                <span>{member.name?.split(' ').map((n: string) => n[0]).join('')}</span>
              )}
            </div>
            <div className="profile-info">
              <div className="profile-name-row">
                <h1>{member.name}</h1>
                {member.role === 'admin' && <span className="badge badge-admin">Admin</span>}
              </div>
              {member.batch && <p className="profile-batch">Batch {member.batch}</p>}
              {member.collegeId && <p className="profile-college-id">ID: {member.collegeId}</p>}
              {canEdit && !editing && (
                <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>Edit Profile</button>
              )}
            </div>
          </div>

          {editing ? (
            <div className="profile-edit-form card">
              <h3>Edit Profile</h3>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-textarea" value={form.bio} onChange={e => setForm({ ...form, bio: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Experience</label>
                <textarea className="form-textarea" value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Achievements</label>
                <textarea className="form-textarea" value={form.achievements} onChange={e => setForm({ ...form, achievements: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Skills (comma separated)</label>
                <input className="form-input" value={form.skills} onChange={e => setForm({ ...form, skills: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Testimonial</label>
                <textarea className="form-textarea" value={form.testimonial} onChange={e => setForm({ ...form, testimonial: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">GitHub URL</label>
                <input className="form-input" value={form.socialLinks?.github} onChange={e => setForm({ ...form, socialLinks: { ...form.socialLinks, github: e.target.value } })} />
              </div>
              <div className="form-group">
                <label className="form-label">LinkedIn URL</label>
                <input className="form-input" value={form.socialLinks?.linkedin} onChange={e => setForm({ ...form, socialLinks: { ...form.socialLinks, linkedin: e.target.value } })} />
              </div>
              <div className="form-actions">
                <button className="btn btn-gold" onClick={handleSave}>Save</button>
                <button className="btn btn-ghost" onClick={() => setEditing(false)}>Cancel</button>
              </div>
            </div>
          ) : (
            <div className="profile-content">
              {member.bio && (
                <div className="profile-section">
                  <h3>About</h3>
                  <p>{member.bio}</p>
                </div>
              )}
              {member.experience && (
                <div className="profile-section">
                  <h3>Experience</h3>
                  <p>{member.experience}</p>
                </div>
              )}
              {member.achievements && (
                <div className="profile-section">
                  <h3>Achievements</h3>
                  <p>{member.achievements}</p>
                </div>
              )}
              {member.skills?.length > 0 && (
                <div className="profile-section">
                  <h3>Skills</h3>
                  <div className="profile-skills">
                    {member.skills.map((s: string, i: number) => (
                      <span key={i} className="skill-tag">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {(member.socialLinks?.github || member.socialLinks?.linkedin) && (
                <div className="profile-section">
                  <h3>Connect</h3>
                  <div className="profile-socials">
                    {member.socialLinks.github && <a href={member.socialLinks.github} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">GitHub</a>}
                    {member.socialLinks.linkedin && <a href={member.socialLinks.linkedin} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm">LinkedIn</a>}
                  </div>
                </div>
              )}
              {member.testimonial && (
                <div className="profile-section testimonial-section">
                  <h3>Testimonial</h3>
                  <blockquote>"{member.testimonial}"</blockquote>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </section>
    </div>
  );
}
