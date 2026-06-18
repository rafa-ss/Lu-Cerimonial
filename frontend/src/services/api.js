import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor to inject authorization token
api.interceptors.request.use(
  async (config) => {
    let token = null;

    // 1. Check if there's a real Supabase session or mock session in localStorage
    const mockSession = localStorage.getItem('mock_session');
    if (mockSession) {
      try {
        const parsed = JSON.parse(mockSession);
        token = parsed.access_token;
      } catch (e) {
        // ignore
      }
    } else {
      // Look for real Supabase keys in localStorage
      const supabaseProject = import.meta.env.VITE_SUPABASE_URL 
        ? import.meta.env.VITE_SUPABASE_URL.split('//')[1].split('.')[0] 
        : '';
      
      const sbKey = `sb-${supabaseProject}-auth-token`;
      const sbSession = localStorage.getItem(sbKey);
      if (sbSession) {
        try {
          const parsed = JSON.parse(sbSession);
          token = parsed.access_token;
        } catch (e) {
          // ignore
        }
      }
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
