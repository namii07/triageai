import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import {
  ClipboardList,
  ShieldAlert,
  Clock3,
  CheckCircle2,
  Siren,
  Timer,
  RefreshCw
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import './AdminStats.css';

ChartJS.register(
  ArcElement, CategoryScale, LinearScale, BarElement,
  PointElement, LineElement, Title, Tooltip, Legend, Filler
);

// ── Constants ─────────────────────────────────────────────────────────────────
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const DEPT_COLORS = [
  '#1a3c6e','#2563a8','#0d9488','#7c3aed','#d97706','#dc2626'
];

const STATUS_COLORS = {
  Pending:      '#d97706',
  'In Progress':'#2563a8',
  Resolved:     '#16a34a',
  Rejected:     '#dc2626',
  Escalated:    '#7c3aed'
};

const PRIORITY_COLORS = {
  High:   '#dc2626',
  Medium: '#d97706',
  Low:    '#16a34a'
};

// ── Skeleton card ─────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div className="stat-card skeleton-card">
    <div className="skeleton-line skeleton-short" />
    <div className="skeleton-line skeleton-number" />
    <div className="skeleton-line skeleton-tiny" />
  </div>
);

const SkeletonChart = () => (
  <div className="chart-card">
    <div className="skeleton-line skeleton-title" />
    <div className="skeleton-chart-body" />
  </div>
);

// ── Stat card ─────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color, icon, onClick }) => (
  <div
    className={`stat-card ${onClick ? 'stat-card-clickable' : ''}`}
    onClick={onClick}
    style={{ '--accent': color }}
  >
    <div className="stat-card-top">
      <span className="stat-card-label">{label}</span>
      <span className="stat-card-icon" aria-hidden="true">{icon}</span>
    </div>
    <p className="stat-card-value" style={{ color }}>{value}</p>
    {sub && <p className="stat-card-sub">{sub}</p>}
    <div className="stat-card-bar" style={{ background: color }} />
  </div>
);

// ── Main component ────────────────────────────────────────────────────────────
const AdminStats = () => {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const navigate = useNavigate();

  const fetchStats = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await complaintAPI.getStatistics();
      const d   = res.data.data || res.data;
      setStats(d);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    // Auto-refresh on new complaints / updates
    const socket = getSocket();
    if (socket) {
      const refresh = () => fetchStats(true);
      socket.on('complaint:new',       refresh);
      socket.on('complaint:updated',   refresh);
      socket.on('complaint:escalated', refresh);
      return () => {
        socket.off('complaint:new',       refresh);
        socket.off('complaint:updated',   refresh);
        socket.off('complaint:escalated', refresh);
      };
    }
  }, [fetchStats]);

  // ── Loading skeleton ────────────────────────────────────────────────────────
  if (loading) return (
    <div className="analytics-page">
      <div className="analytics-header">
        <div>
          <h1 className="analytics-title">Analytics Dashboard</h1>
          <p className="analytics-subtitle">Loading data...</p>
        </div>
      </div>
      <div className="stat-cards-grid">
        {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
      </div>
      <div className="charts-grid">
        {Array(4).fill(0).map((_, i) => <SkeletonChart key={i} />)}
      </div>
    </div>
  );

  // ── Error state ─────────────────────────────────────────────────────────────
  if (error) return (
    <div className="analytics-page">
      <h1 className="analytics-title">Analytics Dashboard</h1>
      <div className="analytics-error">
        <ShieldAlert size={18} />
        <p>{error}</p>
        <button className="btn-retry" onClick={() => fetchStats()}>Retry</button>
      </div>
    </div>
  );

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (!stats || stats.total === 0) return (
    <div className="analytics-page">
      <h1 className="analytics-title">Analytics Dashboard</h1>
      <div className="analytics-empty">
        <ClipboardList size={18} />
        <h3>No data yet</h3>
        <p>Analytics will appear once complaints are submitted.</p>
        <button className="btn-primary" onClick={() => navigate('/admin/complaints')}>
          View Complaints
        </button>
      </div>
    </div>
  );

  // ── Derived values ──────────────────────────────────────────────────────────
  const resolutionRate = stats.total > 0
    ? Math.round((stats.resolved / stats.total) * 100)
    : 0;

  const slaBreachRate = stats.total > 0
    ? Math.round((stats.slaBreached / stats.total) * 100)
    : 0;

  // ── Chart data ──────────────────────────────────────────────────────────────
  const deptLabels  = stats.byDepartment?.map(d => d._id) || [];
  const deptCounts  = stats.byDepartment?.map(d => d.count) || [];

  const barData = {
    labels: deptLabels,
    datasets: [{
      label:           'Complaints',
      data:            deptCounts,
      backgroundColor: DEPT_COLORS.slice(0, deptLabels.length),
      borderRadius:    6,
      borderSkipped:   false
    }]
  };

  const statusLabels = stats.byStatus?.map(s => s._id) || [];
  const statusCounts = stats.byStatus?.map(s => s.count) || [];

  const doughnutData = {
    labels: statusLabels,
    datasets: [{
      data:            statusCounts,
      backgroundColor: statusLabels.map(s => STATUS_COLORS[s] || '#94a3b8'),
      borderWidth:     3,
      borderColor:     '#fff',
      hoverOffset:     6
    }]
  };

  const priorityLabels = stats.byPriority?.map(p => p._id) || [];
  const priorityCounts = stats.byPriority?.map(p => p.count) || [];

  const priorityBarData = {
    labels: priorityLabels,
    datasets: [{
      label:           'Complaints',
      data:            priorityCounts,
      backgroundColor: priorityLabels.map(p => PRIORITY_COLORS[p] || '#94a3b8'),
      borderRadius:    6,
      borderSkipped:   false
    }]
  };

  const monthlyLabels = stats.monthlyTrend?.map(
    m => `${MONTH_NAMES[(m._id.month || 1) - 1]} ${m._id.year}`
  ) || [];
  const monthlyCounts = stats.monthlyTrend?.map(m => m.count) || [];

  const lineData = {
    labels: monthlyLabels,
    datasets: [{
      label:           'Complaints',
      data:            monthlyCounts,
      borderColor:     '#1a3c6e',
      backgroundColor: 'rgba(26,60,110,0.08)',
      borderWidth:     2.5,
      pointBackgroundColor: '#1a3c6e',
      pointRadius:     5,
      pointHoverRadius:7,
      tension:         0.4,
      fill:            true
    }]
  };

  // ── Chart options ───────────────────────────────────────────────────────────
  const baseOptions = {
    responsive:          true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color:    '#475569',
          font:     { size: 12, family: "'Segoe UI', sans-serif" },
          padding:  16,
          usePointStyle: true,
          pointStyleWidth: 10
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        titleColor:      '#f1f5f9',
        bodyColor:       '#cbd5e1',
        padding:         12,
        cornerRadius:    8,
        displayColors:   true
      }
    }
  };

  const barOptions = {
    ...baseOptions,
    plugins: {
      ...baseOptions.plugins,
      legend: { display: false }
    },
    scales: {
      x: {
        grid:  { display: false },
        ticks: { color: '#64748b', font: { size: 12 } }
      },
      y: {
        grid:  { color: '#f1f5f9', drawBorder: false },
        ticks: { color: '#64748b', font: { size: 12 }, stepSize: 1 },
        beginAtZero: true
      }
    }
  };

  const lineOptions = {
    ...baseOptions,
    plugins: {
      ...baseOptions.plugins,
      legend: { display: false }
    },
    scales: {
      x: {
        grid:  { display: false },
        ticks: { color: '#64748b', font: { size: 11 } }
      },
      y: {
        grid:  { color: '#f1f5f9', drawBorder: false },
        ticks: { color: '#64748b', font: { size: 12 }, stepSize: 1 },
        beginAtZero: true
      }
    }
  };

  const doughnutOptions = {
    ...baseOptions,
    cutout: '65%',
    plugins: {
      ...baseOptions.plugins,
      legend: {
        ...baseOptions.plugins.legend,
        position: 'right'
      }
    }
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="analytics-page">

      {/* Header */}
      <div className="analytics-header">
        <div>
          <h1 className="analytics-title">Analytics Dashboard</h1>
          <p className="analytics-subtitle">
            {lastUpdated && `Last updated: ${lastUpdated.toLocaleTimeString()}`}
          </p>
        </div>
        <button className="btn-refresh" onClick={() => fetchStats()}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Stat cards */}
      <div className="stat-cards-grid">
        <StatCard
          label="Total Complaints"
          value={stats.total}
          sub="All time"
          color="rgba(245,247,251,0.92)"
          icon={<ClipboardList size={18} />}
        />
        <StatCard
          label="High Priority"
          value={stats.highPriority}
          sub={`${stats.total > 0 ? Math.round((stats.highPriority/stats.total)*100) : 0}% of total`}
          color="var(--danger)"
          icon={<ShieldAlert size={18} />}
          onClick={() => navigate('/admin/complaints?priority=High')}
        />
        <StatCard
          label="Pending"
          value={stats.pending}
          sub="Awaiting action"
          color="var(--warning)"
          icon={<Clock3 size={18} />}
          onClick={() => navigate('/admin/complaints?status=Pending')}
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          sub={`${resolutionRate}% resolution rate`}
          color="var(--success)"
          icon={<CheckCircle2 size={18} />}
          onClick={() => navigate('/admin/complaints?status=Resolved')}
        />
        <StatCard
          label="Escalated"
          value={stats.escalated}
          sub="Needs attention"
          color="rgba(245,247,251,0.75)"
          icon={<Siren size={18} />}
          onClick={() => navigate('/admin/complaints?status=Escalated')}
        />
        <StatCard
          label="SLA Breached"
          value={stats.slaBreached}
          sub={`${slaBreachRate}% breach rate`}
          color="var(--danger)"
          icon={<Timer size={18} />}
          onClick={() => navigate('/admin/complaints?slaBreached=true')}
        />
      </div>

      {/* Resolution rate bar */}
      <div className="resolution-bar-card">
        <div className="resolution-bar-header">
          <span className="resolution-bar-label">Overall Resolution Rate</span>
          <span className="resolution-bar-pct" style={{ color: resolutionRate >= 70 ? '#16a34a' : resolutionRate >= 40 ? '#d97706' : '#dc2626' }}>
            {resolutionRate}%
          </span>
        </div>
        <div className="resolution-bar-track">
          <div
            className="resolution-bar-fill"
            style={{
              width:      `${resolutionRate}%`,
              background: resolutionRate >= 70 ? '#16a34a' : resolutionRate >= 40 ? '#d97706' : '#dc2626'
            }}
          />
        </div>
        <div className="resolution-bar-legend">
          <span>{stats.resolved} resolved</span>
          <span>{stats.pending} pending</span>
          <span>{stats.escalated} escalated</span>
        </div>
      </div>

      {/* Charts grid */}
      <div className="charts-grid">

        {/* Bar — by department */}
        {deptLabels.length > 0 && (
          <div className="chart-card">
            <div className="chart-card-header">
              <h2 className="chart-card-title">Complaints by Department</h2>
              <span className="chart-card-total">{stats.total} total</span>
            </div>
            <div className="chart-body">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        )}

        {/* Doughnut — by status */}
        {statusLabels.length > 0 && (
          <div className="chart-card">
            <div className="chart-card-header">
              <h2 className="chart-card-title">Complaints by Status</h2>
            </div>
            <div className="chart-body chart-body-doughnut">
              <Doughnut data={doughnutData} options={doughnutOptions} />
            </div>
          </div>
        )}

        {/* Bar — by priority */}
        {priorityLabels.length > 0 && (
          <div className="chart-card">
            <div className="chart-card-header">
              <h2 className="chart-card-title">Complaints by Priority</h2>
            </div>
            <div className="chart-body">
              <Bar data={priorityBarData} options={barOptions} />
            </div>
          </div>
        )}

        {/* Line — monthly trend */}
        {monthlyLabels.length > 0 && (
          <div className="chart-card chart-card-full">
            <div className="chart-card-header">
              <h2 className="chart-card-title">Monthly Complaint Trend</h2>
              <span className="chart-card-total">Last {monthlyLabels.length} months</span>
            </div>
            <div className="chart-body chart-body-line">
              <Line data={lineData} options={lineOptions} />
            </div>
          </div>
        )}
      </div>

      {/* Department breakdown table */}
      {deptLabels.length > 0 && (
        <div className="dept-table-card">
          <h2 className="chart-card-title">Department Breakdown</h2>
          <table className="dept-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Complaints</th>
                <th>Share</th>
                <th>Distribution</th>
              </tr>
            </thead>
            <tbody>
              {stats.byDepartment
                .sort((a, b) => b.count - a.count)
                .map((d, i) => {
                  const pct = Math.round((d.count / stats.total) * 100);
                  return (
                    <tr
                      key={d._id}
                      className="dept-table-row"
                      onClick={() => navigate(`/admin/complaints?department=${d._id}`)}
                    >
                      <td>
                        <span className="dept-dot" style={{ background: DEPT_COLORS[i % DEPT_COLORS.length] }} />
                        {d._id}
                      </td>
                      <td className="dept-count">{d.count}</td>
                      <td className="dept-pct">{pct}%</td>
                      <td className="dept-bar-cell">
                        <div className="dept-bar-track">
                          <div
                            className="dept-bar-fill"
                            style={{
                              width:      `${pct}%`,
                              background: DEPT_COLORS[i % DEPT_COLORS.length]
                            }}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStats;
