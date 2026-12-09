import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Sidebar from '../components/Sidebar.jsx'

const API_URL = 'http://localhost:5000'

export default function ChatLayout() {
  const [friends, setFriends] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`${API_URL}/users/getAll`)
      .then((res) => res.json())
      .then((data) => setFriends(data.users || []))
      .catch(() => setError("Serverga ulanib bo'lmadi"))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="flex h-screen bg-base-200">
      {/* Sidebar — 30% */}
      <aside className="w-[30%] min-w-64 border-r border-base-300 bg-base-100">
        <Sidebar friends={friends} loading={loading} error={error} />
      </aside>

      {/* Outlet zona — qolgan 70% */}
      <main className="flex-1 min-w-0">
        <Outlet context={{ friends }} />
      </main>
    </div>
  )
}
