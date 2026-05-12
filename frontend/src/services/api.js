import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';

/**
 * Resolves a relative file path to a full backend URL
 * @param {string} path - Relative path (e.g., /uploads/image.jpg)
 * @returns {string} Full URL
 */
export const getFileUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    
    // If apiBaseUrl is absolute (production), use it as base. 
    // If it's relative (/api), use current origin.
    let base = apiBaseUrl;
    if (base.endsWith('/api')) {
        base = base.substring(0, base.length - 4);
    }
    
    // In development, if base is just an empty string or '/', it means current origin
    if (!base || base === '/') {
        return path.startsWith('/') ? path : `/${path}`;
    }

    return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
};

const api = axios.create({
    baseURL: apiBaseUrl,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
