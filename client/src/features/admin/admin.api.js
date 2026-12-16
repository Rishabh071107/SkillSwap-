import { apiClient } from '../../lib/apiClient.js';
import { API_BASE_URL } from '../../lib/constants.js';

export const adminApi = {
  getDashboard: () => apiClient.get('/admin/dashboard'),
  getModerationQueue: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiClient.get(`/admin/skills/moderation${qs ? `?${qs}` : ''}`);
  },
  approveSkill: (userSkillId) => apiClient.post(`/admin/skills/${userSkillId}/approve`, {}),
  rejectSkill: (userSkillId, reason) =>
    apiClient.post(`/admin/skills/${userSkillId}/reject`, { reason }),
  listUsers: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiClient.get(`/admin/users${qs ? `?${qs}` : ''}`);
  },
  banUser: (userId, reason) => apiClient.post(`/admin/users/${userId}/ban`, { reason }),
  unbanUser: (userId) => apiClient.post(`/admin/users/${userId}/unban`, {}),
  listSwaps: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return apiClient.get(`/admin/swaps${qs ? `?${qs}` : ''}`);
  },
  listAnnouncements: () => apiClient.get('/admin/announcements'),
  createAnnouncement: (payload) => apiClient.post('/admin/announcements', payload),
  updateAnnouncement: (id, payload) => apiClient.patch(`/admin/announcements/${id}`, payload),
  downloadCsvReport: async (reportName) => {
    const res = await fetch(`${API_BASE_URL}/admin/reports/${reportName}.csv`, {
      credentials: 'include',
    });
    if (!res.ok) {
      const payload = await res.json().catch(() => null);
      throw new Error(payload?.error?.message || `Failed to export ${reportName} report`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skillbridge-${reportName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
