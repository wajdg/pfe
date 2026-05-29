/**
 * API Configuration
 * Centralized API base URL for all frontend calls
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

/**
 * Helper to build full URLs for API responses
 * Converts relative paths to absolute URLs
 * @param {string} path - The relative path (e.g., '/uploads/splats/1/file.ksplat')
 * @returns {string} - Full URL (e.g., 'http://localhost:8000/uploads/splats/1/file.ksplat')
 */
export const buildImageUrl = (path) => {
  if (!path) return null;
  if (typeof path !== 'string') return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  if (path.startsWith('/uploads')) return `${API_BASE_URL}${path}`;
  if (path.startsWith('uploads/')) return `${API_BASE_URL}/${path}`;
  if (path.startsWith('/')) return path;
  return path;
};

/**
 * Helper to build API endpoints
 * @param {string} endpoint - The API endpoint (e.g., '/api/cars')
 * @returns {string} - Full URL
 */
export const buildApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`;
};
