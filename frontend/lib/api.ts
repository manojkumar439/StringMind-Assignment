import axios, { AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token && config.headers) {
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: any) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        // Redirect to login page
        window.location.href = '/auth/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    companyName: string;
    companySize: string;
    role: string;
  }) => api.post('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),

  getProfile: () => api.get('/auth/profile'),

  forgotPassword: (data: { email: string }) => api.post('/auth/forgot', data),

  resetPassword: (data: { token: string; newPassword: string }) => api.post('/auth/reset', data),
};

// Deals endpoints
export const dealsAPI = {
  getAll: (params?: {
    category?: string;
    isLocked?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }) => api.get('/deals', { params }),

  getById: (id: string) => api.get(`/deals/${id}`),

  getUserDeals: (userId: string) => api.get(`/deals/user/${userId}`),

  create: (data: any) => api.post('/deals', data),

  update: (id: string, data: any) => api.put(`/deals/${id}`, data),

  delete: (id: string) => api.delete(`/deals/${id}`),
};

// Claims endpoints
export const claimsAPI = {
  create: (data: { dealId: string; verificationRequired?: boolean }) =>
    api.post('/claims', data),

  getUserClaims: (userId: string) => api.get(`/claims/user/${userId}`),

  getById: (id: string) => api.get(`/claims/${id}`),

  updateStatus: (id: string, data: { status: string; rejectionReason?: string }) =>
    api.put(`/claims/${id}/status`, data),

  updateVerification: (id: string, data: { verificationStatus: string }) =>
    api.put(`/claims/${id}/verification`, data),
};

export default api;