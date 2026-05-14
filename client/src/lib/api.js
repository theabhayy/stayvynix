import axios from 'axios';
import { searchProperties, getFeaturedProperties, getPropertyById } from './mockData';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 5000,
});

// ─── Mock interceptor (runs when backend is unavailable) ──────────────
const mockResponse = (data) => ({ data: { success: true, data } });

const MOCK_ROUTES = {
  'GET /properties/featured': () => mockResponse(getFeaturedProperties()),
  'GET /properties': (params) => mockResponse({
    properties: searchProperties(params?.search || '', params),
    pagination: { total: searchProperties(params?.search || '', params).length, page: 1, pages: 1 },
  }),
};

api.interceptors.request.use((config) => config);

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const { config } = error;
    if (!config) return Promise.reject(error);

    const method = config.method?.toUpperCase();
    const url = config.url?.replace('/api', '') || '';
    const params = config.params || {};

    // Property routes — always use mock if backend fails
    if (method === 'GET' && url.startsWith('/properties')) {
      const isFeatured = url === '/properties/featured';
      const isById = url.match(/^\/properties\/[^/]+$/);
      const id = isById ? url.split('/')[2] : null;

      if (isFeatured) return mockResponse(getFeaturedProperties());
      if (isById) {
        const prop = getPropertyById(id);
        return prop ? mockResponse(prop) : Promise.reject(error);
      }
      return mockResponse({
        properties: searchProperties(params.search || '', params),
        pagination: { total: searchProperties(params.search || '', params).length, page: 1, pages: 1 },
      });
    }

    // Auth — mock for demo mode
    if (method === 'POST' && url === '/auth/login') {
      const { email, password } = JSON.parse(config.data || '{}');
      const stored = JSON.parse(localStorage.getItem('mock_users') || '[]');
      const user = stored.find(u => u.email === email && u.password === password);
      if (user) {
        const token = btoa(JSON.stringify({ id: user._id, role: user.role }));
        return mockResponse({ user, accessToken: token });
      }
      return Promise.reject({ response: { data: { message: 'Invalid email or password' } } });
    }

    if (method === 'POST' && url === '/auth/register') {
      const body = JSON.parse(config.data || '{}');
      const stored = JSON.parse(localStorage.getItem('mock_users') || '[]');
      if (stored.find(u => u.email === body.email)) {
        return Promise.reject({ response: { data: { message: 'Email already registered' } } });
      }
      const newUser = {
        _id: 'u_' + Date.now(), name: body.name, email: body.email,
        password: body.password, role: body.role || 'guest',
        loyaltyTier: 'Explorer', wishlist: [], createdAt: new Date().toISOString(),
      };
      stored.push(newUser);
      localStorage.setItem('mock_users', JSON.stringify(stored));
      const token = btoa(JSON.stringify({ id: newUser._id, role: newUser.role }));
      const { password: _, ...safeUser } = newUser;
      return mockResponse({ user: safeUser, accessToken: token });
    }

    if (method === 'POST' && url === '/auth/logout') return { data: { success: true } };
    if (url === '/users/notifications') return mockResponse({ notifications: [], unreadCount: 0 });
    if (url.startsWith('/users/wishlist')) return { data: { success: true } };

    return Promise.reject(error);
  }
);

export default api;
