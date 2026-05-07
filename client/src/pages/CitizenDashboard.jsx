import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintAPI } from '../services/api';
import { showToast } from '../utils/toast';

const CitizenDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    title: '',
    description: '',
    location: ''
  });

  const navigate = useNavigate();

  const departments = [
    'Infrastructure',
    'Healthcare',
    'Education',
    'Transport',
    'Utilities',
    'General'
  ];

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const response = await complaintAPI.getUserComplaints();
      setComplaints((response.data.data || response.data).complaints);
    } catch {
      showToast('Failed to fetch complaints', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await complaintAPI.create(formData);
      const created = (res.data.data || res.data).complaint;
      setSubmittedId(created?.id || null);
      showToast('Complaint submitted successfully', 'success');
      setShowForm(false);
      setFormData({
        name: '',
        email: '',
        department: '',
        title: '',
        description: '',
        location: ''
      });
      fetchComplaints();
    } catch (error) {
      showToast(error.response?.data?.message || 'Failed to submit complaint', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Resolved': return 'status-resolved';
      case 'In Progress': return 'status-progress';
      case 'Rejected': return 'status-rejected';
      default: return 'status-pending';
    }
  };

  return (
    <div className="dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Citizen Dashboard</h1>
          <button onClick={() => setShowForm(!showForm)} className="btn btn-primary">
            {showForm ? 'View Complaints' : 'Submit New Complaint'}
          </button>
        </div>

        {showForm ? (
          <div className="complaint-form-container">
            <h2>Submit Complaint</h2>
            <form onSubmit={handleSubmit} className="complaint-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="Enter your email"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Department *</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    required
                  >
                    <option value="">Select Department</option>
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Location *</label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                    placeholder="Enter location"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Complaint Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Brief title of your complaint"
                />
              </div>

              <div className="form-group">
                <label>Complaint Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows="6"
                  placeholder="Describe your complaint in detail"
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit Complaint'}
              </button>
            </form>
          </div>
        ) : (
          <div className="complaints-list">
            <h2>My Complaints</h2>
            {submittedId && (
              <div style={{ background:'#eff6ff', border:'1px solid #bfdbfe', borderRadius:'8px', padding:'14px 18px', marginBottom:'16px', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'10px' }}>
                <div>
                  <p style={{ margin:'0 0 4px', fontWeight:600, color:'var(--text)', fontSize:'14px' }}>Complaint submitted successfully</p>
                  <p style={{ margin:0, fontSize:'12px', color:'#475569' }}>Your reference ID: <code style={{ fontFamily:'monospace', background:'#dbeafe', padding:'2px 6px', borderRadius:'4px' }}>{submittedId}</code></p>
                </div>
                <button
                  onClick={() => navigate(`/track/${submittedId}`)}
                  style={{ padding:'8px 16px', background:'#1a3c6e', color:'#fff', border:'none', borderRadius:'6px', fontSize:'13px', fontWeight:600, cursor:'pointer' }}
                >
                  Track Complaint
                </button>
              </div>
            )}
            {loading ? (
              <div className="loading">Loading...</div>
            ) : complaints.length === 0 ? (
              <div className="no-data">No complaints found. Submit your first complaint!</div>
            ) : (
              <div className="table-container">
                <table className="complaints-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Department</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((complaint) => (
                      <tr key={complaint.id}>
                        <td>{complaint.title}</td>
                        <td>{complaint.department}</td>
                        <td>{complaint.category}</td>
                        <td>
                          <span className={`badge ${getPriorityClass(complaint.priority)}`}>
                            {complaint.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${getStatusClass(complaint.status)}`}>
                            {complaint.status}
                          </span>
                        </td>
                        <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CitizenDashboard;
