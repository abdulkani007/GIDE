import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance with default config
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;

    if (response) {
      // Server responded with error status
      const { status, data } = response;

      switch (status) {
        case 400:
          toast.error(data.error || 'Bad request');
          break;
        case 401:
          toast.error('Unauthorized access');
          // Clear stored auth data
          localStorage.removeItem('token');
          localStorage.removeItem('workerId');
          // Redirect to login if needed
          if (window.location.pathname !== '/') {
            window.location.href = '/';
          }
          break;
        case 403:
          toast.error('Access forbidden');
          break;
        case 404:
          toast.error('Resource not found');
          break;
        case 409:
          toast.error(data.error || 'Conflict occurred');
          break;
        case 422:
          // Validation errors
          if (data.details && Array.isArray(data.details)) {
            data.details.forEach((detail) => {
              toast.error(detail.msg || detail.message);
            });
          } else {
            toast.error(data.error || 'Validation failed');
          }
          break;
        case 429:
          toast.error('Too many requests. Please try again later.');
          break;
        case 500:
          toast.error('Internal server error. Please try again later.');
          break;
        default:
          toast.error(data.error || 'An error occurred');
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      // Something else happened
      toast.error('An unexpected error occurred');
    }

    return Promise.reject(error);
  }
);

// Worker API endpoints
export const workerAPI = {
  register: (data) => api.post('/workers/register', data),
  getProfile: (id) => api.get(`/workers/${id}`),
  updateProfile: (id, data) => api.put(`/workers/${id}`, data),
  getAll: (params) => api.get('/workers', { params }),
  deactivate: (id) => api.delete(`/workers/${id}`),
};

// Policy API endpoints
export const policyAPI = {
  getActive: (workerId) => api.get(`/policies/active/${workerId}`),
  activate: (workerId) => api.post(`/policies/activate/${workerId}`),
  getAll: (params) => api.get('/policies', { params }),
  update: (id, data) => api.put(`/policies/${id}`, data),
  getWorkerPolicies: (workerId) => api.get(`/policies/worker/${workerId}`),
};

// Claim API endpoints
export const claimAPI = {
  getWorkerClaims: (workerId) => api.get(`/claims/worker/${workerId}`),
  create: (data) => api.post('/claims/create', data),
  getAll: (params) => api.get('/claims/all', { params }),
  update: (id, data) => api.put(`/claims/${id}`, data),
  processPayout: (claimId) => api.post(`/claims/payout/${claimId}`),
};

// Admin API endpoints
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getWorkers: (params) => api.get('/admin/workers', { params }),
  getPolicies: (params) => api.get('/admin/policies', { params }),
  getClaims: (params) => api.get('/admin/claims', { params }),
  updateClaimStatus: (id, data) => api.put(`/admin/claims/${id}`, data),
  getAnalytics: (params) => api.get('/admin/analytics', { params }),
  getDisruptions: () => api.get('/admin/disruptions'),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
