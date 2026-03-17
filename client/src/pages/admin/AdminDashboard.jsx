import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import { showToast } from '../../utils/toast';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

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
        showToast(`Complaint escalated: ${data.title}`, 'error');
      });
      return () => {
        socket.off('complaint:new');
        socket.off('complaint:escalated');
      };
    }
  }, []);

  const fetchStats = async () => {
    try {
      setError(null);
      const response = await complaintAPI.getStatistics();
      setStats(response.data);
    } catch (err) {
      console.error('Dashboard error:', err);
      setError('Failed to load dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSLAColor = (slaStatus) => {
    if (!slaStatus) return '#666666';
    switch (slaStatus.status) {
      case 'breached': return '#D32F2F';
      case 'critical': return '#F57C00';
      case 'warning': return '#FFA000';
      default: return '#388E3C';
    }
  };

  const formatSLATime = (slaStatus) => {
    if (!slaStatus) return 'N/A';
    if (slaStatus.status === 'breached') return `Overdue by ${slaStatus.hours}h`;
    return `${slaStatus.hours}h remaining`;
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  if (error) return (
    <div className="admin-dashboard-page">
      <h1>Dashboard Overview</h1>
      <div className="error-box">
        <p>{error}</p>
        <button onClick={fetchStats} className="btn btn-primary">Retry</button>
      </div>
    </div>
  );

  return (
    <div className="admin-dashboard-page">
      <h1>Dashboard Overview</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Complaints</h3>
          <p className="stat-number">{stats?.total || 0}</p>
        </div>
        <div className="stat-card">
          <h3>High Priority</h3>
          <p className="stat-number stat-high">{stats?.highPriority || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <p className="stat-number stat-warning">{stats?.pending || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Resolved</h3>
          <p className="stat-number stat-resolved">{stats?.resolved || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Escalated</h3>
          <p className="stat-number stat-escalated">{stats?.escalated || 0}</p>
        </div>
        <div className="stat-card">
          <h3>SLA Breached</h3>
          <p className="stat-number stat-high">{stats?.slaBreached || 0}</p>
        </div>
      </div>

      <div className="urgent-panel">
        <h2>Recent Urgent Complaints</h2>
        {stats?.recentUrgent && stats.recentUrgent.length > 0 ? (
          <div className="urgent-list">
            {stats.recentUrgent.map((complaint) => (
              <div
                key={complaint._id}
                className="urgent-item"
                onClick={() => navigate(`/admin/complaints/${complaint._id}`)}
              >
                <div className="urgent-header">
                  <h4>{complaint.title}</h4>
                  <span className={`badge priority-${complaint.priority?.toLowerCase()}`}>
                    {complaint.priority}
                  </span>
                </div>
                <div className="urgent-details">
                  <span className="urgent-dept">{complaint.department}</span>
                  <span className="urgent-status">{complaint.status}</span>
                  <span className="urgent-sla" style={{ color: getSLAColor(complaint.slaStatus) }}>
                    {formatSLATime(complaint.slaStatus)}
                  </span>
                </div>
                {complaint.slaBreached && (
                  <div className="breach-indicator">⚠️ SLA BREACHED</div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="no-data">No urgent complaints at the moment.</p>
        )}
      </div>

      <div className="quick-actions">
        <button onClick={() => navigate('/admin/complaints')} className="btn btn-primary">
          View All Complaints
        </button>
        <button onClick={() => navigate('/admin/statistics')} className="btn btn-secondary">
          View Analytics
        </button>
      </div>
    </div>
  );
};

export default AdminDashboard;
