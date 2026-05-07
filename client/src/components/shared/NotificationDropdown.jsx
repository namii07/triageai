import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import {
  Bell,
  ClipboardList,
  RefreshCw,
  Siren,
  User,
  Timer,
  Info,
  Check,
  ChevronDown
} from 'lucide-react';
import './NotificationDropdown.css';

const TYPE_ICONS = {
  complaint_created: ClipboardList,
  status_update:     RefreshCw,
  escalation:        Siren,
  assignment:        User,
  sla_warning:       Timer,
  system:            Info
};

const NotificationDropdown = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [open,          setOpen]          = useState(false);
  const [loading,       setLoading]       = useState(false);
  const dropdownRef = useRef(null);
  const navigate    = useNavigate();

  useEffect(() => {
    fetchNotifications();

    const socket = getSocket();
    if (socket) {
      socket.on('notification:new', (n) => {
        setNotifications((prev) => [n, ...prev].slice(0, 20));
        setUnreadCount((prev) => prev + 1);
      });
      return () => socket.off('notification:new');
    }
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationAPI.getAll();
      const d   = res.data.data || res.data;
      setNotifications(d.notifications || []);
      setUnreadCount(d.unreadCount || 0);
    } catch {
      // Intentionally silent (notifications are non-blocking)
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAllRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  };

  const handleClickNotification = async (n) => {
    if (!n.isRead) {
      await notificationAPI.markOneRead(n.id);
      setNotifications((prev) =>
        prev.map((x) => (x.id === n.id ? { ...x, isRead: true } : x))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
    if (n.meta?.complaintId) {
      navigate(`/admin/complaints/${n.meta.complaintId}`);
      setOpen(false);
    }
  };

  const formatTime = (date) => {
    const diff = Date.now() - new Date(date);
    const mins = Math.floor(diff / 60000);
    if (mins < 1)  return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24)  return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="notif-wrapper" ref={dropdownRef}>
      <button
        className="notif-bell"
        onClick={() => setOpen((o) => !o)}
        aria-label="Notifications"
      >
        <span className="bell-icon" aria-hidden="true">
          <Bell size={18} />
        </span>
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <span className="notif-title">Notifications</span>
            {unreadCount > 0 && (
              <button className="notif-mark-all" onClick={handleMarkAllRead}>
                <Check size={14} /> Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {loading ? (
              <div className="notif-empty">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="notif-empty">
                <span aria-hidden="true"><Bell size={18} /></span>
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => (
                <div
                  key={n.id}
                  className={`notif-item ${!n.isRead ? 'notif-unread' : ''}`}
                  onClick={() => handleClickNotification(n)}
                >
                  <span className="notif-icon" aria-hidden="true">
                    {(() => {
                      const Icon = TYPE_ICONS[n.type] || Bell;
                      return <Icon size={18} />;
                    })()}
                  </span>
                  <div className="notif-body">
                    <p className="notif-item-title">{n.title}</p>
                    {n.message && <p className="notif-item-msg">{n.message}</p>}
                    <span className="notif-time">{formatTime(n.createdAt)}</span>
                  </div>
                  {!n.isRead && <span className="notif-dot" />}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
