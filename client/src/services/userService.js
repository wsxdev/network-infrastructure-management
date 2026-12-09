import { api } from './api';

export async function getUsers() {
  const response = await api.get('/users');
  return response.data.data.users;
}

export async function createUser({ name, email, role }) {
  const response = await api.post('/users', {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    role
  });
  return response.data;
}
