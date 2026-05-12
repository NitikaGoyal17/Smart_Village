export function getCurrentUser() {
  const user = localStorage.getItem('svd_user');
  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch (error) {
    return null;
  }
}

export function saveAuth(authData) {
  localStorage.setItem('svd_token', authData.token);
  localStorage.setItem('svd_user', JSON.stringify(authData.user));
}

export function clearAuth(redirectToLogin = false) {
  localStorage.removeItem('svd_token');
  localStorage.removeItem('svd_user');

  if (redirectToLogin && typeof window !== 'undefined') {
    window.location.replace('/login');
  }
}

export function isLoggedIn() {
  return Boolean(localStorage.getItem('svd_token') && getCurrentUser());
}
