import { type NextRequest, NextResponse } from "next/server"
import { broadcastNotification } from "../stream/route"

export async function POST(request: NextRequest) {
  try {
    const notification = await request.json()

    // Add timestamp and ID
    const enrichedNotification = {
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    }

    // Broadcast to connected clients
    broadcastNotification(enrichedNotification, notification.userId)

    // Store in database (optional - for persistence)
    // await storeNotification(enrichedNotification)

    return NextResponse.json({ success: true, notification: enrichedNotification })
  } catch (error) {
    console.error("Failed to send notification:", error)
    return NextResponse.json({ error: "Failed to send notification" }, { status: 500 })
  }
}
