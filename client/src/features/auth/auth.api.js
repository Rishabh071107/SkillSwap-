import { apiClient } from '../../lib/apiClient.js';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload),
  login: (payload) => apiClient.post('/auth/login', payload),
  logout: () => apiClient.post('/auth/logout', {}),
  me: () => apiClient.get('/auth/me'),
};
