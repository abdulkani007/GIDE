import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' }
});

export const workerAPI = {
  register: (data) => api.post('/workers/register', data),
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
  getDashboard: () => api.get('/admin/dashboard'),
  getDisruptions: () => api.get('/admin/disruptions')
};

export default api;
