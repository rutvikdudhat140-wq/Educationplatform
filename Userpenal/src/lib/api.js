export const getApiBaseUrl = () => {
  // Use environment variable if available (for production deployments)
  if (import.meta.env && import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  // Fallback for local development
  return 'http://localhost:5001/api';
};

export const API = getApiBaseUrl();

export const getHeaders = () => {
  const token = localStorage.getItem('userToken');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const createApiUrl = (endpoint) => `${getApiBaseUrl()}${endpoint}`;

const getApiOrigin = () => getApiBaseUrl().replace(/\/api\/?$/, '');

/**
 * Turns a stored asset path such as "/uploads/logo.png" into an absolute URL
 * pointing at whichever API host is configured (local or deployed), so images
 * keep working after the frontend is served from a different origin.
 * Absolute URLs and data URIs are returned untouched.
 */
export const getAssetUrl = (value) => {
  if (typeof value !== 'string') return '';
  const raw = value.trim();
  if (!raw) return '';
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
    return raw;
  }
  return `${getApiOrigin()}${raw.startsWith('/') ? '' : '/'}${raw}`;
};
