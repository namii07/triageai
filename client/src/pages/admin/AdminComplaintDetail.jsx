import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import { showToast } from '../../utils/toast';
import { Paperclip } from 'lucide-react';
import './AdminComplaintDetail.css';

const AdminComplaintDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [status, setStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await complaintAPI.getComplaintById(id);
      const c = (response.data.data || response.data).complaint;
      setComplaint(c);
      setStatus(c.status);
      setAdminNotes(c.adminNotes || '');
    } catch (error) {
      console.error('Fetch complaint error:', error);
      setError(error.response?.data?.message || 'Failed to fetch complaint');
      showToast(error.response?.data?.message || 'Failed to fetch complaint', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      setUpdating(true);
      await complaintAPI.updateStatus(id, status, adminNotes);
      showToast('Complaint updated successfully', 'success');
      fetchComplaint();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to update complaint', 'error');
    } finally {
      setUpdating(false);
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
    if (slaStatus.status === 'breached') {
      return `Overdue by ${slaStatus.hours} hours`;
    }
    return `${slaStatus.hours} hours remaining`;
  };

  if (loading) {
    return <div className="loading">Loading complaint details...</div>;
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/admin/complaints')} className="btn btn-secondary">
          Back to Complaints
        </button>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="error-container">
        <h2>Complaint Not Found</h2>
        <button onClick={() => navigate('/admin/complaints')} className="btn btn-secondary">
          Back to Complaints
        </button>
      </div>
    );
  }

  return (
    <div className="complaint-detail-page">
      <div className="detail-header">
        <h1>Complaint Details</h1>
        <button onClick={() => navigate('/admin/complaints')} className="btn btn-secondary">
          Back to List
        </button>
      </div>

      <div className="detail-grid">
        <div className="detail-section">
          <h2>Complaint Information</h2>
          <div className="detail-field">
            <label>ID:</label>
            <span>{complaint.id}</span>
          </div>
          <div className="detail-field">
            <label>Title:</label>
            <span>{complaint.title}</span>
          </div>
          <div className="detail-field">
            <label>Description:</label>
            <p>{complaint.description}</p>
          </div>
          <div className="detail-field">
            <label>Location:</label>
            <span>{complaint.location}</span>
          </div>
          <div className="detail-field">
            <label>Department:</label>
            <span>{complaint.department}</span>
          </div>
          <div className="detail-field">
            <label>Created:</label>
            <span>{new Date(complaint.createdAt).toLocaleString()}</span>
          </div>
        </div>

        <div className="detail-section">
          <h2>Citizen Information</h2>
          <div className="detail-field">
            <label>Name:</label>
            <span>{complaint.name}</span>
          </div>
          <div className="detail-field">
            <label>Email:</label>
            <span>{complaint.email}</span>
          </div>
        </div>

        <div className="detail-section">
          <h2>AI Classification</h2>
          <div className="detail-field">
            <label>Category:</label>
            <span>{complaint.category}</span>
          </div>
          <div className="detail-field">
            <label>Sentiment:</label>
            <span className={`sentiment-${complaint.sentiment}`}>{complaint.sentiment}</span>
          </div>
          <div className="detail-field">
            <label>Priority:</label>
            <span className={`badge priority-${complaint.priority.toLowerCase()}`}>
              {complaint.priority}
            </span>
          </div>
        </div>

        <div className="detail-section">
          <h2>SLA Status</h2>
          <div className="detail-field">
            <label>Deadline:</label>
            <span>{new Date(complaint.slaDeadline).toLocaleString()}</span>
          </div>
          <div className="detail-field">
            <label>Status:</label>
            <span style={{ color: getSLAColor(complaint.slaStatus), fontWeight: 600 }}>
              {formatSLATime(complaint.slaStatus)}
            </span>
          </div>
          <div className="detail-field">
            <label>Breached:</label>
            <span className={complaint.slaBreached ? 'text-danger' : 'text-success'}>
              {complaint.slaBreached ? 'Yes' : 'No'}
            </span>
          </div>
          <div className="detail-field">
            <label>Escalation Level:</label>
            <span>{complaint.escalationLevel}</span>
          </div>
        </div>

        {complaint.attachments && complaint.attachments.length > 0 && (
          <div className="detail-section detail-full">
            <h2>Attachments</h2>
            <div className="attachments-list">
              {complaint.attachments.map((file, index) => (
                <a key={index} href={file.url} target="_blank" rel="noopener noreferrer" className="attachment-link">
                  <Paperclip size={14} /> {file.filename}
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.timeline && complaint.timeline.length > 0 && (
          <div className="detail-section detail-full">
            <h2>Timeline</h2>
            <div className="timeline">
              {complaint.timeline.map((event, index) => (
                <div key={index} className="timeline-item">
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <p className="timeline-action">{event.action}</p>
                    <p className="timeline-meta">
                      By {event.by} • {new Date(event.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="detail-section detail-full">
          <h2>Admin Actions</h2>
          <div className="form-group">
            <label>Status:</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="form-select">
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
              <option value="Escalated">Escalated</option>
            </select>
          </div>
          <div className="form-group">
            <label>Admin Notes:</label>
            <textarea
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows="4"
              className="form-textarea"
              placeholder="Add internal notes..."
            />
          </div>
          <button onClick={handleUpdate} disabled={updating} className="btn btn-primary">
            {updating ? 'Updating...' : 'Update Complaint'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminComplaintDetail;
