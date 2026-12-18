import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { LogIn, Mail } from 'lucide-react'
import AuthCard, { PasswordInput } from '../components/AuthCard.jsx'
import { loginUser } from '../api.js'

export default function LoginPage() {
  const navigate = useNavigate()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const trimmedIdentifier = identifier.trim()
    if (!trimmedIdentifier || !password) {
      setError('Email (yoki username) va parolni kiriting')
      return
    }

    setLoading(true)
    try {
      const data = await loginUser({ email: trimmedIdentifier, password })
      if (!data.user?._id) {
        throw new Error("Foydalanuvchi ma'lumotlari topilmadi")
      }
      localStorage.setItem('meId', data.user._id)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Kirishda xatolik yuz berdi')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Tizimga kirish"
      subtitle="Chatni davom ettirish uchun hisobingizga kiring"
      error={error}
      footer={
        <>
          Hisobingiz yo'qmi?{' '}
          <Link to="/register" className="link link-primary font-semibold">
            Ro'yxatdan o'tish
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Email yoki username</span>
          <label className="input w-full">
            <Mail size={16} className="opacity-50" />
            <input
              type="text"
              placeholder="email@example.com yoki username"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Parol</span>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary mt-2 w-full">
          {loading ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <LogIn size={18} />
          )}
          Kirish
        </button>
      </form>
    </AuthCard>
  )
}
