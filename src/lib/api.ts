import axios from 'axios';

/**
 * API Singleton: Centralizes all HTTP calls in the project.
 * The baseURL is fed by environment variables to facilitate deployment.
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 1. REQUEST INTERCEPTOR
// The 'async' allows future integrations (like refresh tokens) to work without breaking the code.
api.interceptors.request.use(async (config) => {
  // Vital security check for Next.js: prevents "window is not defined" errors on the server.
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// 2. RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // 401 Error: Occurs when the token is invalid, expired, or the user is not logged in.
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        // State cleanup: prevents a "dead" token from causing error loops in the frontend.
        localStorage.removeItem('token');

        // Clean redirect: forces the application to reload on the login screen.
        window.location.href = '/login';
      }
    }

    // Debug
    if (!error.response) {
      console.error(
        '❌ Connection Error: Could not reach the server. ' +
        'Check if the Backend is running and if the URL in .env is correct.'
      );
    }

    return Promise.reject(error);
  }
);