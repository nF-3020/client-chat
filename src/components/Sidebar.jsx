import { useState } from 'react'
import { NavLink } from 'react-router'
import { Search, MessageCircle, LogOut, ShieldCheck } from 'lucide-react'

export function Avatar({ user, size = 'w-12' }) {
  const image = user.avatar?.[0]
  const initials = `${user.name?.[0] || ''}${user.surname?.[0] || ''}`.toUpperCase()

  if (image) {
    return (
      <div className="avatar">
        <div className={`${size} rounded-full`}>
          <img src={image} alt={user.name} />
        </div>
      </div>
    )
  }

  return (
    <div className="avatar avatar-placeholder">
      <div className={`${size} rounded-full bg-primary text-primary-content`}>
        <span>{initials}</span>
      </div>
    </div>
  )
}

export default function Sidebar({ friends, loading, error, me, onLogout }) {
  const [search, setSearch] = useState('')

  const filtered = friends.filter((friend) =>
    `${friend.name} ${friend.surname || ''} ${friend.username}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 p-4 text-xl font-bold">
        <MessageCircle className="text-primary" /> Chat
      </div>

      <div className="px-4 pb-3">
        <label className="input w-full">
          <Search size={16} className="opacity-50" />
          <input
            type="search"
            placeholder="Qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>

      <ul className="flex-1 overflow-y-auto px-2">
        {loading && (
          <li className="flex justify-center p-6">
            <span className="loading loading-spinner" />
          </li>
        )}

        {error && <li className="p-4 text-center text-error">{error}</li>}

        {!loading && !error && filtered.length === 0 && (
          <li className="p-4 text-center opacity-60">Do'stlar topilmadi</li>
        )}

        {filtered.map((friend) => (
          <li key={friend._id}>
            <NavLink
              to={`/chat/${friend._id}`}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-box p-3 transition-colors ${
                  isActive ? 'bg-primary/10' : 'hover:bg-base-200'
                }`
              }
            >
              <Avatar user={friend} />
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {friend.name} {friend.surname}
                </p>
                <p className="truncate text-sm opacity-60">@{friend.username}</p>
              </div>
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Hozirgi user */}
      <div className="flex items-center gap-3 border-t border-base-300 p-3">
        <Avatar user={me} size="w-10" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">
            {me.name} {me.surname}
          </p>
          <p className="truncate text-sm opacity-60">Siz</p>
        </div>
        {['admin', 'owner'].includes(me.role) && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `btn btn-square btn-sm ${isActive ? 'btn-primary' : 'btn-ghost'}`
            }
            title="Admin panel"
          >
            <ShieldCheck size={18} />
          </NavLink>
        )}
        <button onClick={onLogout} className="btn btn-ghost btn-square btn-sm" title="Chiqish">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  )
}
