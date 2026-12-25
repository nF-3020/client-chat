import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import Sidebar from '../components/Sidebar.jsx'
import { getAllUsers } from '../api.js'
import socket from '../socket.js'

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

    // server xabarni hammaga yuboradi — faqat menga tegishlilarini olamiz
    const isMine = (m) =>
      m?._id && (m.sender === me._id || m.recipient === me._id)

    // bir xil xabar ikki marta qo'shilmasligi uchun _id bo'yicha tekshiramiz
    const addMessages = (prev, incoming) => {
      const ids = new Set(prev.map((m) => m._id))
      return [...prev, ...incoming.filter((m) => isMine(m) && !ids.has(m._id))].sort(
        (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
      )
    }

    // ulanganda server MongoDB'dagi eski xabarlarni 'history' bilan yuboradi
    const onHistory = (history) => {
      setMessages((prev) => addMessages(prev, history || []))
    }

    // yangi xabar (server uni MongoDB'ga saqlab bo'lgach yuboradi)
    const onMessage = (message) => {
      setMessages((prev) => addMessages(prev, [message]))
    }

    // kimdir xabarni o'chirsa — ro'yxatdan olib tashlaymiz
    const onMessageDeleted = ({ _id }) => {
      setMessages((prev) => prev.filter((m) => m._id !== _id))
    }

    // listener'larni ulanishdan OLDIN qo'yamiz, aks holda 'history' o'tib ketishi mumkin
    socket.on('history', onHistory)
    socket.on('message', onMessage)
    socket.on('message-deleted', onMessageDeleted)

    socket.auth = { userId: me._id }
    socket.connect()

    return () => {
      socket.off('history', onHistory)
      socket.off('message', onMessage)
      socket.off('message-deleted', onMessageDeleted)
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
        <Outlet
          context={{ friends, me, messages, reloadUsers: () => setReloadKey((k) => k + 1) }}
        />
      </main>
    </div>
  )
}
