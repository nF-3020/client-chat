import { useEffect, useRef, useState } from 'react'
import { useParams, useOutletContext } from 'react-router'
import { Send } from 'lucide-react'
import { Avatar } from '../components/Sidebar.jsx'
import socket from '../socket.js'

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })

export default function ChatPage() {
  const { id } = useParams()
  const { friends, me, messages } = useOutletContext()
  const friend = friends.find((f) => f._id === id)
  const [text, setText] = useState('')
  const bottomRef = useRef(null)

  // faqat shu do'st bilan bo'lgan xabarlar
  const chatMessages = messages.filter(
    (m) =>
      (m.sender === me._id && m.recipient === id) ||
      (m.sender === id && m.recipient === me._id)
  )

  // chat ochilganda darhol pastga, yangi xabar kelganda silliq pastga scroll
  const firstScroll = useRef(true)
  useEffect(() => {
    firstScroll.current = true
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: firstScroll.current ? 'auto' : 'smooth',
    })
    firstScroll.current = false
  }, [chatMessages.length, id])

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
        {chatMessages.length === 0 && (
          <p className="text-center opacity-50">Hozircha xabarlar yo'q</p>
        )}

        {chatMessages.map((message, index) => {
          const isMine = message.sender === me._id
          const author = isMine ? me : friend

          return (
            <div key={index} className={`chat ${isMine ? 'chat-end' : 'chat-start'}`}>
              <div className="chat-image">
                <Avatar user={author} size="w-10" />
              </div>
              <div className="chat-header">
                {isMine ? 'Siz' : author.name}
                <time className="text-xs opacity-50">{formatTime(message.timestamp)}</time>
              </div>
              <div className={`chat-bubble ${isMine ? 'chat-bubble-primary' : ''}`}>
                {message.content}
              </div>
            </div>
          )
        })}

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
