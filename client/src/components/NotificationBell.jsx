import { useState, useEffect, useRef } from 'react';
import api from '../api/axios';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import Icon from './Icon';

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function NotificationBell() {
  const { user } = useAuth();
  const socket = useSocket();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (user?.role === 'customer') loadNotifications();
  }, [user]);

  useEffect(() => {
    if (!socket || user?.role !== 'customer') return;
    const handleNew = (notification) => setNotifications(prev => [notification, ...prev]);
    socket.on('notification:new', handleNew);
    return () => socket.off('notification:new', handleNew);
  }, [socket, user]);

  // Close on outside click / Escape
  useEffect(() => {
    if (!isOpen) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [isOpen]);

  async function loadNotifications() {
    try {
      const res = await api.get('/notifications');
      setNotifications(res.data.notifications);
    } catch (err) {
      console.error('Failed to load notifications', err);
    }
  }

  async function markAsRead(id) {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error('Failed to mark read', err);
    }
  }

  if (user?.role !== 'customer') return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="menu-anchor" ref={ref}>
      <button
        className="btn btn-ghost icon-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
      >
        <Icon name="bell" />
        {unreadCount > 0 && <span className="dot-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {isOpen && (
        <div className="menu" role="dialog" aria-label="Notifications">
          <div className="menu-head">
            <h3 style={{ fontSize: 14 }}>Notifications</h3>
            {unreadCount > 0 && <span className="muted" style={{ fontSize: 12 }}>{unreadCount} unread</span>}
          </div>
          {notifications.length === 0 ? (
            <div className="empty" style={{ padding: '32px 16px' }}>
              <div className="empty-icon"><Icon name="inbox" /></div>
              You're all caught up.
            </div>
          ) : (
            notifications.map(n => (
              <button
                key={n._id}
                className={`menu-item${n.read ? '' : ' unread'}`}
                onClick={() => { if (!n.read) markAsRead(n._id); }}
              >
                <div>{n.message}</div>
                <div className="time">{timeAgo(n.createdAt)}</div>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
