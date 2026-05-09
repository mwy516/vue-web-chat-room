import express from 'express'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
})

app.use(express.static(join(__dirname, '..', 'dist')))

const users = new Map()
const messageHistory = []
const MAX_HISTORY = 100

io.on('connection', (socket) => {
  console.log(`[socket] connected: ${socket.id}`)

  socket.on('user:join', (username) => {
    users.set(socket.id, username)
    socket.broadcast.emit('user:joined', { username, timestamp: Date.now() })
    io.emit('users:list', Array.from(users.values()))
    socket.emit('messages:history', messageHistory)
    console.log(`[chat] ${username} joined`)
  })

  socket.on('message:send', (text) => {
    const username = users.get(socket.id)
    if (!username || !text.trim()) return

    const message = {
      id: `${socket.id}-${Date.now()}`,
      username,
      text: text.trim(),
      timestamp: Date.now(),
    }

    messageHistory.push(message)
    if (messageHistory.length > MAX_HISTORY) messageHistory.shift()

    io.emit('message:new', message)
  })

  socket.on('disconnect', () => {
    const username = users.get(socket.id)
    if (username) {
      users.delete(socket.id)
      io.emit('user:left', { username, timestamp: Date.now() })
      io.emit('users:list', Array.from(users.values()))
      console.log(`[chat] ${username} left`)
    }
  })
})

const PORT = process.env.PORT || 3000
server.listen(PORT, () => {
  console.log(`[server] Chat server running on http://localhost:${PORT}`)
})
