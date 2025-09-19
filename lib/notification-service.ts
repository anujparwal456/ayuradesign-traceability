export interface NotificationEvent {
  id: string
  type:
    | "batch_created"
    | "test_completed"
    | "product_manufactured"
    | "payment_processed"
    | "blockchain_confirmed"
    | "system_alert"
  priority: "low" | "medium" | "high" | "critical"
  title: string
  message: string
  data?: any
  userId?: string
  role?: string
  timestamp: string
}

export class NotificationService {
  private eventSource: EventSource | null = null
  private listeners: Map<string, (event: NotificationEvent) => void> = new Map()
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5

  connect(userId: string, token: string) {
    if (this.eventSource) {
      this.eventSource.close()
    }

    const url = `/api/notifications/stream?userId=${userId}&token=${encodeURIComponent(token)}`
    this.eventSource = new EventSource(url)

    this.eventSource.onopen = () => {
      console.log("[v0] Notification service connected")
      this.reconnectAttempts = 0
    }

    this.eventSource.onmessage = (event) => {
      try {
        const notification: NotificationEvent = JSON.parse(event.data)
        this.handleNotification(notification)
      } catch (error) {
        console.error("[v0] Failed to parse notification:", error)
      }
    }

    this.eventSource.onerror = (error) => {
      console.error("[v0] Notification service error:", error)
      this.handleReconnect()
    }
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = Math.pow(2, this.reconnectAttempts) * 1000 // Exponential backoff
      console.log(`[v0] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)

      setTimeout(() => {
        if (this.eventSource?.readyState === EventSource.CLOSED) {
          // Reconnect logic would go here
          console.log("[v0] Attempting to reconnect...")
        }
      }, delay)
    }
  }

  private handleNotification(notification: NotificationEvent) {
    // Broadcast to all listeners
    this.listeners.forEach((listener) => {
      try {
        listener(notification)
      } catch (error) {
        console.error("[v0] Notification listener error:", error)
      }
    })
  }

  subscribe(id: string, callback: (event: NotificationEvent) => void) {
    this.listeners.set(id, callback)
    return () => this.listeners.delete(id)
  }

  disconnect() {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }
    this.listeners.clear()
  }

  // Send notification to server
  async sendNotification(notification: Omit<NotificationEvent, "id" | "timestamp">) {
    try {
      const response = await fetch("/api/notifications/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(notification),
      })

      if (!response.ok) {
        throw new Error("Failed to send notification")
      }

      return await response.json()
    } catch (error) {
      console.error("[v0] Failed to send notification:", error)
      throw error
    }
  }
}

export const notificationService = new NotificationService()
