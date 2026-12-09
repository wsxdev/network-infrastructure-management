import axios from 'axios';

let getAccessToken = () => null;

/**
 * Registra el lector del Access Token almacenado exclusivamente en memoria JS.
 * @param {() => string | null} getter
 */
export function setAccessTokenGetter(getter) {
  getAccessToken = typeof getter === 'function' ? getter : () => null;
}

/**
 * Cliente HTTP Axios para comunicación con la API del backend NetMonitor.
 */
export const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
