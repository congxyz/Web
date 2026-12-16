export const GeminiAPIKey = "";

const isExpressOrigin =
  typeof window !== 'undefined' &&
  window.location &&
  window.location.protocol.startsWith('http') &&
  (window.location.port === '3000' || window.location.port === '');

export const API_BASE_URL = isExpressOrigin ? '/api' : 'http://localhost:3000/api';

const TOKEN_KEY = 'ctt_jwt_token';
const USER_KEY = 'ctt_auth_user';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY) || '';
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setAuthSession({ token, user }, remember = true) {
  clearAuthSession();
  const storage = remember ? localStorage : sessionStorage;
  if (token) storage.setItem(TOKEN_KEY, token);
  if (user) storage.setItem(USER_KEY, JSON.stringify(user));
}

export function updateStoredUser(user) {
  if (!user) return;
  if (localStorage.getItem(TOKEN_KEY)) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } else if (sessionStorage.getItem(TOKEN_KEY)) {
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
}

export function buildQueryString(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      if (value.length > 0) qs.set(key, value.join(','));
    } else {
      qs.set(key, String(value));
    }
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, auth = false, headers = {} } = options;
  const reqHeaders = { ...headers };

  if (body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const token = getToken();
  if (token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  } else if (auth) {
    const err = new Error('Vui lòng đăng nhập để tiếp tục.');
    err.status = 401;
    err.code = 'UNAUTHORIZED';
    throw err;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (_networkErr) {
    const err = new Error('Không thể kết nối đến máy chủ Backend (http://localhost:3000). Vui lòng kiểm tra server đã chạy chưa.');
    err.status = 0;
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && (data.code === 'TOKEN_EXPIRED' || data.code === 'INVALID_TOKEN')) {
      clearAuthSession();
    }
    const err = new Error(data.message || `Lỗi máy chủ (${response.status})`);
    err.status = response.status;
    err.code = data.code || 'API_ERROR';
    err.details = data.details;
    throw err;
  }

  return data;
}
