const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const APP_NAME    = 'Repurify';
export const APP_TAGLINE = 'One input. Every platform.';
export const APP_DESC    = 'Transform long-form content into LinkedIn posts, Twitter threads, newsletters and more — in seconds.';

export const API_ROUTES = {
  REGISTER:       `${API_BASE_URL}/auth/register`,
  LOGIN:          `${API_BASE_URL}/auth/login`,
  LOGOUT:         `${API_BASE_URL}/auth/logout`,
  ME:             `${API_BASE_URL}/auth/me`,
  UPDATE_ME:      `${API_BASE_URL}/auth/me`,

  CONTENT:        `${API_BASE_URL}/content`,
  CONTENT_BY_ID:  (id) => `${API_BASE_URL}/content/${id}`,

  REPURPOSE:      `${API_BASE_URL}/repurpose`,
  OUTPUTS:        `${API_BASE_URL}/repurpose/outputs`,
  OUTPUT_BY_ID:   (id) => `${API_BASE_URL}/repurpose/outputs/${id}`,

  BRAND:          `${API_BASE_URL}/brand`,
  BRAND_BY_ID:    (id) => `${API_BASE_URL}/brand/${id}`,
};

export const PLATFORMS = [
  { id: 'linkedin',       label: 'LinkedIn Post',   icon: '💼', color: '#0077b5' },
  { id: 'twitter_thread', label: 'Twitter Thread',  icon: '🐦', color: '#1da1f2' },
  { id: 'newsletter',     label: 'Newsletter',       icon: '📧', color: '#f59e0b' },
  { id: 'blog_summary',   label: 'Blog Summary',    icon: '📝', color: '#34d399' },
  { id: 'hook',           label: 'Hook / Opener',   icon: '🪝', color: '#a78bfa' },
];

export const PLAN_LIMITS = {
  free:   { repurposesPerMonth: 10,       label: 'Free',   price: '$0' },
  pro:    { repurposesPerMonth: 100,      label: 'Pro',    price: '$19' },
  agency: { repurposesPerMonth: Infinity, label: 'Agency', price: '$49' },
};

export default API_BASE_URL;
