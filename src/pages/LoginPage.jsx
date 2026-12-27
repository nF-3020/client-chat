import { useState } from 'react'
import { useNavigate } from 'react-router'
import { API_URL } from '../socket.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const login = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.message)
        return
      }

      localStorage.setItem('user', JSON.stringify(data.user))
      navigate('/')
    } catch {
      setError("Serverga ulanib bo'lmadi")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-base-200 p-4">
      <form onSubmit={login} className="flex w-full max-w-sm flex-col gap-3 rounded-box bg-base-100 p-6">
        <h1 className="text-xl font-bold">Kirish</h1>

        <input
          type="text"
          placeholder="Email yoki username"
          autoComplete="username"
          className="input w-full"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Parol"
          autoComplete="current-password"
          className="input w-full"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="text-sm text-error">{error}</p>}

        <button className="btn btn-primary" disabled={loading}>
          Kirish
        </button>
      </form>
    </div>
  )
}
