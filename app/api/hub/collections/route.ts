import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { authenticateRequest, hasRole } from "@/lib/auth"
import type { CollectionEvent, ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const payload = await authenticateRequest(request)

    if (!hasRole(payload.role, ["HUB"])) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Insufficient permissions",
        },
        { status: 403 },
      )
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status") || "SUBMITTED"

    const db = await getDatabase()
    const collections = await db.getCollections(status)

    return NextResponse.json<ApiResponse<CollectionEvent[]>>({
      success: true,
      data: collections,
    })
  } catch (error) {
    console.error("Get collections error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
