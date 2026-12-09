import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });
let token = null;
export const setToken = (t) => { token = t; };

api.interceptors.request.use((cfg) => { if (token) cfg.headers.Authorization = `Bearer ${token}`; return cfg; });

// On 401, try one silent refresh, then retry the original request
api.interceptors.response.use((r) => r, async (err) => {
  const orig = err.config;
  if (err.response?.status === 401 && !orig._retry && !orig.url.includes('/auth/')) {
    orig._retry = true;
    try {
      const { data } = await axios.post('/api/auth/refresh', {}, { withCredentials: true });
      setToken(data.accessToken);
      orig.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(orig);
    } catch { setToken(null); window.dispatchEvent(new Event('auth:logout')); }
  }
  return Promise.reject(err);
});
export const errMsg = (e) => e.response?.data?.message || 'Something went wrong. Try again.';
export default api;
