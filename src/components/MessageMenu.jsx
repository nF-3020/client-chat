import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'

/**
 * Telegram'dagidek xabar ustida o'ng tugma bosilganda chiqadigan menyu.
 * items: [{ label, icon, onClick, danger }]
 */
export default function MessageMenu({ x, y, items, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const close = (e) => {
      if (e.type === 'keydown' && e.key !== 'Escape') return
      if (e.type === 'mousedown' && ref.current?.contains(e.target)) return
      onClose()
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    window.addEventListener('resize', close)
    document.addEventListener('scroll', close, true)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
      window.removeEventListener('resize', close)
      document.removeEventListener('scroll', close, true)
    }
  }, [onClose])

  // menyu ekrandan chiqib ketmasin
  const width = 200
  const height = items.length * 40 + 8
  const left = Math.min(x, window.innerWidth - width - 8)
  const top = Math.min(y, window.innerHeight - height - 8)

  return createPortal(
    <motion.ul
      ref={ref}
      role="menu"
      className="fixed z-50 rounded-xl bg-base-100 p-1 shadow-xl ring-1 ring-base-300"
      style={{ left, top, width }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.12 }}
    >
      {items.map(({ label, icon: Icon, onClick, danger }) => (
        <li key={label}>
          <button
            role="menuitem"
            onClick={() => {
              onClose()
              onClick()
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-base-200 ${
              danger ? 'text-error' : ''
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        </li>
      ))}
    </motion.ul>,
    document.body
  )
}
