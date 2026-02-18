import { useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (['department_admin', 'super_admin'].includes(user.role)) {
        navigate('/admin/dashboard');
      } else {
        navigate('/citizen');
      }
    }
  }, [user, navigate]);

  return (
    <div className="home-page">
      <div className="hero">
        <h1>Government Grievance Management System</h1>
        <p>Submit and track your complaints efficiently</p>
        <div className="hero-actions">
          <button onClick={() => navigate('/register')} className="btn btn-primary">
            Register as Citizen
          </button>
          <button onClick={() => navigate('/login')} className="btn btn-secondary">
            Login
          </button>
        </div>
      </div>
      <div className="features">
        <div className="feature-card">
          <h3>Submit Complaints</h3>
          <p>File your grievances online with ease</p>
        </div>
        <div className="feature-card">
          <h3>Track Status</h3>
          <p>Monitor the progress of your complaints</p>
        </div>
        <div className="feature-card">
          <h3>AI-Powered Priority</h3>
          <p>Automatic classification and prioritization</p>
        </div>
      </div>
    </div>
  );
};

export default Home;
