import { io } from 'socket.io-client'

export const API_URL = 'http://localhost:5000'

const socket = io(API_URL)

export default socket
