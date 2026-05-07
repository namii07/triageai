import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { trackAPI } from '../../services/api';
import {
  Landmark,
  Search,
  Bell,
  Clock3,
  Loader2,
  Settings,
  CheckCircle2,
  XCircle,
  Siren,
  AlertTriangle,
  Copy,
  ArrowRight
} from 'lucide-react';
import './TrackComplaint.css';

// ── Status step config ────────────────────────────────────────────────────────
const STATUS_STEPS = ['Pending', 'In Progress', 'Resolved'];

const PRIORITY_CONFIG = {
  High:   { color: '#dc2626', bg: '#fef2f2', label: 'High Priority' },
  Medium: { color: '#d97706', bg: '#fffbeb', label: 'Medium Priority' },
  Low:    { color: '#16a34a', bg: '#f0fdf4', label: 'Low Priority' }
};

const STATUS_CONFIG = {
  Pending:      { color: 'var(--warning)', bg: 'rgba(245,158,11,0.10)', icon: Clock3 },
  'In Progress':{ color: 'rgba(245,247,251,0.85)', bg: 'rgba(255,255,255,0.03)', icon: Settings },
  Resolved:     { color: 'var(--success)', bg: 'rgba(34,197,94,0.10)', icon: CheckCircle2 },
  Rejected:     { color: 'var(--danger)', bg: 'rgba(239,68,68,0.10)', icon: XCircle },
  Escalated:    { color: 'rgba(245,247,251,0.85)', bg: 'rgba(255,255,255,0.03)', icon: Siren }
};

// ── SLA helpers ───────────────────────────────────────────────────────────────
const getSLAPercent = (createdAt, slaDeadline) => {
  const total   = new Date(slaDeadline) - new Date(createdAt);
  const elapsed = Date.now() - new Date(createdAt);
  return Math.min(Math.round((elapsed / total) * 100), 100);
};

const getSLABarColor = (slaStatus) => {
  if (!slaStatus) return '#16a34a';
  if (slaStatus.status === 'breached')  return '#dc2626';
  if (slaStatus.status === 'critical')  return '#dc2626';
  if (slaStatus.status === 'warning')   return '#d97706';
  return '#16a34a';
};

const formatSLALabel = (slaStatus) => {
  if (!slaStatus) return '';
  if (slaStatus.status === 'breached') return `Overdue by ${slaStatus.hours}h`;
  if (slaStatus.status === 'critical') return `Critical — ${slaStatus.hours}h left`;
  if (slaStatus.status === 'warning')  return `Warning — ${slaStatus.hours}h left`;
  return `${slaStatus.hours}h remaining`;
};

// ── Main component ────────────────────────────────────────────────────────────
const TrackComplaint = () => {
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [inputId,   setInputId]   = useState(id || '');
  const [complaint, setComplaint] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [searched,  setSearched]  = useState(false);

  // Auto-search if ID in URL
  useEffect(() => {
    if (id) handleSearch(null, id);
  }, [id]);

  const handleSearch = async (e, overrideId) => {
    e?.preventDefault();
    const searchId = (overrideId || inputId).trim();
    if (!searchId) { setError('Please enter a complaint ID'); return; }

    setLoading(true);
    setError('');
    setComplaint(null);
    setSearched(true);

    try {
      const res = await trackAPI.getComplaint(searchId);
      setComplaint((res.data.data || res.data).complaint);
      // Update URL without reload
      navigate(`/track/${searchId}`, { replace: true });
    } catch (err) {
      setError(
        err.response?.status === 404
          ? 'No complaint found with this ID. Please check and try again.'
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = complaint
    ? STATUS_STEPS.indexOf(complaint.status)
    : -1;

  const isTerminal = complaint &&
    (complaint.status === 'Rejected' || complaint.status === 'Escalated');

  return (
    <div className="track-page">
      {/* ── Header ── */}
      <header className="track-header">
        <div className="track-header-inner">
          <Link to="/" className="track-logo">
            <span className="track-logo-icon" aria-hidden="true"><Landmark size={18} /></span>
            <span>TriageAI</span>
          </Link>
          <div className="track-header-links">
            <Link to="/admin/login" className="track-link">Admin Login</Link>
            <Link to="/register" className="track-link track-link-primary">Submit Complaint</Link>
          </div>
        </div>
      </header>

      <main className="track-main">
        {/* ── Search box ── */}
        <section className="track-search-section">
          <div className="track-search-card">
            <div className="track-search-icon" aria-hidden="true"><Search size={18} /></div>
            <h1 className="track-search-title">Track Your Complaint</h1>
            <p className="track-search-subtitle">
              Enter your complaint ID to check the current status and progress
            </p>

            <form className="track-search-form" onSubmit={handleSearch}>
              <div className="track-input-row">
                <input
                  type="text"
                  className={`track-input ${error ? 'track-input-error' : ''}`}
                  placeholder="Enter Complaint ID (e.g. 3f2a1b4c-...)"
                  value={inputId}
                  onChange={(e) => { setInputId(e.target.value); setError(''); }}
                  disabled={loading}
                  autoFocus
                />
                <button
                  type="submit"
                  className="track-search-btn"
                  disabled={loading || !inputId.trim()}
                >
                  {loading ? <Loader2 size={16} className="track-spinner" /> : 'Track'}
                </button>
              </div>
              {error && <p className="track-error">{error}</p>}
            </form>
          </div>
        </section>

        {/* ── Result ── */}
        {complaint && (
          <section className="track-result">

            {/* Status banner */}
            <div
              className="track-status-banner"
              style={{
                background: STATUS_CONFIG[complaint.status]?.bg || '#f8fafc',
                borderColor: STATUS_CONFIG[complaint.status]?.color || '#e2e8f0'
              }}
            >
              <span className="track-status-icon">
                {(() => {
                  const Icon = STATUS_CONFIG[complaint.status]?.icon || Bell;
                  return <Icon size={18} />;
                })()}
              </span>
              <div>
                <p className="track-status-label">Current Status</p>
                <p
                  className="track-status-value"
                  style={{ color: STATUS_CONFIG[complaint.status]?.color }}
                >
                  {complaint.status}
                </p>
              </div>
            </div>

            {/* Main grid */}
            <div className="track-grid">

              {/* Left column */}
              <div className="track-col-left">

                {/* Complaint info card */}
                <div className="track-card">
                  <h2 className="track-card-title">Complaint Details</h2>
                  <h3 className="track-complaint-title">{complaint.title}</h3>

                  <div className="track-meta-row">
                    <span className="track-meta-item">
                      <span className="track-meta-label">Department</span>
                      <span className="track-meta-value">{complaint.department}</span>
                    </span>
                    <span className="track-meta-item">
                      <span className="track-meta-label">Category</span>
                      <span className="track-meta-value">{complaint.category}</span>
                    </span>
                    <span className="track-meta-item">
                      <span className="track-meta-label">Submitted</span>
                      <span className="track-meta-value">
                        {new Date(complaint.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                    </span>
                  </div>

                  <div className="track-badges">
                    <span
                      className="track-badge"
                      style={{
                        color:      PRIORITY_CONFIG[complaint.priority]?.color,
                        background: PRIORITY_CONFIG[complaint.priority]?.bg
                      }}
                    >
                      {PRIORITY_CONFIG[complaint.priority]?.label || complaint.priority}
                    </span>
                    {complaint.slaBreached && (
                      <span className="track-badge track-badge-breach">
                        <AlertTriangle size={14} /> SLA Breached
                      </span>
                    )}
                    {complaint.escalationLevel > 0 && (
                      <span className="track-badge track-badge-escalated">
                        Escalated — Level {complaint.escalationLevel}
                      </span>
                    )}
                  </div>
                </div>

                {/* SLA card */}
                <div className="track-card">
                  <h2 className="track-card-title">Resolution Timeline</h2>
                  <div className="track-sla-dates">
                    <div className="track-sla-date">
                      <span className="track-sla-date-label">Submitted</span>
                      <span className="track-sla-date-value">
                        {new Date(complaint.createdAt).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <div className="track-sla-arrow">→</div>
                    <div className="track-sla-date">
                      <span className="track-sla-date-label">Deadline</span>
                      <span
                        className="track-sla-date-value"
                        style={{ color: getSLABarColor(complaint.slaStatus) }}
                      >
                        {new Date(complaint.slaDeadline).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="track-sla-bar-wrap">
                    <div className="track-sla-bar-track">
                      <div
                        className="track-sla-bar-fill"
                        style={{
                          width:      `${getSLAPercent(complaint.createdAt, complaint.slaDeadline)}%`,
                          background: getSLABarColor(complaint.slaStatus)
                        }}
                      />
                    </div>
                    <span
                      className="track-sla-label"
                      style={{ color: getSLABarColor(complaint.slaStatus) }}
                    >
                      {formatSLALabel(complaint.slaStatus)}
                    </span>
                  </div>
                </div>

                {/* Complaint ID card */}
                <div className="track-card track-id-card">
                  <span className="track-id-label">Complaint Reference ID</span>
                  <span className="track-id-value">{complaint.id}</span>
                  <button
                    className="track-copy-btn"
                    onClick={() => {
                      navigator.clipboard.writeText(complaint.id);
                    }}
                  >
                    <Copy size={14} /> Copy ID
                  </button>
                </div>
              </div>

              {/* Right column */}
              <div className="track-col-right">

                {/* Progress stepper */}
                {!isTerminal && (
                  <div className="track-card">
                    <h2 className="track-card-title">Progress</h2>
                    <div className="track-stepper">
                      {STATUS_STEPS.map((step, i) => {
                        const done    = i < currentStepIndex || complaint.status === 'Resolved';
                        const current = i === currentStepIndex && complaint.status !== 'Resolved';
                        return (
                          <div key={step} className="track-step">
                            <div className="track-step-left">
                              <div className={`track-step-dot ${done ? 'done' : current ? 'current' : ''}`}>
                                {done ? '✓' : i + 1}
                              </div>
                              {i < STATUS_STEPS.length - 1 && (
                                <div className={`track-step-line ${done ? 'done' : ''}`} />
                              )}
                            </div>
                            <div className="track-step-content">
                              <p className={`track-step-label ${current ? 'current' : done ? 'done' : ''}`}>
                                {step}
                              </p>
                              <p className="track-step-desc">
                                {step === 'Pending'     && 'Complaint received and queued for review'}
                                {step === 'In Progress' && 'Being actively reviewed by the department'}
                                {step === 'Resolved'    && 'Issue has been addressed and closed'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Terminal state card */}
                {isTerminal && (
                  <div
                    className="track-card track-terminal-card"
                    style={{ borderColor: STATUS_CONFIG[complaint.status]?.color }}
                  >
                    <span className="track-terminal-icon">
                      {STATUS_CONFIG[complaint.status]?.icon}
                    </span>
                    <h3 style={{ color: STATUS_CONFIG[complaint.status]?.color }}>
                      Complaint {complaint.status}
                    </h3>
                    <p>
                      {complaint.status === 'Rejected'
                        ? 'This complaint has been reviewed and rejected. Please contact the department for more information.'
                        : 'This complaint has been escalated to a higher authority for urgent attention.'}
                    </p>
                  </div>
                )}

                {/* Timeline card */}
                {complaint.timeline?.length > 0 && (
                  <div className="track-card">
                    <h2 className="track-card-title">Activity Timeline</h2>
                    <div className="track-timeline">
                      {[...complaint.timeline].reverse().map((event, i) => (
                        <div key={i} className="track-timeline-item">
                          <div className="track-timeline-dot" />
                          <div className="track-timeline-body">
                            <p className="track-timeline-action">{event.action}</p>
                            <p className="track-timeline-meta">
                              {event.by} &bull;{' '}
                              {new Date(event.timestamp).toLocaleString('en-IN', {
                                day: 'numeric', month: 'short',
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Search again */}
            <div className="track-search-again">
              <button
                className="track-search-again-btn"
                onClick={() => {
                  setComplaint(null);
                  setInputId('');
                  setSearched(false);
                  navigate('/track', { replace: true });
                }}
              >
                Track Another Complaint <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}

        {/* No result state */}
        {searched && !complaint && !loading && !error && (
          <div className="track-empty">
            <Bell size={18} />
            <p>No complaint found</p>
          </div>
        )}
      </main>

      <footer className="track-footer">
        <p>Government Grievance Management System &bull; TriageAI &copy; {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
};

export default TrackComplaint;
