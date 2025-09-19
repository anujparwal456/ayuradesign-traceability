"use client"

import { useState, useEffect, useCallback } from "react"
import { notificationService, type NotificationEvent } from "@/lib/notification-service"
import { toast } from "react-hot-toast"

export function useNotifications(userId?: string, token?: string) {
  const [notifications, setNotifications] = useState<NotificationEvent[]>([])
  const [isConnected, setIsConnected] = useState(false)

  const addNotification = useCallback((notification: NotificationEvent) => {
    setNotifications((prev) => [notification, ...prev.slice(0, 49)]) // Keep max 50

    // Show toast for high priority notifications
    if (notification.priority === "high" || notification.priority === "critical") {
      toast(notification.message, {
        duration: notification.priority === "critical" ? 8000 : 4000,
        icon: notification.priority === "critical" ? "🚨" : "⚠️",
      })
    }
  }, [])

  const markAsRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif)))
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id))
  }, [])

  const clearAll = useCallback(() => {
    setNotifications([])
  }, [])

  useEffect(() => {
    if (userId && token) {
      // Connect to notification service
      notificationService.connect(userId, token)
      setIsConnected(true)

      // Subscribe to notifications
      const unsubscribe = notificationService.subscribe("main", addNotification)

      return () => {
        unsubscribe()
        notificationService.disconnect()
        setIsConnected(false)
      }
    }
  }, [userId, token, addNotification])

  const sendNotification = useCallback(async (notification: Omit<NotificationEvent, "id" | "timestamp">) => {
    try {
      await notificationService.sendNotification(notification)
    } catch (error) {
      console.error("Failed to send notification:", error)
    }
  }, [])

  return {
    notifications,
    isConnected,
    addNotification,
    markAsRead,
    removeNotification,
    clearAll,
    sendNotification,
    unreadCount: notifications.filter((n) => !("read" in n) || !n.read).length,
  }
}
