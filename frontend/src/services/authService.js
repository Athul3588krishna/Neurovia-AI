import api from './api';

export const authService = {
  async register(userData) {
    const response = await api.post('/auth/register', userData);
    if (response.data.access_token) {
      localStorage.setItem('neurovia_token', response.data.access_token);
      localStorage.setItem('neurovia_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    if (response.data.access_token) {
      localStorage.setItem('neurovia_token', response.data.access_token);
      localStorage.setItem('neurovia_user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  async getCurrentUser() {
    const response = await api.get('/auth/me');
    if (response.data) {
      localStorage.setItem('neurovia_user', JSON.stringify(response.data));
    }
    return response.data;
  },

  async updateEmergencyContact(contactData) {
    const response = await api.put('/auth/emergency-contact', contactData);
    return response.data;
  },

  logout() {
    localStorage.removeItem('neurovia_token');
    localStorage.removeItem('neurovia_user');
  },

  getStoredUser() {
    const userStr = localStorage.getItem('neurovia_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getStoredToken() {
    return localStorage.getItem('neurovia_token');
  }
};
