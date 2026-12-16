export const APP_NAME = import.meta.env.VITE_APP_NAME || 'SkillBridge';
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
export const API_ROOT_URL = API_BASE_URL.replace(/\/v1\/?$/, '');

export const USER_ROLES = Object.freeze({
  MEMBER: 'MEMBER',
  ADMIN: 'ADMIN',
});

export const PROFILE_VISIBILITY = Object.freeze({
  PUBLIC: 'PUBLIC',
  PRIVATE: 'PRIVATE',
});

export const SKILL_TYPES = Object.freeze({
  OFFERED: 'OFFERED',
  WANTED: 'WANTED',
});

export const MODERATION_STATUS = Object.freeze({
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
});

export const SWAP_STATUS = Object.freeze({
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
});
