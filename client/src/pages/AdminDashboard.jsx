import { useState, useEffect } from 'react';
import { complaintAPI } from '../services/api';
import { showToast } from '../utils/toast';

const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    department: '',
    status: '',
    priority: '',
    search: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  const departments = ['Infrastructure', 'Healthcare', 'Education', 'Transport', 'Utilities', 'General'];
  const statuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
  const priorities = ['High', 'Medium', 'Low'];

  useEffect(() => {
    fetchComplaints();
    fetchStatistics();
  }, [filters, pagination.page]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const response = await complaintAPI.getAllComplaints({
        ...filters,
        page: pagination.page,
        limit: pagination.limit
      });
      setComplaints(response.data.complaints);
      setPagination(prev => ({
        ...prev,
        total: response.data.pagination.total,
        pages: response.data.pagination.pages
      }));
    } catch (error) {
      showToast('Failed to fetch complaints', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await complaintAPI.getStatistics();
      setStatistics(response.data);
    } catch (error) {
      console.error('Failed to fetch statistics');
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await complaintAPI.updateStatus(id, newStatus);
      showToast('Status updated successfully', 'success');
      fetchComplaints();
      fetchStatistics();
    } catch (error) {
      showToast('Failed to update status', 'error');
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
        <h1>Admin Dashboard</h1>

        {statistics && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Complaints</h3>
              <p className="stat-number">{statistics.total}</p>
            </div>
            <div className="stat-card">
              <h3>High Priority</h3>
              <p className="stat-number stat-high">{statistics.highPriority}</p>
            </div>
            <div className="stat-card">
              <h3>Pending</h3>
              <p className="stat-number">
                {statistics.byStatus.find(s => s._id === 'Pending')?.count || 0}
              </p>
            </div>
            <div className="stat-card">
              <h3>Resolved</h3>
              <p className="stat-number stat-resolved">
                {statistics.byStatus.find(s => s._id === 'Resolved')?.count || 0}
              </p>
            </div>
          </div>
        )}

        <div className="filters-section">
          <div className="filters-grid">
            <input
              type="text"
              placeholder="Search complaints..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="filter-input"
            />
            <select
              value={filters.department}
              onChange={(e) => setFilters({ ...filters, department: e.target.value })}
              className="filter-select"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="filter-select"
            >
              <option value="">All Status</option>
              {statuses.map(status => (
                <option key={status} value={status}>{status}</option>
              ))}
            </select>
            <select
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
              className="filter-select"
            >
              <option value="">All Priorities</option>
              {priorities.map(priority => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="complaints-section">
          {loading ? (
            <div className="loading">Loading...</div>
          ) : complaints.length === 0 ? (
            <div className="no-data">No complaints found</div>
          ) : (
            <>
              <div className="table-container">
                <table className="complaints-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {complaints.map((complaint) => (
                      <tr key={complaint._id}>
                        <td>{complaint.title}</td>
                        <td>{complaint.name}</td>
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
                        <td>
                          <select
                            value={complaint.status}
                            onChange={(e) => handleStatusUpdate(complaint._id, e.target.value)}
                            className="status-select"
                          >
                            {statuses.map(status => (
                              <option key={status} value={status}>{status}</option>
                            ))}
                          </select>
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
                    Page {pagination.page} of {pagination.pages}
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
      </div>
    </div>
  );
};

export default AdminDashboard;
