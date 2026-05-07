import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401, surface error messages cleanly
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    // Surface the server's message if available
    const message = error.response?.data?.message || error.message;
    return Promise.reject({ ...error, message });
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data)
};

export const complaintAPI = {
  create:           (data)              => api.post('/complaints', data),
  getUserComplaints:()                  => api.get('/complaints/user'),
  getAllComplaints:  (params)            => api.get('/complaints/all', { params }),
  getComplaintById: (id)                => api.get(`/complaints/${id}`),
  updateStatus:     (id, status, notes) => api.patch(`/complaints/${id}/status`, { status, adminNotes: notes }),
  getStatistics:    ()                  => api.get('/complaints/statistics'),
  trackPublic:      (id)                => api.get(`/complaints/track/${id}`)
};

export const auditAPI = {
  getLogs: (params) => api.get('/audit', { params })
};

export const trackAPI = {
  getComplaint: (id) => api.get(`/track/${id}`)
};

export const notificationAPI = {
  getAll:      ()   => api.get('/notifications'),
  markAllRead: ()   => api.patch('/notifications/read-all'),
  markOneRead: (id) => api.patch(`/notifications/${id}/read`)
};

export default api;
