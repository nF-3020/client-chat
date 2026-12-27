import { useEffect, useRef, useState } from 'react'
import { useParams, useOutletContext } from 'react-router'
import { Send } from 'lucide-react'
import { Avatar } from '../components/Sidebar.jsx'
import socket, { API_URL } from '../socket.js'

export default function ChatPage() {
  const { id } = useParams()
  const { friends } = useOutletContext()
  const friend = friends.find((f) => f._id === id)
  const me = JSON.parse(localStorage.getItem('user'))
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([])
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  // Chat ochilganda eski xabarlarni bazadan olish
  useEffect(() => {
    let active = true
    setMessages([])
    setError('')

    fetch(`${API_URL}/messages/${me._id}/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Server xatosi')
        return res.json()
      })
      .then((data) => active && setMessages(data.messages))
      .catch(() => active && setError('Xabarlarni yuklab bo\'lmadi'))

    return () => {
      active = false
    }
  }, [id, me._id])

  // Yangi xabar shu suhbatga tegishli bo'lsa, ro'yxatga qo'shish
  useEffect(() => {
    const onMessage = (data) => {
      const sentByMe = data.sender === me._id && data.recipient === id
      const sentToMe = data.sender === id && data.recipient === me._id

      if (sentByMe || sentToMe) {
        setMessages((old) => [...old, data])
      }
    }

    socket.on('message', onMessage)
    return () => socket.off('message', onMessage)
  }, [id, me._id])

  // Oxirgi xabarga tushish
  useEffect(() => {
    bottomRef.current?.scrollIntoView()
  }, [messages])

  const sendMessage = (e) => {
    e.preventDefault()
    const content = text.trim()
    if (!content) return

    setError('')
    setText('')
    socket.emit('message', { sender: me._id, recipient: id, content }, (res) => {
      if (!res.ok) {
        setError('Xabar saqlanmadi')
        setText(content)
      }
    })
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
        {messages.length === 0 && !error && (
          <p className="text-center opacity-50">Hozircha xabarlar yo'q</p>
        )}

        {messages.map((message) => {
          const mine = message.sender === me._id
          return (
            <div key={message._id} className={`chat ${mine ? 'chat-end' : 'chat-start'}`}>
              <div className={`chat-bubble break-words ${mine ? 'chat-bubble-primary' : ''}`}>
                {message.content}
              </div>
            </div>
          )
        })}

        {error && <p className="text-center text-error">{error}</p>}
        <div ref={bottomRef} />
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
