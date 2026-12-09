import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';
import api, { setToken } from './api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.post('/api/auth/refresh', {}, { withCredentials: true })
      .then(({ data }) => { setToken(data.accessToken); setUser(data.user); })
      .catch(() => {}).finally(() => setLoading(false));
    const out = () => setUser(null);
    window.addEventListener('auth:logout', out);
    return () => window.removeEventListener('auth:logout', out);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.accessToken); setUser(data.user);
  };
  const logout = async () => { await api.post('/auth/logout').catch(() => {}); setToken(null); setUser(null); };
  const can = (...roles) => !!user && roles.includes(user.role);

  return <Ctx.Provider value={{ user, loading, login, logout, can }}>{children}</Ctx.Provider>;
}
