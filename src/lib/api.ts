import axios from 'axios';

const baseURL = process.env.NEXT_PUBLIC_API_URL;

if (!baseURL) {
  throw new Error(
    '[ERROR]: The NEXT_PUBLIC_API_URL variable was not found! ' +
    'Create the .env.local file in the project root and set the backend URL.'
  );
}
// withCredentials is required for httpOnly cookie authentication.
export const api = axios.create({
  baseURL,
  withCredentials: true, 
  headers: {
    'Content-Type': 'application/json',
  },
});

// RESPONSE INTERCEPTOR
//Redirects to login on 401 responses.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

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