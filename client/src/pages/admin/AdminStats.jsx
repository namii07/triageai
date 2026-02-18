import { useState, useEffect } from 'react';
import { complaintAPI } from '../../services/api';
import { showToast } from '../../utils/toast';
import { Chart as ChartJS, ArcElement, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import './AdminStats.css';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend);

const AdminStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await complaintAPI.getStatistics();
      setStats(response.data);
    } catch (error) {
      console.error('Stats fetch error:', error);
      setError(error.response?.data?.message || 'Failed to fetch statistics');
      showToast('Failed to fetch statistics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  if (!stats || stats.total === 0) {
    return (
      <div className="no-data-container">
        <h1>Analytics Dashboard</h1>
        <div className="no-data">No analytics data available yet. Submit some complaints to see statistics.</div>
      </div>
    );
  }

  const departmentData = {
    labels: stats.byDepartment?.map(d => d._id) || [],
    datasets: [{
      label: 'Complaints by Department',
      data: stats.byDepartment?.map(d => d.count) || [],
      backgroundColor: ['#000000', '#333333', '#666666', '#999999', '#CCCCCC', '#E0E0E0'],
      borderColor: '#000000',
      borderWidth: 2
    }]
  };

  const priorityData = {
    labels: stats.byPriority?.map(p => p._id) || [],
    datasets: [{
      label: 'Complaints by Priority',
      data: stats.byPriority?.map(p => p.count) || [],
      backgroundColor: ['#D32F2F', '#F57C00', '#388E3C'],
      borderColor: '#000000',
      borderWidth: 2
    }]
  };

  const monthlyData = {
    labels: stats.monthlyTrend?.map(m => `${m._id.month}/${m._id.year}`) || [],
    datasets: [{
      label: 'Monthly Complaints',
      data: stats.monthlyTrend?.map(m => m.count) || [],
      borderColor: '#000000',
      backgroundColor: 'rgba(0, 0, 0, 0.1)',
      borderWidth: 2,
      tension: 0.1
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { color: '#000000', font: { size: 12 } }
      }
    }
  };

  return (
    <div className="admin-stats-page">
      <h1>Analytics Dashboard</h1>

      <div className="stats-summary">
        <div className="stat-card">
          <h3>Total Complaints</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
        <div className="stat-card">
          <h3>High Priority</h3>
          <p className="stat-number stat-high">{stats.highPriority}</p>
        </div>
        <div className="stat-card">
          <h3>SLA Breached</h3>
          <p className="stat-number stat-high">{stats.slaBreached}</p>
        </div>
      </div>

      <div className="charts-grid">
        {stats.byDepartment && stats.byDepartment.length > 0 && (
          <div className="chart-container">
            <h2>Complaints by Department</h2>
            <div className="chart-wrapper">
              <Bar data={departmentData} options={chartOptions} />
            </div>
          </div>
        )}

        {stats.byPriority && stats.byPriority.length > 0 && (
          <div className="chart-container">
            <h2>Complaints by Priority</h2>
            <div className="chart-wrapper">
              <Pie data={priorityData} options={chartOptions} />
            </div>
          </div>
        )}

        {stats.monthlyTrend && stats.monthlyTrend.length > 0 && (
          <div className="chart-container chart-full">
            <h2>Monthly Complaint Trend</h2>
            <div className="chart-wrapper">
              <Line data={monthlyData} options={chartOptions} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminStats;
