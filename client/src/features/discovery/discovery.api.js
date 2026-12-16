import { apiClient } from '../../lib/apiClient.js';

export const discoveryApi = {
  searchMembers: (params = {}, signal) => {
    const query = new URLSearchParams();
    if (params.skill) query.set('skill', params.skill);
    if (params.location) query.set('location', params.location);
    if (params.availability) query.set('availability', params.availability);
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return apiClient.get(`/discovery/members${qs ? `?${qs}` : ''}`, { signal });
  },
};
