import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data)
};

export const complaintAPI = {
  create: (data) => api.post('/complaints', data),
  getUserComplaints: () => api.get('/complaints/user'),
  getAllComplaints: (params) => api.get('/complaints/all', { params }),
  getComplaintById: (id) => api.get(`/complaints/${id}`),
  updateStatus: (id, status, adminNotes) => api.patch(`/complaints/${id}/status`, { status, adminNotes }),
  getStatistics: () => api.get('/complaints/statistics')
};

export default api;
