import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Response interceptor — auto-refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const { data } = await api.post('/auth/refresh');
        const { token } = data.data;
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        original.headers['Authorization'] = `Bearer ${token}`;
        // Update zustand store token
        const { default: useAuthStore } = await import('../store/authStore');
        useAuthStore.getState().setToken(token);
        return api(original);
      } catch {
        const { default: useAuthStore } = await import('../store/authStore');
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(error);
  }
);

export default api;
