import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { authenticateRequest, hasRole } from "@/lib/auth"
import type { Batch, ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const payload = await authenticateRequest(request)

    if (!hasRole(payload.role, ["MANUFACTURER"])) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Insufficient permissions",
        },
        { status: 403 },
      )
    }

    const db = await getDatabase()
    const batches = await db.getAvailableBatches()

    return NextResponse.json<ApiResponse<Batch[]>>({
      success: true,
      data: batches,
    })
  } catch (error) {
    console.error("Get available batches error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
