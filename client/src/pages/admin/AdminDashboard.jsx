import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import { showToast } from '../../utils/toast';
import {
  LayoutDashboard,
  ShieldAlert,
  CircleDot,
  CheckCircle2,
  Siren,
  Clock3,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import './AdminDashboard.css';

const SLA_COLORS = {
  breached: '#dc2626',
  critical: '#dc2626',
  warning:  '#d97706',
  normal:   '#16a34a'
};

const PRIORITY_COLORS = {
  High:   { color: '#dc2626', bg: '#fef2f2' },
  Medium: { color: '#d97706', bg: '#fffbeb' },
  Low:    { color: '#16a34a', bg: '#f0fdf4' }
};

const STATUS_COLORS = {
  Pending:      { color: '#d97706', bg: '#fffbeb' },
  'In Progress':{ color: '#2563a8', bg: '#eff6ff' },
  Resolved:     { color: '#16a34a', bg: '#f0fdf4' },
  Rejected:     { color: '#dc2626', bg: '#fef2f2' },
  Escalated:    { color: '#7c3aed', bg: '#f5f3ff' }
};

const StatCard = ({ label, value, icon, color, onClick }) => {
  const Icon = icon;
  return (
    <div
      className={`dash-stat-card ${onClick ? 'dash-stat-clickable' : ''}`}
      onClick={onClick}
      style={{ '--accent': color }}
    >
      <div className="dash-stat-top">
        <span className="dash-stat-label">{label}</span>
        <span className="dash-stat-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
      </div>
      <p className="dash-stat-value" style={{ color }}>{value}</p>
      <div className="dash-stat-bar" style={{ background: color }} />
    </div>
  );
};

const AdminDashboard = () => {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const navigate = useNavigate();

  const fetchStats = useCallback(async () => {
    try {
      setError(null);
      const res = await complaintAPI.getStatistics();
      setStats(res.data.data || res.data);
    } catch {
      setError('Failed to load dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    const socket = getSocket();
    if (socket) {
      socket.on('complaint:new', () => {
        fetchStats();
        showToast('New complaint received', 'info');
      });
      socket.on('complaint:escalated', (data) => {
        fetchStats();
        showToast(`Escalated: ${data.title}`, 'error');
      });
      return () => {
        socket.off('complaint:new');
        socket.off('complaint:escalated');
      };
    }
  }, [fetchStats]);

  if (loading) return (
    <div className="dash-page">
      <h1 className="dash-title">Dashboard Overview</h1>
      <div className="dash-stat-grid">
        {Array(6).fill(0).map((_, i) => (
          <div key={i} className="dash-stat-card dash-skeleton">
            <div className="skel-line skel-sm" />
            <div className="skel-line skel-lg" />
          </div>
        ))}
      </div>
    </div>
  );

  if (error) return (
    <div className="dash-page">
      <h1 className="dash-title">Dashboard Overview</h1>
      <div className="dash-error">
        <p>{error}</p>
        <button onClick={fetchStats} className="dash-retry-btn">Retry</button>
      </div>
    </div>
  );

  return (
    <div className="dash-page">
      <h1 className="dash-title">Dashboard Overview</h1>

      {/* Stat cards */}
      <div className="dash-stat-grid">
        <StatCard label="Total Complaints" value={stats?.total || 0}       icon={LayoutDashboard} color="rgba(245,247,251,0.92)" />
        <StatCard label="High Priority"    value={stats?.highPriority || 0} icon={ShieldAlert} color="var(--danger)"
          onClick={() => navigate('/admin/complaints?priority=High')} />
        <StatCard label="Pending"          value={stats?.pending || 0}      icon={Clock3} color="var(--warning)"
          onClick={() => navigate('/admin/complaints?status=Pending')} />
        <StatCard label="Resolved"         value={stats?.resolved || 0}     icon={CheckCircle2} color="var(--success)"
          onClick={() => navigate('/admin/complaints?status=Resolved')} />
        <StatCard label="Escalated"        value={stats?.escalated || 0}    icon={Siren} color="rgba(245,247,251,0.75)"
          onClick={() => navigate('/admin/complaints?status=Escalated')} />
        <StatCard label="SLA Breached"     value={stats?.slaBreached || 0}  icon={CircleDot} color="var(--danger)"
          onClick={() => navigate('/admin/complaints?slaBreached=true')} />
      </div>

      {/* Recent urgent */}
      <div className="dash-panel">
        <div className="dash-panel-header">
          <h2 className="dash-panel-title">Recent Urgent Complaints</h2>
          <button className="dash-panel-link" onClick={() => navigate('/admin/complaints?priority=High')}>
            View all →
          </button>
        </div>

        {!stats?.recentUrgent?.length ? (
          <div className="dash-empty">
            <CheckCircle2 size={18} />
            <p>No urgent complaints at the moment</p>
          </div>
        ) : (
          <div className="dash-urgent-list">
            {stats.recentUrgent.map((c) => {
              const slaColor = SLA_COLORS[c.slaStatus?.status] || '#16a34a';
              const pCfg     = PRIORITY_COLORS[c.priority] || {};
              const sCfg     = STATUS_COLORS[c.status]     || {};
              return (
                <div
                  key={c.id}
                  className="dash-urgent-item"
                  onClick={() => navigate(`/admin/complaints/${c.id}`)}
                >
                  <div
                    className="dash-urgent-priority-bar"
                    style={{ background: pCfg.color || '#94a3b8' }}
                  />
                  <div className="dash-urgent-body">
                    <div className="dash-urgent-top">
                      <span className="dash-urgent-title">{c.title}</span>
                      <div className="dash-urgent-badges">
                        <span className="dash-badge" style={{ color: pCfg.color, background: pCfg.bg }}>
                          {c.priority}
                        </span>
                        <span className="dash-badge" style={{ color: sCfg.color, background: sCfg.bg }}>
                          {c.status}
                        </span>
                      </div>
                    </div>
                    <div className="dash-urgent-meta">
                      <span>{c.department}</span>
                      <span>·</span>
                      <span style={{ color: slaColor, fontWeight: 600 }}>
                        {c.slaStatus?.status === 'breached'
                          ? `Overdue ${c.slaStatus.hours}h`
                          : `${c.slaStatus?.hours || 0}h remaining`}
                      </span>
                      <span>·</span>
                      <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <span className="dash-urgent-arrow" aria-hidden="true">
                    <ChevronRight size={18} />
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="dash-actions">
        <button onClick={() => navigate('/admin/complaints')} className="dash-action-btn dash-action-primary">
          View All Complaints <ArrowRight size={16} />
        </button>
        <button onClick={() => navigate('/admin/statistics')} className="dash-action-btn dash-action-secondary">
          View Analytics <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
