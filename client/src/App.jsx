import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './layouts/AdminLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminComplaints from './pages/admin/AdminComplaints';
import AdminComplaintDetail from './pages/admin/AdminComplaintDetail';
import AdminStats from './pages/admin/AdminStats';
import AuditLogs from './pages/admin/AuditLogs';
import TrackComplaint from './pages/public/TrackComplaint';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<><Navbar /><Home /></>} />
        <Route path="/login" element={<><Navbar /><Login /></>} />
        <Route path="/admin/login" element={<><Navbar /><Login adminMode /></>} />
        <Route path="/register" element={<><Navbar /><Register /></>} />
        <Route
          path="/citizen"
          element={
            <ProtectedRoute>
              <Navbar />
              <CitizenDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="complaints" element={<AdminComplaints />} />
          <Route path="complaints/:id" element={<AdminComplaintDetail />} />
          <Route path="statistics" element={<AdminStats />} />
          <Route path="audit"      element={<AuditLogs />} />
        </Route>
        <Route path="/track"    element={<TrackComplaint />} />
        <Route path="/track/:id" element={<TrackComplaint />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
