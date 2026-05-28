import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';

/**
 * Resolves a relative file path to a full backend URL
 * @param {string} path - Relative path (e.g., /uploads/image.jpg)
 * @returns {string} Full URL
 */
export const getFileUrl = (path) => {
    if (!path) return '';
    
    // Cleanup: if it's an old full URL pointing to the frontend Vercel domain, 
    // convert it to a relative path so it can be resolved to the new backend domain.
    if (typeof path === 'string' && path.includes('greenwich-ceremony-hrae.vercel.app')) {
        path = path.split('greenwich-ceremony-hrae.vercel.app').pop();
    }
    
    if (path.startsWith('http') || path.startsWith('data:')) return path;
    
    // In production, we need the absolute backend URL.
    let base = apiBaseUrl;
    
    if (!base.startsWith('http')) {
        // Fallback for known production backend URL
        if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            base = 'https://greenwich-ceremony.onrender.com';
        } else {
            base = ''; // Local dev
        }
    } else if (base.endsWith('/api')) {
        base = base.substring(0, base.length - 4);
    }
    
    const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    
    return `${cleanBase}${cleanPath}`;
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
