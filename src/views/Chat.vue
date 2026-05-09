<template>
  <div class="chat-layout">
    <aside class="sidebar">
      <div class="sidebar-header">
        <h2>Chat Room</h2>
      </div>
      <div class="user-list">
        <h3>Online ({{ users.length }})</h3>
        <ul>
          <li
            v-for="user in users"
            :key="user"
          >
            <span class="status-dot" />
            {{ user }}
          </li>
        </ul>
      </div>
      <div class="sidebar-footer">
        <span class="current-user">{{ currentUser }}</span>
        <button
          class="btn-logout"
          @click="logout"
        >
          Leave
        </button>
      </div>
    </aside>

    <main class="chat-main">
      <div
        ref="messagesContainer"
        class="messages"
      >
        <div
          v-for="item in feed"
          :key="item.id"
          :class="['message-row', item.type]"
        >
          <template v-if="item.type === 'system'">
            <div class="system-message">
              {{ item.text }}
            </div>
          </template>
          <template v-else>
            <div :class="['message-bubble', { own: item.username === currentUser }]">
              <span class="message-author">{{ item.username }}</span>
              <p class="message-text">
                {{ item.text }}
              </p>
              <span class="message-time">{{ formatTime(item.timestamp) }}</span>
            </div>
          </template>
        </div>
      </div>

      <form
        class="message-input"
        @submit.prevent="sendMessage"
      >
        <input
          v-model="newMessage"
          type="text"
          placeholder="Type a message..."
          autofocus
        >
        <button
          type="submit"
          class="btn-send"
          :disabled="!newMessage.trim()"
        >
          Send
        </button>
      </form>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { useRouter } from 'vue-router'
import { socket } from '../socket.js'

const router = useRouter()
const currentUser = sessionStorage.getItem('username') || ''
const messagesContainer = ref(null)
const newMessage = ref('')
const users = ref([])
const messages = ref([])
const systemEvents = ref([])

if (!currentUser) {
  router.replace('/')
}

const feed = computed(() => {
  const all = [
    ...messages.value.map((m) => ({ ...m, type: 'chat' })),
    ...systemEvents.value.map((e) => ({ ...e, type: 'system' })),
  ]
  all.sort((a, b) => a.timestamp - b.timestamp)
  return all
})

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

async function scrollToBottom() {
  await nextTick()
  const el = messagesContainer.value
  if (el) el.scrollTop = el.scrollHeight
}

function sendMessage() {
  const text = newMessage.value.trim()
  if (!text) return
  socket.emit('message:send', text)
  newMessage.value = ''
}

function logout() {
  socket.disconnect()
  sessionStorage.removeItem('username')
  router.replace('/')
}

function emitJoin() {
  socket.emit('user:join', currentUser)
}

onMounted(() => {
  if (currentUser) {
    if (socket.connected) {
      emitJoin()
    } else {
      socket.once('connect', emitJoin)
      if (!socket.active) socket.connect()
    }
  }

  socket.on('messages:history', (history) => {
    messages.value = history
    scrollToBottom()
  })

  socket.on('message:new', (msg) => {
    messages.value.push(msg)
    scrollToBottom()
  })

  socket.on('users:list', (list) => {
    users.value = list
  })

  socket.on('user:joined', ({ username, timestamp }) => {
    systemEvents.value.push({
      id: `join-${username}-${timestamp}`,
      text: `${username} joined the chat`,
      timestamp,
    })
    scrollToBottom()
  })

  socket.on('user:left', ({ username, timestamp }) => {
    systemEvents.value.push({
      id: `leave-${username}-${timestamp}`,
      text: `${username} left the chat`,
      timestamp,
    })
    scrollToBottom()
  })
})

onUnmounted(() => {
  socket.off('messages:history')
  socket.off('message:new')
  socket.off('users:list')
  socket.off('user:joined')
  socket.off('user:left')
})
</script>

<style scoped>
.chat-layout {
  display: flex;
  height: 100vh;
}

.sidebar {
  width: 260px;
  background: var(--bg-secondary);
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid var(--border);
}

.sidebar-header h2 {
  font-size: 1.2rem;
  background: linear-gradient(135deg, var(--accent), var(--accent-hover));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.user-list {
  flex: 1;
  padding: 16px 20px;
  overflow-y: auto;
}

.user-list h3 {
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.user-list ul {
  list-style: none;
}

.user-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 0.9rem;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--success);
}

.sidebar-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.current-user {
  font-weight: 600;
  font-size: 0.9rem;
}

.btn-logout {
  background: var(--bg-tertiary);
  color: var(--text-secondary);
  padding: 6px 14px;
  font-size: 0.8rem;
}

.btn-logout:hover {
  background: var(--danger);
  color: white;
}

.chat-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.messages {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.system-message {
  text-align: center;
  color: var(--text-secondary);
  font-size: 0.8rem;
  padding: 4px 0;
}

.message-bubble {
  max-width: 65%;
  padding: 10px 14px;
  border-radius: 12px;
  background: var(--bg-secondary);
}

.message-bubble.own {
  align-self: flex-end;
  background: var(--accent);
}

.message-row.chat {
  display: flex;
}

.message-row.chat:has(.own) {
  justify-content: flex-end;
}

.message-author {
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--accent-hover);
  display: block;
  margin-bottom: 2px;
}

.message-bubble.own .message-author {
  color: rgba(255, 255, 255, 0.8);
}

.message-text {
  font-size: 0.9rem;
  line-height: 1.4;
  word-break: break-word;
}

.message-time {
  font-size: 0.7rem;
  color: var(--text-secondary);
  display: block;
  margin-top: 4px;
  text-align: right;
}

.message-bubble.own .message-time {
  color: rgba(255, 255, 255, 0.6);
}

.message-input {
  padding: 16px 20px;
  border-top: 1px solid var(--border);
  display: flex;
  gap: 12px;
  background: var(--bg-secondary);
}

.message-input input {
  flex: 1;
  padding: 12px 16px;
}

.btn-send {
  background: var(--accent);
  color: white;
  padding: 12px 24px;
}

.btn-send:hover:not(:disabled) {
  background: var(--accent-hover);
}

.btn-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
