import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { AtSign, Mail, User, UserPlus } from 'lucide-react'
import AuthCard, { PasswordInput } from '../components/AuthCard.jsx'
import { registerUser } from '../api.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    surname: '',
    username: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const updateField = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    const name = form.name.trim()
    const surname = form.surname.trim()
    const username = form.username.trim()
    const email = form.email.trim().toLowerCase()
    const password = form.password

    if (!name || !username || !email || !password) {
      setError("Barcha majburiy maydonlarni to'ldiring")
      return
    }
    if (/\s/.test(username)) {
      setError("Username bo'sh joylarsiz bo'lishi kerak")
      return
    }
    if (!EMAIL_REGEX.test(email)) {
      setError("Email formati noto'g'ri")
      return
    }
    if (password.length < 4) {
      setError("Parol kamida 4 ta belgidan iborat bo'lishi kerak")
      return
    }

    setLoading(true)
    try {
      const data = await registerUser({
        name,
        ...(surname ? { surname } : {}),
        username,
        email,
        password,
      })
      if (!data.user?._id) {
        throw new Error("Foydalanuvchi ma'lumotlari qaytmadi")
      }
      localStorage.setItem('meId', data.user._id)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || "Ro'yxatdan o'tishda xatolik yuz berdi")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      title="Ro'yxatdan o'tish"
      subtitle="Yangi hisob yaratib chatga qo'shiling"
      error={error}
      footer={
        <>
          Allaqachon hisobingiz bormi?{' '}
          <Link to="/login" className="link link-primary font-semibold">
            Kirish
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium">Ism *</span>
            <label className="input w-full">
              <User size={16} className="opacity-50" />
              <input
                type="text"
                placeholder="Ali"
                autoComplete="given-name"
                value={form.name}
                onChange={updateField('name')}
                required
              />
            </label>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium">Familiya</span>
            <label className="input w-full">
              <User size={16} className="opacity-50" />
              <input
                type="text"
                placeholder="Valiyev"
                autoComplete="family-name"
                value={form.surname}
                onChange={updateField('surname')}
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Username *</span>
          <label className="input w-full">
            <AtSign size={16} className="opacity-50" />
            <input
              type="text"
              placeholder="alivaliyev"
              autoComplete="username"
              value={form.username}
              onChange={updateField('username')}
              required
            />
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Email *</span>
          <label className="input w-full">
            <Mail size={16} className="opacity-50" />
            <input
              type="email"
              placeholder="ali@example.com"
              autoComplete="email"
              value={form.email}
              onChange={updateField('email')}
              required
            />
          </label>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Parol *</span>
          <PasswordInput
            value={form.password}
            onChange={updateField('password')}
            placeholder="Kamida 4 ta belgi"
            autoComplete="new-password"
          />
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary mt-2 w-full">
          {loading ? (
            <span className="loading loading-spinner loading-sm" />
          ) : (
            <UserPlus size={18} />
          )}
          Ro'yxatdan o'tish
        </button>
      </form>
    </AuthCard>
  )
}
