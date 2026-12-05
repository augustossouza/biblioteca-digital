import api from './api.js';

export async function registerAccount(data) {
  const response = await api.post('/auth/register', data);
  return response.data;
}

export async function loginAccount(data) {
  const response = await api.post('/auth/login', data);
  return response.data;
}
