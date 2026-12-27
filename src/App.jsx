import { Routes, Route, Navigate } from 'react-router'
import ChatLayout from './layouts/ChatLayout.jsx'
import EmptyChat from './pages/EmptyChat.jsx'
import ChatPage from './pages/ChatPage.jsx'
import LoginPage from './pages/LoginPage.jsx'

// Kirmagan foydalanuvchini login sahifasiga yuboradi
function PrivateRoute({ children }) {
  const user = localStorage.getItem('user')
  return user ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <ChatLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<EmptyChat />} />
        <Route path="chat/:id" element={<ChatPage />} />
      </Route>
    </Routes>
  )
}
