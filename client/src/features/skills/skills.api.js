import { apiClient } from '../../lib/apiClient.js';

export const skillsApi = {
  listCatalog: (params = {}) => {
    const query = new URLSearchParams();
    if (params.q) query.set('q', params.q);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    const qs = query.toString();
    return apiClient.get(`/skills${qs ? `?${qs}` : ''}`);
  },
  createCatalog: (payload) => apiClient.post('/skills', payload),
  listMySkills: (type) => {
    const qs = type ? `?type=${encodeURIComponent(type)}` : '';
    return apiClient.get(`/profiles/me/skills${qs}`);
  },
  addMySkill: (payload) => apiClient.post('/profiles/me/skills', payload),
  updateMySkill: (userSkillId, payload) =>
    apiClient.patch(`/profiles/me/skills/${userSkillId}`, payload),
  deleteMySkill: (userSkillId) => apiClient.delete(`/profiles/me/skills/${userSkillId}`),
};
