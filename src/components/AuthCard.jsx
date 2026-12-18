import { useState } from 'react'
import { Navigate } from 'react-router'
import { AlertCircle, Eye, EyeOff, Lock, MessageCircle } from 'lucide-react'

/**
 * Login va Register sahifalari uchun umumiy karta konteyneri.
 */
export default function AuthCard({ title, subtitle, error, footer, children }) {
  if (localStorage.getItem('meId')) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-200 p-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body gap-4">
          <div className="flex flex-col items-center gap-1 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <MessageCircle size={28} />
            </div>
            <h1 className="text-2xl font-bold">{title}</h1>
            {subtitle && <p className="text-sm opacity-60">{subtitle}</p>}
          </div>

          {error && (
            <div role="alert" className="alert alert-error text-sm">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {children}

          {footer && <div className="pt-2 text-center text-sm">{footer}</div>}
        </div>
      </div>
    </div>
  )
}

export function PasswordInput({
  value,
  onChange,
  placeholder = 'Parolni kiriting',
  autoComplete = 'current-password',
}) {
  const [show, setShow] = useState(false)

  return (
    <div className="input w-full">
      <Lock size={16} className="opacity-50" />
      <input
        type={show ? 'text' : 'password'}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        required
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        className="btn btn-ghost btn-xs btn-square"
        aria-label={show ? 'Parolni yashirish' : "Parolni ko'rsatish"}
      >
        {show ? <EyeOff size={15} /> : <Eye size={15} />}
      </button>
    </div>
  )
}
