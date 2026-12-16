import { apiClient } from '../../lib/apiClient.js';

export const swapsApi = {
  create: (payload) => apiClient.post('/swaps', payload),
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.direction) query.set('direction', params.direction);
    if (params.status) query.set('status', params.status);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return apiClient.get(`/swaps${qs ? `?${qs}` : ''}`);
  },
  getById: (swapId) => apiClient.get(`/swaps/${swapId}`),
  accept: (swapId) => apiClient.post(`/swaps/${swapId}/accept`, {}),
  reject: (swapId) => apiClient.post(`/swaps/${swapId}/reject`, {}),
  withdraw: (swapId) => apiClient.delete(`/swaps/${swapId}`),
  confirmCompletion: (swapId) => apiClient.post(`/swaps/${swapId}/confirm-completion`, {}),
  history: (swapId) => apiClient.get(`/swaps/${swapId}/history`),
};
