async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    error.errors = data.errors;
    throw error;
  }
  return data;
}

export const api = {
  me: () => request('/api/auth/me'),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body) =>
    request('/api/auth/admin/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  resetPassword: (body) =>
    request('/api/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  changePassword: (body) =>
    request('/api/auth/change-password', { method: 'POST', body: JSON.stringify(body) }),
  users: () => request('/api/admin/users'),
  createUser: (body) =>
    request('/api/admin/users', { method: 'POST', body: JSON.stringify(body) }),
  setUserPassword: (id, body) =>
    request(`/api/admin/users/${id}/password`, { method: 'PATCH', body: JSON.stringify(body) }),
  requests: () => request('/api/requests'),
  createRequest: (body) =>
    request('/api/requests', { method: 'POST', body: JSON.stringify(body) }),
  requestById: (id) => request(`/api/requests/${id}`),
  cancelRequest: (id) => request(`/api/requests/${id}/cancel`, { method: 'PATCH' }),
  selectOption: (id, optionId) =>
    request(`/api/requests/${id}/select-option`, {
      method: 'POST',
      body: JSON.stringify({ optionId }),
    }),
  createOption: (id, body) =>
    request(`/api/requests/${id}/options`, { method: 'POST', body: JSON.stringify(body) }),
  options: () => request('/api/options'),
  withdrawOption: (id) => request(`/api/options/${id}/withdraw`, { method: 'PATCH' }),
};

export const AMENITIES = [
  'Wi-Fi',
  'full kitchen',
  'laundry in unit',
  'laundry on site',
  'dedicated workspace',
  'parking',
  'pet friendly',
  'gym',
  'pool',
  'air conditioning',
  'utilities included',
];

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function toDateInput(value) {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

export function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return '';
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const nights = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return Number.isFinite(nights) && nights > 0 ? nights : '';
}

export function money(amount, currency = 'USD') {
  if (amount === null || amount === undefined || amount === '') return '—';
  return `${currency} ${Number(amount).toLocaleString()}`;
}
