import { type NextRequest, NextResponse } from "next/server"
import { authenticateRequest } from "@/lib/auth"
import { generateQRCode } from "@/lib/file-storage"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    // Authenticate request
    const payload = await authenticateRequest(request)

    const { data, filename } = await request.json()

    if (!data) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "No data provided for QR generation",
        },
        { status: 400 },
      )
    }

    if (!filename) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "No filename provided",
        },
        { status: 400 },
      )
    }

    // Generate QR code
    const qrUrl = await generateQRCode(data, filename)

    return NextResponse.json<ApiResponse<{ qrUrl: string }>>({
      success: true,
      data: {
        qrUrl,
      },
    })
  } catch (error) {
    console.error("QR generation error:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "QR code generation failed",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json<ApiResponse>(
    {
      success: false,
      error: "Method not allowed",
    },
    { status: 405 },
  )
}
