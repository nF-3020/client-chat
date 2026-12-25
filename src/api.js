export const API_URL = import.meta.env.VITE_API_URL || 'https://chat-telegram-production.up.railway.app'

async function request(path, options = {}) {
  const { headers, ...restOptions } = options

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...restOptions,
      headers: {
        'Content-Type': 'application/json',
        ...headers,
      },
    })
  } catch {
    throw new Error("Serverga ulanib bo'lmadi")
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.message || `So'rovda xatolik (${response.status})`)
  }

  return data
}

export const getAllUsers = () => request('/users/getAll')

// Admin so'rovlari — server admin'ni 'x-user-id' orqali tekshiradi
const adminRequest = (path, options = {}) =>
  request(`/admin${path}`, {
    ...options,
    headers: { 'x-user-id': localStorage.getItem('meId') || '' },
  })

export const getAdminStats = () => adminRequest('/stats')

export const getAdminUsers = () => adminRequest('/users')

export const setUserRole = (userId, role) =>
  adminRequest(`/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })

export const deleteUser = (userId) =>
  adminRequest(`/users/${userId}`, { method: 'DELETE' })

export const loginUser = (credentials) =>
  request('/users/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })

export const registerUser = (payload) =>
  request('/users/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
