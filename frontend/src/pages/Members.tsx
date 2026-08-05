import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useStackedSections } from '../hooks/useStackedSections';
import EmptyState from '../components/EmptyState';
import '../styles/Members.css';

export default function Members() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMembers().then(setMembers).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loader"><div className="loader-ring"></div><span>Loading…</span></div>;

  return (
    <div className="members-page stacked" ref={pageRef}>
      <section className="page-intro">
        <div className="container">
          <div className="page-header">
          <span className="section-label">Community</span>
          <h1>Our Members</h1>
          <p className="section-subtitle">The brilliant minds that make GSAC extraordinary.</p>
        </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">

        {members.length > 0 ? (
          <div className="members-grid">
            {members.map((member: any) => (
              <Link to={`/member/${member._id}`} key={member._id} className="member-card card">
                <div className="member-avatar">
                  {member.profileImage ? (
                    <img src={member.profileImage} alt={member.name} />
                  ) : (
                    <span className="avatar-initials">{member.name?.split(' ').map((n: string) => n[0]).join('') || '?'}</span>
                  )}
                  {member.role === 'admin' && <span className="member-badge-admin">★</span>}
                </div>
                <h4 className="member-name">{member.name}</h4>
                <p className="member-batch">{member.batch && `Batch ${member.batch}`}</p>
                <p className="member-bio">{member.bio?.substring(0, 80) || 'GSAC Member'}{member.bio?.length > 80 ? '...' : ''}</p>
                {member.skills?.length > 0 && (
                  <div className="member-skills">
                    {member.skills.slice(0, 3).map((skill: string, i: number) => (
                      <span key={i} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="Building Our Team 👥" message="Members are being onboarded. An amazing community is forming!" />
        )}
        </div>
      </section>
    </div>
  );
}
