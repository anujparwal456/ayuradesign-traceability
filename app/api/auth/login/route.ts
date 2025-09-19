import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/db"
import { generateToken } from "@/lib/auth"
import type { User, ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const { email, password, role } = await request.json()

    if (!email || !password || !role) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Email, password, and role are required",
        },
        { status: 400 },
      )
    }

    const db = await getDatabase()

    let user = await db.findUser(email, role.toUpperCase())

    if (!user) {
      // Create new user for demo
      const newUser: User = {
        _id: `${role.toUpperCase()}-${Date.now()}`,
        name: `${role} User`,
        role: role.toUpperCase() as User["role"],
        orgId: `${role.toUpperCase()}-ORG-01`,
        contact: {
          email,
          phone: "+91-9999999999",
        },
        createdAt: new Date().toISOString(),
      }

      user = await db.createUser(newUser)
    }

    const token = generateToken(user)

    return NextResponse.json<ApiResponse<{ user: User; token: string }>>({
      success: true,
      data: {
        user,
        token,
      },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
