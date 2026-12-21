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

export const getMessages = (userId) => request(`/users/messages/${userId}`)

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
