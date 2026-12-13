import axios from 'axios';

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Extracts a human-readable message and field errors from an Axios error response.
 */
export function extractApiError(error, fallbackMessage = 'Something went wrong') {
  if (error?.response?.data) {
    const { message, errors } = error.response.data;
    return {
      message: message || fallbackMessage,
      errors: Array.isArray(errors) ? errors : [],
    };
  }

  if (error?.request) {
    return {
      message: 'Unable to reach ServicePulse API server. Check that the backend is running.',
      errors: [],
    };
  }

  return {
    message: error?.message || fallbackMessage,
    errors: [],
  };
}

export default api;
