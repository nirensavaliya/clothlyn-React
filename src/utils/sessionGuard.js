import axios from 'axios';
import { getAuthToken } from './authToken';

const API_BASE = String(process.env.REACT_APP_BASE_URL || '').replace(/\/+$/, '');

const SESSION_ENDED = /session expired|invalid token|token has been invalidated|token expired|access denied\. no token/i;

function loginPath() {
  const path = window.location.pathname || '';
  let role = null;
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    role = user?.accountRole || user?.role || null;
  } catch (e) {}
  if (role === 'superadmin' || path.startsWith('/super-admin')) return '/super-admin/login';
  if (role === 'user' || role === 'employee' || path.startsWith('/user')) return '/user/login';
  return '/admin/login';
}

export function redirectToLogin() {
  const path = window.location.pathname || '';
  if (path.endsWith('/login') || window.__sitaramLoginRedirect) return;
  window.__sitaramLoginRedirect = true;
  const to = loginPath();
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.replace(to);
}

function onResponseError(error) {
  const status = error?.response?.status;
  const message = String(error?.response?.data?.message || '');
  if (status === 401 && SESSION_ENDED.test(message)) {
    redirectToLogin();
  } else if (status === 403 && ['MOBILE_WEB_BLOCKED', 'MOBILE_DEVICE_NOT_ALLOWED'].includes(error?.response?.data?.code) && getAuthToken()) {
    // A phone browser that is not allowed for this company: log out and say why.
    try {
      sessionStorage.setItem('loginNotice', message);
    } catch (e) {}
    redirectToLogin();
  } else if (status === 403 && error?.response?.data?.code === 'CLIENT_INACTIVE') {
    // The super admin deactivated this company (or its demo days ran out): log out now.
    try {
      sessionStorage.setItem('loginNotice', message || 'This company account is not active. Please contact Clothlyn.');
    } catch (e) {}
    redirectToLogin();
  }
  return Promise.reject(error);
}

// Some calls (doracut, rc-process lot details, …) were written without a token. The Postgres
// server checks the login on every client API, so send the token on every call to our own API
// that does not set one itself.
function deviceId() {
  try {
    let id = localStorage.getItem('clothlynDeviceId');
    if (!id) {
      id = (window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`).replace(/[^A-Za-z0-9_-]/g, '');
      localStorage.setItem('clothlynDeviceId', id);
    }
    return id;
  } catch (e) {
    return '';
  }
}

function addToken(config) {
  const url = `${config.baseURL || ''}${config.url || ''}`;
  const ours = API_BASE ? url.startsWith(API_BASE) : url.startsWith('/api');
  const headers = config.headers || {};
  const hasAuth = typeof headers.get === 'function' ? headers.get('Authorization') : headers.Authorization;
  const token = getAuthToken();
  // which browser this is: a client that allows the website on a few phones counts these
  if (ours) {
    const id = deviceId();
    if (id) {
      if (typeof headers.set === 'function') headers.set('x-device-id', id);
      else config.headers = { ...(config.headers || {}), 'x-device-id': id };
    }
  }
  if (ours && token && !hasAuth) {
    if (typeof headers.set === 'function') headers.set('Authorization', `Bearer ${token}`);
    else config.headers = { ...headers, Authorization: `Bearer ${token}` };
  }
  return config;
}

function attach(instance) {
  instance.interceptors.request.use(addToken);
  instance.interceptors.response.use((response) => response, onResponseError);
}

attach(axios);
const originalCreate = axios.create.bind(axios);
axios.create = function createWithSessionGuard(config) {
  const instance = originalCreate(config);
  attach(instance);
  return instance;
};

// A logged-in client user who is just looking at a page makes no calls, so ask the server every
// minute (and when the tab comes back) whether the company is still active. A 403 CLIENT_INACTIVE
// answer logs them out through the interceptor above. Super admin is not checked.
function stillActiveCheck() {
  try {
    const token = getAuthToken();
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const role = user?.accountRole || user?.role;
    if (!token || !role || role === 'superadmin' || (window.location.pathname || '').endsWith('/login')) return;
    if (document.visibilityState === 'hidden') return;
    axios.get(`${API_BASE}/api/app/features`).catch(() => {});
  } catch (e) {}
}
if (typeof window !== 'undefined' && !window.__clothlynActiveCheck) {
  window.__clothlynActiveCheck = setInterval(stillActiveCheck, 60 * 1000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') stillActiveCheck();
  });
}
