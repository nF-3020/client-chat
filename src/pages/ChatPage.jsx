import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams, useOutletContext } from 'react-router'
import { Copy, Send, Trash2 } from 'lucide-react'
import { Avatar } from '../components/Sidebar.jsx'
import UserProfileModal from '../components/UserProfileModal.jsx'
import MessageMenu from '../components/MessageMenu.jsx'
import Modal from '../components/Modal.jsx'
import socket from '../socket.js'

const formatTime = (date) =>
  new Date(date).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })

export default function ChatPage() {
  const { id } = useParams()
  const { friends, me, messages } = useOutletContext()
  const friend = friends.find((f) => f._id === id)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [profileOpen, setProfileOpen] = useState(false)
  const [menu, setMenu] = useState(null) // { x, y, message }
  const [toDelete, setToDelete] = useState(null)
  const bottomRef = useRef(null)
  const closeMenu = useCallback(() => setMenu(null), [])

  const isAdmin = ['admin', 'owner'].includes(me.role)

  const openMenu = (e, message) => {
    e.preventDefault()
    setMenu({ x: e.clientX, y: e.clientY, message })
  }

  const deleteMessage = () => {
    socket.emit('delete-message', { messageId: toDelete._id })
    setToDelete(null)
  }

  // faqat shu do'st bilan bo'lgan xabarlar
  const chatMessages = messages.filter(
    (m) =>
      (m.sender === me._id && m.recipient === id) ||
      (m.sender === id && m.recipient === me._id)
  )

  // yangi xabar kelganda pastga scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages.length])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!text.trim()) return

    setError('')
    setText('')

    // sender, _id va vaqtni server o'zi qo'yadi
    socket.emit('message', { recipient: id, content: text }, (res) => {
      if (res.ok) return
      // saqlanmasa, matnni inputga qaytaramiz
      setError('Xabar saqlanmadi')
      setText((current) => current || text)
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
      {/* Header — bosilsa profil oynasi ochiladi (Telegram'dagidek) */}
      <button
        type="button"
        onClick={() => setProfileOpen(true)}
        className="flex items-center gap-3 border-b border-base-300 bg-base-100 p-4 text-left transition-colors hover:bg-base-200"
      >
        <Avatar user={friend} size="w-10" />
        <div>
          <p className="font-semibold">
            {friend.name} {friend.surname}
          </p>
          <p className="text-sm opacity-60">@{friend.username}</p>
        </div>
      </button>

      <UserProfileModal
        user={friend}
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />

      {/* Xabarlar */}
      <div className="flex-1 overflow-y-auto p-4">
        {chatMessages.length === 0 && (
          <p className="text-center opacity-50">Hozircha xabarlar yo'q</p>
        )}

        {chatMessages.map((message, index) => {
          const isMine = message.sender === me._id
          const author = isMine ? me : friend

          return (
            <div key={message._id || index} className={`chat ${isMine ? 'chat-end' : 'chat-start'}`}>
              <div
                className={`chat-image ${isMine ? '' : 'cursor-pointer'}`}
                onClick={isMine ? undefined : () => setProfileOpen(true)}
              >
                <Avatar user={author} size="w-10" />
              </div>
              <div className="chat-header">
                {isMine ? 'Siz' : author.name}
                <time className="text-xs opacity-50">{formatTime(message.timestamp)}</time>
              </div>
              <div
                className={`chat-bubble cursor-default whitespace-pre-wrap break-words ${
                  isMine ? 'chat-bubble-primary' : ''
                } ${menu?.message._id === message._id ? 'opacity-70' : ''}`}
                onContextMenu={(e) => openMenu(e, message)}
              >
                {message.content}
              </div>
            </div>
          )
        })}

        {error && <p className="text-center text-error">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {/* O'ng tugma menyusi */}
      {menu && (
        <MessageMenu
          x={menu.x}
          y={menu.y}
          onClose={closeMenu}
          items={[
            {
              label: 'Nusxalash',
              icon: Copy,
              onClick: () => navigator.clipboard?.writeText(menu.message.content),
            },
            // o'z xabarini yoki admin istalganini o'chira oladi
            ...(menu.message.sender === me._id || isAdmin
              ? [
                  {
                    label: "O'chirish",
                    icon: Trash2,
                    danger: true,
                    onClick: () => setToDelete(menu.message),
                  },
                ]
              : []),
          ]}
        />
      )}

      {/* O'chirishni tasdiqlash */}
      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Xabarni o'chirish">
        <div className="flex flex-col gap-4 px-4 pb-4">
          <p className="text-sm opacity-80">
            Bu xabar ikkala tomondan ham o'chiriladi. Rostdan ham o'chirmoqchimisiz?
          </p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setToDelete(null)} className="btn btn-ghost btn-sm">
              Bekor qilish
            </button>
            <button onClick={deleteMessage} className="btn btn-error btn-sm">
              O'chirish
            </button>
          </div>
        </div>
      </Modal>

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
