import axios from 'axios';

/**
 * Axios client instance
 * Exactly one Axios instance for the app
 */
export const client = axios.create({
  baseURL: 'https://api.example.com',
  timeout: 5000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add interceptors for auth, org headers, error normalization, retries
// Example:
// client.interceptors.request.use((config) => {
//   // Add auth token
//   return config;
// });

// client.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // Normalize errors
//     return Promise.reject(error);
//   }
// );
