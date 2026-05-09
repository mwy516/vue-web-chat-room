import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import './style.css'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./views/Login.vue') },
    { path: '/chat', component: () => import('./views/Chat.vue') },
  ],
})

createApp(App).use(router).mount('#app')
