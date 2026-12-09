import { Routes, Route } from 'react-router'
import ChatLayout from './layouts/ChatLayout.jsx'
import EmptyChat from './pages/EmptyChat.jsx'
import ChatPage from './pages/ChatPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ChatLayout />}>
        <Route index element={<EmptyChat />} />
        <Route path="chat/:id" element={<ChatPage />} />
      </Route>
    </Routes>
  )
}
