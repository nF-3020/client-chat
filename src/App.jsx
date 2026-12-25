import { Routes, Route, Navigate } from 'react-router'
import ChatLayout from './layouts/ChatLayout.jsx'
import EmptyChat from './pages/EmptyChat.jsx'
import ChatPage from './pages/ChatPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<ChatLayout />}>
        <Route index element={<EmptyChat />} />
        <Route path="chat/:id" element={<ChatPage />} />
        <Route path="admin" element={<AdminPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
