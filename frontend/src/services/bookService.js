import api from './api.js';

export async function listBooks(query = '') {
  const response = await api.get('/api/books', {
    params: query.trim() ? { q: query.trim() } : {},
  });
  return response.data;
}

export async function createBook(data) {
  const response = await api.post('/api/books', data);
  return response.data;
}

export async function updateBook(id, data) {
  const response = await api.put(`/api/books/${id}`, data);
  return response.data;
}

export async function deleteBook(id) {
  await api.delete(`/api/books/${id}`);
}
