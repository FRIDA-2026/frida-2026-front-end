import axios from 'axios';
/**
 * API Singleton: Centralizes all HTTP calls of the project.
 * ⚠️ WARNING: This utility uses browser APIs (localStorage, window).
 * It should be imported and used ONLY in Client Components (files with 'use client').
 */

const baseURL = process.env.NEXT_PUBLIC_API_URL;

// If the URL does not exist, the system crashes immediately with a red error screen.
if (!baseURL) {
  throw new Error(
    '[ERROR]: The NEXT_PUBLIC_API_URL variable was not found! ' +
    'Create the .env.local file in the project root and set the backend URL.'
  );
}

// Creates the API using the URL we now guarantee exists.
export const api = axios.create({
  baseURL: baseURL,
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
    if (typeof window !== 'undefined' && !error.config.headers['X-Skip-Redirect']) {
      // State cleanup: prevents a "dead" token from causing error loops in the frontend.
      localStorage.removeItem('token');
      // Clean redirect: forces the application to reload on the login screen.
      window.location.href = '/login';
    }
  }

    // Debug
  if (!error.response) {
    if (process.env.NODE_ENV !== 'production') {
      console.error(
        '❌ Connection Error: Could not reach the server. ' +
        'Check if the Backend is running and if the URL in .env is correct.'
      );
    }
  }

    return Promise.reject(error);
  }
);