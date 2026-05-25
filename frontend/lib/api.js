import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  me: () => api.get('/auth/me'),
};

// ─── Events ───────────────────────────────────────────────────
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  getAdminStats: () => api.get('/events/admin-stats'),
};

// ─── Students ─────────────────────────────────────────────────
export const studentsAPI = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  getStats: () => api.get('/students/stats'),
  getMyProfile: () => api.get('/students/mine/profile'),
  updateMyProfile: (data) => api.put('/students/mine/profile', data),
};

// ─── Venues ───────────────────────────────────────────────────
export const venuesAPI = {
  getAll: () => api.get('/venues'),
  getById: (id) => api.get(`/venues/${id}`),
  create: (data) => api.post('/venues', data),
  update: (id, data) => api.put(`/venues/${id}`, data),
  delete: (id) => api.delete(`/venues/${id}`),
};

// ─── Organizers ───────────────────────────────────────────────
export const organizersAPI = {
  getAll: () => api.get('/organizers'),
  getById: (id) => api.get(`/organizers/${id}`),
  create: (data) => api.post('/organizers', data),
  update: (id, data) => api.put(`/organizers/${id}`, data),
  delete: (id) => api.delete(`/organizers/${id}`),
  getStats: () => api.get('/organizers/stats'),
  getMyProfile: () => api.get('/organizers/mine/profile'),
  updateMyProfile: (data) => api.put('/organizers/mine/profile', data),
};

// ─── Registrations ────────────────────────────────────────────
export const registrationsAPI = {
  getAll: (params) => api.get('/registrations', { params }),
  getMine: () => api.get('/registrations/mine'),
  getOrganizerRegs: (params) => api.get('/registrations/organizer', { params }),
  register: (data) => api.post('/registrations', data),
  updateStatus: (id, data) => api.put(`/registrations/${id}/status`, data),
  cancel: (id) => api.put(`/registrations/${id}/cancel`),
};

// ─── Participants ─────────────────────────────────────────────
export const participantsAPI = {
  getAll: (params) => api.get('/participants', { params }),
  create: (data) => api.post('/participants', data),
  update: (id, data) => api.put(`/participants/${id}`, data),
};

// ─── Payments ─────────────────────────────────────────────────
export const paymentsAPI = {
  getAll: (params) => api.get('/payments', { params }),
  getMine: () => api.get('/payments/mine'),
  pay: (data) => api.post('/payments', data),
};

// ─── Sponsors ─────────────────────────────────────────────────
export const sponsorsAPI = {
  getAll: (params) => api.get('/sponsors', { params }),
  add: (data) => api.post('/sponsors', data),
  updateStatus: (id, data) => api.put(`/sponsors/${id}/status`, data),
  delete: (id) => api.delete(`/sponsors/${id}`),
};

// ─── Feedback ─────────────────────────────────────────────────
export const feedbackAPI = {
  getAll: () => api.get('/feedback'),
  getMine: () => api.get('/feedback/mine'),
  getOrganizer: () => api.get('/feedback/organizer'),
  submit: (data) => api.post('/feedback', data),
};

// ─── Reports ──────────────────────────────────────────────────
export const reportsAPI = {
  events: () => api.get('/reports/events'),
  revenue: () => api.get('/reports/revenue'),
  participation: () => api.get('/reports/participation'),
  students: () => api.get('/reports/students'),
};

// ─── Ayve Chatbot ─────────────────────────────────────────────
export const chatAPI = {
  send: (message) => api.post('/chat', { message }),
};

export default api;

