import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api');

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data, file) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined) formData.append(key, value);
    });
    if (file) formData.append('resume', file);
    return api.put('/users/profile', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getSavedJobs: () => api.get('/users/saved-jobs'),
  toggleSavedJob: (jobId) => api.post(`/users/saved-jobs/${jobId}`),
};

export const jobAPI = {
  getJobs: (params) => api.get('/jobs', { params }),
  getAdminStats: () => api.get('/jobs/admin/stats'),
  getJob: (id) => api.get(`/jobs/${id}`),
  createJob: (data) => api.post('/jobs', data),
  updateJob: (id, data) => api.put(`/jobs/${id}`, data),
  patchJobStatus: (id, status) => api.patch(`/jobs/${id}/status`, { status }),
  deleteJob: (id) => api.delete(`/jobs/${id}`),
};

export const applicationAPI = {
  applyToJob: (jobId, data, file) => {
    const formData = new FormData();
    if (data.coverNote) formData.append('coverNote', data.coverNote);
    if (file) formData.append('resume', file);
    return api.post(`/applications/${jobId}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getMyApplications: () => api.get('/applications/my'),
  getApplicantsForJob: (jobId) => api.get(`/applications/job/${jobId}`),
  updateApplicationStatus: (id, data) => api.patch(`/applications/${id}/status`, data),
  exportApplicantsCSV: (jobId) => api.get(`/applications/job/${jobId}/export`, {
    responseType: 'blob',
  }),
};

export default api;
