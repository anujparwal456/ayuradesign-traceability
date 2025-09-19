import type { NextRequest } from "next/server"
import { verifyToken } from "@/lib/auth"

// Store active connections
const connections = new Map<string, ReadableStreamDefaultController>()

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const userId = searchParams.get("userId")
  const token = searchParams.get("token")

  if (!userId || !token) {
    return new Response("Missing userId or token", { status: 400 })
  }

  try {
    const user = await verifyToken(token)
    if (!user || user.id !== userId) {
      return new Response("Unauthorized", { status: 401 })
    }

    const stream = new ReadableStream({
      start(controller) {
        // Store connection
        connections.set(userId, controller)

        // Send initial connection message
        const welcomeMessage = {
          id: `welcome-${Date.now()}`,
          type: "system_alert",
          priority: "low",
          title: "Connected",
          message: "Real-time notifications are now active",
          timestamp: new Date().toISOString(),
        }

        controller.enqueue(`data: ${JSON.stringify(welcomeMessage)}\n\n`)

        // Keep connection alive with heartbeat
        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(`data: {"type":"heartbeat","timestamp":"${new Date().toISOString()}"}\n\n`)
          } catch (error) {
            clearInterval(heartbeat)
            connections.delete(userId)
          }
        }, 30000) // Every 30 seconds

        // Cleanup on close
        request.signal.addEventListener("abort", () => {
          clearInterval(heartbeat)
          connections.delete(userId)
          controller.close()
        })
      },
    })

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Cache-Control",
      },
    })
  } catch (error) {
    console.error("SSE connection error:", error)
    return new Response("Internal Server Error", { status: 500 })
  }
}

// Function to broadcast notifications to connected clients
export function broadcastNotification(notification: any, targetUserId?: string) {
  if (targetUserId && connections.has(targetUserId)) {
    const controller = connections.get(targetUserId)
    try {
      controller?.enqueue(`data: ${JSON.stringify(notification)}\n\n`)
    } catch (error) {
      console.error("Failed to send notification to user:", targetUserId, error)
      connections.delete(targetUserId)
    }
  } else {
    // Broadcast to all connected users
    connections.forEach((controller, userId) => {
      try {
        controller.enqueue(`data: ${JSON.stringify(notification)}\n\n`)
      } catch (error) {
        console.error("Failed to broadcast notification:", error)
        connections.delete(userId)
      }
    })
  }
}
