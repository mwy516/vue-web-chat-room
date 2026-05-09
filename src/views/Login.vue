<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>Vue Chat Room</h1>
        <p>Enter your name to join the conversation</p>
      </div>
      <form
        class="login-form"
        @submit.prevent="joinChat"
      >
        <input
          v-model="username"
          type="text"
          placeholder="Your display name"
          maxlength="20"
          autofocus
        >
        <button
          type="submit"
          class="btn-primary"
          :disabled="!username.trim()"
        >
          Join Chat
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { socket } from '../socket.js'

const router = useRouter()
const username = ref('')

function joinChat() {
  const name = username.value.trim()
  if (!name) return

  sessionStorage.setItem('username', name)
  socket.connect()
  router.push('/chat')
}
</script>

<style scoped>
.login-container {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
}

.login-card {
  background: var(--bg-secondary);
  border-radius: 16px;
  padding: 48px 40px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-header h1 {
  font-size: 1.8rem;
  margin-bottom: 8px;
  background: linear-gradient(135deg, var(--accent), var(--accent-hover));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.login-header p {
  color: var(--text-secondary);
  font-size: 0.95rem;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-form input {
  padding: 14px 16px;
  font-size: 1rem;
}

.btn-primary {
  background: var(--accent);
  color: white;
  padding: 14px 20px;
  font-size: 1rem;
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent-hover);
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
