import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { useStackedSections } from '../hooks/useStackedSections';
import { useAuth } from '../context/AuthContext';
// @ts-ignore
import ScrollReveal from '../components/ScrollReveal';
import EmptyState from '../components/EmptyState';
import '../styles/Events.css';

export default function Events() {
  const pageRef = useRef<HTMLDivElement>(null);
  useStackedSections(pageRef);
  const [events, setEvents] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', date: '', type: 'upcoming', venue: '' });
  const [editId, setEditId] = useState<string | null>(null);

  const fetchEvents = async () => {
    try {
      const data = await api.getEvents(filter === 'all' ? undefined : filter);
      setEvents(data);
    } catch { }
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, [filter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.updateEvent(editId, form);
      } else {
        await api.createEvent(form);
      }
      setShowForm(false);
      setEditId(null);
      setForm({ title: '', description: '', date: '', type: 'upcoming', venue: '' });
      fetchEvents();
    } catch (err: any) { alert(err.message); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this event?')) return;
    await api.deleteEvent(id);
    fetchEvents();
  };

  const startEdit = (event: any) => {
    setForm({
      title: event.title,
      description: event.description,
      date: event.date?.substring(0, 10),
      type: event.type,
      venue: event.venue || '',
    });
    setEditId(event._id);
    setShowForm(true);
  };

  if (loading) return <div className="page-loader"><div className="loader-ring"></div><span>Loading…</span></div>;

  return (
    <div className="events-page stacked" ref={pageRef}>
      <section className="page-intro">
        <div className="container">
          <div className="page-header">
          <span className="section-label">Explore</span>
          <h1>Events</h1>
          <p className="section-subtitle">Workshops, hackathons, and tech talks that shape our community.</p>
        </div>
        </div>
      </section>

      <section className="page-body">
        <div className="container">

        <div className="events-filters">
          {['all', 'upcoming', 'ongoing', 'past'].map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
          {isAdmin && (
            <button className="btn btn-gold btn-sm" onClick={() => { setShowForm(true); setEditId(null); setForm({ title: '', description: '', date: '', type: 'upcoming', venue: '' }); }}>
              + Add Event
            </button>
          )}
        </div>

        {showForm && isAdmin && (
          <form className="event-form card" onSubmit={handleSubmit}>
            <h3>{editId ? 'Edit Event' : 'Create Event'}</h3>
            <div className="form-group">
              <label className="form-label">Title</label>
              <input className="form-input" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select className="form-select" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="past">Past</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Venue</label>
                <input className="form-input" value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value })} />
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-gold">{editId ? 'Update' : 'Create'}</button>
              <button type="button" className="btn btn-ghost" onClick={() => { setShowForm(false); setEditId(null); }}>Cancel</button>
            </div>
          </form>
        )}

        {events.length > 0 ? (
          <div className="events-list">
            {events.map((event: any) => (
              <ScrollReveal key={event._id} baseOpacity={0.2} enableBlur={true} blurStrength={3}>
                <div className="event-card card">
                  <div className="event-date-col">
                    <span className="event-month">{new Date(event.date).toLocaleString('default', { month: 'short' }).toUpperCase()}</span>
                    <span className="event-day">{new Date(event.date).getDate()}</span>
                    <span className="event-year">{new Date(event.date).getFullYear()}</span>
                  </div>
                  <div className="event-content">
                    <div className="event-header">
                      <h3>{event.title}</h3>
                      <span className={`badge badge-${event.type === 'upcoming' ? 'gold' : event.type === 'ongoing' ? 'success' : 'info'}`}>
                        {event.type}
                      </span>
                    </div>
                    <p>{event.description}</p>
                    {event.venue && <span className="event-venue">📍 {event.venue}</span>}
                  </div>
                  {isAdmin && (
                    <div className="event-actions">
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(event)}>Edit</button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(event._id)}>Delete</button>
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        ) : (
          <EmptyState title="No Events Yet 📅" message="Events are being planned. Check back soon for exciting workshops and hackathons!" />
        )}
        </div>
      </section>
    </div>
  );
}
