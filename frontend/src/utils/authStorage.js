const TOKEN_KEY = 'biblioteca.token';
const USER_KEY = 'biblioteca.user';

function readSessionValue(key) {
  const currentValue = sessionStorage.getItem(key);
  if (currentValue !== null) {
    return currentValue;
  }

  const legacyValue = localStorage.getItem(key);
  if (legacyValue !== null) {
    sessionStorage.setItem(key, legacyValue);
    localStorage.removeItem(key);
  }
  return legacyValue;
}

export function readAuthToken() {
  return readSessionValue(TOKEN_KEY);
}

export function readAuthUser() {
  return readSessionValue(USER_KEY);
}

export function saveAuthSession(token, user) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function clearAuthSession() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}
