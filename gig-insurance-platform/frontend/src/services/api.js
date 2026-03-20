import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE_URL, headers: { 'Content-Type': 'application/json' } });

api.interceptors.request.use(config => {
  const workerToken = localStorage.getItem('workerToken');
  const adminToken = localStorage.getItem('adminToken');
  const token = adminToken || workerToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const workerAPI = {
  register: (data) => api.post('/workers/register', data),
  login: (data) => api.post('/workers/login', data),
  getProfile: (id) => api.get(`/workers/${id}`),
  getAll: () => api.get('/workers')
};

export const policyAPI = {
  activate: (workerId) => api.post('/policies/activate', { workerId }),
  getActive: (workerId) => api.get(`/policies/active/${workerId}`),
  getWorkerPolicies: (workerId) => api.get(`/policies/worker/${workerId}`)
};

export const claimAPI = {
  create: (data) => api.post('/claims/create', data),
  getWorkerClaims: (workerId) => api.get(`/claims/worker/${workerId}`),
  processPayout: (claimId) => api.post(`/claims/payout/${claimId}`),
  getAll: () => api.get('/claims/all')
};

export const adminAPI = {
  login: (data) => api.post('/admin/login', data),
  getDashboard: () => api.get('/admin/dashboard'),
  getAnalytics: () => api.get('/admin/analytics'),
  getDisruptions: () => api.get('/admin/disruptions'),
  getWorkers: () => api.get('/admin/workers')
};

export default api;
