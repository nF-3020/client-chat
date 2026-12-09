import { useEffect, useState } from 'react'
import { useParams, useOutletContext } from 'react-router'
import { Send } from 'lucide-react'
import { Avatar } from '../components/Sidebar.jsx'
import socket from '../socket.js'

export default function ChatPage() {
  const { id } = useParams()
  const { friends } = useOutletContext()
  const friend = friends.find((f) => f._id === id)
  const [text, setText] = useState('')

  // Backenddan kelgan xabarlarni console'ga chiqarish
  useEffect(() => {
    const onMessage = (data) => {
      console.log('Yangi xabar keldi:', data)
      // music
    }

    socket.on('message', onMessage)
    return () => socket.off('message', onMessage)
  }, [])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!text.trim()) return

    socket.emit('message', {
      recipient: id,
      content: text,
      timestamp: new Date(),
    })
    setText('')
  }

  if (!friend) {
    return (
      <div className="flex h-full items-center justify-center">
        <span className="loading loading-spinner" />
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-base-300 bg-base-100 p-4">
        <Avatar user={friend} size="w-10" />
        <div>
          <p className="font-semibold">
            {friend.name} {friend.surname}
          </p>
          <p className="text-sm opacity-60">@{friend.username}</p>
        </div>
      </div>

      {/* Xabarlar */}
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-center opacity-50">Hozircha xabarlar yo'q</p>
      </div>

      {/* Input */}
      <form
        onSubmit={sendMessage}
        className="flex gap-2 border-t border-base-300 bg-base-100 p-4"
      >
        <input
          type="text"
          placeholder="Xabar yozing..."
          className="input flex-1"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn btn-primary btn-square">
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}
