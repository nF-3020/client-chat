import { AtSign, Cake, Crown, Info, Mail, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react'
import Modal from './Modal.jsx'
import { Avatar } from './Sidebar.jsx'

const formatDate = (date) =>
  new Date(date).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })

function InfoRow({ icon: Icon, value, label }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-4 rounded-xl px-3 py-2 hover:bg-base-200">
      <Icon size={20} className="mt-1 shrink-0 opacity-50" />
      <div className="min-w-0">
        <p className="break-words">{value}</p>
        <p className="text-xs opacity-50">{label}</p>
      </div>
    </div>
  )
}

/**
 * Telegram'dagi "Foydalanuvchi haqida" oynasi.
 */
export default function UserProfileModal({ user, open, onClose }) {
  if (!user) return null

  const fullName = `${user.name} ${user.surname || ''}`.trim()

  return (
    <Modal open={open} onClose={onClose}>
      {/* Yuqori qism — rangli fon, katta avatar */}
      <div className="relative flex flex-col items-center gap-2 bg-gradient-to-b from-primary to-primary/70 px-4 pt-8 pb-5 text-primary-content">
        <button
          onClick={onClose}
          className="btn btn-ghost btn-circle btn-sm absolute top-2 right-2 text-primary-content"
          aria-label="Yopish"
        >
          <X size={18} />
        </button>
        <div className="rounded-full ring-4 ring-primary-content/30">
          <Avatar user={user} size="w-24 text-3xl" />
        </div>
        <div className="text-center">
          <p className="flex items-center justify-center gap-1 text-xl font-semibold">
            {fullName}
            {user.role === 'owner' && <Crown size={18} aria-label="Bosh admin" />}
            {user.role === 'admin' && <ShieldCheck size={18} aria-label="Admin" />}
          </p>
          <p className="text-sm opacity-80">@{user.username}</p>
        </div>
      </div>

      {/* Ma'lumotlar */}
      <div className="flex flex-col gap-1 p-3">
        <InfoRow icon={Info} value={user.description} label="Bio" />
        <InfoRow icon={AtSign} value={`@${user.username}`} label="Username" />
        <InfoRow icon={Mail} value={user.email} label="Email" />
        <InfoRow icon={Phone} value={user.phone} label="Telefon" />
        <InfoRow
          icon={Cake}
          value={user.dateBirth ? formatDate(user.dateBirth) : user.age ? `${user.age} yosh` : null}
          label="Tug'ilgan kun"
        />
      </div>

      <div className="border-t border-base-300 p-3">
        <button onClick={onClose} className="btn btn-primary btn-block">
          <MessageCircle size={18} /> Xabar yozish
        </button>
      </div>
    </Modal>
  )
}
