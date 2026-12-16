import { apiClient } from '../../lib/apiClient.js';

export const profilesApi = {
  getMe: () => apiClient.get('/profiles/me'),
  updateMe: (payload) => apiClient.patch('/profiles/me', payload),
  updateVisibility: (visibility) => apiClient.patch('/profiles/me/visibility', { visibility }),
  uploadPhoto: (file) => {
    const formData = new FormData();
    formData.append('photo', file);
    return apiClient.post('/profiles/me/photo', formData);
  },
  getByUserId: (userId) => apiClient.get(`/profiles/${userId}`),
};
