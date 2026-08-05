import { useState, useEffect, useRef } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import EmptyState from '../components/EmptyState';
import '../styles/Discussion.css';

export default function Discussion() {
  const { user, isAuthenticated } = useAuth();
  const [projectChannels, setProjectChannels] = useState<any[]>([]);
  const [activeChannel, setActiveChannel] = useState<string | null>(null);
  const [activeTitle, setActiveTitle] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [newMsg, setNewMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    api.getMyDiscussions().then(channels => {
      setProjectChannels(channels);
      if (channels.length > 0) {
        setActiveChannel(channels[0]._id);
        setActiveTitle(channels[0].title);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeChannel) {
      api.getDiscussion(activeChannel).then(disc => {
        setMessages(disc.messages || []);
      }).catch(() => {});
    }
  }, [activeChannel]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!newMsg.trim() || !activeChannel) return;
    try {
      await api.sendMessage(activeChannel, newMsg);
      setNewMsg('');
      const disc = await api.getDiscussion(activeChannel);
      setMessages(disc.messages || []);
    } catch (err: any) { alert(err.message); }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="discussion-page">
        <div className="container">
          <EmptyState title="Login Required 🔐" message="Please login to access project discussions." icon="💬" />
        </div>
      </div>
    );
  }

  if (loading) return <div className="page-loader"><div className="loader-ring"></div><span>Loading…</span></div>;

  return (
    <div className="discussion-page">
      <div className="discussion-layout">
        {/* Sidebar - Channel List */}
        <div className="discussion-sidebar">
          <div className="sidebar-header">
            <h3>💬 Discussions</h3>
          </div>
          {projectChannels.length > 0 ? (
            <div className="channel-list">
              {projectChannels.map((ch: any) => (
                <button
                  key={ch._id}
                  className={`channel-btn ${activeChannel === ch._id ? 'active' : ''}`}
                  onClick={() => { setActiveChannel(ch._id); setActiveTitle(ch.title); }}
                >
                  <span className="channel-hash">#</span>
                  <span className="channel-name">{ch.title}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="no-channels">No project channels yet. Join a project to access its discussion.</p>
          )}
        </div>

        {/* Main Chat Area */}
        <div className="discussion-main">
          {activeChannel ? (
            <>
              <div className="chat-header">
                <span className="channel-hash">#</span>
                <h3>{activeTitle}</h3>
              </div>
              <div className="messages-area">
                {messages.length > 0 ? (
                  messages.map((msg: any, i: number) => (
                    <div key={i} className={`message ${msg.sender?._id === user?._id ? 'own' : ''}`}>
                      <div className="message-avatar">
                        {msg.sender?.name?.[0] || '?'}
                      </div>
                      <div className="message-body">
                        <div className="message-header">
                          <strong>{msg.sender?.name || 'Unknown'}</strong>
                          {msg.sender?.role === 'admin' && (
                            <span className="admin-tag">ADMIN</span>
                          )}
                          <span className="message-time">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p>{msg.content}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="no-messages">
                    <p>No messages yet. Start the conversation! 🎉</p>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="message-input">
                <textarea
                  value={newMsg}
                  onChange={e => setNewMsg(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder={`Message #${activeTitle}...`}
                  rows={1}
                />
                <button className="send-btn" onClick={handleSend} disabled={!newMsg.trim()}>
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="no-channel-selected">
              <EmptyState
                title="Select a Channel 📡"
                message="Choose a project channel from the sidebar to start discussing."
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
