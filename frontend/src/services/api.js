// Ushes Rai
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Keep the JWT strictly in memory (never in localStorage)
let memoryToken = null;

export const setAccessToken = (token) => {
  memoryToken = token || null;
};

export const getAccessToken = () => memoryToken;

export const clearAccessToken = () => {
  memoryToken = null;
};

const apiRequest = async (endpoint, options = {}) => {
  const headers = {
    ...(options.headers || {}),
  };

  if (options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  // Attach persistent Authorization header on every request when authenticated
  if (memoryToken) {
    headers.Authorization = `Bearer ${memoryToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include', // sends HttpOnly cookie for session persistence
    });
  } catch (networkError) {
    const error = new Error(
      'Unable to reach the server. Please make sure the backend is running.'
    );
    error.status = 0;
    throw error;
  }

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const error = new Error(
      (data && data.message) || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return data;
};

export const authApi = {
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/auth/me', { method: 'GET' }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};

export const taskApi = {
  getAll: (filter = 'all') => {
    const query =
      filter === 'completed'
        ? '?completed=true'
        : filter === 'pending'
        ? '?completed=false'
        : '';
    return apiRequest(`/tasks${query}`, { method: 'GET' });
  },
  create: (payload) =>
    apiRequest('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  toggleComplete: (id, isCompleted) =>
    apiRequest(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isCompleted }),
    }),
  remove: (id) =>
    apiRequest(`/tasks/${id}`, {
      method: 'DELETE',
    }),
};
