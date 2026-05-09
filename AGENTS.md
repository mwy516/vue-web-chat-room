# AGENTS.md

## Cursor Cloud specific instructions

### Project overview

Vue Web Chat Room — a real-time chat application with a Vue 3 + Vite frontend and an Express + Socket.IO backend.

### Services

| Service | Port | Command |
|---------|------|---------|
| Vite dev server (frontend) | 5173 | `npm run dev:client` |
| Express + Socket.IO (backend) | 3000 | `npm run dev:server` |
| Both (concurrently) | 5173 + 3000 | `npm run dev` |

### Key commands

- **Dev (both services):** `npm run dev`
- **Lint:** `npx eslint .`
- **Build:** `npm run build`

### Gotchas

- The Vite dev server proxies `/socket.io` requests to the backend at port 3000. In dev the socket client also connects directly to `http://localhost:3000`.
- The backend has no database — messages are stored in-memory (capped at 100). Restarting the server clears history.
- `socket.emit('user:join')` must be called after the socket `connect` event fires; emitting before connection is established silently drops the event.
