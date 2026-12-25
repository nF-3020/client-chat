import { useCallback, useEffect, useState } from 'react'
import { Navigate, useOutletContext } from 'react-router'
import {
  Crown,
  MessageSquare,
  MessageSquareX,
  MessagesSquare,
  Search,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Users,
} from 'lucide-react'
import { Avatar } from '../components/Sidebar.jsx'
import Modal from '../components/Modal.jsx'
import { deleteUser, getAdminStats, getAdminUsers, setUserRole } from '../api.js'

const ROLE_BADGE = {
  owner: { label: 'bosh admin', className: 'badge-warning' },
  admin: { label: 'admin', className: 'badge-primary' },
  user: { label: 'user', className: 'badge-ghost' },
}

function StatCard({ icon: Icon, label, value, tone = 'primary' }) {
  const tones = {
    primary: 'bg-primary/10 text-primary',
    error: 'bg-error/10 text-error',
    success: 'bg-success/10 text-success',
    warning: 'bg-warning/15 text-warning',
  }
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-base-100 p-4 shadow-sm">
      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={22} />
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold">{value ?? '—'}</p>
        <p className="truncate text-sm opacity-60">{label}</p>
      </div>
    </div>
  )
}

function StatGroup({ title, children }) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-semibold tracking-wide uppercase opacity-60">{title}</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{children}</div>
    </div>
  )
}

export default function AdminPage() {
  const { me, reloadUsers } = useOutletContext()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  const load = useCallback(async () => {
    try {
      const [statsData, usersData] = await Promise.all([getAdminStats(), getAdminUsers()])
      setStats(statsData)
      setUsers(usersData.users || [])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const isOwner = me.role === 'owner'
  const isAdmin = isOwner || me.role === 'admin'

  useEffect(() => {
    if (isAdmin) load()
  }, [isAdmin, load])

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  const toggleRole = async (user) => {
    setBusyId(user._id)
    try {
      await setUserRole(user._id, user.role === 'admin' ? 'user' : 'admin')
      await load()
      reloadUsers()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const confirmDelete = async () => {
    const user = toDelete
    setToDelete(null)
    setBusyId(user._id)
    try {
      await deleteUser(user._id)
      await load()
      reloadUsers()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  const filtered = users.filter((u) =>
    `${u.name} ${u.surname || ''} ${u.username} ${u.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="h-full overflow-y-auto bg-base-200">
      <div className="mx-auto flex max-w-5xl flex-col gap-5 p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="text-primary" />
          <h1 className="text-2xl font-bold">Admin panel</h1>
        </div>

        {error && (
          <div role="alert" className="alert alert-error text-sm">
            {error}
          </div>
        )}

        {/* Statistika */}
        <StatGroup title="Xabarlar">
          <StatCard icon={MessagesSquare} label="Barcha xabarlar" value={stats?.messages.total} />
          <StatCard
            icon={MessageSquare}
            label="Bugungi xabarlar"
            value={stats?.messages.today}
            tone="success"
          />
          <StatCard
            icon={MessageSquareX}
            label="O'chirilgan xabarlar"
            value={stats?.messages.deleted}
            tone="error"
          />
        </StatGroup>

        <StatGroup title="Foydalanuvchilar">
          <StatCard icon={Users} label="Jami foydalanuvchilar" value={stats?.users.total} />
          <StatCard icon={Crown} label="Bosh admin" value={stats?.users.owners} tone="warning" />
          <StatCard icon={ShieldCheck} label="Oddiy adminlar" value={stats?.users.admins} />
        </StatGroup>

        {/* Foydalanuvchilar */}
        <div className="rounded-2xl bg-base-100 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <h2 className="text-lg font-semibold">Foydalanuvchilar</h2>
            <label className="input input-sm w-full sm:w-64">
              <Search size={14} className="opacity-50" />
              <input
                type="search"
                placeholder="Ism, username yoki email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>

          {loading ? (
            <div className="flex justify-center p-8">
              <span className="loading loading-spinner" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Foydalanuvchi</th>
                    <th>Email</th>
                    <th className="text-center">Xabarlar</th>
                    <th>Rol</th>
                    <th className="text-right">Amallar</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user) => {
                    const isMe = user._id === me._id
                    const userIsAdmin = user.role === 'admin'
                    const busy = busyId === user._id
                    const badge = ROLE_BADGE[user.role] || ROLE_BADGE.user
                    // rolni faqat bosh admin o'zgartiradi, bosh admin'ning o'zinikini emas
                    const canChangeRole = isOwner && user.role !== 'owner'
                    // admin — faqat userlarni, bosh admin — userlar va adminlarni o'chiradi
                    const canDelete =
                      !isMe && (user.role === 'user' || (userIsAdmin && isOwner))

                    return (
                      <tr key={user._id} className="hover:bg-base-200/50">
                        <td>
                          <div className="flex items-center gap-3">
                            <Avatar user={user} size="w-9" />
                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {user.name} {user.surname} {isMe && <span className="opacity-50">(siz)</span>}
                              </p>
                              <p className="truncate text-xs opacity-60">@{user.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="max-w-48 truncate">{user.email}</td>
                        <td className="text-center">{user.messageCount}</td>
                        <td>
                          <span className={`badge badge-sm whitespace-nowrap ${badge.className}`}>
                            {user.role === 'owner' && <Crown size={12} />}
                            {badge.label}
                          </span>
                        </td>
                        <td>
                          <div className="flex justify-end gap-1">
                            {isOwner && (
                              <button
                                onClick={() => toggleRole(user)}
                                disabled={!canChangeRole || busy}
                                className="btn btn-ghost btn-sm"
                                title={userIsAdmin ? 'Adminlikdan olish' : 'Admin qilish'}
                              >
                                {userIsAdmin ? <ShieldOff size={16} /> : <ShieldCheck size={16} />}
                              </button>
                            )}
                            <button
                              onClick={() => setToDelete(user)}
                              disabled={!canDelete || busy}
                              className="btn btn-ghost btn-sm text-error"
                              title="O'chirish"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center opacity-60">
                        Hech kim topilmadi
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* O'chirishni tasdiqlash oynasi */}
      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Foydalanuvchini o'chirish">
        <div className="flex flex-col gap-4 px-4 pb-4">
          <p className="text-sm opacity-80">
            <b>
              {toDelete?.name} {toDelete?.surname}
            </b>{' '}
            (@{toDelete?.username}) butunlay o'chiriladi. Buni qaytarib bo'lmaydi.
          </p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setToDelete(null)} className="btn btn-ghost btn-sm">
              Bekor qilish
            </button>
            <button onClick={confirmDelete} className="btn btn-error btn-sm">
              O'chirish
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
