import axios from 'axios';
import { useAuthStore } from '../store/auth.ts';

export const api = axios.create({});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


