import { useState, useEffect, useCallback } from 'react';
import { auditAPI } from '../../services/api';
import {
  LogIn,
  UserPlus,
  LogOut,
  ClipboardList,
  Eye,
  RefreshCw,
  Siren,
  Zap,
  TriangleAlert,
  Globe,
  FileSearch,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import './AuditLogs.css';

const ACTION_CONFIG = {
  LOGIN:            { label: 'Login',             color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: LogIn },
  REGISTER:         { label: 'Register',          color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: UserPlus },
  LOGOUT:           { label: 'Logout',            color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: LogOut },
  COMPLAINT_CREATE: { label: 'Complaint Created', color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: ClipboardList },
  COMPLAINT_VIEW:   { label: 'Complaint Viewed',  color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: Eye },
  STATUS_UPDATE:    { label: 'Status Updated',    color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: RefreshCw },
  ESCALATION:       { label: 'Escalation',        color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: Siren },
  BULK_ACTION:      { label: 'Bulk Action',       color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: Zap }
};

const ACTIONS = Object.keys(ACTION_CONFIG);

const ActionBadge = ({ action }) => {
  const cfg = ACTION_CONFIG[action] || { label: action, color: 'rgba(245,247,251,0.9)', bg: 'rgba(255,255,255,0.03)', icon: FileSearch };
  const Icon = cfg.icon;
  return (
    <span className="audit-badge" style={{ color: cfg.color, background: cfg.bg }}>
      <Icon size={14} /> {cfg.label}
    </span>
  );
};

const SkeletonRow = () => (
  <tr className="audit-skeleton-row">
    {Array(6).fill(0).map((_, i) => (
      <td key={i}><div className="audit-skel" /></td>
    ))}
  </tr>
);

const AuditLogs = () => {
  const [logs,       setLogs]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [expanded,   setExpanded]   = useState(null);

  const [filters, setFilters] = useState({
    action: '', entity: '', search: '', from: '', to: ''
  });
  const [applied, setApplied] = useState({ ...filters, page: 1 });

  const fetchLogs = useCallback(async (params) => {
    setLoading(true);
    setError(null);
    try {
      const res = await auditAPI.getLogs({ ...params, limit: 20 });
      const d   = res.data.data || res.data;
      setLogs(d.logs || []);
      setPagination(d.pagination || { page: 1, pages: 1, total: 0 });
    } catch {
      setError('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLogs(applied); }, [applied, fetchLogs]);

  const handleApply = () => setApplied({ ...filters, page: 1 });
  const handleReset = () => {
    const empty = { action: '', entity: '', search: '', from: '', to: '', page: 1 };
    setFilters({ action: '', entity: '', search: '', from: '', to: '' });
    setApplied(empty);
  };
  const setPage = (p) => setApplied((prev) => ({ ...prev, page: p }));

  const formatDate = (d) => new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });

  const formatUA = (ua) => {
    if (!ua) return '—';
    if (ua.includes('Chrome'))  return 'Chrome';
    if (ua.includes('Firefox')) return 'Firefox';
    if (ua.includes('Safari'))  return 'Safari';
    if (ua.includes('curl'))    return 'curl';
    return ua.slice(0, 30) + '…';
  };

  const uaIcon = (ua) => {
    if (!ua) return null;
    if (ua.includes('Chrome')) return Globe;
    if (ua.includes('Firefox')) return Globe;
    if (ua.includes('Safari')) return Globe;
    if (ua.includes('curl')) return Globe;
    return null;
  };

  return (
    <div className="audit-page">

      {/* Header */}
      <div className="audit-header">
        <div>
          <h1 className="audit-title">Audit Logs</h1>
          <p className="audit-subtitle">
            Complete record of all system actions &bull; {pagination.total} total entries
          </p>
        </div>
        <button className="audit-refresh-btn" onClick={() => fetchLogs(applied)}>
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="audit-filters">
        <input
          className="audit-input"
          placeholder="Search action, entity, IP..."
          value={filters.search}
          onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
        />
        <select
          className="audit-select"
          value={filters.action}
          onChange={(e) => setFilters((p) => ({ ...p, action: e.target.value }))}
        >
          <option value="">All Actions</option>
          {ACTIONS.map((a) => (
            <option key={a} value={a}>{ACTION_CONFIG[a].label}</option>
          ))}
        </select>
        <select
          className="audit-select"
          value={filters.entity}
          onChange={(e) => setFilters((p) => ({ ...p, entity: e.target.value }))}
        >
          <option value="">All Entities</option>
          <option value="complaint">Complaint</option>
          <option value="user">User</option>
        </select>
        <input
          type="date"
          className="audit-input audit-date"
          value={filters.from}
          onChange={(e) => setFilters((p) => ({ ...p, from: e.target.value }))}
          title="From date"
        />
        <input
          type="date"
          className="audit-input audit-date"
          value={filters.to}
          onChange={(e) => setFilters((p) => ({ ...p, to: e.target.value }))}
          title="To date"
        />
        <button className="audit-apply-btn" onClick={handleApply}>Apply</button>
        <button className="audit-reset-btn"  onClick={handleReset}>Reset</button>
      </div>

      {/* Error */}
      {error && (
        <div className="audit-error">
          <TriangleAlert size={16} /> {error}
          <button onClick={() => fetchLogs(applied)}>Retry</button>
        </div>
      )}

      {/* Table */}
      <div className="audit-table-wrap">
        <table className="audit-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>User</th>
              <th>Entity</th>
              <th>IP Address</th>
              <th>Browser</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(8).fill(0).map((_, i) => <SkeletonRow key={i} />)
              : logs.length === 0
              ? (
                <tr>
                  <td colSpan={7} className="audit-empty-cell">
                    <div className="audit-empty">
                      <ClipboardList size={18} />
                      <p>No audit logs found</p>
                    </div>
                  </td>
                </tr>
              )
              : logs.map((log) => (
                <>
                  <tr
                    key={log.id}
                    className={`audit-row ${expanded === log.id ? 'audit-row-expanded' : ''}`}
                    onClick={() => setExpanded(expanded === log.id ? null : log.id)}
                  >
                    <td className="audit-td-time">{formatDate(log.createdAt)}</td>
                    <td><ActionBadge action={log.action} /></td>
                    <td className="audit-td-user">
                      {log.user ? (
                        <div>
                          <p className="audit-user-name">{log.user.name}</p>
                          <p className="audit-user-email">{log.user.email}</p>
                        </div>
                      ) : (
                        <span className="audit-system">System</span>
                      )}
                    </td>
                    <td>
                      {log.entity ? (
                        <span className="audit-entity">
                          {log.entity}
                          {log.entityId && (
                            <span className="audit-entity-id">
                              #{log.entityId.slice(-6)}
                            </span>
                          )}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="audit-td-ip">{log.ipAddress || '—'}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                        {(() => {
                          const Icon = uaIcon(log.userAgent);
                          return Icon ? <Icon size={14} /> : null;
                        })()}
                        {formatUA(log.userAgent)}
                      </span>
                    </td>
                    <td>
                      <button className="audit-expand-btn">
                        {expanded === log.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </td>
                  </tr>

                  {/* Expanded detail row */}
                  {expanded === log.id && (
                    <tr key={`${log.id}-detail`} className="audit-detail-row">
                      <td colSpan={7}>
                        <div className="audit-detail">
                          {log.newValue && (
                            <div className="audit-detail-block">
                              <p className="audit-detail-label">New Value</p>
                              <pre className="audit-detail-json">
                                {JSON.stringify(log.newValue, null, 2)}
                              </pre>
                            </div>
                          )}
                          {log.oldValue && (
                            <div className="audit-detail-block">
                              <p className="audit-detail-label">Old Value</p>
                              <pre className="audit-detail-json">
                                {JSON.stringify(log.oldValue, null, 2)}
                              </pre>
                            </div>
                          )}
                          {log.meta && Object.keys(log.meta).length > 0 && (
                            <div className="audit-detail-block">
                              <p className="audit-detail-label">Meta</p>
                              <pre className="audit-detail-json">
                                {JSON.stringify(log.meta, null, 2)}
                              </pre>
                            </div>
                          )}
                          <div className="audit-detail-block">
                            <p className="audit-detail-label">Full ID</p>
                            <code className="audit-detail-id">{log.id}</code>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))
            }
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="audit-pagination">
          <button
            className="audit-page-btn"
            disabled={pagination.page === 1}
            onClick={() => setPage(pagination.page - 1)}
          >
            ← Previous
          </button>
          <div className="audit-page-numbers">
            {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  className={`audit-page-num ${pagination.page === p ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              );
            })}
            {pagination.pages > 7 && <span className="audit-page-ellipsis">…</span>}
          </div>
          <button
            className="audit-page-btn"
            disabled={pagination.page === pagination.pages}
            onClick={() => setPage(pagination.page + 1)}
          >
            Next →
          </button>
          <span className="audit-page-info">
            {pagination.total} entries
          </span>
        </div>
      )}
    </div>
  );
};

export default AuditLogs;
