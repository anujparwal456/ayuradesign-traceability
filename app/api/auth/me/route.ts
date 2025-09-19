import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { authenticateRequest } from "@/lib/auth"
import type { User, ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const payload = await authenticateRequest(request)

    const db = await getDatabase()
    const user = await db.findUserById(payload.userId)

    if (!user) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "User not found",
        },
        { status: 404 },
      )
    }

    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: user,
    })
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Unauthorized",
      },
      { status: 401 },
    )
  }
}
