const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

let authToken = null;

export function setAuthToken(token) {
  authToken = token || null;
}

export function getAuthToken() {
  return authToken;
}

export function getStreamUrl() {
  return `${API_BASE}/api/stream`;
}

async function request(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = data?.error || `Request failed with status ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  getStats: () => request('/stats'),
  getOverview: () => request('/overview'),
  register: (payload) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () =>
    request('/auth/logout', {
      method: 'POST',
    }),
  getMe: () => request('/auth/me'),
  bookSeats: (seatCodes) =>
    request('/seats/book', {
      method: 'POST',
      body: JSON.stringify({ seatCodes }),
    }),
  cancelSeats: (seatCodes) =>
    request('/seats/cancel', {
      method: 'POST',
      body: JSON.stringify({ seatCodes }),
    }),
};
