import axios from 'axios';

 const RAW_API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
 const API_BASE_URL = /\/api\/?$/.test(RAW_API_BASE_URL)
   ? RAW_API_BASE_URL
   : `${RAW_API_BASE_URL.replace(/\/$/, '')}/api`;

 export const getBackendBaseUrl = () => {
   return API_BASE_URL.replace(/\/api\/?$/, '');
 };

 export const resolveBackendUrl = (maybePath?: string | null) => {
   if (!maybePath) return '';
   if (/^https?:\/\//i.test(maybePath)) return maybePath;

   const base = getBackendBaseUrl();
   if (maybePath.startsWith('/')) return `${base}${maybePath}`;
   return `${base}/${maybePath}`;
 };

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  signup: (data: { firstName: string; lastName: string; email: string; password: string; userType: string; phone?: string }) =>
    api.post('/auth/register', data),
  getProfile: () =>
    api.get('/auth/me'),
};

// Campaign API calls
export const campaignAPI = {
  getAll: () => api.get('/campaigns'),
  getApproved: () => api.get('/campaigns/approved'),
  getById: (id: string) => api.get(`/campaigns/${id}`),
  create: (data: any) => api.post('/campaigns', data),
  update: (id: string, data: any) => api.put(`/campaigns/${id}`, data),
  delete: (id: string) => api.delete(`/campaigns/${id}`),
  approve: (id: string) => api.patch(`/campaigns/${id}/approve`),
  reject: (id: string) => api.patch(`/campaigns/${id}/reject`),
  getPending: () => api.get('/campaigns/pending'),
  getUserCampaigns: () => api.get('/campaigns/user'),
};

// Donation API calls
export const donationAPI = {
  donate: (campaignId: string, amount: number) =>
    api.post('/donations', { campaignId, amount }),
  getUserDonations: () => api.get('/donations/user'),
  getAllDonations: () => api.get('/donations'),
  getCampaignDonations: (campaignId: string) =>
    api.get(`/donations/campaign/${campaignId}`),
};

// User API calls (Admin only)
export const userAPI = {
  getAll: () => api.get('/users'),
  makeAdmin: (userId: string) => api.patch(`/users/${userId}/make-admin`),
  delete: (userId: string) => api.delete(`/users/${userId}`),
};

// Request API calls (Meeting/Chat requests)
export const requestAPI = {
  createMeetingRequest: (campaignId: string, message: string) =>
    api.post('/requests/meeting', { campaignId, message }),
  createChatRequest: (campaignId: string, message: string) =>
    api.post('/requests/chat', { campaignId, message }),
  getAllRequests: () => api.get('/requests'),
  getUserRequests: () => api.get('/requests/user'),
  handleRequest: (requestId: string, status: 'approved' | 'rejected', adminResponse?: string) =>
    api.patch(`/requests/${requestId}`, { status, adminResponse }),
};

// Upload API calls
export const uploadAPI = {
  uploadCampaignImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/uploads/campaign-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadCampaignImages: (files: File[]) => {
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    return api.post('/uploads/campaign-images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Admin API calls
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getAllUsers: () => api.get('/admin/users'),
  getAllCampaigns: () => api.get('/admin/campaigns'),
  getPendingCampaigns: () => api.get('/admin/campaigns/pending'),
  getAllDonations: () => api.get('/admin/donations'),
  makeAdmin: (userId: string) => api.patch(`/admin/users/${userId}/make-admin`),
  deleteUser: (userId: string) => api.delete(`/admin/users/${userId}`),
};

export default api;
