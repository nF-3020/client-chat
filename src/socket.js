import { io } from 'socket.io-client'
import { API_URL } from './api.js'

// autoConnect: false — user tanlangandan keyin userId bilan ulanamiz
const socket = io(`${API_URL}/`, { autoConnect: false })

export default socket
