import { apiClient } from '../../lib/apiClient.js';

export const feedbackApi = {
  submit: (swapId, payload) => apiClient.post(`/swaps/${swapId}/feedback`, payload),
  getProfileFeedback: (userId) => apiClient.get(`/profiles/${userId}/feedback`),
};
