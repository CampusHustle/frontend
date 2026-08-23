import { useEffect, useState } from 'react'
import { getSharedSocket } from '../services/socket.js'

let globalOnlineMap = {}
let globalListeners = new Set()
let initialized = false

function notifyListeners() {
  const snapshot = { ...globalOnlineMap }
  globalListeners.forEach((fn) => fn(snapshot))
}

function initSocketListeners() {
  if (initialized) return
  initialized = true

  const socket = getSharedSocket()
  if (!socket) return

  socket.on('users:online_list', ({ onlineUserIds = [] }) => {
    const next = {}
    onlineUserIds.forEach((id) => { next[id] = true })
    globalOnlineMap = next
    notifyListeners()
  })

  socket.on('user:status', ({ userId, isOnline }) => {
    if (!userId) return
    if (isOnline) {
      globalOnlineMap[userId] = true
    } else {
      delete globalOnlineMap[userId]
    }
    notifyListeners()
  })
}

/**
 * Simple hook: returns true/false for a single user's online status.
 */
export function useIsOnline(userId) {
  const [online, setOnline] = useState(() => Boolean(userId && globalOnlineMap[String(userId)]))

  useEffect(() => {
    if (!userId) return
    initSocketListeners()
    const key = String(userId)

    const handler = () => {
      const next = Boolean(globalOnlineMap[key])
      setOnline((prev) => (prev === next ? prev : next))
    }
    globalListeners.add(handler)
    return () => { globalListeners.delete(handler) }
  }, [userId])

  return online
}

/**
 * Returns array of all currently online user ID strings.
 */
export function useOnlineUsers() {
  const [onlineIds, setOnlineIds] = useState(() => Object.keys(globalOnlineMap))

  useEffect(() => {
    initSocketListeners()

    const handler = (map) => {
      const next = Object.keys(map)
      setOnlineIds((prev) => {
        if (prev.length === next.length && prev.every((id, i) => id === next[i])) return prev
        return next
      })
    }
    globalListeners.add(handler)
    return () => { globalListeners.delete(handler) }
  }, [])

  return onlineIds
}
