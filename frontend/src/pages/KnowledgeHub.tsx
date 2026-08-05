import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { useStackedSections } from '../hooks/useStackedSections';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import '../styles/KnowledgeHub.css';

const categories = [
  { key: 'all', label: 'All' },
  { key: 'gsoc', label: 'GSoC' },
  { key: 'opportunities', label: 'Opportunities' },
  { key: 'resources', label: 'Resources' },
  { key: 'learning', label: 'Learning' },
  { key: 'general', label: 'General' },
];

export default function KnowledgeHub() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const [posts, setPosts] = useState<any[]>([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', category: 'general', tags: '' });
  const [editId, setEditId] = useState<string | null>(null);
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      const data = await api.getBlogPosts(filter === 'all' ? undefined : filter);
      setPosts(data);
    } catch { }
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, [filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const body = { ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (editId) {
        await api.updateBlogPost(editId, body);
      } else {
        await api.createBlogPost(body);
      }
      setShowForm(false);
      setEditId(null);
      setForm({ title: '', content: '', category: 'general', tags: '' });
      fetchPosts();
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this post?')) return;
    await api.deleteBlogPost(id);
    fetchPosts();
  };

  if (loading) return <div className="page-loader"><div className="loader-ring"></div><span>Loading…</span></div>;

  return (
    <div className="knowledge-hub-page stacked" ref={pageRef}>
      <section className="page-intro">
        <div className="container">
          <div className="page-header">
          <span className="section-label">Learn</span>
          <h1>Knowledge Hub</h1>
          <p className="section-subtitle">Resources, opportunities, GSoC guides, and learning materials curated by the team.</p>
        </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">

        <div className="hub-filters">
          {categories.map(c => (
            <button key={c.key} className={`filter-btn ${filter === c.key ? 'active' : ''}`} onClick={() => setFilter(c.key)}>
              {c.label}
            </button>
          ))}
          {isAdmin && (
            <button className="btn btn-gold btn-sm" onClick={() => { setShowForm(true); setEditId(null); setForm({ title: '', content: '', category: 'general', tags: '' }); }}>
              + New Post
            </button>
          )}
        </div>

        {showForm && isAdmin && (
          <form className="hub-form card" onSubmit={handleSubmit}>
            <h3>{editId ? 'Edit Post' : 'New Post'}</h3>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Content</label>
              <textarea className="form-textarea" style={{ minHeight: '200px' }} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-select" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {categories.filter(c => c.key !== 'all').map(c => (
                    <option key={c.key} value={c.key}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tags (comma separated)</label>
                <input className="form-input" value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-gold">{editId ? 'Update' : 'Publish'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
            </div>
          </form>
        )}

        {posts.length > 0 ? (
          <div className="posts-list">
            {posts.map((post: any) => (
              <article key={post._id} className="blog-post card" onClick={() => setExpandedPost(expandedPost === post._id ? null : post._id)}>
                <div className="post-header">
                  <div className="post-meta">
                    <span className={`category-badge cat-${post.category}`}>{post.category}</span>
                    <span className="post-date">{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <p className="post-preview">
                    {expandedPost === post._id ? post.content : post.content?.substring(0, 200) + (post.content?.length > 200 ? '...' : '')}
                  </p>
                </div>
                <div className="post-footer">
                  <div className="post-author">
                    <span className="author-avatar-sm">{post.createdBy?.name?.[0] || '?'}</span>
                    <span>{post.createdBy?.name}</span>
                  </div>
                  {post.tags?.length > 0 && (
                    <div className="post-tags">
                      {post.tags.map((t: string, i: number) => (
                        <span key={i} className="post-tag">#{t}</span>
                      ))}
                    </div>
                  )}
                  {isAdmin && (
                    <div className="post-actions" onClick={e => e.stopPropagation()}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setForm({ title: post.title, content: post.content, category: post.category, tags: post.tags?.join(', ') || '' }); setEditId(post._id); setShowForm(true); }}>Edit</button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(post._id)}>Delete</button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Knowledge Base Loading 📚"
            message="The team is curating resources, guides, and opportunities. Stay tuned!"
            icon="🧠"
          />
        )}
        </div>
      </section>
    </div>
  );
}
