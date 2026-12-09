import { MessageCircle } from 'lucide-react'

export default function EmptyChat() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 opacity-60">
      <MessageCircle size={64} />
      <p className="text-lg">Suhbatni boshlash uchun do'stingizni tanlang</p>
    </div>
  )
}
