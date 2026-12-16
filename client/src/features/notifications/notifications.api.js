import { apiClient } from '../../lib/apiClient.js';

export const notificationsApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', params.page);
    if (params.limit) query.set('limit', params.limit);
    const qs = query.toString();
    return apiClient.get(`/notifications${qs ? `?${qs}` : ''}`);
  },
  unreadCount: () => apiClient.get('/notifications/unread-count'),
  markRead: (id) => apiClient.patch(`/notifications/${id}/read`, {}),
  markAllRead: () => apiClient.patch('/notifications/read-all', {}),
};
