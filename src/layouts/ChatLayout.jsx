import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import Sidebar from '../components/Sidebar.jsx'
import { getAllUsers, getMessages } from '../api.js'
import socket from '../socket.js'

const messageKey = (m) =>
  m._id || `${m.sender}|${m.recipient}|${m.content}|${new Date(m.timestamp).getTime()}`

const mergeMessages = (base, extra) => {
  const map = new Map()
  for (const m of base) map.set(messageKey(m), m)
  for (const m of extra) map.set(messageKey(m), m)
  return [...map.values()].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  )
}

export default function ChatLayout() {
  const [meId, setMeId] = useState(() => localStorage.getItem('meId'))
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('meId')))
  const [error, setError] = useState(null)
  const [messages, setMessages] = useState([])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!meId) return
    let cancelled = false

    getAllUsers()
      .then((data) => {
        if (cancelled) return
        const fetchedUsers = data.users || []
        const foundMe = fetchedUsers.find((u) => u._id === meId)

        if (!foundMe) {
          localStorage.removeItem('meId')
          setMeId(null)
          return
        }

        setUsers(fetchedUsers)
        setError(null)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err.message || "Serverga ulanib bo'lmadi")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [meId, reloadKey])

  const retryLoad = () => {
    setLoading(true)
    setError(null)
    setReloadKey((k) => k + 1)
  }

  const me = users.find((u) => u._id === meId)
  const friends = users.filter((u) => u._id !== meId)

  // user tasdiqlangach socket'ni uning id'si bilan ulaymiz
  useEffect(() => {
    if (!me?._id) return
    let cancelled = false

    // sahifa yangilanganda eski xabarlarni bazadan yuklaymiz
    getMessages(me._id)
      .then((data) => {
        if (cancelled) return
        setMessages((prev) => mergeMessages(prev, data.messages || []))
      })
      .catch(() => {})

    socket.auth = { userId: me._id }
    socket.connect()

    const onMessage = (message) => {
      setMessages((prev) => mergeMessages(prev, [message]))
    }

    socket.on('message', onMessage)
    return () => {
      cancelled = true
      socket.off('message', onMessage)
      socket.disconnect()
    }
  }, [me?._id])

  const logout = () => {
    localStorage.removeItem('meId')
    socket.disconnect()
    setMessages([])
    setMeId(null)
  }

  if (!meId) {
    return <Navigate to="/login" replace />
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-base-200">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-base-200 p-4">
        <div className="card w-full max-w-sm bg-base-100 shadow-xl">
          <div className="card-body items-center gap-4 text-center">
            <p className="font-medium text-error">{error}</p>
            <div className="flex gap-2">
              <button onClick={retryLoad} className="btn btn-primary btn-sm">
                Qayta urinish
              </button>
              <button onClick={logout} className="btn btn-ghost btn-sm">
                Chiqish
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!me) {
    return null
  }

  return (
    <div className="flex h-screen bg-base-200">
      {/* Sidebar — 30% */}
      <aside className="w-[30%] min-w-64 border-r border-base-300 bg-base-100">
        <Sidebar friends={friends} loading={loading} error={error} me={me} onLogout={logout} />
      </aside>

      {/* Outlet zona — qolgan 70% */}
      <main className="flex-1 min-w-0">
        <Outlet context={{ friends, me, messages }} />
      </main>
    </div>
  )
}
