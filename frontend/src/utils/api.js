const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('svd_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data.message || `API Error: ${response.status}`;

    if (
      response.status === 401 ||
      /user no longer exists|token expired|invalid token|unauthorized/i.test(message)
    ) {
      localStorage.removeItem('svd_token');
      localStorage.removeItem('svd_user');

      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    throw new Error(message);
  }

  return data;
}

export { API_URL };
