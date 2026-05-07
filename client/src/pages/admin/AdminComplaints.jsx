import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { complaintAPI } from '../../services/api';
import { getSocket } from '../../services/socket';
import { showToast } from '../../utils/toast';
import './AdminComplaints.css';

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    department: '',
    status: '',
    priority: '',
    slaBreached: '',
    search: ''
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [sortBy, setSortBy] = useState('createdAt');
  const navigate = useNavigate();

  const departments = ['Infrastructure', 'Healthcare', 'Education', 'Transport', 'Utilities', 'General'];
  const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'];
  const priorities = ['High', 'Medium', 'Low'];

  useEffect(() => {
    fetchComplaints();

    const socket = getSocket();
    if (socket) {
      socket.on('complaint:new', fetchComplaints);
      socket.on('complaint:updated', fetchComplaints);
      socket.on('complaint:escalated', fetchComplaints);

      return () => {
        socket.off('complaint:new');
        socket.off('complaint:updated');
        socket.off('complaint:escalated');
      };
    }
  }, [filters, pagination.page, sortBy]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await complaintAPI.getAllComplaints({
        ...filters,
        page: pagination.page,
        limit: pagination.limit,
        sortBy
      });
      const d = response.data.data || response.data;
      setComplaints(d.complaints);
      setPagination(prev => ({
        ...prev,
        total: d.pagination.total,
        pages: d.pagination.pages
      }));
    } catch {
      showToast('Failed to fetch complaints', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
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
      return `Overdue ${slaStatus.hours}h`;
    }
    return `${slaStatus.hours}h left`;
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
      case 'Escalated': return 'status-escalated';
      default: return 'status-pending';
    }
  };

  return (
    <div className="admin-complaints-page">
      <h1>Complaints Management</h1>

      <div className="filters-section">
        <input
          type="text"
          placeholder="Search by title, description, or name..."
          value={filters.search}
          onChange={(e) => handleFilterChange('search', e.target.value)}
          className="filter-input search-input"
        />
        <select
          value={filters.department}
          onChange={(e) => handleFilterChange('department', e.target.value)}
          className="filter-select"
        >
          <option value="">All Departments</option>
          {departments.map(dept => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => handleFilterChange('status', e.target.value)}
          className="filter-select"
        >
          <option value="">All Status</option>
          {statuses.map(status => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          value={filters.priority}
          onChange={(e) => handleFilterChange('priority', e.target.value)}
          className="filter-select"
        >
          <option value="">All Priorities</option>
          {priorities.map(priority => (
            <option key={priority} value={priority}>{priority}</option>
          ))}
        </select>
        <select
          value={filters.slaBreached}
          onChange={(e) => handleFilterChange('slaBreached', e.target.value)}
          className="filter-select"
        >
          <option value="">All SLA Status</option>
          <option value="true">SLA Breached</option>
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="filter-select"
        >
          <option value="createdAt">Latest First</option>
          <option value="oldest">Oldest First</option>
          <option value="priority">Highest Priority</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading complaints...</div>
      ) : complaints.length === 0 ? (
        <div className="no-data">No complaints found</div>
      ) : (
        <>
          <div className="table-container">
            <table className="complaints-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Citizen Name</th>
                  <th>Department</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>SLA Status</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint) => (
                  <tr 
                    key={complaint.id}
                    className={complaint.slaBreached ? 'row-breached' : ''}
                  >
                    <td className="id-cell">{complaint.id.slice(-6)}</td>
                    <td>{complaint.name}</td>
                    <td>{complaint.department}</td>
                    <td className="title-cell">{complaint.title}</td>
                    <td>{complaint.category}</td>
                    <td>
                      <span className={`badge ${getPriorityClass(complaint.priority)}`}>
                        {complaint.priority}
                      </span>
                    </td>
                    <td>
                      <span 
                        className="sla-badge"
                        style={{ 
                          color: getSLAColor(complaint.slaStatus),
                          fontWeight: 600
                        }}
                      >
                        {formatSLATime(complaint.slaStatus)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${getStatusClass(complaint.status)}`}>
                        {complaint.status}
                      </span>
                    </td>
                    <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button
                        onClick={() => navigate(`/admin/complaints/${complaint.id}`)}
                        className="btn-view"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
              </span>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.pages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminComplaints;
